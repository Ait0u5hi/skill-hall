"""The command line's arguments and help: one parser, every command."""

from __future__ import annotations

import argparse

from .. import __version__
from ..hub import SCOPES
from ..serve import DEFAULT_PORT as SERVE_PORT
from ..evaluate import CALIPER_PACKAGE, CALIPER_VERSION, DEFAULT_JUDGE_MODEL, HELD_OUT_BUDGET
from ..judge_check import MIN_PAIRS
from ..improve import BUILTIN as PROPOSERS
from ..skillscan import DEFAULT_MIN_SEVERITY, SEVERITIES
from ..server import LOOPBACK
from ..vendor import CLAUDE_KEY_ENV, MAX_DAYS as VENDOR_MAX_DAYS
from ..usage import TOOLS
from ._common import TRUST_LINE, UI_PORT


def build_parser() -> argparse.ArgumentParser:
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
                    "also listens on that address, behind accounts: with none yet, it prints a one-time setup link, "
                    "and the browser that opens it makes the first one, an admin, who invites the others. For HTTPS or access from outside your "
                    "network, put your own VPN or proxy in front. The address and port can also come from "
                    "SKILL_HALL_HOST and SKILL_HALL_PORT, or from `skill-hall config set ui.host` and `ui.port` (a "
                    "flag wins over a variable, a variable over the file). " + TRUST_LINE,
    )
    ui.add_argument("action", nargs="?", choices=["password", "accounts", "service"],
                    help="password set [NAME] | status: choose the password of account NAME (default admin; read "
                         "twice from the terminal, or once from standard input), making it the first admin account "
                         "when there is none yet, and print its new backup codes; or list the accounts. Only Argon2id "
                         "hashes are kept, beside the configuration file. A new password signs that account out "
                         "everywhere. accounts list | invite ROLE | role NAME ROLE | delete NAME: manage the "
                         "accounts (roles: reader, editor, admin); an invite prints a one-time link to open on the "
                         "page's address. service install | uninstall | status | print: run this view as "
                         "a systemd user service that starts at boot and again after a crash, with the --host, "
                         "--port and --config given here")
    ui.add_argument("what", nargs="?", choices=["set", "clear", "status", "install", "uninstall", "print", "list",
                                                "invite", "role", "delete"], help=argparse.SUPPRESS)
    ui.add_argument("rest", nargs="*", help=argparse.SUPPRESS)
    ui.add_argument("--config", metavar="PATH", help=config_help)
    ui.add_argument("--host", "--bind", dest="host", default=None,
                    help="the address to listen on (default 127.0.0.1); any other, such as 0.0.0.0 for every "
                         "network, is behind the accounts")
    ui.add_argument("--port", type=int, default=None, help=f"the port (default {UI_PORT}; 0 picks a free one)")
    ui.add_argument("--cache", metavar="DIR", help="a folder for the page's files: each run writes its own folder "
                                                   "there, readable by this user only, and removes it when it stops "
                                                   "(default: $XDG_CACHE_HOME/skill-hall/ui/)")
    ui.add_argument("--as-published", action="store_true",
                    help="show exactly what `site` would publish: folders outside the home folder as <external-N> "
                         "labels (use it before taking screenshots to share)")

    conf = sub.add_parser(
        "config",
        help="show or change ui.host, ui.port, ui.public_url, usage.window_days and hub.send_snags in the "
             "configuration file",
        description="Read or change the settings `skill-hall ui` reads from the configuration file, as agent-workroom's "
                    "`workroom config` does: path, list, get KEY, set KEY VALUE, unset KEY. The keys are ui.host, "
                    "ui.port, ui.public_url (the https:// address people open; passkeys need it), "
                    "usage.window_days (30, 60, 90 or 180) and hub.send_snags (true or false: whether `hub push` "
                    "sends this machine's snags, off by default); the rest of the file is kept as it is. A flag or SKILL_HALL_HOST / SKILL_HALL_PORT "
                    "still wins over the file.",
    )
    conf.add_argument("op", choices=["path", "list", "get", "set", "unset"], metavar="ACTION",
                      help="path | list | get KEY | set KEY VALUE | unset KEY")
    conf.add_argument("key", nargs="?", metavar="KEY",
                      help="ui.host, ui.port, ui.public_url, usage.window_days or hub.send_snags")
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

    link = sub.add_parser(
        "link",
        help="make each source's skills reach the agent tools its reach: names, by linking them in",
        description="For every source with reach: in the configuration, find the agent tools on this machine that do "
                    "not load one of its skills yet and link the skill's reference copy into the personal folder they "
                    "read; one link serves every tool that reads that folder. Prints the plan and writes nothing "
                    "without --apply. A path that already exists is never replaced.",
    )
    link.add_argument("--apply", action="store_true", help="make the links (default: print what would be linked)")
    link.add_argument("--config", metavar="PATH", help=config_help)

    skill = sub.add_parser(
        "skill",
        help="check a skill from GitHub, a SKILL.md or a .zip, or add it to one of your skills folders",
        description="check FROM reads one skill and says what it is: its name, files, origin, what the Agent Skills "
                    "reference validator says, and the skills folders it can go to, writing nothing there. add FROM "
                    "does the same and then copies it into a folder (--to, else the first one listed) as "
                    "<folder>/<name>/, never over a folder that is there. FROM is a github.com link (a repository, "
                    "/tree/REF/PATH or /blob/REF/PATH/SKILL.md; GITHUB_TOKEN or GH_TOKEN is sent to GitHub for a "
                    "private one), or a SKILL.md, a .zip of one skill folder, or a skill folder on this machine. The "
                    "page's Add a skill button does the same (docs/catalog.md).",
    )
    skill.add_argument("op", choices=["check", "add"], metavar="ACTION", help="check FROM | add FROM")
    skill.add_argument("source", metavar="FROM", help="a github.com link, or a SKILL.md, .zip or folder")
    skill.add_argument("--to", metavar="FOLDER", help="add: the skills folder, as check lists it (such as ~/skills)")
    skill.add_argument("--config", metavar="PATH", help=config_help)
    skill.add_argument("--skills-ref", metavar="COMMAND",
                       help="the reference validator's command (default: agentskills beside this Python, else on "
                            "PATH; skipped when there is none)")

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

    listing = sub.add_parser(
        "listing",
        help="estimate Claude Code's skill listing against its budget: which descriptions would be dropped",
        description="Build the catalog and estimate the listing Claude Code gives the model: each skill's name, "
                    "description and when_to_use, against its budget (1% of the context window, or "
                    "SLASH_COMMAND_TOOL_CHAR_BUDGET). Honours skillOverrides and disable-model-invocation, and says "
                    "which descriptions would be dropped (least-invoked first, from the usage events) and which skills "
                    "say when to use them too late. Every figure is an estimate. " + TRUST_LINE,
    )
    listing.add_argument("--config", metavar="PATH", help=config_help)
    listing.add_argument("--tool", default="claude-code", help="the agent tool (only claude-code for now)")
    listing.add_argument("--context-tokens", type=int, default=200_000, metavar="N",
                         help="the model's context window in tokens (default 200000)")
    listing.add_argument("--days", type=int, default=None,
                         help="how many days of usage rank the skills (default: usage.window_days, else 30)")
    listing.add_argument("--json", action="store_true", help="print the whole estimate as JSON")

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
    tr = sub.add_parser(
        "triggers",
        help="does the agent load a skill on everyday requests that never name it? (no judge)",
        description=f"Run the agent through caliper ({CALIPER_PACKAGE} {CALIPER_VERSION}), isolated as `skill-hall "
                    "eval` is, on each prompt of PROMPTS K times with the skill installed, and record only whether "
                    "it loaded the skill: the trigger rate on prompts that should use it and the false-trigger rate "
                    "on prompts that should not, each with a 95% interval, and the prompts it missed. PROMPTS is a "
                    "YAML file with skill:, should_trigger: and should_not_trigger: (docs/eval.md, Trigger test). "
                    "The result goes to $XDG_STATE_HOME/skill-hall/eval/ and into the scorecard; it holds counts "
                    "and labels, never the prompts.",
    )
    tr.add_argument("prompts", metavar="PROMPTS", help="the prompt file")
    tr.add_argument("--k", type=int, default=3, help="attempts per prompt (default 3)")
    tr.add_argument("--model", metavar="MODEL", help="the agent's model (default: Claude Code's own)")
    tr.add_argument("--container", metavar="IMAGE",
                    help="run caliper in a container of this image, as `skill-hall eval --container` does")
    tr.add_argument("--container-runtime", metavar="COMMAND", help="with --container: docker or podman")
    tr.add_argument("--container-network", metavar="NAME", help="with --container: the network to attach it to")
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
    srv.add_argument("--from-hub", action="store_true",
                     help="serve the copy of the hub's skills this machine keeps (the background push keeps it), not "
                          "the configured sources: each skill exactly as the hub sent it (a skill changed here since "
                          "is left out), and each load is recorded as this machine's, so the hub counts it")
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
                           "`skill-hall serve`. A machine joined with a join line from the hub's page gets both (it keeps a copy "
                           "of the hub's skills); Settings, Machines changes that.")
    keys.add_argument("--config", metavar="PATH", help=config_help)
    join_p = hub_sub.add_parser("join", help="on another machine: keep the hub's address and this machine's key",
                                description="Reads the key `hub keys add` printed on the hub, from the terminal "
                                            "or from standard input, checks both with the hub by sending it an "
                                            "empty push, and keeps them beside the configuration file, readable by "
                                            "you only. "
                                            "SKILL_HALL_HUB_URL and SKILL_HALL_HUB_KEY override both.")
    join_p.add_argument("url", help="the hub's address, as `skill-hall ui --host` prints it")
    join_p.add_argument("--pair", metavar="CODE",
                        help="a one-time pairing code from the hub's page (Get started, or Settings, Machines): "
                             "the hub hands this machine its own key, so there is none to copy")
    join_p.add_argument("--no-check", action="store_true",
                        help="keep the address and key without asking the hub (it is down or not reachable yet)")
    join_p.add_argument("--no-service", action="store_true",
                        help="do not set up sending in the background (by default join sets up a systemd user timer "
                             "on Linux or a launchd agent on macOS that runs `hub push` every 5 minutes and at "
                             "start-up)")
    join_p.add_argument("--usage", action="store_true",
                        help="also turn usage recording on: add skill-hall's hooks to Claude Code's settings "
                             "(~/.claude/settings.json, copied first; left alone when it has them or does not parse)")
    join_p.add_argument("--config", metavar="PATH", help=config_help)
    push_p = hub_sub.add_parser("push", help="on another machine: send the usage events written since the last push",
                                description="Sends this machine's skill-use, skill-end and skill-cost events written "
                                            "since the last push, and remembers how far it got. Prompt text was "
                                            "never recorded, and the hub keeps only each schema's fields.")
    push_p.add_argument("--every", type=int, metavar="SECONDS",
                        help="keep running and push again every SECONDS (60 or more), as a service would")
    push_p.add_argument("--heartbeat", action="store_true",
                        help="with nothing new to send, check in with the hub anyway, so it sees this machine is "
                             "there (the background job runs this)")
    push_p.add_argument("--config", metavar="PATH", help=config_help)
    status_p = hub_sub.add_parser("status", help="on another machine: the hub it joined, whether it sends in the "
                                                 "background, and how the last push went")
    status_p.add_argument("--config", metavar="PATH", help=config_help)
    swap_p = hub_sub.add_parser("use-hub-copy", help="on another machine: swap a skill's own copy in the agent tools' "
                                                    "folders for a link to the hub's, when the two are the same",
                                description="The background push keeps a copy of the hub's skills and links them "
                                            "into the agent tools, but never over a copy that is there. For a skill "
                                            "whose copy here is the same as the hub's (the push says 'same as hub'), "
                                            "this moves each such copy to a backup folder and links the hub's copy "
                                            "in its place, so a change on the hub reaches it. A copy that differs is "
                                            "left as it is.")
    swap_p.add_argument("name", help="the skill's name")
    swap_p.add_argument("--config", metavar="PATH", help=config_help)
    leave_p = hub_sub.add_parser("leave", help="on another machine: stop sending and forget the hub's address and key",
                                 description="Stops and removes the background job and the address and key `hub join` "
                                             "kept. What was sent stays on the hub until it revokes the machine; usage "
                                             "hooks in agent tools stay too.")
    leave_p.add_argument("--config", metavar="PATH", help=config_help)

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
