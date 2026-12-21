# Skill libraries: `init` and `check`

A skill library is a git repository of skills that `skill-hall` writes to and checks. The rules
are the same for every library: a library chooses its reviewers, not its tiers.

```
skills/<tier>/<name>/SKILL.md      the skill: front matter and instructions
skills/<tier>/<name>/evals/        its eval specs
skills/<tier>/<name>/scripts/ ...  optional files the skill uses
CODEOWNERS                         reviewers; the `*` line names the maintainer
```

## The tiers

| Tier | What it holds | `metadata.status` |
|---|---|---|
| `always-on` | Skills every agent session gets. Each one costs context in every session, so it stays small. | `stable` or `deprecated` |
| `core` | Widely used, maintained skills. | `stable` or `deprecated` |
| `domain` | One area's skills: a project, a subject or a team. | `stable` or `deprecated` |
| `experimental` | New or unproven skills. Every new skill starts here. | `draft`, `stable` or `deprecated` |
| `vendor` | Third-party skills kept as received: Apache-2.0 only, origin recorded. | any |

A promotion moves the folder up a tier and edits only `SKILL.md`. A step to `always-on` needs a
`skill-hall eval` result that shows the skill helps.

## `skill-hall init`

```
skill-hall init team-skills --maintainer @your-handle
```

writes `skills/` with a README in each tier folder, `CODEOWNERS`, a `README.md`, a `.gitignore`
and `.github/workflows/skill-hall-check.yml`. The workflow installs skill-hall at the revision in
`SKILL_HALL_REVISION` (`--product-revision`, by default this version's tag; a commit id pins it
exactly) and the reference validator, then runs `skill-hall check` against the pull request's base.
`init` never overwrites a file and runs `git init` only when the folder is not already in a
repository.

## `skill-hall check`

```
pip install skills-ref==0.1.1
skill-hall check            # in the library; --base REV for another base than origin/main or main
```

One line per finding, `FAIL <CODE> <path>: <message>`, or `NOTE` for something allowed that a
reviewer should see. Exit 0 clean, 1 on any `FAIL`, 2 when the check cannot run: no reference
validator, another version of it, a base that does not resolve, a folder outside git. A check that
cannot run never passes.

| Code | Refuses |
|---|---|
| `LAYOUT-TIER`, `-DEPTH`, `-CASE`, `-NO-SKILL`, `-STRAY`, `-DUPLICATE`, `-SYMLINK`, `-ROOT` | a skill outside `<tier>/<name>/SKILL.md`, a skill inside a skill, `skill.md` or `Evals`, a folder with no skill, any other file, one name in two tiers (installers put every skill in one flat folder), a symlink |
| `REFERENCE` | front matter the Agent Skills reference validator, [skills-ref](https://pypi.org/project/skills-ref/) 0.1.1, refuses: other fields at the top level, a name other than the folder's, a description over 1,024 characters (`skill-hall check` on a library keeps other top-level fields a refusal; `skill-hall lint`, and so what a hub shares, only warns about them) |
| `POLICY-STATUS` | a missing or unknown `metadata.status`, or `draft` outside `experimental` |
| `POLICY-AUTHOR` | a `domain`, `core` or `always-on` skill with no `metadata.author` |
| `POLICY-VENDOR` | a vendor skill not licensed Apache-2.0, or without `metadata.origin` and `metadata.origin-revision` |
| `OWNERS` | no CODEOWNERS, no `*` line, or a line that leaves out the maintainer (GitHub applies the last matching line, so that line would take the maintainer's review away) |
| `FROZEN-EVALUATOR` | one change that edits a skill's `SKILL.md` and a file under its `evals/` |

### The frozen-evaluator rule

The evals that judge a change must not move with it. A change is what a pull request would merge:
every commit from the merge base of the base and `HEAD`. Uncommitted edits are not read, so commit
first. A skill's tier is not part of its identity, so a move between tiers is no change. Two cases
pass with a note: a new skill arriving with its evals in a change that removes no skill, and a
skill removed with its evals. A new skill in a change that also removes one fails, because a rename
that rewrites both files looks like that: retire and add in separate changes.

Limits: one change at a time is read. A replacement split over two changes passes; review catches
it.

### New versions of a skill

Tools that improve skills only propose a new `SKILL.md`. `skill-hall eval --candidate` is the only
thing that accepts one; `check` then sees an ordinary change to `SKILL.md`, with the evals untouched.
