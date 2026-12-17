"""What every command shares: the home folder, paths as the user typed them, the configuration, Ctrl-C."""

from __future__ import annotations

import argparse
import os
import sys
from pathlib import Path

from ..config import Config, ConfigError, load_config
from ..paths import HomeScrubber, default_config_path, expand_user_path

TRUST_LINE = "Runs on this machine; nothing is uploaded."
UI_PORT = 8765


def home_dir() -> Path:
    return Path(os.environ.get("HOME") or os.path.expanduser("~"))


def user_path(raw: str, home: Path) -> Path:
    path = expand_user_path(raw, home)
    return path if path is not None else Path(raw).resolve()


def load(args: argparse.Namespace) -> tuple[Path, HomeScrubber, Config | None]:
    home = home_dir()
    scrub = HomeScrubber(home)
    cfg_path = user_path(args.config, home) if args.config else default_config_path(os.environ, home)
    try:
        return home, scrub, load_config(cfg_path, home, explicit=bool(args.config))
    except ConfigError as exc:
        print(f"skill-hall: {scrub.text(str(exc))}", file=sys.stderr)
        return home, scrub, None


def raise_interrupt(signum, frame) -> None:  # noqa: ARG001 - the signal module's signature
    raise KeyboardInterrupt


def config_path(args: argparse.Namespace, home: Path) -> Path:
    """The configuration file in use: --config, else the default."""
    return user_path(args.config, home) if getattr(args, "config", None) else default_config_path(os.environ, home)
