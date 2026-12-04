# ADR 0012: Skill tiers, promotion and retirement are product policy, the same for every library

## Status

Proposed 2026-12-04. Accepted when the maintainer merges the change that adds it. Under ADR 0011
the product owns the tier rules for every library.

## Context

ADR 0011 makes skill-hall one product and a team's library data that the product creates
(`init`) and checks (`check`). It says the rules are product policy, the same for every
library, and leaves the rules themselves to this record.

The starting policy uses five tier folders, one promotion rule for each step up, demotion,
retirement on with/without evidence, and a frozen-evaluator rule. It reasons from these facts:

- Skills do not all deserve the same reach. A skill that loads for every agent costs context in
  every session and can steer every task; a skill one workflow uses costs little. Review effort
  should follow reach.
- A long skill list may hurt selection: the public survey at arXiv 2607.10113 describes evidence
  that library size and distractor load matter, but the product should verify the threshold in
  its own evaluations.
- Uber's internal marketplace runs three tiers with different review rules: domain (each area
  names its reviewers; one peer approval plus CI), core (every change reviewed by the platform
  team) and always-on (about 100 skills on for everyone). The public Uber post says graduation
  uses an eval system plus quality and usefulness checks, but does not publish the full checks.
- openai/skills keeps skills in `skills/.system` and `skills/.curated` (GitHub API, read
  2026-12-01).
- Use is not utility: high skill-use rates do not imply gains; the public survey of skill
  libraries cites SkillFlow-Bench as evidence on this point. A library also needs a way to
  remove skills once distractor load matters. Uber's public post says a better model can make a
  skill unnecessary.

What this record adds is the question ADR 0001 there did not face: who owns the rules once
several libraries use one product. Constraints: one maintainer reviews everything today, so no
rule may need a platform team; third-party skills enter only under Apache-2.0 (ADR 0007).

## Criteria

Fixed before the options below were scored. Criteria 1 to 7 judge the tier design's reach,
review, checkability, installation, reversibility, one-maintainer operation and tool neutrality;
criterion 8 is added because the question here is who owns the rules.

1. **Reach follows evidence.** A skill reaches more sessions only with evidence that it helps.
2. **Review follows reach.** More reach means stricter review; a small area is not held up by
   central review.
3. **Checkable by machine.** Which tier a skill is in, and who must review it, can be read by
   CI and CODEOWNERS, not only by people.
4. **Installs with common tools.** The layout installs with the tools that read skills, without
   a custom step per tool.
5. **Moves are visible and reversible.** Moving a skill between tiers is one reviewable change
   that keeps its history.
6. **Runs with one maintainer.** No rule needs a team that does not exist.
7. **Neutral across agent tools.** Nothing ties the rule to one vendor's agent tool.
8. **One set of rules.** Every library is checked by the same tier, promotion and evals rules,
   from one implementation.

## Options

All three keep tier folders rather than flat folders with a tier field, no tiers or one
repository per tier.

- **A. Fixed product policy.** The tier list, the promotion, demotion and retirement rules and
  the frozen-evaluator rule live in the product; `skill-hall check` enforces them; a library
  chooses only its reviewers, in CODEOWNERS.
- **B. Product defaults that a library may override.** The same defaults, plus a settings file
  in each library that may rename or add tiers and change a step's evidence, read by `check`.
- **C. Rules in each library.** Each library keeps its own tier record and its own checks.

| Criterion | A. Fixed product policy | B. Defaults a library may override | C. Rules in each library |
|---|---|---|---|
| 1. Reach follows evidence | Meets: every step's evidence is the same in every library and `check` refuses a move without it | Partly: a library can lower the evidence a step needs | Partly: as strong as each library's own record |
| 2. Review follows reach | Meets: CODEOWNERS lines key on tier paths the product defines | Meets: CODEOWNERS still keys on paths, but on tier names that can differ per library | Meets inside one library |
| 3. Checkable by machine | Meets: one `check` reads the path | Partly: `check` must read and validate each library's settings, and every override is another state to test | Partly: each library maintains its own tier checks |
| 4. Installs with common tools | Meets: one category level (`skills/<tier>/<name>/SKILL.md`) | Meets: still one category level | Meets |
| 5. Moves visible and reversible | Meets: a promotion is a `git mv` | Meets | Meets |
| 6. One maintainer | Meets: one implementation, one set of tests | Partly: one implementation, but the override paths grow with every library | Fails: one copy of the checks per library to keep in step |
| 7. Neutral across agent tools | Meets: plain folders | Meets | Meets |
| 8. One set of rules | Meets | Fails for any library that overrides | Fails: by definition |

## Decision

Option A: fixed product policy. The rules below define the tier policy directly.

### The tiers

| Tier | What it holds | Review of a change |
|---|---|---|
| `always-on` | Skills every agent session gets from the default install profiles. Each costs context in every session, so the tier stays small. | The maintainer. |
| `core` | Widely used, maintained skills. | The maintainer reviews every change. |
| `domain` | One area's skills (a project, a subject, a team). | One review by the area's reviewer plus CI; the maintainer until an area names a reviewer in CODEOWNERS. |
| `experimental` | New or unproven skills. | One review plus CI. |
| `vendor` | Third-party skills, licence Apache-2.0 only. Instructions and files are kept as received; only the frontmatter is adjusted, to pass the reference validator and to record the origin under `metadata` (`origin`, `origin-revision`). Any other edit makes the copy the library's own, promoted as below. | The maintainer. |

"The maintainer" is the person or team named in the library's CODEOWNERS. The install profiles of skill-hall
decide which skills reach which agent tool. The tier sets the default: always-on in every
profile, core and domain by choice, experimental and vendor only when a profile names the skill.

### Promotion: one rule for each step up

The frozen-evaluator rule applies to every step: eval rows a step needs land in an earlier change
than the promotion itself, which then moves the folder and edits only `SKILL.md`.

| Step | What it needs |
|---|---|
| New skill to `experimental` | CI passes (`skill-hall check`: layout, reference validator, frozen-evaluator rule) and one review. |
| `experimental` to `domain` | A reviewer for the area (a CODEOWNERS line, or the maintainer), `metadata.author` and `metadata.status: stable` set, at least one eval row in `evals/` (added in an earlier change), one review plus CI. |
| `domain` to `core` | An eval or gate result on the current model, attached to the promotion change. The eval rows must exist before that change: the frozen-evaluator rule refuses a change that edits a skill and its evals together. A pass rate below 100% is expected: Uber's public post says evals passing 70 to 90% of runs can be more useful than ones passing 100%. |
| `core` to `always-on` | A with/without result that shows benefit, by the method of ADR 0006 (the lower bound of the 95% interval on the with-skill win rate above 50%), on at least two agent tools, plus the maintainer's decision. The tier's total size stays within a limit the maintainer sets; the list-size threshold remains an open measurement question. |
| `vendor` to one of the library's own tiers | The licence check, a security scan of the received files (skill-hall adopts NVIDIA SkillSpector for this), the origin kept under `metadata`, then the rule of the target tier. |

A demotion uses the evidence of the step it reverses (for example, a with/without re-run on a new
model that no longer shows benefit moves a skill from always-on to core) and needs the maintainer's
decision.

### Retirement

A skill retires only when both of these hold:

1. **Ablation evidence.** A with/without run on the current model rules out a benefit from the
   skill, or shows that a replacement skill does at least as well in its place. Uber's public
   post says a better model can make a skill unnecessary; a with/without run on that model is
   the test for it.
2. **A human decision.** The maintainer decides, in the change that removes the skill.

Usage never decides a retirement on its own. High use does not show that a skill helps, and a
rarely used skill may be the one that matters when it is needed. The public skill-library survey
describes use as insufficient evidence. Usage counts decide where to spend review and eval
effort.

Until skill-hall's with/without method (ADR 0006) runs, no skill retires.

The retirement change deletes the skill's folder (git history keeps it) and adds a line to the
library's `docs/RETIRED.md`: name, last tier, date, the evidence and the decision. The first
retirement creates that file.

### The frozen-evaluator rule

A product rule, checked by `skill-hall check` in every library. One change may not edit a
skill's `SKILL.md` and a file under its `evals/` together when the skill exists both before and
after the change: the evals that judge a change must not move with it. Re-anchor the evals in a
change of their own. A skill's tier is not part of its identity, so an exact move between tiers
is no change, and a promotion that moves the folder and edits only `SKILL.md` passes. Two cases
pass with a note: a new skill may arrive with its evals in a change that removes no skill (no
earlier evaluator exists to move), and a skill may be removed with its evals (retirement, above).
A new skill in a change that also removes a skill fails, because a rename that rewrites both
files looks like that; retiring one skill and adding another take two changes.

### What a library configures, and what it cannot

- **It configures its reviewers:** CODEOWNERS lines per tier path or per area. A reviewer line
  for an area comes with a second reviewer and must still list the maintainer.
- **It cannot change the tier list or the rules.** `skills/` holds only the five tier folders
  and README files; `check` refuses any other folder there, and refuses one name in two tiers,
  because installers put every skill into one flat folder. Nothing in a library is read as a
  setting for the tiers, the promotion steps, retirement or the frozen-evaluator rule.

## Consequences

- Promotion and demotion are folder moves inside one library.
- `metadata.status` follows the tier: `draft` only in
  `experimental`; `stable` needed in `domain`, `core` and
  `always-on`; `deprecated` marks a skill on its way out, and its description names the
  replacement. There it is written down, not checked; here `check` can check it.
- A vendor refresh to a new upstream version that also changes the skill's `evals/` takes two
  changes, like any edit of both.
- This record supersedes earlier tier-policy documents once both it and ADR 0011 are accepted;
  library-specific tier checks are replaced by `skill-hall check`.

## What would change this

- A second team's library needs tiers the fixed list cannot express: move to option B, with the
  tier list as a library setting checked by the same `check` (ADR 0011 names the same trigger).
- The installer picked in ADR 0004 cannot install from one category level and cannot be set to:
  flat folders with a tier field, with a review check that reads `metadata.tier` in place of
  per-tier CODEOWNERS lines.
- A second maintainer or an area team arrives: per-area CODEOWNERS lines; the tiers stay.
- If product measurement shows routing getting worse at the current always-on size, a hard size
  limit joins the always-on rule.
- With/without runs turn out too noisy to separate the arms at a practical number of prompts:
  promotion to always-on falls back to a gate result plus the maintainer's decision, and the
  retirement rule is revisited.
- The maintainer decides that a new skill may not arrive with its evals, the stricter rule of
  another library: `check` refuses that case too, and a new skill lands
  first and gets its evals in a second change.
- The licence rule for third-party skills changes: the vendor tier's entry rule changes with it.

## Sources

- ADR 0011 (this repository): one product; a team's library is data the product manages.
- Uber, "How Uber Evals 1 Million Agent Skill Invocations a Month", 2026-11-23,
  https://www.uber.com/us/en/blog/optimizing-ubers-agent-skills/ (self-reported).
- A survey of skill libraries (arXiv 2607.10113), including library-selection and removal evidence.
- Vercel's skills CLI, `docs/creating-skills.md`, section "Skill Discovery", at commit
  b5c7efb (2026-11-10):
  https://github.com/vercel-labs/skills/blob/b5c7efb6d1d1b5a1c3dd264d2df1c2fab4824a29/docs/creating-skills.md
  ("covering flat layouts (`skills/<name>/SKILL.md`) and catalog layouts with one or two
  category levels").
- openai/skills repository tree, GitHub API, 2026-12-01.
- Agent Skills specification, `docs/specification.mdx` at commit 217be54:
  https://github.com/agentskills/agentskills/blob/217be548739f21d6008915c29aefe320ea1a90af/docs/specification.mdx
