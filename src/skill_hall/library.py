"""A skill library: a git repository of skills in tier folders, made by `skill-hall init` and checked by
`skill-hall check`.

The rules are product policy, the same for every library; a library chooses its reviewers, not its tiers.

    skills/<tier>/<name>/SKILL.md      the skill
    skills/<tier>/<name>/evals/        its eval rows
    CODEOWNERS                         reviewers; the first `*` line names the maintainer

`check` runs five checks and prints one line per finding, "FAIL <CODE> <path>: <message>", or "NOTE ..." for
something allowed that a reviewer should see:

  layout      every skill at <root>/<tier>/<name>/SKILL.md under one of the five tiers; no name in two tiers; no
              symlink; no SKILL.md inside a skill; nothing but README.md and tier folders at the top
  reference   every skill passes the Agent Skills reference validator, skills-ref (its `agentskills validate`
              command): only the spec's front matter fields, a name equal to its folder, a description of at most
              1,024 characters. Run as a program, not imported, and its version is checked
  policy      metadata.status follows the tier (draft only in experimental; stable in domain, core and
              always-on; deprecated anywhere); a vendor skill is licensed Apache-2.0 and records its origin under
              metadata.origin and metadata.origin-revision; a domain, core or always-on skill names
              metadata.author
  frozen      one change may not edit a skill's SKILL.md and a file under its evals/ together (the
              frozen-evaluator rule): the evals that judge a change must not move with it
  owners      CODEOWNERS exists, names a maintainer on a `*` line, and every other line still lists the
              maintainer (GitHub applies the last matching line, so a line without them takes their review away)

Nothing in a library is read as a setting for these rules.
"""

from __future__ import annotations

import os
import re
import shutil
import subprocess
import sys
from dataclasses import dataclass
from pathlib import Path, PurePosixPath

import yaml

TIERS = ("always-on", "core", "domain", "experimental", "vendor")
DOCS = {"README.md"}
SKILLS_REF_VERSION = "0.1.1"
SKILLS_REF_PACKAGE = "skills-ref"
VENDOR_LICENCE = "Apache-2.0"
STATUSES = ("draft", "stable", "deprecated")
OWNER_FILES = ("CODEOWNERS", ".github/CODEOWNERS", "docs/CODEOWNERS")


class LibraryError(Exception):
    """A usage or environment problem: exit 2, never a pass."""


@dataclass(frozen=True)
class Finding:
    level: str  # FAIL or NOTE
    code: str
    path: str
    message: str

    def line(self) -> str:
        return f"{self.level} {self.code} {self.path}: {self.message}"


def _fail(code: str, path: object, message: str) -> Finding:
    return Finding("FAIL", code, str(path), message)


def _note(code: str, path: object, message: str) -> Finding:
    return Finding("NOTE", code, str(path), message)


# ---------------------------------------------------------------------------------------------------------- layout

def _walk(root: Path) -> tuple[list[Path], list[Path]]:
    """(regular files, symlinks) under root. A symlinked folder is listed, never entered."""
    files: list[Path] = []
    links: list[Path] = []
    for dirpath, dirnames, filenames in os.walk(root, followlinks=False):
        here = Path(dirpath)
        for name in dirnames + filenames:
            path = here / name
            if path.is_symlink():
                links.append(path)
            elif name in filenames:
                files.append(path)
    return sorted(files), sorted(links)


def skills_under(root: Path) -> list[tuple[str, str, Path]]:
    """(tier, name, folder) for every skill at <root>/<tier>/<name>/SKILL.md, tier folder or not."""
    if not root.is_dir() or root.is_symlink():
        return []
    files, _ = _walk(root)
    found = []
    for path in files:
        parts = path.relative_to(root).parts
        if path.name == "SKILL.md" and len(parts) == 3:
            found.append((parts[0], parts[1], path.parent))
    return found


def check_layout(root: Path) -> list[Finding]:
    if root.is_symlink():
        return [_fail("LAYOUT-SYMLINK", root, "the root is a symlink; git tracks only the link, so keep the skills "
                                              "in a real folder")]
    if not root.is_dir():
        return [_fail("LAYOUT-ROOT", root, "the skills folder does not exist")]
    findings: list[Finding] = []
    files, links = _walk(root)
    for link in links:
        findings.append(_fail("LAYOUT-SYMLINK", link, "a symlink under the skills folder; keep real files here "
                                                      "(installers copy files, and a link can point outside the "
                                                      "repository)"))
    skill_files = [p for p in files if p.name.lower() == "skill.md"]
    tiers_of: dict[str, list[str]] = {}
    for path in skill_files:
        parts = path.relative_to(root).parts
        if path.name != "SKILL.md":
            findings.append(_fail("LAYOUT-CASE", path, "name the skill file exactly SKILL.md"))
        if len(parts) == 1:
            findings.append(_fail("LAYOUT-TIER", path, "a skill file at the top belongs to no tier"))
        elif len(parts) == 2:
            findings.append(_fail("LAYOUT-TIER", path, f"skill '{parts[0]}' sits directly under the skills folder; "
                                                       f"move it to <tier>/{parts[0]}/ with a tier from "
                                                       f"{', '.join(TIERS)}"))
        elif len(parts) == 3:
            tier, name = parts[0], parts[1]
            if tier not in TIERS:
                findings.append(_fail("LAYOUT-TIER", path, f"'{tier}' is not a tier; use one of {', '.join(TIERS)}"))
            tiers_of.setdefault(name, []).append(tier)
        else:
            findings.append(_fail("LAYOUT-DEPTH", path, "a skill file must sit at <tier>/<name>/SKILL.md; a skill "
                                                        "inside another skill is not installed by every agent tool "
                                                        "(keep a template under another file name)"))

    def holds_skill(folder: Path) -> bool:
        return any(f.is_relative_to(folder) for f in skill_files)

    for entry in sorted(root.iterdir()):
        if entry.is_symlink():
            continue
        if entry.is_file():
            if entry.name not in DOCS:
                findings.append(_fail("LAYOUT-STRAY", entry, "only README.md and tier folders belong at the top"))
            continue
        if entry.name not in TIERS:
            if not holds_skill(entry):
                findings.append(_fail("LAYOUT-STRAY", entry, f"'{entry.name}' is not a tier; use one of "
                                                             f"{', '.join(TIERS)}"))
            continue
        for child in sorted(entry.iterdir()):
            if child.is_symlink():
                continue
            if child.is_file():
                if child.name not in DOCS:
                    findings.append(_fail("LAYOUT-STRAY", child, "only skill folders and README.md belong in a tier "
                                                                 "folder"))
                continue
            if not any(p.parent == child for p in skill_files):
                findings.append(_fail("LAYOUT-NO-SKILL", child, "a folder in a tier must hold a SKILL.md"))
            for inner in sorted(child.iterdir()):
                if inner.is_dir() and not inner.is_symlink() and inner.name.lower() == "evals" \
                        and inner.name != "evals":
                    findings.append(_fail("LAYOUT-CASE", inner, "name the eval folder exactly evals"))
    for name, tiers in sorted(tiers_of.items()):
        if len(tiers) > 1:
            findings.append(_fail("LAYOUT-DUPLICATE", root / "*" / name,
                                  f"skill '{name}' is in tiers {', '.join(sorted(tiers))}; a name must be unique "
                                  "across tiers, since installers put every skill in one flat folder"))
    return findings


# ------------------------------------------------------------------------------------------------------- reference

def find_skills_ref(given: str | None) -> str:
    """The skills-ref command: --skills-ref, else `agentskills` beside this Python, else on PATH."""
    if given:
        return given
    beside = Path(sys.executable).parent / "agentskills"
    if beside.is_file() and os.access(beside, os.X_OK):
        return str(beside)
    found = shutil.which("agentskills")
    if found:
        return found
    raise LibraryError(f"the reference validator is not installed: pip install {SKILLS_REF_PACKAGE}=="
                       f"{SKILLS_REF_VERSION} (its command is agentskills), or pass --skills-ref PATH")


def skills_ref_version(command: str) -> str:
    try:
        run = subprocess.run([command, "--version"], capture_output=True, text=True, check=False, timeout=60)
    except (OSError, subprocess.TimeoutExpired) as exc:
        raise LibraryError(f"the reference validator {command} cannot run: {exc}") from exc
    if run.returncode != 0:
        raise LibraryError(f"{command} --version exited {run.returncode}: {run.stderr.strip()}")
    found = re.search(r"(\d+\.\d+\.\d+\S*)", run.stdout)
    version = found.group(1) if found else run.stdout.strip()
    if version != SKILLS_REF_VERSION:
        raise LibraryError(f"skill-hall check needs {SKILLS_REF_PACKAGE} {SKILLS_REF_VERSION}; {command} is "
                           f"{version or 'of an unknown version'}: pip install {SKILLS_REF_PACKAGE}=="
                           f"{SKILLS_REF_VERSION}")
    return version


def check_reference(root: Path, command: str) -> list[Finding]:
    findings: list[Finding] = []
    if not root.is_dir() or root.is_symlink():
        return findings  # the layout check reports it
    folders = sorted({p.parent for p in root.rglob("*")
                      if p.is_file() and not p.is_symlink() and p.name.lower() == "skill.md"} - {root})
    for folder in folders:
        problems = reference_problems(folder, command)
        if problems:
            findings.append(_fail("REFERENCE", folder, f"skills-ref says: {'; '.join(problems)}"))
    return findings


VALIDATOR_TIMEOUT = 120  # seconds one skill's validation may take


def reference_problems(folder: Path, command: str) -> list[str]:
    """What the reference validator says is wrong with one skill folder: its output lines, or none when it passes."""
    try:
        run = subprocess.run([command, "validate", str(folder)], capture_output=True, text=True, check=False,
                             timeout=VALIDATOR_TIMEOUT, errors="replace")
    except subprocess.TimeoutExpired:
        return [f"the validator did not finish in {VALIDATOR_TIMEOUT} seconds"]
    if run.returncode == 0:
        return []
    lines = [line.strip() for line in (run.stdout + run.stderr).splitlines() if line.strip()]
    if any(line.startswith("Traceback (most recent call last)") for line in lines):
        # The validator crashed (for example on a SKILL.md that is not UTF-8). Its traceback names the files of its own
        # installation, which are no business of a skill's record: keep the error it ended on.
        return [f"the validator crashed: {lines[-1]}"]
    return lines or [f"exit {run.returncode}"]


# What skills-ref 0.1.1 says when SKILL.md's front matter has a field beyond the six of the Agent Skills spec (name,
# description, license, allowed-tools, metadata, compatibility). Agent tools read more fields than that (Claude Code:
# argument-hint, disable-model-invocation, ...) and ignore the ones they do not know, so a hub warns about such a field
# rather than refusing the skill. Its other findings (a bad or missing name or description, a folder not named as the
# skill, no SKILL.md, front matter that does not parse) stay problems.
# A field that makes an agent tool act rather than describe stays a problem: Claude Code runs the commands a skill's
# `hooks` field names, so a hub does not pass one on to every machine on a warning.
WARN_ONLY = re.compile(r"^(?:-\s*)?Unexpected fields in frontmatter: (?P<fields>.*?)(?:\. Only \[.*)?$")
STILL_REFUSED = frozenset({"hooks"})
_FAILED_HEADER = re.compile(r"^Validation failed for .*:$")


def _warn_only(line: str) -> bool:
    found = WARN_ONLY.match(line)
    return bool(found) and not STILL_REFUSED & {f.strip() for f in found.group("fields").split(",")}


def split_reference(lines: list[str]) -> tuple[list[str], list[str]]:
    """The validator's lines as (problems, warnings): an unknown front-matter field is a warning, unless it is one in
    STILL_REFUSED; every other line is a problem. Its "Validation failed for ...:" header is kept only while a
    problem remains."""
    warnings = [line for line in lines if _warn_only(line)]
    rest = [line for line in lines if not _warn_only(line)]
    if warnings and all(_FAILED_HEADER.match(line) for line in rest):
        rest = []
    return rest, warnings


# ---------------------------------------------------------------------------------------------------------- policy

def front_matter(skill_md: Path) -> dict | None:
    """The YAML front matter of a SKILL.md as a mapping, or None when there is none or it does not parse."""
    try:
        text = skill_md.read_text(encoding="utf-8")
    except (OSError, UnicodeDecodeError):
        return None
    match = re.match(r"\A---[ \t]*\r?\n(.*?)\r?\n---[ \t]*(?:\r?\n|\Z)", text, re.S)
    if not match:
        return None
    try:
        data = yaml.safe_load(match.group(1))
    except (yaml.YAMLError, ValueError, RecursionError):  # ValueError: an impossible date; RecursionError: too deep
        return None
    return data if isinstance(data, dict) else None


def check_policy(root: Path) -> list[Finding]:
    findings: list[Finding] = []
    for tier, name, folder in skills_under(root):
        if tier not in TIERS:
            continue  # the layout check reports it
        meta = front_matter(folder / "SKILL.md")
        if meta is None:
            continue  # the reference validator reports it
        metadata = meta.get("metadata") if isinstance(meta.get("metadata"), dict) else {}
        status = str(metadata.get("status", "")).strip()
        where = folder / "SKILL.md"
        if status not in STATUSES:
            findings.append(_fail("POLICY-STATUS", where, f"metadata.status is {status or 'missing'}; set one of "
                                                          f"{', '.join(STATUSES)}"))
        elif status == "draft" and tier != "experimental":
            findings.append(_fail("POLICY-STATUS", where, f"a draft skill belongs in experimental, not {tier}; set "
                                                          "metadata.status: stable to keep it here"))
        elif status == "deprecated":
            findings.append(_note("POLICY-DEPRECATED", where, "deprecated: its description should name the "
                                                              "replacement"))
        if tier in ("domain", "core", "always-on") and not str(metadata.get("author", "")).strip():
            findings.append(_fail("POLICY-AUTHOR", where, f"a {tier} skill names metadata.author"))
        if tier == "vendor":
            if str(meta.get("license", "")).strip() != VENDOR_LICENCE:
                findings.append(_fail("POLICY-VENDOR", where, f"a vendor skill is licensed {VENDOR_LICENCE} only; "
                                                              f"this one says {meta.get('license') or 'nothing'}"))
            for key in ("origin", "origin-revision"):
                if not str(metadata.get(key, "")).strip():
                    findings.append(_fail("POLICY-VENDOR", where, f"a vendor skill records metadata.{key}"))
    return findings


# ---------------------------------------------------------------------------------------------------------- owners

def check_owners(library: Path) -> list[Finding]:
    found = [library / name for name in OWNER_FILES if (library / name).is_file()]
    if not found:
        return [_fail("OWNERS", library / "CODEOWNERS", "no CODEOWNERS file; `skill-hall init` writes one naming the "
                                                        "maintainer on a `*` line")]
    path = found[0]  # GitHub reads .github/, then the top, then docs/; any one is fine, the first found is checked
    rules = []
    for raw in path.read_text(encoding="utf-8", errors="replace").splitlines():
        line = raw.split("#", 1)[0].strip()
        if line:
            pattern, *owners = line.split()
            rules.append((pattern, owners))
    maintainers = next((owners for pattern, owners in rules if pattern == "*" and owners), None)
    if not maintainers:
        return [_fail("OWNERS", path, "no `*` line naming the maintainer")]
    findings = []
    for pattern, owners in rules:
        missing = [m for m in maintainers if m not in owners]
        if pattern != "*" and missing:
            findings.append(_fail("OWNERS", path, f"the line for {pattern} leaves out the maintainer "
                                                  f"{' '.join(missing)}; GitHub applies the last matching line, so "
                                                  "list them on it too"))
    return findings


# ---------------------------------------------------------------------------------------------------------- frozen

def _git(args: list[str], cwd: Path) -> str:
    run = subprocess.run(["git", *args], cwd=cwd, capture_output=True)
    if run.returncode != 0:
        raise LibraryError(f"git {' '.join(args)}: {run.stderr.decode(errors='replace').strip()}")
    return run.stdout.decode(errors="surrogateescape")


def _resolve(rev: str, cwd: Path) -> str | None:
    run = subprocess.run(["git", "rev-parse", "--verify", "--quiet", f"{rev}^{{commit}}"], cwd=cwd,
                         capture_output=True, text=True)
    return run.stdout.strip() if run.returncode == 0 else None


def _locate(path: str, roots: list[str]) -> tuple[str, str, str] | None:
    """(root, skill name, part) for a path inside a skill folder; part is skill, evals or other."""
    p = PurePosixPath(path)
    for root in roots:
        try:
            parts = p.relative_to(PurePosixPath(root)).parts
        except ValueError:
            continue
        if len(parts) < 3:
            return None
        inner = parts[2:]
        if inner == ("SKILL.md",):
            return (root, parts[1], "skill")
        if inner[0].lower() == "evals":
            return (root, parts[1], "evals")
        return (root, parts[1], "other")
    return None


def _skills_at(rev: str, roots: list[str], cwd: Path) -> set[tuple[str, str]]:
    out = _git(["ls-tree", "-r", "-z", "--name-only", rev, "--", *roots], cwd)
    found = set()
    for path in out.split("\0"):
        where = _locate(path, roots) if path else None
        if where and where[2] == "skill":
            found.add((where[0], where[1]))
    return found


def _changes(merge_base: str, head: str, roots: list[str], cwd: Path) -> list[tuple[str, str, str]]:
    out = _git(["diff", "--name-status", "-z", "--no-ext-diff", "-M", merge_base, head, "--", *roots], cwd)
    tokens = out.split("\0")
    result = []
    i = 0
    while i < len(tokens):
        status = tokens[i]
        if not status:
            i += 1
            continue
        if status[0] in "RC":
            result.append((status, tokens[i + 1], tokens[i + 2]))
            i += 3
        else:
            result.append((status, tokens[i + 1], tokens[i + 1]))
            i += 2
    return result


def check_frozen(library: Path, roots: list[Path], base: str | None, head: str = "HEAD") -> tuple[list[Finding], str]:
    """The frozen-evaluator rule over the change from the merge base of base and head to head.

    A change is what a pull request would merge; uncommitted edits are not read. A skill's tier is not part of its
    identity. A skill is renamed when its old name is gone at head, its new name did not exist at the merge base and
    git's rename detection pairs a file of the two. The change fails for a skill whose SKILL.md and evals/ both
    changed when the skill exists before and after, or when it is new in a change that also removes a skill (a
    rename that rewrites both files looks like that). A new skill with its evals in a change that removes none, and
    a removed skill, pass with a note.

    The base: base, else origin/main, else main. An all-zero id (a push that creates a branch) counts as no base.
    A base that does not resolve is an error, never a pass. Returns (findings, summary line).
    """
    try:
        top = Path(_git(["rev-parse", "--show-toplevel"], library).strip())
    except LibraryError as exc:
        raise LibraryError(f"the frozen-evaluator rule reads git history, and {library} is not in a git "
                           f"repository: {exc}") from exc
    if _resolve("HEAD", top) is None:
        return [_note("FROZEN", library, "no commit yet, so there is no change to check")], "frozen: no commit yet"
    rels = []
    for root in roots:
        rel = os.path.relpath(os.path.abspath(root), top)
        if rel.startswith(".."):
            raise LibraryError(f"the skills folder {root} is outside the repository {top}")
        rels.append(PurePosixPath(*Path(os.path.normpath(rel)).parts).as_posix())
    given = base or ""
    if re.fullmatch(r"0{40}|0{64}", given):
        given = ""
    candidates = [given] if given else ["origin/main", "main"]
    base_name = base_sha = None
    for candidate in candidates:
        base_sha = _resolve(candidate, top)
        if base_sha:
            base_name = candidate
            break
    if base_sha is None:
        raise LibraryError(f"cannot resolve the base {' or '.join(candidates)}; pass --base REV")
    head_sha = _resolve(head, top)
    if head_sha is None:
        raise LibraryError(f"cannot resolve {head}")
    merge_base = _git(["merge-base", base_sha, head_sha], top).strip()
    if merge_base == head_sha:
        return [], f"frozen: no change against {base_name} ({base_sha[:12]})"
    before = _skills_at(merge_base, rels, top)
    after_names = _skills_at(head_sha, rels, top)
    changes = _changes(merge_base, head_sha, rels, top)

    alias: dict[tuple[str, str], tuple[str, str]] = {}
    for status, old, new in changes:
        if status[0] == "R":
            a, b = _locate(old, rels), _locate(new, rels)
            if not (a and b and a[0] == b[0] and a[1] != b[1]):
                continue
            source, target = a[:2], b[:2]
            if source in before and source not in after_names and target in after_names and target not in before:
                alias.setdefault(target, source)

    def identity(skill: tuple[str, str]) -> tuple[str, str]:
        return alias.get(skill, skill)

    after = {identity(s) for s in after_names}
    removed = sorted(s for s in before if s not in after)
    touched: dict[tuple[str, str], dict[str, list[str]]] = {}

    def mark(path: str) -> None:
        where = _locate(path, rels)
        if where:
            touched.setdefault(identity(where[:2]), {}).setdefault(where[2], []).append(path)

    for status, old, new in changes:
        if status[0] == "R":
            a, b = _locate(old, rels), _locate(new, rels)
            if status[1:] == "100" and a and b and a[2] == b[2] and identity(a[:2]) == identity(b[:2]):
                continue
            mark(old)
            mark(new)
        else:
            mark(new)

    findings: list[Finding] = []
    for (root, name), parts in sorted(touched.items()):
        if not (parts.get("skill") and parts.get("evals")):
            continue
        files = ", ".join(sorted(set(parts["skill"] + parts["evals"])))
        where = f"{root}/*/{name}"
        if (root, name) in before and (root, name) in after:
            findings.append(_fail("FROZEN-EVALUATOR", where, f"SKILL.md and evals/ change in one change ({files}); "
                                                             "re-anchor the evals in a change of their own"))
        elif (root, name) in before:
            findings.append(_note("FROZEN-EVALUATOR", where, "the skill is removed in this change (allowed)"))
        elif removed:
            gone = ", ".join(n for _, n in removed)
            findings.append(_fail("FROZEN-EVALUATOR", where, f"a new skill arrives with its evals in a change that "
                                                             f"also removes {gone}; retire and add in separate "
                                                             f"changes ({files})"))
        else:
            findings.append(_note("FROZEN-EVALUATOR", where, "a new skill arrives with its evals (allowed)"))
    return findings, (f"frozen: {len(touched)} skill(s) changed between {merge_base[:12]} and {head_sha[:12]} "
                      f"(base {base_name})")


# ----------------------------------------------------------------------------------------------------------- check

def run_check(library: Path, roots: list[Path], *, base: str | None, skills_ref: str | None,
              frozen: bool = True) -> tuple[list[Finding], list[str]]:
    """Every check over the library. Returns (findings, summary lines). Raises LibraryError on a usage problem."""
    command = find_skills_ref(skills_ref)
    version = skills_ref_version(command)
    findings: list[Finding] = []
    summary: list[str] = []
    findings += check_owners(library)
    total = 0
    for root in roots:
        findings += check_layout(root)
        findings += check_reference(root, command)
        findings += check_policy(root)
        count = len(skills_under(root))
        total += count
        if count == 0 and root.is_dir():
            findings.append(_note("EMPTY", root, "no skill yet; new skills start in experimental/"))
    summary.append(f"layout, reference (skills-ref {version}), policy: {total} skill(s) in "
                   f"{', '.join(str(r) for r in roots)}")
    if frozen:
        frozen_findings, line = check_frozen(library, roots, base)
        findings += frozen_findings
        summary.append(line)
    return findings, summary


# ------------------------------------------------------------------------------------------------------------ init

SKILLS_README = """# skills

One folder per skill, in the Agent Skills format, inside one of five tier folders.

```
skills/<tier>/<name>/SKILL.md      front matter and instructions
skills/<tier>/<name>/scripts/      optional: code the skill runs
skills/<tier>/<name>/references/   optional: documents loaded when needed
skills/<tier>/<name>/assets/       optional: templates and other files
skills/<tier>/<name>/evals/        the skill's eval specs
```

| Tier | What it holds | Review of a change |
|---|---|---|
| `always-on/` | Skills every agent session gets. Kept small: each one costs context in every session. | The maintainer. |
| `core/` | Widely used, maintained skills. | The maintainer. |
| `domain/` | One area's skills (a project, a subject, a team). | The area's reviewer plus CI. |
| `experimental/` | New or unproven skills. Every new skill starts here. | One review plus CI. |
| `vendor/` | Third-party skills kept as received: Apache-2.0 only, origin recorded under `metadata`. | The maintainer. |

`skill-hall check` is this library's only check. It refuses:

- a skill outside `<tier>/<name>/SKILL.md`, a name in two tiers, a symlink, a skill inside a skill;
- front matter the Agent Skills reference validator (skills-ref) refuses;
- `metadata.status: draft` outside `experimental/`, a missing `metadata.author` in `domain/`, `core/` or
  `always-on/`, and a vendor skill that is not Apache-2.0 or does not record `metadata.origin` and
  `metadata.origin-revision`;
- one change that edits both a skill's `SKILL.md` and its `evals/` (the frozen-evaluator rule): change the evals in
  a change of their own first.

A promotion moves the folder up a tier and edits only `SKILL.md`. A new version of a skill is accepted only by
`skill-hall eval --candidate`, whatever proposed it.
"""

TIER_README = "# {tier}\n\n{what}\n"
TIER_WHAT = {
    "always-on": "Skills every agent session gets. Each one costs context in every session, so this tier stays small.",
    "core": "Widely used, maintained skills.",
    "domain": "One area's skills: a project, a subject or a team.",
    "experimental": "New or unproven skills. Every new skill starts here.",
    "vendor": "Third-party skills kept as received: Apache-2.0 only, with metadata.origin and "
              "metadata.origin-revision recorded.",
}

LIBRARY_README = """# {name}

A skill library, checked by [skill-hall](https://github.com/Ait0u5hi/skill-hall). The skills are in
[`skills/`](skills/README.md), one folder per skill in a tier folder.

Before a change:

```
pip install skill-hall {ref_pin}
skill-hall check
```

Commit first: the frozen-evaluator rule reads commits, not uncommitted edits.
"""

CODEOWNERS = """# Every path needs the maintainer's review. GitHub applies the LAST line that matches a path, so a line
# added later for one area (say skills/domain/<area>-*) must still list the maintainer; skill-hall check refuses
# one that does not.
* {maintainer}
"""

WORKFLOW = """# skill-hall check on every pull request and every push to main: the library's only check.
name: skill-hall check

on:
  push:
    branches: [main]
  pull_request:

permissions:
  contents: read

jobs:
  check:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    env:
      # The product revision the rules come from. Change it in a change of its own.
      SKILL_HALL_REVISION: {revision}
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1  # v7.0.1
        with:
          # The frozen-evaluator rule diffs against the merge base, so it needs the history.
          fetch-depth: 0
          persist-credentials: false
      - uses: actions/setup-python@5fda3b95a4ea91299a34e894583c3862153e4b97  # v7.0.0
        with:
          python-version: "3.12"
      - name: install
        run: |
          python -m venv .check-venv
          .check-venv/bin/pip install --quiet "skill-hall @ git+https://github.com/Ait0u5hi/skill-hall@${{{{ env.SKILL_HALL_REVISION }}}}" "{skills_ref}=={skills_ref_version}"
      - name: skill-hall check
        env:
          # A pull request is checked against its base; a push to main against what main was before it.
          BASE: ${{{{ github.event_name == 'pull_request' && github.event.pull_request.base.sha || github.event.before }}}}
        run: .check-venv/bin/skill-hall check --base "$BASE"
"""

GITIGNORE = ".check-venv/\n"


def init_files(name: str, maintainer: str, revision: str) -> dict[str, str]:
    files = {
        "README.md": LIBRARY_README.format(name=name, ref_pin=f"{SKILLS_REF_PACKAGE}=={SKILLS_REF_VERSION}"),
        "CODEOWNERS": CODEOWNERS.format(maintainer=maintainer),
        "skills/README.md": SKILLS_README,
        ".github/workflows/skill-hall-check.yml": WORKFLOW.format(revision=revision, skills_ref=SKILLS_REF_PACKAGE,
                                                                  skills_ref_version=SKILLS_REF_VERSION),
        ".gitignore": GITIGNORE,
    }
    for tier in TIERS:
        files[f"skills/{tier}/README.md"] = TIER_README.format(tier=tier, what=TIER_WHAT[tier])
    return files


def init_library(target: Path, maintainer: str, revision: str) -> list[str]:
    """Write a new library into target, which may exist but must not hold any file init writes. Never overwrites.

    Returns the relative paths written. Runs `git init` when target is not inside a git repository.
    """
    if not re.fullmatch(r"@[A-Za-z0-9][A-Za-z0-9-]*(/[A-Za-z0-9._-]+)?|[^@\s]+@[^@\s]+\.[^@\s]+", maintainer):
        raise LibraryError(f"--maintainer {maintainer!r} is not a GitHub @user, @org/team or an email address")
    if not re.fullmatch(r"[A-Za-z0-9._/-]+", revision):
        raise LibraryError(f"--product-revision {revision!r} is not a git revision name")
    if target.exists() and not target.is_dir():
        raise LibraryError(f"{target} exists and is not a folder")
    files = init_files(target.resolve().name, maintainer, revision)
    clash = sorted(rel for rel in files if (target / rel).exists() or (target / rel).is_symlink())
    if clash:
        raise LibraryError(f"{target} already holds {', '.join(clash)}; init never overwrites a file")
    probe = target
    while not probe.exists():
        probe = probe.parent
    in_git = subprocess.run(["git", "rev-parse", "--git-dir"], cwd=probe, capture_output=True,
                            check=False).returncode == 0
    for rel, text in files.items():
        path = target / rel
        path.parent.mkdir(parents=True, exist_ok=True)
        with open(path, "x", encoding="utf-8") as handle:
            handle.write(text)
    if not in_git:
        subprocess.run(["git", "init", "-q", "-b", "main", str(target)], check=True, capture_output=True)
    return sorted(files)
