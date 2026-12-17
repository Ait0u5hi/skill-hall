"""`skill-hall usage collect`: a local receiver for Claude Code's OpenTelemetry logs that keeps cost per skill.

Claude Code tags each `api_request` log event with the skill active for the request (`skill.name`) next to its
estimated cost and token counts (code.claude.com/docs/en/monitoring-usage, "API request event"). This receiver takes
OTLP logs over HTTP with JSON bodies on 127.0.0.1 only, and for each `api_request` and `api_error` event writes a new skill-cost/0
object built from a few allowed values. Every other event and attribute, including any prompt text, Bash command or
tool input an export may carry, is dropped before anything touches the disk.

Standard library only.
"""

from __future__ import annotations

import json
import math
import threading
import zlib
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any, Iterator

from .usage import COST_SCHEMA, append_event, cost_dir, iso, keyed_hash, load_key, utc_now, _NAME

LOOPBACK = "127.0.0.1"
DEFAULT_PORT = 4319  # next to the OTLP/HTTP default 4318, so a collector already running there is left alone
MAX_BODY = 8 * 1024 * 1024
COST_MAX = 10 ** 6  # dollars in one request: more is not a real cost, and the hub drops it too
PLACEHOLDERS = {"third-party", "custom", "custom_skill"}  # names Claude Code redacts; kept as one bucket
_MODEL_CHARS = set("abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.-_:@/[]")


def _value(v: Any) -> Any:
    """The plain value of an OTLP AnyValue in JSON form."""
    if not isinstance(v, dict):
        return None
    if "stringValue" in v:
        return v["stringValue"]
    if "intValue" in v:  # int64 arrives as a string in OTLP/JSON
        try:
            return int(v["intValue"])
        except (TypeError, ValueError):
            return None
    if "doubleValue" in v:
        try:
            return float(v["doubleValue"])
        except (TypeError, ValueError):
            return None
    if "boolValue" in v:
        return bool(v["boolValue"])
    return None


def _attrs(items: Any) -> dict[str, Any]:
    out: dict[str, Any] = {}
    if isinstance(items, list):
        for item in items:
            if isinstance(item, dict) and isinstance(item.get("key"), str):
                out[item["key"]] = _value(item.get("value"))
    return out


def _records(payload: Any) -> Iterator[tuple[dict, dict, Any]]:
    """(resource attributes, record attributes, record) for every log record in an ExportLogsServiceRequest."""
    if not isinstance(payload, dict):
        return
    for rl in payload.get("resourceLogs") or []:
        if not isinstance(rl, dict):
            continue
        resource = _attrs((rl.get("resource") or {}).get("attributes"))
        for sl in rl.get("scopeLogs") or []:
            if not isinstance(sl, dict):
                continue
            for rec in sl.get("logRecords") or []:
                if isinstance(rec, dict):
                    yield resource, _attrs(rec.get("attributes")), rec


def _count(value: Any) -> int | None:
    """A count of tokens or milliseconds: a whole number from 0 below 10**15, the bound the hub takes. A double such as
    Infinity or NaN (OTLP/JSON writes them as strings) is no count."""
    if isinstance(value, bool):
        return None
    if isinstance(value, float) and not math.isfinite(value):
        return None
    if isinstance(value, (int, float)) and 0 <= value < 10 ** 15:
        return int(value)
    return None


def _when(attrs: dict, rec: dict, now: datetime) -> datetime:
    ts = attrs.get("event.timestamp")
    if isinstance(ts, str):
        try:
            return datetime.fromisoformat(ts.replace("Z", "+00:00")).astimezone(timezone.utc).replace(microsecond=0)
        except (ValueError, OverflowError):  # OverflowError: year 1 with an offset east of UTC
            pass
    nanos = rec.get("timeUnixNano")
    try:
        return datetime.fromtimestamp(int(nanos) / 1e9, timezone.utc).replace(microsecond=0)
    except (TypeError, ValueError, OverflowError, OSError):
        return now


def cost_events(payload: Any, key: bytes, now: datetime) -> list[tuple[datetime, dict]]:
    """skill-cost/0 events for the api_request and api_error records in one OTLP logs request; the rest is dropped.

    An api_error event carries no cost, so its cost is None (missing, not zero)."""
    out = []
    for resource, attrs, rec in _records(payload):
        name = attrs.get("event.name")
        if name is None:
            body = _value(rec.get("body"))
            name = body.rsplit(".", 1)[-1] if isinstance(body, str) else None
        if name not in ("api_request", "api_error"):
            continue
        micros = _count(attrs.get("cost_usd_micros"))
        cost = attrs.get("cost_usd")
        if micros is not None:
            cost = micros / 1_000_000
        elif isinstance(cost, str):
            try:
                cost = float(cost)
            except ValueError:
                cost = None
        if not isinstance(cost, (int, float)) or isinstance(cost, bool) or not 0 <= cost < COST_MAX:
            cost = None  # NaN fails the range too: JSON has no NaN or Infinity, and the page could not read the file
        skill = attrs.get("skill.name")
        plugin = attrs.get("plugin.name")
        session = attrs.get("session.id") or resource.get("session.id")
        model = attrs.get("model")
        when = _when(attrs, rec, now)
        event: dict[str, Any] = {
            "schema": COST_SCHEMA,
            "ts": iso(when),
            "skill": skill if isinstance(skill, str) and (_NAME.match(skill) or skill in PLACEHOLDERS) else None,
            "plugin": plugin if isinstance(plugin, str) and (_NAME.match(plugin) or plugin in PLACEHOLDERS) else None,
            "tool": "claude-code",
            "model": model if isinstance(model, str) and len(model) <= 100 and set(model) <= _MODEL_CHARS else None,
            "outcome": "ok" if name == "api_request" else "error",
            "status_code": _count(attrs.get("status_code")) if name == "api_error" else None,
            "duration_ms": _count(attrs.get("duration_ms")),
            "cost_usd": round(float(cost), 6) if cost is not None else None,
            "input_tokens": _count(attrs.get("input_tokens")),
            "output_tokens": _count(attrs.get("output_tokens")),
            "cache_read_tokens": _count(attrs.get("cache_read_tokens")),
            "cache_creation_tokens": _count(attrs.get("cache_creation_tokens")),
            "session": keyed_hash(key, session) if isinstance(session, str) and session else None,
        }
        out.append((when, event))
    return out


class Collector(ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = True

    def __init__(self, state: Path, port: int = DEFAULT_PORT) -> None:
        self.state = state
        self.key = load_key(state)
        self.written = 0
        self.lock = threading.Lock()
        super().__init__((LOOPBACK, port), _Handler)
        self.port = self.server_address[1]

    def accept(self, payload: Any) -> int:
        events = cost_events(payload, self.key, utc_now())
        with self.lock:
            for when, event in events:
                append_event(cost_dir(self.state), event, when)
            self.written += len(events)
        return len(events)


class _Handler(BaseHTTPRequestHandler):
    server: Collector
    protocol_version = "HTTP/1.1"

    def log_message(self, format: str, *args: Any) -> None:  # noqa: A002 - the base class's name
        pass  # request lines name nothing useful and nothing is written about callers

    def _answer(self, code: int, body: dict) -> None:
        data = json.dumps(body).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_POST(self) -> None:  # noqa: N802 - the base class's name
        host = (self.headers.get("Host") or "").split(":")[0]
        if host not in (LOOPBACK, "localhost"):
            self._answer(400, {"error": "wrong host"})
            return
        try:
            length = int(self.headers.get("Content-Length") or "-1")
        except ValueError:
            length = -1
        if length < 0 or length > MAX_BODY:
            self.close_connection = True
            self._answer(413, {"error": "a body with a Content-Length of at most 8 MiB is required"})
            return
        body = self.rfile.read(length)
        path = self.path.split("?")[0]
        if path in ("/v1/metrics", "/v1/traces"):
            self._answer(200, {})  # not read: answered so an exporter pointed here for every signal does not retry
            return
        if path != "/v1/logs":
            self._answer(404, {"error": "only /v1/logs is read"})
            return
        # The media type must be application/json itself: a web page can send text/plain to another site without
        # asking first, but not this, so a page the user has open cannot write cost events here.
        if (self.headers.get("Content-Type") or "").split(";")[0].strip().lower() != "application/json":
            self._answer(415, {"error": "send OTLP logs as JSON: OTEL_EXPORTER_OTLP_LOGS_PROTOCOL=http/json"})
            return
        try:
            if (self.headers.get("Content-Encoding") or "").lower() == "gzip":
                body = gunzip(body, 4 * MAX_BODY)
            payload = json.loads(body)
        except (ValueError, OSError, EOFError, zlib.error, RecursionError):  # zlib.error: a broken gzip stream;
            # RecursionError: JSON nested deeper than the parser goes
            self._answer(400, {"error": "not OTLP JSON"})
            return
        self.server.accept(payload)
        self._answer(200, {})


def gunzip(data: bytes, limit: int) -> bytes:
    """A gzip body unpacked, but never past limit bytes (ValueError then), so a small body cannot unpack to gigabytes."""
    unpacker = zlib.decompressobj(16 + zlib.MAX_WBITS)
    out = unpacker.decompress(data, limit + 1)
    if len(out) > limit or not unpacker.eof:
        raise ValueError("too large, or not one whole gzip stream")
    return out


def environment(port: int) -> dict[str, str]:
    """What Claude Code needs to send its log events here (and only its log events)."""
    return {
        "CLAUDE_CODE_ENABLE_TELEMETRY": "1",
        "OTEL_LOGS_EXPORTER": "otlp",
        "OTEL_EXPORTER_OTLP_LOGS_PROTOCOL": "http/json",
        "OTEL_EXPORTER_OTLP_LOGS_ENDPOINT": f"http://{LOOPBACK}:{port}/v1/logs",
    }
