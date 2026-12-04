# ADR 0002: Skills use the Agent Skills format; our own fields go under `metadata`

## Status

Proposed 2026-12-01. Accepted when the maintainer merges the change that adds it.

## Context

Every part of the tool reads skills: the catalog, lint, the usage log (which records a skill's
name and content hash), the scorecard and the eval runner. They need one format.

The Agent Skills specification (`docs/specification.mdx` of agentskills/agentskills, read at
commit 217be54) defines a folder with a `SKILL.md` whose YAML frontmatter has `name` (at most 64
characters, lowercase letters, digits and hyphens), `description` (at most 1,024 characters),
optional `license`, `compatibility` (at most 500 characters), `allowed-tools` (experimental) and
`metadata`, "a map from string keys to string values" for anything else. Its reference validator,
skills-ref 0.1.1 (Apache-2.0), refuses any other top-level field and checks that the name equals
the folder.

The skills we have today carry a dozen fields of an older in-house standard at the top level
(version, platform, category, tags, author, dates, status, environment). Every one of them fails
the reference validator as written; moved under `metadata`, the same values pass.

## Criteria

1. **Neutral across agent tools.** A skill written once is read by every agent tool in scope (see PRODUCT.md).
2. **Ecosystem maturity.** A published specification with an independent validator.
3. **Safety.** Malformed or oversized skills are caught by a check that exists, not one we must
   write.
4. **Upkeep.** No format of our own to evolve and document.
5. **Distribution to users.** Teams can bring their skills as they are.
6. **Room for our fields.** Owner, version, status, origin and the like have a defined place.

## Options

- **A. The Agent Skills format as published, our fields under `metadata`.**
- **B. Our own format** (the in-house fields at the top level), converted per agent tool at
  install time.
- **C. One agent tool's extended format** (its extra frontmatter fields at the top level), with
  other tools reading what they understand.

| Criterion | A. Agent Skills, fields under metadata | B. Our own format, converted | C. One tool's extended format |
|---|---|---|---|
| 1. Neutral | Meets: the format the installers and agent tools in our survey read | Partly: neutral only through our converter | Fails: centred on one vendor's fields |
| 2. Maturity | Meets: a published spec and its reference validator | Fails: ours alone | Partly: documented by one vendor |
| 3. Safety | Meets: skills-ref checks names, sizes and fields | Fails: we would write every check | Partly: the vendor's own loader checks its fields |
| 4. Upkeep | Meets: the spec evolves upstream | Fails: a format and a converter to maintain | Partly: tracks one vendor's changes |
| 5. Distribution | Meets: other teams' skills already use it | Fails: other teams must convert to ours | Partly: works for that tool's users |
| 6. Room for our fields | Meets: `metadata` is meant for this, as strings | Meets | Partly: only where the vendor allows extra fields |

## Decision

Option A.

- The catalog, lint and scorecard read skills as the specification defines them, and lint runs
  the reference validator (skills-ref, pinned) as its first rule set rather than a copy of its
  checks.
- Fields of our own go under `metadata` as strings. A list is one string with items separated
  by ", ".
- A field that one agent tool reads at the top level is allowed when that tool's documentation
  requires it there; lint names the tool in its finding so the exception stays visible.

## What would change this

- The specification adds top-level fields we need (for example a version): use them and drop the
  `metadata` copies.
- The specification stalls or forks while the agent tools move to another format: follow the
  format the tools read.
- `metadata` values may become structured (not only strings): store lists as lists.

## Sources

- Agent Skills specification, `docs/specification.mdx` at commit 217be54:
  https://github.com/agentskills/agentskills/blob/217be548739f21d6008915c29aefe320ea1a90af/docs/specification.mdx
- skills-ref 0.1.1 on PyPI (`validator.py`: allowed fields, name and length rules), read
  2026-12-01.
