"""Skill-use events (ADR 0005, schema skill-use/0) and the Claude Code hook adapter that writes them.

The hook builds a new event from a handful of allowed values; it never forwards the hook input with fields removed,
so a field an agent tool adds later cannot slip through. Prompt text, command arguments, paths, the transcript and the
raw session id are never written. The hook always exits 0, prints nothing (stdout on UserPromptExpansion would become
context the agent sees), and counts its errors in a local file.

Kept free of the catalog and web modules so the hook starts fast.
"""

from __future__ import annotations

import hashlib
import hmac
import json
import os
import re
import secrets
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Iterable, Iterator, Mapping

SCHEMA = "skill-use/0"
COST_SCHEMA = "skill-cost/0"
TOOLS = ("claude-code",)  # agent tools with an adapter; ADR 0005 lists the others
_NAME = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._:\-]{0,127}$")  # a skill or command name, plugin prefix allowed
_SOURCES = ("userSettings", "projectSettings", "policySettings", "localSettings", "plugin", "builtin", "bundled",
            "managed")
_HASH_CHARS = 16


def state_dir(env: Mapping[str, str], home: Path) -> Path:
    value = env.get("XDG_STATE_HOME", "")
    base = Path(value) if value and os.path.isabs(value) else home / ".local" / "state"
    return base / "skill-hall"


def usage_dir(state: Path) -> Path:
    return state / "usage"


def cost_dir(state: Path) -> Path:
    return state / "cost"


def utc_now() -> datetime:
    return datetime.now(timezone.utc).replace(microsecond=0)


def iso(ts: datetime) -> str:
    return ts.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


# The keyed hash. The key never leaves the machine, so the hashes cannot be reversed by guessing ids elsewhere.

def load_key(state: Path) -> bytes:
    """The random key in the state folder, made on first use (readable by this user only)."""
    path = state / "usage.key"
    try:
        key = bytes.fromhex(path.read_text(encoding="ascii").strip())
        if len(key) >= 32:
            return key
    except (OSError, ValueError):
        pass
    state.mkdir(parents=True, exist_ok=True)
    key = secrets.token_bytes(32)
    tmp = path.with_name(f".usage.key.{os.getpid()}")
    fd = os.open(tmp, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, "w", encoding="ascii") as fh:
        fh.write(key.hex() + "\n")
    try:
        os.link(tmp, path)  # first writer wins: two sessions starting at once agree on one key
    except FileExistsError:
        pass
    finally:
        tmp.unlink(missing_ok=True)
    return bytes.fromhex(path.read_text(encoding="ascii").strip())


def keyed_hash(key: bytes, value: str) -> str:
    return hmac.new(key, value.encode("utf-8", "surrogatepass"), hashlib.sha256).hexdigest()[:_HASH_CHARS]


# Writing and reading the monthly JSONL files.

def append_event(folder: Path, event: Mapping[str, Any], when: datetime) -> Path:
    """One line, one write call, O_APPEND: lines from sessions writing at once do not interleave."""
    folder.mkdir(parents=True, exist_ok=True)
    path = folder / f"{when.strftime('%Y-%m')}.jsonl"
    line = (json.dumps(event, ensure_ascii=True, separators=(", ", ": ")) + "\n").encode("ascii")
    fd = os.open(path, os.O_WRONLY | os.O_APPEND | os.O_CREAT, 0o600)
    try:
        os.write(fd, line)
    finally:
        os.close(fd)
    return path


def read_events(folder: Path, schema: str) -> Iterator[dict]:
    """Every well-formed event of the schema in the folder's monthly files; a broken line is skipped."""
    if not folder.is_dir():
        return
    for path in sorted(folder.glob("*.jsonl")):
        try:
            with path.open("r", encoding="utf-8", errors="replace") as fh:
                for line in fh:
                    try:
                        event = json.loads(line)
                    except ValueError:
                        continue
                    if isinstance(event, dict) and event.get("schema") == schema:
                        yield event
        except OSError:
            continue


def count_error(state: Path, kind: str) -> None:
    """Add one to the hook's error count; never raises."""
    try:
        state.mkdir(parents=True, exist_ok=True)
        path = state / "usage-errors.json"
        try:
            counts = json.loads(path.read_text(encoding="utf-8"))
            if not isinstance(counts, dict):
                counts = {}
        except (OSError, ValueError):
            counts = {}
        counts[kind] = int(counts.get(kind, 0)) + 1 if isinstance(counts.get(kind, 0), int) else 1
        counts["last"] = iso(utc_now())
        path.write_text(json.dumps(counts, sort_keys=True) + "\n", encoding="utf-8")
    except Exception:  # noqa: BLE001 - the hook must never fail
        pass


# The Claude Code adapter.

def _name(value: Any) -> str | None:
    if isinstance(value, str):
        value = value.strip().lstrip("/")
        if _NAME.match(value):
            return value
    return None


def _project_root(cwd: Any) -> Path | None:
    """The nearest folder at or above cwd holding .git, found without running git (the hook must be fast)."""
    if not isinstance(cwd, str) or not os.path.isabs(cwd):
        return None
    here = Path(cwd)
    for folder in (here, *here.parents):
        if (folder / ".git").exists():
            return folder
    return None


def _skill_md_sha256(name: str, source: str | None, home: Path, project: Path | None, cwd: Any) -> str | None:
    """SHA-256 of the SKILL.md Claude Code loads for a user or project skill; None when it is not found cheaply."""
    if ":" in name:
        return None  # a plugin's skill: its folder is in the plugin cache; the catalog has it, the hook does not look
    places = []
    if source in (None, "projectSettings", "localSettings"):
        for root in [p for p in (Path(cwd) if isinstance(cwd, str) and os.path.isabs(cwd) else None, project) if p]:
            places.append(root / ".claude" / "skills" / name / "SKILL.md")
    if source in (None, "userSettings"):
        places.append(home / ".claude" / "skills" / name / "SKILL.md")
    for path in places:
        try:
            if path.stat().st_size > 4 * 1024 * 1024:
                return None
            return hashlib.sha256(path.read_bytes()).hexdigest()
        except OSError:
            continue
    return None


def claude_code_event(data: Mapping[str, Any], key: bytes, home: Path, now: datetime) -> dict | None:
    """The skill-use/0 event for one Claude Code hook input, or None when the input is not a skill start."""
    event_name = data.get("hook_event_name")
    source = None
    if event_name == "PreToolUse" and data.get("tool_name") == "Skill":
        tool_input = data.get("tool_input")
        if not isinstance(tool_input, dict):
            return None
        name = _name(tool_input.get("skill")) or _name(tool_input.get("command"))
        invoked_by = "model"
    elif event_name == "UserPromptExpansion" and data.get("expansion_type") == "slash_command":
        name = _name(data.get("command_name"))
        invoked_by = "user"
        raw_source = data.get("command_source")
        source = raw_source if raw_source in _SOURCES else None
    else:
        return None
    if name is None:
        return None
    session = data.get("session_id")
    cwd = data.get("cwd")
    project = _project_root(cwd)
    event: dict[str, Any] = {
        "schema": SCHEMA,
        "ts": iso(now),
        "skill": name,
        "skill_sha256": _skill_md_sha256(name, source, home, project, cwd),
        "invoked_by": invoked_by,
        "tool": "claude-code",
        "session": keyed_hash(key, session) if isinstance(session, str) and session else None,
    }
    if project is not None:
        event["project"] = keyed_hash(key, str(project))
    if source is not None:
        event["command_source"] = source
    return event


def run_hook(tool: str, stdin_text: str, env: Mapping[str, str], home: Path) -> None:
    """Record one event from a hook's input. Never raises and never prints."""
    state = state_dir(env, home)
    try:
        if tool != "claude-code":
            count_error(state, "unknown-tool")
            return
        try:
            data = json.loads(stdin_text)
        except ValueError:
            count_error(state, "bad-input")
            return
        if not isinstance(data, dict):
            count_error(state, "bad-input")
            return
        now = utc_now()
        event = claude_code_event(data, load_key(state), home, now)
        if event is not None:
            append_event(usage_dir(state), event, now)
    except Exception as exc:  # noqa: BLE001 - the hook must never fail the agent session
        count_error(state, type(exc).__name__)


def claude_code_settings(command: str) -> dict:
    """The hooks block for ~/.claude/settings.json."""
    hook = [{"type": "command", "command": f"{command} usage hook claude-code", "timeout": 2}]
    return {"hooks": {
        "PreToolUse": [{"matcher": "Skill", "hooks": hook}],
        "UserPromptExpansion": [{"hooks": hook}],
    }}


def within(events: Iterable[dict], since: datetime) -> Iterator[dict]:
    cutoff = iso(since)
    for event in events:
        ts = event.get("ts")
        if isinstance(ts, str) and ts >= cutoff:
            yield event
