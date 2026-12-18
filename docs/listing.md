# Claude Code's skill listing: `skill-hall listing`

Claude Code tells the model which skills exist through a listing: every skill's name and its description, with the
`when_to_use` field appended. The listing has a budget. When there are more skills than fit, Claude Code drops
descriptions, starting with the skills you invoke least, and keeps only their names. A skill whose description is
dropped is still there, but the model no longer sees the words that say when to use it, so it is picked less often.

`skill-hall listing` estimates that listing from the skills on this machine:

```sh
skill-hall listing                          # the summary: size against the budget, what is dropped, late triggers
skill-hall listing --context-tokens 1000000 # a model with a 1M-token window
skill-hall listing --json                   # every skill, with its size, state and runs
```

Every number it prints is an estimate. It reads only; nothing is changed or sent anywhere.

## What it follows

From Claude Code's [skills page](https://code.claude.com/docs/en/skills) and
[environment variables page](https://code.claude.com/docs/en/env-vars), read 2026-12-18:

| Rule | Where it is set | Used as |
| --- | --- | --- |
| Each skill's description plus `when_to_use` is capped at 1,536 characters | `skillListingMaxDescChars` in `~/.claude/settings.json` | the cap per skill |
| The listing's budget is 1% of the context window | `skillListingBudgetFraction`, or `--context-tokens` for the window | `fraction × window × 4` characters |
| A fixed budget in characters, with a fallback of 8,000 | `SLASH_COMMAND_TOOL_CHAR_BUDGET` (environment, or the settings file's `env` block) | the budget, when set |
| On overflow, descriptions are dropped from the least-invoked skills first; names always stay | | the order descriptions are dropped |
| `skillOverrides`: `on`, `name-only`, `user-invocable-only`, `off`; marketplace plugin skills are not affected | `skillOverrides` in `~/.claude/settings.json` | name only, or left out of the listing |
| `disable-model-invocation: true` takes the skill out of the model's context | the skill's front matter | left out of the listing |

## What it assumes

- **Characters per token.** The budget in characters is the fraction times the window times 4, the same 4 bytes a
  token the catalog's token figures use. For a 200,000-token window that gives 8,000 characters, the documented
  fallback.
- **Punctuation.** Each entry costs 4 characters beside its name and text.
- **"Invoked least".** The fewest Claude Code runs the usage hooks recorded in the window (`usage.window_days`, else
  30 days; `--days` changes it), ties broken by name. With no usage recorded, the order is by name and the output
  says so; with fewer days recorded than the window, it says the order is rough.
- **"When to use" text.** The first phrase such as "Use when", "Use this for", "Trigger", "Triggers" or "When the
  user", or the start of `when_to_use`. A skill whose phrase starts past character 250 is flagged: if its
  description is cut, that is the part lost.

## What it does not count

Only skills that are files on this machine are counted: skills in `~/.claude/skills`, the synced copies of a
claude.ai account's skills, and enabled user-scope plugins. Skills a signed-in claude.ai account supplies to a
session without a copy on disk, skills built into Claude Code, a project's own `.claude/skills` and MCP-served skills
are not, so the real listing can be longer than this estimate. Project and managed settings are not read.

## What it prints

The summary line gives the number of skills listed, hidden and name-only; the estimated size in characters and
tokens against the budget; and, when over, how many descriptions are dropped and which ones (least-invoked first).
Then the skills whose "when to use" text starts late, and the skills that run past the cap.

`--json` prints the whole estimate (schema `skill-hall/listing@0`): `budget` (characters, where it came from, the
fraction and window), `description_cap`, `usage` (the window, the first recorded event, days recorded), `summary`,
and one row per skill under `skills` with `listed_as`, `source` (user, synced or plugin), `plugin`, `override`,
`state` (`full`, `dropped`, `name-only` or `hidden`), `why`, `runs`, `chars_full`, `chars_listed`,
`description_chars`, `capped`, `trigger_at`, `trigger_late` and `warnings`. `usage.complete` says whether the
hooks have recorded for the whole window.

The local web view (`skill-hall ui`) carries the same summary under `measures.listing`, with the by-source rows and
only the skills that lose something, without their descriptions. A page made with `--as-published` does not.

## By source: what to turn off

Below the summary, one row per place the skills come from: your own folder (`user`), the synced copies of a claude.ai
account's skills (`synced`), and each enabled plugin. Each row gives the skills listed, the skills run in the window,
how many were never run, and the characters they take in the listing; `--json` has the same under `by_source`, with the
never-run names, the characters of the never-run ones, and the fix for that kind of source:

| Source | How to turn skills off |
| --- | --- |
| Your own skills | `skillOverrides` with `name-only` or `off` in `~/.claude/settings.json`, or the `/skills` menu |
| Synced claude.ai skills | Turn them off in the claude.ai account; whether `skillOverrides` reaches the synced copies has not been checked |
| A plugin's skills | Disable the plugin in `/plugin` (`enabledPlugins`); one plugin skill cannot be turned off alone |
| MCP-served skills | Turn the server off in `/mcp`, which removes its tools too (not files here, so no row has this kind) |

"Never run" is counted only when the usage hooks have recorded for the whole window: until the first recorded Claude
Code run is at least as old as the window, it shows as `-` (null in JSON), never as zero. The hooks see this machine
only, so a skill run on another machine or in claude.ai counts as not run here; `skill-hall usage pull` brings the
vendors' organization totals into the scorecard.

## What to do with it

- Put the "when to use" words in the first sentence of the description, so a cut keeps them.
- Turn off the skills you never use: for your own skills, `skillOverrides` with `name-only` or `off` (or the
  `/skills` menu); for a plugin's skills, disable the plugin in `/plugin`, since one plugin skill cannot be turned off
  alone.
- With a larger context window the budget grows with it: run with `--context-tokens` set to your model's window.
