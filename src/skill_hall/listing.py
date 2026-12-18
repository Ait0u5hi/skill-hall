"""`skill-hall listing`: an estimate of Claude Code's skill listing, the text that names each skill to the model.

What Claude Code's skills page says (https://code.claude.com/docs/en/skills, read 2026-12-18) and the env-vars page
(https://code.claude.com/docs/en/env-vars, same day):

- The listing holds every skill's name and description, with `when_to_use` appended to the description. That
  combined text is capped at 1,536 characters per skill (setting skillListingMaxDescChars).
- The whole listing gets a budget of 1% of the model's context window (setting skillListingBudgetFraction), or a
  fixed number of characters from SLASH_COMMAND_TOOL_CHAR_BUDGET; the fallback is 8,000 characters.
- When the listing overflows, descriptions are dropped starting with the skills invoked least; every name stays.
- skillOverrides, keyed by skill name: "on" (the default), "name-only", "user-invocable-only" (hidden from the
  model) and "off". It does not reach skills from marketplace plugins; those are turned on and off per plugin.
- `disable-model-invocation: true` takes the skill out of the model's context entirely.

What this module assumes, and the output says so: the budget in characters is the fraction times the context window
times 4 characters a token (which gives the documented 8,000 for a 200,000-token window), each entry costs 4
characters of punctuation beside its text, and "invoked least" means the fewest runs the usage hooks recorded in the
window, ties broken by name. Only skills on disk are counted: skills a claude.ai account supplies to a session, skills
built into Claude Code, project skills and MCP-served skills are not files here, so the real listing can be longer.
"""

from __future__ import annotations

import json
import re
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Iterable, Mapping

from . import __version__
from .catalog import tokens
from .usage import iso, within

LISTING_SCHEMA = "skill-hall/listing@0"
DOCS = "https://code.claude.com/docs/en/skills"
DESC_CAP = 1536  # characters of description + when_to_use per skill (skillListingMaxDescChars)
BUDGET_FRACTION = 0.01  # of the context window (skillListingBudgetFraction)
CONTEXT_TOKENS = 200_000  # the default window this estimate assumes; --context-tokens changes it
CHARS_PER_TOKEN = 4  # the same ratio as catalog.tokens(): bytes divided by 4
ENTRY_OVERHEAD = 4  # assumed: the punctuation around one entry ("- ", ": ", the line break)
TRIGGER_LATE = 250  # a "when to use" phrase that starts later than this many characters is flagged
OVERRIDES = ("on", "name-only", "user-invocable-only", "off")
# What turns off a skill nobody uses, by where it comes from (the skills page, "Override skill visibility" and "Remove a
# skill"; read 2026-12-18). MCP-served skills are not files here, so no row has that kind; the fix is listed for the docs
# and the web view.
FIXES = {
    "user": "Set skillOverrides to \"name-only\" or \"off\" for the ones you never use, in ~/.claude/settings.json or "
            "the /skills menu.",
    "synced": "These are copies of the signed-in claude.ai account's skills: turn the unused ones off in that account. "
              "Whether skillOverrides reaches them has not been checked.",
    "plugin": "Disable the plugin in /plugin (enabledPlugins): one plugin skill cannot be turned off alone, so weigh the "
              "skills you use against those you do not.",
    "mcp": "Turn the MCP server off in /mcp; that removes its tools as well as its skills.",
}
ESTIMATE_NOTE = ("Estimates: sizes are counted from the SKILL.md files on this machine; the budget assumes 4 characters a "
                 "token and 4 characters of punctuation per entry; \"invoked least\" is the fewest runs the usage hooks "
                 "recorded. Claude Code's own count can differ.")

# Phrases that say when to use a skill. Matched case-insensitively, anywhere in description + when_to_use.
TRIGGER = re.compile(r"\b(use (this |it |the skill )?(when|whenever|before|after|for|if)\b|triggers?\b|"
                     r"trigger with\b|when (the user|a user|you|asked)\b)", re.I)


def read_settings(home: Path) -> tuple[dict, list[str]]:
    """The listing settings in ~/.claude/settings.json: skillOverrides, skillListingBudgetFraction,
    skillListingMaxDescChars and SLASH_COMMAND_TOOL_CHAR_BUDGET from its env block. Project and managed settings
    depend on where Claude Code runs and are not read."""
    notes: list[str] = []
    path = home / ".claude" / "settings.json"
    if not path.is_file():
        return {}, notes
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, UnicodeDecodeError, ValueError) as exc:
        notes.append(f"~/.claude/settings.json could not be read ({exc.__class__.__name__}); defaults were used.")
        return {}, notes
    return (data if isinstance(data, dict) else {}), notes


def _number(value: object, low: float, high: float) -> float | None:
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        return None
    return float(value) if low < value <= high else None


def budget(settings: Mapping, env: Mapping[str, str], context_tokens: int) -> dict:
    """The listing's budget in characters, and where it came from."""
    raw = env.get("SLASH_COMMAND_TOOL_CHAR_BUDGET")
    if raw is None:
        block = settings.get("env")
        raw = block.get("SLASH_COMMAND_TOOL_CHAR_BUDGET") if isinstance(block, dict) else None
    if isinstance(raw, (str, int)) and str(raw).strip().isdigit() and int(raw) > 0:
        return {"chars": int(raw), "source": "SLASH_COMMAND_TOOL_CHAR_BUDGET", "fraction": None,
                "context_tokens": context_tokens}
    fraction = _number(settings.get("skillListingBudgetFraction"), 0, 1)
    source = "skillListingBudgetFraction" if fraction is not None else "default"
    fraction = fraction if fraction is not None else BUDGET_FRACTION
    return {"chars": int(context_tokens * fraction * CHARS_PER_TOKEN), "source": source, "fraction": fraction,
            "context_tokens": context_tokens}


def trigger_at(text: str) -> int | None:
    """Where the first "when to use" phrase starts, in characters; None when there is none."""
    found = TRIGGER.search(text)
    return found.start() if found else None


def _text(value: object) -> str:
    return value.strip() if isinstance(value, str) else ""


def _source_of(folder: dict | None) -> tuple[str, str | None]:
    """(kind, plugin key) of the folder a skill was listed from: user, synced or plugin."""
    if folder is None:
        return "user", None
    if folder.get("role") == "plugin":
        return "plugin", folder.get("plugin")
    return ("synced", None) if folder.get("role") == "synced" else ("user", None)


def listing_entries(catalog: dict) -> list[dict]:
    """One entry per name Claude Code lists from the catalog: each loaded copy, by the name it is listed as."""
    tool = next((t for t in catalog.get("agent_tools", []) if t["id"] == "claude-code"), None)
    if tool is None:
        return []
    folders = {f["path"]: f for f in tool["folders"]}
    seen: set[str] = set()
    out = []
    for inst in catalog["instances"]:
        for reach in inst["reached_by"]:
            if reach["agent_tool"] != "claude-code" or not reach["loaded"] or reach["listed_as"] in seen:
                continue
            seen.add(reach["listed_as"])
            kind, plugin = _source_of(folders.get(reach["via"]))
            front = inst.get("frontmatter") or {}
            out.append({"listed_as": reach["listed_as"], "name": inst["name"], "instance": inst["id"],
                        "source": kind, "plugin": plugin,
                        "description": _text(inst.get("description")), "when_to_use": _text(front.get("when_to_use")),
                        "disable_model_invocation": front.get("disable-model-invocation") is True})
    return sorted(out, key=lambda e: e["listed_as"])


def _runs(uses: Iterable[dict], since: datetime, now: datetime) -> tuple[dict[str, int], str | None]:
    """Claude Code runs per listed name in the window, and the time of the first Claude Code event ever read."""
    counts: dict[str, int] = {}
    first = None
    for event in uses:
        if event.get("tool") != "claude-code" or not isinstance(event.get("ts"), str):
            continue
        first = min(filter(None, (first, event["ts"])))
    for event in within((e for e in uses if e.get("tool") == "claude-code"), since, now):
        name = event.get("skill")
        if isinstance(name, str):
            counts[name] = counts.get(name, 0) + 1
    return counts, first


def build_listing(catalog: dict, settings: Mapping, env: Mapping[str, str], uses: Iterable[dict], days: int,
                  context_tokens: int = CONTEXT_TOKENS, now: datetime | None = None,
                  notes: list[str] | None = None) -> dict:
    now = (now or datetime.now(timezone.utc)).replace(microsecond=0)
    since = now - timedelta(days=days)
    uses = list(uses)
    runs, first = _runs(uses, since, now)
    plan = budget(settings, env, context_tokens)
    cap = _number(settings.get("skillListingMaxDescChars"), 0, 10**6)
    cap = int(cap) if cap is not None else DESC_CAP
    overrides = settings.get("skillOverrides") if isinstance(settings.get("skillOverrides"), dict) else {}

    entries = []
    for e in listing_entries(catalog):
        text = e["description"] + (("\n" + e["when_to_use"]) if e["when_to_use"] else "")
        override = None
        if e["source"] == "user":  # the page: matched against skill names; marketplace plugin skills are not affected
            value = overrides.get(e["name"])
            override = value if value in OVERRIDES else None
        at = trigger_at(e["description"])
        if at is None and e["when_to_use"]:
            at = len(e["description"]) + 1 + (trigger_at(e["when_to_use"]) or 0)
        if e["disable_model_invocation"]:
            state = "hidden"
            why = "disable-model-invocation: true"
        elif override in ("off", "user-invocable-only"):
            state, why = "hidden", f"skillOverrides: {override}"
        elif override == "name-only":
            state, why = "name-only", "skillOverrides: name-only"
        else:
            state, why = "full", None
        shown = text[:cap]
        warnings = []
        if state == "full" and len(text) > cap:
            warnings.append(f"description and when_to_use run to {len(text):,} characters; the listing keeps "
                            f"{cap:,}")
        if state == "full" and at is not None and at > TRIGGER_LATE:
            lost = " and falls past the cap" if at >= cap else ""
            warnings.append(f"the \"when to use\" text starts at character {at:,}{lost}; put it in the first "
                            f"{TRIGGER_LATE} so a cut description keeps it")
        entries.append({
            "listed_as": e["listed_as"], "name": e["name"], "instance": e["instance"], "source": e["source"],
            "plugin": e["plugin"], "override": override, "state": state, "why": why,
            "runs": runs.get(e["listed_as"], 0),
            "chars_full": len(e["listed_as"]) + ENTRY_OVERHEAD + len(shown),
            "chars_name": len(e["listed_as"]) + ENTRY_OVERHEAD,
            "description_chars": len(text), "capped": state == "full" and len(text) > cap,
            "trigger_at": at, "trigger_late": state == "full" and at is not None and at > TRIGGER_LATE,
            "warnings": warnings,
        })

    def size(entry: dict) -> int:
        return {"full": entry["chars_full"], "name-only": entry["chars_name"]}.get(entry["state"], 0)

    before = sum(size(x) for x in entries)
    total = before
    # Over budget: descriptions go, least-invoked first (ties by name), until the listing fits or only names are left.
    if total > plan["chars"]:
        for entry in sorted((x for x in entries if x["state"] == "full"), key=lambda x: (x["runs"], x["listed_as"])):
            if total <= plan["chars"]:
                break
            total -= entry["chars_full"] - entry["chars_name"]
            entry["state"] = "dropped"
            entry["why"] = "over budget: invoked least"
    for entry in entries:
        entry["chars_listed"] = size(entry) if entry["state"] != "dropped" else entry["chars_name"]

    counted = [x for x in entries if x["state"] != "hidden"]
    days_recorded = None
    if first is not None:
        try:
            start = datetime.fromisoformat(first.replace("Z", "+00:00"))
            days_recorded = max(0, (now - start).days)
        except ValueError:
            pass
    summary = {
        "skills": len(entries), "listed": len(counted),
        "hidden": sum(1 for x in entries if x["state"] == "hidden"),
        "name_only": sum(1 for x in entries if x["state"] == "name-only"),
        "dropped": sum(1 for x in entries if x["state"] == "dropped"),
        "capped": sum(1 for x in entries if x["capped"]),
        "trigger_late": sum(1 for x in entries if x["trigger_late"]),
        "chars_wanted": before, "chars_listed": total, "budget_chars": plan["chars"],
        "over_by": max(0, before - plan["chars"]),
        "tokens_wanted": tokens(before), "budget_tokens": tokens(plan["chars"]),
        "fits": before <= plan["chars"],
        "names_alone_over": sum(x["chars_name"] for x in counted) > plan["chars"],
    }
    usage = {"days": days, "since": iso(since), "first_event": first, "days_recorded": days_recorded,
             "runs": sum(x["runs"] for x in entries), "complete": days_recorded is not None and days_recorded >= days,
             "seen": "Runs recorded by the usage hooks on this machine only: runs on other machines or in claude.ai "
                     "are not seen (`skill-hall usage pull` totals are in the scorecard)."}
    return {
        "schema": LISTING_SCHEMA,
        "tool": {"name": "skill-hall", "version": __version__},
        "generated_at": iso(now),
        "agent_tool": "claude-code",
        "docs": DOCS,
        "estimates": ESTIMATE_NOTE,
        "budget": plan, "description_cap": cap,
        "usage": usage,
        "not_counted": ["Skills a signed-in claude.ai account supplies to a session (except synced copies on disk).",
                        "Skills built into Claude Code, project skills and MCP-served skills."],
        "notes": list(notes or []),
        "summary": summary,
        "by_source": by_source(entries, usage),
        "skills": sorted(entries, key=lambda x: (-x["runs"], x["listed_as"])),
    }


def by_source(entries: list[dict], usage: dict) -> list[dict]:
    """One row per place skills come from (your own folder, the synced claude.ai copies, each plugin): skills listed,
    skills run in the window, the characters they take, and what turns the unused ones off. "Never used" is given only
    when the usage hooks have recorded for the whole window; before that it is null, never zero."""
    complete = usage["days_recorded"] is not None and usage["days_recorded"] >= usage["days"]
    groups: dict[tuple, list[dict]] = {}
    for x in entries:
        groups.setdefault((x["source"], x["plugin"]), []).append(x)
    rows = []
    for (kind, plugin), members in groups.items():
        listed = [x for x in members if x["state"] != "hidden"]
        used = [x for x in listed if x["runs"]]
        unused = [x for x in listed if not x["runs"]]
        rows.append({
            "source": plugin.split("@", 1)[0] if kind == "plugin" and plugin else kind, "kind": kind,
            "plugin": plugin, "skills": len(members), "listed": len(listed), "used": len(used),
            "never_used": len(unused) if complete else None,
            "never_used_names": sorted(x["listed_as"] for x in unused) if complete else None,
            "chars": sum(x["chars_full"] for x in listed), "chars_unused": sum(x["chars_full"] for x in unused),
            "dropped": sum(1 for x in members if x["state"] == "dropped"),
            "fix": FIXES[kind],
        })
    return sorted(rows, key=lambda r: (-r["chars_unused"], r["source"]))


def listing_summary(listing: dict) -> dict:
    """What the web view gets: the summary, the budget and the skills that lose something, without descriptions."""
    keep = ("listed_as", "source", "plugin", "state", "why", "runs", "chars_full", "trigger_at", "warnings")
    return {"schema": listing["schema"], "estimates": listing["estimates"], "budget": listing["budget"],
            "summary": listing["summary"], "usage": listing["usage"], "by_source": listing["by_source"],
            "skills": [{k: x[k] for k in keep} for x in listing["skills"]
                       if x["state"] == "dropped" or x["warnings"]]}


def terminal_lines(listing: dict, limit: int = 15) -> list[str]:
    s = listing["summary"]
    b = listing["budget"]
    where = {"default": f"1% of a {b['context_tokens']:,}-token window",
             "skillListingBudgetFraction": f"{b['fraction']:g} of a {b['context_tokens']:,}-token window",
             "SLASH_COMMAND_TOOL_CHAR_BUDGET": "SLASH_COMMAND_TOOL_CHAR_BUDGET"}[b["source"]]
    lines = [f"Claude Code skill listing (estimate): {s['listed']} skills listed, {s['hidden']} hidden, "
             f"{s['name_only']} name only",
             f"  about {s['chars_wanted']:,} characters (~{s['tokens_wanted']:,} tokens) against a budget of "
             f"{s['budget_chars']:,} ({where})"]
    if s["fits"]:
        lines.append("  fits: every description is listed")
    else:
        lines.append(f"  over by {s['over_by']:,}: about {s['dropped']} descriptions dropped, least-invoked first"
                     + ("; even the names alone are over the budget" if s["names_alone_over"] else ""))
    dropped = [x for x in listing["skills"] if x["state"] == "dropped"]
    for x in sorted(dropped, key=lambda x: (x["runs"], x["listed_as"]))[:limit]:
        lines.append(f"    dropped  {x['listed_as']} ({x['runs']} runs)")
    if len(dropped) > limit:
        lines.append(f"    ... {len(dropped) - limit} more (--json lists them all)")
    late = [x for x in listing["skills"] if x["trigger_late"]]
    if late:
        lines.append(f"  {len(late)} skills say when to use them late (past character {TRIGGER_LATE}):")
        for x in late[:limit]:
            lines.append(f"    {x['listed_as']}: starts at {x['trigger_at']:,}")
    if s["capped"]:
        lines.append(f"  {s['capped']} skills run past the {listing['description_cap']:,}-character cap")
    rows = listing["by_source"]
    if rows:
        width = max(len(r["source"]) for r in rows + [{"source": "source"}])
        lines.append(f"  by source (last {listing['usage']['days']} days):")
        lines.append(f"    {'source'.ljust(width)}  {'listed':>6}  {'used':>4}  {'never':>5}  {'chars':>7}")
        for r in rows:
            never = "-" if r["never_used"] is None else str(r["never_used"])
            lines.append(f"    {r['source'].ljust(width)}  {r['listed']:>6}  {r['used']:>4}  {never:>5}  {r['chars']:>7,}")
        if not listing["usage"]["complete"]:
            lines.append("    never: - until the usage hooks have recorded for the whole window")
        lines.append("    " + listing["usage"]["seen"])
        for kind in dict.fromkeys(r["kind"] for r in rows if r["never_used"] or r["never_used"] is None):
            lines.append(f"    fix ({kind}): {FIXES[kind]}")
    u = listing["usage"]
    if u["first_event"] is None:
        lines.append("  no Claude Code run recorded: \"invoked least\" falls back to name order "
                     "(add the hooks `skill-hall usage install claude-code` prints)")
    elif u["days_recorded"] is not None and u["days_recorded"] < u["days"]:
        lines.append(f"  runs recorded for {u['days_recorded']} of the {u['days']} days, so the order is rough")
    lines.append("  " + listing["estimates"])
    lines.append("  Not counted: " + " ".join(listing["not_counted"]))
    for note in listing["notes"]:
        lines.append("  " + note)
    return lines


def listing_from_state(catalog: dict, home: Path, env: Mapping[str, str], state: Path, days: int,
                       context_tokens: int = CONTEXT_TOKENS, now: datetime | None = None) -> dict:
    """The estimate from this machine's settings and usage events."""
    from .usage import SCHEMA, read_events, usage_dir
    settings, notes = read_settings(home)
    return build_listing(catalog, settings, env, read_events(usage_dir(state), SCHEMA), days, context_tokens, now,
                         notes)
