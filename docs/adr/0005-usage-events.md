# ADR 0005: Skill-use events v0: no prompt text, arguments or file contents; local JSONL first

## Status

Proposed 2026-12-01. Amended 2026-12-07 with the first adapter (Claude Code), a cost record and a
review of Claude Code's own telemetry (see "Review 2026-12-07" under Decision). Accepted when the
maintainer merges the change that adds it.

## Context

The scorecard needs to know, per skill: how often it runs, in which agent tool, whether the agent
chose it or a person typed it, in how many sessions and projects, and next to which other skills.
No open tool we found on 2026-12-01 records this across agent tools (PRODUCT.md). Uber describes
recording the skill, its version and whether the agent or the user invoked it through hooks, with
no prompt text ("How Uber Evals 1 Million Agent Skill Invocations a Month", 2026-11-23).

Claude Code's hooks documentation (code.claude.com/docs/en/hooks, read 2026-12-01) gives the two
paths a skill can start by:

- "a `PreToolUse` hook matching the `Skill` tool fires only when Claude calls the tool, but typing
  `/skillname` directly bypasses `PreToolUse`. `UserPromptExpansion` fires on that direct path."
- A `UserPromptExpansion` hook receives "`expansion_type`, `command_name`, `command_args`,
  `command_source`, and the `prompt` string", next to the common fields (`session_id`,
  `transcript_path`, `cwd`).

So the hook input carries exactly what must never be stored: the prompt as typed, the command's
arguments and paths on the user's machine. Which skill-use events the other agent tools expose
(Codex, Pi, OpenCode, Zed, Antigravity, kandev) is not yet checked; where none exists, an adapter
reads the tool's own session logs after the fact.

## Criteria

1. **Privacy.** Nothing a person typed, no file content and no path or name that identifies a
   person, machine or private project leaves the hook.
2. **Neutral across agent tools.** Any agent tool can produce the same event, by hook or by
   reading its logs.
3. **Safety.** Writing an event can never block, slow or break an agent session.
4. **Durability.** Events survive a down collector, a reboot and many sessions writing at once.
5. **Reuse.** The events can go to the OpenTelemetry tooling teams already run.
6. **Upkeep.** Little to run and maintain for one maintainer.

## Options

Transport for the events, given the fields decided below:

- **A. A local JSONL file per machine**, one line per event, with an optional exporter that sends
  the file's events on as OpenTelemetry logs.
- **B. OpenTelemetry only**: the hook sends each event to a collector.
- **C. A local SQLite database** the hook writes into.
- **D. No hook: each agent tool's own telemetry export.**

| Criterion | A. Local JSONL, optional export | B. OpenTelemetry only | C. Local SQLite | D. Each tool's own telemetry |
|---|---|---|---|---|
| 1. Privacy | Meets: stays on the machine unless the user turns the exporter on | Partly: leaves the machine unless the collector is local | Meets | Partly: whatever each tool's export includes, under its own settings (not checked here) |
| 2. Neutral | Meets: any adapter appends the same line | Meets | Meets | Fails: one format per vendor, and some tools export nothing |
| 3. Safety | Meets: one short append per event, nothing to wait on | Partly: a network call inside the hook path | Partly: a hook can wait on another session's write lock | Meets: no hook at all |
| 4. Durability | Meets: on disk first; the exporter can resend | Fails: a down collector loses events unless the hook buffers them | Meets | Partly: depends on each tool |
| 5. Reuse | Meets through the exporter | Meets | Partly: needs its own export | Partly: each tool's own pipeline |
| 6. Upkeep | Meets | Partly: a collector to keep running | Partly: a schema and migrations | Meets |

## Decision

Option A, with this event (schema `skill-use/0`).

| Field | Meaning |
|---|---|
| `schema` | `"skill-use/0"` |
| `ts` | UTC time of the event, ISO 8601, to the second |
| `skill` | The skill's name as the agent tool reports it (a plugin's skill keeps its `plugin:` prefix) |
| `skill_sha256` | SHA-256 of the skill's installed `SKILL.md`, from the catalog; `null` when unknown |
| `invoked_by` | `"model"` when the agent chose the skill, `"user"` when a person typed it |
| `tool` | The agent tool: `claude-code`, `codex`, `pi`, `opencode`, `zed`, `antigravity`, `kandev` |
| `tool_version` | The agent tool's version when it reports one; otherwise absent |
| `session` | A keyed hash of the tool's session id: HMAC-SHA256 with a random key kept in the user's state folder, first 16 hex characters |
| `project` | Optional. A keyed hash, the same way, of the root folder of the repository the session ran in |

Never recorded, by any adapter: **prompt text, command arguments, file contents**, tool outputs,
the transcript path, any absolute path, user or host names, and the raw session id. An adapter
copies the fields above into a new object; it never forwards the hook input with fields removed,
so a field an agent tool adds later cannot slip through.

Example event:

```json
{"schema": "skill-use/0", "ts": "2026-12-01T21:14:03Z", "skill": "example-skill", "skill_sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855", "invoked_by": "model", "tool": "claude-code", "tool_version": "2.1.333", "session": "3f9a1c0d2b7e4a65", "project": "a07c55e1d9b2f384"}
```

Where events go and how they are written:

- `$XDG_STATE_HOME/skill-hall/usage/<YYYY-MM>.jsonl` (default `~/.local/state/skill-hall/usage/`),
  one line per event, each written with a single append.
- A hook adapter exits 0 within 2 seconds whatever happens; an error is counted in a local error
  file and never shown to the agent.
- `skill-hall usage export` sends events to an OpenTelemetry collector as logs, outside any hook.
  It sends a skill's name only when the catalog marks that skill shareable (a catalog field this
  record adds); any other name leaves
  the machine as the first 16 hex characters of its HMAC, like the session id, so a private
  skill's name never names a private project off the machine.
- The Claude Code adapter subscribes to `PreToolUse` with the matcher `Skill` (`invoked_by:
  model`) and to `UserPromptExpansion` with `expansion_type: slash_command` (`invoked_by: user`).
  It takes the skill's name from the tool input or from `command_name` and drops everything else.
  Custom commands also arrive as `slash_command` (the hooks page: "`slash_command` for skill and
  custom commands"), so the adapter records the command's name and `command_source` with no
  lookup, keeping the hook fast; the report and the exporter keep only names the catalog knows as
  skills, and the rest stay on the machine for the catalog's fork check.
- Before an adapter ships, its test plants a unique token in the prompt and in the arguments and
  counts it in the log: the count must be zero.
- The hook runs as `skill-hall usage hook <tool>` and exits 0 whatever its arguments or input:
  Claude Code reads exit code 2 from a `PreToolUse` hook as "block this tool call", so a usage
  error must never surface as one. It prints nothing, since the output of a
  `UserPromptExpansion` hook becomes context the agent sees.
- Claude Code's hook input carries no version, so its events have no `tool_version`. For a user
  or project skill the hook hashes the `SKILL.md` it finds under `.claude/skills/<name>/`; for a
  plugin's skill `skill_sha256` is `null`.

**Review 2026-12-07: Claude Code's own telemetry.** Claude Code's OpenTelemetry export now has a
`skill_activated` event with the skill's name and how it was triggered (`user-slash`,
`claude-proactive`, `nested-skill`), and every `api_request` event names the skill active for the
request (`skill.name`) next to its estimated cost, token counts and duration (monitoring-usage
documentation, read 2026-12-07). Two limits keep the hook for usage: the event names a
user-defined or third-party skill only as `custom_skill` unless `OTEL_LOG_TOOL_DETAILS=1`, which
also exports full Bash commands and tool input; and an export only reaches a receiver that is
running, where the hook writes to disk every time. The `api_request` event carries what no hook
can see, the cost per skill, and names user-defined skills without that switch, so cost comes
from there (option D for cost only), as a second record:

| Field | Meaning |
|---|---|
| `schema` | `"skill-cost/0"` |
| `ts` | UTC time of the model call, to the second |
| `skill` | `skill.name` as exported, or `null` when no skill was active; a redacted name stays as the agent tool's placeholder |
| `plugin` | `plugin.name` as exported, or `null` |
| `tool`, `model` | The agent tool and the model of the call |
| `outcome`, `status_code` | `"ok"` for `api_request`, `"error"` with the HTTP status for `api_error` |
| `cost_usd` | The agent tool's estimate; `null` when it gives none, never `0` |
| `input_tokens`, `output_tokens`, `cache_read_tokens`, `cache_creation_tokens`, `duration_ms` | As exported |
| `session` | The session id, keyed-hashed as above, so cost and use join by session |

`skill-hall usage collect` receives OTLP logs over HTTP with JSON bodies on 127.0.0.1 only and
builds each record from the fields above; every other event and attribute is dropped before
anything is written, including an `api_error`'s message. Its test plants a token in prompts, Bash
commands, tool parameters, request ids and the session id and counts it on disk: zero. Records go
to `$XDG_STATE_HOME/skill-hall/cost/<YYYY-MM>.jsonl`.

## What would change this

- An agent tool's own export carries skill-use events with the same privacy (Claude Code's
  `skill_activated` would, once it names user-defined skills without `OTEL_LOG_TOOL_DETAILS`):
  read that export for that tool and drop its hook.
- Claude Code attributes tool calls and tool errors to the active skill, as it does cost: add
  them to the cost record, so the scorecard can report them per skill.
- OpenTelemetry publishes attributes for skill use: rename the fields to match and keep the
  privacy rule.
- One machine's file grows past what a monthly file handles: rotate by day or move to option C.
- A team needs events from many machines in one place: run the exporter by default for that team,
  still writing the local file first.

## Sources

- Claude Code monitoring documentation, https://code.claude.com/docs/en/monitoring-usage
  (sections "Skill activated event", "API request event", "API error event" and "Cost counter"),
  read 2026-12-07.
- Claude Code hooks documentation, https://code.claude.com/docs/en/hooks (sections
  "UserPromptExpansion" and "Common input fields"), read 2026-12-01.
- Uber, https://www.uber.com/us/en/blog/optimizing-ubers-agent-skills/, 2026-11-23.
