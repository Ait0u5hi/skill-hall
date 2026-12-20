"""`skill-hall scorecard`: one row per catalogued skill, joining usage events, cost events and the catalog.

Usage comes from skill-use/0 events (usage.py), wall time, how each run ended and failed tool calls from skill-end/0
events (usage.py), cost from skill-cost/0 events (collect.py). A value nobody measured is
null in scorecard.json and "-" in the tables, never zero: a skill with no cost events has no cost, not a free one.
The with/without column is the latest `skill-hall eval` result for the skill (evaluate.py, ADR 0006), whenever it ran;
lint comes from `skill-hall lint` (lint.py) and scan from `skill-hall scan` (skillscan.py).

Names in the events that the catalog does not know as skills (custom commands, skills on another machine) are counted
but not listed, as ADR 0005 says.
"""

from __future__ import annotations

import json
import math
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Iterable

from . import __version__
from .eval_records import all_records, cell_text, latest_records, records_for, ui_record, version_cell
from .files import write_text_atomic
from .judge_check import all_checks, matching_check
from .lint import lint_cells
from .skillscan import scan_cells
from .output import _cell
from .triggers import KIND as TRIGGERS_KIND, trigger_cell
from .snags import SNAG_SCHEMA, read_snags, snags_dir, ui_snags
from .vendor import read_vendor, vendor_cells
from .usage import COST_SCHEMA, END_SCHEMA, OUTCOMES, SCHEMA, TOOLS, cost_dir, iso, read_events, usage_dir, within

SCORECARD_SCHEMA = "skill-hall/scorecard@0"
NOT_MEASURED: tuple[str, ...] = ()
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
    if ":" in name and name.rsplit(":", 1)[1] in known:
        return name.rsplit(":", 1)[1]
    return None


SERVED_TWIN_SECONDS = 10


def without_served_twins(uses: Iterable[dict]) -> list[dict]:
    """The use events with each load counted once when two records saw it: `skill-hall serve` records a read of a
    SKILL.md as <name> with "via": "mcp", and the agent tool's hook on the other machine records the same load as
    <server>:<name> (measured with Claude Code 2.1.346: the same second; Copilot CLI's skill tool can name it
    mcp:<server>:<name>, measured with 1.0.128). A hook event named <x>:<name> (the part after the last colon) within
    SERVED_TWIN_SECONDS of an unpaired served event for <name> is that load: it is dropped, and the served event takes
    what only the hook knows (invoked_by, tool, session, project). Each served event pairs with one hook event at most,
    the nearest in time.
    ceiling: two different loads of one skill, one served and one from a plugin also named <x>:<name>, within the same
    few seconds would count once."""
    events = list(uses)
    served: dict[str, list[tuple[float, int]]] = {}
    for j, e in enumerate(events):
        if e.get("via") == "mcp" and isinstance(e.get("skill"), str) and (t := _epoch(e.get("ts"))) is not None:
            served.setdefault(e["skill"], []).append((t, j))
    if not served:
        return events
    twin_of: dict[int, int] = {}  # served event index -> the hook event index paired with it
    dropped: set[int] = set()
    for i, e in enumerate(events):
        name = e.get("skill")
        if e.get("via") == "mcp" or not isinstance(name, str) or ":" not in name:
            continue
        t = _epoch(e.get("ts"))
        candidates = [(abs(ts - t), j) for ts, j in served.get(name.rsplit(":", 1)[1], ())
                      if t is not None and j not in twin_of and abs(ts - t) <= SERVED_TWIN_SECONDS]
        if candidates:
            j = min(candidates)[1]
            twin_of[j] = i
            dropped.add(i)
    out = []
    for k, e in enumerate(events):
        if k in dropped:
            continue
        if k in twin_of:
            hook = events[twin_of[k]]
            e = {**e, **{f: hook[f] for f in ("invoked_by", "tool", "session", "project")
                         if e.get(f) is None and hook.get(f) is not None}}
        out.append(e)
    return out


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
    if isinstance(cost, (int, float)) and not isinstance(cost, bool) and math.isfinite(cost) and cost >= 0:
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


FILES_SHOWN = 20  # the most files one skill's "files read" lists, most-read first


def _blank_ends() -> dict:
    return {"ended": 0, "durations": [], "outcomes": {k: 0 for k in OUTCOMES}, "tool_failures": 0,
            "runs_with_tool_failures": 0, "failed_tools": {}, "reads_recorded": 0, "files": {},
            "reads_not_recorded": {}}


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
    read = event.get("files_read")
    if isinstance(read, list):  # the agent tool's hooks record reads: an empty list is a run that read nothing
        acc["reads_recorded"] += 1
        for rel in {r for r in read if isinstance(r, str) and 0 < len(r) <= 200}:
            acc["files"][rel] = acc["files"].get(rel, 0) + 1
    else:
        tool = event.get("tool") if isinstance(event.get("tool"), str) else "unknown"
        acc["reads_not_recorded"][tool] = acc["reads_not_recorded"].get(tool, 0) + 1


def _ends_out(acc: dict) -> dict | None:
    if not acc["ended"]:
        return None
    d = acc["durations"]
    return {"ended": acc["ended"], "timed": len(d),
            "median_ms": _percentile(d, 0.5) if d else None, "p90_ms": _percentile(d, 0.9) if d else None,
            "outcomes": acc["outcomes"], "tool_failures": acc["tool_failures"],
            "runs_with_tool_failures": acc["runs_with_tool_failures"],
            "failed_tools": dict(sorted(acc["failed_tools"].items())),
            "files_read": {"runs": acc["reads_recorded"],
                           "files": sorted(acc["files"].items(), key=lambda kv: (-kv[1], kv[0]))[:FILES_SHOWN],
                           "files_total": len(acc["files"]),
                           "not_recorded": dict(sorted(acc["reads_not_recorded"].items()))}}


ELSEWHERE_SHOWN = 500  # skills run only on joined machines, most runs first, that a hub lists


def machine_skills(ran: list[dict], state: Path, known: set[str]) -> list[dict]:
    """The skills the hub has no copy of: those joined machines ran (ran, from the scorecard) and those their lists say
    they have (hub-inventory/, written by the hub), as one row each: name, runs, the machines that ran it, the
    machines that have it ("on"), the last run, and a description from a machine's list. Most runs first, then by
    name, at most ELSEWHERE_SHOWN."""
    from .hub import INVENTORY_DIR, MACHINE
    rows = {r["name"]: {**r, "on": [], "description": None} for r in ran}
    folder = state / INVENTORY_DIR
    for path in sorted(folder.glob("*.json")) if folder.is_dir() else []:
        try:
            record = json.loads(path.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            continue
        machine = record.get("machine") if isinstance(record, dict) else None
        if not isinstance(machine, str) or not MACHINE.match(machine):
            continue
        for skill in record.get("skills") or []:
            name = skill.get("name") if isinstance(skill, dict) else None
            if not isinstance(name, str) or _match(name, known) is not None:
                continue
            row = rows.setdefault(name, {"name": name, "runs": 0, "machines": [], "last_used": None, "on": [],
                                         "description": None})
            row["on"] = sorted({*row["on"], machine})
            if not row["description"] and isinstance(skill.get("description"), str):
                row["description"] = skill["description"]
    return sorted(rows.values(), key=lambda r: (-r["runs"], r["name"]))[:ELSEWHERE_SHOWN]


def build_scorecard(catalog: dict, uses: Iterable[dict], costs: Iterable[dict], days: int,
                    now: datetime | None = None, evals: dict[str, dict | None] | None = None,
                    ends: Iterable[dict] = (), lint: dict[str, dict] | None = None,
                    scan: dict[str, dict] | None = None, snags: Iterable[dict] = (),
                    vendor: Iterable[dict] = (), triggers: dict[str, dict | None] | None = None) -> dict:
    now = (now or datetime.now(timezone.utc)).replace(microsecond=0)
    since = now - timedelta(days=days)
    known = {s["name"] for s in catalog["skills"]}
    rows: dict[str, dict] = {}
    for skill in catalog["skills"]:
        rows[skill["name"]] = {
            "name": skill["name"], "agent_tools": skill["agent_tools"], "variants": len(skill["variants"]),
            "runs": 0, "invoked_by": {"model": 0, "user": 0}, "sessions": set(), "projects": set(),
            "weeks_used": set(), "first_used": None, "last_used": None, "versions_seen": set(),
            "cost": _blank_cost(), "ends": _blank_ends(), "snags": 0,
        }
    other_names = 0
    elsewhere: dict[str, dict] = {}  # skills the catalog has no copy of, run on joined machines
    uses_total = 0
    tool_ids = {t["id"] for t in catalog.get("agent_tools", [])}
    by_tool = {t: 0 for t in sorted(tool_ids)}
    for event in within(without_served_twins(uses), since, now):
        uses_total += 1
        if event.get("tool") in tool_ids:
            by_tool[event["tool"]] += 1
        name = _match(event.get("skill"), known)
        if name is None:
            other_names += 1
            raw, machine = event.get("skill"), event.get("machine")
            if isinstance(raw, str) and isinstance(machine, str):  # sent by a joined machine: a hub shows it apart
                seen = elsewhere.setdefault(raw, {"name": raw, "runs": 0, "machines": set(), "last_used": None})
                seen["runs"] += 1
                seen["machines"].add(machine)
                seen["last_used"] = max(filter(None, (seen["last_used"], event["ts"])))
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
    for event in within(ends, since, now):
        ends_total += 1
        name = _match(event.get("skill"), known)
        if name is not None:
            _add_end(rows[name]["ends"], event)

    snags_total = 0
    for event in within(snags, since, now):
        snags_total += 1
        name = _match(event.get("skill"), known)
        if name is not None:
            rows[name]["snags"] += 1

    outside = {NO_SKILL: _blank_cost(), REDACTED: _blank_cost(), UNCATALOGUED: _blank_cost()}
    costs_total = 0
    for event in within(costs, since, now):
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

    # Vendor days are whole UTC days: those that start on or after the window's first midnight and are not after today.
    vendor_rows, vendor_seen = vendor_cells(vendor, known, (since + timedelta(days=1)).date(), now.date(), _match)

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
            "snags": row["snags"],
            "lint": (lint or {}).get(row["name"]),
            "scan": (scan or {}).get(row["name"]),
            **{k: None for k in NOT_MEASURED},
            "with_without": (evals or {}).get(row["name"]),
            "triggers": (triggers or {}).get(row["name"]),
            "vendor": vendor_rows.get(row["name"]) or None,
        })
    out_rows.sort(key=lambda r: (-r["runs"], -((r["cost"] or {}).get("cost_usd") or 0), r["name"]))
    return {
        "schema": SCORECARD_SCHEMA,
        "tool": {"name": "skill-hall", "version": __version__},
        "generated_at": iso(now),
        "window": {"days": days, "since": iso(since), "until": iso(now)},
        "sources": {"usage_events": uses_total, "end_events": ends_total, "cost_events": costs_total,
                    "snag_events": snags_total, "other_names": other_names, "by_tool": by_tool,
                    "vendor": vendor_seen},
        "skills": out_rows,
        "on_machines": [{**e, "machines": sorted(e["machines"])} for e in sorted(
            elsewhere.values(), key=lambda e: (-e["runs"], e["name"]))[:ELSEWHERE_SHOWN]],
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
                           read_events(usage_dir(state), END_SCHEMA), lint_cells(catalog, state),
                           scan_cells(catalog, state), read_events(snags_dir(state), SNAG_SCHEMA),
                           read_vendor(state), _trigger_cells(catalog, state))


def _trigger_cells(catalog: dict, state: Path) -> dict[str, dict | None]:
    """Each catalogued skill's latest `skill-hall triggers` result (eval records of kind "triggers")."""
    latest = latest_records(state, kind=TRIGGERS_KIND)
    return {s["name"]: trigger_cell(latest.get(s["name"])) for s in catalog["skills"]}


UI_MEASURES_SCHEMA = "skill-hall/ui-measures@0"
UI_JUDGE_CHECKS = 10  # the newest judge checks the web view gets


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
            "triggers": row["triggers"],
            "lint": row["lint"],
            "files_read": (row.get("ends") or {}).get("files_read"),
            "scan": row["scan"],
            "snags": row["snags"],
            "vendor": row["vendor"],
        }
    checks = all_checks(state)
    every_snag = read_snags(state)
    evals = []
    for stem, rec in all_records(state):
        cell = ui_record(stem, rec)
        judge = (rec.get("method") or {}).get("judge") if isinstance(rec.get("method"), dict) else None
        judge = judge if isinstance(judge, dict) else {}
        # The newest check against a person's labels of this record's own judge (same model and prompt), if any.
        cell["judge_labels"] = matching_check(checks, judge.get("model") if isinstance(judge.get("model"), str)
                                              else None, judge.get("prompt"))
        evals.append(cell)
    return {"schema": UI_MEASURES_SCHEMA, "generated_at": card["generated_at"], "days": days,
            "sources": card["sources"], "skills": skills,
            "on_machines": machine_skills(card["on_machines"], state, {s["name"] for s in catalog["skills"]}),
            "evals": evals,
            "judge_checks": checks[:UI_JUDGE_CHECKS],
            "snags": ui_snags(every_snag), "snags_total": len(every_snag),
            "trends": trends_from_state(catalog, state, now=now)}


TREND_RANGES = (4, 12, 26)  # the ranges, in weeks, that the Trends page offers
TREND_WEEKS = TREND_RANGES[-1]


def _epoch(ts: object) -> float | None:
    try:
        return datetime.fromisoformat(str(ts).replace("Z", "+00:00")).timestamp()
    except ValueError:
        return None


def _session_models(costs: Iterable[dict], since: datetime,
                    until: datetime | None = None) -> dict[str, list[tuple[float, str, str | None]]]:
    """For each hashed session, the (time, model, skill) of its cost events that name a model. Only Claude Code's
    cost events (skill-hall collect) carry a model; the hooks' skill-use events never do."""
    out: dict[str, list[tuple[float, str, str | None]]] = {}
    for event in within(costs, since - timedelta(days=1), until):
        session, model, at = event.get("session"), event.get("model"), _epoch(event.get("ts"))
        if isinstance(session, str) and session and isinstance(model, str) and model and at is not None:
            skill = event.get("skill")
            out.setdefault(session, []).append((at, model, skill if isinstance(skill, str) else None))
    return out


def run_model(event: dict, sessions: dict[str, list[tuple[float, str, str | None]]]) -> str | None:
    """The model a skill run used, as far as the cost events say: the model of the API request in the run's own
    session nearest the run's start, preferring requests the cost event ties to the same skill. None when the session
    has no cost event with a model (any tool but Claude Code, or Claude Code without skill-hall collect)."""
    found = sessions.get(event.get("session")) if isinstance(event.get("session"), str) else None
    at = _epoch(event.get("ts"))
    if not found or at is None:
        return None
    skill = event.get("skill")
    same = [c for c in found if c[2] is not None and c[2] == skill]
    return min(same or found, key=lambda c: (abs(c[0] - at), c[1]))[1]


def build_trends(catalog: dict, uses: Iterable[dict], ends: Iterable[dict], weeks: int = TREND_WEEKS,
                 now: datetime | None = None, costs: Iterable[dict] = ()) -> dict:
    """Runs per ISO week for each catalogued skill, and per week how runs ended (skill-end/0), over the last `weeks`
    weeks, this one included (it is still under way: "partial"), and for each skill how its runs ended over each range
    the page offers. Only what the events record: counts, wall times and
    failed tool calls. A skill with no run in the range is left out; a week with no ended run has no time (null), not
    a time of zero. Names the catalog does not know are counted together, as the scorecard does.

    "models" splits the runs by the model each used (run_model), for the runs whose session has a cost event naming
    one; the rest are counted, per agent tool, under "no_model" and appear only in the all-models series."""
    now = (now or datetime.now(timezone.utc)).replace(microsecond=0)
    today = now.astimezone(timezone.utc).date()
    first = today - timedelta(days=today.weekday()) - timedelta(weeks=weeks - 1)
    since = datetime(first.year, first.month, first.day, tzinfo=timezone.utc)
    labels = [_week(iso(since + timedelta(weeks=i))) for i in range(weeks)]
    slot = {label: i for i, label in enumerate(labels)}
    known = {s["name"] for s in catalog["skills"]}

    runs: dict[str, list[int]] = {}
    other = [0] * weeks
    used = 0
    sessions = _session_models(costs, since, now)
    by_model: dict[str, dict] = {}
    no_model: dict[str, int] = {}
    for event in within(without_served_twins(uses), since, now):
        i = slot.get(_week(event["ts"]))
        if i is None:
            continue
        used += 1
        name = _match(event.get("skill"), known)
        if name is None:
            other[i] += 1
        else:
            runs.setdefault(name, [0] * weeks)[i] += 1
        model = run_model(event, sessions)
        if model is None:
            tool = event.get("tool") if isinstance(event.get("tool"), str) else "unknown"
            no_model[tool] = no_model.get(tool, 0) + 1
            continue
        acc = by_model.setdefault(model, {"total": 0, "runs": {}, "other_runs": [0] * weeks})
        acc["total"] += 1
        if name is None:
            acc["other_runs"][i] += 1
        else:
            acc["runs"].setdefault(name, [0] * weeks)[i] += 1

    per_week = [_blank_ends() for _ in range(weeks)]
    ranges = [r for r in TREND_RANGES if r <= weeks]
    per_skill: dict[int, dict[str, dict]] = {r: {} for r in ranges}
    ended = 0
    for event in within(ends, since, now):
        i = slot.get(_week(event["ts"]))
        name = _match(event.get("skill"), known)
        if i is None or name is None:
            continue
        ended += 1
        _add_end(per_week[i], event)
        for r in ranges:
            if i >= weeks - r:
                _add_end(per_skill[r].setdefault(name, _blank_ends()), event)

    week_ends = [_ends_out(acc) for acc in per_week]
    return {
        "weeks": [{"week": label, "start": (first + timedelta(weeks=i)).isoformat()} for i, label in enumerate(labels)],
        "partial": labels[-1],
        "since": iso(since),
        "events": {"usage": used, "end": ended},
        "runs": dict(sorted(runs.items())),
        "other_runs": other,
        "models": {
            "by_model": {model: {"total": acc["total"], "runs": dict(sorted(acc["runs"].items())),
                                 "other_runs": acc["other_runs"]}
                         for model, acc in sorted(by_model.items(), key=lambda kv: (-kv[1]["total"], kv[0]))},
            "no_model": dict(sorted(no_model.items())),
        },
        "ends": {
            "ended": [e["ended"] if e else 0 for e in week_ends],
            "median_ms": [e["median_ms"] if e else None for e in week_ends],
            "runs_with_tool_failures": [e["runs_with_tool_failures"] if e else 0 for e in week_ends],
            "interrupted": [e["outcomes"]["interrupted"] if e else 0 for e in week_ends],
            "api_error": [e["outcomes"]["api-error"] if e else 0 for e in week_ends],
        },
        # Per range, since a median over weeks cannot be made from weekly medians.
        "skill_ends": {str(r): {name: _ends_out(acc) for name, acc in sorted(per_skill[r].items())} for r in ranges},
    }


def trends_from_state(catalog: dict, state: Path, weeks: int = TREND_WEEKS, now: datetime | None = None) -> dict:
    return build_trends(catalog, read_events(usage_dir(state), SCHEMA), read_events(usage_dir(state), END_SCHEMA),
                        weeks, now, read_events(cost_dir(state), COST_SCHEMA))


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
        f"{src['cost_events']} cost, {src.get('snag_events', 0)} snag"
        f"{'' if src['cost_events'] else ' (cost not measured: see `skill-hall usage collect`)'}",
        f"- Names that are not catalogued skills (custom commands, skills from elsewhere): {src['other_names']} runs",
        f"- With/without (`skill-hall eval`, latest result whenever it ran): {s['evaluated']} of {s['skills']} skills"
        f"{'' if s['evaluated'] else ' (run `skill-hall eval SPEC`)'}",
        "- Time is wall time from the skill's start to the end of its turn (or the next skill), people's waits "
        "included. Failed tools counts tool calls that failed while the skill was active."
        f"{'' if src.get('end_events') else NO_ENDS}",
        "- Lint: `skill-hall lint` (the reference validator); scan: `skill-hall scan` (Gitleaks, Bandit, Semgrep)",
        "",
        "## Skills",
        "",
        "| Skill | Runs | Agent / typed | Sessions | Projects | Weeks used | Last used | Cost | Cost per run | Tokens | "
        "Model time | API errors | Median time | Failed tools (runs) | Interrupted / API error | Snags | With/without |",
        "|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|",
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
            f"{_ended_badly(e)} | {r.get('snags', 0)} | {_cell(cell_text(r['with_without']))} |")
    seen = src.get("vendor") or {}
    if seen:
        lines += ["", "## Use counted by the vendors", "",
                  "Organization totals from `skill-hall usage pull`, for the whole UTC days in the window that were "
                  "pulled. They include people and machines the hooks above never see, so they are not added to Runs.",
                  ""]
        for source, info in seen.items():
            lines.append(f"- {source}: {info['days']} days ({info['first_day']} to {info['last_day']}); "
                         f"{info['uncatalogued']} uses of skills not in the catalog, {info['other']} under names the "
                         "vendor did not report" + ("" if info["complete"] else "; only the top 25 skills a day are "
                                                    "listed, so a skill missing here is not known to be unused"))
        lines += ["", "| Skill | Claude invocations | Claude busiest-day users | Claude sessions | "
                  "Copilot interactions |", "|---|---|---|---|---|"]
        for r in card["skills"]:
            v = r.get("vendor") or {}
            cl, co = v.get("claude"), v.get("copilot")
            if not cl and not co:
                continue
            lines.append(f"| {_cell(r['name'])} | {_int(cl['invocations']) if cl else '-'} | "
                         f"{_int(cl['peak_daily_users']) if cl else '-'} | {_int(cl['sessions']) if cl else '-'} | "
                         f"{_int(co['interactions']) if co else '-'} |")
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
    if not s["runs"] and not card["sources"]["other_names"]:
        lines.append(f"usage: no skill run recorded in the last {card['window']['days']} days (add the hooks "
                     f"`skill-hall usage install claude-code` prints; also {', '.join(t for t in TOOLS if t != 'claude-code')})")
    if not card["sources"]["cost_events"]:
        lines.append("cost: not measured (run `skill-hall usage collect` and point Claude Code's telemetry at it)")
    return lines


def write_scorecard(card: dict, out_dir: Path) -> list[Path]:
    out_dir.mkdir(parents=True, exist_ok=True)
    written = []
    for name, text in (("scorecard.json", json.dumps(card, indent=2, ensure_ascii=False, allow_nan=False) + "\n"),
                       ("SCORECARD.md", render_markdown(card))):
        target = out_dir / name
        write_text_atomic(target, text)
        written.append(target)
    return written
