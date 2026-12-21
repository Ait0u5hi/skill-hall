"""The team view: one machine runs `skill-hall ui --host` as the hub, and the others send it their usage events.

Each machine gets its own key on the hub (`skill-hall hub keys add NAME`), shown once and kept on the hub only as a
SHA-256 hash, in hub-keys.json beside the configuration file (readable by this user only). A machine sends its events
with `skill-hall hub push`: POST /api/events with `Authorization: Bearer <key>` and a JSON body
{"events": [...]}. The hub takes the machine's name from the key, never from the body, so one machine cannot write
under another's name, and it writes each event again from the allowed values of its schema (skill-use/0, skill-end/0,
skill-cost/0, snag/0) with "machine" added: a field the sender adds, prompt text included, never reaches the disk. The
events land in the hub's own usage, cost and snags files, so the scorecard and the page count them with the hub's own.

Snags (snags.py) are free text an agent wrote, so a machine sends them only when its configuration file says
`hub: send_snags: true`; the hub cuts and checks each field again as the machine did.

A request carrying an Origin header comes from a browser page and is refused: keys are for machines, and a page on
another site must not be able to post with one. Revoking a key (`hub keys revoke NAME`) stops that machine at once;
what it sent stays.

On the sending machine, `skill-hall hub join URL` keeps the hub's address and the key (read from the terminal or
standard input) in hub.json and hub-key beside the configuration file, readable by this user only. `hub push` then
sends every event written since the last push, and remembers how far it got in the state folder.
"""

from __future__ import annotations

import contextlib
import fcntl
import hashlib
import hmac
import json
import os
import re
import secrets
import threading
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Callable, Iterator

from .collect import PLACEHOLDERS, _MODEL_CHARS
from .snags import FIELDS as SNAG_FIELDS, REQUIRED as SNAG_REQUIRED, SNAG_SCHEMA, clean_field, snags_dir
from .usage import (COST_SCHEMA, END_SCHEMA, OUTCOMES, SCHEMA, _API_ERRORS, _NAME, _SOURCES, append_event, cost_dir,
                    usage_dir)

KEYS_FILE = "hub-keys.json"
JOIN_FILE = "hub.json"
KEY_FILE = "hub-key"
CURSOR_FILE = "hub-push.json"
LOCK_FILE = "hub-push.lock"
LAST_FILE = "hub-last-push.json"  # in the state folder: when the last push ran and how it went, for `hub status`
MACHINE = re.compile(r"^[a-z0-9][a-z0-9.-]{0,62}$")
KEY_PREFIX = "shk_"
KEY = re.compile(r"^shk_[0-9a-f]{64}$")
SCOPES = ("events", "skills")  # send usage events to the hub; read skills from `skill-hall serve`
EVENTS_BODY_LIMIT = 1024 * 1024  # bytes in one POST /api/events
EVENTS_PER_POST = 2000
_TS = re.compile(r"\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z\Z")
_HEX = re.compile(r"^[0-9a-f]{1,64}$")
_SHA = re.compile(r"^[0-9a-f]{64}$")
VARIANT = re.compile(r"^(sha256:)?[0-9a-f]{1,64}$")  # a skill's version as the catalog writes it: sha256:<hex>
_TOOL_CLASS = re.compile(r"^[A-Za-z0-9_.:-]{1,64}$")


class HubError(Exception):
    pass


def _digest(key: str) -> str:
    return hashlib.sha256(key.encode("ascii", "replace")).hexdigest()


def _now() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def _write_private(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_name(f".{path.name}.{secrets.token_hex(4)}")
    fd = os.open(tmp, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as f:
            f.write(text)
        os.replace(tmp, path)
    except BaseException:
        tmp.unlink(missing_ok=True)
        raise


# ---------- Keys, on the hub ----------

def scopes_of(entry: dict) -> list[str]:
    """What a key may do. A key made before scopes existed may only send events: it never reads skills."""
    given = entry.get("scopes")
    if not isinstance(given, list):
        return ["events"]
    return [s for s in SCOPES if s in given]


class Keys:
    """The machines' keys, as SHA-256 hashes, with when each was made and last used, and what each may do: send usage
    events (the scope every key had before scopes existed), read skills (from `skill-hall serve`, or a hub's library
    for its machines to keep a copy of: sync.py), or both. A key that only sends events cannot read the library; a
    machine is given both only when an admin chose it (the page's join line, or Settings, Machines), and such a
    machine keeps the library on its disk anyway."""

    def __init__(self, path: Path) -> None:
        self.path = path
        self.lock = threading.Lock()

    @contextlib.contextmanager
    def _changing(self) -> Iterator[None]:
        """Held through each read-change-write of the file: by this process's threads, and by other processes too
        (`skill-hall hub keys add` or `revoke` while the hub runs). Without the file lock, a push noted by the hub
        could write back the keys it read just before, bringing back a key just revoked or dropping one just added."""
        with self.lock:
            self.path.parent.mkdir(parents=True, exist_ok=True)
            fd = os.open(self.path.with_name(f".{self.path.name}.lock"), os.O_RDWR | os.O_CREAT, 0o600)
            try:
                fcntl.flock(fd, fcntl.LOCK_EX)
                yield
            finally:
                os.close(fd)  # closing the file lets go of the lock

    def read(self) -> dict[str, dict]:
        try:
            data = json.loads(self.path.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            return {}
        machines = data.get("machines") if isinstance(data, dict) else None
        if not isinstance(machines, dict):
            return {}
        return {name: entry for name, entry in machines.items()
                if MACHINE.match(name) and isinstance(entry, dict) and _SHA.match(str(entry.get("sha256", "")))}

    def _write(self, machines: dict[str, dict]) -> None:
        _write_private(self.path, json.dumps({"schema": "hub-keys/0", "machines": machines}, indent=2) + "\n")

    def add(self, name: str, scope: "str | tuple[str, ...] | list[str]" = "events") -> str:
        """A new key for the machine (replacing any earlier one), returned once; only its hash is kept. scope is one
        of SCOPES or several."""
        wanted = [scope] if isinstance(scope, str) else list(scope)
        if not wanted or any(s not in SCOPES for s in wanted):
            raise HubError(f"a key's scope is one or more of {', '.join(SCOPES)}")
        if not MACHINE.match(name):
            raise HubError("a machine name is lowercase letters, digits, dots and hyphens, at most 63, starting "
                           "with a letter or digit")
        key = KEY_PREFIX + secrets.token_hex(32)
        with self._changing():
            machines = self.read()
            machines[name] = {"sha256": _digest(key), "created": _now(), "last_push": None, "events": 0,
                              "scopes": [s for s in SCOPES if s in wanted]}
            self._write(machines)
        return key

    def set_scopes(self, name: str, scopes: "list[str] | tuple[str, ...]") -> list[str]:
        """Change what a machine's key may do, keeping the key; the scopes it has now. HubError for no such machine."""
        if not scopes or any(s not in SCOPES for s in scopes):
            raise HubError(f"a key's scope is one or more of {', '.join(SCOPES)}")
        with self._changing():
            machines = self.read()
            if name not in machines:
                raise HubError(f"no machine named {name} has a key")
            machines[name]["scopes"] = [s for s in SCOPES if s in scopes]
            self._write(machines)
            return machines[name]["scopes"]

    def revoke(self, name: str) -> bool:
        with self._changing():
            machines = self.read()
            if name not in machines:
                return False
            del machines[name]
            self._write(machines)
        return True

    def rename(self, name: str, to: str) -> None:
        """Give a machine a new name, keeping its key, scopes and counts. HubError when there is no such machine, the
        new name is not a machine name, or another machine has it."""
        if not MACHINE.match(to):
            raise HubError("a machine name is lowercase letters, digits, dots and hyphens, at most 63, starting "
                           "with a letter or digit")
        with self._changing():
            machines = self.read()
            if name not in machines:
                raise HubError(f"no machine named {name} has a key")
            if to in machines:
                raise HubError(f"a machine named {to} has a key already")
            machines = {(to if k == name else k): v for k, v in machines.items()}
            self._write(machines)

    def machine_of(self, authorization: str | None, scope: str = "events") -> str | None:
        """The machine whose key the Authorization header carries, when that key has this scope; else None."""
        if not authorization or not authorization.startswith("Bearer "):
            return None
        key = authorization[len("Bearer "):].strip()
        if not KEY.match(key):
            return None
        given = _digest(key)
        found = None
        for name, entry in self.read().items():
            if hmac.compare_digest(given, entry["sha256"]) and scope in scopes_of(entry):
                found = name
        return found

    def note_push(self, name: str, count: int) -> None:
        with self._changing():
            machines = self.read()
            if name in machines:
                entry = machines[name]
                entry["last_push"] = _now()
                entry["events"] = int(entry.get("events") or 0) + count
                self._write(machines)

    def note_seen(self, name: str) -> None:
        """The machine checked in with no events (`hub join` checking its key): it is connected, not yet sending."""
        with self._changing():
            machines = self.read()
            if name in machines:
                machines[name]["last_seen"] = _now()
                self._write(machines)

    def listing(self) -> list[dict]:
        return [{"name": name, "created": e.get("created"), "last_push": e.get("last_push"),
                 "last_seen": e.get("last_seen") or e.get("last_push"), "events": e.get("events") or 0,
                 "scopes": scopes_of(e)} for name, e in sorted(self.read().items())]


PAIR_ALPHABET = "23456789ABCDEFGHJKMNPQRSTVWXYZ"  # no 0/O, 1/I/L or U: read aloud or typed without mistakes
PAIR_SECONDS = 600


def pair_code_form(code: str) -> str:
    """A pairing code as typed, made comparable: capitals, no dashes or spaces."""
    return re.sub(r"[\s-]", "", code or "").upper()


class Pairings:
    """One-time codes that let a machine fetch its own hub key: the hub's page makes one for a machine's name (an
    admin), the machine sends it once with `hub join URL --pair CODE`, and gets a new key for that name. Kept in
    memory only, so a restart ends them all; each works once and for PAIR_SECONDS. A code is 8 characters from 30
    (30**8, about 6.6e11): at the server's limit of tries a minute, guessing one in its 10 minutes is hopeless."""

    def __init__(self, clock: Callable[[], float]) -> None:
        self.clock = clock
        self.lock = threading.Lock()
        self.open: dict[str, tuple[str, float, str]] = {}  # code -> (machine name, when it ends, when made)
        self.scopes: dict[str, tuple[str, ...]] = {}  # code -> what the key it gives may do

    def make(self, name: str, scopes: tuple[str, ...] = ("events", "skills")) -> tuple[str, int, str]:
        """A new code for the machine (any earlier code for that name stops working), its seconds, and when it was
        made (as last_seen is written), so the page counts only a check-in after it. The key it gives has scopes:
        by default the machine sends usage and keeps a copy of the hub's skills (sync.py)."""
        if not MACHINE.match(name or ""):
            raise HubError("a machine name is lowercase letters, digits, dots and hyphens, at most 63, starting "
                           "with a letter or digit")
        code = "".join(secrets.choice(PAIR_ALPHABET) for _ in range(8))
        made = _now()
        with self.lock:
            now = self.clock()
            self.open = {c: v for c, v in self.open.items() if v[1] > now and v[0] != name}
            self.scopes = {c: s for c, s in self.scopes.items() if c in self.open}
            self.open[code] = (name, now + PAIR_SECONDS, made)
            self.scopes[code] = tuple(s for s in SCOPES if s in scopes) or ("events",)
        return f"{code[:4]}-{code[4:]}", PAIR_SECONDS, made

    def take(self, code: str) -> str | None:
        """The machine name a code was made for, once; None for a wrong, used or expired code."""
        taken = self.take_with_scopes(code)
        return None if taken is None else taken[0]

    def take_with_scopes(self, code: str) -> tuple[str, tuple[str, ...]] | None:
        """The machine name a code was made for and the scopes its key is to have, once; None for a wrong, used or
        expired code."""
        given = pair_code_form(code)
        if not re.fullmatch(f"[{PAIR_ALPHABET}]{{8}}", given):
            return None
        with self.lock:
            now = self.clock()
            found = None
            for c, (name, ends, _) in self.open.items():
                if hmac.compare_digest(c.encode(), given.encode()) and ends > now:
                    found = (c, name)
            if found is None:
                return None
            del self.open[found[0]]
            return found[1], self.scopes.pop(found[0], ("events",))

    def waiting(self) -> list[dict]:
        with self.lock:
            now = self.clock()
            return [{"name": name, "seconds_left": int(ends - now), "made": made}
                    for name, ends, made in self.open.values() if ends > now]


def keys_file(config_file: Path) -> Path:
    return config_file.parent / KEYS_FILE


# ---------- Events, on the hub ----------

def _int(value: Any) -> int | None:
    return value if isinstance(value, int) and not isinstance(value, bool) and 0 <= value < 10 ** 15 else None


def _name_or_none(value: Any, placeholders: bool = False) -> str | None:
    if isinstance(value, str) and (_NAME.match(value) or (placeholders and value in PLACEHOLDERS)):
        return value
    return None


def _hex_or_none(value: Any) -> str | None:
    return value if isinstance(value, str) and _HEX.match(value) else None


def _real_time(ts: str) -> bool:
    """A time written as skill-hall writes it, and one the calendar has: "2026-13-45T99:00:00Z" has the form but not
    the date, and taking it would fail the whole push after the events before it were written (and so written twice
    when the machine sends them again)."""
    if not _TS.match(ts):
        return False
    try:
        datetime.strptime(ts, "%Y-%m-%dT%H:%M:%SZ")
    except ValueError:
        return False
    return True


def clean_event(given: Any, machine: str) -> dict | None:
    """The event written again from its schema's allowed values, with the machine added; None when it is not one of
    the four schemas or lacks a timestamp or a skill name where one is needed."""
    if not isinstance(given, dict) or not isinstance(given.get("ts"), str) or not _real_time(given["ts"]):
        return None
    schema = given.get("schema")
    tool = _name_or_none(given.get("tool"))
    base: dict[str, Any] = {"schema": schema, "ts": given["ts"]}
    if schema == SCHEMA:
        skill = _name_or_none(given.get("skill"))
        if skill is None:
            return None
        event = {**base, "skill": skill,
                 "skill_sha256": given["skill_sha256"] if isinstance(given.get("skill_sha256"), str)
                 and _SHA.match(given["skill_sha256"]) else None,
                 "invoked_by": given.get("invoked_by") if given.get("invoked_by") in ("model", "user") else None,
                 "tool": tool, "session": _hex_or_none(given.get("session"))}
        if _hex_or_none(given.get("project")):
            event["project"] = given["project"]
        if given.get("command_source") in _SOURCES:
            event["command_source"] = given["command_source"]
    elif schema == END_SCHEMA:
        skill = _name_or_none(given.get("skill"))
        if skill is None:
            return None
        failed = given.get("failed_tools")
        failed_tools = {k: v for k, v in failed.items() if isinstance(k, str) and _TOOL_CLASS.match(k)
                        and _int(v) is not None} if isinstance(failed, dict) else {}
        event = {**base, "skill": skill,
                 "started": given["started"] if isinstance(given.get("started"), str)
                 and _TS.match(given["started"]) else None,
                 "invoked_by": given.get("invoked_by") if given.get("invoked_by") in ("model", "user") else None,
                 "tool": tool, "session": _hex_or_none(given.get("session")),
                 "outcome": given.get("outcome") if given.get("outcome") in OUTCOMES else "unknown",
                 "duration_ms": _int(given.get("duration_ms")),
                 "tool_failures": _int(given.get("tool_failures")) or 0,
                 "failed_tools": dict(sorted(failed_tools.items()))}
        if _hex_or_none(given.get("project")):
            event["project"] = given["project"]
        if given.get("api_error") in _API_ERRORS or given.get("api_error") == "unknown":
            event["api_error"] = given["api_error"]
    elif schema == COST_SCHEMA:
        model = given.get("model")
        cost = given.get("cost_usd")
        event = {**base, "skill": _name_or_none(given.get("skill"), placeholders=True),
                 "plugin": _name_or_none(given.get("plugin"), placeholders=True), "tool": tool,
                 "model": model if isinstance(model, str) and len(model) <= 100 and set(model) <= _MODEL_CHARS
                 else None,
                 "outcome": given.get("outcome") if given.get("outcome") in ("ok", "error") else None,
                 "status_code": _int(given.get("status_code")), "duration_ms": _int(given.get("duration_ms")),
                 "cost_usd": round(float(cost), 6) if isinstance(cost, (int, float)) and not isinstance(cost, bool)
                 and 0 <= cost < 10 ** 6 else None}
        for field in ("input_tokens", "output_tokens", "cache_read_tokens", "cache_creation_tokens"):
            event[field] = _int(given.get(field))
        event["session"] = _hex_or_none(given.get("session"))
    elif schema == SNAG_SCHEMA:
        skill = _name_or_none(given.get("skill"))
        fields = {k: clean_field(given.get(k)) for k in SNAG_FIELDS}
        if skill is None or all(fields[k] is None for k in SNAG_REQUIRED):
            return None
        event = {**base, "id": given["id"] if isinstance(given.get("id"), str) and re.match(r"^[0-9a-f]{16}$",
                                                                                               given["id"]) else None,
                 "skill": skill,
                 "skill_sha256": given["skill_sha256"] if isinstance(given.get("skill_sha256"), str)
                 and _SHA.match(given["skill_sha256"]) else None,
                 "tool": tool, **fields}
    else:
        return None
    event["machine"] = machine
    return event


class Hub:
    """The hub's side of the server: who may send events, and where they go."""

    def __init__(self, keys: Keys, state: Path) -> None:
        from .adopt import Asks
        self.keys = keys
        self.state = state
        self.lock = threading.Lock()
        self.asks = Asks(state)  # the skills this hub asked its machines to send it (adopt.py)

    def inventory_dir(self) -> Path:
        return self.state / INVENTORY_DIR

    def take_skills(self, machine: str, skills: Any) -> bool:
        """Keep the list of skills a machine has (replacing the one it sent before): names, versions, the agent tools
        that load each and its one-line description, never a file. Whether the list changed (so the page needs a
        rescan). HubError when the machine no longer has a key (revoked or renamed while this was on its way)."""
        rows = clean_inventory(skills)
        path = self.inventory_dir() / f"{machine}.json"
        with self.lock:
            if machine not in self.keys.read():
                raise HubError("this machine's key was revoked or renamed")
            try:
                before = json.loads(path.read_text(encoding="utf-8")).get("skills")
            except (OSError, ValueError, AttributeError):
                before = None
            record = {"schema": INVENTORY_SCHEMA, "machine": machine, "at": _now(), "skills": rows}
            _write_private(path, json.dumps(record, indent=2) + "\n")
        return before != rows

    def forget(self, machine: str) -> None:
        """A revoked machine's list of skills goes too, so the page stops showing them."""
        with self.lock:
            (self.inventory_dir() / f"{machine}.json").unlink(missing_ok=True)
        self.asks.forget(machine)

    def inventories(self) -> dict[str, dict]:
        """Each machine's last list of skills, by machine name."""
        return read_inventories(self.state)

    def rename(self, name: str, to: str) -> int:
        """Rename a machine: its key, its list of skills, and the machine field of every event it sent, so the page
        shows one name. The number of events renamed. HubError as Keys.rename says."""
        with self.lock:
            machines = self.keys.read()
            if name not in machines:
                raise HubError(f"no machine named {name} has a key")
            if to in machines:
                raise HubError(f"a machine named {to} has a key already")
            # The events first: rewriting them again is harmless, so a rename that fails part way can be sent again.
            # (A line the hub machine's own usage hook appends to a file while it is rewritten can be lost.)
            changed = 0
            try:
                for folder in (usage_dir(self.state), cost_dir(self.state), snags_dir(self.state)):
                    for path in sorted(folder.glob("*.jsonl")) if folder.is_dir() else []:
                        changed += _rename_in(path, name, to)
            except OSError as exc:
                raise HubError(f"the events could not all be renamed ({exc.__class__.__name__}); the name is "
                               "unchanged, so try again") from None
            (self.inventory_dir() / f"{to}.json").unlink(missing_ok=True)  # a revoked machine's leftover, if any
            self.keys.rename(name, to)
            self.asks.rename(name, to)
            old = self.inventory_dir() / f"{name}.json"
            if old.is_file():
                try:
                    record = json.loads(old.read_text(encoding="utf-8"))
                    record["machine"] = to
                    _write_private(self.inventory_dir() / f"{to}.json", json.dumps(record, indent=2) + "\n")
                    old.unlink()
                except (OSError, ValueError, TypeError):
                    old.unlink(missing_ok=True)
        return changed

    def take(self, machine: str, events: list) -> tuple[int, int]:
        """Write the events that are well formed; (taken, dropped)."""
        taken = dropped = 0
        with self.lock:
            if machine not in self.keys.read():  # revoked or renamed while this push was on its way: sent again later
                raise HubError("this machine's key was revoked or renamed")
            for given in events:
                event = clean_event(given, machine)
                if event is None:
                    dropped += 1
                    continue
                when = datetime.strptime(event["ts"], "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=timezone.utc)
                folder = (cost_dir(self.state) if event["schema"] == COST_SCHEMA
                          else snags_dir(self.state) if event["schema"] == SNAG_SCHEMA else usage_dir(self.state))
                append_event(folder, event, when)
                taken += 1
        if events:  # an empty push is `hub join` checking its key, not a push
            self.keys.note_push(machine, taken)
        else:
            self.keys.note_seen(machine)
        return taken, dropped


def _rename_in(path: Path, name: str, to: str) -> int:
    """Rewrite one events file with machine name changed to to; the lines changed. Lines that do not parse stay."""
    lines = path.read_text(encoding="utf-8", errors="replace").splitlines(keepends=True)
    out, changed = [], 0
    for line in lines:
        try:
            event = json.loads(line)
        except ValueError:
            out.append(line)
            continue
        if isinstance(event, dict) and event.get("machine") == name:
            event["machine"] = to
            out.append(json.dumps(event) + "\n")
            changed += 1
        else:
            out.append(line)
    if changed:
        _write_private(path, "".join(out))
    return changed


INVENTORY_DIR = "hub-inventory"  # in the hub's state folder: one file per machine, its last list of skills
INVENTORY_SCHEMA = "skill-hall/hub-inventory@0"
INVENTORY_MAX = 2000  # skills a machine may list
DESCRIPTION_MAX = 300  # characters of a skill's description the hub keeps


def clean_inventory(given: Any) -> list[dict]:
    """A machine's list of skills, written again from the fields allowed: name, variant (hex), agent tools (names),
    description (one line, at most DESCRIPTION_MAX characters). Anything else, or a row without a name, is dropped."""
    rows = []
    seen = set()
    for item in given if isinstance(given, list) else []:
        if not isinstance(item, dict) or len(rows) >= INVENTORY_MAX:
            continue
        name = _name_or_none(item.get("name"))
        if name is None or name in seen:
            continue
        seen.add(name)
        tools = item.get("agent_tools")
        desc = item.get("description")
        desc = " ".join(desc.split())[:DESCRIPTION_MAX] if isinstance(desc, str) else None
        variant = item.get("variant")
        rows.append({"name": name, "variant": variant if isinstance(variant, str) and VARIANT.match(variant) else None,
                     "agent_tools": sorted({t for t in tools if _name_or_none(t)}) if isinstance(tools, list) else [],
                     "description": "".join(c for c in desc if c.isprintable()) if desc else None})
    return rows


def read_inventories(state: Path) -> dict[str, dict]:
    """Each machine's last list of skills on this hub (hub-inventory/), by machine name; {} when there is none."""
    out = {}
    folder = state / INVENTORY_DIR
    for path in sorted(folder.glob("*.json")) if folder.is_dir() else []:
        try:
            record = json.loads(path.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            continue
        if isinstance(record, dict) and MACHINE.match(str(record.get("machine", ""))):
            out[record["machine"]] = record
    return out


def with_machine_skills(catalog: dict, inventories: dict[str, dict]) -> dict:
    """The hub's catalog with the skills its joined machines have: each catalogued skill gets "machines" (the machines
    that have it), and a skill only machines have is added with no copy here ("machine_only": true, no instances, its
    description and agent tools from the machines' lists). Changes catalog in place and returns it. One row per name,
    however many machines have it."""
    have: dict[str, dict] = {}
    for machine, record in sorted(inventories.items()):
        for row in clean_inventory(record.get("skills")):
            seen = have.setdefault(row["name"], {"machines": set(), "tools": set(), "descriptions": {}})
            seen["machines"].add(machine)
            seen["tools"].update(row["agent_tools"])
            if row["description"]:
                said = seen["descriptions"]
                said[row["description"]] = said.get(row["description"], 0) + 1
    for seen in have.values():  # the one most machines give, so no single machine's name decides it
        said = seen["descriptions"]
        seen["description"] = min(said, key=lambda d: (-said[d], d)) if said else None
    # A second call starts from the hub's own rows, so a row it added is never taken for a copy here.
    catalog["skills"] = [s for s in catalog["skills"] if not s.get("machine_only")]
    known = {s["name"]: s for s in catalog["skills"]}
    for skill in catalog["skills"]:
        skill["machines"] = sorted(have[skill["name"]]["machines"]) if skill["name"] in have else []
        skill["machine_only"] = False
    added = 0
    for name, seen in have.items():
        if name in known:
            continue
        catalog["skills"].append({"name": name, "instances": [], "reference_variant": None, "variants": [],
                                  "agent_tools": sorted(seen["tools"]), "machines": sorted(seen["machines"]),
                                  "machine_only": True, "description": seen["description"]})
        added += 1
    catalog["skills"].sort(key=lambda s: s["name"])
    summary = catalog.setdefault("summary", {})
    summary["skills"] = len(catalog["skills"])
    summary["machine_only"] = added
    return catalog


def inventory(catalog: dict) -> list[dict]:
    """This machine's skills as a hub keeps them (clean_inventory's fields), from its catalog."""
    by_id = {i["id"]: i for i in catalog.get("instances", [])}
    out = []
    for skill in catalog.get("skills", []):
        if skill.get("machine_only"):
            continue
        ref = next((by_id[i] for i in skill.get("instances", []) if i in by_id
                    and by_id[i].get("variant") == skill.get("reference_variant")), None)
        out.append({"name": skill["name"], "variant": skill.get("reference_variant"),
                    "agent_tools": skill.get("agent_tools", []),
                    "description": (ref or {}).get("description")})
    return clean_inventory(out)


# ---------- Pushing, on each machine ----------

def join_files(config_file: Path) -> tuple[Path, Path]:
    return config_file.parent / JOIN_FILE, config_file.parent / KEY_FILE


def check(url: str, key: str, sender: "Sender | None" = None) -> str:
    """Ask the hub to take an empty push: the machine name the hub knows this key by. HubError, saying what is wrong,
    when the address is not a skill-hall hub or the hub does not take the key."""
    sender = sender or send
    try:
        status, answer = sender(url, key, b'{"events": []}')
    except (OSError, ValueError) as exc:
        raise HubError(f"could not reach {url}: {exc}; check the address, or join with --no-check "
                       "to keep it without asking") from None
    machine = answer.get("machine") if isinstance(answer, dict) else None
    if status == 200 and isinstance(machine, str) and machine:
        return machine
    if status == 401:
        raise HubError("the hub does not take this key: copy it again from `skill-hall hub keys add NAME` "
                       "on the hub, or add a new one if it was revoked")
    reason = answer.get("error") if isinstance(answer, dict) else None
    if status == 404 and reason:
        raise HubError(f"that address answers, but {reason}")
    raise HubError(f"that address is not a skill-hall hub (it answered {status} to an empty push)")


def claim(url: str, code: str, poster: "Callable[[str, bytes], tuple[int, dict]] | None" = None) -> tuple[str, str]:
    """Send a pairing code to the hub: (machine name, this machine's new key). HubError saying why not."""
    if not re.match(r"^https?://[^\s/]+(/[^\s]*)?$", url):
        raise HubError("the hub's address starts with http:// or https://, as the hub's page shows it")
    if len(pair_code_form(code)) != 8:
        raise HubError("a pairing code is 8 letters and digits, as the hub's page shows it (such as 7F3K-9QXM)")
    poster = poster or _post_pair
    try:
        status, answer = poster(url.rstrip("/") + "/api/pair", json.dumps({"code": code}).encode())
    except (OSError, ValueError) as exc:
        raise HubError(f"could not reach {url}: {exc}") from None
    machine, key = (answer.get("machine"), answer.get("key")) if isinstance(answer, dict) else (None, None)
    if status == 200 and isinstance(machine, str) and isinstance(key, str) and KEY.match(key):
        return machine, key
    reason = answer.get("error") if isinstance(answer, dict) else None
    if status in (403, 429) and reason:
        raise HubError(reason)
    raise HubError(f"that address is not a skill-hall hub that pairs machines (it answered {status})")


def _post_pair(url: str, body: bytes) -> tuple[int, dict]:
    request = urllib.request.Request(url, data=body, method="POST", headers={
        "Content-Type": "application/json", "User-Agent": "skill-hall"})
    try:
        with _OPENER.open(request, timeout=30) as answer:
            return answer.status, json.loads(answer.read() or b"{}")
    except urllib.error.HTTPError as exc:
        try:
            return exc.code, json.loads(exc.read() or b"{}")
        except ValueError:
            return exc.code, {}


def join(config_file: Path, url: str, key: str, sender: "Sender | None" = None, verify: bool = True) -> str | None:
    """Keep the hub's address and this machine's key, after checking both with the hub unless verify is False.
    The machine name the hub knows this key by, or None when nothing was checked."""
    if not re.match(r"^https?://[^\s/]+(/[^\s]*)?$", url):
        raise HubError("the hub's address starts with http:// or https://, as `skill-hall ui --host` prints it")
    if not KEY.match(key.strip()):
        raise HubError("that is not a hub key: it starts with shk_ and is followed by 64 hex digits")
    url = url.rstrip("/") + "/"
    machine = check(url, key.strip(), sender) if verify else None
    joined, key_path = join_files(config_file)
    _write_private(key_path, key.strip() + "\n")
    record = {"schema": "hub/0", "url": url.rstrip("/") + "/"}
    if machine:
        record["machine"] = machine
    _write_private(joined, json.dumps(record, indent=2) + "\n")
    return machine


def joined_record(config_file: Path) -> dict:
    """What `hub join` kept (address, and the machine name the hub gave when it was checked); {} when not joined."""
    try:
        record = json.loads(join_files(config_file)[0].read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}
    return record if isinstance(record, dict) else {}


def note_machine(config_file: Path, name: str) -> bool:
    """Keep the name the hub knows this machine by in hub.json, when it changed (renamed on the hub's page), so
    `hub status` shows it. Whether it changed."""
    record = joined_record(config_file)
    if not record or record.get("machine") == name or not MACHINE.match(name):
        return False
    record["machine"] = name
    _write_private(join_files(config_file)[0], json.dumps(record, indent=2) + "\n")
    return True


def leave(config_file: Path) -> list[Path]:
    """Forget the hub: remove the address and key `hub join` kept. The files removed."""
    removed = []
    for path in join_files(config_file):
        try:
            path.unlink()
        except FileNotFoundError:
            continue
        removed.append(path)
    return removed


def joined(config_file: Path, env: dict) -> tuple[str, str]:
    """The hub's address and this machine's key: SKILL_HALL_HUB_URL and SKILL_HALL_HUB_KEY, else the files `hub join`
    wrote. HubError when either is missing."""
    joined_path, key_path = join_files(config_file)
    url = env.get("SKILL_HALL_HUB_URL", "").strip()
    key = env.get("SKILL_HALL_HUB_KEY", "").strip()
    if not url:
        try:
            url = json.loads(joined_path.read_text(encoding="utf-8")).get("url", "")
        except (OSError, ValueError, AttributeError):
            url = ""
    if not key:
        try:
            key = key_path.read_text(encoding="ascii").strip()
        except (OSError, UnicodeDecodeError):
            key = ""
    if not url or not key:
        raise HubError("this machine has not joined a hub: run `skill-hall hub join URL` with the key "
                       "`skill-hall hub keys add NAME` printed on the hub")
    return url.rstrip("/") + "/", key


def _new_lines(state: Path, cursor: dict, snags: bool = False) -> Iterator[tuple[str, int, list[tuple[int, dict]]]]:
    """For each monthly file, (its name in the cursor, the offset after its last whole line, and each new event with
    the offset just after its line). The snags folder only when snags is True."""
    for folder in (usage_dir(state), cost_dir(state), *((snags_dir(state),) if snags else ())):
        if not folder.is_dir():
            continue
        for path in sorted(folder.glob("*.jsonl")):
            name = f"{folder.name}/{path.name}"
            start = cursor.get(name, 0)
            start = start if isinstance(start, int) and start >= 0 else 0
            try:
                with path.open("rb") as f:
                    f.seek(start)
                    data = f.read()
            except OSError:
                continue
            end = data.rfind(b"\n") + 1
            if end == 0:
                continue
            events, at = [], start
            for line in data[:end].splitlines(keepends=True):
                at += len(line)
                try:
                    event = json.loads(line)
                except ValueError:
                    continue
                if isinstance(event, dict) and "machine" not in event:  # never send on what another machine sent
                    events.append((at, event))
            yield name, start + end, events


Sender = Callable[[str, str, bytes], tuple[int, dict]]


class _NoRedirect(urllib.request.HTTPRedirectHandler):
    """Never follow a redirect: urllib would send the Authorization header, and with it the machine's key, on to
    whatever address the answer names, another host included. The redirect comes back as its own status."""

    def redirect_request(self, req, fp, code, msg, headers, newurl):  # noqa: ANN001 - urllib's signature
        return None


_OPENER = urllib.request.build_opener(_NoRedirect)


def send(url: str, key: str, body: bytes) -> tuple[int, dict]:
    request = urllib.request.Request(url + "api/events", data=body, method="POST", headers={
        "Content-Type": "application/json", "Authorization": f"Bearer {key}", "User-Agent": "skill-hall"})
    try:
        with _OPENER.open(request, timeout=30) as answer:  # an http(s) address checked at join
            return answer.status, json.loads(answer.read() or b"{}")
    except urllib.error.HTTPError as exc:
        try:
            return exc.code, json.loads(exc.read() or b"{}")
        except ValueError:
            return exc.code, {}


def push(state: Path, url: str, key: str, sender: Sender = send, snags: bool = False) -> tuple[int, int]:
    """Send every event written since the last push; (taken, dropped) as the hub counted them. The cursor moves past a
    file's lines only once the hub took them, so a failed push is sent again next time. Snags go only when snags is
    True (`hub: send_snags: true`); turned on later, it sends the snags already logged too."""
    state.mkdir(parents=True, exist_ok=True)
    with _push_lock(state):
        return _push(state, url, key, sender, snags)


@contextlib.contextmanager
def _push_lock(state: Path) -> Iterator[None]:
    """One push at a time on this machine (the background job and one run by hand), so no line is sent twice."""
    fd = os.open(state / LOCK_FILE, os.O_WRONLY | os.O_CREAT, 0o600)
    try:
        fcntl.flock(fd, fcntl.LOCK_EX)
        yield
    finally:
        os.close(fd)


def _push(state: Path, url: str, key: str, sender: Sender, snags: bool) -> tuple[int, int]:
    cursor_path = state / CURSOR_FILE
    try:
        cursor = json.loads(cursor_path.read_text(encoding="utf-8"))
        cursor = cursor if isinstance(cursor, dict) else {}
    except (OSError, ValueError):
        cursor = {}
    taken = dropped = 0

    def keep(name: str, offset: int) -> None:
        cursor[name] = offset
        _write_private(cursor_path, json.dumps(cursor, indent=2) + "\n")

    for name, end, events in _new_lines(state, cursor, snags):
        for chunk, too_big in _batches(events):
            if not chunk:  # one event over the hub's body limit alone: the hub would refuse it every time
                dropped += 1
                keep(name, too_big)
                continue
            status, answer = sender(url, key, json.dumps({"events": [e for _, e in chunk]}).encode("utf-8"))
            if not isinstance(answer, dict):
                answer = {}
            if status != 200:
                raise HubError(f"the hub answered {status}: {answer.get('error', 'no reason given')}")
            taken += int(answer.get("taken") or 0)
            dropped += int(answer.get("dropped") or 0)
            keep(name, chunk[-1][0])
        if cursor.get(name) != end:
            keep(name, end)
    return taken, dropped


def push_or_check(state: Path, url: str, key: str, sender: Sender = send, snags: bool = False,
                  skills: list[dict] | None = None, asked: list | None = None,
                  heard_as: dict | None = None) -> tuple[int, int]:
    """push, and when it had nothing to send, an empty push instead, so the hub still learns this machine is there
    (its last-seen time). With skills (inventory()), the list of this machine's skills goes first, which is a
    check-in too. With asked, the skills the hub's last answer asks this machine to send it (adopt.py) are put in it;
    with heard_as, the name the hub knows this machine by ("machine"), which a rename on the hub changes. HubError
    when the hub refuses any of it."""
    calls = 0
    body = _skills_body(skills) if skills is not None else None

    def heard(status: int, answer: Any) -> None:
        if asked is not None and status == 200 and isinstance(answer, dict) and isinstance(answer.get("adopt"), list):
            asked[:] = answer["adopt"]
        if heard_as is not None and status == 200 and isinstance(answer, dict) and isinstance(answer.get("machine"), str) \
                and MACHINE.match(answer["machine"]):
            heard_as["machine"] = answer["machine"]

    def counted(u: str, k: str, body: bytes) -> tuple[int, dict]:
        nonlocal calls
        status, answer = sender(u, k, body)  # a hub out of reach raises here, and counts as no call
        if status == 200:  # only a post the hub took is a check-in (a list refused as too big is not)
            calls += 1
        heard(status, answer)
        return status, answer

    if body is not None:
        try:
            _check_in(url, key, counted, body)
        except HubError as exc:
            if "key any more" in str(exc):
                raise
            # The list could not go (too big, an older hub): the usage still goes, and the list goes next time.

    result = push(state, url, key, counted, snags)
    if calls == 0:
        _check_in(url, key, counted, b'{"events": []}')
    return result


SKILLS_BODY_MAX = 900_000  # bytes: under the hub's 1 MiB body limit, with room to spare


def _skills_body(skills: list[dict]) -> bytes:
    """The list of skills as a push body that fits the hub's limit: with descriptions when they fit, else without,
    else as many skills as fit."""
    body = json.dumps({"events": [], "skills": skills}).encode("utf-8")
    if len(body) <= SKILLS_BODY_MAX:
        return body
    bare = [{**s, "description": None} for s in skills]
    while True:
        body = json.dumps({"events": [], "skills": bare}).encode("utf-8")
        if len(body) <= SKILLS_BODY_MAX or not bare:
            return body
        bare = bare[: len(bare) * 9 // 10]


def _check_in(url: str, key: str, sender: Sender, body: bytes) -> None:
    try:
        status, answer = sender(url, key, body)
    except (OSError, ValueError) as exc:
        raise HubError(f"could not reach {url}: {exc}; it sends again next time") from None
    if status == 401:
        raise HubError("the hub does not take this machine's key any more (it was revoked or replaced): join "
                       "again with a new join line from the hub's page")
    if status != 200:
        reason = answer.get("error") if isinstance(answer, dict) else None
        raise HubError(f"the hub answered {status}: {reason or 'no reason given'}")


def note_push(state: Path, taken: int, error: str | None = None, now: str | None = None) -> None:
    """Keep when this push ran and how it went (no event, no key), for `hub status`."""
    record = {"at": now or _now(), "ok": error is None, "taken": taken}
    if error is not None:
        record["error"] = error[:300]
    try:
        state.mkdir(parents=True, exist_ok=True)
        _write_private(state / LAST_FILE, json.dumps(record, indent=2) + "\n")
    except OSError:
        pass  # a status note is never worth failing a push over


def last_push(state: Path) -> dict:
    try:
        record = json.loads((state / LAST_FILE).read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}
    return record if isinstance(record, dict) else {}


def _batches(events: list[tuple[int, dict]]) -> Iterator[tuple[list[tuple[int, dict]], int]]:
    """The events in posts the hub takes: at most EVENTS_PER_POST each, and a body of at most EVENTS_BODY_LIMIT bytes
    (2,000 snags of 500 characters a field, escaped, run to megabytes). Yields (events, 0), or ([], offset after it)
    for one event too large to send alone."""
    room = EVENTS_BODY_LIMIT - len(json.dumps({"events": []}).encode("utf-8"))
    batch: list[tuple[int, dict]] = []
    size = 0
    for at, event in events:
        n = len(json.dumps(event).encode("utf-8")) + len(", ")
        if n > room:
            if batch:
                yield batch, 0
                batch, size = [], 0
            yield [], at
            continue
        if batch and (len(batch) >= EVENTS_PER_POST or size + n > room):
            yield batch, 0
            batch, size = [], 0
        batch.append((at, event))
        size += n
    if batch:
        yield batch, 0
