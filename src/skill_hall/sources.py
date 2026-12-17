"""Add a source (a skills folder) to the configuration: check what is there first, then write one entry.

`skill-hall source check|add PATH` and the page's Add a source dialog (POST /api/sources/check and /api/sources/add,
server.py) both come here. A check reads the folder and writes nothing. An add writes one `- path: ... layout: ...`
item at the end of the file's `sources:` list, keeps every other line of the file as it was, reads the result back
through load_config and only then moves it into place, so the file is never left half written or unreadable.

The folder must be a directory inside the home folder (after links are followed), not the home folder itself, and
not listed already: the page can be reached from the network once signed in, so it can add only folders this user
keeps skills in, never /etc or another user's home.
"""

from __future__ import annotations

import json
import os
import re
from pathlib import Path

from .config import LAYOUTS, ConfigError, load_config
from .paths import HomeScrubber, encodable, expand_user_path

PATH_LIMIT = 1024  # characters in a typed path
LOOK_LIMIT = 4000  # folders looked at when counting skills, so a huge tree answers quickly
SAMPLE = 5  # skill names shown as a preview


class SourceRefused(Exception):
    """Why this folder cannot be added, in words a person can act on."""


def _skill_dirs(folder: Path, budget: list[int]) -> list[Path]:
    """The visible subfolders of folder that hold a SKILL.md, looking at no more than budget[0] folders in all."""
    found = []
    try:
        entries = sorted(folder.iterdir(), key=lambda p: p.name)
    except OSError:
        return found
    for entry in entries:
        if budget[0] <= 0:
            break
        if entry.name.startswith(".") or not entry.is_dir():
            continue
        budget[0] -= 1
        if (entry / "SKILL.md").is_file():
            found.append(entry)
    return found


def flat_or_tiers(folder: Path) -> list[Path]:
    """The visible subfolders of folder, sorted: the tiers, when it is laid out by tiers."""
    try:
        return sorted(p for p in folder.iterdir() if p.is_dir() and not p.name.startswith("."))
    except OSError:
        return []


def _in_git(folder: Path) -> bool:
    for at in (folder, *folder.parents):
        if (at / ".git").exists():
            return True
    return False


def check_source(raw: object, home: Path, cfg) -> dict:
    """What adding raw would add: the path as it will be written, the skills found under each layout, the layout to
    suggest, a few names and whether it sits in a git repository. Raises SourceRefused when it cannot be added."""
    scrub = HomeScrubber(home)
    if not isinstance(raw, str) or not raw.strip():
        raise SourceRefused("Type a folder, such as ~/skills.")
    if len(raw) > PATH_LIMIT or not encodable(raw):
        raise SourceRefused("That is not a path a folder can have.")
    given = expand_user_path(raw, home)
    if given is None:
        raise SourceRefused("Use a full path: one that starts with ~/ or /.")
    given = Path(os.path.normpath(given))
    real_home = home.resolve()
    shown = scrub.path(given)
    try:
        real = given.resolve()
        exists, is_dir = real.exists(), real.is_dir()
    except (OSError, RuntimeError):  # a name too long for the file system, a loop of links
        raise SourceRefused("That is not a path a folder can have.") from None
    if not exists:
        raise SourceRefused(f"There is no folder at {shown}. Check the spelling, or create it first.")
    if not is_dir:
        raise SourceRefused(f"{shown} is a file, not a folder.")
    if real == real_home:
        raise SourceRefused("That is your whole home folder. Choose the folder that holds your skills.")
    if real_home not in real.parents:
        raise SourceRefused("Only folders inside your home folder can be added from here.")
    for src in getattr(cfg, "sources", []):
        if src.path.resolve() == real:
            raise SourceRefused(f"{shown} is already a source.")
    if (real / "SKILL.md").is_file():
        parent = scrub.path(given.parent)
        raise SourceRefused(f"{shown} is one skill, not a folder of skills. Add the folder that holds it: {parent}.")
    budget = [LOOK_LIMIT]
    flat = _skill_dirs(real, budget)
    tiered: list[Path] = []
    for tier in flat_or_tiers(real):
        if budget[0] <= 0:
            break
        if (tier / "SKILL.md").is_file():
            continue
        tiered.extend(_skill_dirs(tier, budget))
    layout = "tiers" if len(tiered) > len(flat) else "flat"
    names = sorted({p.name for p in (tiered if layout == "tiers" else flat)})
    overlaps = [scrub.path(s.path) for s in getattr(cfg, "sources", [])
                if s.path.resolve() in real.parents or real in s.path.resolve().parents]
    return {
        "path": shown,
        "flat": len(flat),
        "tiers": len(tiered),
        "layout": layout,
        "sample": names[:SAMPLE],
        "git": _in_git(real),
        "partial": budget[0] <= 0,
        "overlaps": overlaps,
    }


def sources_text(text: str, path_shown: str, layout: str) -> str | None:
    """text with `- path: <path_shown>` and its layout added at the end of the top-level `sources:` list, the rest of
    the file kept line for line. None when the list is written in a way this edit does not read (flow style, say)."""
    item = [f"- path: {json.dumps(path_shown)}\n", f"  layout: {layout}\n"]
    lines = text.splitlines(keepends=True)
    if lines and not lines[-1].endswith("\n"):
        lines[-1] += "\n"
    head = re.compile(r"^sources:[ \t]*(#.*)?$")
    empty = re.compile(r"^sources:[ \t]*\[\][ \t]*(#.*)?$")
    starts = [i for i, line in enumerate(lines) if head.match(line.rstrip("\r\n")) or empty.match(line.rstrip("\r\n"))]
    if not starts:
        if any(re.match(r"^sources\s*:", line) for line in lines):
            return None
        gap = "\n" if lines and lines[-1].strip() else ""
        return "".join(lines) + gap + "sources:\n" + "".join("  " + x for x in item)
    if len(starts) > 1:
        return None
    start = starts[0]
    if empty.match(lines[start].rstrip("\r\n")):
        lines[start] = "sources:\n"
        return "".join(lines[: start + 1]) + "".join("  " + x for x in item) + "".join(lines[start + 1:])
    end = start + 1
    while end < len(lines) and (lines[end].strip() == "" or lines[end][0] in " \t-" or lines[end].startswith("#")):
        end += 1
    body = [i for i in range(start + 1, end) if lines[i].strip() and not lines[i].lstrip().startswith("#")]
    if not body:
        indent = "  "
        at = start + 1
    else:
        first = lines[body[0]]
        if not first.lstrip().startswith("- "):
            return None
        indent = first[: len(first) - len(first.lstrip())]
        at = body[-1] + 1
    return "".join(lines[:at]) + "".join(indent + x for x in item) + "".join(lines[at:])


def add_source(config_path: Path, home: Path, raw: object, layout: object = None, explicit: bool = False) -> dict:
    """Check raw, then write it into the configuration as a source. layout None (or "auto") takes the one the
    check suggests. Returns the check, with the layout written. Raises SourceRefused or ConfigError, the file
    unchanged."""
    cfg = load_config(config_path, home, explicit=explicit)
    found = check_source(raw, home, cfg)
    chosen = found["layout"] if layout in (None, "", "auto") else layout
    if chosen not in LAYOUTS:
        raise SourceRefused(f"layout: one of {', '.join(LAYOUTS)}")
    try:
        text = config_path.read_text(encoding="utf-8") if config_path.exists() else ""
    except (OSError, UnicodeDecodeError) as exc:
        raise ConfigError(f"cannot read the configuration: {exc.__class__.__name__}") from None
    changed = sources_text(text, found["path"], chosen)
    if changed is None:
        raise SourceRefused("The sources list in the configuration is not written one item per line; add it by hand.")
    temp = config_path.with_name(f".{config_path.name}-{os.getpid()}")
    try:
        config_path.parent.mkdir(parents=True, exist_ok=True)
        temp.write_text(changed, encoding="utf-8")
        if config_path.exists():
            os.chmod(temp, config_path.stat().st_mode & 0o7777)
        check = load_config(temp, home, explicit=True)
        want = expand_user_path(found["path"], home)
        if not any(s.path == want and s.layout == chosen for s in check.sources) or len(check.sources) != len(cfg.sources) + 1:
            raise ConfigError("the edit did not read back as written")
        os.replace(temp, config_path)
    except (OSError, ConfigError):
        temp.unlink(missing_ok=True)
        raise
    return {**found, "layout": chosen}
