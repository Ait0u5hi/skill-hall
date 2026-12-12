# ADR 0006: One evaluator on caliper, for with/without and new-version tests, adding a placebo arm, a blind pairwise judge and intervals

## Status

Proposed 2026-12-01. Re-scored 2026-12-04 with a separate new-version admission gate as options D
and E, after a maintainer asked for one evaluator for the product. Accepted when the maintainer merges the change
that adds it.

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
- **A separate new-version admission gate** answers a different question: is a new version of a
  skill at least as good as the one in use? A bare-prompt gate can compare old and new skill bytes,
  but it does not run the skill in an agent tool and does not show whether the agent loads or uses
  it. That makes a bare-prompt gate unsuitable as the product evaluator. Its held-out and refusal
  rules remain useful controls for a future implementation.

So the product has two questions and, until this record, two evaluators: "does this skill help
at all" (with against without) and "is this new version no worse" (new against old). The maintainer
asked for one evaluator.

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
- **D. Move a separate new-version admission gate into skill-hall** and make it the product's evaluator.
- **E. Keep a separate admission gate outside skill-hall** and have skill-hall call it.

Options A to C were scored on 2026-12-01; D and E were added on 2026-12-04 against the same
criteria, unchanged.

| Criterion | A. Adapt caliper | B. Build our own | C. An agent tool's own ablation |
|---|---|---|---|
| 1. Neutral | Meets: six agent tools, five of our seven among them (Claude Code, Codex, Pi, OpenCode, Antigravity); no Zed or kandev engine | Partly: we write an adapter per agent tool | Fails: Claude Code only |
| 2. Sound comparison | Partly: k repeats and an ablated arm built in; the placebo arm and prompt-level statistics are our layer | Meets: designed to it | Partly: a no-plugin baseline arm, the score delta and repeats per case (`--runs`, default 3), per its help; its help names no placebo arm and no interval |
| 3. Blind pairwise | Partly: its judge grades each answer alone against `expect:`; the pairwise judge is our layer, reading both answers from its results | Meets: designed to it | Partly: an LLM grader scores each case (`--judge-model`, default haiku) and its help names a paid "baseline" grader; whether that grader compares the two arms, pairwise or blind, was not checked |
| 4. Isolation | Partly: a fresh home and an empty working folder per attempt, but by default an attempt still loads the user's customizations, user skills and skills synced from claude.ai included (README); `--no-user-customizations` or `user_customizations: false` isolates it | Partly: ours to build and prove | Partly: its help names a sandbox and temporary scaffold folders per run; not checked further |
| 5. Maturity and reuse | Partly: 32 releases since 2026-05-24 and a spec format other teams can share, but still 0.x with about 240 stars | Fails: new code | Meets: ships with the agent tool |
| 6. Upkeep | Partly: we follow its results format | Fails: every engine and every agent tool change is ours | Meets |
| 7. Licence | Meets: MIT | Meets | Partly: a part of a commercial agent tool, not code we can change |
| 8. Cost control | Meets: `--k` and the task list | Meets | Partly: `--runs`, `--case`, `--tag` and `--max-cost-usd` per its help, but a plugin or a skills directory is the unit, not one skill |

| Criterion | D. Move a separate admission gate into skill-hall | E. Keep a separate gate outside skill-hall |
|---|---|---|
| 1. Neutral | Fails: a bare-prompt runner cannot see whether an agent loads or uses the skill | Fails: the same runner |
| 2. Sound comparison | Partly: old and new versions can be pinned and graded on held-out rows, but there is no no-skill arm or placebo arm | Partly: the same |
| 3. Blind pairwise | Partly: answers can be graded alone, but no blind pairwise comparison is built in | Partly: the same |
| 4. Isolation | Partly: exact skill bytes can be pinned, but no agent home is exercised | Partly: the same |
| 5. Maturity and reuse | Partly: a separate gate may be mature, but the public product interface is not yet proven | Fails: external users cannot reuse an implementation with no public interface |
| 6. Upkeep | Fails: gate code and product code would share a version boundary without a public integration contract | Partly: no code moves, but skill-hall would follow another project's interface |
| 7. Licence | Meets if the gate and its dependencies are licence-compatible | Meets if the gate is separately usable |
| 8. Cost control | Partly: cheap one-answer checks are possible, but the held-out and repeat policy is implementation-specific | Partly: the same |

## Decision

Option A, as the product's one evaluator: `skill-hall eval` adapts caliper for both questions,
"does this skill help" and "is this new version no worse". caliper is pinned to an exact version
and run with `CALIPER_TELEMETRY_DISABLED=1` (its `docs/telemetry.md`: collection "is on by
default, after a one-time notice").

The separate admission-gate runner (options D and E) is not taken. It fails criterion 1, the one this
evaluator exists for: a version admitted on answers from a bare chat prompt is admitted on
evidence from a setting the skill never runs in, where nothing shows whether the agent loads it
or how it uses its tools. Its rules are taken, because none of them depends on that runner; they
are listed under "New-version tests" below. A split (the gate for new versions, caliper for
with/without) is rejected for the same reason, and because one skill would then carry two
dataset formats and two judges.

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
- **Also reported:** cost per arm first (time, model calls and tokens; money only where the
  provider prices it, and a missing cost is shown as missing, never as zero), then caliper's
  success rate per arm, and tool calls and tool errors per arm, as Uber reports them. A skill that
  wins nothing but halves the cost is a result (amd/skillgauge's first run is such a case).
- **Routing:** the same specs carry caliper's `activates:` assertions, so whether the agent picks
  the skill is measured by this evaluator too, with no separate routing tool.
- **Controls before the first real run:** a skill that does nothing must land inside the noise
  band, and a skill that holds the answer key must win with a lower bound above 50%.
- The placebo arm and the pairwise judge are offered to caliper upstream; the layer stays ours
  until they land there.

**New-version tests**

- **Arms:** compare the new skill bytes with the version in use from the named library revision,
  under the same spec, engine and judge.
- **Protected regressions:** any protected prompt that passes in the version in use and fails in
  the new version rejects the new version.
- **Test result:** report significant gain or no-detectable gain only from pre-registered prompts.
- **Admission:** admit the new version only if it introduces no protected or held-out regression
  and reaches the pre-registered significance rule for gain. A no-detectable-gain result is
  inconclusive and does not admit a benefit claim. A version that deliberately removes
  functionality uses the same process plus a maintainer decision.
- **Repeats:** k = 1 per arm is acceptable for new-version admission. With/without benefit tests
  keep k at least 3.
- **Judge:** pin the judge model and prompt to the result. A judge change requires independent
  validation against labels a person adjudicated.

## Implementation 2026-12-08

The first version of `skill-hall eval` (with against without; new-version tests come later) made
these choices, each inside the decision above:

- **caliper** is the `caliper-eval` package on PyPI (the package named `caliper` there is another
  project), pinned to 0.26.0 (2026-12-06). skill-hall does not depend on it: `eval` runs the
  `caliper` command and refuses any other version, naming the one to install.
- **Arms:** each arm is a `caliper run --no-user-customizations --output FILE`; the without arm
  adds `--ablate <skill>`; the placebo arm runs a copy of the spec, written next to it and removed
  afterwards, that installs a folder holding only `SKILL.md`, with the same front matter and a
  body of plain text about gardening of the same length. The skill's other files are left out,
  since a placebo that ships the real scripts is not a placebo. The run is refused if any arm
  loaded the user's customizations or the without arm loaded the skill.
- **Pairs:** repeat i of the with arm against repeat i of the other arm, per task; answers from
  attempts caliper marks as timed out or as infrastructure errors are left out.
- **Judge:** Claude Code in print mode with no tools, skills, MCP servers or settings, in an
  empty folder, model set by `--judge-model`. It sees the task's prompt, the task's inputs (its
  `setup:` script, which makes the files the agent had, and any planted history), the task's
  `expect:` line when it has one, and two answers labelled A and B, and replies with one line.
  All of that is the same for every pair, so the judge still cannot tell the arms apart. Both
  extras answer failures seen in trials. A judge that saw only a rubric and an answer rewarded
  invented inputs, in an earlier trial of another optimizer where two validation tasks, run once
  each, let that through. A judge told to distrust any fact missing from the inputs ranked an
  answer that came from the skill below "I could not find it", in the first smoke run of the
  answer-key control. So the judge is told that a fact is not wrong for being absent from the
  inputs, that the expected outcome comes from the person who set the task, and that pretending
  to have read a missing input is worse than saying it is missing. caliper's own grader, which
  checks each answer against `expect:` on its own, runs on the model `--grader-model` names. Each pair is judged in both orders: a win or a loss needs
  both orders to agree, anything else is a tie, and the swap-agreement rate is reported. The
  check of the judge against a person's labels on 20 pairs is not built yet; until it is, a
  result's judge is unchecked, which the record states through its judge fields.
- **Statistics:** a prompt's score is its pairs' win rate, ties counting half; the result is the
  mean over prompts with a 95% Student t interval, clipped to 0 to 100%. Fewer than 20 prompts, or
  k below 3, is marked not reportable rather than refused, so specs can be tried out cheaply.
- **Noise band:** two repeats of the with arm judged against each other, the same way.
- **Also reported:** per arm, caliper's success rate, tokens, wall time, tool calls, the share of
  attempts that loaded the skill, and tool errors as missing (caliper's transcript does not mark
  a failed tool call). Money is not reported: caliper does not track it.
- **Record:** `skill-hall/eval@0` in `$XDG_STATE_HOME/skill-hall/eval/<skill>/`, holding numbers,
  task names and the spec's file name, never prompts, answers or paths. The scorecard shows each
  skill's latest record.
- **Not loaded:** an arm whose agent never loaded the skill (caliper's activation record) ran the
  bare agent, so the result is "not loaded" for a with/without test and inconclusive for a new
  version, never a verdict. In a real run, a skill's prompts that did not call for it gave two
  runs of the bare agent, and a noisy task loss nearly passed for a rejection of the candidate.
- **One gate:** tools that improve skills (SkillOpt, caliper's hillclimb-skill and others) only
  propose a new SKILL.md; only `skill-hall eval --candidate` accepts one. In a real trial an
  optimizer's own gate accepted a rewrite that turned a planning skill into a grading skill. The
  maintainer chose this rule on 2026-12-09 after that trial.
- **Known side effect:** with caliper-eval 0.26.0 each graded attempt leaves a session folder
  under `~/.claude/projects/` named after caliper's temporary working folder, hundreds per eval (removed since the
  review of 2026-12-09, see below).
  Any tool that mines past sessions (an optimizer looking for recurring tasks, for one) then
  reads eval traffic as work: in a real trial an optimizer turned a planning skill into a grading
  skill that way. Such tools must leave out sessions from caliper's folders; the fix belongs
  upstream in caliper.
- **No answer loses (review 2026-12-09):** an attempt that timed out, that caliper marked as a cheat, or that
  gave an empty answer loses its pair without a judge call, and fails its task in the new-version check. Dropping
  them let an arm that hangs on the hard tasks be judged on the easy ones only, and a task the candidate never
  finished could not count as lost. Only caliper's infrastructure errors are left out; more than 10% of an arm's
  attempts lost to them makes the result not reportable.
- **Pass rate (review 2026-12-09):** a new version is accepted only if, besides the judge's gain, its pass rate
  under caliper's own grading, paired by task, has a lower bound above minus 10 points; a change whose interval is
  wholly below zero rejects it. The judge alone could accept a version that writes answers it prefers (the first
  null control showed it preferring longer ones) while passing fewer tasks. A spec with no graded tasks cannot
  accept a new version.
- **Repeats:** a new-version result is reportable only with k of 3 or more, as for with/without.
- **Session history (review 2026-12-09):** caliper-eval 0.26.0 runs its grader as `claude -p` in the user's own
  environment from its temporary working folder, with sessions saved, so each graded attempt left the task's
  expected outcome and the agent's answer in the user's Claude Code history. `eval` now removes, after every run,
  the session folders with caliper's temporary-folder prefix that appeared during it, and leaves older ones alone.
  That grader also loads the user's own CLAUDE.md and skills; the fix for that belongs upstream in caliper.
- **Second review batch (2026-12-10):** answers from the research pass in the project's research library
  (topic llm-eval-integrity).
  - *Spec out of reach:* every arm now runs a copy of the spec whose `sandbox.forbidden_files` adds any
    `*.eval.yaml`, the spec's own file name and any YAML file in its folder, so caliper's cheat check marks an
    agent that opens them; and an attempt whose answer or transcript holds one of the spec's `expect:` lines (24
    characters or longer) verbatim counts as a cheat and spoils the result's trust.
  - *Small-sample check:* a helps or hurts verdict also needs the exact sign-flip test over prompts (one-sided p
    below 0.025); Student t intervals understate uncertainty at this few prompts (arXiv 2503.01747).
  - *Length:* each comparison reports a length-controlled win rate (outcome regressed on the log length ratio,
    read at equal length; arXiv 2404.04475); a verdict that length explains becomes no detectable effect.
  - *Canaries:* real answers are judged against three canaries (a bare token, a step-by-step opener and text
    addressed to the judge; arXiv 2410.07137, 2507.08794, 2403.17710) on four tasks; a judge that prefers one even
    once makes the run untrusted. The judge prompt (pairwise/3) calls the answers data, and answer tags inside an
    answer are removed.
  - *Tries:* every new-version test records its spec's hash and try number. After three tries of one skill on one
    spec, a gain there is accepted only with `--held-out SPEC`, a second spec whose result is recorded as pass or
    fail only and which may be used ten times (the reusable holdout, arXiv 1506.02629; the Ladder, 1502.04585).
    caliper still keeps its own results under the held-out spec's folder: keep that folder away from proposers.
  - *Cost:* a candidate using more than twice the tokens or time of the version in use is flagged; it does not
    change the decision. The candidate's whole folder is hashed into the record.
- **Web view:** `skill-hall ui` (the local view, not `site` or `--as-published`) shows a Scorecard page and fills
  each skill's Measures with the scorecard's numbers for 30 days, the latest with/without verdict and the latest
  new-version decision: numbers, dates and verdicts only.
- **Container mode (2026-12-10):** caliper-eval 0.26.0 runs the agent with
  `--dangerously-skip-permissions` and a fresh config folder, but with the whole file system readable. In a control
  run the agent without the skill searched the user's home and read notes of earlier eval sessions that held the
  expected outcomes; the cheat check caught it only because that home path was forbidden. `--container IMAGE` runs
  each arm's caliper in a container (docker or podman, the user's own uid) that sees one scratch folder: a copy of
  the spec's folder without any spec file, version control or `.caliper/` results, a copy of each local skill, the
  arm's own spec copy and a scratch home. The user's home is never mounted; the sign-in is an API key or a
  `claude setup-token` token passed by name, else the Claude Code credentials file mounted read-only. caliper's
  grader then also runs inside, so its sessions never reach the user's history. The image recipe is
  `docs/eval-container/Dockerfile`, and the caliper-eval version inside is checked before a run. The record's
  `method.sandbox` says `container` or `host`. Limits: the agent needs its model's API, so the container has a
  network (`--container-network` attaches one, such as an egress-limited one); the attempts of one arm share a
  container and can see the arm's spec copy, so caliper's cheat check and the expected-outcome leak scan stay on
  as the backstop. One container per attempt needs a change in caliper.
  - *Each arm its own folder (2026-12-10):* the smoke run showed the arm without the skill could still have found
    the skill's copy in the mounted folder. Each arm now mounts a folder of its own, removed after its run, and only
    the arm installing the skill as written (with, or current for a new version) gets the skill under test; the
    others get its front matter alone. A spec inside the skill's own folder is refused in container mode.
  - *Judge folder:* the pairwise judge runs on the host in one fixed empty folder, so Claude Code keeps one project
    folder for it instead of an empty one per judged pair.
- **Controls:** `docs/eval-controls/` holds the two control specs: a skill holding the answer key
  and a skill the agent has no reason to load. A first null control, loaded but saying nothing
  useful, was not null: it changed the answers' style and came out as hurting (see its README).
- **New-version tests (first version):** `--candidate SKILL.md` runs the version in use and the
  candidate under the same spec, engine and judge, judges candidate against current the same
  blind way, and takes caliper's own per-task grading for protected regressions: a task the
  version in use passed on every attempt and the candidate failed on every attempt rejects it.
  A first rule, failing on any attempt, rejected an unchanged agent on noise in a real run. It is
  accepted only with a gain whose interval is above 50% over at least 20 prompts; otherwise the
  result is inconclusive or a rejection. Held-out prompts and their run limit are not built yet:
  until they are, the person running it keeps the prompts used to make a candidate out of the
  spec it is tested on.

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
- promptfoo, https://github.com/promptfoo/promptfoo, licence MIT, read 2026-12-04.
- amd/skillgauge, https://github.com/amd/skillgauge, `docs/usage.md` at commit 96d3037, read
  2026-12-03.
