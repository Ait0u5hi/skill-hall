# skill-hall

**Know which agent skills earn their place.** skill-hall is a measurement layer for a team's agent
skills: which skills each agent tool uses, what a call costs, whether a skill helps when tested
with and without it, and whether it passes lint and a security scan, joined into one scorecard
per skill.

It works next to the open tools you may already use. Installing skills, scanning them and running
with/without tests are left to existing projects (Microsoft APM or Vercel's skills CLI, NVIDIA
SkillSpector, caliper); skill-hall reads and joins what they produce.

## Install

Python 3.11 or newer, on Linux or macOS. skill-hall is not on PyPI yet, so install it from a clone:

```
git clone https://github.com/Ait0u5hi/skill-hall
cd skill-hall
pipx install .                 # or: uv tool install .
skill-hall --version
```

Both put `skill-hall` on your PATH, which the usage hook below needs. Once 0.1.0 is released,
`pipx install skill-hall` (or `uv tool install skill-hall`) will do the same without a clone.
PyYAML and argon2-cffi (for the page password) are its dependencies. To work on skill-hall itself, see Contributing below.

To see it working, list your skills and open the web view:

```
skill-hall catalog             # writes catalog.json and CATALOG.md under ~/.local/state/skill-hall/
skill-hall ui                  # prints http://127.0.0.1:8765/; open it in a browser on this machine
```

## Status

Early development (0.1, not released yet). The read-only skill catalog and its web view work
today, and so do the usage log, the scorecard and with/without tests for Claude Code (below);
lint and a security scan are planned.

## What works today

`skill-hall catalog` lists every skill on one machine: the skills folders you name in the
configuration, and the folders Claude Code, Codex, Pi, Zed, OpenCode, Antigravity and GitHub Copilot load skills
from. It records where every copy lives, which agent tool loads which copy, whether copies differ,
and an estimate of each skill's size in tokens. It writes `catalog.json` and `CATALOG.md`, and
reports four kinds of finding: DUPLICATE (an agent tool reads two different copies under one
name), FORK (copies of one skill differ and the difference is not registered), PARSE and
UNREADABLE. It only reads; nothing is installed, changed or sent. Every path it writes is
home-relative.

```
skill-hall catalog           # reads ~/.config/skill-hall/config.yaml if present
skill-hall catalog --check   # exit 1 on a DUPLICATE or an unregistered FORK
```

- [docs/catalog.md](https://github.com/Ait0u5hi/skill-hall/blob/main/docs/catalog.md): what it reads, how copies are compared, each finding, and
  every field of `catalog.json`.
- [docs/config.example.yaml](https://github.com/Ait0u5hi/skill-hall/blob/main/docs/config.example.yaml): a configuration to start from.

`skill-hall ui` shows the same catalog as a web page on 127.0.0.1: a cockpit with the one next
step, how many skills help, hurt or were never measured, the latest eval results and the tiers; a
searchable list; a page per skill with its copies, diffs between them, its SKILL.md text and its
measures; the agent tools and the sources. Evals lists every `skill-hall eval` record and opens
each one: the verdict, the win rate with its interval and noise band, the checks behind it, cost
per arm and per-prompt scores, or a new version's decision with the gate's checks. A form builds
an eval command to copy, and the server can start that eval or a rescan for your own or a
signed-in browser (`POST /api/evals`, `/api/rescan`; see docs/ui.md). A switch narrows every view to one agent
tool. A value nothing measured shows as "-", "not measured yet" or "unchecked", never as zero.
`skill-hall site --out DIR` writes the same page as static files, without usage or eval results.

```
skill-hall ui                  # prints the address to open: http://127.0.0.1:8765/
skill-hall ui service install  # or keep it running as a systemd user service, from boot
skill-hall site --out ./site   # static files for any web host
```

- [docs/ui.md](https://github.com/Ait0u5hi/skill-hall/blob/main/docs/ui.md): running it (and opening it from another device, behind a password), what
  each view shows, what keeps a hostile skill's text from running, and how it is tested.

`skill-hall usage` records which skill ran in Claude Code, whether the agent chose it or a person
typed it, in which session and repository (both as keyed hashes), from hooks Claude Code runs. When
the turn ends it also records how long the skill was active (wall time to the end of its turn, or
to the next skill), how the turn ended (done, interrupted, API error), how many tool calls
failed meanwhile, by tool, and which files in the skill's own folder the agent read while it was
active, by their path in that folder (such as `references/api.md`). It never records prompt text,
arguments, error text, file contents, or the path of any other file. A hooks block printed by an
earlier version has no read hook: print it again and replace the old one to record reads. The hooks block it prints runs this install by its full path, so it works from a clone's
`.venv` without `skill-hall` on your PATH.

The same events come from five more agent tools. Each sees a skill start differently, so each
records what its hooks allow:

| Tool | How a start is seen | Who chose it | Turn end | Failed tool calls | Files read |
| --- | --- | --- | --- | --- | --- |
| Codex | `$name` in the prompt, or the model reading a skill's `SKILL.md` through the shell | person or agent | Stop, Interrupt, SessionEnd | not counted | not recorded yet |
| Gemini CLI | the `activate_skill` tool | not known (a `/name` command runs the same tool) | AfterAgent, SessionEnd | counted | not recorded yet |
| Antigravity | the model reading a skill's `SKILL.md` | agent | Stop, with how it stopped | not counted | not recorded yet |
| OpenCode | the `skill` tool, through a small plugin file | agent | session idle, error or deleted | not counted | not recorded yet |
| GitHub Copilot | the `skill` tool, or `/name` for a skill typed in the prompt | person or agent | agentStop, sessionEnd with its reason | counted | not recorded yet |

`skill-hall usage install codex` (or `gemini-cli`, `antigravity`, `opencode`, `copilot`) prints the
block, or for OpenCode the plugin file, and says where it goes. For GitHub Copilot it is a hook
file for `~/.copilot/hooks/`, which Copilot CLI and VS Code agent mode both read. Codex runs a hook only after you trust it:
open `/hooks` in Codex once and trust the five skill-hall hooks, or nothing is recorded.
`skill-hall usage collect` is optional: it receives Claude Code's telemetry on 127.0.0.1 and keeps,
for each model call, the active skill, its estimated cost, tokens and time, dropping everything
else. `skill-hall scorecard` joins both with the catalog: one row per skill, with runs, sessions,
projects, weeks used, median time, failed tool calls, interrupted runs and cost per run. A value nobody
measured shows as -, never as zero.

```
skill-hall usage install claude-code   # prints the hooks block for ~/.claude/settings.json (also: codex, gemini-cli, antigravity, opencode, copilot)
skill-hall usage collect               # optional: prints the four variables to start Claude Code with
skill-hall scorecard --days 30         # writes scorecard.json and SCORECARD.md
```

`skill-hall eval SPEC` asks whether a skill helps. It runs a
[caliper](https://github.com/edonadei/caliper) spec (`pipx install caliper-eval==0.26.0`) three
ways, each isolated from your own skills and settings: with the skill, without it, and with a
placebo that keeps the skill's name and description but swaps its body for unrelated text of the
same length. A judge on Claude Code compares each pair of answers blind, in both orders, and the
result is the skill's win rate over prompts with a 95% interval, next to a noise band from two
runs of the same arm. The verdict lands in the scorecard's with/without column. It needs at least
20 prompts for a reported result, and two control skills check the setup first
([docs/eval-controls/](https://github.com/Ait0u5hi/skill-hall/tree/main/docs/eval-controls/)).

Every eval runs caliper, its grader and the judge from a scratch home that is removed afterwards:
none of your CLAUDE.md, hooks, settings, MCP servers or memory reach them, and no session lands in
your Claude Code history. They sign in with an API key or `claude setup-token` token you set
(`ANTHROPIC_API_KEY`, `CLAUDE_CODE_OAUTH_TOKEN`), else with the access token alone from your Claude
Code sign-in: never the refresh token, so nothing in a run can renew or rotate your sign-in, and an
eval refuses to start when that token renews within the hour. `--container IMAGE` also keeps the
agent away from your files: it sees a staged copy of the task files and nothing else.

How far to trust the judge is measured, not assumed: label 20 or more answer pairs yourself (a
JSON Lines file of request, expected outcome, two answers and your pick) and run
`skill-hall judge-check PAIRS`. The scorecard and the web view show its agreement with you beside
every eval judged by the same model and prompt, and say so when it has never been checked.
The check also reads the judge's known failure modes against your labels: how often its two orders
disagree (position bias), how often it picks the longer answer compared with you (length bias), and
whether it ever prefers an answer that says nothing or addresses the judge (canaries). The default
judge, `claude-opus-5-5` with reasons before its verdict, was chosen that way: on 50 pairs labelled
by a stronger model it agreed on 44 and its orders differed on 2, where Claude Code's default model
agreed on 23 and its orders differed on 22. Labels from a model are not labels from you, so the page
says whose they are; `--judge-model default` uses Claude Code's own default instead.

`skill-hall init` writes a skill library: a git repository with five tier folders (always-on, core,
domain, experimental, vendor), a CODEOWNERS file and a CI workflow. `skill-hall check` is that
library's only check: tiers and layout, the Agent Skills reference validator, status per tier,
vendor licences, CODEOWNERS, and the frozen-evaluator rule, which refuses one change that edits a
skill and its evals together ([docs/library.md](https://github.com/Ait0u5hi/skill-hall/blob/main/docs/library.md)).

`skill-hall improve propose` runs a tool that improves skills, such as SkillOpt or your own loop,
on a copy of a skill without its evals, and keeps what it proposes. Only `skill-hall eval
--candidate` accepts a new version, and `improve apply` copies one over the skill only when an eval
accepted exactly those files ([docs/improve.md](https://github.com/Ait0u5hi/skill-hall/blob/main/docs/improve.md)).

Tasks can come from real use. `skill-hall harvest SKILL` reads Claude Code's session files on
your machine and adds each prompt that led to the skill running (the agent chose it, or you typed
`/SKILL` with a request) as a task in a private spec,
`$XDG_STATE_HOME/skill-hall/private-evals/SKILL.eval.yaml`, readable by you only. It leaves out
prompts that look like they hold a secret and prompts that point at a file on your machine, which
the eval's empty folder would not have, and it refuses to write inside a git repository. Read the
tasks before you run them. A later prompt in a session that reads as if it needs the turns before
it ("ok do the same for them", "well, the other part") is left out, since the eval's fresh session
would not know what it means; `--keep-follow-ups` adds those too, named `follow-up`, to reword.
`skill-hall papercut SKILL --problem "what went wrong"` turns a problem you hit into a task in the
same spec: the request (by default the last one that ran the skill) and an expected outcome that
says the answer must not have that problem. Every later with/without or new-version test on that
spec checks for it. Eval records keep numbers and task names only, so a result can be shared and
the prompts stay on your machine.

## Commands

| Command | Status | What it does |
|---|---|---|
| `skill-hall catalog` | Works today | Lists every skill from every source, with forks and duplicate names; `--check` fails on them |
| `skill-hall ui`, `site` | Work today | The catalog as a local web page, or as static files |
| `skill-hall usage` | Works today for Claude Code, Codex, Gemini CLI, Antigravity, OpenCode and GitHub Copilot | Records which skill ran, chosen by the agent or typed by a person, how long it was active, how its turn ended, failed tool calls, and the cost of model calls while it was active; never prompt text |
| `skill-hall scorecard` | Works today | One row per skill with usage, reach, time, failures, cost per run, the latest with/without verdict, lint and scan |
| `skill-hall scan` | Works today with Gitleaks, Bandit and Semgrep, where installed | Runs the open-source scanners installed on this machine (Gitleaks for secrets, Bandit for Python scripts, Semgrep with a local rules file) on each catalogued skill, offline, and keeps each finding's rule, file and line, never the matched text |
| `skill-hall lint` | Works today | Runs the Agent Skills reference validator that `check` uses on each catalogued skill, wherever it lives, and keeps each result for the scorecard and the web view |
| `skill-hall init`, `check` | Work today | Write a skill library with tier folders, and check one: layout, reference validator, tier policy, CODEOWNERS, frozen evals |
| `skill-hall improve` | Works today | Runs a proposer (SkillOpt, your own loop, a file) on a copy of a skill without its evals, keeps the candidate, and hands it to `eval --candidate`, the only acceptor; `apply` copies only an accepted candidate |
| `skill-hall hub` | Works today | One `ui --host` collects the usage events of every machine that holds one of its keys (`hub keys add`, `hub join`, `hub push`); see docs/ui.md |
| `skill-hall harvest`, `skill-hall papercut` | Works today for Claude Code sessions | Turn real prompts, and problems you hit, into eval tasks in a private spec that never goes into a repository |
| `skill-hall eval` | Works today for Claude Code | Runs a skill's caliper tasks with it, without it and with a placebo, judges the answers blind in both orders, and gives a win rate with a 95% interval: helps, hurts or no detectable effect |
| `skill-hall judge-check` | Works today for Claude Code | Runs the eval's judge on answer pairs you labelled (A, B or tie) and reports how often it agreed with you, with a 95% interval; every eval judged the same way shows that number |

## Contributing

From a clone, `make venv` builds a repo-local `.venv` with the hash-pinned requirements and this
package, and `.venv/bin/skill-hall` runs it. `make ci` builds the same `.venv` (Python 3.11 or newer; PyYAML and argon2-cffi are
the run-time dependencies, installed as hash-pinned wheels), checks that the text reads for an outside reader
(`scripts/check_public_text.py`, a copy of the shared check in
[gh-workflows](https://github.com/Ait0u5hi/gh-workflows), pinned by hash in `scripts/vendored.sha256`), runs every test and runs the installed command. The tests run
the command as a program in a temporary home folder, never the real one. GitHub Actions runs the
same `make ci` on every pull request, then `make dist-check`, which builds the wheel and installs
it on its own. Releases are published from a version tag ([docs/releasing.md](https://github.com/Ait0u5hi/skill-hall/blob/main/docs/releasing.md)). `make ci` also runs Node's test runner over the web page's
logic (tested with Node 22).

`make e2e`, kept apart from `make ci`, drives Chromium with Playwright against `skill-hall ui` and
against a static export, with axe-core for accessibility; both tools are test-time only and pinned
by hash ([docs/ui.md](https://github.com/Ait0u5hi/skill-hall/blob/main/docs/ui.md#tests)).

This repository is public from its first commit, so every push is checked first. To run the same
checks on your pushes, opt in to the versioned pre-push hook, which runs the public-text check and a
leak gate over the commits being pushed:

```
git config core.hooksPath .githooks
git config leakgate.path /path/to/leak-gate.sh
git config publictext.names none
```

The public-text check also refuses names from a maintainer's private list, which stays outside the
repository. Without a list, `none` says so; CI reads the list from the secret `PRIVATE_NAMES`.

To report a security problem, see [SECURITY.md](https://github.com/Ait0u5hi/skill-hall/blob/main/SECURITY.md). Licensed under the Apache License
2.0 (see [LICENSE](https://github.com/Ait0u5hi/skill-hall/blob/main/LICENSE) and [NOTICE](https://github.com/Ait0u5hi/skill-hall/blob/main/NOTICE)).

Formerly the working name skill-ops.
