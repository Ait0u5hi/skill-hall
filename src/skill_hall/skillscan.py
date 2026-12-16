"""`skill-hall scan`: open-source scanners run on each catalogued skill's reference copy, with each result kept for the
web view and the scorecard.

The scanners are Gitleaks (secrets in any file), Bandit (Python scripts) and, only when given a local rules file,
Semgrep. Each that is installed runs on the skill's folder on this machine, with no network: Semgrep is started with
its metrics and version check off and only the rules file given, never a registry config. A scanner that is not
installed is reported as not run, with how to install it; it never fails the scan.

What is kept, under $XDG_STATE_HOME/skill-hall/scan/<skill>.json: which scanners ran and their versions, and for each
finding the scanner, its rule, the file's path in the skill's folder and the line. Never the matched text: Gitleaks
runs with --redact and its match and secret fields are dropped.
"""

from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from datetime import datetime, timezone
from pathlib import Path

import yaml

from .lint import reference_copy

SCHEMA = "skill-hall/skill-scan@0"
FINDINGS_KEPT = 50
# The levels `scan --min-severity` and the config's scan.min_severity take, lowest first. Each scanner's own word maps
# to one: Semgrep's INFO, WARNING and ERROR to low, medium and high; a Gitleaks secret, or a finding with no severity
# given, to high, so nothing that cannot be ranked is ever left out.
SEVERITIES = ("low", "medium", "high")
DEFAULT_MIN_SEVERITY = "medium"
_LEVEL = {"low": "low", "info": "low", "medium": "medium", "warning": "medium", "high": "high", "error": "high"}
TIMEOUT = 300
TEXT_MAX = 200

INSTALL = {
    "gitleaks": "install Gitleaks (github.com/gitleaks/gitleaks) and put gitleaks on PATH, or pass --gitleaks PATH",
    "bandit": "pip install bandit, or pass --bandit PATH",
    "semgrep": "pip install semgrep and pass --semgrep-config RULES, a rules file on this machine",
}


class ScanError(Exception):
    """A usage problem: exit 2."""


def level(finding: dict) -> str:
    """The finding's severity as one of SEVERITIES."""
    severity = finding.get("severity")
    return _LEVEL.get(severity.lower() if isinstance(severity, str) else "", "high")


def at_least(finding: dict, floor: str) -> bool:
    return SEVERITIES.index(level(finding)) >= SEVERITIES.index(floor)


def scan_dir(state: Path) -> Path:
    return state / "scan"


def _safe(name: str) -> str:
    return re.sub(r"[^A-Za-z0-9._-]", "_", name)[:128] or "_"


def find_tool(name: str, given: str | None) -> str | None:
    """The scanner's command: the one given, else beside this Python, else on PATH; None when there is none."""
    if given:
        return given if os.access(given, os.X_OK) else None
    beside = Path(sys.executable).parent / name
    if beside.is_file() and os.access(beside, os.X_OK):
        return str(beside)
    return shutil.which(name)


def _version(argv: list[str]) -> str:
    try:
        run = subprocess.run(argv, capture_output=True, text=True, timeout=60, check=False)
    except (OSError, subprocess.TimeoutExpired):
        return "unknown"
    found = re.search(r"\d+\.\d+\.\d+", run.stdout + run.stderr)
    return found.group(0) if found else "unknown"


def _rel(path: object, folder: Path) -> str | None:
    if not isinstance(path, str):
        return None
    try:
        return Path(path).resolve().relative_to(folder.resolve()).as_posix()
    except (ValueError, OSError):
        return None


def _text(value: object) -> str | None:
    return value[:TEXT_MAX] if isinstance(value, str) else None


def _line(value: object) -> int | None:
    return value if isinstance(value, int) and not isinstance(value, bool) else None


def _run(argv: list[str], ok_codes: tuple[int, ...]) -> tuple[object | None, str | None]:
    """Run a scanner from an empty folder (so no ignore file of the caller's applies) and read its JSON report."""
    with tempfile.TemporaryDirectory(prefix="skill-hall-scan.") as empty:
        try:
            run = subprocess.run(argv, capture_output=True, text=True, timeout=TIMEOUT, cwd=empty, check=False,
                                 stdin=subprocess.DEVNULL)
        except (OSError, subprocess.TimeoutExpired) as exc:
            return None, f"could not run: {exc.__class__.__name__}"
    if run.returncode not in ok_codes:
        return None, f"exited {run.returncode}"
    try:
        return json.loads(run.stdout or "null"), None
    except ValueError:
        return None, "its report was not JSON"


def gitleaks(command: str, folder: Path) -> tuple[list[dict], str | None]:
    report, problem = _run([command, "dir", str(folder), "--no-banner", "--redact", "--report-format", "json",
                            "--report-path", "-", "--ignore-gitleaks-allow", "--log-level", "error"], (0, 1))
    if problem:
        return [], problem
    found = []
    for item in report if isinstance(report, list) else []:
        if isinstance(item, dict):
            found.append({"tool": "gitleaks", "rule": _text(item.get("RuleID")), "severity": "secret",
                          "file": _rel(item.get("File"), folder), "line": _line(item.get("StartLine")),
                          "text": _text(item.get("Description"))})
    return found, None


def bandit(command: str, folder: Path) -> tuple[list[dict], str | None]:
    report, problem = _run([command, "-r", str(folder), "-f", "json", "-q"], (0, 1))
    if problem:
        return [], problem
    found = []
    for item in (report or {}).get("results", []) if isinstance(report, dict) else []:
        if isinstance(item, dict):
            severity = item.get("issue_severity")
            found.append({"tool": "bandit", "rule": _text(item.get("test_id")),
                          "severity": severity.lower() if isinstance(severity, str) else None,
                          "file": _rel(item.get("filename"), folder), "line": _line(item.get("line_number")),
                          "text": _text(item.get("issue_text"))})
    return found, None


def rule_ids(rules: Path) -> set[str]:
    """The rule ids a local Semgrep rules file, or every .yml and .yaml file in a rules folder, declares."""
    files = sorted(p for p in rules.rglob("*") if p.suffix in (".yml", ".yaml") and p.is_file()) \
        if rules.is_dir() else [rules]
    ids: set[str] = set()
    for path in files:
        try:
            data = yaml.safe_load(path.read_text(encoding="utf-8"))
        except (OSError, UnicodeDecodeError, yaml.YAMLError):
            continue
        for rule in (data.get("rules") if isinstance(data, dict) else None) or []:
            if isinstance(rule, dict) and isinstance(rule.get("id"), str) and rule["id"]:
                ids.add(rule["id"])
    return ids


def rule_name(check_id: object, ids: set[str]) -> str | None:
    """A local rule's own id. Semgrep names a rule from a local file by the file's folder path, slashes as dots, then
    the id (a rule `a` in /srv/rules/r.yml is `srv.rules.a`), which would put a path of this machine in the
    record: keep the longest declared id it ends with, else its last dotted part."""
    if not isinstance(check_id, str):
        return None
    found = [i for i in ids if check_id == i or check_id.endswith("." + i)]
    return _text(max(found, key=len) if found else check_id.rsplit(".", 1)[-1])


def semgrep(command: str, folder: Path, rules: Path) -> tuple[list[dict], str | None]:
    ids = rule_ids(rules)
    report, problem = _run([command, "scan", "--config", str(rules), "--json", "--metrics", "off",
                            "--disable-version-check", "--quiet", str(folder)], (0, 1))
    if problem:
        return [], problem
    found = []
    for item in (report or {}).get("results", []) if isinstance(report, dict) else []:
        if not isinstance(item, dict):
            continue
        extra = item.get("extra") if isinstance(item.get("extra"), dict) else {}
        start = item.get("start") if isinstance(item.get("start"), dict) else {}
        severity = extra.get("severity")
        found.append({"tool": "semgrep", "rule": rule_name(item.get("check_id"), ids),
                      "severity": severity.lower() if isinstance(severity, str) else None,
                      "file": _rel(item.get("path"), folder), "line": _line(start.get("line")),
                      "text": _text(extra.get("message"))})
    return found, None


def scan_catalog(catalog: dict, state: Path, home: Path, tools: dict[str, str | None], semgrep_rules: Path | None,
                 names: list[str] | None = None, now: datetime | None = None) -> list[dict]:
    """Scan each named skill (every catalogued skill when names is None) with each installed scanner; keep and return
    each result. tools maps gitleaks, bandit and semgrep to a command or None."""
    stamp = (now or datetime.now(timezone.utc)).replace(microsecond=0).isoformat().replace("+00:00", "Z")
    versions = {name: _version([cmd, "version"] if name == "gitleaks" else [cmd, "--version"])
                for name, cmd in tools.items() if cmd}
    out = []
    for skill in catalog.get("skills", []):
        if names is not None and skill["name"] not in names:
            continue
        folder = reference_copy(catalog, skill, home)
        if folder is None:
            continue
        ran: dict[str, dict] = {}
        findings: list[dict] = []
        for name in ("gitleaks", "bandit", "semgrep"):
            cmd = tools.get(name)
            if name == "semgrep" and semgrep_rules is None:
                ran[name] = {"ran": False, "why": "optional: give --semgrep-config RULES to run it"}
                continue
            if not cmd:
                ran[name] = {"ran": False, "why": f"not installed: {INSTALL[name]}"}
                continue
            if name == "gitleaks":
                found, problem = gitleaks(cmd, folder)
            elif name == "bandit":
                found, problem = bandit(cmd, folder)
            else:
                found, problem = semgrep(cmd, folder, semgrep_rules)
            if problem:
                ran[name] = {"ran": False, "why": problem, "version": versions.get(name)}
                continue
            ran[name] = {"ran": True, "version": versions.get(name), "findings": len(found)}
            findings += found
        own_config = (folder / ".gitleaks.toml").is_file()
        findings.sort(key=lambda f: -SEVERITIES.index(level(f)))  # the most severe are kept when there are many
        record = {"schema": SCHEMA, "generated_at": stamp, "skill": skill["name"],
                  "variant": skill.get("reference_variant"), "tools": ran,
                  "findings": findings[:FINDINGS_KEPT], "findings_total": len(findings),
                  "by_severity": {s: sum(1 for f in findings if level(f) == s) for s in SEVERITIES},
                  "notes": ["the skill's own .gitleaks.toml applied to Gitleaks"] if own_config else []}
        target = scan_dir(state)
        target.mkdir(parents=True, exist_ok=True)
        path = target / f"{_safe(skill['name'])}.json"
        tmp = path.with_name(f".{path.name}.{os.getpid()}")
        tmp.write_text(json.dumps(record, indent=2) + "\n", encoding="utf-8")
        os.replace(tmp, path)
        out.append(record)
    return out


def scan_cells(catalog: dict, state: Path) -> dict[str, dict]:
    """For each catalogued skill with a kept result: how many findings and the first, which scanners ran and which did
    not, when, and whether it judged the variant the catalog has as the reference now ("current")."""
    cells = {}
    for skill in catalog.get("skills", []):
        try:
            rec = json.loads((scan_dir(state) / f"{_safe(skill['name'])}.json").read_text(encoding="utf-8"))
        except (OSError, ValueError):
            continue
        if not isinstance(rec, dict) or rec.get("schema") != SCHEMA or rec.get("skill") != skill["name"]:
            continue
        tools = rec.get("tools") if isinstance(rec.get("tools"), dict) else {}
        findings = [f for f in rec.get("findings", []) if isinstance(f, dict)] \
            if isinstance(rec.get("findings"), list) else []
        first = findings[0] if findings else None
        cells[skill["name"]] = {
            "findings": rec.get("findings_total") if isinstance(rec.get("findings_total"), int) else len(findings),
            "first": None if first is None else
            f"{first.get('tool')} {first.get('rule')} in {first.get('file') or '?'}"
            + (f":{first['line']}" if isinstance(first.get("line"), int) else ""),
            "ran": sorted(n for n, t in tools.items() if isinstance(t, dict) and t.get("ran") is True),
            "not_run": sorted(n for n, t in tools.items() if isinstance(t, dict) and t.get("ran") is not True),
            "generated_at": rec.get("generated_at") if isinstance(rec.get("generated_at"), str) else None,
            "current": rec.get("variant") == skill.get("reference_variant"),
        }
    return cells
