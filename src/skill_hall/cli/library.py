"""`init`, `check` and `publish`: a team's skill library."""

from __future__ import annotations

import argparse
import os
import subprocess
import sys

from ..publish import PublishError, PublishUsageError, publish as publish_library
from ..library import LibraryError, init_library, run_check
from ..paths import HomeScrubber
from ._common import home_dir, user_path


def cmd_init(args: argparse.Namespace) -> int:
    home = home_dir()
    scrub = HomeScrubber(home)
    target = user_path(args.path, home)
    try:
        written = init_library(target, args.maintainer, args.product_revision)
    except (LibraryError, OSError, subprocess.CalledProcessError) as exc:
        print(f"skill-hall init: {scrub.text(str(exc))}", file=sys.stderr)
        return 2
    for rel in written:
        print(f"wrote {rel}")
    print(f"skill-hall init: a new library in {scrub.path(target)}. Add a skill at "
          "skills/experimental/<name>/SKILL.md, commit, then run `skill-hall check`.")
    return 0


def cmd_check(args: argparse.Namespace) -> int:
    home = home_dir()
    scrub = HomeScrubber(home)
    library = user_path(args.path, home)
    if not library.is_dir():
        print(f"skill-hall check: {scrub.path(library)} is not a folder", file=sys.stderr)
        return 2
    roots = [library / r for r in (args.root or ["skills"])]
    try:
        findings, summary = run_check(library, roots, base=args.base, skills_ref=args.skills_ref,
                                      frozen=not args.no_frozen)
    except LibraryError as exc:
        print(f"skill-hall check: {scrub.text(str(exc))}", file=sys.stderr)
        return 2
    for finding in sorted(findings, key=lambda f: (f.level != "FAIL", f.code, f.path)):
        print(scrub.text(finding.line().replace(str(library) + os.sep, "")))
    for line in summary:
        print(scrub.text(line.replace(str(library) + os.sep, "")))
    failed = sum(1 for f in findings if f.level == "FAIL")
    print(f"{'FAIL' if failed else 'PASS'} skill-hall check: {failed} finding(s)")
    return 1 if failed else 0


def cmd_publish(args: argparse.Namespace) -> int:
    home = home_dir()
    scrub = HomeScrubber(home)
    library = user_path(args.path, home)
    out = user_path(args.out, home)
    if not library.is_dir():
        print(f"skill-hall publish: {scrub.path(library)} is not a folder", file=sys.stderr)
        return 2
    try:
        result = publish_library(library, out, args.name, args.owner, repo=args.repo,
                                 include_deprecated=args.include_deprecated)
    except PublishError as exc:
        print(f"skill-hall publish: {scrub.text(str(exc).replace(str(library) + os.sep, ''))}", file=sys.stderr)
        return 2 if isinstance(exc, PublishUsageError) else 1
    for plugin, skills in result.plugins.items():
        print(f"  {plugin}@{args.name}: {len(skills)} skill(s)")
    for skill, reason in result.skipped:
        print(f"  left out: {skill} ({reason})")
    print(f"skill-hall publish: wrote {scrub.path(out)}; see PUBLISHED.md there for what to set in Claude and Copilot")
    return 0
