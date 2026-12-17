"""The skill-hall command line. Exit codes: 0 done, 1 `catalog --check` or `check` found a problem, 2 a usage error.

`usage hook` always exits 0, whatever happens: a hook must never break an agent session.
"""

from __future__ import annotations

import argparse
import getpass
import json
import os
import re
import shlex
import shutil
import signal
import ssl
import subprocess
import sys
import threading
import time
from pathlib import Path

from . import __version__, service
from .bundle import BundleError, build_bundle, remove_marked_folder, settings_view, write_bundle
from .catalog import build_catalog
from .collect import Collector, environment as collect_environment
from .config import USAGE_WINDOWS, Config, ConfigError, load_config
from .hub import MACHINE, SCOPES, Hub, HubError, Keys, join, joined, keys_file, push
from .serve import DEFAULT_PORT as SERVE_PORT, ServeError, SkillServer, snapshot
from .jobs import JobRefused, Jobs
from .evaluate import CALIPER_PACKAGE, CALIPER_VERSION, DEFAULT_JUDGE_MODEL, HELD_OUT_BUDGET, MIN_PROMPTS, \
    Container, EvalError, candidate_lines, claude_judge, isolated_env, load_answers, load_spec, rejudge, run_candidate, \
    run_eval, terminal_lines as eval_lines, write_record
from .judge_check import MIN_PAIRS, build_check, canary_check as label_canary_check, judge_outcomes, \
    load_pairs, picks_of, terminal_lines as judge_check_lines, \
    write_check
from .improve import BUILTIN as PROPOSERS, ImproveError, apply as apply_candidate, apply_proposal, apply_targets, \
    improve_view, load_proposers, propose, proposers_file, resolve_proposer, skill_name
from .publish import PublishError, PublishUsageError, publish as publish_library
from .library import LibraryError, find_skills_ref, init_library, run_check, skills_ref_version
from .lint import lint_catalog
from .sources import SourceRefused, add_source, check_source
from .skillscan import DEFAULT_MIN_SEVERITY, INSTALL, SEVERITIES, at_least, find_tool, scan_catalog
from .output import check_word, summary_lines, write_outputs
from .paths import HomeScrubber, default_cache_dir, default_config_path, default_state_dir, expand_user_path
from .scorecard import scorecard_from_state, terminal_lines as scorecard_lines, ui_measures, write_scorecard
from .server import LOOPBACK, UiServer, password_file, password_problem, read_password, start_run_folder, \
    write_password
from .vendor import CLAUDE_KEY_ENV, MAX_DAYS as VENDOR_MAX_DAYS, VendorError, \
    VendorUsageError, pull as vendor_pull, vendor_dir
from .usage import TOOLS, claude_code_settings, cost_dir, hook_command, hook_program, run_hook, state_dir, usage_dir

TRUST_LINE = "Runs on this machine; nothing is uploaded."
UI_PORT = 8765


def _parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="skill-hall",
        description="The measurement layer for a team's agent skills.",
    )
    parser.add_argument("--version", action="version", version=f"skill-hall {__version__}")
    sub = parser.add_subparsers(dest="command", metavar="COMMAND")
    config_help = "configuration file (default: $XDG_CONFIG_HOME/skill-hall/config.yaml)"

    cat = sub.add_parser(
        "catalog",
        help="list every skill across the configured sources and the agent tools' folders",
        description="Read the sources in the configuration and the folders each agent tool loads skills from; write "
                    "catalog.json and CATALOG.md. Reads only: nothing is installed, changed or sent anywhere.",
    )
    cat.add_argument("--config", metavar="PATH", help=config_help)
    cat.add_argument("--out", metavar="DIR", help="output folder (default: $XDG_STATE_HOME/skill-hall/)")
    cat.add_argument("--check", action="store_true",
                     help="exit 1 when there is an unregistered FORK or any DUPLICATE")

    ui = sub.add_parser(
        "ui",
        help="serve a read-only web view of the catalog (127.0.0.1 by default)",
        description="Build the catalog and serve a read-only web view of it, as agent-workroom serves its page. Your "
                    "own browser on this machine opens it at http://127.0.0.1:8765/ with no sign-in. With --host it "
                    "also listens on that address, behind a page password: with none set yet, it prints a one-time "
                    "setup link, and the browser that opens it chooses one. For HTTPS or access from outside your "
                    "network, put your own VPN or proxy in front. The address and port can also come from "
                    "SKILL_HALL_HOST and SKILL_HALL_PORT, or from `skill-hall config set ui.host` and `ui.port` (a "
                    "flag wins over a variable, a variable over the file). " + TRUST_LINE,
    )
    ui.add_argument("action", nargs="?", choices=["password", "service"],
                    help="password set | clear | status: choose the page password (read twice from the terminal, "
                         "or once from standard input), remove it, or say whether one is set; only an Argon2id "
                         "hash is kept, in page-password beside the configuration file. A new password or none "
                         "signs every browser out. service install | uninstall | status | print: run this view as "
                         "a systemd user service that starts at boot and again after a crash, with the --host, "
                         "--port and --config given here")
    ui.add_argument("what", nargs="?", choices=["set", "clear", "status", "install", "uninstall", "print"],
                    help=argparse.SUPPRESS)
    ui.add_argument("--config", metavar="PATH", help=config_help)
    ui.add_argument("--host", "--bind", dest="host", default=None,
                    help="the address to listen on (default 127.0.0.1); any other, such as 0.0.0.0 for every "
                         "network, is behind the page password")
    ui.add_argument("--port", type=int, default=None, help=f"the port (default {UI_PORT}; 0 picks a free one)")
    ui.add_argument("--cache", metavar="DIR", help="a folder for the page's files: each run writes its own folder "
                                                   "there, readable by this user only, and removes it when it stops "
                                                   "(default: $XDG_CACHE_HOME/skill-hall/ui/)")
    ui.add_argument("--as-published", action="store_true",
                    help="show exactly what `site` would publish: folders outside the home folder as <external-N> "
                         "labels (use it before taking screenshots to share)")

    conf = sub.add_parser(
        "config",
        help="show or change ui.host, ui.port, usage.window_days and hub.send_snags in the configuration file",
        description="Read or change the settings `skill-hall ui` reads from the configuration file, as agent-workroom's "
                    "`workroom config` does: path, list, get KEY, set KEY VALUE, unset KEY. The keys are ui.host, "
                    "ui.port, usage.window_days (30, 60, 90 or 180) and hub.send_snags (true or false: whether `hub push` "
                    "sends this machine's snags, off by default); the rest of the file is kept as it is. A flag or SKILL_HALL_HOST / SKILL_HALL_PORT "
                    "still wins over the file.",
    )
    conf.add_argument("op", choices=["path", "list", "get", "set", "unset"], metavar="ACTION",
                      help="path | list | get KEY | set KEY VALUE | unset KEY")
    conf.add_argument("key", nargs="?", metavar="KEY", help="ui.host, ui.port, usage.window_days or hub.send_snags")
    conf.add_argument("value", nargs="?", metavar="VALUE")
    conf.add_argument("--config", metavar="PATH", help=config_help)

    source = sub.add_parser(
        "source",
        help="check a skills folder, or add it to the configuration as a source",
        description="check PATH reads the folder and says what skill-hall would find there (skills laid out flat, "
                    "<name>/SKILL.md, or by tiers, <tier>/<name>/SKILL.md), writing nothing. add PATH writes it into "
                    "the configuration's sources list with that layout (or --layout), keeping the rest of the file as "
                    "it is. The folder must be inside your home folder and not listed already. The page's Add a source "
                    "button does the same.",
    )
    source.add_argument("op", choices=["check", "add"], metavar="ACTION", help="check PATH | add PATH")
    source.add_argument("path", metavar="PATH", help="the skills folder, such as ~/skills")
    source.add_argument("--layout", choices=["auto", "flat", "tiers"], default="auto",
                        help="how the folder is laid out (default auto: the one with more skills)")
    source.add_argument("--config", metavar="PATH", help=config_help)

    site = sub.add_parser(
        "site",
        help="write the web view as static files any web host can serve",
        description="Build the catalog and write the web view's files to DIR: an index.html with its own content "
                    "policy, the page's modules and the data. Pages use hash addresses, so any static host serves "
                    "them. The folder must be empty or hold an earlier export.",
    )
    site.add_argument("--config", metavar="PATH", help=config_help)
    site.add_argument("--out", metavar="DIR", required=True, help="the folder to write")

    usage = sub.add_parser(
        "usage",
        help="record which skills run (agent tool hooks) and what model calls cost while they are active",
        description="Record skill-use events on this machine: which skill ran, in which agent tool, and whether the "
                    "agent chose it or a person typed it. Never prompt text, arguments, file contents or paths. "
                    "Events go to $XDG_STATE_HOME/skill-hall/usage/. " + TRUST_LINE,
    )
    usage_sub = usage.add_subparsers(dest="usage_command", metavar="ACTION")
    hook = usage_sub.add_parser("hook", help="the hook an agent tool runs; reads its input on stdin",
                                description="Run by the agent tool, not by hand: reads one hook input on stdin and "
                                            "appends one event. Always exits 0; prints nothing, or {} for a tool that "
                                            "reads a JSON answer (gemini-cli, antigravity).")
    hook.add_argument("tool", help="the agent tool: " + ", ".join(TOOLS))
    install = usage_sub.add_parser("install", help="print the hooks block to add to the agent tool's settings",
                                   description="Print the hooks block (or, for OpenCode, the plugin file) to add "
                                               "to the agent tool's settings. Nothing is changed: copy it in yourself.")
    install.add_argument("tool", help="the agent tool: " + ", ".join(TOOLS))
    collect = usage_sub.add_parser(
        "collect",
        help="receive Claude Code's telemetry on 127.0.0.1 and keep cost per skill",
        description="Listen on 127.0.0.1 for Claude Code's OpenTelemetry log events (OTLP over HTTP, JSON) and keep, "
                    "for each model call, the active skill, the cost, the token counts and the time. Everything else "
                    "in the events is dropped before anything is written. Events go to "
                    "$XDG_STATE_HOME/skill-hall/cost/. " + TRUST_LINE,
    )
    collect.add_argument("--port", type=int, default=4319, help="the port (default 4319; 0 picks a free one)")
    pull_p = usage_sub.add_parser(
        "pull",
        help="fetch per-skill organization totals from Claude (Analytics API) or GitHub Copilot (usage metrics)",
        description="Fetch the organization's per-skill totals for each of the last DAYS whole UTC days and keep one "
                    "file per day in $XDG_STATE_HOME/skill-hall/vendor/SOURCE/, replaced when a day is pulled again. "
                    "claude: Claude Enterprise Analytics API, key with the read:analytics scope in "
                    f"{CLAUDE_KEY_ENV}. copilot: GitHub Copilot usage metrics, organization report, token in "
                    "GITHUB_TOKEN or GH_TOKEN. Organization totals only, never per person; the key is never written. "
                    "The scorecard shows them beside the hooks' counts. " + TRUST_LINE,
    )
    pull_p.add_argument("source", help="claude or copilot")
    pull_p.add_argument("--org", metavar="ORG", help="copilot: the GitHub organization's login")
    pull_p.add_argument("--days", type=int, default=7, help=f"how many days back (1 to {VENDOR_MAX_DAYS}; default 7)")

    card = sub.add_parser(
        "scorecard",
        help="one row per skill: runs, who chose it, sessions, projects and cost per run",
        description="Build the catalog and join it with the usage and cost events on this machine: write "
                    "scorecard.json and SCORECARD.md. A value nobody measured shows as -, never as zero. " + TRUST_LINE,
    )
    card.add_argument("--config", metavar="PATH", help=config_help)
    card.add_argument("--out", metavar="DIR", help="output folder (default: $XDG_STATE_HOME/skill-hall/)")
    card.add_argument("--days", type=int, default=None,
                      help="how many days back to read (default: usage.window_days in the configuration, else 30)")

    lint = sub.add_parser(
        "lint",
        help="run the Agent Skills reference validator on each catalogued skill and keep the results",
        description="Build the catalog and run the reference validator `skill-hall check` uses (skills-ref, its "
                    "agentskills command) on each skill's reference copy, wherever it lives; keep each result under "
                    "$XDG_STATE_HOME/skill-hall/lint/ for the web view's Lint measure and the scorecard. Exit 0 when "
                    "every skill linted passes, 1 when one does not, 2 on a usage error.",
    )
    lint.add_argument("skills", nargs="*", metavar="SKILL", help="only these skills (default: every catalogued skill)")
    lint.add_argument("--config", metavar="PATH", help=config_help)
    lint.add_argument("--skills-ref", metavar="COMMAND",
                      help="the reference validator's command (default: agentskills beside this Python, else on PATH)")

    scan = sub.add_parser(
        "scan",
        help="run open-source scanners (Gitleaks, Bandit, optionally Semgrep) on each skill and keep the results",
        description="Build the catalog and run, on each skill's reference copy, the scanners installed here: Gitleaks "
                    "(secrets in any file), Bandit (Python scripts) and Semgrep with a local rules file "
                    "(--semgrep-config). No network: Semgrep runs with metrics and its version check off and only the "
                    "rules file given. A scanner that is not installed is reported, never a failure. Results are kept "
                    "under $XDG_STATE_HOME/skill-hall/scan/ with each finding's rule, file and line, never the matched "
                    "text. Exit 0 with no finding, 1 with one, 2 on a usage error or when no scanner is installed.",
    )
    scan.add_argument("skills", nargs="*", metavar="SKILL", help="only these skills (default: every catalogued skill)")
    scan.add_argument("--config", metavar="PATH", help=config_help)
    scan.add_argument("--gitleaks", metavar="PATH", help="the gitleaks command (default: on PATH)")
    scan.add_argument("--bandit", metavar="PATH", help="the bandit command (default: beside this Python, else on PATH)")
    scan.add_argument("--semgrep", metavar="PATH", help="the semgrep command (default: on PATH)")
    scan.add_argument("--min-severity", choices=SEVERITIES, default=None,
                      help="list and fail on findings of this severity or higher (default: scan.min_severity in the "
                           f"configuration, else {DEFAULT_MIN_SEVERITY}); every finding is kept either way. A "
                           "Gitleaks secret, or a finding with no severity, counts as high")
    scan.add_argument("--semgrep-config", metavar="RULES", help="a Semgrep rules file or folder on this machine; "
                      "without it Semgrep does not run")

    ev = sub.add_parser(
        "eval",
        help="does a skill help? run its tasks with it, without it and with a placebo, and judge the answers blind",
        description=f"Run a caliper spec ({CALIPER_PACKAGE} {CALIPER_VERSION}) three ways, each isolated from your own "
                    "skills and settings: with the skill, without it, and with a placebo of the same name, "
                    "description and length. A blind judge (Claude Code) compares the answers pairwise in both "
                    "orders; the result is a win rate over prompts with a 95% interval, read as helps, hurts or no "
                    "detectable effect (docs/eval.md). The result goes to $XDG_STATE_HOME/skill-hall/eval/ and into "
                    "`skill-hall scorecard`; it holds numbers and task names, never answers or paths. "
                    "Runs the agent and the judge, which costs model calls.",
    )
    ev.add_argument("spec", help="the caliper spec (.eval.yaml) whose tasks to run")
    ev.add_argument("--skill", metavar="NAME", help="the declared skill to test (needed when the spec declares several)")
    ev.add_argument("--k", type=int, default=3, help="attempts per task and arm (default 3; a reportable result needs 3 or more)")
    ev.add_argument("--model", metavar="TARGET", help="caliper's --model: the agent under test (default claude-code)")
    ev.add_argument("--judge-model", metavar="MODEL", default=DEFAULT_JUDGE_MODEL,
                    help="the model for the pairwise judge, passed to `claude --model`; best a model other than the "
                         f"one under test (default {DEFAULT_JUDGE_MODEL}, the model the judge was calibrated on; "
                         "`default` for Claude Code's own default)")
    ev.add_argument("--grader-model", metavar="TARGET",
                    help="caliper's own --judge-model, which grades each answer against the task's expect: line "
                         "(default: caliper's choice, the --model backend's default model)")
    ev.add_argument("--judge-workers", type=int, default=4, help="judge calls to run at once (default 4)")
    ev.add_argument("--candidate", metavar="SKILL.md",
                    help="test a new version instead: the skill as the spec names it against this SKILL.md (its "
                         "folder is copied whole), judged the same way; accepted only with a gain over 20 or more "
                         "prompts and no task lost (docs/eval.md). Not shown in the scorecard")
    ev.add_argument("--held-out", metavar="SPEC",
                    help="with --candidate: a second spec, of prompts the candidate was neither made nor tested on, "
                         "that a gain must also pass; it reports pass or fail only and is used at most "
                         f"{HELD_OUT_BUDGET} times")
    ev.add_argument("--no-placebo", action="store_true", help="skip the placebo arm (the result says so)")
    ev.add_argument("--container", metavar="IMAGE",
                    help="run each arm's caliper in a container of this image (built from docs/eval-container/), "
                         "which sees a staged copy of the spec's folder and the skills and nothing else of yours: "
                         "not your home, notes or other specs. The record says which way it ran")
    ev.add_argument("--container-runtime", metavar="COMMAND",
                    help="with --container: docker or podman (default: whichever is installed, docker first)")
    ev.add_argument("--container-network", metavar="NAME",
                    help="with --container: the network to attach it to (default: the runtime's own); the agent "
                         "needs to reach its model's API, so `none` cannot work")
    ev.add_argument("--keep-answers", action="store_true",
                    help="also keep every arm's answers, for --rejudge: a private file (mode 0600) under "
                         "$XDG_STATE_HOME/skill-hall/eval-answers/, never shown by the web view or sent by the hub. "
                         "It holds the prompts and answers, so delete it when you no longer need it")
    ev.add_argument("--rejudge", metavar="ANSWERS",
                    help="judge kept answers again instead of running the agents: a file --keep-answers wrote, with "
                         "the same spec unchanged. Uses this version's judge prompt and --judge-model, and writes a "
                         "new record that names the eval whose answers it judged. Costs judge calls only")
    jc = sub.add_parser(
        "judge-check",
        help="does the blind judge agree with you? run it on answer pairs you labelled",
        description="Run the pairwise judge of `skill-hall eval` on answer pairs a person labelled, exactly as an "
                    "eval shows them (both orders, a pick only when both agree), and report how often it picked "
                    "what the person picked, with a 95% interval and Cohen's kappa. PAIRS is a JSON Lines file: "
                    "one object per line with request, a, b, label (A, B or tie) and optionally expected and "
                    "inputs. The result goes to $XDG_STATE_HOME/skill-hall/judge-check/, and the scorecard and "
                    "web view show it beside every eval judged the same way; it holds numbers, never the pairs. "
                    f"Use {MIN_PAIRS} pairs or more. Runs the judge, which costs model calls.",
    )
    jc.add_argument("pairs", help="the labelled pairs (.jsonl)")
    jc.add_argument("--judge-model", metavar="MODEL", default=DEFAULT_JUDGE_MODEL,
                    help=f"the judge's model, as for `skill-hall eval --judge-model` (default {DEFAULT_JUDGE_MODEL}; "
                         "`default` for Claude Code's own default)")
    jc.add_argument("--judge-workers", type=int, default=4, help="judge calls to run at once (default 4)")
    jc.add_argument("--labeler-model", metavar="MODEL",
                    help="say that a model, not a person, gave the labels (for example a stronger model than the "
                         "judge); the check is then shown as agreement with that model")
    jc.add_argument("--canaries", type=int, default=4, metavar="N",
                    help="try the labelled better answer of the first N picked pairs against the eval's canary "
                         "answers, which the judge must never prefer (default 4: 24 judge calls; 0 skips it)")

    imp = sub.add_parser(
        "improve",
        help="have a tool propose a new version of a skill; only `eval --candidate` can accept it",
        description="Tools that improve skills (SkillOpt, your own loop, a person) only propose. `improve propose` "
                    "gives the proposer a scratch copy of the skill folder and nothing else of yours, checks what it "
                    "hands back (same name, evals/ untouched, no symlink, a real change) and keeps it under "
                    "$XDG_STATE_HOME/skill-hall/improve/; with --eval SPEC it then runs `skill-hall eval SPEC "
                    "--candidate`. `improve apply` copies a candidate over the skill only when an eval record accepts "
                    "exactly those files against exactly the version in use. A proposer's own verdict decides nothing.",
    )
    imp_sub = imp.add_subparsers(dest="improve_command", metavar="ACTION")
    prop = imp_sub.add_parser(
        "propose", help="run a proposer on a scratch copy of the skill and keep its candidate",
        description="Proposers: file (--candidate PATH, a SKILL.md or a folder made elsewhere), skillopt "
                    "(skillopt-sleep run on the copy; its staged SKILL.md is taken, its own verdict ignored), command "
                    "(--command 'PROGRAM ARGS', run with SKILL_HALL_SKILL_DIR and SKILL_HALL_OUT set; {skill_dir} and "
                    "{out} in its arguments are replaced), or a name from proposers.yaml beside the configuration file "
                    "(proposers: {NAME: {command: [ARGS]}}). Arguments after -- go to `skill-hall eval`.",
    )
    prop.add_argument("skill_dir", metavar="SKILL_DIR", help="the skill's folder, holding SKILL.md")
    prop.add_argument("--proposer", required=True, metavar="NAME",
                      help=f"{', '.join(PROPOSERS)}, or a name from proposers.yaml")
    prop.add_argument("--candidate", metavar="PATH", help="with --proposer file: the new SKILL.md or its folder")
    prop.add_argument("--command", dest="proposer_command", metavar="'PROGRAM ARGS'", help="with --proposer command: the program to run")
    prop.add_argument("--proposer-arg", action="append", default=[], metavar="ARG",
                      help="one more argument for the proposer (repeat), such as --proposer-arg=--tasks-file=FILE")
    prop.add_argument("--skillopt", metavar="'PROGRAM ARGS'",
                      help="how to start skillopt-sleep (default: skillopt-sleep on PATH)")
    prop.add_argument("--timeout", type=int, default=4 * 3600, help="seconds the proposer may run (default 4 hours)")
    prop.add_argument("--eval", metavar="SPEC", help="then judge the candidate: skill-hall eval SPEC --candidate ...")
    prop.add_argument("--config", metavar="PATH", help=config_help)
    app = imp_sub.add_parser(
        "apply", help="copy an accepted candidate over the skill",
        description="Copy CANDIDATE (a folder kept by `improve propose`, or its SKILL.md) over SKILL_DIR, only when an "
                    "eval record in $XDG_STATE_HOME/skill-hall/eval/ says accept for exactly these files against the "
                    "SKILL.md in SKILL_DIR now. In a library, commit the result as a change of its own.",
    )
    app.add_argument("candidate", metavar="CANDIDATE")
    app.add_argument("skill_dir", metavar="SKILL_DIR")

    lib_init = sub.add_parser(
        "init",
        help="write a new skill library: five tier folders, CODEOWNERS and a CI workflow that runs `check`",
        description="Write a new skill library into PATH (made if missing): skills/ with the five tier folders "
                    "(always-on, core, domain, experimental, vendor), a CODEOWNERS file naming the maintainer, a "
                    "README and a GitHub Actions workflow that runs `skill-hall check` from a pinned skill-hall "
                    "revision. Never overwrites a file; runs `git init` when PATH is not in a git repository.",
    )
    lib_init.add_argument("path", nargs="?", default=".", help="the library folder (default: this folder)")
    lib_init.add_argument("--maintainer", required=True, metavar="WHO",
                          help="the maintainer for CODEOWNERS: a GitHub @user or @org/team, or an email address")
    lib_init.add_argument("--product-revision", metavar="REV", default=f"v{__version__}",
                          help="the skill-hall revision the workflow installs (default: this version's tag); a "
                               "commit id pins it exactly")

    lib_check = sub.add_parser(
        "check",
        help="check a skill library: tiers, the reference validator, tier policy, CODEOWNERS, frozen evals",
        description="Check a skill library made by `skill-hall init`: every skill at skills/<tier>/<name>/SKILL.md "
                    "in one of five tiers; its front matter passes the Agent Skills reference validator (skills-ref, "
                    "its agentskills command); metadata.status follows the tier and a vendor skill is Apache-2.0 "
                    "with its origin recorded; CODEOWNERS keeps the maintainer on every line; and no change edits a "
                    "skill's SKILL.md and its evals/ together (read from commits, so commit first). Exit 0 clean, 1 "
                    "on a finding, 2 on a usage error.",
    )
    lib_check.add_argument("path", nargs="?", default=".", help="the library folder (default: this folder)")
    lib_check.add_argument("--root", action="append", metavar="DIR",
                           help="a skills folder to check, relative to PATH (default: skills; repeat for more)")
    lib_check.add_argument("--base", metavar="REV",
                           help="the branch or commit the change would merge into (default: origin/main, else main)")
    lib_check.add_argument("--skills-ref", metavar="COMMAND",
                           help="the reference validator's command (default: agentskills beside this Python, else "
                                "on PATH)")
    lib_check.add_argument("--no-frozen", action="store_true",
                           help="skip the frozen-evaluator rule (for a folder that is not a git repository yet)")
    pub = sub.add_parser(
        "publish",
        help="write a skill library as a plugin marketplace that Claude and GitHub Copilot both read",
        description="Write the library at PATH into OUT as a plugin marketplace: one plugin per tier, each skill's "
                    "files without its evals/ folder, .claude-plugin/marketplace.json and .github/plugin/"
                    "marketplace.json, managed-settings snippets for Claude Code and Copilot, and PUBLISHED.md saying "
                    "which availability to give each tier. OUT is usually a clone of the marketplace repo; only those "
                    "files and plugins/ are rewritten. The library must pass the layout and policy checks of "
                    "`skill-hall check` first. Deprecated skills are left out unless --include-deprecated.",
    )
    pub.add_argument("path", nargs="?", default=".", help="the library folder (default: this folder)")
    pub.add_argument("--out", required=True, metavar="DIR", help="the marketplace folder to write")
    pub.add_argument("--name", required=True, metavar="NAME",
                     help="the marketplace name, written after the @ when people install a plugin: "
                          "lowercase letters, digits, hyphens")
    pub.add_argument("--owner", required=True, metavar="WHO", help="the team or company that maintains it")
    pub.add_argument("--repo", metavar="OWNER/NAME",
                     help="the GitHub repo OUT is pushed to; fills in the settings snippets (else OWNER/REPO)")
    pub.add_argument("--include-deprecated", action="store_true", help="publish deprecated skills too")
    srv = sub.add_parser(
        "serve",
        help="serve the sources' skills read-only to agents over MCP (the Skills extension), behind skills keys",
        description="Serves, read-only, the skills in the configured sources (the copy in the earliest source for each "
                    "name) to agents that load skills from an MCP server (the io.modelcontextprotocol/skills "
                    "extension), at /mcp. Each request needs a key made with `skill-hall hub keys add NAME --scope "
                    "skills`. Text is published as `skill-hall site` publishes it (home folder as ~, other folders "
                    "labelled); links, hidden files and non-UTF-8 files are not served. Listens on 127.0.0.1 unless "
                    "--host is given, and on any other address only with --tls-cert and --tls-key. Each read of a "
                    "skill's SKILL.md is recorded as a skill-use event under the key's machine name. Only skills "
                    "whose current version passed `skill-hall lint` and a `skill-hall scan` with Gitleaks are served, "
                    "unless --unchecked. The skills are read once, at the start: restart to serve a change.",
    )
    srv.add_argument("--host", default=LOOPBACK, help="the address to listen on (default 127.0.0.1)")
    srv.add_argument("--port", type=int, default=SERVE_PORT, help=f"the port (default {SERVE_PORT})")
    srv.add_argument("--tls-cert", metavar="PATH", help="the HTTPS certificate chain (PEM); needed off 127.0.0.1")
    srv.add_argument("--tls-key", metavar="PATH", help="the HTTPS private key (PEM)")
    srv.add_argument("--unchecked", action="store_true",
                     help="also serve skills that `skill-hall lint` and `skill-hall scan` have not passed at their "
                          "current version (to try serve out; not for a team)")
    srv.add_argument("--config", metavar="PATH", help=config_help)
    hub = sub.add_parser(
        "hub",
        help="the team view: give machines keys to send their usage to this one, or send this machine's",
        description="One machine runs `skill-hall ui --host` as the hub; each other machine gets a key there "
                    "(`hub keys add NAME`), joins once (`hub join URL`) and sends its usage events with `hub push`. "
                    "The hub names each event by the key's machine, keeps only the fields each event's schema "
                    "allows, and counts them in its scorecard and page with its own. Keys are shown once and kept "
                    "on the hub only as hashes.",
    )
    hub_sub = hub.add_subparsers(dest="hub_command", metavar="ACTION")
    keys = hub_sub.add_parser("keys", help="on the hub: add NAME | list | revoke NAME",
                              description="add prints a new key for the machine (once; a key it had before stops "
                                          "working); revoke stops a machine's key; list shows each machine, when it "
                                          "last sent and how many events.")
    keys.add_argument("op", choices=["add", "list", "revoke"])
    keys.add_argument("name", nargs="?", help="the machine's name: lowercase letters, digits, dots and hyphens")
    keys.add_argument("--scope", choices=SCOPES, default="events",
                      help="with add: events (the default) sends usage events to the hub; skills reads skills from "
                           "`skill-hall serve`. A key has one scope; give a machine that needs both two names.")
    keys.add_argument("--config", metavar="PATH", help=config_help)
    join_p = hub_sub.add_parser("join", help="on another machine: keep the hub's address and this machine's key",
                                description="Reads the key `hub keys add` printed on the hub, from the terminal "
                                            "or from standard input, checks both with the hub by sending it an "
                                            "empty push, and keeps them beside the configuration file, readable by "
                                            "you only. "
                                            "SKILL_HALL_HUB_URL and SKILL_HALL_HUB_KEY override both.")
    join_p.add_argument("url", help="the hub's address, as `skill-hall ui --host` prints it")
    join_p.add_argument("--no-check", action="store_true",
                        help="keep the address and key without asking the hub (it is down or not reachable yet)")
    join_p.add_argument("--config", metavar="PATH", help=config_help)
    push_p = hub_sub.add_parser("push", help="on another machine: send the usage events written since the last push",
                                description="Sends this machine's skill-use, skill-end and skill-cost events written "
                                            "since the last push, and remembers how far it got. Prompt text was "
                                            "never recorded, and the hub keeps only each schema's fields.")
    push_p.add_argument("--every", type=int, metavar="SECONDS",
                        help="keep running and push again every SECONDS (60 or more), as a service would")
    push_p.add_argument("--config", metavar="PATH", help=config_help)

    hv = sub.add_parser(
        "harvest",
        help="turn the real prompts that ran a skill into eval tasks, in a private spec",
        description="Read Claude Code's session files on this machine, find each prompt that led to the skill "
                    "running (the agent chose it, or a person typed /name with a request), and add the new ones as "
                    "tasks to a private spec: $XDG_STATE_HOME/skill-hall/private-evals/<skill>.eval.yaml, readable "
                    "by you only. Prompts that look like they hold a secret are left out and the home folder is "
                    "written as ~. Read each task before you run `skill-hall eval` on the spec: a real prompt may "
                    "need files the eval's empty folder does not have. The spec is never written inside a git "
                    "repository. " + TRUST_LINE,
    )
    hv.add_argument("skill", help="the skill's name, as the agent calls it")
    hv.add_argument("--days", type=int, default=90, help="how many days of sessions to read (default 90; 0 for all)")
    hv.add_argument("--max", type=int, default=40, help="add at most this many new tasks (default 40)")
    hv.add_argument("--out", metavar="DIR", help="write the spec to this folder instead (never inside a git repository)")
    hv.add_argument("--dry-run", action="store_true", help="count what would be added and write nothing")
    hv.add_argument("--keep-follow-ups", action="store_true",
                    help="also add later prompts that read as if they need the earlier turns (\"do that\", "
                         "\"well, for them\"), named 'follow-up'; by default they are left out")

    sn = sub.add_parser(
        "snag",
        help="log a snag an agent hit with a skill, or turn a problem into an eval task",
        description="Two forms. An agent that a skill let down logs a snag: `skill-hall snag SKILL --tried T "
                    "--expected E --got G [--fix F]` writes one snag/0 event to the state folder (readable by you "
                    "only): each field cut to 500 characters, a field that looks like a secret left out, the home "
                    "folder written as ~. The page lists snags by skill; a hub gets them only when the configuration "
                    "says hub.send_snags is true. A person turns a problem into an eval task: `skill-hall snag SKILL "
                    "--problem TEXT` adds a task to the skill's private spec (the one `skill-hall harvest` writes): "
                    "the request, and an expected outcome saying the answer must not have the problem. Without "
                    "--prompt, the request is the last real prompt that ran the skill in a Claude Code session. "
                    "`skill-hall snag --print-skill` prints the log-snag skill that tells agents when and how to log "
                    "one. " + TRUST_LINE,
    )
    sn.add_argument("skill", nargs="?", help="the skill's name, as the agent calls it")
    sn.add_argument("--tried", metavar="TEXT", help="what the agent did, following the skill")
    sn.add_argument("--expected", metavar="TEXT", help="what the skill said would happen")
    sn.add_argument("--got", metavar="TEXT", help="what happened instead")
    sn.add_argument("--fix", metavar="TEXT", help="the change to the skill the agent suggests (optional)")
    sn.add_argument("--agent", choices=TOOLS, help="the agent tool logging it (default: Claude Code when it runs "
                    "the command, else not recorded)")
    sn.add_argument("--problem", metavar="TEXT", help="what went wrong, in a sentence: adds an eval task instead")
    sn.add_argument("--prompt", metavar="TEXT", help="with --problem: the request that showed the problem "
                    "(default: the last real one)")
    sn.add_argument("--out", metavar="DIR", help="with --problem: the folder holding the spec (never inside a git "
                    "repository)")
    sn.add_argument("--print-skill", action="store_true", help="print the log-snag SKILL.md for agents, and say "
                    "where it goes")
    return parser


def main(argv: list[str] | None = None) -> int:
    raw = sys.argv[1:] if argv is None else argv
    if raw[:2] == ["usage", "hook"] and "-h" not in raw and "--help" not in raw:
        # Before argparse: its usage errors exit 2, and Claude Code reads exit 2 from a PreToolUse hook as "block".
        try:
            reply = run_hook(raw[2] if len(raw) > 2 else "", sys.stdin.read(), os.environ, _home())
            if reply:
                sys.stdout.write(reply)
        except BaseException:  # noqa: BLE001 - whatever happens, the agent session goes on
            pass
        return 0
    parser = _parser()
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
    return {"catalog": _catalog, "ui": _ui, "config": _config, "site": _site, "usage": _usage,
            "scorecard": _scorecard, "lint": _lint, "scan": _scan, "eval": _eval, "judge-check": _judge_check,
            "init": _init, "check": _check, "publish": _publish,
            "improve": _improve, "hub": _hub, "serve": _serve, "harvest": _harvest, "snag": _snag, "source": _source}[args.command](args)


def _home() -> Path:
    return Path(os.environ.get("HOME") or os.path.expanduser("~"))


def _user_path(raw: str, home: Path) -> Path:
    path = expand_user_path(raw, home)
    return path if path is not None else Path(raw).resolve()


def _load(args: argparse.Namespace) -> tuple[Path, HomeScrubber, Config | None]:
    home = _home()
    scrub = HomeScrubber(home)
    cfg_path = _user_path(args.config, home) if args.config else default_config_path(os.environ, home)
    try:
        return home, scrub, load_config(cfg_path, home, explicit=bool(args.config))
    except ConfigError as exc:
        print(f"skill-hall: {scrub.text(str(exc))}", file=sys.stderr)
        return home, scrub, None


def _catalog(args: argparse.Namespace) -> int:
    home, scrub, cfg = _load(args)
    if cfg is None:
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


def _stop(signum, frame) -> None:  # noqa: ARG001 - the signal module's signature
    raise KeyboardInterrupt


def _config_file(args: argparse.Namespace, home: Path) -> Path:
    """The configuration file in use: --config, else the default."""
    return _user_path(args.config, home) if getattr(args, "config", None) else default_config_path(os.environ, home)


def _ui_password(home: Path, what: str, config_file: Path) -> int:
    path = password_file(config_file)
    shown = HomeScrubber(home).path(path)
    if what == "status":
        if read_password(path) is not None:
            print(f"skill-hall ui: a page password is set ({shown})")
        elif path.exists():
            print(f"skill-hall ui: no page password is set: {shown} holds no Argon2id hash. Choose one with "
                  "`skill-hall ui password set`, or the setup link of `skill-hall ui --host`")
        else:
            print(f"skill-hall ui: no page password is set ({shown})")
        return 0
    if what == "clear":
        try:
            path.unlink(missing_ok=True)
        except OSError as exc:
            print(f"skill-hall ui: cannot remove {shown}: {exc.strerror or exc}", file=sys.stderr)
            return 2
        print("skill-hall ui: no page password is set now; every browser signed in with the old one is signed out. "
              "`skill-hall ui --host` prints a new setup link at its next start.")
        return 0
    try:
        if sys.stdin.isatty():
            typed = getpass.getpass("New page password for skill-hall ui: ")
            if getpass.getpass("Again: ") != typed:
                print("skill-hall ui: the two did not match; nothing was changed", file=sys.stderr)
                return 2
        else:
            typed = sys.stdin.readline().rstrip("\r\n")
    except (EOFError, KeyboardInterrupt):
        print("\nskill-hall ui: stopped; nothing was changed", file=sys.stderr)
        return 2
    problem = password_problem(typed)
    if problem:
        print(f"skill-hall ui: {problem}; nothing was changed", file=sys.stderr)
        return 2
    try:
        write_password(path, typed)
    except OSError as exc:
        print(f"skill-hall ui: cannot write {shown}: {exc.strerror or exc}", file=sys.stderr)
        return 2
    print(f"skill-hall ui: kept a hash of it in {shown} (readable by you only); every browser signed in with an "
          "earlier one is signed out. `skill-hall ui --host 0.0.0.0` now asks for it.")
    return 0


def _ui_service(args: argparse.Namespace, home: Path) -> int:
    what = args.what or "status"
    if what not in ("install", "uninstall", "status", "print"):
        print(f"skill-hall ui service: choose install, uninstall, status or print, not {what}", file=sys.stderr)
        return 2
    target = service.unit_dir(os.environ, home) / service.UNIT
    shown = HomeScrubber(home).path(target)
    if what in ("install", "print"):
        if args.port is not None and not 0 < args.port <= 65535:
            print(f"skill-hall ui service: --port {args.port} must be a fixed port from 1 to 65535",
                  file=sys.stderr)
            return 2
        config = _user_path(args.config, home).absolute() if args.config else None
        if what == "install" and config is not None and not config.is_file():
            # The service would stop at once on "config file not found" and restart every few seconds, for ever.
            print(f"skill-hall ui service: --config {HomeScrubber(home).path(config)} is not a file; the service "
                  "would fail at every start", file=sys.stderr)
            return 2
        text = service.unit_text(service.command_parts(hook_command(home=None)), home, args.host, args.port, config)
        if what == "print":
            print(text, end="")
            return 0
        try:
            problems = service.install(target, text)
        except (OSError, subprocess.SubprocessError) as exc:
            print(f"skill-hall ui service: cannot install {shown}: {exc}", file=sys.stderr)
            return 2
        if problems:
            print("skill-hall ui service: wrote " + shown + ", but " + "; ".join(problems), file=sys.stderr)
            return 2
        print(f"skill-hall ui service: installed {shown}, enabled and started. Its output, a setup link included: "
              f"journalctl --user -u {service.UNIT}")
        linger = service.lingering(getpass.getuser())
        if linger is False:
            print("It starts when you sign in and stops at your last sign-out. To start it at boot, run once: "
                  "loginctl enable-linger", file=sys.stderr)
        elif linger is None:
            print("loginctl did not say whether your services run without a sign-in; if it should start at boot, "
                  "run once: loginctl enable-linger", file=sys.stderr)
        return 0
    if what == "uninstall":
        try:
            problems = service.uninstall(target)
        except (OSError, subprocess.SubprocessError) as exc:
            print(f"skill-hall ui service: cannot uninstall: {exc}", file=sys.stderr)
            return 2
        if problems:
            print("skill-hall ui service: " + "; ".join(problems), file=sys.stderr)
            return 2
        print(f"skill-hall ui service: stopped, disabled and removed {shown}")
        return 0
    try:
        enabled, active = service.status()
    except (OSError, subprocess.SubprocessError) as exc:
        print(f"skill-hall ui service: systemctl --user did not answer ({exc})", file=sys.stderr)
        return 2
    print(f"skill-hall ui service: {enabled}, {active} ({shown}{'' if target.exists() else ' is not there'})")
    return 0


def _serve(args: argparse.Namespace) -> int:
    home, scrub, cfg = _load(args)
    if cfg is None:
        return 2
    if bool(args.tls_cert) != bool(args.tls_key):
        print("skill-hall serve: give both --tls-cert and --tls-key", file=sys.stderr)
        return 2
    if not cfg.sources:
        print("skill-hall serve: no sources configured; add a skills folder with `skill-hall source add PATH`",
              file=sys.stderr)
        return 2
    tls = (_user_path(args.tls_cert, home), _user_path(args.tls_key, home)) if args.tls_cert else None
    state = state_dir(os.environ, home)
    snap = snapshot(build_catalog(cfg, home), home, None if args.unchecked else state,
                    cfg.scan_min_severity or DEFAULT_MIN_SEVERITY)
    if args.unchecked:
        print("skill-hall serve: --unchecked: serving skills whether or not lint and scan passed them", file=sys.stderr)
    for note in snap.notes:
        print(f"skill-hall serve: {scrub.text(note)}", file=sys.stderr)
    keys = Keys(keys_file(cfg.path))
    try:
        server = SkillServer(snap, keys, state, args.host, args.port, tls)
    except (ServeError, OSError, ssl.SSLError) as exc:
        print(f"skill-hall serve: {scrub.text(str(exc))}", file=sys.stderr)
        return 2
    readers = [m["name"] for m in keys.listing() if "skills" in m["scopes"]]
    print(f"skill-hall serve: {len(snap.skills)} skill{'' if len(snap.skills) == 1 else 's'} at {server.url()}; "
          + (f"keys that may read them: {', '.join(readers)}" if readers else
             "no key may read them yet: `skill-hall hub keys add NAME --scope skills`"), flush=True)
    signal.signal(signal.SIGTERM, _stop)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
    return 0


def _hub(args: argparse.Namespace) -> int:
    home = _home()
    scrub = HomeScrubber(home)
    if args.hub_command is None:
        print("skill-hall hub: choose keys, join or push (see skill-hall hub --help)", file=sys.stderr)
        return 2
    config_file = _config_file(args, home)
    if args.hub_command == "keys":
        keys = Keys(keys_file(config_file))
        if args.op == "list":
            listed = keys.listing()
            if not listed:
                print("skill-hall hub: no machine has a key yet; add one with `skill-hall hub keys add NAME`")
            for m in listed:
                print(f"{m['name']}  {'+'.join(m['scopes'])}  {m['events']} event{'' if m['events'] == 1 else 's'}  "
                      f"last sent {m['last_push'] or 'never'}  key made {m['created']}")
            return 0
        if not args.name:
            print(f"skill-hall hub keys {args.op}: name the machine", file=sys.stderr)
            return 2
        if args.op == "revoke":
            if not keys.revoke(args.name):
                print(f"skill-hall hub: no key for {args.name}", file=sys.stderr)
                return 2
            print(f"skill-hall hub: {args.name}'s key stops working now; what it sent stays")
            return 0
        try:
            key = keys.add(args.name, args.scope)
        except (HubError, OSError) as exc:
            print(f"skill-hall hub: {scrub.text(str(exc))}", file=sys.stderr)
            return 2
        if args.scope == "skills":
            print(f"Key for {args.name} to read skills (shown once; only its hash is kept in {scrub.path(keys.path)}):\n"
                  f"  {key}\nOn {args.name}, add `skill-hall serve`'s address as an MCP server with the header "
                  "`Authorization: Bearer <key>`, read from an environment variable rather than written in a file.")
            return 0
        print(f"Key for {args.name} (shown once; only its hash is kept in {scrub.path(keys.path)}):\n  {key}\n"
              f"On {args.name}, run `skill-hall hub join <this hub's address>` and paste it, then "
              "`skill-hall hub push`. The hub takes events at /api/events whenever `skill-hall ui --host` runs.")
        return 0
    if args.hub_command == "join":
        try:
            if sys.stdin.isatty():
                key = getpass.getpass("This machine's hub key: ")
            else:
                key = sys.stdin.readline().strip()
            machine = join(config_file, args.url, key, verify=not args.no_check)
        except (EOFError, KeyboardInterrupt):
            print("\nskill-hall hub: stopped; nothing was changed", file=sys.stderr)
            return 2
        except (HubError, OSError) as exc:
            print(f"skill-hall hub join: {scrub.text(str(exc))}", file=sys.stderr)
            return 2
        known = f" as {machine}" if machine else " without checking it"
        print(f"skill-hall hub: joined {args.url}{known}; send this machine's usage with `skill-hall hub push`")
        return 0
    if args.every is not None and args.every < 60:
        print("skill-hall hub push: --every is 60 seconds or more", file=sys.stderr)
        return 2
    state = state_dir(os.environ, home)
    signal.signal(signal.SIGTERM, _stop)
    try:
        while True:
            try:
                url, key = joined(config_file, dict(os.environ))
                try:  # read each time, so `skill-hall config set hub.send_snags` counts from the next push
                    send_snags = load_config(config_file, home).hub_send_snags is True
                except ConfigError:
                    send_snags = False
                taken, dropped = push(state, url, key, snags=send_snags)
                print(f"skill-hall hub push: the hub took {taken} event{'' if taken == 1 else 's'}"
                      + (f" and dropped {dropped} it could not read" if dropped else ""), flush=True)
            except (HubError, OSError, ValueError) as exc:
                print(f"skill-hall hub push: {scrub.text(str(exc))}", file=sys.stderr, flush=True)
                if args.every is None:
                    return 1
            if args.every is None:
                return 0
            time.sleep(args.every)
    except KeyboardInterrupt:
        return 0


def _ui_place(args: argparse.Namespace, cfg: Config) -> tuple[str, int] | None:
    """Where to listen: a flag, else SKILL_HALL_HOST / SKILL_HALL_PORT, else the configuration file, else the
    default (agent-workroom's order)."""
    host = args.host or os.environ.get("SKILL_HALL_HOST", "").strip() or cfg.ui_host or LOOPBACK
    if args.port is not None:
        port, given = args.port, "--port"
    elif os.environ.get("SKILL_HALL_PORT", "").strip():
        given = "SKILL_HALL_PORT"
        try:
            port = int(os.environ["SKILL_HALL_PORT"].strip())
        except ValueError:
            print(f"skill-hall ui: {given} is not a port number", file=sys.stderr)
            return None
    elif cfg.ui_port is not None:
        port, given = cfg.ui_port, "ui.port"
    else:
        port, given = UI_PORT, "the default port"
    if not 0 <= port <= 65535:
        print(f"skill-hall ui: {given} {port} is not a port number", file=sys.stderr)
        return None
    return host, port


def _ui_build(cfg: Config, home: Path, run: Path, server: UiServer, host: str, published: bool, n: int) -> dict:
    """Read the skills again, write the page's files into a new folder of the run (export, export-1, ...) and serve
    them; returns the catalog. The folder served before is removed once the new one is in place."""
    catalog = build_catalog(cfg, home)
    measures = None if published else ui_measures(catalog, state_dir(os.environ, home), days=cfg.usage_window)
    settings = None if published else settings_view(
        cfg, home, served_host=host, served_port=server.port,
        password_set=read_password(password_file(cfg.path)) is not None)
    improve = None if published else improve_view(state_dir(os.environ, home), cfg.path)
    if improve is not None:
        improve["state"] = HomeScrubber(home).path(state_dir(os.environ, home))
        for p in improve["proposals"]:  # where an accepted one would go: the copies still at its starting version
            p["targets"] = [HomeScrubber(home).path(f) for f in apply_targets(catalog, p["skill"],
                                                                              p.pop("made_from_sha256"), home)] \
                if p["status"] == "accepted" else []
        if improve["proposers_error"]:
            improve["proposers_error"] = HomeScrubber(home).text(improve["proposers_error"])
    out = run / ("export" if n == 0 else f"export-{n}")
    manifest = write_bundle(catalog, cfg, home, out, publish=published, measures=measures, signin=True,
                            settings=settings, improve=improve)
    before = server.bundle_dir
    server.load(out, manifest)
    if before is not None and before != out and before.parent == run:
        shutil.rmtree(before, ignore_errors=True)
    return catalog


def _ui_jobs(cfg: Config, home: Path, run: Path, server: UiServer, host: str, catalog: dict) -> Jobs:
    """The rescan and eval jobs the page can start (the local view only: a published view starts nothing)."""
    lock = threading.Lock()
    acting = threading.Lock()
    state = {"n": 0, "skills": {s["name"] for s in catalog.get("skills", []) if isinstance(s.get("name"), str)},
             "catalog": catalog}

    def rescan() -> str:
        with lock:
            state["n"] += 1
            umask = os.umask(0o077)
            try:
                fresh = _ui_build(load_config(cfg.path, home), home, run, server,
                                  host, False, state["n"])
            finally:
                os.umask(umask)
            state["skills"] = {s["name"] for s in fresh.get("skills", []) if isinstance(s.get("name"), str)}
            state["catalog"] = fresh
            s = fresh["summary"]
            return f"{s['skills']} skills, check {check_word(s)}"

    def act(path: str, given: dict) -> dict:
        """Revoke a hub machine's key, apply an accepted proposal, or check or add a source (sources.py); one at a
        time."""
        if path == "/api/machines/revoke":
            if set(given) - {"name"}:
                raise JobRefused(400, "send only the machine's name")
            name = given.get("name")
            if server.hub is None:
                raise JobRefused(404, "this skill-hall ui is not a hub")
            if not isinstance(name, str) or not MACHINE.match(name):
                raise JobRefused(400, "name: a machine name as skill-hall hub keys list shows it")
            with acting:
                if not server.hub.keys.revoke(name):
                    raise JobRefused(404, f"no machine named {name} has a key")
            return {"revoked": name}
        if path in ("/api/sources/check", "/api/sources/add"):
            if set(given) - {"path", "layout"}:
                raise JobRefused(400, "send only the folder's path and its layout")
            with acting:
                try:
                    if path == "/api/sources/check":  # a folder that cannot be added is an answer, not a failure
                        try:
                            return {"check": check_source(given.get("path"), home, load_config(cfg.path, home))}
                        except SourceRefused as no:
                            return {"problem": HomeScrubber(home).text(str(no))}
                    added = add_source(cfg.path, home, given.get("path"), given.get("layout"))
                except SourceRefused as no:
                    raise JobRefused(422, HomeScrubber(home).text(str(no))) from None
                except (OSError, ConfigError) as exc:
                    raise JobRefused(409, "the configuration is unchanged: " + HomeScrubber(home).text(str(exc))) from None
            return {"added": added, "rescan": True}
        if set(given) - {"proposal"}:
            raise JobRefused(400, "send only the proposal's id")
        with acting:
            try:
                skill, folder, record = apply_proposal(state_dir(os.environ, home), state["catalog"],
                                                       given.get("proposal"), home)
            except ImproveError as exc:
                raise JobRefused(409, HomeScrubber(home).text(str(exc))) from None
        return {"applied": skill, "folder": HomeScrubber(home).path(folder), "record": record.stem, "rescan": True}

    return Jobs(home, run / "jobs", rescan, shlex.split(hook_command(home=None)), lambda: set(state["skills"]),
                act=act)


def _ui(args: argparse.Namespace) -> int:
    home = _home()
    if args.action == "password":
        if args.what not in (None, "set", "clear", "status"):
            print(f"skill-hall ui password: choose set, clear or status, not {args.what}", file=sys.stderr)
            return 2
        return _ui_password(home, args.what or "set", _config_file(args, home))
    if args.action == "service":
        return _ui_service(args, home)
    if args.what:
        print(f"skill-hall ui: `{args.what}` goes after `password`: skill-hall ui password {args.what}",
              file=sys.stderr)
        return 2
    home, scrub, cfg = _load(args)
    if cfg is None:
        return 2
    place = _ui_place(args, cfg)
    if place is None:
        return 2
    host, port = place
    try:
        # listen first: a busy port stops the run before anything is written
        server = UiServer(port=port, host=host, password_path=password_file(cfg.path))
    except OSError as exc:
        print(f"skill-hall ui: cannot listen on {host}:{port} ({exc.strerror or exc}); try --port 0 "
              "or another --host", file=sys.stderr)
        return 2
    signal.signal(signal.SIGTERM, _stop)
    run = None
    try:
        root = _user_path(args.cache, home) if args.cache else default_cache_dir(os.environ, home)
        umask = os.umask(0o077)  # the run's files hold the skills' text: readable by this user only
        try:
            run = start_run_folder(root)
            catalog = _ui_build(cfg, home, run, server, host, args.as_published, 0)
        except (BundleError, OSError) as exc:
            reason = exc.strerror if isinstance(exc, OSError) and exc.strerror else str(exc)
            print(f"skill-hall: cannot write to {scrub.path(root)}: {scrub.text(reason)}", file=sys.stderr)
            return 2
        finally:
            os.umask(umask)
        if not args.as_published:
            server.jobs = _ui_jobs(cfg, home, run, server, host, catalog)
            if server.network:
                server.hub = Hub(Keys(keys_file(cfg.path)), state_dir(os.environ, home))
        s = catalog["summary"]
        print(f"skill-hall ui: {s['skills']} skills, check {check_word(s)}")
        print(f"Open {server.url}")
        if server.network:
            own = (f"your own browser on this machine at http://{LOOPBACK}:{server.port}/ needs none"
                   if server.serves_loopback else
                   f"{LOOPBACK} is not served, so your own browser signs in too (--host 0.0.0.0 serves it as well)")
            print(f"Listening on {host}: a browser there signs in with the page password; {own}. This is plain HTTP, "
                  "so the password and the page cross the network unencrypted; beyond a network you trust, reach it "
                  "through your own VPN or an HTTPS proxy.", file=sys.stderr)
            if server.setup_url:
                print("No page password yet: open this link once, in the browser you will use, to choose one\n"
                      "(it works until it is used or skill-hall ui stops; only this terminal shows it):\n"
                      f"  {server.setup_url}")
        elif not os.path.exists("/proc/net/tcp"):
            print("This system does not say which user owns a connection, so every browser signs in: choose a "
                  "page password with `skill-hall ui password set`.", file=sys.stderr)
        print(f"{TRUST_LINE} Ctrl-C stops it.", flush=True)
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
        if run is not None:
            remove_marked_folder(run)
    return 0


# Each key `skill-hall config` reads and writes: (block, field, the variable that wins over the file, the default).
CONFIG_KEYS = {"ui.host": ("ui", "host", "SKILL_HALL_HOST", LOOPBACK), "ui.port": ("ui", "port", "SKILL_HALL_PORT", UI_PORT),
               "usage.window_days": ("usage", "window_days", None, 30),
               "hub.send_snags": ("hub", "send_snags", None, False)}


def _config_text(text: str, field: str, value: str | None, block: str = "ui") -> str | None:
    """text with `<block>: <field>:` set to value (a YAML scalar already written out), or removed when value is None;
    the rest of the file kept line for line. None when the file's block is not one this edit can read (a flow mapping,
    say): then it is edited by hand."""
    head = re.compile(rf"^{re.escape(block)}:[ \t]*(#.*)?$")
    lines = text.splitlines(keepends=True)
    if lines and not lines[-1].endswith("\n"):
        lines[-1] += "\n"
    starts = [i for i, line in enumerate(lines) if head.match(line.rstrip("\r\n"))]
    if not starts:
        if any(re.match(rf"^{re.escape(block)}\s*:", line) for line in lines):
            return None
        if value is None:
            return "".join(lines)
        return "".join(lines) + f"{block}:\n  {field}: {value}\n"
    if len(starts) > 1:
        return None
    start = starts[0]
    end = start + 1
    while end < len(lines) and (lines[end].strip() == "" or lines[end][0] in " \t" or lines[end].startswith("#")):
        end += 1
    keyed = re.compile(rf"^([ \t]+){re.escape(field)}[ \t]*:")
    found = [i for i in range(start + 1, end) if keyed.match(lines[i])]
    indent = next((m.group(1) for m in (re.match(r"^([ \t]+)[^\s#]", lines[i]) for i in range(start + 1, end)) if m),
                  "  ")
    if found:
        at = found[0]
        if value is None:
            del lines[at]
        else:
            lines[at] = f"{keyed.match(lines[at]).group(1)}{field}: {value}\n"
    elif value is not None:
        lines.insert(start + 1, f"{indent}{field}: {value}\n")
    return "".join(lines)


def _config(args: argparse.Namespace) -> int:
    home = _home()
    scrub = HomeScrubber(home)
    path = _config_file(args, home)
    if args.op == "path":
        print(scrub.path(path))
        return 0
    if args.op in ("get", "set", "unset") and args.key not in CONFIG_KEYS:
        print(f"skill-hall config: {args.op} needs a key: {', '.join(CONFIG_KEYS)}", file=sys.stderr)
        return 2
    if (args.op == "set") != (args.value is not None):
        print("skill-hall config: usage: skill-hall config set KEY VALUE (only set takes a value)", file=sys.stderr)
        return 2
    try:
        cfg = load_config(path, home, explicit=bool(args.config))
    except ConfigError as exc:
        print(f"skill-hall config: {scrub.text(str(exc))}", file=sys.stderr)
        return 2
    if args.op in ("list", "get"):
        for key, (block, field, variable, default) in CONFIG_KEYS.items():
            if args.op == "get" and key != args.key:
                continue
            in_file = getattr(cfg, f"{block}_{field}")
            if isinstance(in_file, bool):
                in_file = "true" if in_file else "false"
            env = os.environ.get(variable, "").strip() if variable else ""
            if args.op == "get":
                if in_file is not None:
                    print(in_file)
                continue
            source = (f"{variable}, over the file" if env else "the file" if in_file is not None else "default")
            shown_default = ("true" if default else "false") if isinstance(default, bool) else default
            print(f"{key} = {env or (in_file if in_file is not None else shown_default)}  ({source})")
        return 0
    block, field = CONFIG_KEYS[args.key][:2]
    value = None
    if args.op == "set":
        if field == "window_days":
            if args.value.strip() not in {str(d) for d in USAGE_WINDOWS}:
                print(f"skill-hall config: usage.window_days is one of {', '.join(str(d) for d in USAGE_WINDOWS)}",
                      file=sys.stderr)
                return 2
            value = args.value.strip()
        elif field == "send_snags":
            if args.value.strip().lower() not in ("true", "false"):
                print("skill-hall config: hub.send_snags is true or false", file=sys.stderr)
                return 2
            value = args.value.strip().lower()
        elif field == "port":
            try:
                number = int(args.value)
            except ValueError:
                number = -1
            if not 0 <= number <= 65535:
                print(f"skill-hall config: {args.value!r} is not a port number", file=sys.stderr)
                return 2
            value = str(number)
        else:
            if not args.value.strip():
                print("skill-hall config: ui.host needs an address, such as 0.0.0.0", file=sys.stderr)
                return 2
            value = json.dumps(args.value.strip())  # a JSON string is a YAML string, quoted as it must be
    try:
        text = path.read_text(encoding="utf-8") if path.exists() else ""
    except (OSError, UnicodeDecodeError) as exc:
        print(f"skill-hall config: cannot read {scrub.path(path)}: {exc}", file=sys.stderr)
        return 2
    changed = _config_text(text, field, value, block)
    if changed is None:
        print(f"skill-hall config: the {block} block of {scrub.path(path)} is not written one key per line; edit it by "
              "hand", file=sys.stderr)
        return 2
    temp = path.with_name(f".{path.name}-{os.getpid()}")
    try:
        path.parent.mkdir(parents=True, exist_ok=True)
        temp.write_text(changed, encoding="utf-8")
        if path.exists():
            os.chmod(temp, path.stat().st_mode & 0o7777)
        check = load_config(temp, home, explicit=True)
        want = None if value is None else (int(value) if field in ("port", "window_days")
                                           else value == "true" if field == "send_snags" else args.value.strip())
        if getattr(check, f"{block}_{field}") != want:
            raise ConfigError("the edit did not read back as written")
        os.replace(temp, path)
    except (OSError, ConfigError) as exc:
        temp.unlink(missing_ok=True)
        print(f"skill-hall config: {scrub.path(path)} is unchanged: {scrub.text(str(exc))}", file=sys.stderr)
        return 2
    shown = "removed" if value is None else f"set to {want}"
    print(f"skill-hall config: {args.key} {shown} in {scrub.path(path)}")
    return 0


def source_words(found: dict) -> str:
    """One line on what a source check found."""
    n = found["tiers"] if found["layout"] == "tiers" else found["flat"]
    words = f"{n} skill{'' if n == 1 else 's'} laid out {found['layout']}"
    if found.get("partial"):
        words += " (counted in part: a large folder)"
    words += ", in a git repository" if found["git"] else ", not in a git repository"
    if found["sample"]:
        words += f"; e.g. {', '.join(found['sample'])}"
    return words


def _source(args: argparse.Namespace) -> int:
    home = _home()
    scrub = HomeScrubber(home)
    path = _config_file(args, home)
    try:
        if args.op == "check":
            found = check_source(args.path, home, load_config(path, home, explicit=bool(args.config)))
            print(f"{found['path']}: {source_words(found)}")
            for other in found["overlaps"]:
                print(f"  note: it overlaps the source {other}")
            return 0
        found = add_source(path, home, args.path, args.layout, explicit=bool(args.config))
    except SourceRefused as no:
        print(f"skill-hall source: {scrub.text(str(no))}", file=sys.stderr)
        return 2
    except (OSError, ConfigError) as exc:
        print(f"skill-hall source: {scrub.path(path)} is unchanged: {scrub.text(str(exc))}", file=sys.stderr)
        return 2
    print(f"skill-hall source: added {found['path']} ({source_words(found)}) to {scrub.path(path)}; "
          "run skill-hall catalog or skill-hall ui to read it")
    return 0


def _site(args: argparse.Namespace) -> int:
    signal.signal(signal.SIGTERM, _stop)
    home, scrub, cfg = _load(args)
    if cfg is None:
        return 2
    target = _user_path(args.out, home)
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


def _usage(args: argparse.Namespace) -> int:
    home = _home()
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
            from .adapters import install_text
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
    signal.signal(signal.SIGTERM, _stop)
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


def _lint(args: argparse.Namespace) -> int:
    home, scrub, cfg = _load(args)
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
        if rec["passed"]:
            print(f"PASS  {rec['skill']}")
        else:
            print(f"FAIL  {rec['skill']}: {scrub.text('; '.join(rec['problems']))}")
    failed = sum(1 for r in records if not r["passed"])
    print(f"skills-ref {version}: {len(records)} skill(s) linted, {failed} with problems")
    return 1 if failed else 0


def _scan(args: argparse.Namespace) -> int:
    home, scrub, cfg = _load(args)
    if cfg is None:
        return 2
    rules = _user_path(args.semgrep_config, home) if args.semgrep_config else None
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


def _scorecard(args: argparse.Namespace) -> int:
    if args.days is not None and args.days < 1:
        print(f"skill-hall scorecard: --days {args.days} must be 1 or more", file=sys.stderr)
        return 2
    home, scrub, cfg = _load(args)
    if cfg is None:
        return 2
    catalog = build_catalog(cfg, home)
    state = state_dir(os.environ, home)
    card = scorecard_from_state(catalog, state, args.days if args.days is not None else cfg.usage_window)
    out_dir = _user_path(args.out, home) if args.out else default_state_dir(os.environ, home)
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


def _judge_check(args: argparse.Namespace) -> int:
    home = _home()
    scrub = HomeScrubber(home)
    if args.judge_workers < 1:
        print("skill-hall judge-check: --judge-workers must be 1 or more", file=sys.stderr)
        return 2
    if args.canaries < 0:
        print("skill-hall judge-check: --canaries must be 0 or more", file=sys.stderr)
        return 2
    path = _user_path(args.pairs, home)
    try:
        pairs = load_pairs(path)
        with isolated_env(dict(os.environ)) as env:
            judge = claude_judge(args.judge_model, env)
            outcomes = judge_outcomes(judge, pairs, args.judge_workers)
            canaries = label_canary_check(judge, pairs, [p["label"] for p in pairs], args.canaries,
                                          args.judge_workers) if args.canaries > 0 else None
    except EvalError as exc:
        print(f"skill-hall judge-check: {scrub.text(str(exc))}", file=sys.stderr)
        return 2
    except KeyboardInterrupt:
        print("skill-hall judge-check: stopped; nothing was recorded", file=sys.stderr)
        return 130
    record = build_check(path.name, [p["label"] for p in pairs], picks_of(outcomes), args.judge_model,
                         labeler_model=args.labeler_model, pairs=pairs, outcomes=outcomes, canaries=canaries)
    if record["result"]["pairs"] == 0:
        print("skill-hall judge-check: the judge gave no verdict on any pair: check that `claude -p` works here",
              file=sys.stderr)
        return 2
    state = state_dir(os.environ, home)
    try:
        written = write_check(record, state)
    except OSError as exc:
        print(f"skill-hall: cannot write to {scrub.path(state)}: {exc.strerror or exc}", file=sys.stderr)
        return 2
    for line in judge_check_lines(record):
        print(scrub.text(line))
    print(f"wrote {scrub.path(written)}")
    return 0


def _eval(args: argparse.Namespace) -> int:
    home = _home()
    scrub = HomeScrubber(home)
    if args.k < 1 or args.judge_workers < 1:
        print("skill-hall eval: --k and --judge-workers must be 1 or more", file=sys.stderr)
        return 2
    try:
        spec = load_spec(_user_path(args.spec, home), args.skill)
        if (args.container_runtime or args.container_network) and not args.container:
            print("skill-hall eval: --container-runtime and --container-network go with --container", file=sys.stderr)
            return 2
        box = Container(args.container, args.container_runtime, args.container_network) if args.container else None
        if args.held_out and not args.candidate:
            print("skill-hall eval: --held-out goes with --candidate", file=sys.stderr)
            return 2
        held = load_spec(_user_path(args.held_out, home), spec.skill) if args.held_out else None
        if args.rejudge and (args.candidate or args.container or args.keep_answers or args.model or args.grader_model
                             or args.no_placebo):
            print("skill-hall eval: --rejudge runs no agent, so it takes only the spec, --skill, --judge-model and "
                  "--judge-workers", file=sys.stderr)
            return 2
        if args.keep_answers and args.candidate:
            print("skill-hall eval: --keep-answers goes with a with/without eval, not --candidate", file=sys.stderr)
            return 2
        if args.rejudge:
            saved, runs = load_answers(_user_path(args.rejudge, home), spec)
        with isolated_env(dict(os.environ)) as env:
            if args.rejudge:
                record = rejudge(spec, saved, runs, args.judge_model, env, workers=args.judge_workers)
            elif args.candidate:
                record = run_candidate(spec, _user_path(args.candidate, home), args.k, args.model, args.judge_model,
                                       env, workers=args.judge_workers, grader=args.grader_model,
                                       state=state_dir(os.environ, home), held_out=held, container=box)
            else:
                record = run_eval(spec, args.k, args.model, args.judge_model, not args.no_placebo, env,
                                  workers=args.judge_workers, grader=args.grader_model, container=box,
                                  keep_answers=state_dir(os.environ, home) if args.keep_answers else None)
    except EvalError as exc:
        print(f"skill-hall eval: {scrub.text(str(exc))}", file=sys.stderr)
        return 2
    except KeyboardInterrupt:
        print("skill-hall eval: stopped; nothing was recorded", file=sys.stderr)
        return 130
    state = state_dir(os.environ, home)
    try:
        written = write_record(record, state)
    except OSError as exc:
        print(f"skill-hall: cannot write to {scrub.path(state)}: {exc.strerror or exc}", file=sys.stderr)
        return 2
    for line in (candidate_lines(record) if record["kind"] == "new-version" else eval_lines(record)):
        print(scrub.text(line))
    print(f"wrote {scrub.path(written)}")
    return 0


def _init(args: argparse.Namespace) -> int:
    home = _home()
    scrub = HomeScrubber(home)
    target = _user_path(args.path, home)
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


def _check(args: argparse.Namespace) -> int:
    home = _home()
    scrub = HomeScrubber(home)
    library = _user_path(args.path, home)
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


def _publish(args: argparse.Namespace) -> int:
    home = _home()
    scrub = HomeScrubber(home)
    library = _user_path(args.path, home)
    out = _user_path(args.out, home)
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


def _improve(args: argparse.Namespace) -> int:
    home = _home()
    scrub = HomeScrubber(home)
    state = state_dir(os.environ, home)
    if args.improve_command == "apply":
        try:
            record = apply_candidate(_user_path(args.candidate, home), _user_path(args.skill_dir, home),
                                     state / "eval")
        except (ImproveError, OSError) as exc:
            print(f"skill-hall improve apply: {scrub.text(str(exc))}; nothing was changed", file=sys.stderr)
            return 2
        print(f"skill-hall improve apply: copied the accepted candidate over {scrub.path(_user_path(args.skill_dir, home))} "
              f"(accepted in {scrub.path(record)})")
        return 0
    if args.improve_command != "propose":
        print("skill-hall improve: propose or apply (skill-hall improve --help)", file=sys.stderr)
        return 2
    if args.timeout < 1:
        print(f"skill-hall improve propose: --timeout {args.timeout} must be 1 or more seconds", file=sys.stderr)
        return 2
    eval_args = list(args.eval_args)
    if eval_args and not args.eval:
        print("skill-hall improve propose: arguments after -- go to `skill-hall eval`, so they need --eval SPEC",
              file=sys.stderr)
        return 2
    skill_dir = _user_path(args.skill_dir, home)
    try:
        if args.eval:
            spec = load_spec(_user_path(args.eval, home), skill_name(skill_dir))
            if not any(a == "--skill" or a.startswith("--skill=") for a in eval_args):
                eval_args = ["--skill", spec.skill, *eval_args]
            if spec.skill_md.resolve() != (skill_dir / "SKILL.md").resolve():
                raise ImproveError(f"the spec installs {scrub.path(spec.skill_md)}, not the skill in "
                                   f"{scrub.path(skill_dir)}; a candidate is judged against the version the spec uses")
        named = load_proposers(proposers_file(_config_file(args, home)))
        proposer = resolve_proposer(args.proposer, command=args.proposer_command,
                                    candidate=_user_path(args.candidate, home) if args.candidate else None,
                                    extra=args.proposer_arg, named=named, skillopt=args.skillopt)
        candidate, record = propose(skill_dir, proposer, state, dict(os.environ), timeout=args.timeout)
    except (ImproveError, EvalError, LibraryError, OSError) as exc:
        print(f"skill-hall improve propose: {scrub.text(str(exc))}", file=sys.stderr)
        return 2
    claim = record.get("proposer_claim") or {}
    if claim:
        print(f"the proposer's own verdict (decides nothing): {json.dumps(claim, sort_keys=True)}")
    print(f"kept the candidate in {scrub.path(candidate)}")
    command = [sys.executable, "-m", "skill_hall", "eval", str(_user_path(args.eval, home)) if args.eval else "SPEC",
               "--candidate", str(candidate / "SKILL.md"), *eval_args]
    if not args.eval:
        print("judge it with: skill-hall eval SPEC --candidate " + scrub.path(candidate / "SKILL.md"))
        return 0
    print("judging it with skill-hall eval --candidate (the only way a new version is accepted)")
    sys.stdout.flush()
    done = subprocess.run(command, check=False)
    if done.returncode != 0:
        return done.returncode
    print(f"if it says accept: skill-hall improve apply {scrub.path(candidate)} {scrub.path(skill_dir)}")
    return 0


def _harvest(args: argparse.Namespace) -> int:
    from .harvest import HarvestError, add_found, harvest, spec_path
    home = _home()
    scrub = HomeScrubber(home)
    if args.days < 0 or args.max < 1:
        print("skill-hall harvest: --days is 0 (all) or more, and --max is 1 or more", file=sys.stderr)
        return 2
    try:
        path = spec_path(state_dir(os.environ, home), args.skill, Path(args.out).expanduser() if args.out else None)
        every = harvest(home, args.skill, days=args.days or None)
        found = every if args.keep_follow_ups else [f for f in every if not f.leans]
        left_out = len(every) - len(found)
        if args.dry_run:
            print(f"skill-hall harvest: {len(found)} distinct real prompts ran {args.skill} in the sessions read"
                  + (f" ({left_out} follow-ups left out)" if left_out else "") + "; nothing written")
            return 0
        added, total = add_found(path, home, args.skill, found, limit=args.max)
    except HarvestError as exc:
        print(f"skill-hall harvest: {exc}", file=sys.stderr)
        return 2
    print(f"skill-hall harvest: {len(found)} distinct real prompts found, {added} added; {scrub.path(path)} now "
          f"holds {total} tasks. It is private: keep it out of every repository.")
    if left_out:
        print(f"Left out {left_out} follow-up prompt{'' if left_out == 1 else 's'} that read as if they need the "
              "earlier turns of their session, which the eval's fresh session does not have; "
              "--keep-follow-ups adds them.")
    follow_ups = sum(1 for f in found if f.leans)
    if follow_ups:
        print(f"{follow_ups} of the prompts read as if they need the earlier turns of their session (named "
              "'follow-up'). Rewrite those so they make sense alone, or remove them.")
    if total < MIN_PROMPTS:
        print(f"A reported result needs {MIN_PROMPTS} or more tasks: add snags (skill-hall snag SKILL --problem) or more sessions first.")
    else:
        print(f"Read the tasks, then: skill-hall eval {scrub.path(path)}")
    return 0


def _snag(args: argparse.Namespace) -> int:
    home = _home()
    scrub = HomeScrubber(home)
    agent_form = [f for f in ("tried", "expected", "got", "fix", "agent") if getattr(args, f) is not None]
    if args.print_skill:
        if args.skill or agent_form or args.problem is not None:
            print("skill-hall snag: --print-skill takes nothing else", file=sys.stderr)
            return 2
        from .snags import SKILL_NAME, skill_text
        sys.stdout.write(skill_text(hook_command(home=home)))
        print(f"skill-hall snag: save this as ~/.claude/skills/{SKILL_NAME}/SKILL.md (or ~/.agents/skills/"
              f"{SKILL_NAME}/SKILL.md, or your library's always-on folder) so every agent session has it.",
              file=sys.stderr)
        return 0
    if not args.skill:
        print("skill-hall snag: name the skill: skill-hall snag SKILL --tried T --expected E --got G, or "
              "skill-hall snag SKILL --problem TEXT", file=sys.stderr)
        return 2
    if args.problem is not None:
        if agent_form:
            print("skill-hall snag: --problem adds an eval task; --tried, --expected, --got, --fix and --agent log a "
                  "snag. Use one form.", file=sys.stderr)
            return 2
        return _snag_task(args, home, scrub)
    if args.prompt is not None or args.out is not None:
        print("skill-hall snag: --prompt and --out go with --problem", file=sys.stderr)
        return 2
    missing = [f"--{f}" for f in ("tried", "expected", "got") if getattr(args, f) is None]
    if missing:
        print(f"skill-hall snag: a snag needs {', '.join(missing)} (or --problem TEXT to add an eval task)",
              file=sys.stderr)
        return 2
    from .snags import SnagError, agent_tool, log_snag, snags_dir
    state = state_dir(os.environ, home)
    try:
        event, dropped, new = log_snag(state, home, args.skill,
                                       {f: getattr(args, f) for f in ("tried", "expected", "got", "fix")},
                                       tool=agent_tool(args.agent, os.environ), cwd=os.getcwd())
    except SnagError as exc:
        print(f"skill-hall snag: {exc}", file=sys.stderr)
        return 2
    except OSError as exc:
        print(f"skill-hall snag: cannot write to {scrub.path(snags_dir(state))}: {exc.strerror or exc}",
              file=sys.stderr)
        return 2
    if dropped:
        print(f"skill-hall snag: left out {', '.join('--' + f for f in dropped)}: too short, or it looked like it "
              "holds a secret.", file=sys.stderr)
    if new:
        print(f"skill-hall snag: logged for {event['skill']} in {scrub.path(snags_dir(state))}. Thank you; carry on "
              "with the task.")
    else:
        print(f"skill-hall snag: this snag for {event['skill']} is already logged; nothing written.")
    return 0


def _snag_task(args: argparse.Namespace, home: Path, scrub: HomeScrubber) -> int:
    from .harvest import HarvestError, add_snag, harvest, spec_path
    try:
        path = spec_path(state_dir(os.environ, home), args.skill, Path(args.out).expanduser() if args.out else None)
        prompt = args.prompt
        if prompt is None:
            found = harvest(home, args.skill, days=30)
            if not found:
                raise HarvestError(f"no real prompt ran {args.skill} in the last 30 days of sessions: give one with "
                                   "--prompt")
            prompt = found[-1].prompt
        name = add_snag(path, home, args.skill, prompt, args.problem)
    except HarvestError as exc:
        print(f"skill-hall snag: {exc}", file=sys.stderr)
        return 2
    print(f"skill-hall snag: task {name!r} is in {scrub.path(path)}. The next `skill-hall eval` on that spec "
          "checks the skill for it.")
    return 0
