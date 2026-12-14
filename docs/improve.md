# Improving a skill: `skill-hall improve`

Tools that improve skills only propose. `skill-hall eval --candidate` is the only thing that
accepts a new version, whatever made it: an optimizer's own gate is not trusted to grade its own
work. In one trial an optimizer's gate accepted a rewrite that turned a planning skill into a
grading skill, because it learned from the eval's own traffic.

```
skill-hall improve propose SKILL_DIR --proposer NAME [...] [--eval SPEC [-- EVAL ARGS]]
skill-hall improve apply CANDIDATE SKILL_DIR
```

## What a proposer gets, and what it may hand back

`propose` copies the skill folder to a scratch folder **without its `evals/`**, runs the proposer
there, and takes back the folder it leaves. The proposer never sees the evals that will judge it,
any spec, held-out prompts or any other skill. The skill's own `evals/` is then put back exactly
as it was, whatever the proposer wrote there.

A candidate is refused, and only the proposer's log is kept, when:

- its `SKILL.md` has no front matter name, or the name changed (a new version keeps the name);
- its `evals/` differ from the skill's (a candidate made elsewhere, given as a folder);
- it holds a symlink;
- it is the version in use, unchanged;
- the proposer exits with an error or runs past `--timeout` (4 hours by default).

A kept candidate goes to `$XDG_STATE_HOME/skill-hall/improve/<skill>/<time>/`: `candidate/<skill>/`,
`proposal.json` (the proposer, the hashes of the version in use and of the candidate folder, and
what the proposer said about its own result, recorded as a claim) and `proposer.log` (its standard
error). Nothing in the skill's own folder changes.

## Proposers

| `--proposer` | What runs |
|---|---|
| `file` | Nothing: `--candidate PATH` is a new version made elsewhere. A `SKILL.md` replaces only the skill's `SKILL.md`; a folder replaces the whole folder (its `evals/` must match). |
| `skillopt` | Microsoft's [SkillOpt](https://github.com/microsoft/SkillOpt) `skillopt-sleep run --json --target-skill-path <the copy>`, in the scratch folder, so its staging stays there. skill-hall takes the proposed `SKILL.md` from the staging manifest. Its own `accepted` is recorded and ignored; `--auto-adopt`, `--target-skill-path`, `--project` and `--skill-root` are refused. Give more arguments with `--proposer-arg`, and how to start it with `--skillopt` (default: `skillopt-sleep` on `PATH`). |
| `command` | `--command 'PROGRAM ARGS'`, any program. |
| a name | A command named in `proposers.yaml` beside the configuration file (`~/.config/skill-hall/proposers.yaml`). |

A command proposer runs in the scratch folder with two variables set, and the same paths replace
`{skill_dir}` and `{out}` in its arguments:

- `SKILL_HALL_SKILL_DIR`: the copy of the skill, which it may edit in place;
- `SKILL_HALL_OUT`: an empty folder. A `SKILL.md` written there, with any other files, replaces the
  copy as the whole new version.

```yaml
# ~/.config/skill-hall/proposers.yaml
proposers:
  team-loop:
    command: [python3, -m, team_loop.propose, --skill, "{skill_dir}"]
```

SkillOpt mines past agent sessions for recurring tasks. Sessions that `skill-hall eval` ran are
eval traffic, not work: run it with `--proposer-arg=--claude-home=<a home without them>` or a
reviewed `--proposer-arg=--tasks-file=FILE` so it does not learn from them.

## Judging and applying

With `--eval SPEC`, `propose` runs `skill-hall eval SPEC --candidate <candidate>/SKILL.md --skill
<name>` right after, with any arguments after `--` (`--k 3 --judge-model sonnet --held-out
OTHER.eval.yaml`, and so on). The spec must install the same skill folder that was proposed on;
otherwise the candidate would be judged against a different version in use.

`improve apply CANDIDATE SKILL_DIR` copies the candidate over the skill only when an eval record
says `accept` for exactly the candidate's files (`versions.candidate_folder_sha256`) against
exactly the `SKILL.md` in `SKILL_DIR` now (`versions.current_sha256`). A rejection, an inconclusive
result, a candidate edited after its eval, or a skill that changed since, are all refused.
In a library, commit the result as a change of its own: `skill-hall check` sees an ordinary edit
of `SKILL.md`, with the evals untouched.
