"""The skill-hall command line. Exit codes: 0 done, 1 `catalog --check` or `check` found a problem, 2 a usage error.

`usage hook` always exits 0, whatever happens: a hook must never break an agent session.
"""

from __future__ import annotations

import os
import sys

from ..usage import run_hook
from ._common import home_dir
from .evals import cmd_eval, cmd_harvest, cmd_improve, cmd_judge_check, cmd_snag, cmd_triggers
from .library import cmd_check, cmd_init, cmd_publish
from .parser import build_parser
from .settings import cmd_config, cmd_skill, cmd_source
from .sharing import cmd_hub, cmd_serve
from .skills import cmd_catalog, cmd_link, cmd_lint, cmd_scan, cmd_site
from .ui import cmd_ui
from .usage import cmd_listing, cmd_scorecard, cmd_usage

# Each command's handler, by the name argparse gives it.
COMMANDS = {"catalog": cmd_catalog, "ui": cmd_ui, "config": cmd_config, "site": cmd_site, "usage": cmd_usage,
            "scorecard": cmd_scorecard, "listing": cmd_listing, "lint": cmd_lint, "scan": cmd_scan, "eval": cmd_eval, "triggers": cmd_triggers,
            "judge-check": cmd_judge_check, "init": cmd_init, "check": cmd_check, "publish": cmd_publish,
            "improve": cmd_improve, "hub": cmd_hub, "serve": cmd_serve, "harvest": cmd_harvest, "snag": cmd_snag,
            "source": cmd_source, "skill": cmd_skill, "link": cmd_link}


def main(argv: list[str] | None = None) -> int:
    raw = sys.argv[1:] if argv is None else argv
    if raw[:2] == ["usage", "hook"] and "-h" not in raw and "--help" not in raw:
        # Before argparse: its usage errors exit 2, and Claude Code reads exit 2 from a PreToolUse hook as "block".
        try:
            reply = run_hook(raw[2] if len(raw) > 2 else "", sys.stdin.read(), os.environ, home_dir())
            if reply:
                sys.stdout.write(reply)
        except BaseException:  # noqa: BLE001 - whatever happens, the agent session goes on
            pass
        return 0
    parser = build_parser()
    eval_args: list[str] = []
    if raw[:1] == ["improve"] and "--" in raw:  # `improve propose ... -- EVAL ARGS`: the rest goes to `eval`
        cut = raw.index("--")
        raw, eval_args = raw[:cut], raw[cut + 1:]
    args = parser.parse_args(raw)
    args.eval_args = eval_args
    if getattr(args, "judge_model", None) == "default":
        args.judge_model = None  # Claude Code's own default model
    if args.command is None:
        parser.print_help(sys.stderr)
        return 2
    return COMMANDS[args.command](args)
