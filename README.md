# skill-hall

**Know which agent skills earn their place.** skill-hall is a measurement layer for a team's agent
skills: which skills each agent tool uses, what a call costs, whether a skill helps when tested
with and without it, and whether it passes lint and a security scan, joined into one scorecard
per skill.

It works next to the open tools you may already use. Installing skills, scanning them and running
with/without tests are left to existing projects (Microsoft APM or Vercel's skills CLI, NVIDIA
SkillSpector, caliper); skill-hall reads and joins what they produce.

## Status

Design stage: there is no release and no code to install yet. The first pieces planned are a
read-only skill catalog (every skill from every source, with drifted copies and duplicate names
flagged) and a local web view of it.

## Planned commands (v0.1)

| Command | What it does |
|---|---|
| `skill-hall usage` | Records which skill ran, in which agent tool, chosen by the agent or typed by a person; never prompt text |
| `skill-hall catalog` | Lists every skill from every source, with forks and duplicate names; `--check` fails on them |
| `skill-hall scorecard` | One row per skill: usage, reach, cost per call, lint, scan and the latest with/without result |
| `skill-hall eval` | Runs a skill's tasks with and without it, through caliper, with a pre-registered method |

## Design

- [docs/PRODUCT.md](docs/PRODUCT.md): who it is for, what it adopts and what it builds, and how
  it compares with other open tools.
- [docs/adr/](docs/adr/): one decision record per part, each with criteria fixed before the
  options were scored: the tool and content split (0001), the skill format (0002), language and
  packaging (0003), the installer (0004), usage events (0005), with/without tests (0006) and the
  licence (0007).

## Contributing

`make ci` runs every check: decision records have their required sections and give no
convenience reasons, the text reads for an outside reader (`scripts/check_public_text.py`), and
the checkers' own tests. It needs Python 3.10 or newer and nothing else (the CLI itself will need
3.11, ADR 0003).

This repository is public from its first commit, so every push is checked first. To run the same
checks on your pushes, opt in to the versioned pre-push hook, which runs the public-text check and a
leak gate over the commits being pushed:

```
git config core.hooksPath .githooks
git config leakgate.path /path/to/leak-gate.sh
```

To report a security problem, see [SECURITY.md](SECURITY.md).

Formerly the working name skill-ops.
