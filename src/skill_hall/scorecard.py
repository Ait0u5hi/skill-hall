"""`skill-hall scorecard`: one row per catalogued skill, joining usage events, cost events and the catalog.

Usage comes from skill-use/0 events (usage.py), wall time, how each run ended and failed tool calls from skill-end/0
events (usage.py), cost from skill-cost/0 events (collect.py). A value nobody measured is
null in scorecard.json and "-" in the tables, never zero: a skill with no cost events has no cost, not a free one.
The with/without column is the latest `skill-hall eval` result for the skill (evaluate.py, ADR 0006), whenever it ran;
lint and scan are not measured yet and say so.

Names in the events that the catalog does not know as skills (custom commands, skills on another machine) are counted
but not listed, as ADR 0005 says.
"""

from __future__ import annotations

import json
import math
import os
import tempfile
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Iterable

from . import __version__
from .evaluate import all_records, cell_text, latest_records, records_for, ui_record, version_cell
from .output import _cell
from .usage import COST_SCHEMA, END_SCHEMA, OUTCOMES, SCHEMA, cost_dir, iso, read_events, usage_dir, within

SCORECARD_SCHEMA = "skill-hall/scorecard@0"
NOT_MEASURED = ("lint", "scan")
NO_SKILL = "(no skill active)"
REDACTED = "(name withheld by the agent tool)"
UNCATALOGUED = "(skills not in the catalog)"
NO_ENDS = " Neither is measured yet: add the end hooks from `skill-hall usage install claude-code`."


def _match(name: object, known: set[str]) -> str | None:
    """The catalog name an event's skill name stands for: itself, or the part after a plugin's prefix."""
    if not isinstance(name, str):
        return None
    if name in known:
        return name
    if ":" in name and name.split(":", 1)[1] in known:
        return name.split(":", 1)[1]
    return None


def _week(ts: str) -> str:
    try:
        year, week, _ = datetime.fromisoformat(ts.replace("Z", "+00:00")).isocalendar()
        return f"{year}-W{week:02d}"
    except ValueError:
        return ""


def _blank_cost() -> dict:
    return {"requests": 0, "errors": 0, "cost_usd": None, "input_tokens": 0, "output_tokens": 0,
            "cache_read_tokens": 0, "cache_creation_tokens": 0, "model_time_ms": 0}


def _add_cost(acc: dict, event: dict) -> None:
    if event.get("outcome") == "error":
        acc["errors"] += 1
        return
    acc["requests"] += 1
    cost = event.get("cost_usd")
    if isinstance(cost, (int, float)) and not isinstance(cost, bool):
        acc["cost_usd"] = (acc["cost_usd"] or 0.0) + cost
    for key, out in (("input_tokens", "input_tokens"), ("output_tokens", "output_tokens"),
                     ("cache_read_tokens", "cache_read_tokens"), ("cache_creation_tokens", "cache_creation_tokens"),
                     ("duration_ms", "model_time_ms")):
        value = event.get(key)
        if isinstance(value, int) and not isinstance(value, bool) and value >= 0:
            acc[out] += value


def _percentile(values: list[int], q: float) -> int:
    """The nearest-rank percentile of a non-empty list."""
    ordered = sorted(values)
    return ordered[min(len(ordered), max(1, math.ceil(q * len(ordered)))) - 1]


def _blank_ends() -> dict:
    return {"ended": 0, "durations": [], "outcomes": {k: 0 for k in OUTCOMES}, "tool_failures": 0,
            "runs_with_tool_failures": 0, "failed_tools": {}}


def _add_end(acc: dict, event: dict) -> None:
    acc["ended"] += 1
    outcome = event.get("outcome")
    acc["outcomes"][outcome if outcome in OUTCOMES else "unknown"] += 1
    ms = event.get("duration_ms")
    if isinstance(ms, int) and not isinstance(ms, bool) and ms >= 0:
        acc["durations"].append(ms)
    n = event.get("tool_failures")
    if isinstance(n, int) and not isinstance(n, bool) and n > 0:
        acc["tool_failures"] += n
        acc["runs_with_tool_failures"] += 1
    tools = event.get("failed_tools")
    if isinstance(tools, dict):
        for tool, count in tools.items():
            if isinstance(tool, str) and isinstance(count, int) and not isinstance(count, bool) and count > 0:
                acc["failed_tools"][tool] = acc["failed_tools"].get(tool, 0) + count


def _ends_out(acc: dict) -> dict | None:
    if not acc["ended"]:
        return None
    d = acc["durations"]
    return {"ended": acc["ended"], "timed": len(d),
            "median_ms": _percentile(d, 0.5) if d else None, "p90_ms": _percentile(d, 0.9) if d else None,
            "outcomes": acc["outcomes"], "tool_failures": acc["tool_failures"],
            "runs_with_tool_failures": acc["runs_with_tool_failures"],
            "failed_tools": dict(sorted(acc["failed_tools"].items()))}


def build_scorecard(catalog: dict, uses: Iterable[dict], costs: Iterable[dict], days: int,
                    now: datetime | None = None, evals: dict[str, dict | None] | None = None,
                    ends: Iterable[dict] = ()) -> dict:
    now = (now or datetime.now(timezone.utc)).replace(microsecond=0)
    since = now - timedelta(days=days)
    known = {s["name"] for s in catalog["skills"]}
    rows: dict[str, dict] = {}
    for skill in catalog["skills"]:
        rows[skill["name"]] = {
            "name": skill["name"], "agent_tools": skill["agent_tools"], "variants": len(skill["variants"]),
            "runs": 0, "invoked_by": {"model": 0, "user": 0}, "sessions": set(), "projects": set(),
            "weeks_used": set(), "first_used": None, "last_used": None, "versions_seen": set(),
            "cost": _blank_cost(), "ends": _blank_ends(),
        }
    other_names = 0
    uses_total = 0
    tool_ids = {t["id"] for t in catalog.get("agent_tools", [])}
    by_tool = {t: 0 for t in sorted(tool_ids)}
    for event in within(uses, since):
        uses_total += 1
        if event.get("tool") in tool_ids:
            by_tool[event["tool"]] += 1
        name = _match(event.get("skill"), known)
        if name is None:
            other_names += 1
            continue
        row = rows[name]
        row["runs"] += 1
        if event.get("invoked_by") in ("model", "user"):
            row["invoked_by"][event["invoked_by"]] += 1
        for key, field in (("session", "sessions"), ("project", "projects"), ("skill_sha256", "versions_seen")):
            if isinstance(event.get(key), str):
                row[field].add(event[key])
        ts = event["ts"]
        row["weeks_used"].add(_week(ts))
        row["first_used"] = min(filter(None, (row["first_used"], ts)))
        row["last_used"] = max(filter(None, (row["last_used"], ts)))

    ends_total = 0
    for event in within(ends, since):
        ends_total += 1
        name = _match(event.get("skill"), known)
        if name is not None:
            _add_end(rows[name]["ends"], event)

    outside = {NO_SKILL: _blank_cost(), REDACTED: _blank_cost(), UNCATALOGUED: _blank_cost()}
    costs_total = 0
    for event in within(costs, since):
        costs_total += 1
        raw = event.get("skill")
        name = _match(raw, known)
        if name is not None:
            _add_cost(rows[name]["cost"], event)
        elif raw is None:
            _add_cost(outside[NO_SKILL], event)
        elif raw in ("third-party", "custom", "custom_skill"):
            _add_cost(outside[REDACTED], event)
        else:
            _add_cost(outside[UNCATALOGUED], event)

    out_rows = []
    for row in rows.values():
        cost = row["cost"]
        measured = cost["requests"] + cost["errors"] > 0
        total = cost["cost_usd"]
        out_rows.append({
            "name": row["name"],
            "agent_tools": row["agent_tools"],
            "variants": row["variants"],
            "runs": row["runs"],
            "invoked_by": row["invoked_by"],
            "sessions": len(row["sessions"]),
            "projects": len(row["projects"]),
            "weeks_used": len(row["weeks_used"]),
            "first_used": row["first_used"],
            "last_used": row["last_used"],
            "versions_seen": len(row["versions_seen"]),
            "cost": {**cost, "cost_usd": round(total, 6) if total is not None else None,
                     "cost_per_run_usd": round(total / row["runs"], 6) if total is not None and row["runs"] else None,
                     } if measured else None,
            "ends": _ends_out(row["ends"]),
            **{k: None for k in NOT_MEASURED},
            "with_without": (evals or {}).get(row["name"]),
        })
    out_rows.sort(key=lambda r: (-r["runs"], -((r["cost"] or {}).get("cost_usd") or 0), r["name"]))
    return {
        "schema": SCORECARD_SCHEMA,
        "tool": {"name": "skill-hall", "version": __version__},
        "generated_at": iso(now),
        "window": {"days": days, "since": iso(since), "until": iso(now)},
        "sources": {"usage_events": uses_total, "end_events": ends_total, "cost_events": costs_total,
                    "other_names": other_names, "by_tool": by_tool},
        "skills": out_rows,
        "outside_skills": {k: (v if v["requests"] + v["errors"] else None) for k, v in outside.items()},
        "summary": {
            "skills": len(out_rows),
            "used": sum(1 for r in out_rows if r["runs"]),
            "unused": sum(1 for r in out_rows if not r["runs"]),
            "runs": sum(r["runs"] for r in out_rows),
            "evaluated": sum(1 for r in out_rows if r["with_without"]),
        },
    }


def scorecard_from_state(catalog: dict, state: Path, days: int, now: datetime | None = None) -> dict:
    return build_scorecard(catalog, read_events(usage_dir(state), SCHEMA), read_events(cost_dir(state), COST_SCHEMA),
                           days, now, records_for((s["name"] for s in catalog["skills"]), state),
                           read_events(usage_dir(state), END_SCHEMA))


UI_MEASURES_SCHEMA = "skill-hall/ui-measures@0"


def ui_measures(catalog: dict, state: Path, days: int = 30, now: datetime | None = None) -> dict:
    """What the local web view shows under each skill's Measures: the scorecard's numbers for the last `days`, the
    latest with/without verdict and the latest new-version decision, and the eval records themselves (ui_record), newest
    first. Numbers, dates, verdicts and names only: no path, prompt, answer or spec name."""
    card = scorecard_from_state(catalog, state, days, now)
    versions = latest_records(state, kind="new-version")
    skills = {}
    for row in card["skills"]:
        cost = row["cost"] or {}
        skills[row["name"]] = {
            "runs": row["runs"], "invoked_by": row["invoked_by"], "sessions": row["sessions"],
            "projects": row["projects"], "weeks_used": row["weeks_used"], "last_used": row["last_used"],
            "cost_usd": cost.get("cost_usd"), "cost_per_run_usd": cost.get("cost_per_run_usd"),
            "with_without": row["with_without"], "new_version": version_cell(versions.get(row["name"])),
        }
    return {"schema": UI_MEASURES_SCHEMA, "generated_at": card["generated_at"], "days": days,
            "sources": card["sources"], "skills": skills,
            "evals": [ui_record(stem, rec) for stem, rec in all_records(state)]}


# Output.

def _money(value: float | None) -> str:
    if value is None:
        return "-"
    return f"${value:,.2f}" if value >= 0.01 or value == 0 else f"${value:.4f}"


def _int(value: int | None) -> str:
    return "-" if value is None else f"{value:,}"


def _tokens(cost: dict | None) -> str:
    if cost is None:
        return "-"
    return f"{cost['input_tokens'] + cost['cache_read_tokens'] + cost['cache_creation_tokens']:,} in / " \
           f"{cost['output_tokens']:,} out"


def _seconds(ms: int | None) -> str:
    if ms is None:
        return "-"
    return f"{ms / 1000:.1f} s" if ms < 10_000 else f"{round(ms / 1000):,} s"


def _ended_badly(ends: dict | None) -> str:
    if ends is None:
        return "-"
    o = ends["outcomes"]
    return f"{o['interrupted']} / {o['api-error']}"


def render_markdown(card: dict) -> str:
    w = card["window"]
    s = card["summary"]
    src = card["sources"]
    lines = [
        "# Skill scorecard",
        "",
        f"Generated {card['generated_at']} by skill-hall {card['tool']['version']}, over the {w['days']} days from "
        f"{w['since']}. Cost is what the agent tool estimated for the model calls made while the skill was active.",
        "",
        "## Summary",
        "",
        f"- Skills in the catalog: {s['skills']} (used {s['used']}, unused {s['unused']})",
        f"- Skill runs: {s['runs']}; events read: {src['usage_events']} usage, {src.get('end_events', 0)} end, "
        f"{src['cost_events']} cost"
        f"{'' if src['cost_events'] else ' (cost not measured: see `skill-hall usage collect`)'}",
        f"- Names that are not catalogued skills (custom commands, skills from elsewhere): {src['other_names']} runs",
        f"- With/without (`skill-hall eval`, latest result whenever it ran): {s['evaluated']} of {s['skills']} skills"
        f"{'' if s['evaluated'] else ' (run `skill-hall eval SPEC`)'}",
        "- Time is wall time from the skill's start to the end of its turn (or the next skill), people's waits "
        "included. Failed tools counts tool calls that failed while the skill was active."
        f"{'' if src.get('end_events') else NO_ENDS}",
        "- Lint and scan: not measured yet",
        "",
        "## Skills",
        "",
        "| Skill | Runs | Agent / typed | Sessions | Projects | Weeks used | Last used | Cost | Cost per run | Tokens | "
        "Model time | API errors | Median time | Failed tools (runs) | Interrupted / API error | With/without |",
        "|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|",
    ]
    for r in card["skills"]:
        c = r["cost"]
        e = r.get("ends")
        lines.append(
            f"| {_cell(r['name'])} | {r['runs']} | {r['invoked_by']['model']} / {r['invoked_by']['user']} | "
            f"{r['sessions']} | {r['projects']} | {r['weeks_used']} | {_cell(r['last_used'] or '-')} | "
            f"{_money(c['cost_usd']) if c else '-'} | {_money(c['cost_per_run_usd']) if c else '-'} | {_tokens(c)} | "
            f"{(str(round(c['model_time_ms'] / 1000)) + ' s') if c else '-'} | {_int(c['errors']) if c else '-'} | "
            f"{_seconds(e['median_ms']) if e else '-'} | "
            f"{(str(e['tool_failures']) + ' (' + str(e['runs_with_tool_failures']) + ')') if e else '-'} | "
            f"{_ended_badly(e)} | {_cell(cell_text(r['with_without']))} |")
    lines += ["", "## Spend outside catalogued skills", "", "| | Requests | Cost | Tokens |", "|---|---|---|---|"]
    for name, c in card["outside_skills"].items():
        lines.append(f"| {_cell(name)} | {_int(c['requests']) if c else '-'} | {_money(c['cost_usd']) if c else '-'} | "
                     f"{_tokens(c)} |")
    lines.append("")
    return "\n".join(lines)


def terminal_lines(card: dict, limit: int = 15) -> list[str]:
    s = card["summary"]
    lines = [f"skills {s['skills']} | used {s['used']} | unused {s['unused']} | runs {s['runs']} | "
             f"last {card['window']['days']} days"]
    width = max([len(r["name"]) for r in card["skills"][:limit]] + [5])
    if card["skills"]:
        lines.append(f"  {'skill'.ljust(width)}  {'runs':>5}  {'agent/typed':>11}  {'sessions':>8}  {'cost':>9}  "
                     f"{'per run':>9}  with/without")
    for r in card["skills"][:limit]:
        c = r["cost"]
        lines.append(f"  {r['name'].ljust(width)}  {r['runs']:>5}  "
                     f"{str(r['invoked_by']['model']) + '/' + str(r['invoked_by']['user']):>11}  {r['sessions']:>8}  "
                     f"{_money(c['cost_usd']) if c else '-':>9}  {_money(c['cost_per_run_usd']) if c else '-':>9}  "
                     f"{(r['with_without'] or {}).get('verdict') or '-'}")
    if len(card["skills"]) > limit:
        lines.append(f"  ... {len(card['skills']) - limit} more in SCORECARD.md")
    if not card["sources"]["cost_events"]:
        lines.append("cost: not measured (run `skill-hall usage collect` and point Claude Code's telemetry at it)")
    return lines


def write_scorecard(card: dict, out_dir: Path) -> list[Path]:
    out_dir.mkdir(parents=True, exist_ok=True)
    written = []
    for name, text in (("scorecard.json", json.dumps(card, indent=2, ensure_ascii=False, allow_nan=False) + "\n"),
                       ("SCORECARD.md", render_markdown(card))):
        target = out_dir / name
        fd, tmp = tempfile.mkstemp(prefix=f".{name}.", dir=out_dir)
        try:
            with os.fdopen(fd, "w", encoding="utf-8") as fh:
                fh.write(text)
            os.replace(tmp, target)
        except BaseException:
            if os.path.exists(tmp):
                os.unlink(tmp)
            raise
        written.append(target)
    return written
