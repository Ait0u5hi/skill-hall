"""Path helpers: user folders (XDG) and home-relative display, so no output carries the home path."""

from __future__ import annotations

import os
import re
from pathlib import Path
from typing import Any, Mapping


def xdg_dir(env: Mapping[str, str], name: str, home: Path, default: str) -> Path:
    """$XDG_<name>_HOME when it is set to an absolute path, else home/<default> (the XDG rule)."""
    value = env.get(name, "")
    if value and os.path.isabs(value):
        return Path(value)
    return home / default


def default_config_path(env: Mapping[str, str], home: Path) -> Path:
    return xdg_dir(env, "XDG_CONFIG_HOME", home, ".config") / "skill-hall" / "config.yaml"


def default_state_dir(env: Mapping[str, str], home: Path) -> Path:
    return xdg_dir(env, "XDG_STATE_HOME", home, ".local/state") / "skill-hall"


def default_cache_dir(env: Mapping[str, str], home: Path) -> Path:
    return xdg_dir(env, "XDG_CACHE_HOME", home, ".cache") / "skill-hall" / "ui"


NAME_ENDS = r"(?![\w\-]|\.[\w\-])"  # what may not follow a folder's path in free text: the rest of a longer name


class HomeScrubber:
    """Rewrites the home folder to ~ in paths and in any free text (descriptions, error messages).

    Both the home path as given and its real path are rewritten, since a home reached through a link
    shows up in resolved paths under its real name.

    A path (the `path` method) is rewritten only when it is the home folder or lies below it, whole names compared. In
    free text (the `text` method) the home path is rewritten wherever it stands, also inside an address or a longer
    path, so that no text names it. A longer name that merely starts with the home path (a sibling such as <home>2 or
    <home>.bak) is left as written; a home path at the end of a sentence ("... in <home>.") is still rewritten.
    """

    def __init__(self, home: Path) -> None:
        names = {str(home).rstrip("/")}
        try:
            names.add(os.path.realpath(home).rstrip("/"))
        except OSError:
            pass
        self._names = sorted((n for n in names if n and n != "/"), key=len, reverse=True)
        self._patterns = [re.compile(re.escape(n) + NAME_ENDS) for n in self._names]

    def path(self, value: Path | str | None) -> str | None:
        if value is None:
            return None
        value = str(value)
        for name in self._names:
            if value == name or value.startswith(name + "/"):
                return "~" + value[len(name):]
        return value

    def text(self, value: str) -> str:
        for pattern in self._patterns:
            value = pattern.sub("~", value)
        return value

    def scrub(self, value: Any) -> Any:
        """Every string inside value, rewritten; dict keys included."""
        if isinstance(value, str):
            return self.text(value)
        if isinstance(value, dict):
            return {self.scrub(k): self.scrub(v) for k, v in value.items()}
        if isinstance(value, (list, tuple)):
            return [self.scrub(v) for v in value]
        return value


def expand_user_path(raw: str, home: Path) -> Path | None:
    """~ or ~/x against the given home, or an absolute path; None for anything relative."""
    raw = raw.strip()
    if raw == "~":
        return home
    if raw.startswith("~/"):
        return home / raw[2:]
    if os.path.isabs(raw):
        return Path(raw)
    return None


def encodable(text: str) -> bool:
    """Whether text can name a file. Half of a UTF-16 pair (a YAML or JSON escape such as \\ud800) cannot, nor NUL."""
    if "\0" in text:
        return False
    try:
        os.fsencode(text)
    except UnicodeEncodeError:
        return False
    return True
