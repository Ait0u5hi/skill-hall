# Snags: agents report the skills that let them down

A snag is a short note an agent writes when a skill it used let it down: a step that failed, an
instruction that no longer matches the tools or files it names, or something the skill left out
that the agent had to work out. The agent logs it itself, while it works, so the skill's owner
hears about problems nobody stopped to report. The web view lists them by skill, and each one can
become an eval task, so the next new version of the skill is tested against it.

## Give your agents the skill

```
skill-hall snag --print-skill > log-snag.md
```

prints the `log-snag` skill and says where it goes: save it as
`~/.claude/skills/log-snag/SKILL.md` (or `~/.agents/skills/log-snag/SKILL.md`, or your library's
always-on tier, see [library.md](library.md)) so every session has it. It tells the agent to log a
snag after it has worked around the problem, once per problem, and never for a mistake in the
user's request or its own slip. It names skill-hall by its full path (or `python -m skill_hall`),
as the usage hooks do, so it works when `skill-hall` is not on the agent's `PATH`.

## Logging one

```
skill-hall snag SKILL --tried "ran step 2, the cleanup script" \
  --expected "the script to be in the skill's folder" \
  --got "no such file: scripts/clean.sh" \
  --fix "add the script, or drop step 2" --agent codex
```

`--tried`, `--expected` and `--got` are needed; `--fix` is optional. `--agent` names the agent
tool (`claude-code`, `codex`, `gemini-cli`, `antigravity`, `opencode` or `copilot`); without it, a
snag logged from inside Claude Code says so, and any other is recorded with no agent tool.

The event (`snag/0`) goes to `$XDG_STATE_HOME/skill-hall/snags/YYYY-MM.jsonl`, mode 0600:

| Field | What it holds |
|---|---|
| `ts`, `id` | When it was logged, and a random id |
| `skill`, `skill_sha256` | The skill's name, and the SHA-256 of its SKILL.md when it is a user or project skill found on this machine |
| `tool` | The agent tool, or `null` |
| `tried`, `expected`, `got`, `fix` | What the agent wrote, or `null` for a field left out |

What the agent wrote is free text, so each field is kept with care:

- its whitespace is folded to single spaces and it is cut to 500 characters;
- a field that looks like it holds a secret (a private key block, a GitHub, OpenAI, AWS, Slack or
  Google key, or `password=...`, the same check `skill-hall harvest` uses) is left out, and the
  command says which; when all of `--tried`, `--expected` and `--got` are left out, nothing is
  written;
- the home folder's path is written as `~`;
- nothing else is read: no prompt, transcript or file.

The same skill with the same `--tried`, `--expected` and `--got` in the same month is one snag:
the second call writes nothing and says so.

## Reading them

The web view's Snags page (in the sidebar, under More on a phone) lists them grouped by skill,
newest first, with filters by skill and by the agent tool that logged it. Each skill's page shows
how many were logged over the usage window and the newest three. A published `site` leaves them
out, as it leaves out every local measure. `skill-hall scorecard` counts them per skill in the
window (the Snags column and `"snags"` in `scorecard.json`); it never copies their text.

## Turning one into an eval task

Each snag on the page shows the command that turns it into a task:

```
skill-hall snag SKILL --problem "Expected: ... Got: ..."
```

That is the person-run form of the same command. It adds a task to the skill's private spec (the
one [`skill-hall harvest`](eval.md#tasks-from-real-use) writes): the request, by default the last
real prompt that ran the skill in a Claude Code session (or `--prompt TEXT`), and an expected
outcome saying the answer must not have the problem. Every later with/without or new-version test
on that spec checks for it. Read the problem text before you run it: it is what the agent wrote.

## On a hub

Snags stay on the machine that logged them unless you say otherwise. A machine that has joined a
hub ([ui.md](ui.md#team-view)) sends its snags with `skill-hall hub push` only after

```
skill-hall config set hub.send_snags true
```

Turned on, the next push sends the snags already logged as well as new ones, so read them on the
Snags page first. The hub writes each one again from the allowed fields, cuts and checks every
field again, and records the machine from its key, never from the event.
