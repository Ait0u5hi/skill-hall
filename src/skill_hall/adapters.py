"""Usage adapters for agent tools other than Claude Code: Codex, Gemini CLI, Antigravity, OpenCode and GitHub Copilot.

Each adapter reads one hook input in its tool's own shape and writes the same skill-use/0 and skill-end/0 events as the
Claude Code adapter (usage.py), through the same open-skill files. What each tool lets a hook see differs, so each
adapter states what it records and what it cannot:

- Codex: no skill tool, and hooks run only once a person trusts them (`/hooks`). A person names a skill with `$name` in the prompt (UserPromptSubmit), and the model opens a
  skill by reading its SKILL.md with a shell command (PreToolUse on Bash). Turn ends: Stop, Interrupt, SessionEnd.
  Failed tool calls are not counted (the shape of tool_response for a failed command was not documented on the page
  read). Codex's own skills live in ~/.codex/skills/.system/.
- Gemini CLI: the activate_skill tool (argument `name`) runs for both the model's choice and a person's /name command
  (the command loader calls the same tool), so who chose it is not known and invoked_by is null. AfterTool with
  tool_response.error counts a failed call (a call refused before it runs, such as a path outside the workspace, has
  no AfterTool and is not counted); AfterAgent ends the turn; SessionEnd ends the session.
- Antigravity: no skill tool either; the model reads the skill's SKILL.md with its file-reading tool, seen by
  PostToolUse. Stop ends the turn, with terminationReason telling how. Hooks run in line and block the agent, so the
  block matches only the file-reading tools and failed calls of other tools are not counted.
- OpenCode: hooks are a JavaScript plugin, not commands. The plugin (opencode_plugin) passes a few facts to this hook
  as JSON: the skill tool's `id`, and a session going idle, erroring or being deleted. Failed tool calls are not
  counted (no failure signal for tool.execute.after was found on the plugin page read).
- GitHub Copilot (the CLI; VS Code agent mode reads the same hook files): the `skill` tool (argument `skill`) seen by
  postToolUse once it has loaded the skill (the postToolUse input is the one measured; preToolUse's was not), and a person's `/name` seen by userPromptSubmitted when `name` is a skill in one of Copilot's skill
  folders (built-in commands such as /model are not skills and are not counted). postToolUseFailure counts a failed
  call; agentStop ends the turn; sessionEnd ends the session, with its reason. Hook inputs measured from Copilot CLI
  1.0.117 to 1.0.121 (~/.copilot/session-state/*/events.jsonl and a capture hook). Copilot has no turn id in its
  hook input, so a skill is started once per session until its turn ends. A skill loaded from an MCP server (`skill-hall
  serve`) is recorded as <server>:<name>, measured with 1.0.128; while one is active, Copilot asks the person before
  each hook runs and cannot ask for sessionEnd, so a session that used one records no end.

As in usage.py, each event is built from a few allowed values: prompt text, command lines, file paths and session ids
are read to find the skill and never written (session and project are keyed hashes).
"""

from __future__ import annotations

import hashlib
import json
import os
import re
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Iterable, Mapping

from .usage import (SCHEMA, _name, _project_root, append_event, close_skill, iso, is_open, keyed_hash, load_key,
                    note_failure, open_skill, usage_dir)


_DOLLAR = re.compile(r"(?<![\w$\\])\$([A-Za-z0-9][A-Za-z0-9._-]{0,127})")
_SKILL_PATH = re.compile(r"""(?:^|[\s'"=(<])((?:[^\s'"=(<]*[/\\])?([A-Za-z0-9][A-Za-z0-9._:-]{0,127})[/\\]SKILL\.md)(?![\w.])""")
_MAX_SKILL_MD = 4 * 1024 * 1024
# Antigravity's Stop terminationReason (agy-customizations hooks.md) -> outcome.
_AGY_OUTCOMES = {"NO_TOOL_CALL": "done", "USER_CANCELED": "interrupted", "ERROR": "api-error",
                 "MAX_INVOCATIONS": "done", "MAX_FORCED_INVOCATIONS": "done", "MAX_TOKEN_BUDGET_EXCEEDED": "done",
                 "TERMINAL_STEP_TYPE": "done", "TERMINAL_CUSTOM_HOOK": "done", "INJECTED_RESPONSE": "done"}
_AGY_PATH_KEYS = ("Path", "AbsolutePath", "FilePath", "path", "absolutePath", "file_path", "filePath", "File")


def skill_folders(tool: str, home: Path, cwd: Any) -> list[Path]:
    """The folders the tool reads skills from (agents.py cites the pages), nearest first: the project's, then the
    user's."""
    project = _project_root(cwd)
    here = [p for p in (Path(cwd) if isinstance(cwd, str) and os.path.isabs(cwd) else None, project) if p]
    local = {"codex": (".agents/skills",), "gemini-cli": (".gemini/skills", ".agents/skills"),
             "antigravity": (".agents/skills",), "opencode": (".opencode/skills", ".claude/skills", ".agents/skills"),
             "copilot": (".github/skills", ".agents/skills", ".claude/skills")}
    user = {"codex": (".agents/skills", ".codex/skills", ".codex/skills/.system"),
            "gemini-cli": (".gemini/skills", ".agents/skills"),
            "antigravity": (".gemini/config/skills", ".gemini/antigravity/builtin/skills",
                            ".gemini/antigravity-cli/builtin/skills"),
            "opencode": (".config/opencode/skills", ".claude/skills", ".agents/skills"),
            "copilot": (".copilot/skills", ".agents/skills")}
    out: list[Path] = []
    for root in here:
        out += [root / rel for rel in local.get(tool, ())]
    out += [home / rel for rel in user.get(tool, ())]
    if tool == "copilot":
        from .agents import copilot_extra_folders
        out += [f.path for f in copilot_extra_folders(home)[0]]
    seen: list[Path] = []
    for p in out:
        if p not in seen:
            seen.append(p)
    return seen


def _sha256(path: Path) -> str | None:
    try:
        if not path.is_file() or path.stat().st_size > _MAX_SKILL_MD:
            return None
        return hashlib.sha256(path.read_bytes()).hexdigest()
    except OSError:
        return None


def find_skill_md(folders: Iterable[Path], name: str) -> Path | None:
    for folder in folders:
        path = folder / name / "SKILL.md"
        if path.is_file():
            return path
    return None


def _start(tool: str, state: Path, key: bytes, *, skill: str, invoked_by: str | None, session: Any, cwd: Any,
           prompt: Any, skill_md: Path | None, now_s: float, once: bool = False) -> dict | None:
    """Write one skill-use/0 event and open the skill in its session. With once, a skill already open in the session
    on the same prompt is not started again (the same SKILL.md read twice)."""
    name = _name(skill)
    if name is None:
        return None
    hashed_session = keyed_hash(key, session) if isinstance(session, str) and session else None
    hashed_prompt = keyed_hash(key, prompt) if isinstance(prompt, str) and prompt else None
    if once and hashed_session and is_open(state, hashed_session, name, hashed_prompt):
        return None
    now = datetime.fromtimestamp(now_s, timezone.utc).replace(microsecond=0)
    event: dict[str, Any] = {
        "schema": SCHEMA, "ts": iso(now), "skill": name,
        "skill_sha256": _sha256(skill_md) if skill_md is not None else None,
        "invoked_by": invoked_by, "tool": tool, "session": hashed_session,
    }
    project = _project_root(cwd)
    if project is not None:
        event["project"] = keyed_hash(key, str(project))
    append_event(usage_dir(state), event, now)
    open_skill(state, event, hashed_prompt, now_s)
    return event


def _end(state: Path, key: bytes, session: Any, outcome: str, now_s: float, prompt: Any = None,
         api_error: str | None = None) -> None:
    if isinstance(session, str) and session:
        hashed_prompt = keyed_hash(key, prompt) if isinstance(prompt, str) and prompt else None
        close_skill(state, keyed_hash(key, session), outcome, api_error, now_s, hashed_prompt)


def _fail(state: Path, key: bytes, session: Any, tool_name: Any) -> None:
    if isinstance(session, str) and session:
        note_failure(state, keyed_hash(key, session), tool_name)


def skills_named_in_prompt(prompt: Any, folders: list[Path]) -> list[tuple[str, Path]]:
    """Codex's `$name` mentions that name a skill on disk; `$HOME` or `$5` in a prompt are not skills."""
    if not isinstance(prompt, str):
        return []
    out: list[tuple[str, Path]] = []
    for match in _DOLLAR.finditer(prompt[:100_000]):
        name = match.group(1).rstrip(".")
        path = find_skill_md(folders, name)
        if path is not None and name not in [n for n, _ in out]:
            out.append((name, path))
    return out


def skill_read_in(text: Any, folders: list[Path], cwd: Any) -> tuple[str, Path | None] | None:
    """The skill whose SKILL.md a command line or a file path reads: its folder's name, and the file when it is one of
    the tool's skill folders or an absolute path that exists. A SKILL.md outside the skill folders, under a name no
    skill folder holds, is not counted (a person editing a skill is not running it)."""
    if not isinstance(text, str):
        return None
    for match in _SKILL_PATH.finditer(" " + text[:20_000]):
        raw, name = match.group(1), match.group(2)
        if _name(name) is None:
            continue
        path = Path(os.path.expanduser(raw))
        if not path.is_absolute() and isinstance(cwd, str) and os.path.isabs(cwd):
            path = Path(cwd) / path
        try:
            resolved = path.resolve()
        except (OSError, RuntimeError):
            continue
        for folder in folders:
            try:
                inside = resolved.parent.parent == folder.resolve()
            except (OSError, RuntimeError):
                inside = False
            if inside:
                return name, resolved
        known = find_skill_md(folders, name)
        if known is not None:
            return name, known
    return None


# Codex.

def handle_codex(data: Mapping[str, Any], state: Path, home: Path, now_s: float) -> None:
    key = load_key(state)
    event = data.get("hook_event_name")
    session, cwd, turn = data.get("session_id"), data.get("cwd"), data.get("turn_id")
    folders = skill_folders("codex", home, cwd)
    if event == "UserPromptSubmit":
        for name, path in skills_named_in_prompt(data.get("prompt"), folders):
            _start("codex", state, key, skill=name, invoked_by="user", session=session, cwd=cwd, prompt=turn,
                   skill_md=path, now_s=now_s, once=True)
    elif event == "PreToolUse":
        tool_input = data.get("tool_input")
        command = tool_input.get("command") if isinstance(tool_input, dict) else None
        if isinstance(command, list):
            command = " ".join(str(c) for c in command)
        found = skill_read_in(command, folders, cwd)
        if found is not None:
            _start("codex", state, key, skill=found[0], invoked_by="model", session=session, cwd=cwd, prompt=turn,
                   skill_md=found[1], now_s=now_s, once=True)
    elif event == "Stop":
        _end(state, key, session, "done", now_s, turn)
    elif event == "Interrupt":
        _end(state, key, session, "interrupted", now_s, turn)
    elif event == "SessionEnd":
        _end(state, key, session, "session-ended", now_s)


# Gemini CLI.

def handle_gemini(data: Mapping[str, Any], state: Path, home: Path, now_s: float) -> None:
    key = load_key(state)
    event = data.get("hook_event_name")
    session, cwd = data.get("session_id"), data.get("cwd")
    if event == "BeforeTool" and data.get("tool_name") == "activate_skill":
        tool_input = data.get("tool_input")
        name = _name(tool_input.get("name")) if isinstance(tool_input, dict) else None
        if name is not None:
            path = find_skill_md(skill_folders("gemini-cli", home, cwd), name)
            _start("gemini-cli", state, key, skill=name, invoked_by=None, session=session, cwd=cwd, prompt=None,
                   skill_md=path, now_s=now_s)
    elif event == "AfterTool":
        response = data.get("tool_response")
        if isinstance(response, dict) and response.get("error"):
            name = data.get("tool_name")
            _fail(state, key, session, "mcp__" if isinstance(name, str) and name.startswith("mcp_") else name)
    elif event == "AfterAgent":
        _end(state, key, session, "done", now_s)
    elif event == "SessionEnd":
        _end(state, key, session, "session-ended", now_s)


# Antigravity.

def _agy_path(args: Any) -> str | None:
    if isinstance(args, dict):
        for k in _AGY_PATH_KEYS:
            if isinstance(args.get(k), str):
                return args[k]
    return None


def handle_antigravity(data: Mapping[str, Any], state: Path, home: Path, now_s: float) -> None:
    key = load_key(state)
    event = data.get("hookEventName")
    session = data.get("conversationId")
    workspaces = data.get("workspacePaths")
    cwd = data.get("cwd") or (workspaces[0] if isinstance(workspaces, list) and workspaces else None)
    if event == "PostToolUse":
        call = data.get("toolCall")
        path = _agy_path(call.get("args")) if isinstance(call, dict) else None
        if path is None or data.get("error"):
            return
        found = skill_read_in(path, skill_folders("antigravity", home, cwd), cwd)
        if found is not None:
            _start("antigravity", state, key, skill=found[0], invoked_by="model", session=session, cwd=cwd,
                   prompt=None, skill_md=found[1], now_s=now_s, once=True)
    elif event == "Stop":
        reason = data.get("terminationReason")
        outcome = _AGY_OUTCOMES.get(reason, "done") if isinstance(reason, str) else "done"
        _end(state, key, session, outcome, now_s, api_error="unknown" if outcome == "api-error" else None)


# OpenCode: the plugin's own small messages.

def handle_opencode(data: Mapping[str, Any], state: Path, home: Path, now_s: float) -> None:
    key = load_key(state)
    what = data.get("hook")
    session, cwd = data.get("session"), data.get("cwd")
    if what == "skill":
        name = _name(data.get("skill"))
        if name is not None:
            path = find_skill_md(skill_folders("opencode", home, cwd), name)
            _start("opencode", state, key, skill=name, invoked_by="model", session=session, cwd=cwd, prompt=None,
                   skill_md=path, now_s=now_s)
    elif what == "idle":
        _end(state, key, session, "done", now_s)
    elif what == "error":
        _end(state, key, session, "api-error", now_s, api_error="unknown")
    elif what == "deleted":
        _end(state, key, session, "session-ended", now_s)


# GitHub Copilot.

# Copilot's own tool names (measured from its event logs) -> the Claude Code names usage.py keeps on a failed call.
_COPILOT_TOOLS = {"bash": "Bash", "powershell": "PowerShell", "view": "Read", "edit": "Edit", "create": "Write",
                  "apply_patch": "Edit", "glob": "Glob", "rg": "Grep", "grep": "Grep", "web_fetch": "WebFetch",
                  "web_search": "WebSearch", "task": "Task", "skill": "Skill"}
# sessionEnd reason (hooks reference) -> outcome.
_COPILOT_ENDS = {"complete": "session-ended", "user_exit": "session-ended", "timeout": "session-ended",
                 "abort": "interrupted", "error": "api-error"}
_SLASH = re.compile(r"^\s*/([A-Za-z0-9][A-Za-z0-9._-]{0,127})(?:\s|$)")


def _copilot_args(value: Any) -> dict | None:
    """toolArgs is an object in the inputs measured; the hooks reference's examples show a JSON string, so both."""
    if isinstance(value, str):
        try:
            value = json.loads(value)
        except ValueError:
            return None
    return value if isinstance(value, dict) else None


_SKILL_URI = re.compile(r"^skill://([^/]+)/SKILL\.md$")


def _copilot_skill(args: dict) -> str | None:
    """The skill a call of Copilot's skill tool loaded. A skill from an MCP server (the Skills extension) is named
    <server>:<name>, as Claude Code names one, so the scorecard pairs it with the server's own record of the load. The
    tool takes it two ways (measured with Copilot CLI 1.0.128): {"skill": "mcp:<server>:<name>"} or {"server": ...,
    "uri": "skill://<name>/SKILL.md"}."""
    server, uri = args.get("server"), args.get("uri")
    if isinstance(server, str) and isinstance(uri, str) and (match := _SKILL_URI.match(uri)):
        return _name(f"{server}:{match.group(1)}")
    skill = args.get("skill")
    if isinstance(skill, str) and skill.startswith("mcp:") and skill.count(":") >= 2:
        return _name(skill[len("mcp:"):])
    return _name(skill)


def handle_copilot(data: Mapping[str, Any], state: Path, home: Path, now_s: float) -> None:
    """Copilot's camelCase hook inputs (sessionId, toolName, toolArgs). A camelCase input does not name its event, so
    the event is told by the keys each one carries (measured): postToolUseFailure has error and no toolResult,
    postToolUse has toolResult, userPromptSubmitted has prompt, agentStop has stopReason, sessionEnd has reason. The
    hook block registers only these five."""
    key = load_key(state)
    session, cwd = data.get("sessionId"), data.get("cwd")
    if "toolName" in data and "error" in data and "toolResult" not in data:  # postToolUseFailure
        name = data.get("toolName")
        _fail(state, key, session, _COPILOT_TOOLS.get(name, "mcp__" if isinstance(name, str) and "-" in name
                                                      else name) if isinstance(name, str) else None)
    elif "toolName" in data and "toolResult" in data:  # postToolUse: the skill tool ran
        if data.get("toolName") != "skill":
            return
        args = _copilot_args(data.get("toolArgs"))
        name = _copilot_skill(args) if args else None
        if name is not None:
            served = "uri" in args or str(args.get("skill")).startswith("mcp:")  # its SKILL.md is not on this machine
            path = None if served else find_skill_md(skill_folders("copilot", home, cwd), name.split(":", 1)[-1])
            _start("copilot", state, key, skill=name, invoked_by="model", session=session, cwd=cwd, prompt=None,
                   skill_md=path, now_s=now_s, once=True)
    elif "prompt" in data and "source" not in data and "transformedPrompt" not in data:  # userPromptSubmitted
        prompt = data.get("prompt")
        match = _SLASH.match(prompt) if isinstance(prompt, str) else None
        if match is not None:
            path = find_skill_md(skill_folders("copilot", home, cwd), match.group(1))
            if path is not None:
                _start("copilot", state, key, skill=match.group(1), invoked_by="user", session=session, cwd=cwd,
                       prompt=None, skill_md=path, now_s=now_s, once=True)
    elif "stopReason" in data and "agentId" not in data:  # agentStop (a subagent's stop has agentId)
        _end(state, key, session, "done", now_s)
    elif "reason" in data:  # sessionEnd
        reason = data.get("reason")
        outcome = _COPILOT_ENDS.get(reason, "session-ended") if isinstance(reason, str) else "session-ended"
        _end(state, key, session, outcome, now_s, api_error="unknown" if outcome == "api-error" else None)


HANDLERS = {"codex": handle_codex, "gemini-cli": handle_gemini, "antigravity": handle_antigravity,
            "opencode": handle_opencode, "copilot": handle_copilot}


def handle(tool: str, data: Mapping[str, Any], state: Path, home: Path) -> None:
    HANDLERS[tool](data, state, home, time.time())


# What `skill-hall usage install TOOL` prints: the block to add, and where. Nothing is written for the user.

def _home_word(path: Path, home: Path) -> str:
    """A path for a tool that splits a command into words without a shell (Antigravity, measured): `~/...` under the
    home folder (its hooks page says `~` is expanded), else the path itself."""
    try:
        return "~/" + path.relative_to(home).as_posix()
    except ValueError:
        return str(path)


def codex_hooks(command: str) -> dict:
    """Codex's hooks.json (~/.codex/hooks.json): a person's `$name`, the model reading a SKILL.md through the shell,
    and the turn and session ends."""
    run = f"{command} usage hook codex"
    start = [{"type": "command", "command": run, "timeout": 2}]
    end = [{"type": "command", "command": run, "timeout": 1}]
    return {"hooks": {
        "UserPromptSubmit": [{"hooks": start}],
        "PreToolUse": [{"matcher": "Bash", "hooks": start}],
        "Stop": [{"hooks": [{"type": "command", "command": run, "timeout": 2}]}],
        "Interrupt": [{"hooks": end}],
        "SessionEnd": [{"hooks": end}],
    }}


def gemini_settings(command: str) -> dict:
    """Gemini CLI's settings.json hooks (timeouts in milliseconds)."""
    hook = {"name": "skill-hall", "type": "command", "command": f"{command} usage hook gemini-cli", "timeout": 2000}
    return {"hooks": {
        "BeforeTool": [{"matcher": "activate_skill", "hooks": [hook]}],
        "AfterTool": [{"matcher": "*", "hooks": [hook]}],
        "AfterAgent": [{"hooks": [hook]}],
        "SessionEnd": [{"hooks": [hook]}],
    }}


def antigravity_hooks(program: list[Path | str], home: Path) -> dict:
    """Antigravity's hooks.json, one named hook. Its hooks block the agent while they run, so PostToolUse matches only
    the file-reading tools."""
    words = [_home_word(w, home) if isinstance(w, Path) else w for w in program]
    hook = {"type": "command", "command": " ".join(words + ["usage", "hook", "antigravity"]), "timeout": 5}
    return {"skill-hall": {
        "PostToolUse": [{"matcher": "read_file|view_file", "hooks": [hook]}],
        "Stop": [hook],
    }}


def _js_word(word: Path | str, home: Path) -> str:
    if isinstance(word, Path):
        try:
            rel = word.relative_to(home).as_posix()
            return f"join(homedir(), {json.dumps(rel)})"
        except ValueError:
            return json.dumps(str(word))
    return json.dumps(word)


def opencode_plugin(program: list[Path | str], home: Path) -> str:
    """The OpenCode plugin file: it passes the skill tool's id and the session ends to the hook, and nothing else."""
    words = ", ".join(_js_word(w, home) for w in program)
    return f"""// skill-hall usage plugin for OpenCode. It passes four facts to `skill-hall usage hook opencode`: a skill's id
// when the skill tool runs, and a session going idle, erroring or being deleted. Never prompts, arguments or output.
import {{ spawn }} from "node:child_process"
import {{ homedir }} from "node:os"
import {{ join }} from "node:path"

const PROGRAM = [{words}]

function send(message) {{
  try {{
    const [command, ...args] = PROGRAM
    const child = spawn(command, [...args, "usage", "hook", "opencode"], {{ stdio: ["pipe", "ignore", "ignore"], detached: true }})
    child.on("error", () => {{}})
    child.stdin.on("error", () => {{}})
    child.stdin.end(JSON.stringify(message))
    child.unref()
  }} catch {{}}
}}

const ENDS = {{ "session.idle": "idle", "session.error": "error", "session.deleted": "deleted" }}

export const SkillHallUsage = async ({{ directory }}) => ({{
  "tool.execute.before": async (input, output) => {{
    if (input?.tool === "skill") {{
      send({{ hook: "skill", skill: output?.args?.id ?? output?.args?.name, session: input.sessionID, cwd: directory }})
    }}
  }},
  event: async ({{ event }}) => {{
    const kind = ENDS[event?.type]
    const props = event?.properties ?? {{}}
    if (kind) send({{ hook: kind, session: props.sessionID ?? props.info?.id, cwd: directory }})
  }},
}})
"""


def copilot_hooks(command: str) -> dict:
    """Copilot's hook file (~/.copilot/hooks/skill-hall.json), camelCase events so the input keeps Copilot's own field
    names. Every hook here runs after the fact (a postToolUse hook cannot block a call), with a short timeout."""
    run = f"{command} usage hook copilot"
    hook = {"type": "command", "bash": run, "timeoutSec": 5}
    return {"version": 1, "hooks": {
        "userPromptSubmitted": [hook],
        "postToolUse": [{**hook, "matcher": "skill"}],
        "postToolUseFailure": [hook],
        "agentStop": [hook],
        "sessionEnd": [hook],
    }}


def install_text(tool: str, program: list[Path | str], command: str, home: Path) -> str:
    if tool == "codex":
        return ("Add this to ~/.codex/hooks.json (merge the \"hooks\" key if you already have one):\n"
                + json.dumps(codex_hooks(command), indent=2) + "\n"
                "Codex has no skill tool: a start is recorded when you name a skill with $name, or when the model "
                "reads a SKILL.md from a skill folder through the shell. Failed tool calls are not counted.\n"
                "Codex runs a hook only after you trust it: open `/hooks` in Codex and trust these five. Until "
                "then nothing is recorded, with no error. Editing the block asks for trust again.")
    if tool == "gemini-cli":
        return ("Add this to ~/.gemini/settings.json (merge the \"hooks\" key if you already have one):\n"
                + json.dumps(gemini_settings(command), indent=2) + "\n"
                "Gemini CLI runs the activate_skill tool for the model's choice and for a /name command alike, so "
                "who chose a skill is not recorded.")
    if tool == "antigravity":
        return ("Add this to ~/.gemini/config/hooks.json, or a workspace's .agents/hooks.json (merge it with the "
                "named hooks already there):\n" + json.dumps(antigravity_hooks(program, home), indent=2) + "\n"
                "Antigravity has no skill tool: a start is recorded when the model reads a SKILL.md from a skill "
                "folder. Its hooks run in line, so this block matches only the file-reading tools; failed calls of "
                "other tools are not counted. A conversation opened before the change keeps running without it.")
    if tool == "opencode":
        return ("Save this as ~/.config/opencode/plugins/skill-hall.js (or a project's .opencode/plugins/):\n"
                + opencode_plugin(program, home)
                + "Failed tool calls are not counted.")
    if tool == "copilot":
        return ("Save this as ~/.copilot/hooks/skill-hall.json (any *.json file in that folder is read; set "
                "COPILOT_HOME and it is $COPILOT_HOME/hooks/):\n" + json.dumps(copilot_hooks(command), indent=2) + "\n"
                "A start is recorded when the skill tool loads a skill, or when you type /name for a skill in one of "
                "Copilot's skill folders. The hooks run in bash, so on Windows they need bash on PATH. Sessions "
                "started before the file was saved run without it.")
    raise ValueError(tool)
