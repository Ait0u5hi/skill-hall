"""Turn usage recording on in an agent tool's own settings, for `skill-hall hub join --usage`.

Only Claude Code's settings are written: ~/.claude/settings.json gets the hooks block `skill-hall usage install
claude-code` prints, merged in beside what is there. Nothing is written when Claude Code is not set up on this machine
(no ~/.claude folder), when the file is not a JSON object (it is left for a person to fix), or when a skill-hall usage
hook is there already, from any install. Before a change the file is copied beside itself with the time in its name.
Other tools get the line that prints their own block.
"""

from __future__ import annotations

import json
import os
import secrets
import stat
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from .usage import claude_code_settings

MARK = "usage hook claude-code"


class HooksError(Exception):
    """The settings file could not be read as settings; nothing was written."""


def claude_code_path(home: Path, env: dict[str, str] | None = None) -> Path:
    """Claude Code's user settings: $CLAUDE_CONFIG_DIR/settings.json, else ~/.claude/settings.json."""
    base = (env or {}).get("CLAUDE_CONFIG_DIR", "").strip()
    root = Path(base) if base and Path(base).is_absolute() else home / ".claude"
    return root / "settings.json"


def has_skill_hall_hook(settings: Any) -> bool:
    """Whether any hook command in these settings runs a skill-hall Claude Code usage hook."""
    hooks = settings.get("hooks") if isinstance(settings, dict) else None
    if not isinstance(hooks, dict):
        return False
    for groups in hooks.values():
        for group in groups if isinstance(groups, list) else []:
            for hook in (group.get("hooks") if isinstance(group, dict) else None) or []:
                command = hook.get("command") if isinstance(hook, dict) else None
                if isinstance(command, str) and MARK in command and ("skill-hall" in command or "skill_hall" in command):
                    return True
    return False


def add_claude_code(path: Path, command: str, now: datetime | None = None) -> tuple[str, Path | None]:
    """Merge the usage hooks into Claude Code's settings file. ("absent" | "present" | "added", the backup made or
    None). HooksError when the file is there but is not a JSON object with a hooks object, if any."""
    if not path.parent.is_dir():
        return "absent", None
    path = path.resolve()  # a settings file linked into a dotfiles folder is changed there, and the link stays
    try:
        text = path.read_text(encoding="utf-8")
    except FileNotFoundError:
        text = None
    except (OSError, UnicodeDecodeError) as exc:
        raise HooksError(f"could not read {path}: {exc}") from None
    if text is not None and text.strip():
        try:
            settings = json.loads(text)
        except ValueError as exc:
            raise HooksError(f"{path} is not valid JSON ({exc}); fix it, then run `skill-hall usage install "
                             "claude-code` for the block to add") from None
        if not isinstance(settings, dict) or not isinstance(settings.get("hooks", {}), dict):
            raise HooksError(f"{path} is not a JSON object with a hooks object; nothing was changed")
    else:
        settings = {}
    if has_skill_hall_hook(settings):
        return "present", None
    hooks = settings.setdefault("hooks", {})
    for event, groups in claude_code_settings(command)["hooks"].items():
        have = hooks.get(event)
        if not isinstance(have, list):
            if have is not None:
                raise HooksError(f"{path}: hooks.{event} is not a list; nothing was changed")
            have = hooks[event] = []
        have.extend(groups)
    backup = None
    mode = 0o600
    if text is not None:
        mode = stat.S_IMODE(path.stat().st_mode)
        stamp = (now or datetime.now(timezone.utc)).strftime("%Y%m%dT%H%M%SZ")
        backup = _new_file(path.parent, f"{path.name}.before-skill-hall-{stamp}", text, mode)
    tmp = _new_file(path.parent, f".{path.name}.skill-hall-{secrets.token_hex(4)}",
                    json.dumps(settings, indent=2, ensure_ascii=False) + "\n", mode)
    try:
        os.replace(tmp, path)
    except BaseException:
        tmp.unlink(missing_ok=True)
        raise
    return "added", backup


def _new_file(folder: Path, name: str, text: str, mode: int) -> Path:
    """A file that was not there (a number added to the name until it is new), readable by you only while it is written, then given
    mode. Removed again when writing fails."""
    for n in range(100):
        target = folder / (name if n == 0 else f"{name}.{n}")
        try:
            fd = os.open(target, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
        except FileExistsError:
            continue
        try:
            with os.fdopen(fd, "w", encoding="utf-8") as f:
                f.write(text)
            os.chmod(target, mode)
        except BaseException:
            target.unlink(missing_ok=True)
            raise
        return target
    raise HooksError(f"could not make a new file beside {folder / name}")
