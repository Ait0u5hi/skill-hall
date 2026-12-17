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

## Use counted by the vendors

The hooks see the machines they are installed on. A company's people also run skills where no hook
runs: claude.ai, Claude Code on machines nobody set up, Copilot CLI. Both vendors count those per
skill, for the whole organization, and `skill-hall usage pull` fetches the counts:

```
export ANTHROPIC_ANALYTICS_KEY=...     # a Claude Enterprise API key with the read:analytics scope
skill-hall usage pull claude --days 30

export GITHUB_TOKEN=...                # can read the organization's Copilot metrics
skill-hall usage pull copilot --org ORG --days 30
```

- **claude** reads the Analytics API's skills endpoint (`/v1/organizations/analytics/skills`), one
  call per day: invocations, distinct users, and the Claude Code, Cowork and chat sessions the skill
  was used in. The figures run a day behind.
- **copilot** reads the organization's daily usage metrics report
  (`/orgs/ORG/copilot/metrics/reports/organization-1-day`) and keeps its `totals_by_skill`. GitHub
  lists only the 25 busiest skills a day, folds the rest into `other`, and has names only for days
  processed since 2026-10-22, from Copilot CLI, the Copilot app, ACP clients and the Copilot SDK (not
  an IDE's built-in chat). The token needs `read:org` (classic) or Organization Copilot metrics: read
  (fine-grained), and the Copilot usage metrics policy must be on.

Only organization totals are asked for, never one person's numbers. Each day is one file,
`vendor/SOURCE/DAY.json` in the state folder (mode 0600), with skill names and counts only, replaced
when the day is pulled again; a name that looks like a path is counted under other, never kept. The
key or token is read from the environment for that run, sent only to the vendor's API, and never
written; Copilot's report files are signed links and are fetched without it.

The scorecard then has a section, "Use counted by the vendors", and `scorecard.json` a `vendor`
cell per skill: Claude invocations, sessions and conversations summed over the whole UTC days in
the window, the busiest day's distinct users (users cannot be added up across days), and Copilot
interactions. They are not added to Runs: the same run can be counted by a hook and by the vendor.
Claude lists every skill used that day, so a catalogued skill it does not list counts as 0; Copilot
lists only its top 25, so a skill it does not list shows as -.
