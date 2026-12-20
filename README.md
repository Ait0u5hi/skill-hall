<h1 align="center">skill-hall</h1>

<p align="center">
  <strong>Know which agent skills earn their place.</strong><br>
  Every skill your agent tools load, which ones run, what they cost, and whether each one makes answers better or worse,
  measured with and without it.
</p>

<p align="center">
  <a href="https://github.com/Ait0u5hi/skill-hall/actions/workflows/ci.yml"><img src="https://github.com/Ait0u5hi/skill-hall/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI status"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-Apache--2.0-blue" alt="Apache 2.0 license"></a>
  <img src="https://img.shields.io/badge/python-3.11%2B-blue" alt="Python 3.11 or newer">
  <img src="https://img.shields.io/badge/status-pre--release-orange" alt="Pre-release: not on PyPI yet">
</p>

<p align="center">
  <a href="#quick-start"><b>Quick start</b></a> ·
  <a href="#what-it-does">What it does</a> ·
  <a href="#agent-tools">Agent tools</a> ·
  <a href="#commands">Commands</a> ·
  <a href="#documentation">Docs</a>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/cockpit-dark.png">
    <img src="docs/assets/cockpit-light.png" width="900" alt="The skill-hall overview: one skill makes answers worse, three help, twelve skills, 127 runs in 30 days, and a next step that names the skill to fix.">
  </picture>
</p>
<p align="center"><sub>The overview, on a made-up demo home (<code>make readme-shots</code>). Your own page reads your own skills, on your machine.</sub></p>

## Why skill-hall

Agent skills pile up. Claude Code, Codex, Copilot and the rest each read their own folders, copies drift apart, and
nobody can say which skills are used, what they cost, or whether a skill helps at all. A skill that makes answers
worse looks exactly like one that makes them better until you test it.

skill-hall answers those questions on your own machine:

- **One catalog** of every skill copy in every folder your agent tools read, with duplicate names and drifted forks flagged.
- **Usage and cost per skill**, from the hooks each agent tool already runs: runs, sessions, time, failed tool calls, cost per run. Never prompt text.
- **Does it help?** A blind with/without test: the same tasks with the skill, without it and with a placebo, judged in both orders, with a win rate, a 95% interval and a noise band.
- **A judge you can check.** Label 20 answer pairs yourself and see how often the judge agrees with you, next to every result it judged.
- **Lint and a security scan** per skill, with the open-source scanners you already have (Gitleaks, Bandit, Semgrep).
- **A local web view** on 127.0.0.1 that puts the one thing to fix first.

It is read-only and local by default: nothing is installed into your agent tools, changed or sent anywhere unless you
run a command that says it does.

## Quick start

Linux or macOS (on Windows, WSL), with Python 3.11 or newer. skill-hall is **not on PyPI yet**, so install it from
GitHub. The simplest way needs no sudo and works whatever Python the system has (Ubuntu 22.04 has 3.10): uv puts
itself in `~/.local/bin` and brings a Python of its own.

```sh
command -v uv || curl -LsSf https://astral.sh/uv/install.sh | sh     # or: wget -qO- https://astral.sh/uv/install.sh | sh
uv tool install --python 3.12 "skill-hall @ https://github.com/Ait0u5hi/skill-hall/archive/refs/heads/main.tar.gz"
skill-hall --version           # in a new terminal, or with ~/.local/bin on PATH
```

From a clone instead (to change it, or with extras):

```sh
git clone https://github.com/Ait0u5hi/skill-hall
cd skill-hall
uv tool install --python 3.12 .        # or, where the system Python is 3.11 or newer: pipx install .
                               # with passkey sign-in (docs/ui.md): uv tool install --python 3.12 ".[passkeys]"
                               # with organization sign-in: uv tool install --python 3.12 ".[org-login]"
skill-hall --version
```

A hub's page makes the line that installs and joins another machine in one paste (docs/ui.md, Team view).

List every skill on this machine and open the web view:

```sh
skill-hall catalog             # writes catalog.json and CATALOG.md under ~/.local/state/skill-hall/
skill-hall ui                  # prints http://127.0.0.1:8765/; open it in a browser on this machine
```

Then start recording which skills run (Claude Code shown; other tools below) and build the scorecard:

```sh
skill-hall usage install claude-code   # prints the hooks block to add to ~/.claude/settings.json
skill-hall scorecard --days 30         # one row per skill: runs, time, failures, cost, verdict
```

## What it does

<table>
  <tr>
    <td width="50%">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/assets/result-dark.png">
        <img src="docs/assets/result-light.png" alt="A with/without result: sql-review helps, 78% blind win rate, 95% interval 67 to 88%, 15 prompts won, 2 tied, 3 lost.">
      </picture>
      <p><b>Does it help?</b> A verdict with its interval, every prompt as a dot, and the checks that say whether the result can be trusted.</p>
    </td>
    <td width="50%">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/assets/scorecard-dark.png">
        <img src="docs/assets/scorecard-light.png" alt="The scorecard: one row per skill with its verdict, runs and cost over 30 days, the skill that hurts first.">
      </picture>
      <p><b>The scorecard.</b> Use, cost and the latest verdict for every skill. A skill that hurts comes first; anything nobody measured shows as -, never as zero.</p>
    </td>
  </tr>
</table>

| Step | Command | What you get |
| --- | --- | --- |
| See | `skill-hall catalog` | Every copy of every skill, which agent tool loads which copy, size in tokens, and four findings: DUPLICATE, FORK, PARSE, UNREADABLE. `--check` fails on them, for CI. |
| Record | `skill-hall usage` | Which skill ran, whether the agent chose it or a person typed it, how long it was active, how its turn ended, failed tool calls, files read from the skill's own folder. Session and repository are kept only as keyed hashes. |
| Cost | `skill-hall usage collect` | Optional: cost, tokens and time of each model call while a skill was active, from Claude Code's telemetry on 127.0.0.1. |
| Count | `skill-hall usage pull` | Optional: per-skill organization totals from the Claude Analytics API or the GitHub Copilot usage metrics, shown beside the hooks' runs. Never per person. |
| Test | `skill-hall eval SPEC` | With the skill, without it and with a placebo, on a [caliper](https://github.com/edonadei/caliper) spec of 20 or more prompts, in a scratch home that none of your settings, hooks or memory reach. |
| Trust | `skill-hall judge-check PAIRS` | The judge's agreement with your own labels, its position and length bias, and canary checks. |
| Check | `skill-hall lint`, `skill-hall scan` | The Agent Skills reference validator, and Gitleaks, Bandit and Semgrep where installed; each finding's rule, file and line, never the matched text, failing on medium severity or higher unless `--min-severity` says otherwise. |
| Improve | `skill-hall improve` | Run a skill improver on a copy without its evals; only an eval that accepts the new version can apply it. |
| Share | `skill-hall hub`, `skill-hall site` | One page for a team's machines behind a key, or static files for any web host. A source marked `private: true` stays out of what you publish. |
| Publish | `skill-hall publish` | A skill library as one plugin marketplace that Claude Code and GitHub Copilot both install from, one plugin per tier. |
| Serve | `skill-hall serve` | The library's skills, read-only, to agents that load skills from an MCP server, behind read-only keys and HTTPS. By default only skills that passed lint and scan are served, and each load is counted. |

## Agent tools

| Agent tool | Catalog | Usage hooks | With/without tests |
| --- | :---: | :---: | :---: |
| Claude Code | yes | yes, with files read and cost | yes |
| Codex | yes | yes | not yet |
| GitHub Copilot (CLI and VS Code agent mode) | yes | yes | not yet |
| Gemini CLI | not yet | yes | not yet |
| OpenCode | yes | yes, through a plugin file | not yet |
| Antigravity | yes | yes | not yet |
| Pi, Zed | yes | not yet | not yet |

What each tool's hooks can see differs; [docs/usage.md](docs/usage.md#other-agent-tools) lists it field by field.

## What it never records

Prompt text, arguments, answers, error text, file contents, and the path of any file outside a skill's own folder.
Eval records keep numbers and task names only, so a result can be shared while the prompts stay on your machine. The
web view listens on 127.0.0.1 unless you give it `--host`, and then asks each person to sign in to their own account, and it treats every skill's text as hostile:
see [docs/ui.md](docs/ui.md#what-keeps-it-safe).

## Commands

| Command | What it does |
|---|---|
| `skill-hall catalog` | Lists every skill from every source, with forks and duplicate names; `--check` fails on them |
| `skill-hall ui`, `site` | The catalog as a local web page, or as static files |
| `skill-hall config` | Show or change the web view's host and port, the usage window and whether snags go to the hub |
| `skill-hall link` | Link each source's skills into the agent tools its `reach:` names, so a new skill loads everywhere on the machine |
| `skill-hall source` | Check a skills folder, or add it to the configuration as a source (the page's Add a source does the same) |
| `skill-hall skill` | Check a skill from a GitHub link, a SKILL.md or a .zip, or add it to one of your skills folders (the page's Add a skill does the same) |
| `skill-hall usage` | Records which skill ran and how its turn went, for six agent tools; never prompt text. `usage pull` fetches the vendors' per-skill organization totals |
| `skill-hall scorecard` | One row per skill with usage, reach, time, failures, cost per run, the latest verdict, lint and scan |
| `skill-hall listing` | Estimate Claude Code's skill listing against its budget: which descriptions would be dropped, which skills say when to use them too late |
| `skill-hall eval` | With/without/placebo test judged blind in both orders: helps, hurts or no detectable effect |
| `skill-hall triggers` | Everyday prompts that never name the skill: how often the agent loads it, and how often it loads it when it should not |
| `skill-hall judge-check` | How often the judge agrees with answer pairs you labelled, with a 95% interval |
| `skill-hall harvest` | Turn the real prompts that ran a skill into eval tasks in a private spec |
| `skill-hall snag` | Agents log a skill that let them down; a person turns one into an eval task |
| `skill-hall lint`, `scan` | Reference validator, and Gitleaks, Bandit and Semgrep where installed |
| `skill-hall init`, `check` | Write a skill library with tier folders, and check one in CI |
| `skill-hall publish` | Write a skill library as one plugin marketplace for Claude Code and GitHub Copilot |
| `skill-hall improve` | Propose a new version on a copy; `apply` only what an eval accepted |
| `skill-hall hub` | Collect usage from every machine that holds one of its keys |
| `skill-hall serve` | Serve the sources' skills read-only over MCP (the Skills extension), counting each load |

`skill-hall COMMAND --help` lists every option.

## Works with what you have

skill-hall measures, and can publish a library as a plugin marketplace or serve its skills over MCP; it does not install skills as files itself. Keep using Microsoft APM or Vercel's skills CLI to
install them, caliper to run tasks, and your scanners to scan: skill-hall reads and joins what they produce.

## Status

Early development: version 0.1 is not released and not on PyPI. Everything in the tables above works today from a
clone; the usage hooks for Codex, Gemini CLI and OpenCode have not yet been run against real signed-in accounts, and
with/without tests run on Claude Code only. See [CHANGELOG.md](CHANGELOG.md).

## Documentation

- [docs/catalog.md](docs/catalog.md): what the catalog reads, how copies are compared, each finding, every field of `catalog.json`
- [docs/usage.md](docs/usage.md): the usage hooks for each agent tool, cost collection and the scorecard
- [docs/listing.md](docs/listing.md): Claude Code's skill listing, its budget, and what gets dropped when it overflows
- [docs/eval.md](docs/eval.md): with/without tests, the judge check, and turning real prompts into tasks
- [docs/snags.md](docs/snags.md): agents logging the skills that let them down, and turning those into eval tasks
- [docs/ui.md](docs/ui.md): the web view, opening it from another device, the team hub, and what keeps it safe
- [docs/library.md](docs/library.md): a skill library with tiers, and its check
- [docs/publish.md](docs/publish.md): publishing a library as one plugin marketplace for Claude and Copilot
- [docs/serve.md](docs/serve.md): serving the library's skills to agents over MCP, its keys and HTTPS
- [docs/improve.md](docs/improve.md): proposing and accepting a new version of a skill
- [docs/config.example.yaml](docs/config.example.yaml): a configuration to start from

## Contributing

`make ci` runs every check the pull request CI runs. See [CONTRIBUTING.md](CONTRIBUTING.md) for the development setup,
the browser tests and the pre-push checks. To report a security problem, see [SECURITY.md](SECURITY.md).

## License

Apache License 2.0: see [LICENSE](LICENSE) and [NOTICE](NOTICE).
