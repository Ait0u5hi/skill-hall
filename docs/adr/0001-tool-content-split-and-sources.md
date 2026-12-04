# ADR 0001: Keep the tool apart from the skills; read skills from sources, pick them by profile

## Status

Proposed 2026-12-01. Accepted when the maintainer merges the change that adds it.

## Context

The project decided on 2026-12-01 to keep a team's skills in one repository of their own and to
treat the tooling as a separate product that could be open-sourced. This record fixes how the
tool and the skills relate.

How others split it (GitHub API, read 2026-12-01):

- Anthropic keeps skill content in anthropics/skills (a spec, a template and public skills); the
  tool that runs them is Claude Code itself.
- OpenAI keeps content in openai/skills, in `skills/.system` and `skills/.curated`; its installer
  is a skill inside Codex.
- Vercel's tool repository, vercel-labs/skills, ships one skill (`find-skills`); its content lives
  in a separate repository, vercel-labs/agent-skills.
- The Agent Skills project pairs the specification with a validator, skills-ref.
- Uber describes one internal skills repository and an internal tool; it publishes neither.

Skills often sit in many places at once (the setup this project started from had eight), and the
tool must read them where they are until they move (a source can be any folder), then read the one skills repository the same way it would
read any other team's.

## Criteria

1. **No private content in the tool.** The tool's repository can go public without carrying a
   team's skills, names or addresses.
2. **Neutral across teams and agent tools.** The tool reads our skills exactly as it would read
   another team's, and serves every agent tool through the same model.
3. **One place a skill is edited.** The design does not create a second live copy of a skill.
4. **Reuse of the installers.** What an installer already records (its lockfile) is read, not
   recomputed.
5. **Upkeep.** Few moving parts for one maintainer.
6. **Distribution to users.** Another team can adopt the tool without adopting our skills.

## Options

- **A. Separate repositories; the tool reads sources and installs by profile.** A source is a
  skills git repository at a revision, a local folder, or an installer's lockfile. A profile
  names, per agent tool, which tiers or skills it gets. Our list of sources lives in user
  configuration, never in the tool's repository.
- **B. One repository for the tool and our skills, split later.**
- **C. The tool as a plugin of one agent tool** (for example a Claude Code plugin with the skills
  inside).
- **D. No tool: content only**, installed with an off-the-shelf installer and nothing more.

| Criterion | A. Separate, sources and profiles | B. One repository, split later | C. Plugin of one agent tool | D. Content only |
|---|---|---|---|---|
| 1. No private content | Meets: the tool's repository holds code only | Fails: the export step must strip our skills and names, and a miss leaks them | Partly: the plugin ships with whatever skills it bundles | Meets |
| 2. Neutral | Meets: every source and every agent tool goes through one model | Partly: our layout becomes the tool's assumption | Fails: tied to one vendor's plugin system | Partly: neutral content, but nothing measures it |
| 3. One place a skill is edited | Meets: sources are read, never copied into the tool | Meets until the split, which creates a fork | Fails: the plugin holds a second copy | Meets |
| 4. Reuse of the installers | Meets: an installer lockfile is one kind of source | Partly | Fails: replaces the installer | Meets |
| 5. Upkeep | Partly: two repositories | Meets until the split, then the split itself | Meets | Meets |
| 6. Distribution | Meets: install the tool, point it at your sources | Fails: our skills come with it | Partly: one agent tool's users only | Fails: there is no tool to distribute |

## Decision

Option A.

- The tool's repository holds code, tests, docs and at most its own `find-skills` skill. No team's
  skills, source list, host names or person names; CI scans for private words before the
  repository goes public.
- **Sources** (user configuration, for example `~/.config/skill-hall/config.yaml`): each entry is a
  git repository with a pinned revision, a local folder, or an installer lockfile
  (`skills-lock.json`, `apm.lock.yaml`). The catalog reads every source and records where each
  skill came from.
- **Profiles**: per agent tool, which tiers or named skills it receives. The tier a skill sits in
  sets its default (the skills repository's own rules decide what a tier means).
- Installing is delegated to the installer ADR 0004 picks; the tool writes that installer's
  manifest from the profile and reads back its lockfile.

## What would change this

- An adopted installer gains catalog, usage and scorecard features: contribute there and retire
  the matching parts here.
- No second team ever adopts the tool: the split still holds (criteria 1 and 3), but criterion 6
  stops counting.
- A source kind appears that neither a folder nor a git revision nor a lockfile describes (for
  example a registry API): add it as a fourth source kind.

## Sources

- anthropics/skills, openai/skills, vercel-labs/skills, vercel-labs/agent-skills,
  agentskills/agentskills: repository trees and descriptions, GitHub API, 2026-12-01.
- Uber, "How Uber Evals 1 Million Agent Skill Invocations a Month", 2026-11-23,
  https://www.uber.com/us/en/blog/optimizing-ubers-agent-skills/
