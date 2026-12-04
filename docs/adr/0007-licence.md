# ADR 0007: License the tool under Apache-2.0

## Status

Proposed 2026-12-01. Accepted when the maintainer merges the change that adds it.

## Context

The tool repo starts private and is built so it can be published later (PRODUCT.md). Its licence
has to be fixed before outside code or outside contributions arrive, because changing it later
needs every contributor's agreement.

The tools this repo adopts or adapts, and their licences as GitHub reports them (`gh api
repos/<owner>/<repo>`, read 2026-12-01):

| Tool | Role here | Licence |
|---|---|---|
| agentskills/agentskills (skills-ref) | lint base | Apache-2.0 |
| NVIDIA SkillSpector | security scan | Apache-2.0 |
| microsoft/apm | installer | Apache-2.0 |
| agnix | lint rules | MIT OR Apache-2.0 (GitHub reports Apache-2.0; its `Cargo.toml` names both) |
| caliper | with/without runner | MIT |
| vercel-labs/skills | supported source | MIT |

The content repo's rule, set on 2026-09-25, takes third-party skills only under Apache-2.0.

What the two common permissive licences require, from their texts:

- Apache-2.0 section 3 grants each user a patent licence from every contributor for the patents
  their contribution reads on, and ends that licence for anyone who sues over those patents.
  Section 4 asks a redistributor to keep the NOTICE file and the licence, and to mark files they
  changed. Section 5 makes a contribution fall under the licence unless the contributor says
  otherwise. (https://www.apache.org/licenses/LICENSE-2.0)
- MIT grants use, copy, change and sale on the condition that the copyright and permission notice
  stay with the code. It says nothing about patents. (https://opensource.org/license/mit)

## Criteria

1. **Combines with what we adopt.** Code from the tools above can be vendored or adapted without
   relicensing it.
2. **Patent terms.** Users and contributors get an explicit patent grant.
3. **Accepted by companies.** Legal teams commonly approve it for use and contribution.
4. **Fits the content repo's rule.** It matches the Apache-2.0-only rule for vendored skills.
5. **Upkeep.** What the licence asks of us on every release and every change.
6. **Contributions without a separate agreement.** Inbound terms follow from the licence itself.

## Options

- **A. Apache-2.0.**
- **B. MIT.**
- **C. MPL-2.0**, a file-level copyleft: changed files stay open, the rest is free to combine.
- **D. Dual MIT or Apache-2.0**, the user's choice, as many Rust projects do.

| Criterion | A. Apache-2.0 | B. MIT | C. MPL-2.0 | D. Dual MIT / Apache-2.0 |
|---|---|---|---|---|
| 1. Combines | Meets: Apache-2.0 code stays under its own terms; MIT code keeps its notice inside an Apache-2.0 project | Partly: MIT code combines; Apache-2.0 code we vendor keeps its own terms and NOTICE, so the repo carries two licences anyway | Partly: combines with both, but adds copyleft duties to our own files that the adopted tools do not have | Partly: vendored Apache-2.0 code cannot be offered under MIT, so those files are not truly dual |
| 2. Patent terms | Meets: section 3 | Fails: no patent clause | Meets: its grants cover the contributor's patent claims | Partly: a user who picks MIT gets no patent grant |
| 3. Accepted by companies | Meets | Meets | Partly: copyleft review in some legal teams | Meets |
| 4. Content repo's rule | Meets: the same licence as the vendor tier | Partly: a different licence from the content's rule | Partly: a different licence | Partly: two licences to explain |
| 5. Upkeep | Partly: a NOTICE file, and changed files marked when we redistribute others' code | Meets: one notice | Partly: per-file notices and source offers for changed files | Fails: both sets of duties, and every contribution must be accepted under both |
| 6. Contributions | Meets: section 5 | Partly: inbound terms are implied, not stated | Meets: its definitions bring each contribution under the licence | Partly: contributors must agree to both licences, usually in the contribution guide |

## Decision

Option A, Apache-2.0. It is the licence of most of what the tool adopts, it gives users and
contributors an explicit patent grant, and it matches the rule the content repo already applies to
vendored skills. MIT code adapted from caliper or Vercel's CLI keeps its copyright notice in the
files that carry it, listed in NOTICE.

The LICENSE and NOTICE files land with the repo's bootstrap change, which owns the repo's
top-level files; this change records the decision only.

## What would change this

- A part we must vendor is under a licence that cannot combine with Apache-2.0 (GPL-2.0-only,
  for example): keep it out, or run it as a separate program.
- A foundation or host that takes the project requires another licence.

## Sources

- Apache License 2.0, https://www.apache.org/licenses/LICENSE-2.0
- MIT License, https://opensource.org/license/mit
- Mozilla Public License 2.0, https://www.mozilla.org/en-US/MPL/2.0/
- Repository licences: `gh api repos/<owner>/<repo> --jq .license.spdx_id`, read 2026-12-01 for
  each tool in the table above.
