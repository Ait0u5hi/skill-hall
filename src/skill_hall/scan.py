"""Reading skill folders from disk: the folder walk, SKILL.md front matter, and the variant hash.

Nothing here writes to disk or reaches the network. git runs only from the top folder of a repository that holds a
configured source (the user's own repositories), never inside a skill folder found elsewhere, because a repository's
own settings can make git run programs (core.fsmonitor, for one). Every call drops the GIT_* variables, so a caller's
git context cannot redirect it, and runs with optional locks and the fsmonitor hook off, so it never writes the index.
"""

from __future__ import annotations

import errno
import fnmatch
import hashlib
import math
import os
import re
import stat
import subprocess
from collections import deque
from dataclasses import dataclass, field
from pathlib import Path
from typing import Protocol

import yaml

SKIP_DIRS = frozenset({".git", "node_modules", ".venv"})
DEFAULT_IGNORE = ("__pycache__/", "*.pyc", ".DS_Store", ".git/", "node_modules/", ".venv/")
LARGE_FILE_BYTES = 50 * 1024 * 1024
MAX_DEPTH = 12
FRONT_MATTER_MAX_BYTES = 64 * 1024
GIT_SAFETY = ("--no-optional-locks", "-c", "core.fsmonitor=false")
# Half of a UTF-16 pair. A YAML escape such as \ud800 builds one; no UTF-8 file can hold it.
HALF_CHARACTER = re.compile("[\ud800-\udfff]")


@dataclass(frozen=True)
class Found:
    path: Path  # the folder as reached from the walked root (possibly through links)
    real: Path  # its real path
    depth: int  # 1 = a direct child of the root


@dataclass(frozen=True)
class Problem:
    path: Path
    reason: str


@dataclass
class Walk:
    exists: bool
    found: list[Found] = field(default_factory=list)
    problems: list[Problem] = field(default_factory=list)


def walk_for_skills(root: Path) -> Walk:
    """Every folder holding a SKILL.md below root, following links, skipping .git, node_modules and .venv.

    A link that leads back to a folder above it, or a chain of links that never ends, is reported as a problem and not
    followed. The walk is breadth first, one depth at a time, and looks inside each real folder once per depth a path
    reaches it at. Where a plain path and a link reach a folder at the same depth, the plain path is walked, so the
    folder is recorded (and its tier read) at its own path; a link that reaches a folder at another depth is walked as
    well, so a skill is recorded at every depth a path reaches it. Links that fan out therefore cost at most one
    listing per real folder and depth. Walks stop MAX_DEPTH levels below root. Each problem is reported once.

    Inside a skill's folder, a link to a folder outside it is followed only when it leads to another skill. Any other
    place behind such a link (a shared folder, the folder above, /) is not part of the skill: walking it would
    catalogue, and an export would name, folders the user never pointed at, and could take very long.
    """
    try:
        st = os.stat(root)
    except FileNotFoundError:
        return Walk(exists=False)
    except OSError as exc:
        return Walk(exists=True, problems=[Problem(root, _reason(exc))])
    if not stat.S_ISDIR(st.st_mode):
        return Walk(exists=True, problems=[Problem(root, "not a folder")])
    walk = Walk(exists=True)
    reported: set[str] = set()

    def problem(path: Path, where: str, reason: str) -> None:
        if where not in reported:
            reported.add(where)
            walk.problems.append(Problem(path, reason))

    # Each entry: the path, the real folders on the way to it, whether it is a link, and the real path of the
    # skill's folder it lies in (None outside every skill).
    level: list[tuple[Path, tuple[str, ...], bool, str | None]] = [(root, (os.path.realpath(root),), False, None)]
    walked: set[tuple[str, int]] = set()
    depth = 0
    while level:
        upcoming: list[tuple[Path, tuple[str, ...], bool, str | None]] = []
        for folder, chain, _, skill in sorted(level, key=lambda entry: entry[2]):  # plain paths first; the sort is stable
            if (chain[-1], depth) in walked:
                continue
            walked.add((chain[-1], depth))
            try:
                names = sorted(os.listdir(folder))
            except OSError as exc:
                problem(folder, chain[-1], _reason(exc))
                continue
            for name in names:
                if name in SKIP_DIRS:
                    continue
                child = folder / name
                where = os.path.join(chain[-1], name)  # the entry's own location, the same through every alias
                try:
                    child_st = os.stat(child)
                except OSError as exc:
                    if os.path.islink(child):
                        problem(child, where, _reason(exc))
                    continue
                if not stat.S_ISDIR(child_st.st_mode):
                    continue
                real = os.path.realpath(child)
                if real in chain:
                    problem(child, where, "link loop: it leads back to a folder above it")
                    continue
                is_skill = os.path.isfile(child / "SKILL.md")
                leaves = skill is not None and not real.startswith(skill + "/")
                if leaves and not is_skill:
                    continue
                if is_skill:
                    walk.found.append(Found(child, Path(real), depth + 1))
                if depth + 1 < MAX_DEPTH:
                    inside = real if is_skill and (skill is None or leaves) else skill
                    upcoming.append((child, chain + (real,), os.path.islink(child), inside))
        level = upcoming
        depth += 1
    walk.found.sort(key=lambda f: str(f.path))
    return walk


def _reason(exc: OSError) -> str:
    if exc.errno == errno.ELOOP:
        return "link loop: the links never reach a folder"
    if exc.errno == errno.ENOENT:
        return "link target is missing"
    if exc.errno in (errno.EACCES, errno.EPERM):
        return "permission denied"
    return exc.strerror or exc.__class__.__name__


@dataclass
class SkillDoc:
    name: str | None = None  # from the front matter, when it holds a non-empty string
    description: str = ""
    frontmatter: dict = field(default_factory=dict)
    skill_md_bytes: int = 0
    body_bytes: int = 0
    listing_bytes: int = 0
    error: str | None = None  # a PARSE reason
    unreadable: str | None = None  # an UNREADABLE reason (SKILL.md itself)


def read_skill_md(path: Path, folder_name: str) -> SkillDoc:
    """Name, description and sizes from a SKILL.md. Bad content becomes doc.error, never an exception."""
    doc = SkillDoc()
    try:
        size = os.stat(path).st_size
    except OSError as exc:
        doc.unreadable = _reason(exc)
        return doc
    doc.skill_md_bytes = size
    if size > LARGE_FILE_BYTES:
        doc.unreadable = "SKILL.md is over 50 MB; not read"
        return doc
    try:
        raw = path.read_bytes()
    except OSError as exc:
        doc.unreadable = _reason(exc)
        return doc
    if raw.startswith(b"\xef\xbb\xbf"):
        raw = raw[3:]
    doc.body_bytes = len(raw)
    doc.listing_bytes = len(folder_name.encode("utf-8", "surrogateescape"))
    try:
        text = raw.decode("utf-8")
    except UnicodeDecodeError as exc:
        doc.error = f"not valid UTF-8 (byte {exc.start})"
        return doc
    lines = text.split("\n")
    if not lines or lines[0].strip() != "---":
        doc.error = "no front matter: a SKILL.md starts with a --- block"
        return doc
    end = next((i for i in range(1, len(lines)) if lines[i].strip() == "---"), None)
    if end is None:
        doc.error = "front matter is not closed with a --- line"
        return doc
    front = "\n".join(lines[1:end])
    doc.body_bytes = len(body_of(text).encode("utf-8"))
    if len(front.encode("utf-8")) > FRONT_MATTER_MAX_BYTES:
        doc.error = "front matter is over 64 KB"
        return doc
    try:
        data = yaml.safe_load(front)
    except yaml.YAMLError as exc:
        mark = getattr(exc, "problem_mark", None)
        problem = getattr(exc, "problem", None) or "not valid YAML"
        where = f" at line {mark.line + 2}, column {mark.column + 1}" if mark is not None else ""
        doc.error = f"front matter is not valid YAML: {problem}{where}"
        return doc
    except Exception as exc:  # YAML that Python cannot build: an impossible date, a huge integer, nesting too deep
        doc.error = f"front matter could not be read: {exc.__class__.__name__}: {str(exc)[:160]}"
        return doc
    if data is None:
        data = {}
    if not isinstance(data, dict):
        doc.error = "front matter is not a mapping"
        return doc
    name = data.get("name")
    description = data.get("description")
    for key, value in (("name", name), ("description", description)):
        if value is not None and not isinstance(value, str) and doc.error is None:
            doc.error = f"front matter {key} is not text ({type(value).__name__})"
    halves: list[bool] = []
    if isinstance(name, str) and name.strip():
        doc.name = _whole_characters(name.strip(), halves)
    doc.description = _whole_characters(description.strip(), halves) if isinstance(description, str) else ""
    doc.frontmatter = _jsonable(data, [400], halves)
    if halves and doc.error is None:
        doc.error = "front matter holds half of a character (an escape such as \\ud800), shown as U+FFFD"
    doc.listing_bytes = (len((doc.name or folder_name).encode("utf-8", "surrogateescape"))
                         + len(doc.description.encode("utf-8")))
    return doc


def body_of(text: str) -> str:
    """A SKILL.md's text after its front matter; the whole text when it has no closed one."""
    lines = text.split("\n")
    end = next((i for i in range(1, len(lines)) if lines[i].strip() == "---"), None) if lines[0].strip() == "---" else None
    return text if end is None else "\n".join(lines[end + 1:])


def _whole_characters(text: str, halves: list[bool]) -> str:
    """text with each half of a UTF-16 pair replaced by U+FFFD; records in halves that one was found."""
    cleaned = HALF_CHARACTER.sub("\ufffd", text)
    if cleaned != text:
        halves.append(True)
    return cleaned


def _jsonable(value, budget: list[int], halves: list[bool]):
    """A JSON-safe copy with a node budget: YAML aliases can make a small file expand without bound."""
    budget[0] -= 1
    if budget[0] < 0:
        return "(not shown: too large)"
    if isinstance(value, float) and not math.isfinite(value):
        return "nan" if math.isnan(value) else ("inf" if value > 0 else "-inf")  # JSON has no such numbers
    if isinstance(value, str):
        return _whole_characters(value, halves)
    if value is None or isinstance(value, (bool, int, float)):
        return value
    if isinstance(value, dict):
        return {_whole_characters(str(k), halves): _jsonable(v, budget, halves) for k, v in value.items()}
    if isinstance(value, (list, tuple, set)):
        return [_jsonable(v, budget, halves) for v in value]
    return _whole_characters(str(value), halves)


def _git_env() -> dict[str, str]:
    return {k: v for k, v in os.environ.items() if not k.startswith("GIT_")}


def git(folder: Path, *args: str) -> bytes | None:
    """stdout of a read-only git command run in folder, or None when git fails or is missing."""
    try:
        done = subprocess.run(["git", *GIT_SAFETY, "-C", str(folder), *args], capture_output=True, env=_git_env(),
                              timeout=60, stdin=subprocess.DEVNULL)
    except (OSError, subprocess.SubprocessError):
        return None
    return done.stdout if done.returncode == 0 else None


def git_info(folder: Path) -> dict | None:
    """The repository holding folder: its root, HEAD and whether it has uncommitted changes; None outside git."""
    top = git(folder, "rev-parse", "--show-toplevel")
    if top is None:
        return None
    root = Path(os.path.realpath(top.decode("utf-8", "surrogateescape").strip()))
    head = git(root, "rev-parse", "--verify", "--quiet", "HEAD")
    status = git(root, "status", "--porcelain", "--untracked-files=normal")
    return {
        "root": root,
        "head": head.decode().strip() if head else None,
        "dirty": None if status is None else bool(status.strip()),
    }


@dataclass
class Variant:
    digest: str
    basis: str  # "git" (the files git keeps, listed from the source's repository) or "ignore-list"
    files: int
    bytes: int
    large_files: list[Path]


class Shown(Protocol):
    """What an export shows of a skill's files; its variant hash and sizes are made from that."""

    def name(self, rel: str) -> str:
        """A file's relative path."""

    def link(self, path: Path) -> str | None:
        """None for a file to read; otherwise what is hashed as a link's target, or "" to leave the entry out."""

    def content(self, path: Path) -> tuple[bytes, int]:
        """The SHA-256 and the size of a file's content."""


def variant_of(folder: Path, extra_ignore: list[str], git_root: Path | None = None,
               shown: Shown | None = None) -> Variant:
    """One hash over the folder's sorted relative paths and contents.

    When git_root (the top folder of a repository holding a configured source) contains the folder, the file set is
    what git keeps there (tracked plus untracked-not-ignored), listed from git_root; otherwise it is every file. The
    default ignore list and the configuration's patterns apply in both cases. A link to a file is hashed as that
    file's content; a link to a folder, or one that leads nowhere, by its target text. A file over 50 MB is hashed by
    path and size only and reported.

    With shown, which an export passes, names, links and contents are taken as it gives them. Nothing behind a link it
    gives a text for is read, counted or reported.
    """
    rels, basis = file_set(folder, extra_ignore, git_root)
    h = hashlib.sha256()
    total = 0
    count = 0
    large: list[Path] = []
    for rel in rels:
        path = folder / rel
        try:
            st = os.lstat(path)
        except OSError:
            continue
        key = (rel if shown is None else shown.name(rel)).encode("utf-8", "surrogateescape") + b"\0"
        target_text = shown.link(path) if shown is not None else None
        if target_text is not None:
            if target_text:
                h.update(key + b"link:" + target_text.encode("utf-8", "surrogateescape") + b"\0")
            continue
        if stat.S_ISLNK(st.st_mode):
            try:
                target = os.stat(path)
            except OSError:
                target = None
            if target is None or not stat.S_ISREG(target.st_mode):
                try:
                    h.update(key + b"link:" + os.fsencode(os.readlink(path)) + b"\0")
                except OSError:
                    pass
                continue
            st = target
        if stat.S_ISREG(st.st_mode):
            count += 1
            if st.st_size > LARGE_FILE_BYTES:
                total += st.st_size
                large.append(path)
                h.update(key + f"size:{st.st_size}:not-hashed".encode() + b"\0")
                continue
            try:
                digest, size = (_file_digest(path), st.st_size) if shown is None else shown.content(path)
                h.update(key + digest + b"\0")
            except OSError:
                size = st.st_size
                h.update(key + b"unreadable\0")
            total += size
    return Variant("sha256:" + h.hexdigest(), basis, count, total, large)


def file_set(folder: Path, extra_ignore: list[str], git_root: Path | None = None) -> tuple[list[str], str]:
    """The relative paths a variant hash covers, sorted, and their basis ("git" or "ignore-list")."""
    rels = _git_files(git_root, folder) if git_root is not None else None
    basis = "git"
    if rels is None:
        rels = _walk_files(folder, DEFAULT_IGNORE)
        basis = "ignore-list"
    kept = {r for r in rels if not _ignored(r, DEFAULT_IGNORE) and not _ignored(r, extra_ignore)}
    return sorted(kept), basis


def _file_digest(path: Path) -> bytes:
    h = hashlib.sha256()
    with open(path, "rb") as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b""):
            h.update(chunk)
    return h.digest()


def _git_files(root: Path, folder: Path) -> list[str] | None:
    """Paths git keeps under folder, relative to it, listed by running git in root (never in folder itself).

    None when folder is outside root, when folder is a repository of its own inside root, or when git keeps no
    SKILL.md there (git ignores it): the caller then walks the folder. A repository nested deeper inside the folder is
    walked, since git lists it as one entry.
    """
    try:
        rel = folder.relative_to(root)
    except ValueError:
        return None
    prefix = "" if str(rel) == "." else rel.as_posix() + "/"
    out = git(root, "ls-files", "-co", "--exclude-standard", "-z", "--", prefix or ".")
    if out is None:
        return None
    rels: list[str] = []
    for entry in out.decode("utf-8", "surrogateescape").split("\0"):
        if not entry or not entry.startswith(prefix):
            continue
        inner = entry[len(prefix):]
        if inner in ("", "/"):
            return None  # the folder is a repository of its own
        if entry.endswith("/") or (os.path.isdir(folder / inner) and not os.path.islink(folder / inner)):
            base = inner.rstrip("/")
            rels.extend(f"{base}/{sub}" for sub in _walk_files(folder / base, DEFAULT_IGNORE))
            continue
        rels.append(inner)
    if "SKILL.md" not in rels:
        return None
    return rels


def _walk_files(folder: Path, patterns) -> list[str]:
    rels = []
    for base, dirs, files in os.walk(folder):
        rel_base = os.path.relpath(base, folder)
        dirs[:] = sorted(d for d in dirs if not _ignored(os.path.normpath(os.path.join(rel_base, d)) + "/", patterns))
        for name in files:
            rel = os.path.normpath(os.path.join(rel_base, name))
            if not _ignored(rel, patterns):
                rels.append(rel)
        for d in list(dirs):
            if os.path.islink(os.path.join(base, d)):
                rels.append(os.path.normpath(os.path.join(rel_base, d)))  # hashed as a link, not followed
                dirs.remove(d)
    return rels


def _ignored(rel: str, patterns) -> bool:
    """A pattern ending in / matches a folder of that name at any depth; any other matches a file name or path."""
    parts = rel.rstrip("/").split("/")
    is_dir = rel.endswith("/")
    for pattern in patterns:
        if pattern.endswith("/"):
            name = pattern[:-1]
            folders = parts if is_dir else parts[:-1]
            if any(fnmatch.fnmatchcase(p, name) for p in folders):
                return True
        elif fnmatch.fnmatchcase(parts[-1], pattern) or fnmatch.fnmatchcase(rel.rstrip("/"), pattern):
            if not is_dir:
                return True
    return False
