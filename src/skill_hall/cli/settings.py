"""`config`, `source` and `skill`: change the configuration file one key or one source at a time, or add one skill
to a skills folder."""

from __future__ import annotations

import argparse
import json
import os
import re
import sys

from .. import addskill
from ..config import USAGE_WINDOWS, ConfigError, load_config, public_url
from ..library import LibraryError, find_skills_ref
from ..usage import state_dir
from ..sources import SourceRefused, add_source, check_source
from ..paths import HomeScrubber
from ..server import LOOPBACK
from ._common import UI_PORT, config_path, home_dir


# Each key `skill-hall config` reads and writes: (block, field, the variable that wins over the file, the default).
CONFIG_KEYS = {"ui.host": ("ui", "host", "SKILL_HALL_HOST", LOOPBACK), "ui.port": ("ui", "port", "SKILL_HALL_PORT", UI_PORT),
               "ui.public_url": ("ui", "public_url", None, "not set"),
               "usage.window_days": ("usage", "window_days", None, 30),
               "hub.send_snags": ("hub", "send_snags", None, False),
               "hub.send_skills": ("hub", "send_skills", None, True),
               "hub.send_skill_files": ("hub", "send_skill_files", None, True),
               "hub.receive_skills": ("hub", "receive_skills", None, True)}


def _config_text(text: str, field: str, value: str | None, block: str = "ui") -> str | None:
    """text with `<block>: <field>:` set to value (a YAML scalar already written out), or removed when value is None;
    the rest of the file kept line for line. None when the file's block is not one this edit can read (a flow mapping,
    say): then it is edited by hand."""
    head = re.compile(rf"^{re.escape(block)}:[ \t]*(#.*)?$")
    lines = text.splitlines(keepends=True)
    if lines and not lines[-1].endswith("\n"):
        lines[-1] += "\n"
    starts = [i for i, line in enumerate(lines) if head.match(line.rstrip("\r\n"))]
    if not starts:
        if any(re.match(rf"^{re.escape(block)}\s*:", line) for line in lines):
            return None
        if value is None:
            return "".join(lines)
        return "".join(lines) + f"{block}:\n  {field}: {value}\n"
    if len(starts) > 1:
        return None
    start = starts[0]
    end = start + 1
    while end < len(lines) and (lines[end].strip() == "" or lines[end][0] in " \t" or lines[end].startswith("#")):
        end += 1
    keyed = re.compile(rf"^([ \t]+){re.escape(field)}[ \t]*:")
    found = [i for i in range(start + 1, end) if keyed.match(lines[i])]
    indent = next((m.group(1) for m in (re.match(r"^([ \t]+)[^\s#]", lines[i]) for i in range(start + 1, end)) if m),
                  "  ")
    if found:
        at = found[0]
        if value is None:
            del lines[at]
        else:
            lines[at] = f"{keyed.match(lines[at]).group(1)}{field}: {value}\n"
    elif value is not None:
        lines.insert(start + 1, f"{indent}{field}: {value}\n")
    return "".join(lines)


def cmd_config(args: argparse.Namespace) -> int:
    home = home_dir()
    scrub = HomeScrubber(home)
    path = config_path(args, home)
    if args.op == "path":
        print(scrub.path(path))
        return 0
    if args.op in ("get", "set", "unset") and args.key not in CONFIG_KEYS:
        print(f"skill-hall config: {args.op} needs a key: {', '.join(CONFIG_KEYS)}", file=sys.stderr)
        return 2
    if (args.op == "set") != (args.value is not None):
        print("skill-hall config: usage: skill-hall config set KEY VALUE (only set takes a value)", file=sys.stderr)
        return 2
    try:
        cfg = load_config(path, home, explicit=bool(args.config))
    except ConfigError as exc:
        print(f"skill-hall config: {scrub.text(str(exc))}", file=sys.stderr)
        return 2
    if args.op in ("list", "get"):
        for key, (block, field, variable, default) in CONFIG_KEYS.items():
            if args.op == "get" and key != args.key:
                continue
            in_file = getattr(cfg, f"{block}_{field}")
            if isinstance(in_file, bool):
                in_file = "true" if in_file else "false"
            env = os.environ.get(variable, "").strip() if variable else ""
            if args.op == "get":
                if in_file is not None:
                    print(in_file)
                continue
            source = (f"{variable}, over the file" if env else "the file" if in_file is not None else "default")
            shown_default = ("true" if default else "false") if isinstance(default, bool) else default
            print(f"{key} = {env or (in_file if in_file is not None else shown_default)}  ({source})")
        return 0
    block, field = CONFIG_KEYS[args.key][:2]
    value = None
    if args.op == "set":
        if field == "window_days":
            if args.value.strip() not in {str(d) for d in USAGE_WINDOWS}:
                print(f"skill-hall config: usage.window_days is one of {', '.join(str(d) for d in USAGE_WINDOWS)}",
                      file=sys.stderr)
                return 2
            value = args.value.strip()
        elif field in ("send_snags", "send_skills", "send_skill_files", "receive_skills"):
            if args.value.strip().lower() not in ("true", "false"):
                print(f"skill-hall config: hub.{field} is true or false", file=sys.stderr)
                return 2
            value = args.value.strip().lower()
        elif field == "public_url":
            try:
                value = json.dumps(public_url(args.value))
            except ConfigError as exc:
                print(f"skill-hall config: {exc}", file=sys.stderr)
                return 2
        elif field == "port":
            try:
                number = int(args.value)
            except ValueError:
                number = -1
            if not 0 <= number <= 65535:
                print(f"skill-hall config: {args.value!r} is not a port number", file=sys.stderr)
                return 2
            value = str(number)
        else:
            if not args.value.strip():
                print("skill-hall config: ui.host needs an address, such as 0.0.0.0", file=sys.stderr)
                return 2
            value = json.dumps(args.value.strip())  # a JSON string is a YAML string, quoted as it must be
    try:
        text = path.read_text(encoding="utf-8") if path.exists() else ""
    except (OSError, UnicodeDecodeError) as exc:
        print(f"skill-hall config: cannot read {scrub.path(path)}: {exc}", file=sys.stderr)
        return 2
    changed = _config_text(text, field, value, block)
    if changed is None:
        print(f"skill-hall config: the {block} block of {scrub.path(path)} is not written one key per line; edit it by "
              "hand", file=sys.stderr)
        return 2
    temp = path.with_name(f".{path.name}-{os.getpid()}")
    try:
        path.parent.mkdir(parents=True, exist_ok=True)
        temp.write_text(changed, encoding="utf-8")
        if path.exists():
            os.chmod(temp, path.stat().st_mode & 0o7777)
        check = load_config(temp, home, explicit=True)
        want = None if value is None else (int(value) if field in ("port", "window_days")
                                           else value == "true" if field == "send_snags"
                                           else json.loads(value) if field == "public_url" else args.value.strip())
        if getattr(check, f"{block}_{field}") != want:
            raise ConfigError("the edit did not read back as written")
        os.replace(temp, path)
    except (OSError, ConfigError) as exc:
        temp.unlink(missing_ok=True)
        print(f"skill-hall config: {scrub.path(path)} is unchanged: {scrub.text(str(exc))}", file=sys.stderr)
        return 2
    shown = "removed" if value is None else f"set to {want}"
    print(f"skill-hall config: {args.key} {shown} in {scrub.path(path)}")
    return 0


def source_words(found: dict) -> str:
    """One line on what a source check found."""
    n = found["tiers"] if found["layout"] == "tiers" else found["flat"]
    words = f"{n} skill{'' if n == 1 else 's'} laid out {found['layout']}"
    if found.get("partial"):
        words += " (counted in part: a large folder)"
    words += ", in a git repository" if found["git"] else ", not in a git repository"
    if found["sample"]:
        words += f"; e.g. {', '.join(found['sample'])}"
    return words


def cmd_source(args: argparse.Namespace) -> int:
    home = home_dir()
    scrub = HomeScrubber(home)
    path = config_path(args, home)
    try:
        if args.op == "check":
            found = check_source(args.path, home, load_config(path, home, explicit=bool(args.config)))
            print(f"{found['path']}: {source_words(found)}")
            for other in found["overlaps"]:
                print(f"  note: it overlaps the source {other}")
            return 0
        found = add_source(path, home, args.path, args.layout, explicit=bool(args.config))
    except SourceRefused as no:
        print(f"skill-hall source: {scrub.text(str(no))}", file=sys.stderr)
        return 2
    except (OSError, ConfigError) as exc:
        print(f"skill-hall source: {scrub.path(path)} is unchanged: {scrub.text(str(exc))}", file=sys.stderr)
        return 2
    print(f"skill-hall source: added {found['path']} ({source_words(found)}) to {scrub.path(path)}; "
          "run skill-hall catalog or skill-hall ui to read it")
    return 0


def skill_words(found: dict) -> list[str]:
    """What a skill check found, as lines for a terminal."""
    origin = found["origin"]
    where = (f"{origin['repo']} at {origin['commit'][:7]}" + (f", {origin['path']}" if origin.get("path") else "")
             if origin.get("kind") == "github" else origin.get("file", ""))
    lines = [f"{found['name']}: {len(found['files'])} file(s), {found['bytes']} bytes, from {where}"]
    if found["description"]:
        lines.append(f"  {found['description'][:200]}")
    if found["license"]:
        lines.append(f"  license: {found['license']}")
    v = found["validator"]
    lines.append("  validator: " + ("not run (skills-ref is not installed)" if v is None
                                    else "passed" if v["passed"] else f"{v['total']} problem(s)"))
    lines += [f"  note: {w}" for w in found["warnings"]]
    lines.append("  can go to: " + ", ".join(d["value"] for d in found["destinations"]))
    return lines


def cmd_skill(args: argparse.Namespace) -> int:
    home = home_dir()
    scrub = HomeScrubber(home)
    try:
        cfg = load_config(config_path(args, home), home, explicit=bool(args.config))
        try:
            validator = find_skills_ref(args.skills_ref)
        except LibraryError:  # not installed: the check says it did not run
            validator = None
        state = state_dir(os.environ, home)
        found = addskill.check(addskill.read_local(args.source, home), cfg, home, state, validator=validator)
        for line in skill_words(found):
            print(scrub.text(line))
        if args.op == "check":
            addskill.discard(state, found["id"])
            return 0
        added = addskill.add(found["id"], args.to or found["suggested"], cfg, home, state)
    except addskill.SkillRefused as no:
        print(f"skill-hall skill: {scrub.text(str(no))}", file=sys.stderr)
        return 2
    except (OSError, ConfigError) as exc:
        print(f"skill-hall skill: {scrub.text(str(exc))}", file=sys.stderr)
        return 2
    print(f"skill-hall skill: added {added['name']} to {added['folder']}; run skill-hall catalog or rescan the page "
          "to read it")
    return 0
