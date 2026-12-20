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
  <a href="#features">Features</a> ·
  <a href="#agent-tools">Agent tools</a> ·
  <a href="docs/commands.md">Commands</a> ·
  <a href="docs/README.md">Docs</a>
</p>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/overview-dark.png">
    <img src="docs/assets/overview-light.png" width="900" alt="The skill-hall overview: one skill makes answers worse, three help, twelve skills, runs over 30 days, and a next step that names the skill to fix.">
  </picture>
</p>
<p align="center"><sub>The Overview, on a made-up demo home. Your own page reads your own skills, on your machine.</sub></p>

## Why skill-hall

Agent skills pile up. Claude Code, Codex, Copilot and the rest each read their own folders, copies drift apart, and
nobody can say which skills are used, what they cost, or whether a skill helps at all. A skill that makes answers
worse looks exactly like one that makes them better until you test it.

skill-hall answers that on your own machine, next to the tools you already use to install and scan skills:

- **See every skill.** One catalog of every copy in every folder your agent tools read, with duplicate names and drifted forks flagged.
- **Know if it helps.** A blind with/without test with a placebo, judged in both orders, gives a win rate with a 95% interval, and you can check the judge against your own labels.
- **Track use and cost.** Runs, time, failed tool calls and cost per skill, from the hooks each agent tool already runs. Never prompt text.
- **Keep it safe.** Lint and a security scan per skill, with the open-source scanners you have.
- **Share it.** One page for a team, a plugin marketplace for Claude Code and Copilot, or the skills served over MCP.

## Quick start

skill-hall is **not on PyPI yet**, so install it from GitHub. It runs on Linux and macOS (on Windows, WSL). uv puts
itself in `~/.local/bin` and brings a Python of its own, so this needs no sudo and works whatever Python the system has:

```sh
command -v uv || curl -LsSf https://astral.sh/uv/install.sh | sh     # or: wget -qO- https://astral.sh/uv/install.sh | sh
uv tool install --python 3.12 "skill-hall @ https://github.com/Ait0u5hi/skill-hall/archive/refs/heads/main.tar.gz"
skill-hall --version           # in a new terminal, or with ~/.local/bin on PATH
```

To change it, or for the sign-in extras (`.[passkeys]`, `.[org-login]`, see [docs/ui.md](docs/ui.md)), install from a
clone: `git clone https://github.com/Ait0u5hi/skill-hall && cd skill-hall && uv tool install --python 3.12 .`
A hub's page makes the line that installs and joins another machine in one paste ([Team view](docs/ui.md#team-view)).

List every skill on this machine and open the web view:

```sh
skill-hall catalog             # finds every skill your agent tools load
skill-hall ui                  # prints http://127.0.0.1:8765/; open it in a browser
```

Start recording which skills run (Claude Code shown; [other tools](docs/usage.md#other-agent-tools)):

```sh
skill-hall usage install claude-code   # prints the hooks block to add to ~/.claude/settings.json
```

## Features

<table>
  <tr>
    <td width="50%" valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/assets/result-dark.png">
        <img src="docs/assets/result-light.png" alt="A with/without result: sql-review helps, 78% blind win rate, 95% interval 67 to 88%, 15 prompts won, 2 tied, 3 lost.">
      </picture>
      <h3>Know if a skill helps</h3>
      <p>Each prompt runs with the skill, without it and with a placebo, and a blind judge compares the answers in
      both orders. You get helps, hurts or no detectable effect, with the checks that say whether to trust it.
      <a href="docs/eval.md">How evals work</a></p>
    </td>
    <td width="50%" valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/assets/scorecard-dark.png">
        <img src="docs/assets/scorecard-light.png" alt="The scorecard: one row per skill with its verdict, runs and cost over 30 days, the skill that hurts first.">
      </picture>
      <h3>One scorecard for every skill</h3>
      <p>Use, cost and the latest verdict side by side. A skill that hurts comes first, and anything nobody measured
      shows as -, never as zero.
      <a href="docs/usage.md">Usage and cost</a></p>
    </td>
  </tr>
</table>

| | |
| --- | --- |
| **Catalog** | Every copy of every skill, which agent tool loads which copy, size in tokens, and duplicate or forked copies. `skill-hall catalog --check` fails on them in CI. [More](docs/catalog.md) |
| **Listing budget** | Which skill descriptions Claude Code would drop when its listing overflows, and which say when to use them too late. [More](docs/listing.md) |
| **Real prompts as tests** | Turn the prompts that ran a skill, and the times it let an agent down, into eval tasks that stay on your machine. [More](docs/eval.md#tasks-from-real-use) |
| **Lint and scan** | The Agent Skills reference validator, and Gitleaks, Bandit and Semgrep where installed. |
| **Improve** | Run a skill improver on a copy; only an eval that accepts the new version can apply it. [More](docs/improve.md) |
| **Team hub** | One page for every machine on a team, behind keys and sign-in. [More](docs/ui.md#team-view) |
| **Publish and serve** | A skill library as one plugin marketplace for Claude Code and GitHub Copilot, or its skills served read-only over MCP. [Publish](docs/publish.md) · [Serve](docs/serve.md) |

Every command, grouped by task: [docs/commands.md](docs/commands.md).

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

## Private by design

skill-hall is read-only and local by default: nothing is installed into your agent tools, changed or sent anywhere
unless you run a command that says it does. It never records prompt text, arguments, answers, error text, file
contents, or the path of any file outside a skill's own folder. Eval records keep numbers and task names only, so a
result can be shared while the prompts stay on your machine. The web view listens on 127.0.0.1 unless you give it
`--host`, then asks each person to sign in, and it treats every skill's text as hostile
([what keeps it safe](docs/ui.md#what-keeps-it-safe)).

## Status

Early development: version 0.1 is not released and not on PyPI. Everything above works today from a clone. The usage
hooks for Codex, Gemini CLI and OpenCode have not yet been run against real signed-in accounts, and with/without tests
run on Claude Code only. See [CHANGELOG.md](CHANGELOG.md).

## Documentation

[docs/README.md](docs/README.md) lists every guide: the catalog, usage and cost, evals, the web view and team hub,
skill libraries, publishing and serving.

## Contributing

`make ci` runs every check the pull request CI runs. See [CONTRIBUTING.md](CONTRIBUTING.md) for the development setup,
the browser tests and the pre-push checks. To report a security problem, see [SECURITY.md](SECURITY.md).

## License

Apache License 2.0: see [LICENSE](LICENSE) and [NOTICE](NOTICE).
