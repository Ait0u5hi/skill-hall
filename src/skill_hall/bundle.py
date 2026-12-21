"""The web view's files: what `skill-hall ui` serves and `skill-hall site` writes.

Everything the page shows is made here, once, in Python: catalog.json; each distinct SKILL.md text, named by its
hash and capped; the files of each copy; and the differences between each fork and its skill's reference variant,
as unified diffs, capped. Every text is scrubbed of the home path, and of each folder outside it that the
catalog names as a path (ExportScrubber). Content is read only from files whose real path
lies inside the skill's own folder: a link that leads outside it is shown as a link, never followed, so a skill
cannot pull a private file into a page that may be published. When SKILL.md itself is such a link, its front
matter is withheld as well as its text. The manifest lists every file written, and the server serves nothing else
(ADR 0008).

`build_bundle` fills a folder for `skill-hall site`, keeping the folder itself: it builds in a marked working folder
inside the target and moves the files into place only when complete, so a run that fails or is stopped while it
builds leaves the target as it was. It replaces only a folder that is empty or holds exactly an earlier export.
`write_bundle` writes into a new or empty folder (each `skill-hall ui` run has its own).

A folder this tool makes to work in holds a mark file (WORK_MARK) and has a name of a fixed form, and only a folder
with both (or an empty one with that name, from a run stopped before it marked it) is ever removed as a leftover, so a
folder of the user's that happens to share the name is left alone.
"""

from __future__ import annotations

import copy
import difflib
import filecmp
import hashlib
import html
import json
import os
import re
import shutil
import signal
import stat
import tempfile
import threading
from pathlib import Path
from urllib.parse import quote, unquote

from .catalog import TOO_LARGE, Catalog, _clean, tokens
from .config import AGENT_TOOL_IDS, Config
from .paths import NAME_ENDS, HomeScrubber, expand_user_path
from .scan import LARGE_FILE_BYTES, body_of, file_set, variant_of

SCHEMA = "skill-hall/ui-bundle@0"
WEB = Path(__file__).parent / "web"
WEB_FILES = ("index.html", "app.js", "app.css", "icon.svg")  # the React view; app.js and app.css are built from ui/ (make ui)
TEXT_CAP = 256 * 1024  # bytes of one SKILL.md text shown
DIFF_READ_CAP = 256 * 1024  # a file larger than this is compared by size, not by lines
DIFF_LINES_CAP = 4000  # lines of one fork's diff
DIFF_INPUT_LINES = 2000  # a file with more lines than this, on either side, is compared by size (difflib is quadratic)
FILES_CAP = 500  # files listed per copy
MANIFEST = "manifest.json"

# The page's Content Security Policy. A meta element ignores frame-ancestors, report-uri and sandbox (and logs a
# console message for them), so the copy in index.html leaves those out; the server sends the whole policy.
POLICY = (
    "default-src 'none'",
    "script-src 'self'",
    "style-src 'self'",
    "img-src 'self'",
    "connect-src 'self'",
    "base-uri 'none'",
    "form-action 'none'",
    "frame-ancestors 'none'",
    "require-trusted-types-for 'script'",
)
META_IGNORED = ("frame-ancestors", "report-uri", "sandbox")


def header_policy() -> str:
    return "; ".join(POLICY)


def meta_policy() -> str:
    return "; ".join(d for d in POLICY if d.split(" ", 1)[0] not in META_IGNORED)


WITHHELD = "SKILL.md is a link to a file outside the skill's folder; its front matter and text are not copied here"
WORK_MARK = ".skill-hall-work"  # the file that marks a folder this tool made and may remove
WORK_TEXT = b"skill-hall made this folder to work in and removes it; a later run removes it if this one was stopped.\n"
WORK_FOLDER = re.compile(r"^\.skill-hall-(?:new|old)-[a-z0-9_]{8}$")  # mkdtemp adds 8 characters of [a-z0-9_]


class BundleError(Exception):
    """The output folder cannot be used; the command exits 2."""


def build_bundle(catalog: dict, cfg: Config, home: Path, out: Path,
                 notes: list[str] | None = None) -> dict[str, dict]:
    """Write the bundle into the folder out, keeping the folder itself, and return its manifest.

    out must be missing, empty or an earlier export; anything else is refused untouched. The bundle is built in a
    marked folder inside out. Then the earlier export's files move into a second marked folder, manifest.json is
    replaced in one step, and the new files move in, so at every moment out's manifest lists every file out holds
    (a run killed outright leaves an export, perhaps incomplete, that the next run replaces). If a file cannot move,
    the moves made so far are undone and BundleError names it. Ctrl-C and SIGTERM wait while the files move, and once
    they have moved the run has done its work: a stop that arrives after that is dropped. Marked folders that a
    stopped run left in out are removed first."""
    out = Path(os.path.realpath(out))
    state, leftovers = _check_out(out)
    made = False
    work = old = None
    try:
        if state == "missing":
            out.mkdir(parents=True)
            made = True
        for leftover in leftovers:
            remove_marked_folder(leftover)
        work = marked_folder(out, ".skill-hall-new-")
        manifest = write_bundle(catalog, cfg, home, work / "export", notes=notes)
        old = marked_folder(out, ".skill-hall-old-")
        _swap(out, work / "export", old, keep={work.name, old.name})
    except BaseException:
        for folder in (work, old):
            if folder is not None:
                remove_marked_folder(folder)
        if made:
            try:
                out.rmdir()  # only if still empty
            except OSError:
                pass
        raise
    try:
        remove_marked_folder(work)
        remove_marked_folder(old)
    except KeyboardInterrupt:
        pass  # the new export is in place; the next run removes the marked folders left
    return manifest


def marked_folder(parent: Path, prefix: str) -> Path:
    """A new folder in parent (mode 0700) holding the mark file, so that a later run can tell it from the user's."""
    folder = Path(tempfile.mkdtemp(prefix=prefix, dir=parent))
    (folder / WORK_MARK).write_bytes(WORK_TEXT)
    return folder


def is_marked_folder(path: Path, name: re.Pattern) -> bool:
    """Whether path is a folder this tool made: its name fits, it is a folder and not a link, and it holds the mark
    file, or nothing at all (a run stopped between making the folder and marking it)."""
    try:
        if not name.match(path.name) or path.is_symlink() or not path.is_dir():
            return False
        mark = path / WORK_MARK
        return (mark.is_file() and not mark.is_symlink()) or not any(path.iterdir())
    except OSError:
        return False


def remove_marked_folder(path: Path) -> None:
    """Remove a folder that marked_folder made, the mark last, so that a removal cut short leaves it marked. A folder
    without the mark is removed only if it is empty: its contents are never ours to delete."""
    mark = path / WORK_MARK
    try:
        if mark.is_symlink() or not mark.is_file():
            path.rmdir()  # fails, leaving it as it is, unless the folder is empty
            return
        entries = [e for e in path.iterdir() if e.name != WORK_MARK]
    except OSError:
        return
    for entry in entries:
        try:
            if entry.is_dir() and not entry.is_symlink():
                shutil.rmtree(entry, ignore_errors=True)
            else:
                entry.unlink()
        except OSError:
            pass
    try:
        mark.unlink(missing_ok=True)
        path.rmdir()
    except OSError:
        pass


def _swap(out: Path, new: Path, old: Path, keep: set[str]) -> None:
    """Move what out holds (but manifest.json and the folders named in keep) into old, replace out's manifest.json with
    new's, then move the rest of new into out. If a move fails, the moves made so far are undone, newest first, and
    BundleError names the file that could not move. Ctrl-C and SIGTERM wait until this ends."""
    done: list[tuple[Path, Path]] = []

    def move(src: Path, dst: Path) -> None:
        os.replace(src, dst)
        done.append((src, dst))

    held = _hold_signals()
    try:
        try:
            if os.path.lexists(out / MANIFEST):
                shutil.copyfile(out / MANIFEST, old / MANIFEST)  # kept, so that replacing it can be undone
            for entry in sorted(out.iterdir()):
                if entry.name != MANIFEST and entry.name not in keep:
                    move(entry, old / entry.name)
            move(new / MANIFEST, out / MANIFEST)
            for entry in sorted(new.iterdir()):
                move(entry, out / entry.name)
        except OSError as exc:
            whole = _undo(done, out / MANIFEST, old / MANIFEST)
            what = Path(os.fsdecode(exc.filename)).name if exc.filename else "a file"
            left = "is left as it was" if whole else "may be incomplete; the next run replaces it"
            raise BundleError(f"could not move {what} ({exc.strerror or exc}), so {out} {left}") from exc
    finally:
        _release_signals(held)


def _undo(done: list[tuple[Path, Path]], manifest: Path, kept: Path) -> bool:
    """Make each move in done the other way, newest first, then put back the manifest kept aside. Whether all went."""
    whole = True
    for src, dst in reversed(done):
        try:
            os.replace(dst, src)
        except OSError:
            whole = False
    if os.path.lexists(kept):
        try:
            os.replace(kept, manifest)
        except OSError:
            whole = False
    return whole


def _hold_signals():
    """Make Ctrl-C and SIGTERM wait until _release_signals. Where the platform has no signal mask, or off the main
    thread (which receives them), nothing is held."""
    if not hasattr(signal, "pthread_sigmask") or threading.current_thread() is not threading.main_thread():
        return None
    return signal.pthread_sigmask(signal.SIG_BLOCK, {signal.SIGINT, signal.SIGTERM})


def _release_signals(held) -> None:
    """Release what _hold_signals held. A Ctrl-C or SIGTERM that arrived meanwhile is handled as the mask is restored,
    raising KeyboardInterrupt there; it is dropped, since by then every file has moved, or every move has been undone
    and the error says why."""
    if held is None:
        return
    try:
        signal.pthread_sigmask(signal.SIG_SETMASK, held)
    except KeyboardInterrupt:
        pass


def settings_view(cfg: Config, home: Path, served_host: str | None = None, served_port: int | None = None,
                  password_set: bool | None = None, state: Path | None = None) -> dict:
    """What the configuration file says, section by section, for the local view's Settings page: the file's own
    values (paths from ~), not what the scan made of them. Page access says whether a page password is set, never the
    password or its hash. The local view only: `site` and `ui --as-published` leave it out."""
    scrub = HomeScrubber(home)
    agents = {}
    for tool in AGENT_TOOL_IDS:
        over = cfg.agents.get(tool)
        agents[tool] = {"enabled": True if over is None else over.enabled,
                        "folders": None if over is None or over.folders is None
                        else [scrub.path(f) for f in over.folders],
                        "listed": over is not None}
    return {
        "path": scrub.path(cfg.path),
        "found": cfg.found,
        "sources": [{"path": scrub.path(s.path), "layout": s.layout, "from": dict(s.origin) or None}
                    for s in cfg.sources],
        "known_forks": [{"path": scrub.path(f.path), "reason": f.reason} for f in cfg.known_forks],
        "agents": agents,
        "ignore": list(cfg.ignore),
        "ui": {"host": cfg.ui_host, "port": cfg.ui_port, "public_url": cfg.ui_public_url, "mode": cfg.ui_mode,
               "served_host": served_host,
               "served_port": served_port, "password_set": password_set,
               "first_account_minutes": cfg.ui_first_account_minutes,
               "org_login": cfg.ui_org_login is not None},  # whether it is on; never its settings
        "usage": {"window_days": cfg.usage_window_days, "in_use": cfg.usage_window},
        "hub": {"send_snags": cfg.hub_send_snags is True},
        "scan": {"min_severity": cfg.scan_min_severity},
        "start": start_state(cfg, home, state),
        "added": added_skills(home, state),
    }


def _state(home: Path, state: Path | None) -> Path:
    from .usage import state_dir
    return state if state is not None else state_dir(os.environ, home)


def start_state(cfg: Config, home: Path, state: Path | None = None) -> dict:
    """What the page's Get started checklist reads besides the catalog and the hub's machines: whether any usage event
    was ever recorded here (by this machine's hooks or pushed by another machine), and whether this machine joined a
    hub. Facts on disk only; the page ticks each step from them."""
    from .hub import join_files
    from .usage import usage_dir
    folder = usage_dir(_state(home, state))
    try:
        recorded = any(p.stat().st_size > 0 for p in folder.glob("*.jsonl")) if folder.is_dir() else False
    except OSError:
        recorded = False
    return {"usage_recorded": recorded, "joined_hub": join_files(cfg.path)[0].is_file()}


ADDED_SHOWN = 500  # the newest adds the page lists; older ones are still in added.jsonl


def added_skills(home: Path, state: Path | None = None) -> list[dict]:
    """The skills added from a link or a file (addskill.py writes one line per add to added.jsonl), newest last: when,
    the name, the folder (from ~) and where it came from. A broken line is skipped."""
    path = _state(home, state) / "added.jsonl"
    out: list[dict] = []
    try:
        with path.open("r", encoding="utf-8", errors="replace") as fh:
            for line in fh:
                try:
                    row = json.loads(line)
                except ValueError:
                    continue
                if isinstance(row, dict) and isinstance(row.get("name"), str) and isinstance(row.get("folder"), str):
                    origin = row.get("origin") if isinstance(row.get("origin"), dict) else None
                    out.append({"at": row.get("at") if isinstance(row.get("at"), str) else None,
                                "name": row["name"], "folder": row["folder"], "origin": origin})
    except OSError:
        return []
    return out[-ADDED_SHOWN:]


def write_bundle(catalog: Catalog, cfg: Config, home: Path, out: Path, publish: bool = True,
                 notes: list[str] | None = None, measures: dict | None = None, signin: bool = False,
                 settings: dict | None = None, improve: dict | None = None) -> dict[str, dict]:
    """Write the bundle into out, a new or empty folder, and return its manifest: {path: {"bytes": n, "sha256": hex}}.
    manifest.json, written last, holds it under "files", with this tool's schema.

    publish (the default, and what `site` writes) labels each folder outside the home folder and withholds link
    targets outside them. publish=False is for the local view on this machine: paths outside the home folder are
    shown as they are; the home folder is still ~. When publishing, notes (if given) receives one line for each
    path outside the home folder that a skill's text names and no label covers: it is published as written.
    measures (the local view only) is the scorecard and eval summary the page shows under each skill. signin marks a
    bundle served behind the page password (`ui --host`), so the page offers a sign-out. settings (the local view
    only) is settings_view(): what the configuration file says, for the Settings page. improve (the local view only)
    is improve.improve_view(): the proposers and the kept proposals, for the Improve page."""
    if publish:
        catalog, left_out = without_private(catalog)
        if notes is not None and left_out:
            notes.append(f"{left_out} skill{'' if left_out == 1 else 's'} from private sources left out")
    external = _external_paths(catalog, HomeScrubber(home)) if publish else []
    scrub = ExportScrubber(home, external, withhold_links=publish)
    out.mkdir(exist_ok=True)
    if any(out.iterdir()):
        raise BundleError(f"{out} is not empty")
    manifest: dict[str, dict] = {}

    def write(rel: str, data: bytes) -> None:
        target = out / rel
        target.parent.mkdir(parents=True, exist_ok=True)
        tmp = target.with_name(f".{target.name}.tmp")
        tmp.write_bytes(data)
        os.replace(tmp, target)
        manifest[rel] = {"bytes": len(data), "sha256": hashlib.sha256(data).hexdigest()}

    folders, roots = catalog.folders, catalog.git_roots

    def git_root(folder: Path) -> Path | None:
        holding = [r for r in roots if r == folder or r in folder.parents]
        return max(holding, key=lambda r: len(r.parts)) if holding else None

    # as_found may hold the home path in its texts: everything written comes from `public`.
    outside = {i for i, folder in folders.items() if not _inside(folder / "SKILL.md", folder)}
    found = _withhold(catalog.as_found, outside)
    if publish:
        found = _as_shown(found, outside, {i: (f, git_root(f)) for i, f in folders.items()}, cfg.ignore, scrub)
    public = _with_machines(_public_catalog(found, scrub), catalog)
    by_id = {i["id"]: i for i in public["instances"]}
    texts: dict[str, dict] = {}
    files: dict[str, dict] = {}
    for inst in public["instances"]:
        folder = folders[inst["id"]]
        texts[inst["id"]] = _text(folder, scrub, write)
        files[inst["id"]] = _files(folder, cfg.ignore, git_root(folder), scrub)

    diffs: dict[str, dict] = {}
    for skill in public["skills"]:
        if len(skill["variants"]) < 2:
            continue
        ref = next(v for v in skill["variants"] if v["reference"])
        ref_inst = by_id[ref["instances"][0]]
        for variant in skill["variants"]:
            if variant["reference"]:
                continue
            other = by_id[variant["instances"][0]]
            a, b = folders[ref_inst["id"]], folders[other["id"]]
            body = _diff(a, git_root(a), b, git_root(b), cfg.ignore, scrub)
            body.update({"skill": skill["name"],
                         "reference": {"variant": ref["variant"], "instance": ref_inst["id"],
                                       "path": ref_inst["path"]},
                         "copy": {"variant": variant["variant"], "instance": other["id"],
                                  "path": other["path"]}})
            data = _json(body)
            key = "|".join((skill["name"], ref_inst["id"], other["id"]))
            rel = f"diffs/{hashlib.sha256(key.encode('utf-8', 'surrogatepass')).hexdigest()[:32]}.json"
            write(rel, data)
            diffs.setdefault(skill["name"], {})[variant["variant"]] = {
                "file": rel, "files_changed": sum(1 for f in body["files"] if f["status"] != "same"),
                "truncated": body["truncated"]}

    write("catalog.json", _json(public))
    if notes is not None:
        notes.extend(f"{path} is a path outside the home folder, written in a skill's text or front matter; "
                     "it is published as written" for path in sorted(scrub.unlabelled))
    extra = {"measures": measures} if measures is not None else {}
    if signin:
        extra["signin"] = True
    if settings is not None:
        extra["settings"] = settings
    if improve is not None:
        extra["improve"] = improve
    write("bundle.json", _json({"schema": SCHEMA, "catalog": "catalog.json", "texts": texts, "files": files,
                                "diffs": diffs, "caps": {"text_bytes": TEXT_CAP, "diff_lines": DIFF_LINES_CAP,
                                                         "files": FILES_CAP},
                                "commands": {"evaluate": ["skill-hall", "eval"]}, **extra}))
    for name in WEB_FILES:
        data = (WEB / name).read_bytes()
        if name == "index.html":
            data = data.replace(b"__META_POLICY__", html.escape(meta_policy(), quote=True).encode("utf-8"))
        write(name, data)
    (out / MANIFEST).write_text(json.dumps({"schema": SCHEMA, "files": manifest}, indent=1, sort_keys=True) + "\n",
                                encoding="utf-8")
    return manifest


def _check_out(out: Path) -> tuple[str, list[Path]]:
    """("missing", "empty" or "export"; the marked folders a stopped run left in out). An export is a folder whose
    manifest.json names this tool's schema and lists every file there but itself, with no folder but texts and diffs;
    a stopped run's marked folders do not count. Anything else is refused untouched."""
    if not out.exists():
        return "missing", []
    if not out.is_dir():
        raise BundleError(f"{out} exists and is not a folder")
    entries = list(out.iterdir())
    leftovers = [e for e in entries if is_marked_folder(e, WORK_FOLDER)]
    rest = [e for e in entries if e not in leftovers]
    if not rest:
        return "empty", leftovers
    refuse = BundleError(f"{out} is not empty and holds no earlier skill-hall export (or holds other files too); "
                         "choose an empty folder")
    try:
        on_disk = json.loads((out / MANIFEST).read_text(encoding="utf-8"))
    except (OSError, ValueError):
        raise refuse from None
    if not isinstance(on_disk, dict) or on_disk.get("schema") != SCHEMA or not isinstance(on_disk.get("files"), dict):
        raise refuse
    listed = on_disk["files"]
    for entry in rest:
        if entry.is_dir() and not entry.is_symlink():
            if entry.name not in ("texts", "diffs"):
                raise refuse
            for child in entry.iterdir():
                if child.is_dir() or f"{entry.name}/{child.name}" not in listed:
                    raise refuse
        elif entry.name != MANIFEST and entry.name not in listed:
            raise refuse
    return "export", leftovers


def without_private(catalog: Catalog) -> tuple[Catalog, int]:
    """The catalog with every skill a private source holds left out, and how many: each copy of such a name wherever it
    was found (an agent tool's copy of a private skill is the same text), every copy found in a private source, and
    every finding that names one of them or a path inside a private source. The sources stay listed, marked private,
    with their counts; the summary is counted again from what is left."""
    private = {s["index"] for s in catalog["sources"] if s.get("private")}
    if not private:
        return catalog, 0
    by_id = {i["id"]: i for i in catalog["instances"]}
    names = {s["name"] for s in catalog["skills"]
             if any(src["source"] in private for iid in s["instances"] for src in by_id[iid]["sources"])}
    drop = {i["id"] for i in catalog["instances"]
            if i["name"] in names or any(src["source"] in private for src in i["sources"])}

    def keep(data: dict) -> dict:
        roots = [str(s["path"]).rstrip("/") for s in data["sources"] if s["index"] in private]
        under = lambda p: isinstance(p, str) and any(p == r or p.startswith(r + "/") for r in roots)  # noqa: E731
        out = dict(data)
        out["instances"] = [i for i in data["instances"] if i["id"] not in drop]
        out["skills"] = [s for s in data["skills"] if s["name"] not in names]
        out["findings"] = [f for f in data["findings"] if f.get("name") not in names
                           and not set(f.get("instances") or ()) & drop and not any(under(p) for p in f.get("paths") or ())]
        counts = {k: sum(1 for f in out["findings"] if f["kind"] == k) for k in data["summary"]["findings"]}
        out["summary"] = {**data["summary"], "skills": len(out["skills"]), "instances": len(out["instances"]),
                          "variants": sum(len(s["variants"]) for s in out["skills"]), "findings": counts,
                          "forks_registered": sum(len(v["registered_forks"]) for s in out["skills"] for v in s["variants"]),
                          "check": "fail" if counts.get("DUPLICATE", 0) + counts.get("FORK", 0) else "pass"}
        return out

    return (Catalog(keep(catalog), keep(catalog.as_found), {i: f for i, f in catalog.folders.items() if i not in drop},
                    catalog.git_roots), len(names))


def _withhold(catalog: dict, outside: set[str]) -> dict:
    """The catalog with nothing read from a SKILL.md that is a link out of its folder: no description, front matter
    or parse error text (the name stays: it is what the agent tools list)."""
    if not outside:
        return catalog
    catalog = copy.deepcopy(catalog)
    for inst in catalog["instances"]:
        if inst["id"] in outside:
            inst["description"] = ""  # the catalog's own form for no description
            inst["frontmatter"] = {}
            if inst.get("parse_error"):
                inst["parse_error"] = WITHHELD
            inst["withheld"] = WITHHELD
    for finding in catalog["findings"]:
        if finding["kind"] == "PARSE" and set(finding.get("instances") or []) & outside:
            finding["message"] = WITHHELD
    return catalog


LINK_OUT = "outside the skill's folder"  # hashed for every link that leaves a skill's folder, wherever it leads
POSITION = re.compile(r"(?: \(byte \d+\)|, column \d+)$")  # at the end of a parse error


class _Shown:
    """A skill's files as an export shows them (scan.Shown): the home path and labelled ones replaced in names, texts and
    the targets of links inside the folder, and nothing of where a link out of it leads."""

    def __init__(self, folder: Path, scrub: ExportScrubber) -> None:
        self.folder, self.scrub = folder, scrub
        self.behind: set[str] = set()  # the files behind links out, as findings spell them

    def name(self, rel: str) -> str:
        shown = self.scrub.replaced(rel)
        return rel if shown is None else shown

    def link(self, path: Path) -> str | None:
        if not _inside(path, self.folder):
            self.behind.add(_clean(HomeScrubber.path(self.scrub, path)))
            return LINK_OUT if path.is_symlink() else ""
        if not path.is_symlink() or path.is_file():
            return None
        try:
            return _clean(self.scrub.place(_clean(_link_text(path, self.folder, self.scrub)[len("link to "):-1])))
        except OSError:
            return ""

    def content(self, path: Path) -> tuple[bytes, int]:
        return self.scrub.measure(path)[:2]


def _as_shown(catalog: dict, outside: set[str], folders: dict[str, tuple[Path, Path | None]], ignore: list[str],
              scrub: ExportScrubber) -> dict:
    """The catalog with every size, estimate and variant hash made from what an export shows. folders holds each
    instance's folder and its repository; outside, the instances whose SKILL.md is a link out of its folder.

    A hash of a text that holds the account's name gives the name away to anyone who has the rest of the text, which the
    export publishes, and tries names. Which copies are one variant stays as the catalog found."""
    catalog = copy.deepcopy(catalog)
    behind: set[str] = set()
    moved: set[str] = set()  # instances whose SKILL.md reads differently: an error's place in the line or file is off
    hashes: dict[str, list[str]] = {}  # the catalog's variant hash -> the published one of each copy
    for inst in catalog["instances"]:
        folder, root = folders[inst["id"]]
        shown = _Shown(folder, scrub)
        own = variant_of(folder, ignore, root, shown)
        behind |= shown.behind
        inst["files"], inst["bytes"] = own.files, own.bytes
        hashes.setdefault(inst["variant"], []).append(own.digest)
        name, description = (scrub.replaced(inst[key]) for key in ("name", "description"))
        if inst["id"] in outside:
            behind.add(_clean(HomeScrubber.path(scrub, folder / "SKILL.md")))  # an ignore pattern may leave it out above
            inst["skill_md_bytes"] = inst["body_tokens_estimate"] = 0
            inst["not_counted"] = True
        else:
            try:
                _, size, text = scrub.measure(folder / "SKILL.md")
            except OSError:
                text = None
            if text is not None:
                moved.add(inst["id"])
                inst["skill_md_bytes"] = size
                inst["body_tokens_estimate"] = tokens(len(body_of(text.removeprefix("\ufeff")).encode("utf-8")))
        if inst["id"] in outside or name is not None or description is not None:
            texts = (inst["name"] if name is None else name, inst["description"] if description is None else description)
            inst["listing_tokens_estimate"] = tokens(sum(len(x.encode("utf-8", "replace")) for x in texts))
        if inst["id"] in moved and inst["parse_error"]:
            inst["parse_error"] = POSITION.sub("", inst["parse_error"])

    # A variant one of whose copies is shown as it is keeps its hash. Two variants that differ only in what is not shown
    # would read the same: the later one is hashed once more.
    public = {old: old for old, shown in hashes.items() if old in shown}
    for old, shown in hashes.items():
        if old not in public:
            new = shown[0]
            while new in public.values():
                new = "sha256:" + hashlib.sha256(new.encode()).hexdigest()
            public[old] = new
    for inst in catalog["instances"]:
        inst["variant"] = public[inst["variant"]]
    for skill in catalog["skills"]:
        skill["reference_variant"] = public[skill["reference_variant"]]
        for variant in skill["variants"]:
            variant["variant"] = public[variant["variant"]]
        skill["variants"].sort(key=lambda v: (not v["reference"], v["variant"]))
    place = {inst["id"]: n for n, inst in enumerate(catalog["instances"])}
    for finding in catalog["findings"]:
        if finding["kind"] == "FORK":  # its copies stand in the order of the catalog's hashes
            finding["reference_variant"] = public[finding["reference_variant"]]
            pairs = sorted(zip(finding["instances"], finding["paths"]), key=lambda pair: place[pair[0]])
            finding["instances"], finding["paths"] = [i for i, _ in pairs], [p for _, p in pairs]
        elif finding["kind"] == "PARSE" and moved & set(finding["instances"]):
            finding["message"] = POSITION.sub("", finding["message"])

    for tool in catalog["agent_tools"]:
        loaded = {(r["listed_as"], i["id"]): i["listing_tokens_estimate"] for i in catalog["instances"]
                  for r in i["reached_by"] if r["loaded"] and r["agent_tool"] == tool["id"]}
        tool["listing_tokens_estimate"] = sum(loaded.values())
    # Why a file behind such a link was not read (over 50 MB, permission denied) is said of that file. A link that leads
    # nowhere stays a finding.
    catalog["findings"] = [f for f in catalog["findings"] if f["kind"] != "UNREADABLE" or not behind & set(f["paths"])
                           or not (f["message"] == TOO_LARGE or f["paths"][0].endswith("/SKILL.md"))]
    catalog["summary"]["findings"]["UNREADABLE"] = sum(1 for f in catalog["findings"] if f["kind"] == "UNREADABLE")
    return catalog


def _whole(value):
    """Every string made encodable: a byte that is not UTF-8 in a file name, or half of a UTF-16 pair, is U+FFFD."""
    if isinstance(value, str):
        return _clean(value)
    if isinstance(value, dict):
        return {_whole(k) if isinstance(k, str) else k: _whole(v) for k, v in value.items()}
    if isinstance(value, list):
        return [_whole(v) for v in value]
    return value


def _json(value) -> bytes:
    return (json.dumps(_whole(value), indent=1, ensure_ascii=False) + "\n").encode("utf-8")


def _inside(path: Path, folder: Path) -> bool:
    """Whether path, links resolved, lies inside folder (also resolved)."""
    try:
        Path(os.path.realpath(path)).relative_to(os.path.realpath(folder))
        return True
    except ValueError:
        return False


# An absolute path of two or more parts written in text: /srv/repo, not /deploy or ~/x or <external-1>/x. It may
# also follow a one-letter flag (-I/srv/x), a tag (<code>/srv/x) or file://, and may hold "\\ " or %20 for a space.
WRITTEN_PATH = re.compile(r"(?:(?<![\w.~>\-/])|(?<=\s-[A-Za-z])|(?<=[^\d]>)|(?<=file://))"
                          r"(/(?:[\w.\-+@%]|\\ )+(?:/(?:[\w.\-+@%]|\\ )+)+)")
# The same between quotes, where a space needs no escape.
QUOTED_PATH = re.compile(r"""["'`](/[^"'`/\n]+/[^"'`\n]+)["'`]""")
# The operating system's own folders: a skill naming /usr/bin/env or /dev/null reveals nothing of the user's.
SYSTEM_FOLDERS = ("bin", "boot", "dev", "etc", "lib", "lib32", "lib64", "libx32", "proc", "run", "sbin", "sys",
                  "usr", "var")  # not /tmp: a user's files may sit there
# Top-level folders whose names say nothing of the user. Any other (/clientname) is labelled like a project's folder.
COMMON_TOP_FOLDERS = frozenset(SYSTEM_FOLDERS + (
    "home", "media", "mnt", "nix", "opt", "root", "snap", "srv", "tmp",
    "Applications", "Library", "System", "Users", "Volumes", "private"))


def _dashed(path: str) -> str:
    """The name Claude Code gives a project's folder below ~/.claude/projects: a dash for every character (UTF-16 unit)
    but A-Z, a-z and 0-9. /srv/a_b/x.y is -srv-a-b-x-y."""
    return re.sub(r"[^a-zA-Z0-9]", lambda c: "-" * (2 if ord(c.group()) > 0xFFFF else 1), path)


def _spellings(path: str) -> set[tuple[str, str]]:
    """Patterns, each as its start and the rest, for a path as written, as JSON holds it (\\/home\\/<user>, with more
    backslashes when the JSON is itself in a string), and as a web address does (%2Fhome%2F<user>, or /home/<user>%20y,
    codes in either case)."""
    held = {path, json.dumps(path)[1:-1], json.dumps(path, ensure_ascii=False)[1:-1]}
    parts = {"\\": r"\\{1,9}", "/": r"\\{0,9}/"}
    rests = {"".join(parts.get(c) or re.escape(c) for c in form[1:]) for form in held}
    raw = path[1:].encode("utf-8", "surrogateescape")

    def coded(safe: str) -> str:
        return re.sub(r"%[0-9A-F]{2}", lambda m: f"(?i:{m.group()})", re.escape(quote(raw, safe=safe)))

    return ({(start, rest) for start in ("/", r"\\{1,9}/") for rest in rests}
            | {("/", coded("/")), ("/", coded("/!'()*")), ("%2[Ff]", coded("")), ("%2[Ff]", coded("!'()*"))})


class ExportScrubber(HomeScrubber):
    """The home folder as ~, and each folder outside it that the catalog names as a numbered <external-N>, wherever its
    path stands: in a longer path (a backup that mirrors it) and in a web address too, since a path kept there would be
    published. An export also replaces them where they are written with dashes or escaped. Only paths the catalog holds as
    paths are replaced: free text that merely starts with a slash (a description such as "/deploy runs it") is kept as
    written."""

    def __init__(self, home: Path, external: list[str], withhold_links: bool = True) -> None:
        super().__init__(home)
        self.home = home
        self.withhold_links = withhold_links
        self.unlabelled: set[str] = set()  # paths outside home, on this machine, left as written (publish only)
        self._labels = {path: f"<external-{n}>" for n, path in enumerate(external, 1)}
        self._longest_first = sorted(self._labels, key=len, reverse=True)
        # One pass over a text, the longest path first, so that no replacement hides another path from its label.
        # A text is made encodable first, so there a home path that is not UTF-8 is spelled with U+FFFD. Path() does not
        # take that spelling for the home folder itself: it may be another folder's.
        names = sorted({*self._names, *map(_clean, self._names)}, key=len, reverse=True)
        self._patterns = [re.compile(re.escape(n) + NAME_ENDS) for n in names]
        every = sorted({*self._labels, *names}, key=len, reverse=True)
        # Each spelling's pattern, the longest path first, in groups by how it starts: a search among hundreds of folders is
        # quick only when the start is tested once.
        self._spelled: list[tuple[str, str]] = []  # (pattern, path)
        kinds: dict[tuple[str, str], list[str]] = {}
        for path in every:
            found = [("/", NAME_ENDS, re.escape(path[1:]))]
            if withhold_links:
                found = [(start, NAME_ENDS, rest) for start, rest in sorted(_spellings(path))]
                # After a dashed path, a dash starts the next name. One name alone (-data) is too often a part of a word,
                # so it counts only at the start of a name in a path (projects/-data-x).
                found.append(("-" if path.count("/") > 1 else "(?<=/)-", r"(?!\w)", re.escape(_dashed(path)[1:])))
            for start, end, rest in found:
                kinds.setdefault((start, end), []).append(rest)
                self._spelled.append((start.removeprefix("(?<=/)") + rest, path))
        self._any = re.compile("|".join(f"{start}(?:{'|'.join(rests)}){end}" for (start, end), rests in kinds.items())) \
            if every else None
        self._new: dict[str, str] = {}  # a found spelling -> what replaces it
        # The words of each path: a file that holds it in any spelling has them all.
        self._words = [[w.encode() for w in re.findall(r"[a-zA-Z0-9]+", path)] for path in every]
        self._measured: dict[str, tuple[bytes, int, str | None]] = {}

    def path(self, value: Path | str | None) -> str | None:
        """A whole path: ~/..., or under the label of the folder it is in or below. In an export, the home path or a
        labelled one further in (a backup that mirrors it) is replaced as well: ~/Backups~/src, <external-1><external-2>/x.
        So is one that the path before it ends inside of (a backup of the folder that holds it)."""
        value = super().path(value)
        if value and value.startswith("~") and self.withhold_links:
            return "~" + self.place(value[1:])
        for folder in self._longest_first if value and value.startswith("/") else ():
            if value == folder or value.startswith(folder + "/"):
                new, end = self._replace(value, 0, len(folder), self._labels[folder])
                return new + self.place(value[end:])
        return value

    def place(self, value: str) -> str:
        """Free text, or the rest of a path, with every home path and labelled path in it replaced."""
        out, done = [], 0
        while self._any is not None and (match := self._any.search(value, done)):
            new, end = self._replace(value, *match.span(), self._label(match.group()))
            out += [value[done:match.start()], new]
            done = end
        return "".join([*out, value[done:]])

    def _label(self, found: str) -> str:
        """What replaces this spelling of a path: its label, or ~ for the home folder."""
        if found not in self._new:
            path = next(path for pattern, path in self._spelled if re.fullmatch(pattern, found))
            self._new[found] = self._labels.get(path, "~")
        return self._new[found]

    def _replace(self, value: str, begin: int, end: int, new: str) -> tuple[str, int]:
        """What stands for the path found at this place, given its own label or ~, and where the part it replaces ends. A
        path that starts inside a labelled one and ends after it is replaced too, or its last names would stay."""
        last = new
        while last != "~":
            longer = [m for at in range(begin + 1, end) if (m := self._any.match(value, at)) and m.end() > end]
            if not longer:
                break
            match = max(longer, key=lambda m: m.end())
            begin, end = match.span()
            last = self._label(match.group())
            new += last
        return new, end

    def ends_copy(self, value: str, name: str) -> bool:
        """Whether value, whose last name is name, is the home folder or ends in a copy of the home path or of a labelled
        one (a backup that mirrors it; "<home> old" counts too). path() replaces such a name only where value holds the
        whole copied path."""
        if any(p.fullmatch(value) for p in self._patterns):
            return True
        if self._any is None:
            return False
        starts = (at for at in range(1, len(value)) if value[at] == "/")
        return any((m := self._any.match(value, at)) and m.end() > len(value) - len(name) for at in starts)

    def replaced(self, value: str) -> str | None:
        """Free text as it is published; None when nothing in it is replaced."""
        clean = _clean(value)
        shown = self.place(clean)
        return None if shown == clean else shown

    def measure(self, path: Path) -> tuple[bytes, int, str | None]:
        """(SHA-256, size, text) of a file's content as it is published; text is None when nothing in it is replaced, and
        the first two are then the file's own. A file over 50 MB is not read: its size alone."""
        key = os.fspath(path)
        if key not in self._measured:
            size = os.stat(path).st_size
            raw = path.read_bytes() if size <= LARGE_FILE_BYTES else b""
            found = any(all(word in raw for word in words) for words in self._words)  # quick; few files hold such a path
            text = self.replaced(raw.decode("utf-8", "surrogateescape")) if found else None
            data = raw if text is None else text.encode("utf-8")
            size = len(data) if raw else size
            self._measured[key] = (hashlib.sha256(data).digest(), size, text if path.name == "SKILL.md" else None)
        return self._measured[key]

    def text(self, value: str) -> str:
        value = self.place(_clean(value))  # a file's name may hold bytes that are not UTF-8; the labelled paths are clean
        if self.withhold_links:
            for match in (*WRITTEN_PATH.finditer(value), *QUOTED_PATH.finditer(value)):
                written = match.group(1)
                for path in {written, written.rstrip("."), unquote(written.replace("\\ ", " ")).rstrip(".")}:
                    if path.split("/")[1] not in SYSTEM_FOLDERS and len(path) < 4096 and os.path.lexists(path):
                        self.unlabelled.add(path.rstrip("/"))
        return value


def _outside(value, home: HomeScrubber) -> str | None:
    """A catalog path outside the home folder, without a trailing slash; None for any other value."""
    if not isinstance(value, str):
        return None
    value = HomeScrubber.path(home, value).rstrip("/")
    return value if value.startswith("/") else None


def _is_under(value: str, folders) -> bool:
    return any(value.startswith(folder + "/") for folder in folders)


def _configured_folders(catalog: dict, home: HomeScrubber) -> list[str]:
    """The folders outside the home folder that the user or an agent tool names: the configuration file's folder,
    repository roots, the walked folders, and the parent of each. They stand for what lies below them."""
    config_path = _outside((catalog.get("config") or {}).get("path"), home)
    found = [config_path and os.path.dirname(config_path)]
    for source in catalog.get("sources", []):
        found.append(_outside((source.get("git") or {}).get("root"), home))
    for folder in _walked_folders(catalog):
        folder = _outside(folder, home)
        # Its parent too: a configured folder such as /srv/repo/skills sits in a repository (or project) whose
        # other files a known_forks reason or a skill's text may name, git or not.
        found += [folder, folder and _project_folder(folder)]
    return [a for a in dict.fromkeys(found) if a and a != "/"]


def _walked_folders(catalog: dict) -> list[str]:
    folders = [source.get("path") for source in catalog.get("sources", [])]
    folders += [folder.get("path") for tool in catalog.get("agent_tools", []) for folder in tool.get("folders", [])]
    return [folder for folder in folders if isinstance(folder, str)]


def _external_paths(catalog: dict, home: HomeScrubber) -> list[str]:
    """Every folder outside the home folder that an export labels, in catalog order: the configured ones, then, for
    each copy found elsewhere (through a link), the folder that holds it. Such a copy says nothing of the folders
    around it, so each has its own folder labelled, also below another's; only a skill inside a listed skill's folder
    is shown inside that one."""
    configured = _configured_folders(catalog, home)
    copies = {c for c in (_outside(i.get("path"), home) for i in catalog.get("instances", [])) if c}
    loose = []
    for inst in catalog.get("instances", []):
        loose += [inst.get("path"), *inst.get("seen_at", []), *(r.get("via") for r in inst.get("reached_by", []))]
    for finding in catalog.get("findings", []):
        loose += finding.get("paths") or []
    anchors = list(configured)
    for value in loose:
        value = _outside(value, home)
        if value and value not in configured and not _is_under(value, configured) and not _is_under(value, copies):
            anchors.append(_project_folder(value) or value)
    return [a for a in dict.fromkeys(anchors) if a and a != "/"]


def _project_folder(path: str) -> str | None:
    """The folder holding path, unless that is / or a common top-level folder such as /opt or /srv: those name no
    one's project, and labelling one would rewrite every mention of it (/opt/homebrew) in the export."""
    parent = os.path.dirname(path)
    if parent == "/" or (os.path.dirname(parent) == "/" and os.path.basename(parent) in COMMON_TOP_FOLDERS):
        return None
    return parent


def _behind_links(path: str, walked: list[str], may_show, scrub: ExportScrubber) -> str:
    """A path the walk reached, with "..." for each run of names behind a folder link that the export may not show.

    The walk starts at one of the walked folders. Up to and including the first link, every name is in that folder and
    is shown. Behind it, a name is shown when may_show accepts its own place, links resolved. Either way, a name that
    by its place ends a copy of the home path or of a labelled one (a backup that mirrors it) is left out where the
    shown path does not hold the rest of that path: nothing would replace it there."""
    starts = [w.rstrip("/") for w in walked if path.startswith(w.rstrip("/") + "/")]
    if not starts:
        return path
    start = max(starts, key=len)

    here = str(expand_user_path(start, scrub.home) or "/")
    shown: list[str] = []
    linked = lost = False
    for name in path[len(start) + 1:].split("/"):
        place, here = os.path.join(os.path.realpath(here), name), os.path.join(here, name)
        cut = scrub.ends_copy(place, name) and not scrub.ends_copy("/".join([start, *shown, name]), name)
        if not lost and not cut and (not linked or may_show(place)):
            shown.append(name)
        elif shown[-1:] != ["..."]:
            shown.append("...")
        linked = linked or os.path.islink(here)
        # A name that is not UTF-8 reads differently in the catalog, and may read like another's: show no more.
        lost = lost or "\ufffd" in name or not os.path.lexists(here)
    return "/".join([start, *shown])


def _with_machines(public: dict, catalog: dict) -> dict:
    """public with what hub.with_machine_skills put on catalog (a hub's joined machines): each skill's "machines", and
    the rows of skills with no copy here. as_found, which public is made from, never holds them: they have no folder
    to label or withhold."""
    rows = catalog.get("skills", [])
    if not any("machines" in s for s in rows):
        return public
    machines = {s["name"]: s.get("machines", []) for s in rows}
    for skill in public["skills"]:
        skill["machines"] = machines.get(skill["name"], [])
        skill["machine_only"] = False
    public["skills"] += [copy.deepcopy(s) for s in rows if s.get("machine_only")]
    public["skills"].sort(key=lambda s: s["name"])
    public.setdefault("summary", {}).update({k: catalog["summary"][k] for k in ("skills", "machine_only")
                                             if k in catalog.get("summary", {})})
    return public


def _public_catalog(catalog: dict, scrub: ExportScrubber) -> dict:
    """A copy of the catalog safe to publish: every folder outside the home folder as <external-N>, no commit id for a
    repository outside it, and the paths a copy or a problem was reached by as _behind_links shortens them. Behind a
    link, a name is shown below the home folder, below a configured folder, and for a listed copy and what is in it."""
    public = copy.deepcopy(catalog)
    if scrub.withhold_links:
        walked = _walked_folders(public)
        labels = set(_external_paths(public, scrub))
        configured = _configured_folders(public, scrub)
        copies = {i.get("path") for i in public.get("instances", [])}

        def may_show(place: str) -> bool:
            place = HomeScrubber.path(scrub, place)
            if place.startswith("~/"):
                return True
            return place not in labels and (place in copies or _is_under(place, configured) or _is_under(place, copies))

        holders = [(i, "seen_at") for i in public.get("instances", [])]
        holders += [(f, "paths") for f in public.get("findings", [])]
        for holder, key in holders:
            if holder.get(key):  # two paths may read the same once shortened
                holder[key] = list(dict.fromkeys(_behind_links(p, walked, may_show, scrub) for p in holder[key]))
    for source in public.get("sources", []):
        git = source.get("git")
        if isinstance(git, dict) and isinstance(git.get("root"), str) and scrub.path(git["root"]).startswith("<external-"):
            git["head"] = None
    # A path field is rewritten as a path, never as text: the text pass would also warn about paths it finds there.
    fields = [(holder, key, holder[key]) for holder, key in _path_fields(public)]
    for holder, key, _ in fields:
        holder[key] = None
    shown = scrub.scrub(public)
    for (_, _, value), (target, key) in zip(fields, _path_fields(shown)):
        target[key] = [scrub.path(p) for p in value] if isinstance(value, list) else scrub.path(value)
    return shown


def _path_fields(catalog: dict):
    """(holder, key) of every field of the catalog that holds a path, or a list of them: matched whole, not as text."""
    holders = [(catalog.get("config"), "path")]
    for source in catalog.get("sources", []):
        holders += [(source, "path"), (source.get("git"), "root")]
    holders += [(folder, "path") for tool in catalog.get("agent_tools", []) for folder in tool.get("folders", [])]
    for inst in catalog.get("instances", []):
        holders += [(inst, "path"), (inst, "seen_at"), *((r, "via") for r in inst.get("reached_by", []))]
    holders += [(finding, "paths") for finding in catalog.get("findings", [])]
    return [(holder, key) for holder, key in holders if holder and key in holder]


def _text(folder: Path, scrub: HomeScrubber, write) -> dict:
    path = folder / "SKILL.md"
    if not _inside(path, folder):
        return {"file": None, "lines": 0, "bytes": 0, "truncated": False, "withheld": WITHHELD}
    try:
        raw = path.read_bytes() if os.stat(path).st_size <= 50 * 1024 * 1024 else b""
    except OSError:
        return {"file": None, "lines": 0, "bytes": 0, "truncated": False}
    size = scrub.measure(path)[1] if scrub.withhold_links else len(raw)
    text = scrub.text(raw.decode("utf-8", errors="replace").removeprefix("﻿"))
    data = text.encode("utf-8")
    truncated = len(data) > TEXT_CAP
    if truncated:
        cut = data[:TEXT_CAP]
        newline = cut.rfind(b"\n")
        data = cut[: newline + 1] if newline > 0 else cut
        data = data.decode("utf-8", errors="ignore").encode("utf-8")
    rel = f"texts/{hashlib.sha256(data).hexdigest()}.txt"
    write(rel, data)
    return {"file": rel, "lines": data.count(b"\n") + (0 if data.endswith(b"\n") or not data else 1),
            "bytes": size, "truncated": truncated}


def _files(folder: Path, ignore: list[str], root: Path | None, scrub: HomeScrubber) -> dict:
    try:
        rels, basis = file_set(folder, ignore, root)
    except OSError:
        return {"basis": None, "items": [], "total": 0, "truncated": False}
    items = []
    kept: list[str] = []
    for rel in rels:
        try:
            st = os.lstat(folder / rel)
        except OSError:
            continue
        if not _inside(folder / rel, folder):
            if not stat.S_ISLNK(st.st_mode) or os.path.isdir(folder / rel):
                continue
        kept.append(rel)
        if len(items) >= FILES_CAP:
            continue
        items.append({"path": scrub.text(rel), "bytes": _size(folder / rel, st, scrub), "link": stat.S_ISLNK(st.st_mode)})
    return {"basis": basis, "items": items, "total": len(kept), "truncated": len(kept) > FILES_CAP}


def _size(path: Path, st: os.stat_result, scrub: ExportScrubber) -> int:
    """A file's size; in an export, that of its content as published. A link's is the length of its raw target, which an
    export does not give: 0 there."""
    if not scrub.withhold_links:
        return st.st_size
    if not stat.S_ISREG(st.st_mode):
        return 0
    try:
        return scrub.measure(path)[1]
    except OSError:
        return st.st_size


def _leads_to(path: Path, raw: str) -> str:
    """The absolute path a link's target names, with .. and linked folders on the way resolved. The last part is not
    followed: what it links to in turn is not in this link's text."""
    target = os.path.join(os.path.dirname(path), raw).rstrip("/") or "/"
    parent, name = os.path.split(target)
    return os.path.realpath(target) if name in ("", ".", "..") else os.path.join(os.path.realpath(parent), name)


def _stays_inside(here: str, raw: str, root: str) -> bool:
    """Whether a target read from the folder `here` is inside `root` at every step before its last part, with .. and
    linked folders resolved. A way that leaves and comes back (../../client/../x/alpha/a.md, or through a linked
    folder that leads out) would name what it passes. An absolute target starts outside."""
    if os.path.isabs(raw):
        return False
    parts = raw.split("/")
    steps = (os.path.realpath(os.path.join(here, *parts[:n])) for n in range(1, len(parts)))
    return all(step == root or step.startswith(root + "/") for step in steps)


def _link_text(path: Path, folder: Path, scrub: ExportScrubber) -> str:
    """A link's target as a diff line: in full in the local view, and in an export by where it leads. Inside the
    skill's folder it is shown as written, or as the short relative path when the written one is absolute or leaves
    the folder on the way; under the home folder or a labelled folder, as ~/... or under the label; anywhere else it
    is withheld, since it would publish a path the export names nowhere else."""
    raw = os.readlink(path)
    if not scrub.withhold_links:
        return f"link to {scrub.path(raw)}\n"
    lands, root = _leads_to(path, raw), os.path.realpath(folder)
    if lands == root or lands.startswith(root + "/"):
        here = os.path.realpath(os.path.dirname(path))
        shown = raw if _stays_inside(here, raw, root) else os.path.relpath(lands, here)
    else:
        shown = scrub.path(lands)
        if not re.fullmatch(r"(?:~|<external-\d+>)+(?:/.*)?", shown, re.DOTALL):  # not "~ old/x", a folder beside home
            shown = "a path outside the home folder (withheld)"
    return f"link to {shown}\n"


def _link_target(path: Path) -> str | None:
    try:
        return os.readlink(path) if os.path.islink(path) else None
    except OSError:
        return None


def _read_for_diff(path: Path, folder: Path, scrub: ExportScrubber) -> tuple[list[str] | None, int | None]:
    """(lines, size): lines is None for a binary or large file; (None, None) when the file is absent. A link is read
    through only when it leads to a file inside the skill's folder; otherwise its target text stands for it."""
    try:
        st = os.lstat(path)
    except OSError:
        return None, None
    if not _inside(path, folder):
        if stat.S_ISLNK(st.st_mode):
            try:
                return [_link_text(path, folder, scrub)], _size(path, st, scrub)
            except OSError:
                return None, _size(path, st, scrub)
        return None, None
    if stat.S_ISLNK(st.st_mode):
        if os.path.isfile(path):
            st = os.stat(path)
        else:
            try:
                return [_link_text(path, folder, scrub)], _size(path, st, scrub)
            except OSError:
                return None, _size(path, st, scrub)
    if not stat.S_ISREG(st.st_mode) or _size(path, st, scrub) > DIFF_READ_CAP:
        return None, _size(path, st, scrub)
    try:
        raw = path.read_bytes()
        return raw.decode("utf-8").splitlines(keepends=True), _size(path, st, scrub)
    except (OSError, UnicodeDecodeError):
        return None, _size(path, st, scrub)


def _diff(ref: Path, ref_root: Path | None, other: Path, other_root: Path | None, ignore: list[str],
          scrub: HomeScrubber) -> dict:
    """Unified diffs between two copies of a skill, file by file, over the files their variant hashes cover."""
    ref_rels, _ = file_set(ref, ignore, ref_root)
    other_rels, _ = file_set(other, ignore, other_root)
    out_files = []
    used = 0
    truncated = False
    for rel in sorted(set(ref_rels) | set(other_rels)):
        a_lines, a_size = _read_for_diff(ref / rel, ref, scrub) if rel in ref_rels else (None, None)
        b_lines, b_size = _read_for_diff(other / rel, other, scrub) if rel in other_rels else (None, None)
        entry = {"path": scrub.text(rel), "status": "", "lines": []}
        if rel not in other_rels:
            entry["status"] = "removed"
        elif rel not in ref_rels:
            entry["status"] = "added"
        too_long = len(a_lines or []) > DIFF_INPUT_LINES or len(b_lines or []) > DIFF_INPUT_LINES
        if (rel in ref_rels and a_lines is None) or (rel in other_rels and b_lines is None) or too_long:
            if a_size == b_size and _inside(ref / rel, ref) and _inside(other / rel, other) \
                    and _same_bytes(ref / rel, other / rel):
                entry["status"] = "same"
            else:
                entry["status"] = entry["status"] or ("changed" if too_long and a_lines is not None
                                                      and b_lines is not None else "binary")
                entry["sizes"] = [a_size, b_size]
            out_files.append(entry)
            continue
        if used >= DIFF_LINES_CAP:  # no room left: say whether it differs, without running difflib
            entry["status"] = entry["status"] or ("same" if a_lines == b_lines else "changed")
            if entry["status"] != "same":
                truncated = True
                entry["truncated"] = True
            out_files.append(entry)
            continue
        lines = list(difflib.unified_diff(a_lines or [], b_lines or [], fromfile=f"reference/{rel}",
                                          tofile=f"copy/{rel}", n=3))
        if not lines and rel in ref_rels and rel in other_rels \
                and _link_target(ref / rel) != _link_target(other / rel):
            # Two links whose targets differ but read the same once withheld: still a change.
            lines = [f"--- reference/{rel}\n", f"+++ copy/{rel}\n", "@@ -1 +1 @@\n",
                     "-" + (a_lines or [""])[0], "+" + (b_lines or [""])[0]]
        if not lines:
            entry["status"] = "same"
            out_files.append(entry)
            continue
        entry["status"] = entry["status"] or "changed"
        room = DIFF_LINES_CAP - used  # above zero: a full diff skipped difflib above
        if len(lines) > room:
            truncated = True
            entry["truncated"] = True
            lines = lines[:room]
        entry["lines"] = [scrub.text(line.rstrip("\n")) for line in lines]
        used += len(entry["lines"])
        out_files.append(entry)
    return {"files": out_files, "truncated": truncated}


def _same_bytes(a: Path, b: Path) -> bool:
    try:
        return filecmp.cmp(a, b, shallow=False)  # reads in blocks, not whole files
    except OSError:
        return False
