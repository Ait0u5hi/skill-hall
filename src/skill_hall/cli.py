"""The skill-hall command line. Exit codes: 0 done, 1 `catalog --check` found a problem, 2 a usage error."""

from __future__ import annotations

import argparse
import os
import sys
from pathlib import Path

from . import __version__
from .catalog import build_catalog
from .config import ConfigError, load_config
from .output import summary_lines, write_outputs
from .paths import HomeScrubber, default_config_path, default_state_dir, expand_user_path


def _parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="skill-hall",
        description="The measurement layer for a team's agent skills.",
    )
    parser.add_argument("--version", action="version", version=f"skill-hall {__version__}")
    sub = parser.add_subparsers(dest="command", metavar="COMMAND")
    cat = sub.add_parser(
        "catalog",
        help="list every skill across the configured sources and the agent tools' folders",
        description="Read the sources in the configuration and the folders each agent tool loads skills from; write "
                    "catalog.json and CATALOG.md. Reads only: nothing is installed, changed or sent anywhere.",
    )
    cat.add_argument("--config", metavar="PATH",
                     help="configuration file (default: $XDG_CONFIG_HOME/skill-hall/config.yaml)")
    cat.add_argument("--out", metavar="DIR", help="output folder (default: $XDG_STATE_HOME/skill-hall/)")
    cat.add_argument("--check", action="store_true",
                     help="exit 1 when there is an unregistered FORK or any DUPLICATE")
    return parser


def main(argv: list[str] | None = None) -> int:
    parser = _parser()
    args = parser.parse_args(argv)
    if args.command is None:
        parser.print_help(sys.stderr)
        return 2
    return _catalog(args)


def _home() -> Path:
    return Path(os.environ.get("HOME") or os.path.expanduser("~"))


def _user_path(raw: str, home: Path) -> Path:
    path = expand_user_path(raw, home)
    return path if path is not None else Path(raw).resolve()


def _catalog(args: argparse.Namespace) -> int:
    home = _home()
    scrub = HomeScrubber(home)
    cfg_path = _user_path(args.config, home) if args.config else default_config_path(os.environ, home)
    try:
        cfg = load_config(cfg_path, home, explicit=bool(args.config))
    except ConfigError as exc:
        print(f"skill-hall: {scrub.text(str(exc))}", file=sys.stderr)
        return 2
    catalog = build_catalog(cfg, home)
    out_dir = _user_path(args.out, home) if args.out else default_state_dir(os.environ, home)
    try:
        written = write_outputs(catalog, out_dir)
    except OSError as exc:
        print(f"skill-hall: cannot write to {scrub.path(out_dir)}: {exc.strerror or exc}", file=sys.stderr)
        return 2
    for line in summary_lines(catalog, written, scrub):
        print(line)
    if args.check and catalog["summary"]["check"] == "fail":
        return 1
    return 0
