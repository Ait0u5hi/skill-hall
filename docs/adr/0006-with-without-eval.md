# ADR 0006: Run with/without tests on caliper, adding a placebo arm, a blind pairwise judge and intervals

## Status

Proposed 2026-12-01. Accepted when the maintainer merges the change that adds it.

## Context

The scorecard's most important column says whether a skill helps. Usage cannot say it: high use
does not imply a gain (SkillFlow-Bench, as cited in arXiv 2607.10113). The test is to run the same
tasks with the skill and without it and compare.

What exists:

- **caliper** (MIT, Python, v0.24.0; README read at commit fffbbb9, 2026-11-28) runs each task
  k times and "leads with the single-run success rate", with the k-try pass rate second; `--ablate <skill>`
  re-runs without the skill; each attempt starts "in a fresh home with an empty working
  directory", though by default it still loads the user's own customizations, user skills
  included ("Portable scores" in the README); one spec runs on Claude Code, Codex, Pi, Hermes,
  Antigravity or OpenCode; answers
  are graded by an LLM judge against an `expect:` line, by local Python `assert:` checks, and by
  `activates:` (which skills the agent loaded). Its README mentions no placebo arm, no
  interval and no pairwise comparison of two answers.
- **Uber** replays real prompts "once with the skill and once without" and lets "a blind judge"
  pick the better answer. Its Figure 13 shows each skill's share of blind comparisons won "with
  95% intervals", against a shaded "noise band, which is how much two identical runs differ"; its
  one worked example also reports tool calls, tool errors and time. The post gives no number of
  prompts, does not say how the intervals or the noise band were computed, and has no placebo arm
  ("How Uber Evals 1 Million Agent Skill Invocations a Month", 2026-11-23).
- **Claude Code** has `claude plugin eval` with a with/without ablation (version 2.1.334, read 2026-12-01); its
  help says `--ablation` can "Run a no-plugin baseline arm and report the score delta". It ablates a plugin, in
  one agent tool.

What our method needs, fixed before any run is made: the prompt is
the unit; repeats per prompt measure noise, not sample size; a placebo arm separates "this
content helps" from "any text of this size changes the answer"; a blind judge sees the two
answers in both orders; and the result is an interval, read as helps, hurts or no detectable
effect.

## Criteria

1. **Neutral across agent tools.** Runs the same tasks on the agent tools we use.
2. **Sound comparison.** A no-skill arm, a placebo arm, repeats per prompt, and the prompt as the
   unit.
3. **Blind pairwise judging.** A judge that sees both answers without knowing which arm made
   which, in both orders, checked against labels a person gave.
4. **Isolation.** Every run starts from a clean home, so skills cannot leak between arms.
5. **Maturity and reuse.** An existing runner with releases and a task format we can share.
6. **Upkeep.** How much code we own and keep in step with the agent tools.
7. **Licence.** Usable in an Apache-2.0 project (ADR 0007).
8. **Cost control.** Repeats and prompt counts can be set per run.

## Options

- **A. Adapt caliper.** Its runner and spec format do the runs; our layer adds the placebo arm,
  the pairwise judge and the statistics, reading caliper's results; we offer those parts upstream.
- **B. Build our own runner.**
- **C. Use an agent tool's own ablation command** (Claude Code's `claude plugin eval`).

| Criterion | A. Adapt caliper | B. Build our own | C. An agent tool's own ablation |
|---|---|---|---|
| 1. Neutral | Meets: six agent tools, five of the seven in scope among them (Claude Code, Codex, Pi, OpenCode, Antigravity); no Zed or kandev engine | Partly: we write an adapter per agent tool | Fails: Claude Code only |
| 2. Sound comparison | Partly: k repeats and an ablated arm built in; the placebo arm and prompt-level statistics are our layer | Meets: designed to it | Partly: a no-plugin baseline arm, the score delta and repeats per case (`--runs`, default 3), per its help; its help names no placebo arm and no interval |
| 3. Blind pairwise | Partly: its judge grades each answer alone against `expect:`; the pairwise judge is our layer, reading both answers from its results | Meets: designed to it | Partly: an LLM grader scores each case (`--judge-model`, default haiku) and its help names a paid "baseline" grader; whether that grader compares the two arms, pairwise or blind, was not checked |
| 4. Isolation | Partly: a fresh home and an empty working folder per attempt, but by default an attempt still loads the user's customizations, user skills and skills synced from claude.ai included (README); `--no-user-customizations` or `user_customizations: false` isolates it | Partly: ours to build and prove | Partly: its help names a sandbox and temporary scaffold folders per run; not checked further |
| 5. Maturity and reuse | Partly: 32 releases since 2026-05-24 and a spec format other teams can share, but still 0.x with about 240 stars | Fails: new code | Meets: ships with the agent tool |
| 6. Upkeep | Partly: we follow its results format | Fails: every engine and every agent tool change is ours | Meets |
| 7. Licence | Meets: MIT | Meets | Partly: a part of a commercial agent tool, not code we can change |
| 8. Cost control | Meets: `--k` and the task list | Meets | Partly: `--runs`, `--case`, `--tag` and `--max-cost-usd` per its help, but a plugin or a skills directory is the unit, not one skill |

## Decision

Option A: adapt caliper, pinned to an exact version and run with `CALIPER_TELEMETRY_DISABLED=1`
(its `docs/telemetry.md`: collection "is on by default, after a one-time notice").

- **Arms:** with the skill; without it (caliper's `--ablate`); and a placebo, the same skill folder
  with the same name and description and a body of unrelated text of the same length.
- **Isolation:** every comparison sets `user_customizations: false` in its spec (or runs with
  `--no-user-customizations`), so a user-level or claude.ai-synced copy of the skill cannot reach
  the no-skill or placebo arm. Each run's record of what it loaded is checked, and the no-skill
  arm's activation list must not name the skill under test.
- **Unit and repeats:** the prompt is the unit. Each prompt runs k times per arm (k at least 3);
  the repeats give its noise band, never extra sample size. At least 20 real prompts per agent
  tool for a reported result.
- **Judge:** a model other than the one under test where one is available, given the prompt and
  the two final answers labelled A and B, never the arm. Every pair is judged twice with the
  order swapped; a pair counts as a win only when both orders agree, and the swap-agreement rate
  is reported with every result. Before a judge setup is trusted, its labels are compared with a
  person's on at least 20 pairs, and the agreement is reported.
- **Result:** the with-skill win rate against the no-skill arm, and against the placebo, each with
  a 95% interval over prompts (ties count half). Helps: the lower bound is above 50%. Hurts: the
  upper bound is below 50%. Anything else is "no detectable effect", reported as such, never
  re-cut after the fact.
- **Also reported:** caliper's success rate per arm, and tool calls, tool errors, tokens and time
  per arm, as Uber reports them.
- **Controls before the first real run:** a skill that does nothing must land inside the noise
  band, and a skill that holds the answer key must win with a lower bound above 50%.
- The placebo arm and the pairwise judge are offered to caliper upstream; the layer stays ours
  until they land there.

## What would change this

- caliper stops releasing, or changes its results format in a way the layer cannot follow: build
  option B, keeping caliper's spec format so tasks carry over.
- caliper adds a placebo arm, pairwise judging and intervals: drop those parts of the layer.
- At 20 prompts the intervals are too wide to tell any skill apart from none: raise the prompt
  count, and keep reporting "no detectable effect" rather than changing the metric.
- An agent tool we use gets no caliper engine: add the engine upstream, or run that tool through
  option C if it has its own ablation command.

## Sources

- caliper, https://github.com/edonadei/caliper, `README.md` at commit fffbbb9 (2026-11-28).
- Uber, https://www.uber.com/us/en/blog/optimizing-ubers-agent-skills/, 2026-11-23.
- arXiv 2607.10113 (a survey of skill libraries citing SkillFlow-Bench), https://arxiv.org/abs/2607.10113
- Claude Code 2.1.334, `claude plugin eval --help`, read 2026-12-01.
- caliper `docs/telemetry.md`, read 2026-12-01.
