"""`catalog`, `site`, `lint` and `scan`: read the skills, write the catalog, the static site and the checks."""

from __future__ import annotations

import argparse
import os
import signal
import sys

from ..bundle import BundleError, build_bundle
from ..agents import agent_tools
from ..catalog import build_catalog
from ..link import apply as apply_links, plan_links
from ..library import LibraryError, find_skills_ref, skills_ref_version
from ..lint import lint_catalog
from ..skillscan import DEFAULT_MIN_SEVERITY, INSTALL, SEVERITIES, at_least, find_tool, scan_catalog
from ..output import summary_lines, write_outputs
from ..paths import default_state_dir
from ..usage import state_dir
from ._common import load, raise_interrupt, user_path


def cmd_catalog(args: argparse.Namespace) -> int:
    home, scrub, cfg = load(args)
    if cfg is None:
        return 2
    catalog = build_catalog(cfg, home)
    out_dir = user_path(args.out, home) if args.out else default_state_dir(os.environ, home)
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


def cmd_link(args: argparse.Namespace) -> int:
    home, scrub, cfg = load(args)
    if cfg is None:
        return 2
    if not any(src.reach for src in cfg.sources):
        print("skill-hall link: no source has reach: set, so there is nothing to link. Add `reach: all` (or a list of "
              "agent tools, or a mapping by tier) to a source in the configuration; docs/catalog.md shows how.")
        return 0
    catalog = build_catalog(cfg, home)
    tools = agent_tools(home, cfg.agents)
    names = {t.id: t.name for t in tools}
    plan = plan_links(cfg, catalog, tools)
    for link in plan.links:
        print(f"{'link' if args.apply else 'would link'} {scrub.path(link.path)} -> {scrub.path(link.target)} "
              f"(for {', '.join(names[t] for t in link.tools)})")
    for skill, why in plan.skipped:
        print(f"skip {skill}: {scrub.text(why)}")
    if not args.apply:
        print(f"skill-hall link: {len(plan.links)} to make; run again with --apply to make them"
              if plan.links else "skill-hall link: every skill already reaches the agent tools its source names")
        return 0
    try:
        made = apply_links(plan)
    except OSError as exc:
        print(f"skill-hall link: cannot make a link: {exc.strerror or exc}", file=sys.stderr)
        return 2
    print(f"skill-hall link: made {len(made)}; a running skill-hall ui shows them after a rescan")
    return 0


def cmd_site(args: argparse.Namespace) -> int:
    signal.signal(signal.SIGTERM, raise_interrupt)
    home, scrub, cfg = load(args)
    if cfg is None:
        return 2
    target = user_path(args.out, home)
    try:
        catalog = build_catalog(cfg, home)
        notes: list[str] = []
        manifest = build_bundle(catalog, cfg, home, target, notes=notes)
    except KeyboardInterrupt:  # only before the files move: once they have, the run is done (build_bundle)
        print(f"skill-hall site: stopped; {scrub.path(target)} is as it was", file=sys.stderr)
        return 130
    except BundleError as exc:
        print(f"skill-hall: {scrub.text(str(exc))}", file=sys.stderr)
        return 2
    except OSError as exc:
        print(f"skill-hall: cannot write to {scrub.path(target)}: {exc.strerror or exc}", file=sys.stderr)
        return 2
    for note in notes:
        print(f"skill-hall site: {note}", file=sys.stderr)
    print(f"skill-hall site: wrote {len(manifest)} files to {scrub.path(target)}. Serve the folder with any web "
          f"server and open index.html; the page uses hash addresses (#/skill/<name>).")
    return 0


def cmd_lint(args: argparse.Namespace) -> int:
    home, scrub, cfg = load(args)
    if cfg is None:
        return 2
    try:
        command = find_skills_ref(args.skills_ref)
        version = skills_ref_version(command)
    except LibraryError as exc:
        print(f"skill-hall lint: {scrub.text(str(exc))}", file=sys.stderr)
        return 2
    catalog = build_catalog(cfg, home)
    known = {s["name"] for s in catalog["skills"]}
    unknown = [n for n in args.skills if n not in known]
    if unknown:
        print(f"skill-hall lint: not a catalogued skill: {', '.join(scrub.text(n) for n in unknown)}", file=sys.stderr)
        return 2
    records = lint_catalog(catalog, state_dir(os.environ, home), home, command, version, args.skills or None)
    for rec in records:
        if rec["passed"] and rec.get("warnings"):
            print(f"PASS  {rec['skill']} (warning: {scrub.text('; '.join(rec['warnings']))})")
        elif rec["passed"]:
            print(f"PASS  {rec['skill']}")
        else:
            print(f"FAIL  {rec['skill']}: {scrub.text('; '.join(rec['problems']))}")
    failed = sum(1 for r in records if not r["passed"])
    print(f"skills-ref {version}: {len(records)} skill(s) linted, {failed} with problems")
    return 1 if failed else 0


def cmd_scan(args: argparse.Namespace) -> int:
    home, scrub, cfg = load(args)
    if cfg is None:
        return 2
    rules = user_path(args.semgrep_config, home) if args.semgrep_config else None
    if rules is not None and not rules.exists():
        print(f"skill-hall scan: --semgrep-config {scrub.path(rules)} does not exist", file=sys.stderr)
        return 2
    tools = {"gitleaks": find_tool("gitleaks", args.gitleaks), "bandit": find_tool("bandit", args.bandit),
             "semgrep": find_tool("semgrep", args.semgrep)}
    for name, given in (("gitleaks", args.gitleaks), ("bandit", args.bandit), ("semgrep", args.semgrep)):
        if given and tools[name] is None:
            print(f"skill-hall scan: --{name} {scrub.path(given)} is not a program", file=sys.stderr)
            return 2
    if not (tools["gitleaks"] or tools["bandit"] or (tools["semgrep"] and rules)):
        print("skill-hall scan: no scanner is installed: " + "; ".join(INSTALL.values()), file=sys.stderr)
        return 2
    catalog = build_catalog(cfg, home)
    known = {s["name"] for s in catalog["skills"]}
    unknown = [n for n in args.skills if n not in known]
    if unknown:
        print(f"skill-hall scan: not a catalogued skill: {', '.join(scrub.text(n) for n in unknown)}", file=sys.stderr)
        return 2
    floor = args.min_severity or cfg.scan_min_severity or DEFAULT_MIN_SEVERITY
    counted = SEVERITIES[SEVERITIES.index(floor):]
    records = scan_catalog(catalog, state_dir(os.environ, home), home, tools, rules, args.skills or None)
    found = below = 0
    for rec in records:
        here = sum(rec["by_severity"][s] for s in counted)
        found, below = found + here, below + rec["findings_total"] - here
        if not here:
            print(f"CLEAN  {rec['skill']}" + (f" ({rec['findings_total'] - here} below {floor})"
                                               if rec["findings_total"] else ""))
        for f in rec["findings"]:
            if not at_least(f, floor):
                continue
            where = f"{f['file'] or '?'}" + (f":{f['line']}" if f["line"] else "")
            print(f"FIND   {rec['skill']}: {f['tool']} {f['rule']} in {where}: {scrub.text(f['text'] or '')}")
    for name in ("gitleaks", "bandit", "semgrep"):
        if not tools[name] or (name == "semgrep" and rules is None):
            why = "optional, give --semgrep-config RULES" if name == "semgrep" and tools[name] else INSTALL[name]
            print(f"not run: {name} ({why})")
    print(f"{len(records)} skill(s) scanned, {found} finding(s) at {floor} or higher"
          + (f", {below} below (kept; --min-severity low lists them)" if below else ""))
    return 1 if found else 0
