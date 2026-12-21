"""`skill-hall serve`: the configured sources' skills, served read-only to agents over the MCP Skills extension.

The Skills extension (io.modelcontextprotocol/skills, SEP-2640) lets an MCP server hand an agent its skills: the agent
lists them (skills/list) and reads a skill's files as skill:// resources (resources/read) only when it loads one. This
server answers those methods and nothing that changes anything: it has no tools and no prompts.

What it serves is a snapshot made when it starts. For each skill name in the configured sources (agent tools' own
folders, plugin caches and other copies are left out), the copy in the earliest source, as the catalog picks it, and
only when `skill-hall lint` passed that exact version and `skill-hall scan` ran Gitleaks on it and found nothing at the
configured severity or above (unchecked_reason; `--unchecked` serves without that check). A
skill's files are the plain files in its folder: no link is followed (a link is left out, also one that stays inside),
no hidden file or folder, nothing in __pycache__, node_modules or .venv, and only text that is UTF-8. Each file's text
is published as `skill-hall site` publishes it: the home folder as ~ and each folder outside it that the catalog
names as <external-N>. A skill is left out whole, with a line saying why, when it has more than MAX_FILES files or
MAX_SKILL_BYTES in all; a single file over MAX_FILE_BYTES is left out. Restart the server to serve a change.

Every request needs a key made with `skill-hall hub keys add NAME --scope skills`, sent as `Authorization: Bearer
<key>`. A key made for sending usage events (the default, and every key made before scopes) is refused, so a key
copied from a machine that only sends events cannot read the library. A request with an Origin header comes from a
browser page and is refused. The server listens on 127.0.0.1 unless told otherwise, and it listens on any other
address only with HTTPS (--tls-cert and --tls-key): a key or a skill never crosses a network in clear text. Behind a
proxy that adds HTTPS, keep the server on 127.0.0.1.

Each read of a skill's SKILL.md is written as a skill-use event, named by the key's machine, with `via: "mcp"`, in this
machine's usage folder: the scorecard counts it with the rest. Measured with Claude Code 2.1.346 on 2026-12-17: every
load read SKILL.md again, also within the cache time this server gives (11 loads, 11 reads), so a read is a load there.
Other clients may cache; a read then counts fewer loads, never more. Nothing else of a request is kept.
"""

from __future__ import annotations

import hashlib
import ipaddress
import json
import os
import re
import ssl
import sys
import threading
import time
from dataclasses import dataclass, field
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any, Callable

from . import __version__
from .bundle import ExportScrubber, _external_paths
from .catalog import Catalog
from .hub import Keys
from .files import plain_name
from .lint import RULES as LINT_RULES, _safe as _lint_name, lint_dir
from .skillscan import DEFAULT_MIN_SEVERITY, SEVERITIES, scan_dir
from .paths import HomeScrubber
from .usage import SCHEMA, append_event, usage_dir

EXTENSION = "io.modelcontextprotocol/skills"
MODERN = ("2026-07-28",)  # protocol versions answered statelessly (server/discover, _meta on every request)
LEGACY = ("2025-11-25", "2025-06-18", "2025-03-26")  # answered after `initialize`
DEFAULT_PORT = 8790
PATH = "/mcp"
BODY_LIMIT = 256 * 1024  # bytes in one request
BATCH_LIMIT = 100  # messages in one JSON-RPC batch
MAX_FILES = 512  # per skill, the extension's own limit
MAX_SKILL_BYTES = 16 * 1024 * 1024  # per skill, the extension's own limit
MAX_FILE_BYTES = 1024 * 1024
# A key could read one SKILL.md over and over to make a skill look used. Each key's loads are counted at most once per
# skill every LOAD_GAP_SECONDS, and at most LOADS_PER_HOUR in all; past that the skill is still served but the load is
# not recorded, and the start's output says so once an hour per key. Measured with Claude Code 2.1.346: two real loads
# of one skill came 8 seconds apart at the closest, so the gap does not drop a real load there.
# ceiling: a key can still add LOADS_PER_HOUR loads an hour; the scorecard's events carry the machine, so revoke it.
LOAD_GAP_SECONDS = 5
LOADS_PER_HOUR = 120
CACHE = {"ttlMs": 300_000, "cacheScope": "private"}  # what a client may keep, and for how long: 5 minutes, per key
SKIPPED_FOLDERS = {"__pycache__", "node_modules", ".venv"}
SKILL_NAME = re.compile(r"^[a-z0-9][a-z0-9-]{0,63}$")  # the Agent Skills name rule
FILE_NAME = re.compile(r"^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$")  # one part of a served file's path, safe in a URI
MIME = {".md": "text/markdown", ".py": "text/x-python", ".json": "application/json", ".yaml": "application/yaml",
        ".yml": "application/yaml", ".sh": "text/x-shellscript", ".js": "text/javascript", ".html": "text/html",
        ".css": "text/css", ".csv": "text/csv"}


@dataclass
class Served:
    name: str
    frontmatter: dict
    files: dict[str, bytes]  # relative path -> the text as published, UTF-8
    skill_md_sha256: str  # of SKILL.md as it is on disk, as `skill-hall usage` records it

    def entry(self) -> dict:
        return {"uri": f"skill://{self.name}/SKILL.md", "frontmatter": self.frontmatter,
                "resources": [{"uri": f"skill://{self.name}/{rel}", "digest": "sha256:" + hashlib.sha256(data).hexdigest(),
                               "size": len(data)} for rel, data in sorted(self.files.items())]}


@dataclass
class Snapshot:
    skills: dict[str, Served] = field(default_factory=dict)
    notes: list[str] = field(default_factory=list)  # one line for each skill or file left out, and why


def _plain_files(folder: Path) -> tuple[list[tuple[str, Path]], list[str]]:
    """(relative path, path) of each plain file to serve in the folder, and the relative paths left out."""
    found, left = [], []
    for at, dirs, files in os.walk(folder, followlinks=False):
        here = Path(at)
        keep = []
        for d in sorted(dirs):
            rel = (here / d).relative_to(folder).as_posix()
            if d.startswith(".") or d in SKIPPED_FOLDERS:
                continue
            if (here / d).is_symlink() or not FILE_NAME.match(d):
                left.append(rel + "/")
                continue
            keep.append(d)
        dirs[:] = keep
        for f in sorted(files):
            path = here / f
            rel = path.relative_to(folder).as_posix()
            if f.startswith(".") or f.endswith(".pyc"):
                continue
            if path.is_symlink() or not path.is_file() or not FILE_NAME.match(f):
                left.append(rel)
                continue
            found.append((rel, path))
    return found, left


def skill_files(folder: Path) -> tuple[dict[str, bytes], list[str]]:
    """The files of a skill folder that may leave this machine, by relative path, as they are on disk, and the relative
    paths left out: plain files only (no link is followed), no hidden file or folder, nothing in __pycache__,
    node_modules or .venv, no file over MAX_FILE_BYTES, and only text that is UTF-8. `serve` and a hub's copy of a
    machine's skill (adopt.py) both take a skill's files this way."""
    listed, left = _plain_files(folder)
    files: dict[str, bytes] = {}
    for rel, path in listed:
        try:
            raw = path.read_bytes()
        except OSError:
            left.append(rel)
            continue
        if len(raw) > MAX_FILE_BYTES:
            left.append(rel)
            continue
        try:
            raw.decode("utf-8")
        except UnicodeDecodeError:
            left.append(rel)
            continue
        files[rel] = raw
    return files, left


def _published(value: Any, scrub: ExportScrubber) -> Any:
    if isinstance(value, str):
        return scrub.place(value)
    if isinstance(value, list):
        return [_published(v, scrub) for v in value]
    if isinstance(value, dict):
        return {k: _published(v, scrub) for k, v in value.items()}
    return value


def _record(path: Path) -> dict | None:
    try:
        rec = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return None
    return rec if isinstance(rec, dict) else None


def unchecked_reason(skill: dict, state: Path, min_severity: str = DEFAULT_MIN_SEVERITY) -> str | None:
    """Why this skill's reference version may not be served yet; None when `skill-hall lint` passed it and
    `skill-hall scan` ran Gitleaks on it and found nothing at or above min_severity, both on this exact version
    (the variant hash: the files as they are now, so a change after the check needs a new check)."""
    name, variant = skill["name"], skill.get("reference_variant")
    lint = _record(lint_dir(state) / f"{_lint_name(name)}.json")
    if lint is None or lint.get("skill") != name:
        return "not linted: run `skill-hall lint`"
    if lint.get("variant") != variant:
        return "changed since it was linted: run `skill-hall lint` again"
    if lint.get("passed") is not True and lint.get("rules") != LINT_RULES:
        return "linted under older rules: run `skill-hall lint` again"
    if lint.get("passed") is not True:
        return "lint found problems"
    scan = _record(scan_dir(state) / f"{plain_name(name)}.json")
    if scan is None or scan.get("skill") != name:
        return "not scanned: run `skill-hall scan`"
    if scan.get("variant") != variant:
        return "changed since it was scanned: run `skill-hall scan` again"
    tools = scan.get("tools") if isinstance(scan.get("tools"), dict) else {}
    if not (isinstance(tools.get("gitleaks"), dict) and tools["gitleaks"].get("ran") is True):
        return "Gitleaks did not run on it: install Gitleaks and run `skill-hall scan` again"
    counts = scan.get("by_severity") if isinstance(scan.get("by_severity"), dict) else None
    floor = SEVERITIES.index(min_severity if min_severity in SEVERITIES else DEFAULT_MIN_SEVERITY)
    if counts is None:
        failing = scan.get("findings_total") if isinstance(scan.get("findings_total"), int) else 1
    else:
        failing = sum(n for s, n in counts.items() if s in SEVERITIES and SEVERITIES.index(s) >= floor
                      and isinstance(n, int))
    if failing:
        return f"the scan found {failing} finding{'' if failing == 1 else 's'} at {min_severity} or above"
    return None


def snapshot(catalog: Catalog, home: Path, state: Path | None = None,
             min_severity: str = DEFAULT_MIN_SEVERITY) -> Snapshot:
    """The skills to serve: for each name held in a configured source, the copy in the earliest source. With state,
    only skills whose current version passed `skill-hall lint` and `skill-hall scan` (unchecked_reason); without it,
    every such skill (`skill-hall serve --unchecked`)."""
    scrub = ExportScrubber(home, _external_paths(catalog, HomeScrubber(home)), withhold_links=True)
    instances = {i["id"]: i for i in catalog["instances"]}
    out = Snapshot()
    for skill in catalog["skills"]:
        name = skill["name"]
        held = [(s["source"], iid) for iid in skill["instances"] for s in instances[iid]["sources"] if s["in_layout"]]
        if not held:
            continue  # only in agent tools' folders: not this library's
        if not SKILL_NAME.match(name):
            out.notes.append(f"{name}: left out; a served name is lowercase letters, digits and hyphens")
            continue
        iid = min(held)[1]
        inst = instances[iid]
        if inst["variant"] != skill["reference_variant"]:
            out.notes.append(f"{name}: left out; the earliest source's copy is not the catalog's reference")
            continue
        if state is not None and (why := unchecked_reason(skill, state, min_severity)):
            out.notes.append(f"{name}: left out; {why}")
            continue
        if inst.get("parse_error"):
            out.notes.append(f"{name}: left out; its SKILL.md does not parse ({inst['parse_error']})")
            continue
        folder = catalog.folders[iid]
        raw_files, left = skill_files(folder)
        files: dict[str, bytes] = {}
        total = 0
        for rel, raw in raw_files.items():
            data = scrub.place(raw.decode("utf-8")).encode("utf-8")
            files[rel] = data
            total += len(data)
        if "SKILL.md" not in files:
            out.notes.append(f"{name}: left out; its SKILL.md cannot be served as text")
            continue
        if len(files) > MAX_FILES or total > MAX_SKILL_BYTES:
            out.notes.append(f"{name}: left out; over {MAX_FILES} files or {MAX_SKILL_BYTES} bytes")
            continue
        if left:
            out.notes.append(f"{name}: served without {', '.join(left[:5])}" + (" and more" if len(left) > 5 else "")
                             + " (links, unsafe names, large or non-UTF-8 files are not served)")
        frontmatter = _published(catalog.as_found["instances"][_index(catalog, iid)]["frontmatter"] or {}, scrub)
        out.skills[name] = Served(name, json.loads(json.dumps(frontmatter, default=str)), files,
                                  hashlib.sha256((folder / "SKILL.md").read_bytes()).hexdigest())
    return out


def _index(catalog: Catalog, iid: str) -> int:
    return next(n for n, i in enumerate(catalog["instances"]) if i["id"] == iid)


# ---------- The protocol ----------

def _ok(rid: Any, result: dict) -> dict:
    return {"jsonrpc": "2.0", "id": rid, "result": result}


def _err(rid: Any, code: int, message: str, data: Any = None) -> dict:
    error: dict = {"code": code, "message": message}
    if data is not None:
        error["data"] = data
    return {"jsonrpc": "2.0", "id": rid, "error": error}


CAPABILITIES = {"resources": {}, "extensions": {EXTENSION: {}}}
SERVER_INFO = {"name": "skill-hall", "version": __version__}
INSTRUCTIONS = "Skills from this team's skill library, served read-only by skill-hall."


def answer(msg: Any, skills: dict[str, Served], on_load: Callable[[Served, dict], None]) -> dict | None:
    """The reply to one JSON-RPC message; None for a notification. on_load is called when a SKILL.md is read. A
    request on the 2026-07-28 protocol (server/discover, or _meta naming the version) gets resultType "complete" on its
    result, that protocol's marker of a whole result: Copilot CLI 1.0.128 warns on each result without it."""
    reply = _answer(msg, skills, on_load)
    if reply is not None and isinstance(reply.get("result"), dict) and isinstance(msg, dict):
        params = msg.get("params") if isinstance(msg.get("params"), dict) else {}
        meta = params.get("_meta") if isinstance(params.get("_meta"), dict) else {}
        if msg.get("method") == "server/discover" or meta.get("io.modelcontextprotocol/protocolVersion") in MODERN:
            reply["result"] = {"resultType": "complete", **reply["result"]}
    return reply


def _answer(msg: Any, skills: dict[str, Served], on_load: Callable[[Served, dict], None]) -> dict | None:
    if not isinstance(msg, dict) or msg.get("jsonrpc") != "2.0" or not isinstance(msg.get("method"), str):
        return _err(msg.get("id") if isinstance(msg, dict) else None, -32600, "Invalid request")
    method, rid = msg["method"], msg.get("id")
    params = msg.get("params") if isinstance(msg.get("params"), dict) else {}
    meta = params.get("_meta") if isinstance(params.get("_meta"), dict) else {}
    if "id" not in msg:
        return None  # a notification: nothing to answer
    version = meta.get("io.modelcontextprotocol/protocolVersion")
    if version is not None and version not in MODERN:
        return _err(rid, -32022, "Unsupported protocol version", {"supported": [*MODERN, *LEGACY],
                                                                   "requested": version})
    if method == "server/discover":
        return _ok(rid, {"supportedVersions": [*MODERN, *LEGACY], "capabilities": CAPABILITIES,
                         "serverInfo": SERVER_INFO, "instructions": INSTRUCTIONS, **CACHE})
    if method == "initialize":
        wanted = params.get("protocolVersion")
        return _ok(rid, {"protocolVersion": wanted if wanted in LEGACY else LEGACY[0], "capabilities": CAPABILITIES,
                         "serverInfo": SERVER_INFO, "instructions": INSTRUCTIONS})
    if method == "ping":
        return _ok(rid, {})
    if method == "skills/list":
        return _ok(rid, {"skills": [s.entry() for _, s in sorted(skills.items())], **CACHE})
    if method == "skills/get":
        served = _skill_of(params.get("uri"), skills)
        if served is None or served[1] != "SKILL.md":
            return _err(rid, -32602, "Unknown skill")
        return _ok(rid, {"skill": served[0].entry(), **CACHE})
    if method == "resources/list":
        return _ok(rid, {"resources": [{"uri": f"skill://{s.name}/SKILL.md", "name": s.name,
                                        "description": str(s.frontmatter.get("description") or ""),
                                        "mimeType": "text/markdown"} for _, s in sorted(skills.items())], **CACHE})
    if method == "resources/templates/list":
        return _ok(rid, {"resourceTemplates": [], **CACHE})
    if method == "resources/read":
        served = _skill_of(params.get("uri"), skills)
        if served is None:
            return _err(rid, -32602, "Resource not found")
        skill, rel = served
        if rel == "SKILL.md":
            on_load(skill, meta)
        return _ok(rid, {"contents": [{"uri": f"skill://{skill.name}/{rel}",
                                       "mimeType": MIME.get(os.path.splitext(rel)[1], "text/plain"),
                                       "text": skill.files[rel].decode("utf-8")}], **CACHE})
    if method == "tools/list":
        return _ok(rid, {"tools": [], **CACHE})
    if method == "prompts/list":
        return _ok(rid, {"prompts": [], **CACHE})
    return _err(rid, -32601, "Method not found")


def _skill_of(uri: Any, skills: dict[str, Served]) -> tuple[Served, str] | None:
    if not isinstance(uri, str) or not uri.startswith("skill://") or len(uri) > 1024:
        return None
    name, _, rel = uri[len("skill://"):].partition("/")
    skill = skills.get(name)
    return (skill, rel) if skill is not None and rel in skill.files else None


# ---------- The HTTP server ----------

def is_loopback(host: str) -> bool:
    try:
        return ipaddress.ip_address(host).is_loopback
    except ValueError:
        return host == "localhost"


class ServeError(Exception):
    pass


class SkillServer(ThreadingHTTPServer):
    daemon_threads = True

    def __init__(self, snap: Snapshot, keys: Keys, state: Path, host: str = "127.0.0.1", port: int = DEFAULT_PORT,
                 tls: tuple[Path, Path] | None = None, own_loads: bool = False) -> None:
        if tls is None and not is_loopback(host):
            raise ServeError(f"{host} is not this machine: serve on another address only with HTTPS "
                             "(--tls-cert and --tls-key), or keep 127.0.0.1 behind a proxy that adds it")
        super().__init__((host, port), Handler)
        if tls is not None:
            context = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
            context.minimum_version = ssl.TLSVersion.TLSv1_2
            context.load_cert_chain(str(tls[0]), str(tls[1]))
            # The handshake runs in each request's own thread (Handler.setup), not in accept(): a client that never
            # finishes it would otherwise hold up every other.
            self.socket = context.wrap_socket(self.socket, server_side=True, do_handshake_on_connect=False)
        self.snap = snap
        self.own_loads = own_loads  # --from-hub: a load is this machine's own use, so the push sends it to the hub
        self.keys = keys
        self.state = state
        self.tls = tls is not None
        self.lock = threading.Lock()
        self.clock: Callable[[], float] = time.monotonic
        self._last: dict[tuple[str, str], float] = {}  # (machine, skill) -> when its last load was counted
        self._hour: dict[str, list[float]] = {}  # machine -> when its loads in the last hour were counted
        self._warned: dict[str, float] = {}  # machine -> when it was last named for passing the cap

    def handle_error(self, request, client_address) -> None:
        """A request that fails (a TLS handshake never finished, a client that hung up) is dropped quietly: the base
        class would print a traceback naming the client's address, and nothing of a request is kept. A failure of
        this server's own (not a network error) is still named, by its kind only."""
        exc = sys.exc_info()[1]
        if exc is not None and not isinstance(exc, OSError):  # ssl.SSLError and socket timeouts are OSErrors
            print(f"skill-hall serve: a request failed ({type(exc).__name__})", file=sys.stderr)

    def url(self) -> str:
        host, port = self.server_address[:2]
        return f"{'https' if self.tls else 'http'}://{host}:{port}{PATH}"

    def counts(self, machine: str, skill: str) -> bool:
        """Whether this load is recorded: not within LOAD_GAP_SECONDS of the key's last load of the skill, and under the
        key's LOADS_PER_HOUR. Call with the lock held."""
        at = self.clock()
        last = self._last.get((machine, skill))
        if last is not None and at - last < LOAD_GAP_SECONDS:
            return False
        hour = [t for t in self._hour.get(machine, []) if at - t < 3600]
        self._hour[machine] = hour
        if len(hour) >= LOADS_PER_HOUR:
            if at - self._warned.get(machine, -3600.0) >= 3600:
                self._warned[machine] = at
                print(f"skill-hall serve: {machine} passed {LOADS_PER_HOUR} loads in an hour; its further loads are "
                      "served but not counted for now (revoke its key if that is not real use)", file=sys.stderr,
                      flush=True)
            return False
        hour.append(at)
        self._last[(machine, skill)] = at
        return True

    def loaded(self, skill: Served, machine: str, meta: dict) -> None:
        now = datetime.now(timezone.utc)
        event = {"schema": SCHEMA, "ts": now.strftime("%Y-%m-%dT%H:%M:%SZ"), "skill": skill.name,
                 "skill_sha256": skill.skill_md_sha256, "invoked_by": None, "tool": None, "session": None,
                 "machine": machine, "via": "mcp"}
        if self.own_loads:  # this machine's own agents: no machine field, so `hub push` sends it on as this machine's
            event.pop("machine")
            event["client"] = machine
        with self.lock:
            if self.counts(machine, skill.name):
                append_event(usage_dir(self.state), event, now)


class Handler(BaseHTTPRequestHandler):
    server: SkillServer
    server_version = "skill-hall"
    sys_version = ""
    timeout = 30  # seconds a connection may sit idle or send slowly before it is closed

    def setup(self) -> None:
        self.request.settimeout(self.timeout)
        if isinstance(self.request, ssl.SSLSocket):
            self.request.do_handshake()
        super().setup()

    def log_message(self, format: str, *args) -> None:  # noqa: A002 - the base class's name
        pass  # nothing of a request is kept

    def _reply(self, code: int, value: Any = None, extra: dict | None = None) -> None:
        data = b"" if value is None else json.dumps(value).encode("utf-8")
        self.send_response(code)
        for name, text in {"Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", **(extra or {})}.items():
            self.send_header(name, text)
        if value is not None:
            self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(data)

    def do_GET(self) -> None:  # noqa: N802 - the base class's name
        self._reply(405 if self.path == PATH else 404, extra={"Allow": "POST"} if self.path == PATH else None)

    do_HEAD = do_DELETE = do_PUT = do_GET  # noqa: N815

    def do_POST(self) -> None:  # noqa: N802 - the base class's name
        if self.path != PATH:
            self._reply(404)
            return
        if self.headers.get("Origin") is not None:
            self._reply(403, {"error": "keys are for agents, not browser pages"})
            return
        machine = self.server.keys.machine_of(self.headers.get("Authorization"), scope="skills")
        if machine is None:
            self._reply(401, {"error": "a key made with `skill-hall hub keys add NAME --scope skills` is needed"},
                        {"WWW-Authenticate": 'Bearer realm="skill-hall"'})
            return
        if not (self.headers.get("Content-Type") or "").split(";")[0].strip().lower() == "application/json":
            self._reply(415, {"error": "send JSON"})
            return
        try:
            length = int(self.headers.get("Content-Length") or "")
        except ValueError:
            self._reply(411)
            return
        if length < 0 or length > BODY_LIMIT:
            self._reply(413)
            return
        try:
            msg = json.loads(self.rfile.read(length))
        except (ValueError, RecursionError):  # RecursionError: JSON nested deeper than the parser goes
            self._reply(400, _err(None, -32700, "Parse error"))
            return
        if isinstance(msg, list) and not 0 < len(msg) <= BATCH_LIMIT:
            self._reply(400, _err(None, -32600, f"Invalid request: a batch holds 1 to {BATCH_LIMIT} messages"))
            return
        skills = self.server.snap.skills

        def on_load(skill: Served, meta: dict) -> None:
            self.server.loaded(skill, machine, meta)

        batch = msg if isinstance(msg, list) else [msg]
        replies = [r for r in (answer(m, skills, on_load) for m in batch) if r is not None]
        if not replies:
            self._reply(202)
            return
        self._reply(200, replies if isinstance(msg, list) else replies[0])
