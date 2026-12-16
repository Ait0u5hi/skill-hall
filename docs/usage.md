# Usage and the scorecard: `skill-hall usage` and `skill-hall scorecard`

Which skills ran, who chose them, how long they were active and what they cost, recorded from the hooks each agent tool runs, then joined with the catalog into one row per skill.

## Recording which skill ran

`skill-hall usage` records which skill ran in Claude Code, whether the agent chose it or a person
typed it, in which session and repository (both as keyed hashes), from hooks Claude Code runs. When
the turn ends it also records how long the skill was active (wall time to the end of its turn, or
to the next skill), how the turn ended (done, interrupted, API error), how many tool calls
failed meanwhile, by tool, and which files in the skill's own folder the agent read while it was
active, by their path in that folder (such as `references/api.md`). It never records prompt text,
arguments, error text, file contents, or the path of any other file. A hooks block printed by an
earlier version has no read hook: print it again and replace the old one to record reads. The hooks block it prints runs this install by its full path, so it works from a clone's
`.venv` without `skill-hall` on your PATH.

## Other agent tools

The same events come from five more agent tools. Each sees a skill start differently, so each
records what its hooks allow:

| Tool | How a start is seen | Who chose it | Turn end | Failed tool calls | Files read |
| --- | --- | --- | --- | --- | --- |
| Codex | `$name` in the prompt, or the model reading a skill's `SKILL.md` through the shell | person or agent | Stop, Interrupt, SessionEnd | not counted | not recorded yet |
| Gemini CLI | the `activate_skill` tool | not known (a `/name` command runs the same tool) | AfterAgent, SessionEnd | counted | not recorded yet |
| Antigravity | the model reading a skill's `SKILL.md` | agent | Stop, with how it stopped | not counted | not recorded yet |
| OpenCode | the `skill` tool, through a small plugin file | agent | session idle, error or deleted | not counted | not recorded yet |
| GitHub Copilot | the `skill` tool, or `/name` for a skill typed in the prompt | person or agent | agentStop, sessionEnd with its reason | counted | not recorded yet |

`skill-hall usage install codex` (or `gemini-cli`, `antigravity`, `opencode`, `copilot`) prints the
block, or for OpenCode the plugin file, and says where it goes. For GitHub Copilot it is a hook
file for `~/.copilot/hooks/`, which Copilot CLI and VS Code agent mode both read. Codex runs a hook only after you trust it:
open `/hooks` in Codex once and trust the five skill-hall hooks, or nothing is recorded.
## Cost, and the scorecard

`skill-hall usage collect` is optional: it receives Claude Code's telemetry on 127.0.0.1 and keeps,
for each model call, the active skill, its estimated cost, tokens and time, dropping everything
else. `skill-hall scorecard` joins both with the catalog: one row per skill, with runs, sessions,
projects, weeks used, median time, failed tool calls, interrupted runs and cost per run. A value nobody
measured shows as -, never as zero.

```
skill-hall usage install claude-code   # prints the hooks block for ~/.claude/settings.json (also: codex, gemini-cli, antigravity, opencode, copilot)
skill-hall usage collect               # optional: prints the four variables to start Claude Code with
skill-hall scorecard --days 30         # writes scorecard.json and SCORECARD.md
```
