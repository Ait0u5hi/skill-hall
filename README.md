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
PyYAML is the one dependency. To work on skill-hall itself, see Contributing below.

To see it working, list your skills and open the web view:

```
skill-hall catalog             # writes catalog.json and CATALOG.md under ~/.local/state/skill-hall/
skill-hall ui                  # prints a 127.0.0.1 address with this run's token; open it in a browser
```

## Status

Early development (0.1, not released yet). The read-only skill catalog and its web view work
today, and so do the usage log, the scorecard and with/without tests for Claude Code (below);
lint and a security scan are planned.

## What works today

`skill-hall catalog` lists every skill on one machine: the skills folders you name in the
configuration, and the folders Claude Code, Codex, Pi, Zed, OpenCode and Antigravity load skills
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

`skill-hall ui` shows the same catalog as a web page on 127.0.0.1: an overview with the one next
step, a searchable list, a page per skill with its copies, diffs between them and its SKILL.md
text, the agent tools and the sources. A switch narrows every view to one agent tool. Usage,
with/without results, cost per call, lint and scan show as "not measured yet" until the parts
that measure them are built. `skill-hall site --out DIR` writes the same page as static files.

```
skill-hall ui                  # prints the address to open, with this run's token
skill-hall site --out ./site   # static files for any web host
```

- [docs/ui.md](https://github.com/Ait0u5hi/skill-hall/blob/main/docs/ui.md): running it (and reaching it from another machine through SSH), what
  each view shows, what keeps a hostile skill's text from running, and how it is tested.

`skill-hall usage` records which skill ran in Claude Code, whether the agent chose it or a person
typed it, in which session and repository (both as keyed hashes), from a hook Claude Code runs. It
never records prompt text, arguments, file contents or paths ([ADR 0005](https://github.com/Ait0u5hi/skill-hall/blob/main/docs/adr/0005-usage-events.md)).
`skill-hall usage collect` is optional: it receives Claude Code's telemetry on 127.0.0.1 and keeps,
for each model call, the active skill, its estimated cost, tokens and time, dropping everything
else. `skill-hall scorecard` joins both with the catalog: one row per skill, with runs, sessions,
projects, weeks used and cost per run ([ADR 0013](https://github.com/Ait0u5hi/skill-hall/blob/main/docs/adr/0013-scorecard.md)). A value nobody
measured shows as -, never as zero.

```
skill-hall usage install claude-code   # prints the hooks block for ~/.claude/settings.json (it runs `skill-hall` from PATH)
skill-hall usage collect               # optional: prints the four variables to start Claude Code with
skill-hall scorecard --days 30         # writes scorecard.json and SCORECARD.md
```

`skill-hall eval SPEC` asks whether a skill helps ([ADR 0006](https://github.com/Ait0u5hi/skill-hall/blob/main/docs/adr/0006-with-without-eval.md)). It runs a
[caliper](https://github.com/edonadei/caliper) spec (`pipx install caliper-eval==0.26.0`) three
ways, each isolated from your own skills and settings: with the skill, without it, and with a
placebo that keeps the skill's name and description but swaps its body for unrelated text of the
same length. A judge on Claude Code compares each pair of answers blind, in both orders, and the
result is the skill's win rate over prompts with a 95% interval, next to a noise band from two
runs of the same arm. The verdict lands in the scorecard's with/without column. It needs at least
20 prompts for a reported result, and two control skills check the setup first
([docs/eval-controls/](https://github.com/Ait0u5hi/skill-hall/tree/main/docs/eval-controls/)).

## Commands

| Command | Status | What it does |
|---|---|---|
| `skill-hall catalog` | Works today | Lists every skill from every source, with forks and duplicate names; `--check` fails on them |
| `skill-hall ui`, `site` | Work today | The catalog as a local web page, or as static files |
| `skill-hall usage` | Works today for Claude Code | Records which skill ran, chosen by the agent or typed by a person, and the cost of model calls while it was active; never prompt text |
| `skill-hall scorecard` | Works today | One row per skill with usage, reach, cost per run and the latest with/without verdict; lint and scan to come |
| `skill-hall eval` | Works today for Claude Code | Runs a skill's caliper tasks with it, without it and with a placebo, judges the answers blind in both orders, and gives a win rate with a 95% interval: helps, hurts or no detectable effect |

## Design

- [docs/PRODUCT.md](https://github.com/Ait0u5hi/skill-hall/blob/main/docs/PRODUCT.md): who it is for, what it adopts and what it builds, and how
  it compares with other open tools.
- [docs/adr/](https://github.com/Ait0u5hi/skill-hall/tree/main/docs/adr/): one decision record per part, each with criteria fixed before the
  options were scored: the tool and content split (0001), the skill format (0002), language and
  packaging (0003), the installer (0004), usage events (0005), with/without tests (0006), the
  licence (0007), the web view's stack (0008), its look (0009), and the scorecard (0013).

## Contributing

From a clone, `make venv` builds a repo-local `.venv` with the hash-pinned requirements and this
package, and `.venv/bin/skill-hall` runs it. `make ci` builds the same `.venv` (Python 3.11 or newer, ADR 0003; PyYAML is the one
run-time dependency, installed as a hash-pinned wheel), checks that every decision record has its
sections and rests on no convenience reason, checks that the text reads for an outside reader
(`scripts/check_public_text.py`), runs every test and runs the installed command. The tests run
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
```

To report a security problem, see [SECURITY.md](https://github.com/Ait0u5hi/skill-hall/blob/main/SECURITY.md). Licensed under the Apache License
2.0 (see [LICENSE](https://github.com/Ait0u5hi/skill-hall/blob/main/LICENSE) and [NOTICE](https://github.com/Ait0u5hi/skill-hall/blob/main/NOTICE)).

Formerly the working name skill-ops.
