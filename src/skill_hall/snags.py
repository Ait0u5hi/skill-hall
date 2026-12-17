"""Snags: an agent's own note that a skill let it down (schema snag/0), and the skill that tells agents to log one.

A snag is logged by the agent that hit it, while it works: `skill-hall snag SKILL --tried T --expected E --got G
[--fix F]`. It records what the agent tried, what the skill led it to expect, what happened instead and, if it has
one, a suggested fix to the skill. The page lists them by skill; each can become an eval task with the person-run form
of the same command, `skill-hall snag SKILL --problem TEXT` (harvest.py).

A snag is free text an agent wrote, so it is kept on this machine:
- each field is cut to FIELD_MAX characters, with its whitespace folded to single spaces;
- a field that looks like it holds a secret (the same check `skill-hall harvest` uses) is left out, and the home
  folder's path is written as `~`;
- nothing else is read: no prompt, transcript, file or environment variable but the agent tool's own marker;
- the events go to the state folder's snags/ files, readable by this user only, and are sent to a hub only when the
  configuration file says `hub: send_snags: true` (hub.py).

Kept free of the catalog and web modules: an agent runs this in the middle of its work.
"""

from __future__ import annotations

import fcntl
import hashlib
import json
import os
import secrets
import shlex
from datetime import datetime
from pathlib import Path
from typing import Any, Iterable, Iterator, Mapping

from .harvest import _SECRET
from .usage import TOOLS, _NAME, _project_root, _skill_md_sha256, append_event, iso, read_events, utc_now

SNAG_SCHEMA = "snag/0"
FIELDS = ("tried", "expected", "got", "fix")
REQUIRED = ("tried", "expected", "got")
FIELD_MAX = 500  # characters in one field
FIELD_MIN = 3
UI_SNAGS = 500  # the newest snags the web view gets
SKILL_NAME = "log-snag"


class SnagError(Exception):
    """A problem the agent can fix: the message says what to do."""


def snags_dir(state: Path) -> Path:
    return state / "snags"


def clean_field(value: Any, home: Path | None = None) -> str | None:
    """The field as it may be kept, or None to leave it out: not text, too short, or holding what looks like a
    secret. Whitespace folds to single spaces, the home folder's path becomes `~`, and the text is cut to FIELD_MAX."""
    if not isinstance(value, str):
        return None
    text = " ".join(value.split())
    if len(text) < FIELD_MIN or _SECRET.search(text):
        return None
    if home is not None and len(str(home)) > 1:
        text = text.replace(str(home), "~")
    if len(text) > FIELD_MAX:
        text = text[:FIELD_MAX - 3].rstrip() + "..."
    return text


def agent_tool(given: str | None, env: Mapping[str, str]) -> str | None:
    """The agent tool that logged it: the one named, else Claude Code when its own marker is set, else unknown."""
    if given:
        return given if given in TOOLS else None
    return "claude-code" if env.get("CLAUDECODE") == "1" else None


def _same(event: Mapping[str, Any], skill: str, fields: Mapping[str, str | None]) -> bool:
    return event.get("skill") == skill and all(event.get(k) == fields.get(k) for k in REQUIRED)


def log_snag(state: Path, home: Path, skill: str, given: Mapping[str, Any], tool: str | None = None,
             cwd: str | None = None, now: datetime | None = None) -> tuple[dict, list[str], bool]:
    """Write one snag/0 event. Returns (the event, the fields left out, whether it was new): the same skill with the
    same tried, expected and got in this month's file is one snag, written once."""
    if not isinstance(skill, str) or not _NAME.match(skill.strip().lstrip("/")):
        raise SnagError(f"{skill!r} is not a skill name")
    skill = skill.strip().lstrip("/")
    fields = {k: clean_field(given.get(k), home) for k in FIELDS}
    dropped = [k for k in FIELDS if given.get(k) is not None and fields[k] is None]
    if all(fields[k] is None for k in REQUIRED):
        raise SnagError("nothing to keep: --tried, --expected and --got were empty, too short, or looked like they "
                        "hold a secret. Describe the problem without secrets, customer data or prompt text.")
    when = now or utc_now()
    folder = snags_dir(state)
    month = folder / f"{when.strftime('%Y-%m')}.jsonl"
    sha = _skill_md_sha256(skill, None, home, _project_root(cwd), cwd)
    folder.mkdir(parents=True, exist_ok=True)
    # Held from the look for the same snag to the write: two agents logging the same snag at once (parallel
    # sessions, or one agent retrying) would otherwise both find none and both write it.
    fd = os.open(state / ".snags.lock", os.O_RDWR | os.O_CREAT, 0o600)
    try:
        fcntl.flock(fd, fcntl.LOCK_EX)
        for event in read_events_in(month):
            if _same(event, skill, fields):
                return event, dropped, False
        event = {"schema": SNAG_SCHEMA, "ts": iso(when), "id": secrets.token_hex(8), "skill": skill,
                 "skill_sha256": sha, "tool": tool, **fields}
        append_event(folder, event, when)
    finally:
        os.close(fd)  # closing the file lets go of the lock
    return event, dropped, True


def read_events_in(path: Path) -> Iterator[dict]:
    """The snag events in one monthly file; a broken line is skipped."""
    try:
        with path.open("r", encoding="utf-8", errors="replace") as fh:
            for line in fh:
                try:
                    event = json.loads(line)
                except ValueError:
                    continue
                if isinstance(event, dict) and event.get("schema") == SNAG_SCHEMA:
                    yield event
    except OSError:
        return


def read_snags(state: Path) -> list[dict]:
    """Every snag on this machine (and, on a hub, every one sent to it), newest first."""
    out = [e for e in read_events(snags_dir(state), SNAG_SCHEMA) if isinstance(e.get("ts"), str)
           and isinstance(e.get("skill"), str)]
    out.sort(key=lambda e: e["ts"], reverse=True)
    return out


def problem_text(event: Mapping[str, Any]) -> str:
    """The problem as `skill-hall snag SKILL --problem` takes it: what was expected and what happened instead."""
    parts = []
    if event.get("expected"):
        parts.append(f"Expected: {event['expected']}")
    if event.get("got"):
        parts.append(f"Got: {event['got']}")
    if not parts and event.get("tried"):
        parts.append(f"Went wrong when: {event['tried']}")
    return " ".join(p if p.endswith((".", "!", "?")) else p + "." for p in parts)


def eval_command(event: Mapping[str, Any]) -> str:
    """The command that turns the snag into an eval task in the skill's private spec."""
    return f"skill-hall snag {shlex.quote(str(event.get('skill')))} --problem {shlex.quote(problem_text(event))}"


def ui_snags(events: Iterable[dict], limit: int = UI_SNAGS) -> list[dict]:
    """What the web view shows of each snag, newest first: the fields, where it came from, and the eval command."""
    out = []
    for e in events:
        if len(out) >= limit:
            break
        sha = e.get("skill_sha256")
        out.append({"id": e.get("id") if isinstance(e.get("id"), str) else hashlib.sha256(
                        f"{e.get('ts')}|{e.get('skill')}|{e.get('got')}".encode("utf-8", "replace")).hexdigest()[:16],
                    "ts": e["ts"], "skill": e["skill"], "tool": e.get("tool") if e.get("tool") in TOOLS else None,
                    "machine": e.get("machine") if isinstance(e.get("machine"), str) else None,
                    "version": sha[:12] if isinstance(sha, str) else None,
                    **{k: e.get(k) if isinstance(e.get(k), str) else None for k in FIELDS},
                    "command": eval_command(e)})
    return out


def skill_text(program: str) -> str:
    """The log-snag SKILL.md, calling skill-hall as `program` (a full path or `python -m skill_hall`)."""
    return f"""---
name: {SKILL_NAME}
description: Log a snag when a skill you used let you down - its instructions were wrong, missing a step, out of date, or led to a failure. Use it after working around the problem, once per problem. Not for mistakes in the user's request or your own slips.
---

# Log a snag

When a skill's instructions were wrong, left out something you needed, or led you into an error, log one snag so the
skill's owner can fix it. Do it after you have worked around the problem; it does not replace finishing the task.

File one when:
- a step in the skill failed or no longer matches the tools or files it names;
- the skill left out something you had to work out yourself;
- you followed the skill and the result was wrong.

Do not file one for a mistake in the user's request, for your own slip, or twice for the same problem.

Run, with the skill's name as you called it:

```
{program} snag SKILL_NAME --tried "what you did" --expected "what the skill said would happen" --got "what happened instead" --fix "the change to the skill you suggest"
```

`--fix` is optional. Add `--agent claude-code` (or codex, gemini-cli, antigravity, opencode, copilot) with your own
tool's name.

Keep each field to a sentence or two about the skill. Never put secrets, keys, passwords, customer data, personal
details or the user's prompt text in a field: a field that looks like a secret is dropped, and the rest is kept
on this machine.
"""
