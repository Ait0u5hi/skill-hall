# ADR 0004: Adopt Microsoft APM as the installer; generate its manifest from the catalog

## Status

Proposed 2026-12-01. Accepted when the maintainer merges the change that adds it.

## Context

The project decided on 2026-12-01 not to build an installer (PRODUCT.md, Scope). Two open
installers cover most agent tools: Microsoft APM (Apache-2.0, Python, v0.39.3) and Vercel's skills
CLI (MIT, TypeScript, v1.9.1). The tool must put skills from a pinned, recorded revision into
the user-scope skill folder of every agent tool in scope (docs/PRODUCT.md: Claude Code, Codex, Pi, OpenCode, Zed,
Antigravity, kandev), from a private git repository laid out in tier folders
(`skills/<tier>/<name>/SKILL.md`).

Both were tried on 2026-12-01 on arm64 Linux, each in a scratch HOME with the cache variables
pointed into the scratch folder, against a local test repository holding two dummy skills,
`skills/core/demo-one` and `skills/domain/demo-two`. Six of the criteria below (1 to 5 and 7)
were written into the trial's brief as things to measure before either installer ran; criteria 6,
8 and 9 were added when this record was written, after the results were known, and are marked so.

### What each one did

**Vercel's skills CLI 1.9.1**, run as `npx -y skills@1.9.1 add $S -g -a <agent> -s '*' -y`, where
`$S` is the test repository's local path. Every command exited 0. It printed, for Claude Code:

```
✓ demo-one (copied) → ~/.claude/skills/demo-one ; ✓ demo-two (copied) → ~/.claude/skills/demo-two
```

| Agent tool (`-a`) | Folder written under the scratch HOME |
|---|---|
| `claude-code` | `~/.claude/skills/demo-one`, `~/.claude/skills/demo-two` |
| `codex`, `pi`, `zed` | `~/.agents/skills/demo-one`, `~/.agents/skills/demo-two` |
| `opencode` | `~/.agents/skills/` (its own docs list `~/.config/opencode/skills/`; that folder was not created) |
| `antigravity` | `~/.gemini/config/skills/demo-one`, `~/.gemini/config/skills/demo-two` |
| `kandev` | none: `[SKILLS_INVALID_AGENTS] Invalid agents: kandev` |

- Found both skills one tier level deep without being told: `add $S --list` printed
  `Found 2 skills ... demo-one ... demo-two`.
- Lockfiles: a user-scope install records `~/.agents/.skill-lock.json` (under
  `$XDG_STATE_HOME/skills/` when that is set) with a content hash per skill. For the trial's
  local-path source it recorded no commit; a re-run from a GitHub source later on 2026-12-01
  recorded the commit too. A project install records `skills-lock.json` with the commit and a hash.
- Locked reinstall: `experimental_install --frozen-lockfile` works at project scope only (at
  user scope: `Cannot install with --frozen-lockfile because skills-lock.json is absent or has
  no skills`). From a `file://` or a `git://` source it failed even with the source unchanged,
  because it cloned `<url>#<commit>`; so whether it refuses a changed source was not shown.
- Telemetry: "This CLI collects anonymous usage data ... Set `DISABLE_TELEMETRY=1` or
  `DO_NOT_TRACK=1` to disable both entirely" (its `docs/troubleshooting.md`). Every trial run set
  both.

**Microsoft APM 0.39.3** (PyPI `apm-cli==0.39.3`, in a virtual environment inside the scratch
folder). A user manifest `~/.apm/apm.yml` named the targets `claude, codex, opencode, antigravity,
agent-skills` and one dependency per skill (`path: skills/core/demo-one`, `path:
skills/domain/demo-two`) on the test repository, served over local http. The command
`apm install -g --allow-insecure --allow-insecure-host 127.0.0.1` exited 0 and printed:

```
[+] 127.0.0.1:19481/org/team-skills/skills/core/demo-one #default @88250b69
|-- Skill integrated -> .agents/skills/, .claude/skills/, .config/opencode/skills/, .gemini/config/skills/
```

| Target | Folder written under the scratch HOME |
|---|---|
| `claude` | `~/.claude/skills/demo-one`, `demo-two` |
| `codex`, `agent-skills` | `~/.agents/skills/demo-one`, `demo-two` |
| `opencode` | `~/.config/opencode/skills/demo-one`, `demo-two` |
| `antigravity` | `~/.gemini/config/skills/demo-one`, `demo-two` |
| Pi, Zed, kandev | no target of that name (`src/apm_cli/core/target_catalog.py` at v0.39.3 has none); Pi and Zed read `~/.agents/skills` by their docs (Pi `docs/skills.md`; https://zed.dev/docs/ai/skills), which the `agent-skills` target fills (not tested inside Pi or Zed); nothing for kandev |

- No discovery: each skill is one dependency with a `path:`; two levels deep worked. A
  `skills: ["*"]` form exists in its schema but was not tried on the tier layout.
- Lockfile `~/.apm/apm.lock.yaml`: the resolved commit, a SHA-256 per deployed file and a
  content hash. `apm install -g --frozen` works at user scope: it refused an edited deployed file
  (`[x] --frozen: deployed files do not match the hashes recorded in apm.lock.yaml`, exit 1) and
  a manifest out of step with the lock (`[x] --frozen: apm.lock.yaml is out of sync with
  apm.yml`, exit 1), and stayed on the locked commit when the source moved on (exit 0).
- Sources: `file://` and `git://` URLs were refused; plain http needs two opt-in flags; a local
  folder works. For private hosts its docs say it "reuses credentials you already have (the
  GitHub CLI, the Azure CLI, your git credential helper) or one environment variable".
- Telemetry: its `enterprise/security.md` (v0.39.3) says "APM collects no telemetry."
- About 50 Python dependencies come with it.

Neither installer was tried against a real private https or ssh repository (no credentials were
used), nor on macOS.

## Criteria

Criteria 1 to 5 and 7 were fixed in the trial's brief before the runs; 6, 8 and 9 were added afterwards.

1. **Reaches the agent tools in scope, at user scope:** Claude Code, Codex, Pi, OpenCode, Zed, Antigravity,
   kandev.
2. **Pins and verifies:** records the commit and content of what it installed, and can reinstall
   exactly that, refusing drift.
3. **Private git sources:** installs from a private repository with credentials the user already
   has.
4. **Telemetry:** sends nothing by default, or can be turned off.
5. **Licence:** permissive, compatible with ADR 0007.
6. **Supply-chain safety** (added after the trial): what it pulls in, and whether it verifies what it wrote.
7. **Reads the tier layout:** installs from `skills/<tier>/<name>/` without hand-written paths.
8. **Maturity and upkeep** (added after the trial): release history, adoption, how much its interface still moves.
9. **Reuse** (added after the trial): how easily our tool writes its manifest and reads its lockfile.

## Options

- **A. Adopt Microsoft APM**, with the manifest generated by our tool from the catalog and the
  profiles (ADR 0001).
- **B. Adopt Vercel's skills CLI.**
- **C. Build a small installer of our own** (copy each skill folder into each tool's folder and
  write a manifest).

| Criterion | A. Microsoft APM | B. Vercel's skills CLI | C. Build our own |
|---|---|---|---|
| 1. Reaches the agent tools | Partly: Claude Code, Codex, OpenCode and Antigravity by name, Pi and Zed through `~/.agents/skills`; no kandev | Partly: six of seven by name; no kandev; OpenCode's skills landed in `~/.agents/skills`, not the folder its docs list | Meets in principle: any folder we choose, kandev included |
| 2. Pins and verifies | Meets: commit plus a hash per file at user scope; `--frozen` refused tampering and drift in the trial | Partly: the user-scope lock records the commit and a folder hash for a GitHub source (a re-run on 2026-12-01 from a GitHub source wrote `commit` and `skillFolderHash` with telemetry off; the trial's local-path source wrote no commit), but the locked reinstall, `--frozen-lockfile`, restores "from the project lock file" only (its `docs/commands.md`), and at project scope it failed from non-GitHub sources in the trial | Partly: as good as what we write and test |
| 3. Private git sources | Partly: documented through existing credentials; `file://` and `git://` refused; not tried against a real private host | Partly: documented through existing git credentials; `file://` worked; not tried against a real private host | Meets: plain git with the user's credentials |
| 4. Telemetry | Meets: "APM collects no telemetry" (its docs; not checked on the wire) | Meets as the criterion is worded: on by default, and `DISABLE_TELEMETRY=1` or `DO_NOT_TRACK=1` turns it off | Meets |
| 5. Licence | Meets: Apache-2.0 | Meets: MIT | Meets |
| 6. Supply chain | Partly: about 50 Python dependencies, isolated in its own environment; verifies deployed files | Partly: an npm package run through `npx`; checks content hashes | Meets: no new dependency, but no outside review of our copy logic |
| 7. Tier layout | Partly: one dependency per skill with `path:`; our tool generates them | Meets: found both skills one level deep by itself | Meets |
| 8. Maturity and upkeep | Partly: about 4,500 stars, still 0.x, nine releases between 2026-11-17 and 2026-12-01 | Meets: about 41,700 stars, 1.x | Fails: all upkeep is ours, for every agent tool's folder rules |
| 9. Reuse | Meets: YAML manifest and lockfile, Python like our tool (ADR 0003) | Meets: JSON lockfiles | Meets |

## Decision

Option A: adopt Microsoft APM, pinned to an exact version and installed in its own environment.

- A locked reinstall at user scope decides it. Our first requirement for installing is a pinned,
  recorded revision instead of whatever a working tree holds at the moment, and our skills install
  at user scope. Both installers record the commit there (APM also a hash per deployed file), but
  only APM reinstalls exactly the locked set at user scope and refuses drift: `apm install -g
  --frozen` did so in the trial. Vercel's locked reinstall restores from the project lock file only.
- On the six criteria fixed before the trial, APM wins criterion 2 and Vercel's CLI wins criterion
  7; the rest tie. Criterion 7 costs us nothing (next point), criterion 2 is the requirement. Of
  the three criteria added afterwards, maturity favours Vercel's CLI; it does not outweigh a
  missing user-scope locked reinstall.
- Building our own (option C) is ruled out by the project's scope (adopt an installer,
  build only what no tool does), not by the table. Judged in principle rather than in a trial, C
  meets more rows than A or B; its pinning would be untested code of ours. It stays the fallback
  below.
- Its gaps are covered on our side. The tool writes `~/.apm/apm.yml` from the catalog and the
  profiles, one dependency per skill, so APM's lack of discovery costs nothing. Pi and Zed read
  `~/.agents/skills`, which the `agent-skills` target fills. kandev has no target in either
  installer, so the tool adds a kandev adapter that copies from the installed set, if kandev's
  docs show a user skills folder.
- Vercel's CLI stays a supported source: the catalog reads `skills-lock.json` and
  `~/.agents/.skill-lock.json`, so teams that install with it still get the catalog and the
  scorecard.

The first install change checks what this trial could not: a real private repository over https
with the existing git credential helper, the `skills: ["*"]` form on the tier layout, and Pi and
Zed loading skills from `~/.agents/skills`.

## What would change this

- APM cannot install from a private repository with ordinary git credentials: try the same with
  Vercel's CLI; if both fail, build option C for the private case only.
- Vercel's CLI gains a locked reinstall at user scope that refuses drift: re-score criterion 2;
  with its wider reach and discovery it may win.
- APM drops or breaks user-scope installs, or a 0.x release changes the lockfile in a way the
  tool cannot follow: pin the last good version and re-run this comparison.
- A network capture shows APM sending data: re-score criterion 4.

## Sources

- Microsoft APM, https://github.com/microsoft/apm, v0.39.3: `docs` (`consumer/choose-harnesses.mdx`,
  `getting-started/authentication.md`, `enterprise/security.md`), PyPI `apm-cli`.
- Vercel's skills CLI, https://github.com/vercel-labs/skills, v1.9.1: `README.md`,
  `docs/agents.md`, `docs/commands.md`, `docs/creating-skills.md`, `docs/troubleshooting.md`.
- The trial: two scratch-HOME runs on 2026-12-01 on arm64 Linux (Node 22.22.3, CPython 3.11.15),
  whose commands and outputs are quoted above, and one more Vercel run the same evening from a
  GitHub source (`npx -y skills@1.9.1 add vercel-labs/skills -g -a claude-code -s find-skills -y`,
  with `DISABLE_TELEMETRY=1` and `DO_NOT_TRACK=1`),
  whose user lock recorded `sourceType: github` and the commit.
- Vercel's lock format: `src/skill-lock.ts` at v1.9.1 (`commit?: string`, "Git commit the skill was
  installed from ... Unset for non-Git sources"; the user lock moves under `$XDG_STATE_HOME/skills/`
  when that variable is set).
