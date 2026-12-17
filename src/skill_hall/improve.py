"""`skill-hall improve`: tools that improve skills propose; only `skill-hall eval --candidate` accepts.

A proposer is any program that turns a skill into a new version of it: Microsoft's SkillOpt, a team's own improvement
loop, a person with an editor. skill-hall gives it a scratch copy of the skill folder and nothing else of yours (no
spec, no held-out prompts, no other skill), takes back the folder it leaves, and checks the result before anything
judges it:

  - it is still the same skill: SKILL.md parses, and its name is unchanged;
  - it leaves the skill's evals/ exactly as they were (the frozen-evaluator rule: the evals that judge a change must
    not move with it), and adds no symlink;
  - it is a change at all.

The candidate is kept under $XDG_STATE_HOME/skill-hall/improve/<skill>/<time>/ with proposal.json (the proposer, the
hashes of the version in use and the candidate folder, what the proposer said about its own result; never its log
or any prompt). A proposer's own claim, such as SkillOpt's "accepted", is recorded as a claim and decides nothing.

`improve apply` copies a candidate over the skill only when an eval record says `accept` for exactly that candidate
folder (`versions.candidate_folder_sha256`) against exactly the version in use now (`versions.current_sha256`).

Proposers:
  file      a candidate made elsewhere: --candidate PATH (a SKILL.md or its folder)
  skillopt  SkillOpt's skillopt-sleep `run`, on the scratch copy (--target-skill-path), in the scratch folder, so its
            staging stays there; skill-hall reads the proposed SKILL.md from the staging manifest
  command   any program: --command, or a proposer named in proposers.yaml beside the configuration file. It runs in
            the scratch folder with SKILL_HALL_SKILL_DIR (the copy, which it may edit in place) and SKILL_HALL_OUT (an
            empty folder; a SKILL.md written there, with any other files, replaces the copy) in its environment, and
            {skill_dir} and {out} in its arguments are replaced by the same paths.
"""

from __future__ import annotations

import hashlib
import json
import os
import re
import shlex
import shutil
import subprocess
import tempfile
from dataclasses import dataclass, field
from datetime import datetime, timedelta, timezone
from pathlib import Path

import yaml

from . import __version__
from .library import front_matter
from .paths import expand_user_path

SCHEMA = "skill-hall/proposal@0"
BUILTIN = ("file", "skillopt", "command")
PROPOSER_TIMEOUT = 4 * 3600
KEEP_TRIES = 60  # seconds a new proposal may move forward past folders already taken
_NAME = re.compile(r"[a-z0-9][a-z0-9-]{0,63}")
SKILLOPT_DEFAULT = ("skillopt-sleep",)
# skillopt-sleep flags that would let it write outside the scratch copy, or adopt its own result
SKILLOPT_REFUSED = ("--auto-adopt", "--target-skill-path", "--project", "--skill-root")


class ImproveError(Exception):
    """A proposal cannot be made or applied; the command exits 2 and nothing is changed."""


@dataclass
class Proposer:
    name: str
    kind: str  # file, skillopt or command
    argv: list[str] = field(default_factory=list)
    candidate: Path | None = None  # kind file


def folder_sha256(folder: Path) -> str:
    """One hash over every file of a skill folder (relative path and content): the same as `eval` records."""
    h = hashlib.sha256()
    for path in sorted(p for p in folder.rglob("*") if p.is_file() and not p.is_symlink()):
        h.update(path.relative_to(folder).as_posix().encode() + b"\0" + path.read_bytes() + b"\0")
    return h.hexdigest()


def file_sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def _evals_sha256(folder: Path) -> str | None:
    evals = [p for p in folder.iterdir() if p.is_dir() and p.name.lower() == "evals"] if folder.is_dir() else []
    return "".join(folder_sha256(e) + e.name for e in sorted(evals)) or None


def skill_name(folder: Path) -> str:
    meta = front_matter(folder / "SKILL.md")
    name = meta.get("name") if meta else None
    if not isinstance(name, str) or not name.strip():
        raise ImproveError(f"{folder / 'SKILL.md'} has no front matter with a name")
    return name.strip()


def proposers_file(config_file: Path) -> Path:
    return config_file.parent / "proposers.yaml"


def load_proposers(path: Path) -> dict[str, list[str]]:
    """Named command proposers: `proposers: {name: {command: [argv...]}}`. A missing file is none."""
    if not path.is_file():
        return {}
    try:
        data = yaml.safe_load(path.read_text(encoding="utf-8")) or {}
    except (OSError, UnicodeDecodeError, yaml.YAMLError) as exc:
        raise ImproveError(f"cannot read {path.name}: {exc}") from exc
    except (ValueError, RecursionError) as exc:  # YAML Python cannot build: an impossible date, nesting too deep
        raise ImproveError(f"cannot read {path.name}: {exc.__class__.__name__}") from exc
    if not isinstance(data, dict) or set(data) - {"proposers"}:
        raise ImproveError(f"{path.name} holds one key, proposers")
    given = data.get("proposers") or {}
    if not isinstance(given, dict):
        raise ImproveError(f"{path.name}: proposers is a mapping of names to commands")
    found = {}
    for name, entry in given.items():
        if not isinstance(name, str) or not _NAME.fullmatch(name) or name in BUILTIN:
            raise ImproveError(f"{path.name}: proposer name {name!r} must be lowercase letters, digits and hyphens, "
                               f"and not one of {', '.join(BUILTIN)}")
        argv = entry.get("command") if isinstance(entry, dict) else None
        if isinstance(argv, str):
            try:
                argv = shlex.split(argv)
            except ValueError as exc:  # an unclosed quote
                raise ImproveError(f"{path.name}: proposer {name}'s command does not split into words: {exc}") \
                    from None
        if not (isinstance(argv, list) and argv and all(isinstance(a, str) and a for a in argv)) \
                or set(entry) - {"command"}:
            raise ImproveError(f"{path.name}: proposer {name} needs command: a list of arguments, and nothing else")
        found[name] = argv
    return found


def resolve_proposer(name: str, *, command: str | None, candidate: Path | None, extra: list[str],
                     named: dict[str, list[str]], skillopt: str | None) -> Proposer:
    if name == "file":
        if candidate is None:
            raise ImproveError("--proposer file needs --candidate PATH (a SKILL.md or its folder)")
        return Proposer("file", "file", candidate=candidate)
    if candidate is not None:
        raise ImproveError("--candidate goes with --proposer file")
    if name == "skillopt":
        for arg in extra:
            if arg.split("=", 1)[0] in SKILLOPT_REFUSED:
                raise ImproveError(f"{arg.split('=', 1)[0]} is skill-hall's to set for skillopt-sleep: it works on "
                                   "the scratch copy and never adopts its own result")
        base = shlex.split(skillopt) if skillopt else list(SKILLOPT_DEFAULT)
        return Proposer("skillopt", "skillopt", argv=base + ["run", "--json", *extra])
    if name == "command":
        if not command:
            raise ImproveError("--proposer command needs --command 'PROGRAM ARGS...'")
        return Proposer("command", "command", argv=shlex.split(command) + extra)
    if command:
        raise ImproveError("--command goes with --proposer command")
    if name in named:
        return Proposer(name, "command", argv=named[name] + extra)
    raise ImproveError(f"no proposer {name!r}: use {', '.join(BUILTIN)}, or name one in proposers.yaml")


def _clean_env(env: dict[str, str]) -> dict[str, str]:
    """The proposer's environment: the caller's, without skill-hall's own variables."""
    return {k: v for k, v in env.items() if not k.startswith("SKILL_HALL_")}


def _run(argv: list[str], cwd: Path, env: dict[str, str], log: Path, timeout: int) -> subprocess.CompletedProcess:
    try:
        with open(log, "wb") as err:
            return subprocess.run(argv, cwd=cwd, env=env, stdout=subprocess.PIPE, stderr=err, timeout=timeout,
                                  check=False)
    except FileNotFoundError as exc:
        raise ImproveError(f"the proposer {argv[0]} is not installed or not on PATH") from exc
    except subprocess.TimeoutExpired as exc:
        raise ImproveError(f"the proposer ran past {timeout} seconds and was stopped") from exc


def _skillopt_candidate(stdout: bytes, copy_md: Path) -> tuple[str, dict]:
    """The proposed SKILL.md from skillopt-sleep's --json report and staging manifest, and its claim."""
    text = stdout.decode("utf-8", errors="replace")
    report = None
    for found in re.finditer(r"(?m)^\{", text):  # the report is printed indented, after any progress lines
        try:
            candidate, _ = json.JSONDecoder().raw_decode(text[found.start():])
        except ValueError:
            continue
        if isinstance(candidate, dict):
            report = candidate
    if report is None:
        raise ImproveError("skillopt-sleep did not print its --json report")
    claim = {k: report.get(k) for k in ("accepted", "gate_action", "baseline", "candidate", "n_tasks",
                                        "n_accepted_edits", "n_rejected_edits", "no_edits_reason")}
    staging = report.get("staging_dir") or ""
    if not staging:
        why = report.get("no_edits_reason") or report.get("gate_action") or "no reason given"
        raise ImproveError(f"skillopt-sleep staged no new version ({why}; {report.get('n_tasks', 0)} task(s) mined)")
    manifest_path = Path(staging) / "manifest.json"
    try:
        manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    except (OSError, ValueError) as exc:
        raise ImproveError("skillopt-sleep's staging has no readable manifest.json") from exc
    target = os.path.realpath(copy_md)
    chosen = None
    for row in manifest.get("skills") or []:
        if os.path.realpath(row.get("live_realpath") or row.get("live_path") or "") == target:
            chosen = row.get("proposed_file")
    legacy = (manifest.get("legacy") or {}).get("skill")
    if chosen is None and legacy and os.path.realpath(legacy.get("live_realpath") or legacy.get("live_path") or "") \
            == target:
        chosen = legacy.get("proposed_file")
    if not chosen or "/" in chosen or "\\" in chosen or chosen.startswith("."):
        raise ImproveError("skillopt-sleep staged nothing for this skill")
    proposed = Path(staging) / chosen
    if proposed.is_symlink() or not proposed.is_file():
        raise ImproveError(f"skillopt-sleep's staged {chosen} is missing")
    return proposed.read_text(encoding="utf-8"), claim


def _evals_of(folder: Path) -> list[Path]:
    return [p for p in folder.iterdir() if p.name.lower() == "evals"] if folder.is_dir() else []


def _copy_skill(src: Path, dst: Path, without_evals: bool = False) -> None:
    top = str(src)

    def ignore(folder: str, names: list[str]) -> list[str]:
        for n in names:
            if os.path.islink(os.path.join(folder, n)):
                raise ImproveError(f"{os.path.join(folder, n)} is a symlink; a skill folder holds real files")
        return [n for n in names if without_evals and folder == top and n.lower() == "evals"]
    shutil.copytree(src, dst, ignore=ignore)


def _restore_evals(original: Path, copy: Path) -> None:
    """Put the skill's own evals/ back into the copy, exactly, whatever the proposer left there."""
    for folder in _evals_of(copy):
        if folder.is_dir() and not folder.is_symlink():
            shutil.rmtree(folder)
        else:
            folder.unlink()
    for folder in _evals_of(original):
        _copy_skill(folder, copy / folder.name)


def validate_candidate(current: Path, candidate: Path) -> list[str]:
    """Why the candidate cannot be judged as a new version of current (empty when it can)."""
    problems = []
    if not (candidate / "SKILL.md").is_file():
        return ["the candidate has no SKILL.md"]
    for path in candidate.rglob("*"):
        if path.is_symlink():
            problems.append(f"the candidate holds a symlink, {path.relative_to(candidate)}")
    try:
        new_name = skill_name(candidate)
    except ImproveError:
        return problems + ["the candidate's SKILL.md has no front matter with a name"]
    if new_name != skill_name(current):
        problems.append(f"the candidate is named {new_name!r}, not {skill_name(current)!r}: a new version keeps the "
                        "skill's name")
    if _evals_sha256(current) != _evals_sha256(candidate):
        problems.append("the candidate changes the skill's evals/; the evals that judge a change must not move with "
                        "it (re-anchor them in a change of their own)")
    if folder_sha256(candidate) == folder_sha256(current):
        problems.append("the candidate is the version in use, unchanged")
    return problems


def _new_keep_folder(parent: Path, stamp: datetime) -> tuple[Path, datetime]:
    """A new folder for one proposal, named by its second (the id the page shows). A second proposal of the same
    skill in the same second, or a folder an earlier failed run left, takes the next free second instead."""
    parent.mkdir(parents=True, exist_ok=True)
    for _ in range(KEEP_TRIES):
        keep = parent / stamp.strftime("%Y-%m-%dT%H-%M-%SZ")
        try:
            keep.mkdir()
        except FileExistsError:
            stamp += timedelta(seconds=1)
            continue
        return keep, stamp
    raise ImproveError(f"{parent} has a proposal folder for each of the next {KEEP_TRIES} seconds; try again later")


def propose(skill_dir: Path, proposer: Proposer, state: Path, env: dict[str, str],
            timeout: int = PROPOSER_TIMEOUT, now: datetime | None = None) -> tuple[Path, dict]:
    """Run one proposer on a scratch copy of skill_dir; keep and check its candidate. Returns (folder, record)."""
    skill_dir = skill_dir.resolve()
    if not (skill_dir / "SKILL.md").is_file():
        raise ImproveError(f"{skill_dir} holds no SKILL.md")
    name = skill_name(skill_dir)
    stamp = (now or datetime.now(timezone.utc)).replace(microsecond=0)
    keep, stamp = _new_keep_folder(state / "improve" / re.sub(r"[^A-Za-z0-9._-]", "_", name), stamp)
    claim: dict = {}
    with tempfile.TemporaryDirectory(prefix="skill-hall-improve.") as scratch_raw:
        scratch = Path(scratch_raw)
        copy = scratch / "skill" / name  # skillopt-sleep wants <name>/SKILL.md
        out = scratch / "out"
        out.mkdir()
        # The proposer never sees the evals that will judge its candidate: they are left out of its copy and put
        # back, unchanged, afterwards.
        _copy_skill(skill_dir, copy, without_evals=proposer.kind != "file")
        run_env = _clean_env(env)
        log = keep / "proposer.log"
        if proposer.kind == "file":
            given = proposer.candidate.resolve()
            if given.is_file() and given.name == "SKILL.md":
                shutil.copyfile(given, copy / "SKILL.md")  # a new SKILL.md; the skill's other files stay
            elif (given / "SKILL.md").is_file():
                shutil.rmtree(copy)
                _copy_skill(given, copy)  # a whole new folder
            else:
                raise ImproveError(f"{proposer.candidate} is not a SKILL.md or a folder holding one")
        elif proposer.kind == "skillopt":
            argv = proposer.argv + ["--target-skill-path", str(copy / "SKILL.md")]
            done = _run(argv, scratch, run_env, log, timeout)
            if done.returncode != 0:
                raise ImproveError(f"skillopt-sleep exited {done.returncode}; its log is in {log}")
            text, claim = _skillopt_candidate(done.stdout, copy / "SKILL.md")
            (copy / "SKILL.md").write_text(text, encoding="utf-8")
        else:
            argv = [a.replace("{skill_dir}", str(copy)).replace("{out}", str(out)) for a in proposer.argv]
            run_env.update({"SKILL_HALL_SKILL_DIR": str(copy), "SKILL_HALL_OUT": str(out)})
            done = _run(argv, scratch, run_env, log, timeout)
            if done.returncode != 0:
                raise ImproveError(f"the proposer {proposer.name} exited {done.returncode}; its log is in {log}")
            if (out / "SKILL.md").exists() or (out / "SKILL.md").is_symlink():
                shutil.rmtree(copy, ignore_errors=True)
                _copy_skill(out, copy)
        if copy.is_symlink() or not copy.is_dir():
            raise ImproveError("the proposer removed the skill folder")
        if proposer.kind != "file":
            _restore_evals(skill_dir, copy)
        problems = validate_candidate(skill_dir, copy)
        if problems:
            raise ImproveError("the candidate cannot be judged: " + "; ".join(problems))
        candidate = keep / "candidate" / name
        _copy_skill(copy, candidate)
    record = {
        "schema": SCHEMA,
        "tool": {"name": "skill-hall", "version": __version__},
        "generated_at": stamp.isoformat().replace("+00:00", "Z"),
        "skill": name,
        "proposer": {"name": proposer.name, "kind": proposer.kind},
        "versions": {"current_sha256": file_sha256(skill_dir / "SKILL.md"),
                     "current_folder_sha256": folder_sha256(skill_dir),
                     "candidate_sha256": file_sha256(candidate / "SKILL.md"),
                     "candidate_folder_sha256": folder_sha256(candidate)},
        "proposer_claim": claim or None,
        "accepted_by": "skill-hall eval --candidate only",
    }
    (keep / "proposal.json").write_text(json.dumps(record, indent=2) + "\n", encoding="utf-8")
    return candidate, record


def accepting_record(eval_dir: Path, skill: str, candidate_folder_sha: str, current_sha: str) -> Path | None:
    """The newest new-version eval record that accepts exactly this candidate against exactly this version in use."""
    folder = eval_dir / re.sub(r"[^A-Za-z0-9._-]", "_", skill)[:128]
    if not folder.is_dir():
        return None
    for path in sorted(folder.glob("*.json"), reverse=True):
        try:
            rec = json.loads(path.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            continue
        versions = rec.get("versions") or {}
        result = rec.get("result") if isinstance(rec.get("result"), dict) else {}
        if rec.get("kind") == "new-version" and rec.get("skill") == skill and result.get("decision") == "accept" \
                and versions.get("candidate_folder_sha256") == candidate_folder_sha \
                and versions.get("current_sha256") == current_sha:
            return path
    return None


def apply(candidate: Path, skill_dir: Path, eval_dir: Path) -> Path:
    """Copy an accepted candidate over skill_dir. Returns the accepting record. Refuses anything not accepted."""
    candidate = candidate.parent if candidate.name == "SKILL.md" else candidate
    skill_dir = skill_dir.resolve()
    problems = validate_candidate(skill_dir, candidate)
    if problems:
        raise ImproveError("; ".join(problems))
    name = skill_name(skill_dir)
    found = accepting_record(eval_dir, name, folder_sha256(candidate), file_sha256(skill_dir / "SKILL.md"))
    if found is None:
        raise ImproveError(f"no eval record accepts this candidate against the {name} in use now: run `skill-hall eval "
                           f"SPEC --candidate {candidate / 'SKILL.md'}` first (only an accept applies, and only for "
                           "the exact files it judged)")
    with tempfile.TemporaryDirectory(prefix=".skill-hall-apply.", dir=skill_dir.parent) as tmp:
        staged = Path(tmp) / skill_dir.name
        _copy_skill(candidate, staged)
        old = Path(tmp) / "previous"
        os.rename(skill_dir, old)
        try:
            os.rename(staged, skill_dir)
        except OSError:
            os.rename(old, skill_dir)
            raise
    return found


# ------------------------------------------------------------------------------------------------- the web view

PROPOSALS_SHOWN = 200
BUILTIN_ABOUT = {
    "file": "a candidate made elsewhere: --candidate PATH",
    "skillopt": "SkillOpt's skillopt-sleep run, on a scratch copy",
    "command": "any program: --command 'PROGRAM ARGS...'",
}


def _eval_of(eval_dir: Path, skill: str, candidate_folder_sha: str | None) -> dict | None:
    """The newest new-version record that judged exactly this candidate folder: its id (the file name) and decision."""
    folder = eval_dir / re.sub(r"[^A-Za-z0-9._-]", "_", skill)[:128]
    if not candidate_folder_sha or not folder.is_dir():
        return None
    for path in sorted(folder.glob("*.json"), reverse=True):
        try:
            rec = json.loads(path.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            continue
        if not isinstance(rec, dict) or rec.get("kind") != "new-version" or rec.get("skill") != skill:
            continue
        versions = rec.get("versions") if isinstance(rec.get("versions"), dict) else {}
        if versions.get("candidate_folder_sha256") != candidate_folder_sha:
            continue
        result = rec.get("result") if isinstance(rec.get("result"), dict) else {}
        decision = result.get("decision")
        return {"id": path.stem, "decision": decision if isinstance(decision, str) else None,
                "against_sha256": versions.get("current_sha256") if isinstance(versions.get("current_sha256"), str)
                else None}
    return None


def improve_view(state: Path, config_file: Path) -> dict:
    """What the local view's Improve page shows: the proposers (built in, and those named in proposers.yaml, by name
    only: their command lines stay on this machine) and the proposals kept under the state folder, newest first, each
    with the decision of the newest new-version eval of exactly its candidate. A proposer's own claim is not shown as a
    result: only an eval accepts. The local view only."""
    proposers = [{"name": n, "kind": n, "builtin": True, "about": BUILTIN_ABOUT[n]} for n in BUILTIN]
    problem = None
    try:
        named = load_proposers(proposers_file(config_file))
    except ImproveError as exc:
        named, problem = {}, str(exc)
    proposers += [{"name": n, "kind": "command", "builtin": False, "about": "named in proposers.yaml"}
                  for n in sorted(named)]
    found = []
    root = state / "improve"
    for path in sorted(root.glob("*/*/proposal.json")) if root.is_dir() else []:
        try:
            rec = json.loads(path.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            continue
        if not isinstance(rec, dict) or rec.get("schema") != SCHEMA or not isinstance(rec.get("skill"), str):
            continue
        versions = rec.get("versions") if isinstance(rec.get("versions"), dict) else {}
        proposer = rec.get("proposer") if isinstance(rec.get("proposer"), dict) else {}
        made_from = versions.get("current_sha256") if isinstance(versions.get("current_sha256"), str) else None
        judged = _eval_of(eval_dir_of(state), rec["skill"], versions.get("candidate_folder_sha256"))
        if judged is None:
            status = "not-evaluated"
        elif judged["decision"] == "accept" and judged["against_sha256"] == made_from:
            status = "accepted"
        else:
            status = "not-accepted"
        found.append({
            "id": f"{path.parent.parent.name}/{path.parent.name}",
            "skill": rec["skill"],
            "generated_at": rec.get("generated_at") if isinstance(rec.get("generated_at"), str) else None,
            "proposer": {"name": proposer.get("name") if isinstance(proposer.get("name"), str) else None,
                         "kind": proposer.get("kind") if isinstance(proposer.get("kind"), str) else None},
            "claimed": bool(rec.get("proposer_claim")),
            "status": status,
            "judged": judged and {"id": judged["id"], "decision": judged["decision"]},
            "made_from_sha256": made_from,
        })
    found.sort(key=lambda p: (p["generated_at"] or "", p["id"]), reverse=True)
    return {"proposers": proposers, "proposers_error": problem, "proposals": found[:PROPOSALS_SHOWN],
            "proposals_total": len(found)}


def eval_dir_of(state: Path) -> Path:
    return state / "eval"


PROPOSAL_ID = re.compile(r"[A-Za-z0-9._-]{1,128}/\d{4}-\d\d-\d\dT\d\d-\d\d-\d\dZ")
# The roles of agent-tool folders whose copies are not the user's to change: a plugin's, the app's own, or a copy
# claude.ai keeps in step (catalog.py, agents.py).
NOT_YOURS = ("plugin", "builtin", "synced")


def apply_targets(catalog: dict, skill: str, made_from: str | None, home: Path) -> list[Path]:
    """The copies of a skill an accepted proposal may be applied to: each copy of that name whose SKILL.md is still
    the version the proposal was made from, in a configured source or a folder of the user's own (never a plugin's,
    a built-in or a synced copy). The catalog writes paths from ~; they are read against home."""
    if not made_from:
        return []
    roles = {str(f["path"]): f.get("role") for t in catalog.get("agent_tools", []) for f in t.get("folders", [])}
    out = []
    for inst in catalog.get("instances", []):
        if inst.get("name") != skill:
            continue
        reached = [roles.get(str(r.get("via"))) for r in inst.get("reached_by", [])]
        if not inst.get("sources") and (not reached or any(role in NOT_YOURS for role in reached)):
            continue
        folder = expand_user_path(str(inst["path"]), home)
        if folder is None:
            continue
        try:
            if folder.is_symlink() or file_sha256(folder / "SKILL.md") != made_from:
                continue
        except OSError:
            continue
        out.append(folder)
    return sorted(set(out), key=str)


def apply_proposal(state: Path, catalog: dict, proposal_id: object, home: Path) -> tuple[str, Path, Path]:
    """Apply a kept proposal from the page: its candidate over the one copy of the skill that is still the version it
    was made from, through apply() (so only an eval's accept of exactly those files lets it through). Returns (skill,
    the folder written, the accepting record). ImproveError when anything is not exactly so."""
    if not isinstance(proposal_id, str) or not PROPOSAL_ID.fullmatch(proposal_id):
        raise ImproveError("proposal: the id of a kept proposal, as the Improve page shows it")
    folder = state / "improve" / proposal_id
    try:
        rec = json.loads((folder / "proposal.json").read_text(encoding="utf-8"))
    except (OSError, ValueError):
        raise ImproveError("there is no such proposal") from None
    skill = rec.get("skill") if isinstance(rec, dict) else None
    if not isinstance(skill, str) or rec.get("schema") != SCHEMA:
        raise ImproveError("there is no such proposal")
    versions = rec.get("versions") if isinstance(rec.get("versions"), dict) else {}
    targets = apply_targets(catalog, skill, versions.get("current_sha256"), home)
    if not targets:
        raise ImproveError(f"no copy of {skill} is still the version this proposal was made from")
    if len(targets) > 1:
        raise ImproveError(f"{len(targets)} copies of {skill} are the version this proposal was made from: apply it "
                           "to one from a terminal with skill-hall improve apply")
    candidate = folder / "candidate" / skill
    found = apply(candidate, targets[0], eval_dir_of(state))
    return skill, targets[0], found
