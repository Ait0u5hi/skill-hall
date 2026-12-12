# ADR 0013: Scorecard v0: one row per catalogued skill, joined at read time from local event files

## Status

Proposed 2026-12-07. Accepted when the maintainer merges the change that adds it.

## Context

The product's main view is a per-skill scorecard (PRODUCT.md): usage, reach, cost per call, lint,
scan and the latest with/without result. Usage events exist as of ADR 0005 (`skill-use/0`), and
cost per model call with the active skill as `skill-cost/0` (ADR 0005, "Review 2026-12-07"). Lint,
scan and with/without (ADR 0006) are not built yet.

Uber reports, per skill, how often it runs, who invoked it, how widely it is used and what it
costs, next to its eval result ("How Uber Evals 1 Million Agent Skill Invocations a Month",
2026-11-23). Claude Code's own telemetry can show spend by `skill.name` in an OpenTelemetry backend,
but only for one agent tool, without the catalog's view of which skills exist and are never used,
and only where a team runs such a backend (monitoring-usage documentation, read 2026-12-07).

Two things the scorecard must not do: show a value nobody measured as zero (ADR 0006: a missing
cost is shown as missing), and list a name the catalog does not know as a skill, since custom
commands arrive through the same hook (ADR 0005).

## Criteria

1. **Honest.** A value nobody measured is shown as missing; a skill nobody ran is shown, with zero
   runs.
2. **Private.** Nothing leaves the machine; the output holds no path or name beyond the catalog's
   own home-relative text.
3. **Complete.** Every catalogued skill has a row, used or not, so unused skills are visible.
4. **Neutral across agent tools.** Rows join events from any agent tool's adapter.
5. **Upkeep.** Little to run and maintain for one maintainer.
6. **Reuse.** The result can be read by other programs and by the web view later.

## Options

- **A. A command that joins at read time**: build the catalog, read the monthly event files for a
  window, write `scorecard.json` and `SCORECARD.md`.
- **B. A local database** (SQLite) that the hook and the receiver write into and the scorecard
  queries.
- **C. Dashboards in the team's OpenTelemetry backend**, grouped by `skill.name`.

| Criterion | A. Join at read time | B. Local database | C. OpenTelemetry dashboards |
|---|---|---|---|
| 1. Honest | Meets: missing cost is `null` and shown as -, tested | Meets: the same rule in queries | Partly: a skill with no data has no series, so "not measured" and "unused" look alike |
| 2. Private | Meets: local files in, local files out | Meets | Partly: events leave the machine for the backend |
| 3. Complete | Meets: rows come from the catalog | Meets if the catalog is loaded too | Fails: only skills that ran appear |
| 4. Neutral | Meets: any adapter's events | Meets | Partly: one dashboard per vendor's attributes |
| 5. Upkeep | Meets: no schema migrations, no daemon | Partly: a schema, migrations, and the hook waits on a lock (ADR 0005) | Partly: a backend to run |
| 6. Reuse | Meets: JSON with a schema id | Meets | Partly: the backend's query language |

## Decision

Option A: `skill-hall scorecard [--days N] [--out DIR]`, schema `skill-hall/scorecard@0`.

- One row per skill in the catalog: runs; runs chosen by the agent and typed by a person; distinct
  sessions, projects and ISO weeks with a run (weeks used, the first measure of retention); first
  and last run; distinct `SKILL.md` hashes seen.
- Cost while the skill was active, from `skill-cost/0`: model calls, API errors, cost, cost per
  run, tokens and model time. A skill with no cost record has `cost: null`, never zero. A row's
  cost covers calls the agent tool tagged with the skill, so "cost per run" divides that by the
  runs the hook saw in the same window.
- Spend outside catalogued skills is reported apart: calls with no skill active, calls whose skill
  name the agent tool withheld, and skills not in the catalog.
- An event's skill matches a catalogued name as written or after a plugin prefix
  (`plugin:name`). Names that match no catalogued skill are counted, never listed.
- Lint, scan and with/without are `null` ("not measured yet") until those parts exist.
- Rows sort by runs, then cost, then name; the window defaults to 30 days.

## Review 2026-12-08

`skill-hall eval` (ADR 0006) now writes a record per run, and the with/without column shows each
skill's latest one: verdict, win rate, interval, prompts, and whether it met the minimum. Rows
still sort by runs. A verdict from fewer than 20 prompts would rank skills on noise, so ordering by
it waits until skills carry reportable results.

## What would change this

- The event files grow past what a read of every line in the window handles in a few seconds:
  move to option B.
- A team wants scorecards across machines: join exported events (ADR 0005's `usage export`) with
  the same code, still keeping option A's output format.
- ADR 0006's evaluator ships: fill the with/without column, and order rows by it.
- Claude Code attributes tool calls to skills: add tool calls and tool errors per run.

## Sources

- Uber, https://www.uber.com/us/en/blog/optimizing-ubers-agent-skills/, 2026-11-23.
- Claude Code monitoring documentation, https://code.claude.com/docs/en/monitoring-usage, read
  2026-12-07.
