# ADR 0011: One skill product; a team's library is data the product manages

## Status

Proposed 2026-12-04. Accepted when the maintainer merges the change that adds it. Supersedes in part
ADR 0001: the clause "the skills repository's own rules decide what a tier means".

## Context

The maintainer asked on 2026-12-04 for one skill product that we use on our own skills every day,
and decided four things: skill-hall stays publishable, a library is separate from the product
repository, the evaluator decision (ADR 0006) is scored again, and the
design comes before any code.

Until now the work had grown into three overlapping systems:

- the repository where our skills are written today, which also links them into each agent
  tool's skills folder and runs our own skill evaluator (paired runs of a candidate against the
  current version, with held-out rows);
- this tool, which catalogs every copy of every skill and plans install, usage, with/without
  runs and a scorecard;
- a content repository that holds the tier rules, the promotion and retirement process and three
  checks (folder layout, the specification's reference validator, and the rule that one change
  may not edit a skill and its evals together), but no skills yet.

ADR 0001 kept the tool apart from the skills so that the tool can be published without a team's
skills, and so that another team can adopt it. That reasoning is about where skills are stored.
It also left the meaning of a tier to each skills repository, which made the tier rules and the
checks a second design with its own scripts and CI, outside the product.

Another project by the same maintainer shows the shape we want: one repository holds the product and the
example organizations it ships, while a real organization's data lives in a home folder the
product creates and manages, outside the repository.

## Criteria

1. **No private content in the product.** The product repository can be published without
   carrying a team's skills, names or addresses.
2. **One set of rules.** Every library is checked by the same tier, promotion and evals rules,
   from one implementation.
3. **One place a skill is edited.** Nothing creates a second live copy of a skill.
4. **Adoption without our skills.** Another team can start a library and use every feature
   without taking ours.
5. **We use it daily.** Our own skills are written, checked, installed, measured and promoted
   through the product, so its gaps show up in our own work first.
6. **Upkeep.** Few designs, code bases and moving parts for one maintainer.

## Options

- **A. Two products (today).** The tool reads sources; each content repository writes its own
  rules and checks.
- **B. One product; each library is a separate repository the product creates and checks.** The
  product holds the code, the rules (as product policy), example skills and the commands
  `init` and `check`; a library holds only skills, reviewers and a CI file that runs the
  product's `check`.
- **C. One repository holding the product and our skills.**
- **D. One product that only reads; the rules stay in each library.**

| Criterion | A. Two products | B. One product, managed libraries | C. One repository | D. Rules in each library |
|---|---|---|---|---|
| 1. No private content | Meets: the tool repository holds code only | Meets: our skills sit in our library, never in the product | Fails: publishing means stripping our skills from the history, and a miss leaks them | Meets |
| 2. One set of rules | Fails: each content repository defines tiers and writes its own checks | Meets: the rules are product policy and `check` is one implementation | Meets for us; another team copies our rules by hand | Fails: by definition |
| 3. One place a skill is edited | Meets | Meets: the library is the only edited copy; installs are generated from it | Meets | Meets |
| 4. Adoption without our skills | Partly: a team gets the tool but must design tiers and write checks again | Meets: `init` gives a team a library and the examples show every tier | Fails: our skills come with the product | Partly: as A |
| 5. We use it daily | Partly: the catalog reads our skills, but writing, checking and installing them happen elsewhere | Meets: every step from writing to promoting a skill goes through the product | Meets | Partly: as A |
| 6. Upkeep | Fails: two designs, two sets of check scripts and CI, and a third system serving the live skills | Partly: two repositories, but one design and one code base; the library holds data | Meets until publishing, then the history rewrite | Partly: one code base, but rules drift across libraries |

## Decision

Option B.

- **The product repository** holds the code, the rules, an example library with one skill per
  tier (`examples/library/`), the docs and the decision records. It never holds a team's skills,
  source list, host names or person names (ADR 0001 criterion 1 stands).
- **A library** is a separate git repository: `skills/<tier>/<name>/SKILL.md` with `evals/`
  beside it, a `CODEOWNERS` file naming reviewers per area, and a CI workflow that runs
  `skill-hall check` from a pinned product revision. `skill-hall init` writes a new one;
  `skill-hall check` is the library's only check.
- **The rules are product policy**, the same for every library: the tiers, the promotion rule
  for each step, demotion, retirement and the frozen-evals rule (ADR 0012). A library chooses
  its reviewers, not its tiers.
- **A library repository** is separate from the product repository. Library skills move into it
  from where they are written today, and from then on are installed into each agent tool by
  the product, not linked by hand.
- **ADR 0001's source model stands.** The catalog still reads any folder, git revision or
  installer lockfile, so copies outside a library stay visible. A library is the source the
  product also writes to and checks.
- **Dogfood, in stages**, each with a check run on the maintainer's machine: both repositories published
  with green CI; the library checked only by `skill-hall check`; our skills moved into the
  library with their history; agent tools' skills folders filled by the product from a recorded
  library revision; `skill-hall catalog --check` exits 0 on the maintainer's machine; a week of our own usage
  events and a with/without result for our three most-used skills.

## What would change this

- A second team's library needs tiers the fixed list cannot express: make the tier list a
  library setting, checked by the same `check`.
- The product is withdrawn from publication for good: criteria 1 and 4 stop counting and
  option C becomes the cheaper one.
- An adopted installer or platform starts to ship tier rules and library checks of the same
  kind: adopt them and retire `init` and `check` here.

## Sources

- ADR 0001 (this repository): the tool and content split, its criteria and the source model.
- The Agent Skills specification and its reference validator, skills-ref (agentskills.io).
