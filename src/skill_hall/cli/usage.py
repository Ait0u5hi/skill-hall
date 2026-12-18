"""`usage` (hook, install, collect, pull), `scorecard` and `listing`: what skills ran, what they cost, and what the
listing that names them to the model holds."""

from __future__ import annotations

import argparse
import json
import os
import signal
import sys
from pathlib import Path

from ..catalog import build_catalog
from ..listing import listing_from_state, terminal_lines as listing_lines
from ..collect import Collector, environment as collect_environment
from ..paths import HomeScrubber, default_state_dir
from ..scorecard import scorecard_from_state, terminal_lines as scorecard_lines, write_scorecard
from ..server import LOOPBACK
from ..vendor import VendorError, VendorUsageError, pull as vendor_pull, vendor_dir
from ..usage import TOOLS, claude_code_settings, cost_dir, hook_command, hook_program, run_hook, state_dir, usage_dir
from ._common import TRUST_LINE, home_dir, load, raise_interrupt, user_path


def cmd_usage(args: argparse.Namespace) -> int:
    home = home_dir()
    if args.usage_command == "hook":
        reply = run_hook(args.tool, sys.stdin.read(), os.environ, home)  # never raises
        if reply:
            sys.stdout.write(reply)
        return 0
    if args.usage_command is None:
        print("skill-hall usage: choose hook, install, collect or pull (see skill-hall usage --help)", file=sys.stderr)
        return 2
    if args.usage_command == "install":
        if args.tool not in TOOLS:
            print(f"skill-hall usage install: no adapter for {args.tool!r} yet; adapters: {', '.join(TOOLS)}",
                  file=sys.stderr)
            return 2
        if args.tool != "claude-code":
            from ..adapters import install_text
            print(install_text(args.tool, hook_program(), hook_command(home=home), home))
            print(f"Events go to {HomeScrubber(home).path(usage_dir(state_dir(os.environ, home)))}/: the skill's name, "
                  "the agent tool, keyed hashes of the session and project, and how the turn ended. Never prompt "
                  "text, arguments, error text, file contents or paths.")
            return 0
        print("Add this to ~/.claude/settings.json (merge the \"hooks\" key if you already have one):")
        print(json.dumps(claude_code_settings(hook_command(home=home)), indent=2))
        print("The hooks run this install by its full path, so skill-hall need not be on PATH; print the block again "
              "if you move or reinstall it. Each skill run then appends a start and an end line (wall time, how the "
              "turn ended, failed tool calls by tool) to "
              f"{HomeScrubber(home).path(usage_dir(state_dir(os.environ, home)))}/. Never prompt text, arguments, "
              "error text, file contents or paths.")
        return 0
    if args.usage_command == "pull":
        return _pull(args, home)
    return _collect(args, home)


def _pull(args: argparse.Namespace, home: Path) -> int:
    state = state_dir(os.environ, home)
    try:
        result = vendor_pull(args.source, state, os.environ, args.days, org=args.org)
    except VendorError as exc:
        print(f"skill-hall usage pull: {exc}", file=sys.stderr)
        return 2 if isinstance(exc, VendorUsageError) else 1
    folder = HomeScrubber(home).path(vendor_dir(state) / args.source)
    print(f"skill-hall usage pull {args.source}: {len(result.written)} days written to {folder}/")
    if result.missing:
        print(f"  no report yet for {len(result.missing)} days ({result.missing[0]} to {result.missing[-1]}); "
              "pull again later")
    return 0


def _collect(args: argparse.Namespace, home: Path) -> int:
    if not 0 <= args.port <= 65535:
        print(f"skill-hall usage collect: --port {args.port} is not a port number", file=sys.stderr)
        return 2
    state = state_dir(os.environ, home)
    try:
        server = Collector(state, port=args.port)
    except OSError as exc:
        print(f"skill-hall usage collect: cannot listen on {LOOPBACK}:{args.port} ({exc.strerror or exc}); "
              "try another --port", file=sys.stderr)
        return 2
    signal.signal(signal.SIGTERM, raise_interrupt)
    print(f"skill-hall usage collect: listening on {LOOPBACK}:{server.port}. Start Claude Code with:")
    for k, v in collect_environment(server.port).items():
        print(f"  export {k}={v}")
    print(f"Keeps the skill, model, cost, tokens and time of each model call in "
          f"{HomeScrubber(home).path(cost_dir(state))}/; drops the rest. {TRUST_LINE} Ctrl-C stops it.", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
    print(f"skill-hall usage collect: kept {server.written} events")
    return 0


def cmd_scorecard(args: argparse.Namespace) -> int:
    if args.days is not None and args.days < 1:
        print(f"skill-hall scorecard: --days {args.days} must be 1 or more", file=sys.stderr)
        return 2
    home, scrub, cfg = load(args)
    if cfg is None:
        return 2
    catalog = build_catalog(cfg, home)
    state = state_dir(os.environ, home)
    card = scorecard_from_state(catalog, state, args.days if args.days is not None else cfg.usage_window)
    out_dir = user_path(args.out, home) if args.out else default_state_dir(os.environ, home)
    try:
        written = write_scorecard(card, out_dir)
    except OSError as exc:
        print(f"skill-hall: cannot write to {scrub.path(out_dir)}: {exc.strerror or exc}", file=sys.stderr)
        return 2
    for line in scorecard_lines(card):
        print(scrub.text(line))
    for p in written:
        print(f"wrote {scrub.path(p)}")
    return 0


def cmd_listing(args: argparse.Namespace) -> int:
    if args.tool not in ("claude-code", "claude"):
        print(f"skill-hall listing: only claude-code is estimated for now, not {args.tool!r}", file=sys.stderr)
        return 2
    if args.context_tokens < 1000:
        print(f"skill-hall listing: --context-tokens {args.context_tokens} must be 1000 or more", file=sys.stderr)
        return 2
    if args.days is not None and args.days < 1:
        print(f"skill-hall listing: --days {args.days} must be 1 or more", file=sys.stderr)
        return 2
    home, scrub, cfg = load(args)
    if cfg is None:
        return 2
    catalog = build_catalog(cfg, home)
    listing = listing_from_state(catalog, home, os.environ, state_dir(os.environ, home),
                                 args.days if args.days is not None else cfg.usage_window, args.context_tokens)
    if args.json:
        print(scrub.text(json.dumps(listing, indent=2, ensure_ascii=False)))
        return 0
    for line in listing_lines(listing):
        print(scrub.text(line))
    return 0
