<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/banner-dark.png">
    <img src="docs/assets/banner-light.png" width="760" alt="skill-hall: know which agent skills earn their place.">
  </picture>
</p>

<p align="center">
  <a href="#quick-start"><strong>Quick start</strong></a> ·
  <a href="#features"><strong>Features</strong></a> ·
  <a href="#works-with"><strong>Works with</strong></a> ·
  <a href="docs/README.md"><strong>Docs</strong></a> ·
  <a href="#faq"><strong>FAQ</strong></a>
</p>

<p align="center">
  <a href="https://github.com/Ait0u5hi/skill-hall/actions/workflows/ci.yml"><img src="https://github.com/Ait0u5hi/skill-hall/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI status"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-Apache--2.0-blue" alt="Apache 2.0 license"></a>
  <img src="https://img.shields.io/badge/python-3.11%2B-blue" alt="Python 3.11 or newer">
  <img src="https://img.shields.io/badge/status-pre--release-orange" alt="Pre-release: not on PyPI yet">
</p>

<br/>

**Your agents load dozens of skills. Some help, some quietly make answers worse, and nobody can tell which.**

skill-hall finds every skill your agent tools load, records which ones run and what they cost, and tests each one
blind, with and without it. You keep the skills that earn their place and fix or drop the rest. It runs on your
machine, and your prompts never leave it.

| | Step | What happens |
| --- | --- | --- |
| **01** | **Find every skill** | One catalog of every copy in every folder Claude Code, Codex, Copilot and the rest read, with duplicates and drifted forks flagged. |
| **02** | **Measure it** | Runs, time, failures and cost per skill from the hooks your tools already have, and a blind with/without test that says helps, hurts or no effect. |
| **03** | **Keep what helps** | One page puts the skill that hurts first and says what to do next: remove it, fix it, or test a new version. |

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/overview-dark.png">
    <img src="docs/assets/overview-light.png" width="900" alt="The skill-hall Overview: one skill makes answers worse, three help, twelve skills, 127 runs in 30 days.">
  </picture>
  <br/><sub>The Overview, on a made-up demo home.</sub>
</p>

## skill-hall is for you if

- ✅ You use **more than one agent tool** and lose track of which skills each one loads
- ✅ You **wrote or installed skills** and have never checked whether they make answers better
- ✅ You want to know **what each skill costs** in tokens and time before keeping it
- ✅ You share skills with **a team** and want one place to see which ones are used and trusted
- ✅ You want all of that **without sending prompts to anyone**

## Features

<table>
<tr>
<td width="33%" valign="top">
<h3>🔎 One catalog</h3>
Every skill copy on the machine, which agent tool loads which copy, size in tokens, and duplicate or forked copies.
<a href="docs/catalog.md">Catalog</a>
</td>
<td width="33%" valign="top">
<h3>⚖️ Blind with/without tests</h3>
The same prompts with the skill, without it and with a placebo, judged blind in both orders, with a 95% interval.
<a href="docs/eval.md">Evals</a>
</td>
<td width="33%" valign="top">
<h3>📈 Usage and cost</h3>
Runs, sessions, time, failed tool calls and cost per run, from the hooks each tool already runs. Never prompt text.
<a href="docs/usage.md">Usage</a>
</td>
</tr>
<tr>
<td valign="top">
<h3>🧑‍⚖️ A judge you can check</h3>
Label 20 answer pairs yourself and see how often the judge agrees with you, next to every result it judged.
<a href="docs/eval.md#how-far-to-trust-the-judge">Judge check</a>
</td>
<td valign="top">
<h3>🛡️ Lint and scan</h3>
The Agent Skills validator, and Gitleaks, Bandit and Semgrep where installed, on every skill.
<a href="docs/commands.md">Commands</a>
</td>
<td valign="top">
<h3>👥 Team hub and publishing</h3>
One page for every machine on a team, a plugin marketplace for Claude Code and Copilot, or skills served over MCP.
<a href="docs/ui.md#team-view">Hub</a> · <a href="docs/publish.md">Publish</a> · <a href="docs/serve.md">Serve</a>
</td>
</tr>
</table>

<table>
  <tr>
    <td width="50%" valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/assets/result-dark.png">
        <img src="docs/assets/result-light.png" alt="A with/without result: sql-review helps, 78% blind win rate, 95% interval 67 to 88%.">
      </picture>
      <p align="center"><strong>Does it help?</strong><br/>A verdict with its interval, every prompt as a dot, and the checks behind it.</p>
    </td>
    <td width="50%" valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/assets/scorecard-dark.png">
        <img src="docs/assets/scorecard-light.png" alt="The scorecard: one row per skill with its verdict, runs and cost.">
      </picture>
      <p align="center"><strong>Scorecard</strong><br/>Use, cost and the latest verdict for every skill, the one that hurts first.</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/assets/skill-dark.png">
        <img src="docs/assets/skill-light.png" alt="A skill page: commit-message hurts answers, is duplicated and forked, 41 runs and $8.64 in 30 days.">
      </picture>
      <p align="center"><strong>Every skill, one page</strong><br/>Its verdict, runs, cost and size, its copies and what to fix.</p>
    </td>
    <td width="50%" valign="top">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="docs/assets/trends-dark.png">
        <img src="docs/assets/trends-light.png" alt="Trends: runs per week by what is known about each skill, with the runs of a skill that hurts called out.">
      </picture>
      <p align="center"><strong>Trends</strong><br/>Runs per week, and how many of them were of a skill that makes answers worse.</p>
    </td>
  </tr>
</table>

## Quick start

**1. Install.** skill-hall is not on PyPI yet, so install it from GitHub with uv. This needs no sudo and brings its own
Python. Linux and macOS (on Windows, WSL):

```sh
command -v uv || curl -LsSf https://astral.sh/uv/install.sh | sh
uv tool install --python 3.12 "skill-hall @ https://github.com/Ait0u5hi/skill-hall/archive/refs/heads/main.tar.gz"
```

**2. See your skills.**

```sh
skill-hall catalog             # finds every skill your agent tools load
skill-hall ui                  # opens on http://127.0.0.1:8765/
```

**3. Start recording which skills run** (Claude Code shown; [other tools](docs/usage.md#other-agent-tools)):

```sh
skill-hall usage install claude-code   # prints the hooks block for ~/.claude/settings.json
```

Then run your first with/without test from the page's **New evaluation**, or see [docs/eval.md](docs/eval.md).
For the sign-in extras on a shared page see [docs/ui.md](docs/ui.md); to work on skill-hall itself, see [CONTRIBUTING](.github/CONTRIBUTING.md).

## Works with

| Agent tool | Catalog | Usage hooks | With/without tests |
| --- | :---: | :---: | :---: |
| Claude Code | ✅ | ✅ with files read and cost | ✅ |
| Codex | ✅ | ✅ | not yet |
| GitHub Copilot (CLI and VS Code) | ✅ | ✅ | not yet |
| Gemini CLI | not yet | ✅ | not yet |
| OpenCode | ✅ | ✅ | not yet |
| Antigravity | ✅ | ✅ | not yet |
| Pi, Zed | ✅ | not yet | not yet |

It also reads what you already use: [caliper](https://github.com/edonadei/caliper) runs the eval tasks, and skills you
install with Microsoft APM or Vercel's skills CLI show up in the catalog like any other.

## What skill-hall is not

- **Not a skill installer.** It measures the skills you have; keep installing them the way you do now.
- **Not a cloud service.** Everything runs on your machine, and a team hub runs on a machine you choose.
- **Not a prompt logger.** It never records prompt text, answers or file contents.

## FAQ

<details>
<summary><strong>Does it send my prompts or code anywhere?</strong></summary>

No. skill-hall records which skill ran, for how long and how the turn ended, never prompt text, arguments, answers,
error text or file contents. Eval records keep numbers and task names only, so a result can be shared while the prompts
stay on your machine. The web view listens on 127.0.0.1 unless you give it `--host`, and then asks each person to sign
in. See [what keeps it safe](docs/ui.md#what-keeps-it-safe).
</details>

<details>
<summary><strong>How does it decide a skill "helps"?</strong></summary>

Each prompt runs with the skill, without it, and with a placebo that keeps the skill's name and description but swaps
its body. A judge compares each pair of answers blind, in both orders. A skill helps when the lower end of its 95%
interval is above 50%, and hurts when the upper end is below 50%. It needs at least 20 prompts. See
[docs/eval.md](docs/eval.md).
</details>

<details>
<summary><strong>Do I need Claude Code?</strong></summary>

For the catalog and usage hooks, no: any tool in the table above works. With/without tests run on Claude Code today.
</details>

<details>
<summary><strong>Is it free?</strong></summary>

Yes. skill-hall is open source under the Apache License 2.0. An eval calls a model, so it uses your own API key or
Claude Code sign-in.
</details>

## Status

Early development: 0.1 is not released and not on PyPI yet. Everything above works today from GitHub. The usage hooks
for Codex, Gemini CLI and OpenCode have not yet been run against real signed-in accounts. See [CHANGELOG.md](CHANGELOG.md).

## Documentation

Every guide is listed in [docs/README.md](docs/README.md), and every command in [docs/commands.md](docs/commands.md).

## Contributing

`make ci` runs every check that pull requests run. See [CONTRIBUTING](.github/CONTRIBUTING.md) for the development
setup, [SECURITY](.github/SECURITY.md) to report a security problem, and the [Code of Conduct](.github/CODE_OF_CONDUCT.md).

## License

Apache License 2.0: see [LICENSE](LICENSE) and [NOTICE](NOTICE).
