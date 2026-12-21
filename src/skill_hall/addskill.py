"""Add one skill to a skills folder (a source) from a GitHub link, a SKILL.md or a .zip of a skill folder.

`skill-hall skill check|add FROM` and the page's Add a skill dialog (POST /api/skills/check and /api/skills/add,
cli/ui.py) both come here. It happens in two steps, as for a source (sources.py):

- check reads what was given into a staged copy under $XDG_STATE_HOME/skill-hall/add-staging/<id>/<name>/ and says
  what it holds: the skill's name and description, its files, where it came from, what the Agent Skills reference
  validator says about it, and the folders it can be added to. Nothing in a source changes.
- add copies that staged copy, exactly as it was checked, into the chosen folder as <folder>/<name>/, moved into place
  whole, and never over a folder that is there. A link is not fetched again, so what is added is what was shown.

What it takes, and what it refuses:

- A link to a public GitHub repository, a folder in one or a SKILL.md in one (github.com/OWNER/REPO, .../tree/REF/PATH
  or .../blob/REF/PATH/SKILL.md). It is read at one commit, which is recorded; GITHUB_TOKEN or GH_TOKEN, when set, is
  sent to GitHub's own hosts only, so a private repository can be read too. No other host is asked for anything.
- A SKILL.md: the skill is that one file.
- A .zip holding one skill folder (a SKILL.md at its top, or in one folder at its top), with any subfolders. An entry
  whose path is absolute, climbs out with .., is a link or a device, or would be over the limits below is refused, and
  so is the whole archive; __MACOSX/, .git/ and other hidden files and folders are left out and counted.
- One skill only: a repository folder or archive with several skills is refused with their names, so the link to one
  of them can be given instead.
- The front matter must name the skill with lowercase letters, digits and hyphens (the Agent Skills rule); the folder
  it is written to takes that name.

Files are written as plain files (mode 0644, folders 0755): no link, no executable bit, whatever the archive said.
Each add is recorded as one line in $XDG_STATE_HOME/skill-hall/added.jsonl: when, the name, the folder (from ~) and
where it came from.
"""

from __future__ import annotations

import base64
import binascii
import io
import json
import os
import posixpath
import re
import secrets
import shutil
import stat
import time
import urllib.error
import urllib.parse
import urllib.request
import zipfile
from dataclasses import dataclass, field
from datetime import datetime, timezone
from pathlib import Path
from typing import Callable

from .library import front_matter, reference_problems, split_reference
from .paths import HomeScrubber, expand_user_path
from .scan import read_skill_md
from .sources import flat_or_tiers

MAX_UPLOAD = 8_000_000  # bytes in an uploaded file
MAX_FILES = 300  # files in one skill
MAX_FILE = 10_000_000  # bytes in one file
MAX_TOTAL = 32_000_000  # bytes in all the files of one skill
MAX_RATIO = 200  # how many times larger than its compressed size an archive entry may be
MAX_DEPTH = 12  # folders deep
URL_LIMIT = 2048
STAGE_HOURS = 6  # a staged copy is removed after this long
STAGE_KEPT = 20  # staged copies kept at most
NAME = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
NAME_LIMIT = 64
STAGE_ID = re.compile(r"^[0-9a-f]{24}$")
LEFT_OUT = ("__MACOSX",)  # folders an archive tool adds; hidden names (a leading dot) are left out too
GITHUB_HOSTS = ("github.com", "www.github.com")
API = "https://api.github.com"
RAW = "https://raw.githubusercontent.com"
FETCH_HOSTS = ("api.github.com", "raw.githubusercontent.com")
TIMEOUT = 20


class SkillRefused(Exception):
    """Why this cannot be added, in words a person can act on."""


@dataclass
class Bundle:
    """The files of one skill as given, by path inside the skill folder, and where they came from."""
    files: dict[str, bytes]
    origin: dict
    left_out: int = 0
    notes: list[str] = field(default_factory=list)


# ------------------------------------------------------------------------------------------------------ paths

def _clean(raw: str) -> str | None:
    """A path inside the skill as a plain relative POSIX path; None when it is to be left out (hidden, or an archive
    tool's own); SkillRefused when it is absolute or climbs out."""
    if "\x00" in raw or "\\" in raw:
        raise SkillRefused(f"{raw[:80]!r} is not a path a file in a skill can have.")
    if raw.startswith("/") or re.match(r"^[A-Za-z]:", raw):
        raise SkillRefused(f"{raw[:80]} is an absolute path: an archive of a skill holds paths inside it only.")
    parts = [p for p in raw.split("/") if p not in ("", ".")]
    if any(p == ".." for p in parts):
        raise SkillRefused(f"{raw[:80]} climbs out of the folder with ..: the archive is refused.")
    if not parts:
        return None
    if len(parts) > MAX_DEPTH:
        raise SkillRefused(f"{raw[:80]} is more than {MAX_DEPTH} folders deep.")
    if any(p.startswith(".") or p in LEFT_OUT for p in parts):
        return None
    if any(len(p.encode("utf-8", "surrogateescape")) > 255 for p in parts):
        raise SkillRefused(f"{raw[:80]}: a name in it is longer than a file name can be.")
    return "/".join(parts)


def _add_file(files: dict[str, bytes], rel: str, data: bytes) -> None:
    if len(files) >= MAX_FILES:
        raise SkillRefused(f"It holds more than {MAX_FILES} files; a skill that large is not added from here.")
    if len(data) > MAX_FILE:
        raise SkillRefused(f"{rel} is over {MAX_FILE // 1_000_000} MB.")
    if sum(map(len, files.values())) + len(data) > MAX_TOTAL:
        raise SkillRefused(f"Its files come to more than {MAX_TOTAL // 1_000_000} MB.")
    for other in files:  # a file and a folder of the same name cannot both be written
        if other.startswith(rel + "/") or rel.startswith(other + "/"):
            raise SkillRefused(f"{rel} is both a file and a folder in it.")
    files[rel] = data


# -------------------------------------------------------------------------------------------------- the three ways in

def from_markdown(data: bytes, filename: str = "SKILL.md") -> Bundle:
    """One uploaded SKILL.md: the skill is that file."""
    if len(data) > MAX_UPLOAD:
        raise SkillRefused(f"{filename} is over {MAX_UPLOAD // 1_000_000} MB.")
    files: dict[str, bytes] = {}
    _add_file(files, "SKILL.md", data)
    return Bundle(files, {"kind": "file", "file": _plain(filename)})


def from_zip(data: bytes, filename: str = "skill.zip") -> Bundle:
    """An uploaded .zip of one skill folder."""
    if len(data) > MAX_UPLOAD:
        raise SkillRefused(f"{filename} is over {MAX_UPLOAD // 1_000_000} MB.")
    try:
        archive = zipfile.ZipFile(io.BytesIO(data))
        entries = archive.infolist()
    except (zipfile.BadZipFile, OSError, ValueError, NotImplementedError):
        raise SkillRefused(f"{_plain(filename)} is not a .zip that can be read.") from None
    files: dict[str, bytes] = {}
    left_out = 0
    for info in entries:
        rel = _clean(info.filename)
        mode = info.external_attr >> 16
        kind = stat.S_IFMT(mode)
        if kind == stat.S_IFLNK:
            raise SkillRefused(f"{info.filename[:80]} is a link: an archive of a skill holds plain files only.")
        if kind not in (0, stat.S_IFREG, stat.S_IFDIR):
            raise SkillRefused(f"{info.filename[:80]} is not a plain file or folder.")
        if info.is_dir() or kind == stat.S_IFDIR:
            continue
        if rel is None:
            left_out += 1
            continue
        if info.flag_bits & 0x1:
            raise SkillRefused(f"{rel} is encrypted; upload an archive without a password.")
        if info.file_size > MAX_FILE:
            raise SkillRefused(f"{rel} is over {MAX_FILE // 1_000_000} MB.")
        if info.file_size > MAX_RATIO * max(info.compress_size, 1) and info.file_size > 1_000_000:
            raise SkillRefused(f"{rel} unpacks to {MAX_RATIO} times its packed size or more: the archive is refused.")
        try:
            with archive.open(info) as fh:
                body = fh.read(MAX_FILE + 1)
        except (zipfile.BadZipFile, OSError, ValueError, NotImplementedError, RuntimeError):
            raise SkillRefused(f"{rel} could not be unpacked.") from None
        if len(body) != info.file_size:
            raise SkillRefused(f"{rel} is not the size the archive says.")
        if rel in files:
            raise SkillRefused(f"{rel} is in the archive twice.")
        _add_file(files, rel, body)
    if not files:
        raise SkillRefused(f"{_plain(filename)} holds no files.")
    return Bundle(files, {"kind": "file", "file": _plain(filename)}, left_out)


def _plain(filename: str) -> str:
    return re.sub(r"[^\w .()+-]", "_", posixpath.basename(filename.replace("\\", "/")))[:120] or "upload"


# GitHub ----------------------------------------------------------------------------------------------------------

Fetch = Callable[[str], tuple[int, bytes]]


class _SameHosts(urllib.request.HTTPRedirectHandler):
    """Follow a redirect only to GitHub's own hosts, over HTTPS."""

    def redirect_request(self, req, fp, code, msg, headers, newurl):  # noqa: D401 - urllib's signature
        parts = urllib.parse.urlsplit(newurl)
        if parts.scheme != "https" or parts.hostname not in FETCH_HOSTS:
            raise urllib.error.HTTPError(newurl, 502, "a redirect away from GitHub", headers, fp)
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def github_fetch(env: dict | None = None) -> Fetch:
    """GET a URL on GitHub's API or raw host: (status, body). The token, when set, goes to those hosts only."""
    env = os.environ if env is None else env
    token = env.get("GITHUB_TOKEN") or env.get("GH_TOKEN")
    opener = urllib.request.build_opener(_SameHosts)

    def fetch(url: str) -> tuple[int, bytes]:
        parts = urllib.parse.urlsplit(url)
        if parts.scheme != "https" or parts.hostname not in FETCH_HOSTS:
            raise SkillRefused("Only GitHub is asked for anything.")
        req = urllib.request.Request(url, headers={"User-Agent": "skill-hall", "Accept": "application/vnd.github+json"})
        if token:
            req.add_header("Authorization", f"Bearer {token}")
        try:
            with opener.open(req, timeout=TIMEOUT) as resp:
                return resp.status, resp.read(MAX_FILE + 1)
        except urllib.error.HTTPError as err:
            return err.code, b""
        except (urllib.error.URLError, OSError, TimeoutError) as err:
            raise SkillRefused(f"GitHub could not be reached ({getattr(err, 'reason', err)}).") from None

    return fetch


def parse_github(url: str) -> tuple[str, str, str | None, list[str]]:
    """(owner, repo, kind, rest) from a github.com link: kind is None for the repository itself, else tree or blob,
    with rest the path after it (the ref and the path, not yet told apart)."""
    if not isinstance(url, str) or not url.strip() or len(url) > URL_LIMIT:
        raise SkillRefused("Paste a link to a skill on GitHub.")
    parts = urllib.parse.urlsplit(url.strip())
    if parts.scheme not in ("https", "http") or (parts.hostname or "") not in GITHUB_HOSTS:
        raise SkillRefused("Paste a github.com link: to a repository, a folder in one, or a SKILL.md in one.")
    segs = [urllib.parse.unquote(s) for s in parts.path.split("/") if s]
    if len(segs) < 2:
        raise SkillRefused("That link names no repository: it reads github.com/OWNER/REPO.")
    owner, repo = segs[0], segs[1].removesuffix(".git")
    if not re.match(r"^[A-Za-z0-9-]{1,39}$", owner) or not re.match(r"^[A-Za-z0-9._-]{1,100}$", repo):
        raise SkillRefused("That link names no repository: it reads github.com/OWNER/REPO.")
    rest = segs[2:]
    if not rest:
        return owner, repo, None, []
    if rest[0] not in ("tree", "blob") or len(rest) < 2:
        raise SkillRefused("Link to the repository, a folder in it (/tree/...) or a SKILL.md in it (/blob/...).")
    if any(s in ("", ".", "..") or "\x00" in s for s in rest[1:]):
        raise SkillRefused("That link's path is not one a repository can have.")
    return owner, repo, rest[0], rest[1:]


def _json(fetch: Fetch, url: str, what: str):
    status, body = fetch(url)
    if status == 200:
        try:
            return json.loads(body.decode("utf-8"))
        except (UnicodeDecodeError, ValueError):
            raise SkillRefused(f"GitHub's answer for {what} could not be read.") from None
    if status in (403, 429):
        raise SkillRefused("GitHub's limit on requests without a token is used up for now: try again within the hour, "
                           "or set GITHUB_TOKEN where skill-hall runs.")
    if status in (401, 404):
        raise SkillRefused(f"GitHub has no {what} there, or it is private (set GITHUB_TOKEN to read a private one).")
    raise SkillRefused(f"GitHub answered {status} for {what}.")


def from_github(url: str, fetch: Fetch | None = None) -> Bundle:
    """The skill a github.com link points at, read at one commit."""
    fetch = fetch or github_fetch()
    owner, repo, kind, rest = parse_github(url)
    base = f"{API}/repos/{urllib.parse.quote(owner)}/{urllib.parse.quote(repo)}"
    sha = ref = None
    sub: list[str] = []
    if kind is None:
        ref = str(_json(fetch, base, "repository").get("default_branch") or "")
        if not ref:
            raise SkillRefused("GitHub did not say the repository's default branch.")
        sha = _commit(fetch, base, ref)
    else:
        # A branch can hold a slash (feature/x), so try the shortest ref first and stop at the first one GitHub knows.
        for cut in range(1, min(len(rest), 6) + 1):
            maybe = "/".join(rest[:cut])
            status, body = fetch(f"{base}/commits/{urllib.parse.quote(maybe, safe='')}")
            if status == 200:
                sha = _sha(body)
                ref, sub = maybe, rest[cut:]
                break
            if status in (403, 429):
                _json(fetch, f"{base}/commits/{urllib.parse.quote(maybe, safe='')}", "commit")
            if status == 404 and cut == 1:
                _json(fetch, base, "repository")  # a missing repository says so, not "no branch"
        if sha is None:
            raise SkillRefused("GitHub knows no branch, tag or commit in that link.")
    if kind == "blob":
        if not sub or sub[-1] != "SKILL.md":
            raise SkillRefused("That link is to a file that is not a SKILL.md: link to the skill's folder instead.")
        sub = sub[:-1]
    tree_sha = _json(fetch, f"{base}/git/commits/{sha}", "commit").get("tree", {}).get("sha")
    for name in sub:  # walk down to the folder, one level at a time
        listing = _json(fetch, f"{base}/git/trees/{tree_sha}", "folder").get("tree", [])
        found = next((e for e in listing if e.get("path") == name), None)
        if found is None or found.get("type") != "tree":
            raise SkillRefused(f"There is no folder {'/'.join(sub)} at {ref}.")
        tree_sha = found.get("sha")
    tree = _json(fetch, f"{base}/git/trees/{tree_sha}?recursive=1", "folder")
    if tree.get("truncated"):
        raise SkillRefused("That folder is too large for GitHub to list whole: link to the skill's own folder.")
    entries = tree.get("tree", [])
    blobs: list[tuple[str, int]] = []
    left_out = 0
    notes = []
    for e in entries:
        path, mode, typ = str(e.get("path", "")), str(e.get("mode", "")), e.get("type")
        if typ == "tree":
            continue
        rel = _clean(path)
        if rel is None:
            left_out += 1
            continue
        if mode == "120000":
            raise SkillRefused(f"{rel} is a link in the repository: a skill is added with plain files only.")
        if typ == "commit":
            notes.append(f"{rel} is a submodule and is left out")
            continue
        blobs.append((rel, int(e.get("size") or 0)))
    roots = _skill_roots([b for b, _ in blobs])
    root = _one_root(roots, where="That folder")
    blobs = [(b, n) for b, n in blobs if root == "" or b.startswith(root + "/")]
    if len(blobs) > MAX_FILES:
        raise SkillRefused(f"The skill holds more than {MAX_FILES} files; a skill that large is not added from here.")
    if sum(n for _, n in blobs) > MAX_TOTAL:
        raise SkillRefused(f"Its files come to more than {MAX_TOTAL // 1_000_000} MB.")
    prefix = "/".join(sub)
    files: dict[str, bytes] = {}
    for rel, _ in blobs:
        full = "/".join(x for x in (prefix, rel) if x)
        status, body = fetch(f"{RAW}/{urllib.parse.quote(owner)}/{urllib.parse.quote(repo)}/{sha}/"
                             f"{urllib.parse.quote(full)}")
        if status != 200:
            raise SkillRefused(f"GitHub answered {status} for {full}.")
        _add_file(files, rel[len(root) + 1:] if root else rel, body)
    folder = "/".join(x for x in (prefix, root) if x)
    link = f"https://github.com/{owner}/{repo}/tree/{sha}" + (f"/{folder}" if folder else "")
    origin = {"kind": "github", "repo": f"{owner}/{repo}", "ref": ref, "commit": sha, "path": folder, "url": link}
    return Bundle(files, origin, left_out, notes)


def _sha(body: bytes) -> str:
    try:
        sha = json.loads(body.decode("utf-8")).get("sha", "")
    except (UnicodeDecodeError, ValueError, AttributeError):
        sha = ""
    if not re.match(r"^[0-9a-f]{40}(?:[0-9a-f]{24})?$", str(sha)):
        raise SkillRefused("GitHub's answer named no commit.")
    return sha


def _commit(fetch: Fetch, base: str, ref: str) -> str:
    status, body = fetch(f"{base}/commits/{urllib.parse.quote(ref, safe='')}")
    if status != 200:
        _json(fetch, f"{base}/commits/{urllib.parse.quote(ref, safe='')}", "commit")
    return _sha(body)


# --------------------------------------------------------------------------------------------- one skill in the files

def _skill_roots(paths: list[str]) -> list[str]:
    """The folders holding a SKILL.md that no other such folder holds ("" for the top)."""
    roots = sorted({posixpath.dirname(p) for p in paths if posixpath.basename(p) == "SKILL.md"}, key=len)
    top: list[str] = []
    for r in roots:
        if not any(t == "" or r.startswith(t + "/") for t in top):
            top.append(r)
    return top


def _one_root(roots: list[str], where: str) -> str:
    if not roots:
        raise SkillRefused(f"{where} holds no SKILL.md, so there is no skill in it.")
    if len(roots) > 1:
        names = ", ".join(posixpath.basename(r) for r in roots[:6]) + (", ..." if len(roots) > 6 else "")
        raise SkillRefused(f"{where} holds {len(roots)} skills ({names}). Add one at a time: give the link to one "
                           "skill's folder, or an archive of one folder.")
    return roots[0]


def one_skill(bundle: Bundle) -> Bundle:
    """The bundle cut down to its one skill folder, paths made relative to it."""
    root = _one_root(_skill_roots(list(bundle.files)), where="It")
    if root == "":
        return bundle
    files = {p[len(root) + 1:]: b for p, b in bundle.files.items() if p.startswith(root + "/")}
    left = len(bundle.files) - len(files)
    notes = bundle.notes + ([f"{left} file(s) outside the skill's folder {root} are left out"] if left else [])
    return Bundle(files, bundle.origin, bundle.left_out, notes)


# --------------------------------------------------------------------------------------------- where it can go

STARTER = "skills"  # ~/skills: the first skills folder, offered while the configuration lists no source at all


def starter_folder(cfg, home: Path) -> Path | None:
    """~/skills when no source is configured yet and nothing but a folder sits there: Add makes it if needed and adds
    it as the first source, so a new install can take its first skill from the page with no folder made by hand."""
    if getattr(cfg, "sources", None) or getattr(cfg, "path", None) is None:
        return None
    folder = home / STARTER
    if folder.is_symlink() or (folder.exists() and not folder.is_dir()):
        return None
    return folder


def destinations(cfg, home: Path) -> list[tuple[Path, str]]:
    """The folders a skill can be added to: each source's folder (flat) or each of its tier folders (tiers); with no
    source at all, the starter folder ~/skills."""
    scrub = HomeScrubber(home)
    out: list[tuple[Path, str]] = []
    starter = starter_folder(cfg, home)
    if starter is not None:
        return [(starter, scrub.path(starter))]
    for src in getattr(cfg, "sources", []):
        folder = Path(src.path)
        if not folder.is_dir():
            continue
        if src.layout == "tiers":
            for tier in flat_or_tiers(folder):
                if not (tier / "SKILL.md").is_file():
                    out.append((tier, scrub.path(tier)))
        else:
            out.append((folder, scrub.path(folder)))
    return out


# ------------------------------------------------------------------------------------------------- check and add

def staging_dir(state: Path) -> Path:
    return state / "add-staging"


def _prune(stage_root: Path, now: float) -> None:
    """Remove staged copies older than STAGE_HOURS, and all but the newest STAGE_KEPT - 1, so checks that are never
    added cannot fill the disk."""
    try:
        boxes = sorted(((p.stat().st_mtime, p) for p in stage_root.iterdir()), reverse=True)
    except OSError:
        return
    for i, (mtime, p) in enumerate(boxes):
        if i >= STAGE_KEPT - 1 or now - mtime > STAGE_HOURS * 3600:
            shutil.rmtree(p, ignore_errors=True)


def _write_tree(folder: Path, files: dict[str, bytes]) -> None:
    folder.mkdir(mode=0o755)
    for rel, data in sorted(files.items()):
        target = folder.joinpath(*rel.split("/"))
        target.parent.mkdir(mode=0o755, parents=True, exist_ok=True)
        fd = os.open(target, os.O_WRONLY | os.O_CREAT | os.O_EXCL | getattr(os, "O_NOFOLLOW", 0), 0o644)
        with os.fdopen(fd, "wb") as fh:
            fh.write(data)
        os.chmod(target, 0o644)
    for p in [folder, *(q for q in folder.rglob("*") if q.is_dir())]:
        os.chmod(p, 0o755)


def read_given(given: dict, fetch: Fetch | None = None) -> Bundle:
    """The bundle for what the page sent: {"link": URL} or {"file": {"name": NAME, "data": BASE64}}."""
    if set(given) - {"link", "file"} or len(given) != 1:
        raise SkillRefused("Send a link or a file, one of them.")
    if "link" in given:
        return from_github(given["link"], fetch)
    up = given["file"]
    if not isinstance(up, dict) or set(up) - {"name", "data"}:
        raise SkillRefused("Send the file as its name and its bytes.")
    name, data = up.get("name"), up.get("data")
    if not isinstance(name, str) or not isinstance(data, str):
        raise SkillRefused("Send the file as its name and its bytes.")
    if len(data) > (MAX_UPLOAD * 4) // 3 + 8:
        raise SkillRefused(f"Files up to {MAX_UPLOAD // 1_000_000} MB are taken.")
    try:
        raw = base64.b64decode(data, validate=True)
    except (binascii.Error, ValueError):
        raise SkillRefused("The file's bytes did not arrive whole; choose it again.") from None
    return read_path_bytes(name, raw)


def read_path_bytes(name: str, raw: bytes) -> Bundle:
    lower = name.lower()
    if lower.endswith(".zip") or raw[:4] == b"PK\x03\x04":
        return from_zip(raw, name)
    if lower.endswith(".md"):
        return from_markdown(raw, name)
    raise SkillRefused("Upload a SKILL.md, or a .zip of one skill folder.")


def read_local(raw: str, home: Path, fetch: Fetch | None = None) -> Bundle:
    """For the command line: a github.com link, or a SKILL.md, a .zip or a skill folder on this machine."""
    if raw.startswith(("https://", "http://")):
        return from_github(raw, fetch)
    path = expand_user_path(raw, home) or Path(os.path.abspath(raw))
    if path.is_dir():
        files: dict[str, bytes] = {}
        left = 0
        for p in sorted(path.rglob("*")):
            if p.is_symlink():
                raise SkillRefused(f"{p.relative_to(path)} is a link: a skill is added with plain files only.")
            if not p.is_file():
                continue
            rel = _clean(p.relative_to(path).as_posix())
            if rel is None:
                left += 1
                continue
            _add_file(files, rel, p.read_bytes())
        return Bundle(files, {"kind": "folder", "file": path.name}, left)
    if not path.is_file():
        raise SkillRefused(f"There is nothing at {HomeScrubber(home).path(path)}.")
    if path.stat().st_size > MAX_UPLOAD:
        raise SkillRefused(f"Files up to {MAX_UPLOAD // 1_000_000} MB are taken.")
    return read_path_bytes(path.name, path.read_bytes())


def check(bundle: Bundle, cfg, home: Path, state: Path, catalogued: set[str] | frozenset = frozenset(),
          validator: str | None = None, now: float | None = None) -> dict:
    """Stage the bundle's one skill and say what it is and where it can go. SkillRefused when it cannot be added."""
    now = time.time() if now is None else now
    bundle = one_skill(bundle)
    stage_root = staging_dir(state)
    stage_root.mkdir(parents=True, exist_ok=True, mode=0o700)
    _prune(stage_root, now)
    ident = secrets.token_hex(12)
    box = stage_root / ident
    box.mkdir(mode=0o700)
    try:
        probe = box / "probe"
        _write_tree(probe, {"SKILL.md": bundle.files["SKILL.md"]})
        doc = read_skill_md(probe / "SKILL.md", "probe")
        if doc.error:
            raise SkillRefused(f"Its SKILL.md cannot be read: {doc.error}.")
        name = doc.name or ""
        if not name:
            raise SkillRefused("Its SKILL.md has no name in its front matter.")
        if len(name) > NAME_LIMIT or not NAME.match(name):
            raise SkillRefused(f"Its name, {name[:80]!r}, is not a skill name: lowercase letters, digits and single "
                               f"hyphens, at most {NAME_LIMIT}.")
        shutil.rmtree(probe)
        folder = box / name
        _write_tree(folder, bundle.files)
        meta = {"name": name, "origin": bundle.origin, "staged_at": now}
        (box / "meta.json").write_text(json.dumps(meta), encoding="utf-8")
    except BaseException:
        shutil.rmtree(box, ignore_errors=True)
        raise
    places = destinations(cfg, home)
    free = [(p, label) for p, label in places if not (p / name).exists()]
    taken = [label for p, label in places if (p / name).exists()]
    if not places:
        shutil.rmtree(box, ignore_errors=True)
        raise SkillRefused("There is no skills folder to add it to yet: add a source first (Settings, Sources).")
    if not free:
        shutil.rmtree(box, ignore_errors=True)
        raise SkillRefused(f"Every skills folder already holds a skill named {name}: {', '.join(taken[:3])}.")
    fm = front_matter(folder / "SKILL.md") or {}
    problems = None
    noted: list[str] = []
    if validator:
        problems, noted = split_reference([p.replace(str(folder), "<skill folder>")
                                           for p in reference_problems(folder, validator)])
    warnings = []
    if name in catalogued:
        warnings.append(f"A skill named {name} is already catalogued: adding it here makes another copy.")
    if taken:
        warnings.append(f"{', '.join(taken[:3])} already {'holds' if len(taken) == 1 else 'hold'} a skill named {name}.")
    if problems:
        warnings.append(f"The reference validator says: {problems[0]}" + (f" (and {len(problems) - 1} more)"
                                                                           if len(problems) > 1 else ""))
    if noted:
        warnings.append(f"The reference validator warns: {noted[0]}" + (f" (and {len(noted) - 1} more)"
                                                                          if len(noted) > 1 else "")
                        + " Agent tools ignore a field they do not know, so it does not keep the skill from being shared.")
    warnings += bundle.notes
    if bundle.left_out:
        warnings.append(f"{bundle.left_out} hidden or archive-tool file(s) are left out.")
    lic = fm.get("license")
    return {
        "id": ident,
        "name": name,
        "description": doc.description[:600],
        "files": sorted(bundle.files),
        "bytes": sum(map(len, bundle.files.values())),
        "license": lic[:80] if isinstance(lic, str) else None,
        "origin": bundle.origin,
        "validator": None if problems is None else {"passed": not problems, "problems": problems[:5],
                                                    "total": len(problems)},
        "warnings": warnings,
        "destinations": [{"value": label, "label": f"{label} (new: made and added as your first source)"
                          if p == starter_folder(cfg, home) else label} for p, label in free],
        "suggested": free[0][1],
    }


def discard(state: Path, ident: str) -> None:
    """Remove a staged copy no one will add."""
    if STAGE_ID.match(ident):
        shutil.rmtree(staging_dir(state) / ident, ignore_errors=True)


def add(ident: object, dest: object, cfg, home: Path, state: Path) -> dict:
    """Copy the staged skill `ident` into the folder `dest` (as check listed it). SkillRefused when it cannot."""
    if not isinstance(ident, str) or not STAGE_ID.match(ident):
        raise SkillRefused("Check it again first: that check is not known here.")
    box = staging_dir(state) / ident
    try:
        meta = json.loads((box / "meta.json").read_text(encoding="utf-8"))
    except (OSError, ValueError):
        raise SkillRefused("Check it again first: that check has expired.") from None
    name = meta.get("name")
    if not isinstance(name, str) or not NAME.match(name) or not (box / name / "SKILL.md").is_file():
        raise SkillRefused("Check it again first: that check is not complete.")
    chosen = next((p for p, label in destinations(cfg, home) if label == dest), None)
    if chosen is None:
        raise SkillRefused("Choose one of the folders the check listed.")
    starter = chosen == starter_folder(cfg, home)
    if starter:
        chosen.mkdir(mode=0o755, exist_ok=True)
    target = chosen / name
    if target.exists() or target.is_symlink():
        raise SkillRefused(f"{HomeScrubber(home).path(target)} is there already; it is never written over.")
    temp = chosen / f".{name}.adding-{os.getpid()}-{secrets.token_hex(4)}"
    try:
        shutil.copytree(box / name, temp, symlinks=True)
        os.rename(temp, target)  # one move: the folder appears whole or not at all
    except OSError as exc:
        shutil.rmtree(temp, ignore_errors=True)
        raise SkillRefused(f"It could not be written: {exc.strerror or exc.__class__.__name__}.") from None
    shutil.rmtree(box, ignore_errors=True)
    shown = HomeScrubber(home).path(target)
    record = {"at": datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z"),
              "name": name, "folder": shown, "origin": meta.get("origin")}
    try:
        with open(state / "added.jsonl", "a", encoding="utf-8") as fh:
            fh.write(json.dumps(record) + "\n")
    except OSError:
        pass  # the skill is added; the record is a convenience
    if starter:
        from .config import ConfigError
        from .sources import SourceRefused, add_source
        try:
            add_source(cfg.path, home, HomeScrubber(home).path(chosen), layout="flat")
        except (SourceRefused, ConfigError, OSError) as exc:
            raise SkillRefused(f"{name} is in {HomeScrubber(home).path(chosen)}, but that folder could not be added "
                               f"as a source: {exc}. Add it in Settings, Sources.") from None
    return {"name": name, "folder": shown, "origin": meta.get("origin")}
