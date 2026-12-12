# skill-hall: the measurement layer for a team's agent skills

## Scope

A survey of open tools on 2026-12-01 found mature projects for three of the parts first planned
(install, security scanning, with/without runs). skill-hall adopts those and builds only what no
open tool we found does. The six parts:

| Part | Choice | What |
|---|---|---|
| Install and pin skills into each agent tool | **Adopt** | Microsoft APM or Vercel's skills CLI; [ADR 0004](adr/0004-installer.md) picks one. |
| Scan skills from outside for security problems | **Adopt** | NVIDIA SkillSpector, chosen on 2026-12-01; a decision record with Cisco's skill-scanner as the alternative comes before the scanner is wired in. |
| Run a skill's tasks with and without it | **Adopt and extend** | caliper (which already runs each task k times), plus what its README does not offer: a placebo arm, 95% intervals and a blind pairwise judge (Uber's post also reports intervals and a noise band; the placebo arm is ours): [ADR 0006](adr/0006-with-without-eval.md). |
| Usage log across agent tools | **Build** | Which skill ran, in which agent tool, chosen by the agent or typed by a person; never prompt text: [ADR 0005](adr/0005-usage-events.md). |
| Catalog with fork checks | **Build** | Every skill from every source, with forks (one name, different content) and duplicate names in a tool's list. |
| Per-skill scorecard | **Build** | One row per skill joining usage, reach, cost per run, lint, scan and the latest with/without result: [ADR 0013](adr/0013-scorecard.md). |

Not in scope: an installer of its own (beyond a small adapter for an agent tool no installer reaches), a registry or marketplace, a security scanner. skill-hall calls those.

## Who it is for

Teams and individual operators who run several agent tools, install skills with an open
installer, and want to know which skills earn their place in the context: which are used, by which
agent, at what cost, and whether they help.

**Agent tools in scope for v0.1** (the decision records refer to these): Claude Code, Codex, Pi, OpenCode, Zed, Antigravity and kandev. **Platforms:** arm64
Linux and macOS (ADR 0003).

The project started from one such setup, where skills had spread over several folders and tools,
some existed as copies that had drifted apart, and a single session listed more than a hundred
skills.

## The problem

Installers answer "what is installed where". Scanners answer "is this skill safe". None of the
open tools found on 2026-12-01 answers, per skill and across agent tools: is it used, by
which agent, chosen by the agent or typed by a person, what does a call cost, does it help when
tested with and without it, and does it pass lint and a scan.

Uber describes building that page internally: twelve measures per skill and a quality score from
evals and run counts ("How Uber Evals 1 Million Agent Skill Invocations a Month", 2026-11-23,
https://www.uber.com/us/en/blog/optimizing-ubers-agent-skills/). Use alone does not show that a
skill helps (SkillFlow-Bench, as cited in arXiv 2607.10113), so the scorecard has to join usage
with with/without results.

## What v0.1 does

1. `usage`: skill-use events from each agent tool's hooks or logs, as ADR 0005 defines them.
   Local JSONL first, optional OpenTelemetry export.
2. `catalog`: every skill from every source (git repositories, folders, installer lockfiles),
   with forks, duplicate names in a tool's list, size in tokens, licence and origin. `--check`
   fails on an unregistered fork or a duplicate name.
3. `scorecard`: one row per skill joining usage, reach, cost per run where the agent tool
   attributes cost to the active skill (Claude Code's telemetry does), lint result, scan result
   and the latest with/without result ([ADR 0013](adr/0013-scorecard.md)).
4. `eval`: drives caliper's with/without runs and adds the pre-registered parts of ADR 0006 (with against without built for Claude Code; new-version tests next).
5. A skill that searches the catalog and the scorecard (its name is still open: Vercel's CLI already ships a `find-skills` skill, and the catalog check would flag a second one).

The design decisions are in [docs/adr/](adr/).

## Competition and fit

Read through the GitHub API on 2026-12-01. "What it does" is a short summary of each project's own description.

| Tool | Repository | Licence | What it does | Fit with skill-hall |
|---|---|---|---|---|
| Microsoft APM | https://github.com/microsoft/apm | Apache-2.0 | Manifest, lockfile (commit and SHA-256 per package), drift audit, policy, installs into many agent tools | Candidate installer (ADR 0004); skill-hall reads its lockfile |
| Vercel skills CLI | https://github.com/vercel-labs/skills | MIT | Installs skills into 79 agent tools; `skills-lock.json` pins a commit and a hash per skill | Candidate installer (ADR 0004); skill-hall reads its lockfile |
| Skills Manager | https://github.com/xingkongliang/skills-manager | MIT | Desktop app and CLI to manage and sync skills across agents | A desktop tool; different job |
| Agent Skills spec and skills-ref | https://github.com/agentskills/agentskills | Apache-2.0 | The format, and a reference validator | The format skill-hall follows (ADR 0002); lint builds on it |
| agnix | https://github.com/agent-sh/agnix | MIT OR Apache-2.0 (its `Cargo.toml`) | Linter and language server for SKILL.md, AGENTS.md and similar files | Rules to adapt on top of skills-ref, which lint runs first (ADR 0002); which agnix rules to take is decided in the lint record |
| NVIDIA SkillSpector | https://github.com/NVIDIA/SkillSpector | Apache-2.0 | Security scanner for skills: 71 patterns in 17 categories, SARIF output | Adopted scanner; skill-hall records its results |
| Snyk agent-scan | https://github.com/snyk/agent-scan | Apache-2.0 | Scanner for agents, MCP servers and skills | Alternative scanner |
| Tencent AI-Infra-Guard | https://github.com/Tencent/AI-Infra-Guard | Apache-2.0 | AI red-teaming platform with agent and skill scanning | A platform, heavier than a CI step |
| Cisco skill-scanner | https://github.com/cisco-ai-defense/skill-scanner | Apache-2.0 (its `LICENSE` and `pyproject.toml`; GitHub's classifier reports NOASSERTION) | Security scanner for skills | The alternative to SkillSpector, judged in the scanner's decision record |
| caliper | https://github.com/edonadei/caliper | MIT | Runs a skill's tasks k times, with and without the skill, on six agent tools | Adopted runner, extended (ADR 0006) |

Uber's Skill Workshop is closest in spirit, but it is internal and has no repository.

## Name

`skill-hall` is one form for the prose, the repository, the package and the command
(`skill_hall` is the Python import name).
