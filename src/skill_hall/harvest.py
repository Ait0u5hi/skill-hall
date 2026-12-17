"""Real prompts as eval tasks, kept private: `skill-hall harvest` and `skill-hall snag --problem`.

A with/without test is only as good as its prompts. Invented prompts miss how people really ask, so this module reads
the prompts that really led to a skill running, from the agent tool's own session files on this machine, and writes
them as tasks into a private spec: one per skill, in the state folder, readable by this user only.

Real prompts are private by default and stay that way:
- the spec is written only under $XDG_STATE_HOME/skill-hall/private-evals/ (or a folder given with --out that is not
  inside a git work tree), with mode 600 in a folder of mode 700;
- a prompt that looks like it holds a secret (a key, a token, a private key block) is left out, and the home folder's
  path is written as `~`;
- the eval record (evaluate.py) keeps numbers and task names only, never prompts, so a result can be shared and the
  spec cannot be rebuilt from it.

A snag is a problem someone hit with a skill. `skill-hall snag SKILL --problem TEXT` adds it to the same spec as a
task: the prompt (given, or the last real prompt that ran the skill) and an expected outcome that says the
answer must not have that problem. The next with/without test or new-version test then checks for it.

Sources read: Claude Code's session files (~/.claude/projects/<project>/<session>.jsonl), whose layout is observed,
not documented: a person's prompt is a `user` line whose `message.content` is text and whose `origin.kind` is "human"
(or absent, in older files) and is not marked `isMeta` or `textNotTyped`; the model's skill call is an `assistant`
line holding a `tool_use` named Skill; a typed `/name args` command is a user line holding `<command-name>/name` and
`<command-args>args`.
"""

from __future__ import annotations

import hashlib
import json
import os
import re
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Iterable, Iterator

import yaml

MAX_PROMPT = 4000  # characters: a longer prompt is usually pasted material, not a request
MIN_PROMPT = 12
_SECRET = re.compile(
    r"(-----BEGIN [A-Z ]*PRIVATE KEY-----|\bgh[pousr]_[A-Za-z0-9]{20,}|\bgithub_pat_[A-Za-z0-9_]{20,}|"
    r"\bsk-[A-Za-z0-9_-]{20,}|\bAKIA[0-9A-Z]{16}\b|\bxox[abpr]-[A-Za-z0-9-]{10,}|\bAIza[0-9A-Za-z_-]{30,}|"
    r"(?i:password|passwd|secret|api[_-]?key|token)\s*[:=]\s*\S{6,})")
# A prompt that points at a file on this machine: the eval's empty working folder will not have it.
_LOCAL_FILE = re.compile(r"(?:^|[\s'\"(`])(?:~|\$HOME|/home/[^/\s]+|/Users/[^/\s]+|/tmp|/var|/mnt|/srv)/\S")
_CMD_NAME = re.compile(r"<command-name>/?([^<\s]+)</command-name>")
_CMD_ARGS = re.compile(r"<command-args>(.*?)</command-args>", re.S)
# A later prompt in a session that leans on what came before: the eval's fresh session cannot know what "that" was.
_REPLIES = {"ok", "okay", "yes", "yeah", "yep", "no", "nope", "sure", "great", "cool", "alright", "right", "hmm",
            "perfect", "thanks", "thank", "you", "good", "nice", "fine", "awesome"}  # dropped, then the rest is read
_CONTINUES = {"well", "and", "but", "also", "so", "then", "now", "instead", "plus"}  # opens a continuation
_POINTERS = {"it", "its", "this", "that", "these", "those", "them", "they", "their", "there", "above", "same", "again",
             "previous", "earlier", "instead", "one", "ones", "rest", "both"}
_WORD = re.compile(r"[a-z']+")
SHORT_WORDS = 5  # a later prompt this short names no task of its own
POINTER_WORDS = 12  # a later prompt this short that points back ("fix that", "do the same for them") leans


def leans_on_earlier(prompt: str) -> bool:
    """Whether a prompt that came after others in its session reads as a follow-up that makes no sense alone. Replies
    such as "thanks" or "ok" at the start are dropped first; then it leans when it opens a continuation ("well",
    "and", "also"), is a few words only, or is short and points back ("that", "them", "again"). A heuristic: it reads
    the words only."""
    words = _WORD.findall(prompt.lower())
    while words and words[0] in _REPLIES:
        words = words[1:]
    if not words or words[0] in _CONTINUES or len(words) < SHORT_WORDS:
        return True
    return len(words) < POINTER_WORDS and any(w in _POINTERS for w in words)


HEADER = ("# PRIVATE: real prompts from your own agent sessions, written by skill-hall. Keep this file out of every\n"
          "# repository and never publish it. Eval records keep numbers and task names only.\n")


class HarvestError(Exception):
    """A problem the person can fix: the message says what to do."""


@dataclass(frozen=True)
class Found:
    skill: str
    prompt: str
    invoked_by: str  # "model" or "user"
    ts: str  # when the skill ran, as written in the session file
    follow_up: bool = False  # the session had earlier prompts, so this one may lean on them

    @property
    def leans(self) -> bool:
        """A follow-up that reads as if it needs the earlier turns (leans_on_earlier)."""
        return self.follow_up and leans_on_earlier(self.prompt)


def private_dir(state: Path) -> Path:
    return state / "private-evals"


def _text(content: object) -> str | None:
    if isinstance(content, str):
        return content
    if isinstance(content, list):
        parts = [p.get("text") for p in content if isinstance(p, dict)]
        if any(isinstance(p, dict) and p.get("type") == "tool_result" for p in content):
            return None
        texts = [t for t in parts if isinstance(t, str)]
        return "\n".join(texts) if texts else None
    return None


def _human(line: dict) -> bool:
    if line.get("type") != "user" or line.get("isMeta") or line.get("textNotTyped") or line.get("isSidechain"):
        return False
    origin = line.get("origin")
    return origin is None or (isinstance(origin, dict) and origin.get("kind") == "human")


def session_files(home: Path, since: datetime | None) -> list[Path]:
    root = home / ".claude" / "projects"
    if not root.is_dir():
        return []
    out = []
    for path in root.glob("*/*.jsonl"):
        try:
            if since is None or datetime.fromtimestamp(path.stat().st_mtime, timezone.utc) >= since:
                out.append(path)
        except OSError:
            continue
    return sorted(out, key=lambda p: (p.stat().st_mtime, str(p)))


def runs_in(path: Path, skill: str) -> Iterator[Found]:
    """Each run of the skill in one session file, with the prompt that led to it."""
    last_prompt: str | None = None
    prompts_seen = 0  # a person's prompts read so far in the session, the last one included
    try:
        fh = path.open("r", encoding="utf-8", errors="replace")
    except OSError:
        return
    with fh:
        for raw in fh:
            try:
                line = json.loads(raw)
            except ValueError:
                continue
            if not isinstance(line, dict):
                continue
            message = line.get("message") if isinstance(line.get("message"), dict) else {}
            ts = line.get("timestamp") if isinstance(line.get("timestamp"), str) else ""
            if _human(line):
                text = _text(message.get("content"))
                if text is None:
                    continue
                name = _CMD_NAME.search(text)
                if name:
                    args = _CMD_ARGS.search(text)
                    typed = args.group(1).strip() if args else ""
                    prompts_seen += 1
                    if _same(name.group(1), skill) and typed:
                        yield Found(skill, typed, "user", ts, prompts_seen > 1)
                    last_prompt = typed or None
                elif not text.lstrip().startswith("<"):
                    prompts_seen += 1
                    last_prompt = text.strip()
            elif line.get("type") == "assistant":
                for part in message.get("content") or []:
                    if (isinstance(part, dict) and part.get("type") == "tool_use" and part.get("name") == "Skill"
                            and isinstance(part.get("input"), dict) and _same(part["input"].get("skill"), skill)
                            and last_prompt):
                        yield Found(skill, last_prompt, "model", ts, prompts_seen > 1)


def _same(name: object, skill: str) -> bool:
    """`plugin:skill` and `skill` both name the skill; a typed name may lead with a slash."""
    if not isinstance(name, str):
        return False
    name = name.strip().lstrip("/")
    return name == skill or name.split(":")[-1] == skill


def clean(prompt: str, home: Path, allow_files: bool = False) -> str | None:
    """The prompt as it may be kept, or None to leave it out: too short or long, holding what looks like a secret, or
    (unless allow_files) pointing at a file on this machine, which the eval's empty folder does not have. The home
    folder's path becomes `~`."""
    text = prompt.strip()
    if not MIN_PROMPT <= len(text) <= MAX_PROMPT or _SECRET.search(text):
        return None
    if not allow_files and (_LOCAL_FILE.search(" " + text) or str(home) in text):
        return None
    home_s = str(home)
    if len(home_s) > 1:
        text = text.replace(home_s, "~")
    return text


def harvest(home: Path, skill: str, days: int | None = 90, now: datetime | None = None) -> list[Found]:
    """Every kept run of the skill, oldest first, one per distinct prompt. Found.leans marks the follow-ups that read
    as if they need the earlier turns; `skill-hall harvest` leaves those out unless asked."""
    now = now or datetime.now(timezone.utc)
    since = now - timedelta(days=days) if days else None
    seen: set[str] = set()
    out = []
    for path in session_files(home, since):
        for found in runs_in(path, skill):
            text = clean(found.prompt, home)
            if text is None:
                continue
            key = _key(text)
            if key in seen:
                continue
            seen.add(key)
            out.append(Found(found.skill, text, found.invoked_by, found.ts, found.follow_up))
    return out


def _key(prompt: str) -> str:
    return hashlib.sha256(" ".join(prompt.split()).lower().encode("utf-8")).hexdigest()[:16]


# The private spec.

def inside_git(path: Path) -> bool:
    here = path.resolve()
    for folder in (here, *here.parents):
        if (folder / ".git").exists():
            return True
    return False


def spec_path(state: Path, skill: str, out: Path | None = None) -> Path:
    folder = out if out is not None else private_dir(state)
    if inside_git(folder if folder.exists() else folder.parent):
        raise HarvestError(f"{folder} is inside a git work tree: real prompts are never written into a repository. "
                           "Leave out --out to use the private folder in the state folder.")
    if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9._:-]{0,127}", skill):
        raise HarvestError(f"{skill!r} is not a skill name")
    return folder / f"{skill.replace(':', '--')}.eval.yaml"


def skill_md_for(home: Path, skill: str) -> Path | None:
    for folder in (home / ".claude" / "skills", home / ".agents" / "skills"):
        path = folder / skill.split(":")[-1] / "SKILL.md"
        if path.is_file():
            return path
    return None


def load(path: Path) -> dict:
    try:
        data = yaml.safe_load(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        return {}
    except (OSError, UnicodeDecodeError, yaml.YAMLError, ValueError, RecursionError) as exc:
        raise HarvestError(f"cannot read {path.name} ({exc.__class__.__name__}); move it aside and run again") from None
    return data if isinstance(data, dict) else {}


def save(path: Path, data: dict) -> None:
    folder = path.parent
    folder.mkdir(parents=True, exist_ok=True)
    os.chmod(folder, 0o700)
    tmp = path.with_name(f".{path.name}.{os.getpid()}")
    fd = os.open(tmp, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, "w", encoding="utf-8") as fh:
        fh.write(HEADER)
        fh.write(yaml.safe_dump(data, sort_keys=False, allow_unicode=True, width=110))
    os.replace(tmp, path)


def _base(data: dict, home: Path, skill: str) -> dict:
    if not data:
        md = skill_md_for(home, skill)
        data = {"user_customizations": False,
                "skills": [str(md) if md else f"REPLACE-WITH-THE-PATH-TO/{skill}/SKILL.md"], "tasks": []}
    if not isinstance(data.get("tasks"), list):
        data["tasks"] = []
    return data


def _next_name(tasks: list, prefix: str, note: str) -> str:
    """A new task name: the prefix, a number, and a note in brackets. caliper refuses keys it does not know in a
    task, so where a task came from is kept in its name."""
    used = {t.get("name").split(" (")[0] for t in tasks if isinstance(t, dict) and isinstance(t.get("name"), str)}
    n = 0
    while f"{prefix} {n:03d}" in used:
        n += 1
    return f"{prefix} {n:03d} ({note})"


def _checks(task: dict) -> bool:
    return bool(task.get("expect") or task.get("assert") or task.get("activates") is not None)


def add_found(path: Path, home: Path, skill: str, found: Iterable[Found], limit: int | None = None) -> tuple[int, int]:
    """Add each found prompt not already in the spec. Returns (added, tasks now in the spec).

    caliper refuses a task with none of expect, assert or activates. A real prompt has no expected outcome of its own,
    but it did lead to the skill running, so each one asserts `activates: [skill]`: in the with arm (and the placebo,
    which has the same name) the agent should load the skill; caliper drops the check in the without arm. Real tasks
    written before this rule get it too."""
    data = _base(load(path), home, skill)
    activates = [skill.split(":")[-1]]
    for t in data["tasks"]:
        if isinstance(t, dict) and str(t.get("name", "")).startswith("real ") and not _checks(t):
            t["activates"] = list(activates)
    have = {_key(t["prompt"]) for t in data["tasks"] if isinstance(t, dict) and isinstance(t.get("prompt"), str)}
    added = 0
    for f in found:
        if limit is not None and added >= limit:
            break
        if _key(f.prompt) in have:
            continue
        have.add(_key(f.prompt))
        note = "typed command" if f.invoked_by == "user" else "agent chose it"
        if f.leans:
            note += ", follow-up"
        data["tasks"].append({"name": _next_name(data["tasks"], "real", note), "prompt": f.prompt,
                              "activates": list(activates)})
        added += 1
    save(path, data)
    return added, len(data["tasks"])


def snag_expect(problem: str) -> str:
    return ("The answer does not have this problem, which a person hit when using the skill on this request: "
            + " ".join(problem.split()))


def add_snag(path: Path, home: Path, skill: str, prompt: str, problem: str, now: datetime | None = None) -> str:
    """Add one snag task, named "snag NNN (date)"; returns its name. The same prompt and problem twice is one task,
    whatever the earlier task is named (a task an earlier version wrote keeps its name and still counts)."""
    problem = " ".join(problem.split())
    if len(problem) < 8:
        raise HarvestError("say what went wrong in a sentence (--problem)")
    text = clean(prompt, home)
    if text is None:
        raise HarvestError("the prompt is too short, too long, or looks like it holds a secret: give one with --prompt")
    data = _base(load(path), home, skill)
    expect = snag_expect(problem)
    for t in data["tasks"]:
        if isinstance(t, dict) and t.get("prompt") == text and t.get("expect") == expect:
            return str(t.get("name"))
    when = (now or datetime.now(timezone.utc)).strftime("%Y-%m-%d")
    name = _next_name(data["tasks"], "snag", when)
    data["tasks"].append({"name": name, "prompt": text, "expect": expect})
    save(path, data)
    return name
