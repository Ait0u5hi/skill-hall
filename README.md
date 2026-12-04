# skill-hall

**Know which agent skills earn their place.** skill-hall is a measurement layer for a team's agent
skills: which skills each agent tool uses, what a call costs, whether a skill helps when tested
with and without it, and whether it passes lint and a security scan, joined into one scorecard
per skill.

It works next to the open tools you may already use. Installing skills, scanning them and running
with/without tests are left to existing projects (Microsoft APM or Vercel's skills CLI, NVIDIA
SkillSpector, caliper); skill-hall reads and joins what they produce.

## Status

Early development, no release yet. The read-only skill catalog works today (below); the other
commands are planned.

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
make venv                              # a repo-local .venv with the hash-pinned requirements and this package
.venv/bin/skill-hall catalog           # reads ~/.config/skill-hall/config.yaml if present
.venv/bin/skill-hall catalog --check   # exit 1 on a DUPLICATE or an unregistered FORK
```

- [docs/catalog.md](docs/catalog.md): what it reads, how copies are compared, each finding, and
  every field of `catalog.json`.
- [docs/config.example.yaml](docs/config.example.yaml): a configuration to start from.

`skill-hall ui` shows the same catalog as a web page on 127.0.0.1: an overview with the one next
step, a searchable list, a page per skill with its copies, diffs between them and its SKILL.md
text, the agent tools and the sources. A switch narrows every view to one agent tool. Usage,
with/without results, cost per call, lint and scan show as "not measured yet" until the parts
that measure them are built. `skill-hall site --out DIR` writes the same page as static files.

```
.venv/bin/skill-hall ui                  # prints the address to open, with this run's token
.venv/bin/skill-hall site --out ./site   # static files for any web host
```

- [docs/ui.md](docs/ui.md): running it (and reaching it from another machine through SSH), what
  each view shows, what keeps a hostile skill's text from running, and how it is tested.

## Commands (v0.1)

| Command | What it does |
|---|---|
| `skill-hall usage` | Records which skill ran, in which agent tool, chosen by the agent or typed by a person; never prompt text |
| `skill-hall catalog` | Works today: lists every skill from every source, with forks and duplicate names; `--check` fails on them |
| `skill-hall scorecard` | One row per skill: usage, reach, cost per call, lint, scan and the latest with/without result |
| `skill-hall eval` | Runs a skill's tasks with and without it, through caliper, with a pre-registered method |

## Design

- [docs/PRODUCT.md](docs/PRODUCT.md): who it is for, what it adopts and what it builds, and how
  it compares with other open tools.
- [docs/adr/](docs/adr/): one decision record per part, each with criteria fixed before the
  options were scored: the tool and content split (0001), the skill format (0002), language and
  packaging (0003), the installer (0004), usage events (0005), with/without tests (0006), the
  licence (0007), the web view's stack (0008) and its look (0009).

## Contributing

`make ci` builds the repo-local `.venv` (Python 3.11 or newer, ADR 0003; PyYAML is the one
run-time dependency, installed as a hash-pinned wheel), checks that every decision record has its
sections and rests on no convenience reason, checks that the text reads for an outside reader
(`scripts/check_public_text.py`), runs every test and runs the installed command. The tests run
the command as a program in a temporary home folder, never the real one. GitHub Actions runs the
same `make ci` on every pull request. `make ci` also runs Node's test runner over the web page's
logic (tested with Node 22).

`make e2e`, kept apart from `make ci`, drives Chromium with Playwright against `skill-hall ui` and
against a static export, with axe-core for accessibility; both tools are test-time only and pinned
by hash ([docs/ui.md](docs/ui.md#tests)).

This repository is public from its first commit, so every push is checked first. To run the same
checks on your pushes, opt in to the versioned pre-push hook, which runs the public-text check and a
leak gate over the commits being pushed:

```
git config core.hooksPath .githooks
git config leakgate.path /path/to/leak-gate.sh
```

To report a security problem, see [SECURITY.md](SECURITY.md). Licensed under the Apache License
2.0 (see [LICENSE](LICENSE) and [NOTICE](NOTICE)).

Formerly the working name skill-ops.
