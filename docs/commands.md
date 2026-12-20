# Commands

Every `skill-hall` command, grouped by what it is for. `skill-hall COMMAND --help` lists every option.

## By task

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

## Every command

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

## Works with what you have

skill-hall measures, and can publish a library as a plugin marketplace or serve its skills over MCP; it does not install skills as files itself. Keep using Microsoft APM or Vercel's skills CLI to
install them, caliper to run tasks, and your scanners to scan: skill-hall reads and joins what they produce.
