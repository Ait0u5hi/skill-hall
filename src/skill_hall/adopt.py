"""A hub keeps its own copy of a skill that only a joined machine has: the hub asks, the machine sends the files.

On the hub, an admin asks for a machine's skill (the skill's page, a choice of several on Skills, or all of a machine's
in Settings, Machines). The hub records one ask per machine and skill, with the version (the variant hash) the
machine's last list of skills gave, in hub-adopt.json in its state folder. A skill the hub has a copy of already is
never asked for.

The machine learns of its asks from the hub's answer to its background push (the key is the machine's own, so the
machine's name comes from the key, never from a body). For each ask it takes the skill's folder from a fresh scan,
refuses when the skill's version there is no longer the one asked for, takes its files as `skill-hall serve` does
(plain files only, no link followed, no hidden file or folder, nothing in __pycache__, node_modules or .venv, UTF-8
text only, size limits), runs Gitleaks on exactly those files and refuses on any finding at the configured severity
(scan.min_severity) or when Gitleaks is not installed, and sends them as a .zip to POST /api/adopt. A machine whose
configuration says `hub: send_skill_files: false` sends no file: it answers each ask with a refusal saying so. The
machine's own folder is never changed.

The hub takes the .zip only for an ask that is waiting, at the version asked for, and runs it through the same check
and add as the page's Add a skill (addskill.py), into the first folder that offers: never over a folder that is there.
The add is recorded in added.jsonl with where it came from: the machine's name, the folder's name there (never its
path) and the version. When the hub has a skill of that name by then, its own copy stays and the ask ends as
"variant": the machine's copy is another version of it. Then the hub scans again, and the skill shows in full.
"""

from __future__ import annotations

import base64
import binascii
import contextlib
import fcntl
import io
import json
import os
import re
import tempfile
import threading
import zipfile
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Callable, Iterator

from . import addskill
from .serve import skill_files
from .skillscan import DEFAULT_MIN_SEVERITY, SEVERITIES, at_least, find_tool, gitleaks

ASKS_FILE = "hub-adopt.json"  # in the hub's state folder
ASKS_SCHEMA = "skill-hall/hub-adopt@0"
UPLOAD_PATH = "/api/adopt"  # a machine sends an asked-for skill here, with its key
STATES = ("waiting", "copied", "refused", "variant")
REASON_MAX = 300
ASKS_KEPT = 5000  # asks the file keeps at most; the oldest settled ones go first
ASKS_PER_PUSH = 20  # asks a machine is given in one answer; the rest come with its next push
_NAME = re.compile(r"^[a-z0-9][a-z0-9-]{0,63}$")
_MACHINE = re.compile(r"^[a-z0-9][a-z0-9.-]{0,62}$")
_VARIANT = re.compile(r"^(sha256:)?[0-9a-f]{1,64}$")  # hub.VARIANT


class AdoptError(Exception):
    """Why an ask or an upload is refused, in words a person can act on."""

    def __init__(self, status: int, reason: str) -> None:
        super().__init__(reason)
        self.status = status
        self.reason = reason


def _now() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def clean_reason(value: Any) -> str:
    """A reason as the hub keeps it: one line of printable text, at most REASON_MAX characters."""
    text = " ".join(value.split()) if isinstance(value, str) else ""
    return "".join(c for c in text if c.isprintable())[:REASON_MAX] or "no reason given"


# ---------- On the hub: the asks ----------

class Asks:
    """The hub's asks, one per (machine, skill), in hub-adopt.json: the version asked for, its state (waiting, copied,
    refused or variant), the reason when it did not copy, and the folder it went to when it did."""

    def __init__(self, state: Path) -> None:
        self.path = state / ASKS_FILE
        self.lock = threading.Lock()

    @contextlib.contextmanager
    def _changing(self) -> Iterator[list[dict]]:
        """The asks, to change in place, written back at the end; held against this process's threads and others."""
        with self.lock:
            self.path.parent.mkdir(parents=True, exist_ok=True)
            fd = os.open(self.path.with_name(f".{self.path.name}.lock"), os.O_RDWR | os.O_CREAT, 0o600)
            try:
                fcntl.flock(fd, fcntl.LOCK_EX)
                asks = self._read()
                yield asks
                settled = [a for a in asks if a["state"] != "waiting"]
                drop = {id(a) for a in settled[: max(0, len(asks) - ASKS_KEPT)]}
                self._write([a for a in asks if id(a) not in drop])
            finally:
                os.close(fd)

    def _read(self) -> list[dict]:
        try:
            data = json.loads(self.path.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            return []
        rows = data.get("asks") if isinstance(data, dict) else None
        return [a for a in rows if isinstance(a, dict) and _MACHINE.match(str(a.get("machine", "")))
                and _NAME.match(str(a.get("skill", ""))) and a.get("state") in STATES] if isinstance(rows, list) else []

    def _write(self, asks: list[dict]) -> None:
        from .hub import _write_private
        _write_private(self.path, json.dumps({"schema": ASKS_SCHEMA, "asks": asks}, indent=2) + "\n")

    def listing(self) -> list[dict]:
        with self.lock:
            return self._read()

    def ask(self, machine: str, skill: str, variant: str) -> dict:
        """Ask the machine for this version of the skill: a new ask, or the one waiting already. An ask that ended
        (refused, say) is asked again."""
        with self._changing() as asks:
            for a in asks:
                if a["machine"] == machine and a["skill"] == skill:
                    if a["state"] == "waiting" and a.get("variant") == variant:
                        return dict(a)
                    asks.remove(a)
                    break
            row = {"machine": machine, "skill": skill, "variant": variant, "state": "waiting", "asked": _now(),
                   "settled": None, "reason": None, "folder": None}
            asks.append(row)
            return dict(row)

    def pending(self, machine: str) -> list[dict]:
        """What the machine is asked for: each skill and version, at most ASKS_PER_PUSH."""
        return [{"skill": a["skill"], "variant": a["variant"]} for a in self.listing()
                if a["machine"] == machine and a["state"] == "waiting"][:ASKS_PER_PUSH]

    def waiting(self, machine: str, skill: str) -> dict | None:
        return next((dict(a) for a in self.listing() if a["machine"] == machine and a["skill"] == skill
                     and a["state"] == "waiting"), None)

    def settle(self, machine: str, skill: str, state: str, reason: str | None = None, folder: str | None = None) -> None:
        with self._changing() as asks:
            for a in asks:
                if a["machine"] == machine and a["skill"] == skill and a["state"] == "waiting":
                    a.update(state=state, settled=_now(), reason=reason, folder=folder)

    def forget(self, machine: str) -> None:
        """A revoked machine's asks go: it can no longer answer them."""
        with self._changing() as asks:
            asks[:] = [a for a in asks if a["machine"] != machine]

    def rename(self, machine: str, to: str) -> None:
        with self._changing() as asks:
            for a in asks:
                if a["machine"] == machine:
                    a["machine"] = to


def name_problem(name: object) -> str:
    """Why a machine's skill cannot be copied under its name: a skill's name is lowercase letters, digits and hyphens
    (the Agent Skills spec), so a name like swarm_monitor is shown as needing hyphens rather than dropped unsaid."""
    if not isinstance(name, str) or not name:
        return "not a skill name"
    if any(c in "_. " for c in name) and name == name.lower():
        return "name not allowed: use hyphens"
    return "name not allowed: use lowercase letters, digits and hyphens"


def plan(machine: str, skills: list[str] | None, inventory: dict | None, here: set[str]) -> tuple[list[dict], list[dict]]:
    """Which of the machine's skills to ask for: (skill and version to ask, skill and why not). skills None means all
    the machine listed. A skill is skipped when the machine did not list it, listed no version for it, or the hub has
    a copy of a skill of that name already (here)."""
    listed = {r.get("name"): r for r in (inventory or {}).get("skills") or [] if isinstance(r, dict)}
    wanted = sorted(listed) if skills is None else skills
    ask, skip = [], []
    for name in wanted:
        if not isinstance(name, str) or not _NAME.match(name):
            skip.append({"skill": str(name)[:80], "reason": name_problem(name)})
        elif name in here:
            skip.append({"skill": name, "reason": "this hub has a copy already"})
        elif name not in listed:
            skip.append({"skill": name, "reason": f"{machine} did not list it in its last push"})
        elif not isinstance(listed[name].get("variant"), str) or not _VARIANT.match(listed[name]["variant"]):
            skip.append({"skill": name, "reason": f"{machine} sent no version for it: it may be unreadable there"})
        else:
            ask.append({"skill": name, "variant": listed[name]["variant"]})
    return ask, skip


def take_upload(asks: Asks, machine: str, given: dict, cfg, home: Path, state: Path,
                catalogued: set[str] | frozenset = frozenset(), validator: str | None = None) -> dict:
    """A machine's answer to an ask: the skill's files as a .zip, or the reason it sent none. The ask's state after it,
    and the folder the skill went to when it copied. AdoptError when there is no such ask waiting."""
    skill, variant = given.get("skill"), given.get("variant")
    if not isinstance(skill, str) or not _NAME.match(skill):
        raise AdoptError(400, "send the skill's name as the hub asked for it")
    ask = asks.waiting(machine, skill)
    if ask is None:
        raise AdoptError(409, f"this hub is not waiting for {skill} from {machine}")
    if variant != ask["variant"]:
        raise AdoptError(409, f"this hub asked for another version of {skill}")
    if "refused" in given:
        reason = clean_reason(given.get("refused"))
        asks.settle(machine, skill, "refused", reason)
        return {"skill": skill, "state": "refused", "reason": reason}
    data = given.get("zip")
    if not isinstance(data, str) or len(data) > (addskill.MAX_UPLOAD * 4) // 3 + 8:
        raise AdoptError(400, f"send the skill as a .zip of at most {addskill.MAX_UPLOAD // 1_000_000} MB, in base64")
    try:
        raw = base64.b64decode(data, validate=True)
    except (binascii.Error, ValueError):
        raise AdoptError(400, "the .zip did not arrive whole") from None
    folder_name = given.get("folder")
    folder_name = folder_name if isinstance(folder_name, str) and re.fullmatch(r"[^/\\]{1,128}", folder_name) \
        and folder_name.isprintable() and folder_name not in (".", "..") else skill
    if skill in catalogued:  # a copy came by another way while the machine was packing
        return _variant(asks, machine, skill)
    try:
        bundle = addskill.from_zip(raw, f"{skill}.zip")
        bundle.origin = {"kind": "machine", "machine": machine, "folder": folder_name, "variant": variant}
        checked = addskill.check(bundle, cfg, home, state, catalogued=catalogued, validator=validator)
        if checked["name"] != skill:
            addskill.discard(state, checked["id"])
            raise addskill.SkillRefused(f"its SKILL.md names it {checked['name']}, not {skill}")
        added = addskill.add(checked["id"], checked["suggested"], cfg, home, state)
    except addskill.SkillRefused as no:
        if "already holds a skill named" in str(no) or "is there already" in str(no):
            return _variant(asks, machine, skill)
        reason = clean_reason(f"the hub refused it: {no}")
        asks.settle(machine, skill, "refused", reason)
        return {"skill": skill, "state": "refused", "reason": reason}
    asks.settle(machine, skill, "copied", folder=added["folder"])
    return {"skill": skill, "state": "copied", "folder": added["folder"]}


def _variant(asks: Asks, machine: str, skill: str) -> dict:
    reason = f"this hub keeps its own copy of {skill}; the copy on {machine} is a variant of it"
    asks.settle(machine, skill, "variant", reason)
    return {"skill": skill, "state": "variant", "reason": reason}


# ---------- On a machine: answering the asks ----------

Poster = Callable[[str, str, bytes], tuple[int, dict]]


def pack(files: dict[str, bytes]) -> bytes:
    """A skill's files, as serve.skill_files read them, as a .zip. AdoptError when they are more or larger than the hub
    takes, or have no SKILL.md."""
    if "SKILL.md" not in files:
        raise AdoptError(422, "its SKILL.md cannot be sent as text")
    if len(files) > addskill.MAX_FILES:
        raise AdoptError(422, f"it has more than {addskill.MAX_FILES} files")
    if sum(map(len, files.values())) > addskill.MAX_TOTAL:
        raise AdoptError(422, f"its files come to more than {addskill.MAX_TOTAL // 1_000_000} MB")
    out = io.BytesIO()
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as archive:
        for rel, raw in sorted(files.items()):
            info = zipfile.ZipInfo(rel, date_time=(2020, 1, 1, 0, 0, 0))
            info.external_attr = 0o100644 << 16
            info.compress_type = zipfile.ZIP_DEFLATED
            archive.writestr(info, raw)
    data = out.getvalue()
    if len(data) > addskill.MAX_UPLOAD:
        raise AdoptError(422, f"packed, it is over {addskill.MAX_UPLOAD // 1_000_000} MB")
    return data


def secrets_check(files: dict[str, bytes], min_severity: str | None, gitleaks_cmd: str | None = None) -> str | None:
    """Why these files may not leave this machine (Gitleaks found something at min_severity or above, or could not
    run), or None. They are written to a folder of their own first, so Gitleaks reads exactly the bytes sent."""
    floor = min_severity if min_severity in SEVERITIES else DEFAULT_MIN_SEVERITY
    command = gitleaks_cmd or find_tool("gitleaks", None)
    if command is None:
        return ("Gitleaks is not installed on this machine, so its files were not checked for secrets: install "
                "Gitleaks (github.com/gitleaks/gitleaks), and the next push sends it")
    with tempfile.TemporaryDirectory(prefix="skill-hall-adopt.") as tmp:
        staged = Path(tmp) / "skill"
        for rel, raw in files.items():
            target = staged.joinpath(*rel.split("/"))
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(raw)
        found, problem = gitleaks(command, staged)
    if problem:
        return f"Gitleaks could not check it ({problem})"
    failing = [f for f in found if at_least(f, floor)]
    if failing:
        where = sorted({f.get("file") or "?" for f in failing})
        return (f"Gitleaks found {len(failing)} possible secret{'' if len(failing) == 1 else 's'} in it "
                f"({', '.join(where[:3])}{' and more' if len(where) > 3 else ''}): remove "
                f"{'it' if len(failing) == 1 else 'them'} on this machine, and ask again")
    return None


def folder_of(catalog, name: str, variant: str) -> Path | None:
    """The folder of the skill's copy at this version on this machine, one in a source first; None when there is none."""
    skill = next((s for s in catalog.get("skills", []) if s.get("name") == name and not s.get("machine_only")), None)
    if skill is None:
        return None
    by_id = {i["id"]: i for i in catalog.get("instances", [])}
    copies = [by_id[i] for i in skill.get("instances", []) if i in by_id and by_id[i].get("variant") == variant]
    copies.sort(key=lambda i: not any(s.get("in_layout") for s in i.get("sources", [])))
    for inst in copies:
        folder = catalog.folders.get(inst["id"])
        if folder is not None:
            return folder
    return None


def answer(catalog, asked: Any, send_files: bool, min_severity: str | None, url: str, key: str,
           poster: "Poster | None" = None, gitleaks_cmd: str | None = None) -> list[dict]:
    """Answer each ask the hub gave: the files, or the reason none are sent. What each answer was, for the push's
    output (skill, state, reason). A failure to reach the hub stops the rest: they are asked again next push."""
    poster = poster or post
    done = []
    for row in asked if isinstance(asked, list) else []:
        if not isinstance(row, dict) or not isinstance(row.get("skill"), str) or not _NAME.match(row["skill"]) \
                or not isinstance(row.get("variant"), str) or not _VARIANT.match(row["variant"]):
            continue
        name, variant = row["skill"], row["variant"]
        body: dict = {"skill": name, "variant": variant}
        if not send_files:
            body["refused"] = "this machine does not send skill files (hub.send_skill_files is false there)"
        else:
            skill = next((s for s in catalog.get("skills", []) if s.get("name") == name and not s.get("machine_only")),
                         None)
            folder = folder_of(catalog, name, variant)
            if skill is None:
                body["refused"] = f"{name} is no longer on this machine"
            elif skill.get("reference_variant") != variant or folder is None:
                body["refused"] = (f"{name} changed on this machine since the hub asked for it: ask again "
                                   "after its next push")
            else:
                files, _left = skill_files(folder)  # read once: what Gitleaks checks is what is sent
                try:
                    data = pack(files)
                except AdoptError as no:
                    body["refused"] = no.reason
                else:
                    why = secrets_check(files, min_severity, gitleaks_cmd)
                    if why:
                        body["refused"] = why
                    else:
                        body["zip"] = base64.b64encode(data).decode("ascii")
                        body["folder"] = folder.name
        status, said = poster(url, key, json.dumps(body).encode("utf-8"))
        if status != 200:
            reason = said.get("error") if isinstance(said, dict) else None
            done.append({"skill": name, "state": "failed", "reason": f"the hub answered {status}: "
                         f"{reason or 'no reason given'}"})
            continue
        done.append({"skill": name, "state": said.get("state", "sent") if isinstance(said, dict) else "sent",
                     "reason": body.get("refused") or (said.get("reason") if isinstance(said, dict) else None)})
    return done


def post(url: str, key: str, body: bytes) -> tuple[int, dict]:
    import urllib.error
    import urllib.request
    from .hub import _OPENER
    request = urllib.request.Request(url + UPLOAD_PATH.lstrip("/"), data=body, method="POST", headers={
        "Content-Type": "application/json", "Authorization": f"Bearer {key}", "User-Agent": "skill-hall"})
    try:
        with _OPENER.open(request, timeout=120) as reply:
            return reply.status, json.loads(reply.read() or b"{}")
    except urllib.error.HTTPError as exc:
        try:
            return exc.code, json.loads(exc.read() or b"{}")
        except ValueError:
            return exc.code, {}

