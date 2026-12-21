"""`skill-hall lint`: the Agent Skills reference validator (skills-ref), which `skill-hall check` runs over a library,
run on each catalogued skill wherever it lives, with each result kept for the web view and the scorecard.

A skill is linted in its reference copy (the catalog's reference variant). The result is kept as
$XDG_STATE_HOME/skill-hall/lint/<skill>.json: the skill, the variant it judged, the validator and its version, and what
the validator said, with the folder's path replaced by "<skill folder>": its problems, which keep a skill from being
shared, and its warnings (a front-matter field the spec does not name), which do not. A result for a variant the catalog no longer
has as its reference is shown as out of date, never as the skill's current state.
"""

from __future__ import annotations

import hashlib
import json
import os
import re
from datetime import datetime, timezone
from pathlib import Path

from .library import reference_problems, split_reference
from .paths import expand_user_path

SCHEMA = "skill-hall/lint@0"
PROBLEMS_KEPT = 20
# Which reading of the validator's output a record was made under. 1: an unknown front-matter field is a warning, not a
# problem (split_reference). A record that failed under an older reading is judged again; one that passed stays.
RULES = 1


def lint_dir(state: Path) -> Path:
    return state / "lint"


def _safe(name: str) -> str:
    """The record's file name: the skill's name when it is plain, else the name made plain with a short hash of the
    real name added, so that two names that read alike once made plain (ünï and _n_) keep two records."""
    plain = re.sub(r"[^A-Za-z0-9._-]", "_", name)[:128]
    if plain == name and plain not in ("", ".", ".."):
        return plain
    return f"{plain[:111]}-{hashlib.sha256(name.encode('utf-8')).hexdigest()[:16]}"


def reference_copy(catalog: dict, skill: dict, home: Path) -> Path | None:
    """The folder of the skill's reference variant: the first copy of it, as the catalog lists them (its paths are
    written from ~, so they are read against home)."""
    ids = next((v["instances"] for v in skill.get("variants", []) if v.get("variant") == skill.get("reference_variant")),
               [])
    by_id = {i["id"]: i for i in catalog.get("instances", [])}
    for inst_id in ids:
        inst = by_id.get(inst_id)
        if inst is not None:
            return expand_user_path(str(inst["path"]), home)
    return None


def lint_catalog(catalog: dict, state: Path, home: Path, command: str, version: str, names: list[str] | None = None,
                 now: datetime | None = None) -> list[dict]:
    """Lint each named skill (every catalogued skill when names is None) and keep each result; returns them."""
    stamp = (now or datetime.now(timezone.utc)).replace(microsecond=0).isoformat().replace("+00:00", "Z")
    out = []
    folder_out = lint_dir(state)
    for skill in catalog.get("skills", []):
        if names is not None and skill["name"] not in names:
            continue
        folder = reference_copy(catalog, skill, home)
        if folder is None:
            continue
        problems, warnings = split_reference([p.replace(str(folder), "<skill folder>").replace(str(home), "~")
                                              for p in reference_problems(folder, command)])
        record = {"schema": SCHEMA, "rules": RULES, "generated_at": stamp, "skill": skill["name"],
                  "variant": skill.get("reference_variant"),
                  "validator": {"name": "skills-ref", "version": version},
                  "passed": not problems, "problems": problems[:PROBLEMS_KEPT], "problems_total": len(problems),
                  "warnings": warnings[:PROBLEMS_KEPT]}
        folder_out.mkdir(parents=True, exist_ok=True)
        path = folder_out / f"{_safe(skill['name'])}.json"
        tmp = path.with_name(f".{path.name}.{os.getpid()}")
        tmp.write_text(json.dumps(record, indent=2) + "\n", encoding="utf-8")
        os.replace(tmp, path)
        out.append(record)
    return out


def lint_cells(catalog: dict, state: Path) -> dict[str, dict]:
    """For each catalogued skill with a kept result: whether it passed, how many problems and the first, when, by
    which validator, and whether it judged the variant the catalog has as the reference now ("current")."""
    cells = {}
    for skill in catalog.get("skills", []):
        try:
            rec = json.loads((lint_dir(state) / f"{_safe(skill['name'])}.json").read_text(encoding="utf-8"))
        except (OSError, ValueError):
            continue
        if not isinstance(rec, dict) or rec.get("schema") != SCHEMA or rec.get("skill") != skill["name"]:
            continue
        problems = rec.get("problems") if isinstance(rec.get("problems"), list) else []
        warnings = [w for w in rec.get("warnings") or [] if isinstance(w, str)] \
            if isinstance(rec.get("warnings"), list) else []
        validator = rec.get("validator") if isinstance(rec.get("validator"), dict) else {}
        cells[skill["name"]] = {
            "passed": rec.get("passed") is True,
            "problems": rec.get("problems_total") if isinstance(rec.get("problems_total"), int) else len(problems),
            "first": problems[0] if problems and isinstance(problems[0], str) else None,
            "warnings": len(warnings),
            "first_warning": warnings[0] if warnings else None,
            "generated_at": rec.get("generated_at") if isinstance(rec.get("generated_at"), str) else None,
            "validator": f"{validator.get('name', 'skills-ref')} {validator.get('version', '')}".strip(),
            "current": rec.get("variant") == skill.get("reference_variant"),
        }
    return cells
