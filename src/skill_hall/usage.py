"""Skill-use events (ADR 0005, schemas skill-use/0 and skill-end/0) and the Claude Code hook adapter that writes them.

A skill starts when the agent calls the Skill tool or a person types its command. It ends when that turn ends (Stop,
StopFailure, Interrupt), when the session ends, or when the next skill starts in the same session. Between the two,
the hook keeps one small file per open skill in the state folder; tool calls that fail while it is open are counted
there by tool, never with their error text. The end event carries the skill's wall time, how the turn ended and the
failed tool calls.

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
import shlex
import shutil
import sys
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Iterable, Iterator, Mapping

SCHEMA = "skill-use/0"
END_SCHEMA = "skill-end/0"
COST_SCHEMA = "skill-cost/0"
TOOLS = ("claude-code", "codex", "gemini-cli", "antigravity", "opencode", "copilot")  # agent tools with an adapter (adapters.py)
# The agent tools whose runs list the files they read (skill-end/0 files_read): skill-hall's hooks for the others do
# not record reads yet, so their ends carry no files_read at all, which is not the same as an empty list.
READS_RECORDED = ("claude-code",)
_NAME = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._:\-]{0,127}$")  # a skill or command name, plugin prefix allowed
_SOURCES = ("userSettings", "projectSettings", "policySettings", "localSettings", "plugin", "builtin", "bundled",
            "managed")
_HASH_CHARS = 16
# How a skill's span ended. "next-skill": another skill started in the same session before the turn ended.
# "unknown": the end was not seen (a hook did not run, or the next prompt's skill started first); no time is given.
OUTCOMES = ("done", "api-error", "interrupted", "session-ended", "next-skill", "unknown")
# Claude Code's StopFailure error types (hooks reference); anything else is kept as "unknown".
_API_ERRORS = ("rate_limit", "authentication_failed", "oauth_org_not_allowed", "account_on_hold", "billing_error",
               "invalid_request", "model_not_found", "server_error", "max_output_tokens", "cloud_credential_error",
               "unknown")
# Built-in tool names kept as they are on a failed call; an MCP tool is kept as "mcp" and anything else as "other",
# so a private server or tool name never reaches the file.
_BUILTIN_TOOLS = ("Bash", "PowerShell", "Read", "Edit", "MultiEdit", "Write", "NotebookEdit", "Glob", "Grep", "LS",
                  "WebFetch", "WebSearch", "Agent", "Task", "Skill", "TodoWrite", "Monitor")
_OPEN_MAX_AGE_S = 24 * 3600  # an open skill older than this is stale: its turn ended without a hook running


def state_dir(env: Mapping[str, str], home: Path) -> Path:
    value = env.get("XDG_STATE_HOME", "")
    base = Path(value) if value and os.path.isabs(value) else home / ".local" / "state"
    return base / "skill-hall"


def usage_dir(state: Path) -> Path:
    return state / "usage"


def cost_dir(state: Path) -> Path:
    return state / "cost"


def open_dir(state: Path) -> Path:
    return state / "open"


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


def _tool_class(name: Any) -> str:
    if isinstance(name, str) and name in _BUILTIN_TOOLS:
        return name
    if isinstance(name, str) and name.startswith("mcp__"):
        return "mcp"
    return "other"


def _open_path(state: Path, session: str) -> Path:
    return open_dir(state) / f"{session}.json"


def _write_atomic(path: Path, data: Mapping[str, Any]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_name(f".{path.name}.{os.getpid()}")
    fd = os.open(tmp, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, "w", encoding="ascii") as fh:
        fh.write(json.dumps(data, ensure_ascii=True) + "\n")
    os.replace(tmp, path)


def is_open(state: Path, session: str, skill: str, prompt: str | None) -> bool:
    """Whether this skill is already open in the session on this prompt: an adapter that sees a skill start from a
    file read (Codex, Antigravity) sees the same start again when the agent reads the file twice."""
    try:
        opened = json.loads(_open_path(state, session).read_text(encoding="ascii"))
    except (OSError, ValueError):
        return False
    return isinstance(opened, dict) and opened.get("skill") == skill and opened.get("prompt") == prompt


def open_skill(state: Path, start: Mapping[str, Any], prompt: str | None, now_s: float) -> None:
    """Remember the skill that just started in its session. The session's earlier skill ends here as "next-skill" when
    it started on the same prompt; from an earlier prompt, its turn ended unseen (the turn-end hooks run in the
    background and can come after the next prompt's first hook), so it ends as "unknown"."""
    session = start.get("session")
    if not isinstance(session, str):
        return  # no session id: nothing can tie the end to this start
    close_skill(state, session, "next-skill", None, now_s, prompt, other_prompt="unknown")
    _write_atomic(_open_path(state, session), {
        "skill": start["skill"], "started": start["ts"], "t0": now_s, "invoked_by": start.get("invoked_by"),
        "prompt": prompt, "tool": start.get("tool"), **({"project": start["project"]} if "project" in start else {}),
    })


READS_KEPT = 50  # the most files one run's end event lists
_READ_DEPTH = 8  # how far above a read file its skill folder may be


def _skill_folder_of(path: Path, skill: str) -> Path | None:
    """The folder of the open skill that holds a file: the nearest folder above it holding SKILL.md, when that folder
    is named as the skill (for a plugin's skill, plugin:name, as the part after the colon)."""
    want = skill.split(":", 1)[-1]
    for folder in list(path.parents)[:_READ_DEPTH]:
        if (folder / "SKILL.md").is_file():
            return folder if folder.name == want else None
    return None


def note_read(state: Path, session: str, file_path: Any) -> None:
    """Note a file the agent read while a skill is open, when the file is inside that skill's own folder: its path
    relative to the folder (SKILL.md, references/api.md). Files elsewhere are not noted, nor is anything about them.
    One appended line per read, as note_failure does."""
    if not isinstance(file_path, str) or not os.path.isabs(file_path) or "\n" in file_path:
        return
    try:
        opened = json.loads(_open_path(state, session).read_text(encoding="ascii"))
    except (OSError, ValueError):
        return
    skill = _name(opened.get("skill")) if isinstance(opened, dict) else None
    if skill is None:
        return
    path = Path(os.path.normpath(file_path))
    folder = _skill_folder_of(path, skill)
    if folder is None:
        return
    rel = path.relative_to(folder).as_posix()
    if len(rel) > 200:
        return
    reads = open_dir(state) / f"{session}.read"
    try:
        if reads.stat().st_size > 64 * 1024:
            return
    except OSError:
        pass
    fd = os.open(reads, os.O_WRONLY | os.O_APPEND | os.O_CREAT, 0o600)
    try:
        os.write(fd, (json.dumps(rel) + "\n").encode("ascii"))
    finally:
        os.close(fd)


def _reads(path: Path) -> list[str]:
    out: list[str] = []
    try:
        lines = path.read_text(encoding="ascii").splitlines()
    except (OSError, UnicodeDecodeError):
        return out
    for line in lines:
        try:
            rel = json.loads(line)
        except ValueError:
            continue
        if isinstance(rel, str) and rel not in out:
            out.append(rel)
    return out[:READS_KEPT]


def note_failure(state: Path, session: str, tool_name: Any) -> None:
    """Count one failed tool call against the session's open skill, if one is open. One appended line per call, so
    calls failing at once do not lose counts."""
    if not _open_path(state, session).exists():
        return
    fd = os.open(open_dir(state) / f"{session}.fail", os.O_WRONLY | os.O_APPEND | os.O_CREAT, 0o600)
    try:
        os.write(fd, (_tool_class(tool_name) + "\n").encode("ascii"))
    finally:
        os.close(fd)


def close_skill(state: Path, session: str, outcome: str, api_error: str | None, now_s: float,
                prompt: str | None = None, other_prompt: str | None = None) -> dict | None:
    """Write the skill-end/0 event for the session's open skill and forget it; None when no skill is open.

    With a prompt (a keyed hash), a skill opened on a different prompt is left open (other_prompt None): a late
    background Stop from the last turn must not end the skill this turn started. With other_prompt, it ends as that
    outcome instead, with no time."""
    path = _open_path(state, session)
    if prompt is not None and other_prompt is None:
        try:
            opened_prompt = json.loads(path.read_text(encoding="ascii")).get("prompt")
        except (OSError, ValueError, AttributeError):
            return None
        if opened_prompt is not None and opened_prompt != prompt:
            return None
    fail = open_dir(state) / f"{session}.fail"
    reads = open_dir(state) / f"{session}.read"
    claimed = path.with_name(f".{path.name}.closing.{os.getpid()}")
    try:
        os.replace(path, claimed)  # whoever renames it first closes it: two hooks never write two ends
    except OSError:
        return None
    try:
        try:
            opened = json.loads(claimed.read_text(encoding="ascii"))
        except (OSError, ValueError):
            return None
        failures: dict[str, int] = {}
        try:
            for line in fail.read_text(encoding="ascii").split():
                tool = line if line in ("mcp", "other") else _tool_class(line)
                failures[tool] = failures.get(tool, 0) + 1
        except OSError:
            pass
        t0 = opened.get("t0")
        name = _name(opened.get("skill"))
        if name is None or not isinstance(t0, (int, float)):
            return None
        if other_prompt is not None and prompt is not None and opened.get("prompt") not in (None, prompt):
            outcome = other_prompt
        stale = outcome == "unknown" or now_s - t0 > _OPEN_MAX_AGE_S or now_s < t0
        now = datetime.fromtimestamp(now_s, timezone.utc).replace(microsecond=0)
        event: dict[str, Any] = {
            "schema": END_SCHEMA,
            "ts": iso(now),
            "skill": name,
            "started": opened.get("started") if isinstance(opened.get("started"), str) else None,
            "invoked_by": opened.get("invoked_by") if opened.get("invoked_by") in ("model", "user") else None,
            "tool": opened.get("tool") if opened.get("tool") in TOOLS else "claude-code",
            "session": session,
            "outcome": "unknown" if stale else outcome,
            "duration_ms": None if stale else int(round((now_s - t0) * 1000)),
            "tool_failures": sum(failures.values()),
            "failed_tools": dict(sorted(failures.items())),
        }
        if isinstance(opened.get("project"), str):
            event["project"] = opened["project"]
        if event["tool"] in READS_RECORDED:
            event["files_read"] = _reads(reads)
        if outcome == "api-error" and not stale:
            event["api_error"] = api_error if api_error in _API_ERRORS else "unknown"
        append_event(usage_dir(state), event, now)
        return event
    finally:
        claimed.unlink(missing_ok=True)
        fail.unlink(missing_ok=True)
        reads.unlink(missing_ok=True)


def handle_claude_code(data: Mapping[str, Any], state: Path, home: Path) -> None:
    """Act on one Claude Code hook input: a skill start, a failed tool call, or the end of a turn or session."""
    event_name = data.get("hook_event_name")
    now_s = time.time()
    now = datetime.fromtimestamp(now_s, timezone.utc).replace(microsecond=0)
    key = load_key(state)
    raw_prompt = data.get("prompt_id")
    prompt = keyed_hash(key, raw_prompt) if isinstance(raw_prompt, str) and raw_prompt else None
    start = claude_code_event(data, key, home, now)
    if start is not None:
        append_event(usage_dir(state), start, now)
        open_skill(state, start, prompt, now_s)
        return
    raw = data.get("session_id")
    if not isinstance(raw, str) or not raw:
        return
    session = keyed_hash(key, raw)
    if event_name == "PostToolUseFailure":
        if data.get("is_interrupt") is not True:
            note_failure(state, session, data.get("tool_name"))
    elif event_name == "PostToolUse" and data.get("tool_name") == "Read":
        tool_input = data.get("tool_input")
        note_read(state, session, tool_input.get("file_path") if isinstance(tool_input, dict) else None)
    elif event_name == "Stop":
        close_skill(state, session, "done", None, now_s, prompt)
    elif event_name == "StopFailure":
        error = data.get("error")
        close_skill(state, session, "api-error", error if isinstance(error, str) else None, now_s, prompt)
    elif event_name == "Interrupt":
        close_skill(state, session, "interrupted", None, now_s, prompt)
    elif event_name == "SessionEnd":
        close_skill(state, session, "session-ended", None, now_s)


def hook_reply(tool: str) -> str:
    """What the hook prints for a tool: nothing for most; an empty JSON object where the tool parses stdout as JSON
    (Gemini CLI parses stdout on exit 0; Antigravity expects an object, and a hook whose output it cannot read fails
    the tool call)."""
    return "{}\n" if tool in ("gemini-cli", "antigravity") else ""


def run_hook(tool: str, stdin_text: str, env: Mapping[str, str], home: Path) -> str:
    """Record what one hook input says and return what the hook must print (hook_reply). Never raises."""
    state = state_dir(env, home)
    try:
        if tool not in TOOLS:
            count_error(state, "unknown-tool")
            return ""
        try:
            data = json.loads(stdin_text)
        except ValueError:
            count_error(state, "bad-input")
            return hook_reply(tool)
        if not isinstance(data, dict):
            count_error(state, "bad-input")
            return hook_reply(tool)
        if tool == "claude-code":
            handle_claude_code(data, state, home)
        else:
            from .adapters import handle  # not loaded for Claude Code, the tool whose start hooks run in line
            handle(tool, data, state, home)
    except Exception as exc:  # noqa: BLE001 - the hook must never fail the agent session
        count_error(state, type(exc).__name__)
    return hook_reply(tool)


def _shell_path(path: Path, home: Path | None) -> str:
    """A path for a hook's shell command; one under the home folder is written from "$HOME", so the printed block and
    the settings file never hold the user's home path."""
    if home is not None:
        try:
            rel = path.relative_to(home)
            return '"$HOME"/' + shlex.quote(rel.as_posix())
        except ValueError:
            pass
    return shlex.quote(str(path))


def hook_program(argv0: str | None = None, executable: str | None = None) -> list[Path | str]:
    """The program a hook runs to reach this install, as words: the absolute path of the `skill-hall` script that is
    running, or this Python with `-m skill_hall`. Never the bare name, so the hook works when skill-hall is not on PATH
    (a clone's .venv, a pipx install outside the agent tool's PATH)."""
    argv0 = sys.argv[0] if argv0 is None else argv0
    executable = sys.executable if executable is None else executable
    if argv0 and Path(argv0).name.startswith("skill-hall"):
        script = Path(argv0)
        if not script.is_absolute():
            found = None if os.sep in argv0 else shutil.which(argv0)
            script = Path(found) if found else script.absolute()
        if script.is_file():
            return [script]
    return [Path(executable), "-m", "skill_hall"]


def hook_command(argv0: str | None = None, executable: str | None = None, home: Path | None = None) -> str:
    """hook_program as one shell command; a path under the home folder is written from "$HOME"."""
    return " ".join(_shell_path(w, home) if isinstance(w, Path) else w for w in hook_program(argv0, executable))


def claude_code_settings(command: str) -> dict:
    """The hooks block for ~/.claude/settings.json. The start hooks run in line (2 s cap) so the start time is right;
    the end and failure hooks run in the background, so a turn never waits on them."""
    run = f"{command} usage hook claude-code"
    start = [{"type": "command", "command": run, "timeout": 2}]
    later = [{"type": "command", "command": run, "timeout": 5, "async": True}]
    return {"hooks": {
        "PreToolUse": [{"matcher": "Skill", "hooks": start}],
        "UserPromptExpansion": [{"hooks": start}],
        "PostToolUse": [{"matcher": "Read", "hooks": later}],
        "PostToolUseFailure": [{"hooks": later}],
        "Stop": [{"hooks": later}],
        "StopFailure": [{"hooks": later}],
        "Interrupt": [{"hooks": later}],
        "SessionEnd": [{"hooks": later}],
    }}


_EVENT_TS = re.compile(r"\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z\Z")
FUTURE_SLACK = timedelta(days=1)  # a machine whose clock runs this far ahead still counts; further is a wrong clock


def within(events: Iterable[dict], since: datetime, until: datetime | None = None) -> Iterator[dict]:
    """The events from `since` on. A time is compared as text, so only one written as skill-hall writes it counts
    (another form, "garbage" say, sorts after every date); nor does one more than FUTURE_SLACK after `until` (now by
    default), which would otherwise count in every window to come."""
    cutoff = iso(since)
    latest = iso((until or datetime.now(timezone.utc)) + FUTURE_SLACK)
    for event in events:
        ts = event.get("ts")
        if isinstance(ts, str) and _EVENT_TS.match(ts) and cutoff <= ts <= latest:
            yield event
