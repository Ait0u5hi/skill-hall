"""A joined machine keeps a copy of its hub's skills and links them into its agent tools: the hub as the one home.

On the hub, the library is the hub's own skills: for each name held in one of its sources, the copy in the earliest
source, as `skill-hall serve` picks it, with its files as `serve` takes them (plain files, no link followed, no hidden
file or folder, UTF-8 text only, size limits). A machine reads it with its key, which must have the `skills` scope:
a join line made on the hub's page gives it (the admin can leave it out), and Settings, Machines gives it to a machine
that joined before, or takes it away. A key that only sends usage reads nothing. POST /api/library lists each skill
with its content hash; POST /api/library/skill sends one as a .zip. Never from a browser.

On the machine, the background push job (unless `hub: receive_skills: false`) reads the list after each push and
keeps the hub's skills in a folder of its own, $XDG_DATA_HOME/skill-hall/hub-skills/<name>/ (~/.local/share/...): a
skill is fetched again only when its hash changed, written whole and moved into place, and a skill the hub no longer
has is removed from that folder, with the links this job made to it. Nothing outside that folder is changed, except
the links below. Each skill's hub, hash and time are kept in hub-sync.json in the state folder (its provenance).

Then the skills reach the agent tools as `skill-hall link` makes them reach a source with `reach: all`: one link per
folder (~/.claude/skills, ~/.agents/skills and the rest link knows), never over a path that is there. A skill this
machine has already (in a source or an agent tool's folder) keeps its own copy, and the job says whether that copy is
"same as hub" (the same content hash) or differs. `skill-hall hub use-hub-copy NAME` swaps a copy that is the same as
the hub's for a link to the hub's, moving the copy to a backup folder first; nothing swaps by itself.
"""

from __future__ import annotations

import base64
import binascii
import hashlib
import json
import os
import re
import secrets
import shutil
from dataclasses import dataclass, field, replace
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Callable, Mapping

from . import addskill
from .serve import SKILL_NAME, skill_files

LIBRARY_PATH = "/api/library"  # the list: each skill's name and content hash
LIBRARY_SKILL_PATH = "/api/library/skill"  # one skill's files as a .zip
SYNC_FILE = "hub-sync.json"  # in the machine's state folder: what it keeps from the hub, and the links it made
SYNC_SCHEMA = "skill-hall/hub-sync@0"
HASH = re.compile(r"^sha256:[0-9a-f]{64}$")


class SyncError(Exception):
    pass


def content_hash(files: Mapping[str, bytes]) -> str:
    """One hash over a skill's files as `serve` takes them: each relative path and its content's SHA-256, sorted. The
    hub and the machine compute it the same way, so a copy here that is the same as the hub's has the same hash."""
    h = hashlib.sha256()
    for rel in sorted(files):
        h.update(rel.encode("utf-8") + b"\0" + hashlib.sha256(files[rel]).hexdigest().encode() + b"\0")
    return "sha256:" + h.hexdigest()


def _now() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


# ---------- On the hub: the library ----------

def library(catalog) -> dict[str, Path]:
    """The hub's own skills, by name: the copy in the earliest source that holds it where its layout puts skills (as
    `serve` picks it). A skill only joined machines have, or only an agent tool's folder, is not the hub's."""
    instances = {i["id"]: i for i in catalog.get("instances", [])}
    out: dict[str, Path] = {}
    for skill in catalog.get("skills", []):
        if skill.get("machine_only") or not SKILL_NAME.match(skill.get("name", "")):
            continue
        held = sorted((s["source"], iid) for iid in skill.get("instances", []) if iid in instances
                      for s in instances[iid].get("sources") or [] if s.get("in_layout"))
        if held and not instances[held[0][1]].get("parse_error"):
            folder = catalog.folders.get(held[0][1])
            if folder is not None:
                out[skill["name"]] = folder
    return out


def listing(catalog) -> list[dict]:
    """What POST /api/library answers: each skill's name, content hash and file count."""
    rows = []
    for name, folder in sorted(library(catalog).items()):
        files, _ = skill_files(folder)
        if "SKILL.md" in files:
            rows.append({"name": name, "hash": content_hash(files), "files": len(files)})
    return rows


def one(catalog, name: Any) -> dict:
    """What POST /api/library/skill answers: the skill's hash and its files as a .zip, in base64. SyncError when the
    hub has no such skill, or it is more than a machine takes."""
    from .adopt import AdoptError, pack
    folder = library(catalog).get(name) if isinstance(name, str) else None
    if folder is None:
        raise SyncError("this hub has no skill by that name")
    files, _ = skill_files(folder)
    try:
        data = pack(files)
    except AdoptError as no:
        raise SyncError(no.reason) from None
    return {"name": name, "hash": content_hash(files), "zip": base64.b64encode(data).decode("ascii")}


# ---------- On a machine: the copy ----------

Poster = Callable[[str, str, str, bytes], tuple[int, Any]]  # (url, path, key, body) -> (status, answer)


def hub_skills_dir(env: Mapping[str, str], home: Path) -> Path:
    base = env.get("XDG_DATA_HOME", "").strip()
    root = Path(base) if base and os.path.isabs(base) else home / ".local" / "share"
    return root / "skill-hall" / "hub-skills"


def read_record(state: Path) -> dict:
    try:
        record = json.loads((state / SYNC_FILE).read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {"schema": SYNC_SCHEMA, "hub": None, "skills": {}, "links": []}
    if not isinstance(record, dict):
        return {"schema": SYNC_SCHEMA, "hub": None, "skills": {}, "links": []}
    record.setdefault("skills", {})
    record.setdefault("links", [])
    return record


def _write_record(state: Path, record: dict) -> None:
    from .hub import _write_private
    _write_private(state / SYNC_FILE, json.dumps(record, indent=2) + "\n")


@dataclass
class Pulled:
    fetched: list[str] = field(default_factory=list)  # new or changed on the hub
    kept: int = 0  # unchanged
    removed: list[str] = field(default_factory=list)  # gone from the hub
    refused: list[tuple[str, str]] = field(default_factory=list)  # (name, why)
    off: str | None = None  # why nothing was read (the key may not read skills, say)


def pull(state: Path, folder: Path, url: str, key: str, poster: Poster) -> Pulled:
    """Bring the managed folder in line with the hub's library. Only that folder and the record change."""
    out = Pulled()
    status, answer = poster(url, LIBRARY_PATH, key, b"{}")
    if status in (401, 403, 404):
        reason = answer.get("error") if isinstance(answer, dict) else None
        out.off = reason or f"the hub answered {status}"
        return out
    if status != 200 or not isinstance(answer, dict) or not isinstance(answer.get("skills"), list):
        raise SyncError(f"the hub answered {status} to the list of its skills")
    wanted = {r["name"]: r["hash"] for r in answer["skills"] if isinstance(r, dict)
              and isinstance(r.get("name"), str) and SKILL_NAME.match(r["name"])
              and isinstance(r.get("hash"), str) and HASH.match(r["hash"])}
    record = read_record(state)
    if record.get("hub") not in (None, url):  # another hub: start again
        record["skills"] = {}
    record["hub"] = url
    folder.mkdir(parents=True, exist_ok=True, mode=0o755)
    for name, hashed in sorted(wanted.items()):
        had = record["skills"].get(name) or {}
        here = folder / name
        if had.get("hash") == hashed and (here / "SKILL.md").is_file():
            out.kept += 1
            continue
        status, got = poster(url, LIBRARY_SKILL_PATH, key, json.dumps({"name": name}).encode())
        if status != 200 or not isinstance(got, dict) or got.get("hash") != hashed:
            out.refused.append((name, f"the hub answered {status}" if status != 200 else "it changed while read"))
            continue
        try:
            raw = base64.b64decode(got.get("zip") or "", validate=True)
            bundle = addskill.from_zip(raw, f"{name}.zip")  # the archive rules of Add a skill: no link, no ..
            bundle = addskill.one_skill(bundle)
        except (binascii.Error, ValueError, addskill.SkillRefused) as exc:
            out.refused.append((name, str(exc)[:200]))
            continue
        if content_hash(bundle.files) != hashed:
            out.refused.append((name, "its files do not have the hash the hub gave"))
            continue
        _put(folder, name, bundle.files)
        record["skills"][name] = {"hash": hashed, "at": _now()}
        out.fetched.append(name)
    for name in sorted(set(record["skills"]) - set(wanted)):
        shutil.rmtree(folder / name, ignore_errors=True)
        del record["skills"][name]
        out.removed.append(name)
    _write_record(state, record)
    return out


def _put(folder: Path, name: str, files: dict[str, bytes]) -> None:
    """Write the skill into folder/name whole: into a hidden folder first, then one move (the old copy moved aside)."""
    temp = folder / f".{name}.new-{secrets.token_hex(4)}"
    addskill._write_tree(temp, files)
    old = folder / f".{name}.old-{secrets.token_hex(4)}"
    target = folder / name
    if target.exists() or target.is_symlink():
        os.rename(target, old)
    os.rename(temp, target)
    shutil.rmtree(old, ignore_errors=True)


# ---------- On a machine: reaching the agent tools ----------

@dataclass
class Linked:
    made: list[str] = field(default_factory=list)  # paths of links made
    unlinked: list[str] = field(default_factory=list)  # links this job made that led to a skill now gone
    same: list[str] = field(default_factory=list)  # skills with a copy here that is the same as the hub's
    differs: list[str] = field(default_factory=list)  # skills with a copy here that differs from the hub's
    skipped: list[tuple[str, str]] = field(default_factory=list)


def hub_source(cfg, folder: Path):
    """cfg with the managed folder as its last source, reaching every agent tool: the copy any source of this
    machine's own has comes first, so a skill this machine has keeps its own copy."""
    from .config import Source
    return replace(cfg, sources=[*cfg.sources, Source(path=folder, layout="flat", reach=((None, ("all",)),),
                                                         origin=(("how", "kept in step with the hub"),))])


def reach(cfg, home: Path, state: Path, folder: Path, apply: bool = True) -> Linked:
    """Link the managed folder's skills into the agent tools that do not load them yet (link.py's plan, for that
    folder's skills only), drop the links this job made to skills that are gone, and say for each hub skill this
    machine has a copy of whether it is the same as the hub's."""
    from .agents import agent_tools
    from .catalog import build_catalog
    from .link import apply as apply_links, plan_links
    out = Linked()
    record = read_record(state)
    keep = []
    for path in record.get("links", []):
        p = Path(path)
        if p.is_symlink() and not p.exists() and str(os.readlink(p)).startswith(str(folder)):
            if apply:
                p.unlink()
            out.unlinked.append(path)
        elif p.is_symlink():
            keep.append(path)
    merged = hub_source(cfg, folder)
    catalog = build_catalog(merged, home)
    tools = agent_tools(home, merged.agents)
    hub_hashes = {n: (v or {}).get("hash") for n, v in record.get("skills", {}).items()}
    instances = {i["id"]: i for i in catalog["instances"]}
    for skill in catalog["skills"]:
        name = skill["name"]
        if name not in hub_hashes:
            continue
        mine = [iid for iid in skill["instances"] if not _inside(catalog.folders.get(iid), folder)]
        if not mine:
            continue
        hashes = {content_hash(skill_files(catalog.folders[iid])[0]) for iid in mine if iid in instances}
        (out.same if hashes == {hub_hashes[name]} else out.differs).append(name)
    plan = plan_links(merged, catalog, tools)
    plan.links = [lk for lk in plan.links if _inside(lk.target, folder)]
    out.skipped = [(s, why) for s, why in plan.skipped if s in hub_hashes]
    if apply:
        for link in apply_links(plan):
            out.made.append(str(link.path))
            keep.append(str(link.path))
    else:
        out.made = [str(lk.path) for lk in plan.links]
    if apply:
        record["links"] = sorted(set(keep))
        _write_record(state, record)
    return out


def _inside(path: Path | None, folder: Path) -> bool:
    if path is None:
        return False
    try:
        Path(os.path.realpath(path)).relative_to(os.path.realpath(folder))
        return True
    except ValueError:
        return False


def use_hub_copy(cfg, home: Path, state: Path, folder: Path, name: str, backup_root: Path) -> list[tuple[str, str]]:
    """Swap each copy of the skill in the agent tools' own folders, when it is the same as the hub's, for a link to the
    hub's copy; each copy is moved to backup_root first. (path, what happened) for each copy found. SyncError when the
    hub's copy is not here."""
    from .agents import agent_tools
    from .link import WRITABLE
    record = read_record(state)
    hashed = (record.get("skills", {}).get(name) or {}).get("hash")
    hub_copy = folder / name
    if not hashed or not (hub_copy / "SKILL.md").is_file():
        raise SyncError(f"this machine keeps no copy of {name} from the hub yet: it comes with the next push")
    done = []
    seen = set()
    for tool in agent_tools(home, cfg.agents):
        for spec in tool.folders:
            if spec.role not in WRITABLE:
                continue
            path = spec.path / name
            if path in seen or not (path.exists() or path.is_symlink()):
                continue
            seen.add(path)
            if _inside(path, folder):
                done.append((str(path), "links to the hub's copy already"))
                continue
            if not (path / "SKILL.md").is_file() or content_hash(skill_files(path)[0]) != hashed:
                done.append((str(path), "differs from the hub's copy: left as it is"))
                continue
            moved = backup_root / f"{len(seen):02d}-{tool.id}" / name
            moved.parent.mkdir(parents=True, exist_ok=True)
            os.rename(path, moved)
            os.symlink(hub_copy, path, target_is_directory=True)
            record.setdefault("links", []).append(str(path))
            done.append((str(path), f"now links to the hub's copy; the old one is in {moved}"))
    _write_record(state, record)
    return done
