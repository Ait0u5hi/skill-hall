"""`skill-hall triggers`: does the agent reach for a skill on everyday requests that never name it?

A with/without eval's prompts usually call for the skill, so they cannot catch the commonest miss: the agent thinks it
can do the work itself and never loads the skill. This test runs the agent (through caliper, isolated as `skill-hall
eval` is) on a list of everyday requests that should use the skill and a few that should not, K times each, and records
only whether the skill was loaded. No judge runs and no answer is graded, so it costs one agent turn per attempt.

caliper's own `activates:` check does the observing: a task with `activates: [name]` passes when the agent loaded the
skill, one with `activates: []` when it did not (caliper's activation detector reads the agent's Skill tool calls and
reads of the skill's SKILL.md).

The record (schema skill-hall/eval@0, kind "triggers") holds counts, rates and intervals, with each prompt as a label
(T1, T2, ... for should-trigger, N1, N2, ... for should-not): never the prompt text, the answers or a path. The lines
printed name the missed prompts in full, since they come from the user's own file.
"""

from __future__ import annotations

import math
import tempfile
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path

import yaml

from . import __version__
from .evaluate import (EVAL_SCHEMA, ArmRun, Container, EvalError, _caliper_ready, _home_kind, _run_arms, _runner,
                       _sandbox, _skill_md, _front_name, check_isolation, load_spec, spec_copy)
from .usage import iso

KIND = "triggers"
MAX_PROMPTS = 100  # per set: a trigger test is meant to be cheap
Z95 = 1.959964


@dataclass
class Prompts:
    path: Path
    skill_md: Path
    skill: str
    should: list[str]
    should_not: list[str]


def _prompt_list(data: dict, key: str, path: Path) -> list[str]:
    value = data.get(key, [])
    if value is None:
        value = []
    if not isinstance(value, list) or not all(isinstance(p, str) and p.strip() for p in value):
        raise EvalError(f"{path.name}: `{key}:` must be a list of prompts (non-empty text)")
    if len(value) > MAX_PROMPTS:
        raise EvalError(f"{path.name}: `{key}:` has {len(value)} prompts; at most {MAX_PROMPTS}")
    return [p.strip() for p in value]


def load_prompts(path: Path) -> Prompts:
    """The prompt file: `skill:` (the skill's folder or SKILL.md, relative to the file), `should_trigger:` and
    `should_not_trigger:` (lists of prompts)."""
    try:
        data = yaml.safe_load(path.read_text(encoding="utf-8"))
    except (OSError, UnicodeDecodeError) as exc:
        raise EvalError(f"cannot read the prompt file {path.name}: {getattr(exc, 'strerror', None) or exc}") from None
    except (yaml.YAMLError, ValueError, RecursionError):
        raise EvalError(f"the prompt file {path.name} is not valid YAML") from None
    if not isinstance(data, dict):
        raise EvalError(f"the prompt file {path.name} must be a mapping with skill:, should_trigger: and "
                        "should_not_trigger:")
    unknown = sorted(set(data) - {"skill", "should_trigger", "should_not_trigger"})
    if unknown:
        raise EvalError(f"{path.name}: unknown key {unknown[0]!r}")
    entry = data.get("skill")
    if not isinstance(entry, str) or not entry.strip():
        raise EvalError(f"{path.name}: `skill:` names the skill's folder or its SKILL.md")
    skill_md = _skill_md(entry.strip(), path.parent)
    try:
        name = _front_name(skill_md.read_text(encoding="utf-8")) or skill_md.parent.name
    except (OSError, UnicodeDecodeError):
        raise EvalError(f"{path.name}: cannot read the skill {entry!r}") from None
    should = _prompt_list(data, "should_trigger", path)
    should_not = _prompt_list(data, "should_not_trigger", path)
    if not should:
        raise EvalError(f"{path.name}: `should_trigger:` needs at least one prompt")
    return Prompts(path=path, skill_md=skill_md, skill=name, should=should, should_not=should_not)


def labels(prompts: Prompts) -> dict[str, tuple[str, bool, str]]:
    """Task name -> (label, should trigger, prompt)."""
    out = {}
    for i, p in enumerate(prompts.should, start=1):
        out[f"T{i}"] = (f"T{i}", True, p)
    for i, p in enumerate(prompts.should_not, start=1):
        out[f"N{i}"] = (f"N{i}", False, p)
    return out


def write_spec(prompts: Prompts, folder: Path) -> Path:
    """A caliper spec in `folder`: the skill, and one task per prompt whose only check is `activates:`."""
    tasks = [{"name": name, "prompt": text, "activates": [prompts.skill] if should else []}
             for name, (_, should, text) in labels(prompts).items()]
    spec = {"skills": [str(prompts.skill_md.parent.resolve())], "user_customizations": False, "tasks": tasks}
    path = folder / "triggers.eval.yaml"
    path.write_text(yaml.safe_dump(spec, sort_keys=False, allow_unicode=True), encoding="utf-8")
    return path


def wilson(hits: int, n: int) -> tuple[float, float] | None:
    """The 95% Wilson score interval of hits/n; None when n is 0."""
    if n == 0:
        return None
    p = hits / n
    z2 = Z95 * Z95
    centre = (p + z2 / (2 * n)) / (1 + z2 / n)
    half = Z95 * math.sqrt(p * (1 - p) / n + z2 / (4 * n * n)) / (1 + z2 / n)
    return round(max(0.0, centre - half), 4), round(min(1.0, centre + half), 4)


def _set_summary(run: ArmRun, names: list[str], skill: str) -> dict:
    per = {}
    seen = loaded = 0
    for name in names:
        marks = [m for m in run.activated.get(name, []) if m is not None]
        hit = sum(1 for m in marks if skill in m)
        per[name] = {"attempts": len(marks), "loaded": hit}
        seen += len(marks)
        loaded += hit
    return {"prompts": len(names), "attempts": seen, "loaded": loaded,
            "rate": round(loaded / seen, 4) if seen else None, "interval": wilson(loaded, seen),
            "per_prompt": per}


def build_record(prompts: Prompts, run: ArmRun, k: int, caliper: str | None, now: datetime) -> dict:
    names = labels(prompts)
    should = _set_summary(run, [n for n, (_, s, _) in names.items() if s], prompts.skill)
    should_not = _set_summary(run, [n for n, (_, s, _) in names.items() if not s], prompts.skill)
    missed = [n for n, c in should["per_prompt"].items() if c["attempts"] and c["loaded"] == 0]
    partly = [n for n, c in should["per_prompt"].items() if 0 < c["loaded"] < c["attempts"]]
    false = [n for n, c in should_not["per_prompt"].items() if c["loaded"]]
    unseen = sum(1 for s in (should, should_not) for c in s["per_prompt"].values() if not c["attempts"])
    return {
        "schema": EVAL_SCHEMA, "kind": KIND,
        "tool": {"name": "skill-hall", "version": __version__},
        "generated_at": iso(now), "skill": prompts.skill, "prompts_file": prompts.path.name,
        "method": {"k": k, "judge": None, "observed_by": "caliper activates"},
        "runner": _runner(caliper, run.meta),
        "sets": {"should_trigger": should, "should_not_trigger": should_not},
        "result": {
            "trigger_rate": should["rate"], "interval": should["interval"],
            "false_trigger_rate": should_not["rate"], "false_interval": should_not["interval"],
            "prompts": len(names), "missed": missed, "partly_missed": partly, "false_triggers": false,
            "unobserved_prompts": unseen,
        },
        "cost": {"tokens": run.summary.get("tokens"), "wall_seconds": run.summary.get("wall_seconds"),
                 "attempts": run.summary.get("attempts"), "infra_errors": run.summary.get("infra_errors")},
    }


def run_triggers(prompts: Prompts, k: int, model: str | None, env: dict[str, str],
                 container: Container | None = None, now: datetime | None = None) -> dict:
    caliper, version = _caliper_ready(env, container)
    with tempfile.TemporaryDirectory(prefix="skill-hall-triggers.") as tmp:
        spec = load_spec(write_spec(prompts, Path(tmp).resolve()), prompts.skill)
        runs = _run_arms(spec, [("with", lambda work, s: spec_copy(s, s.skill_md, "with"), None)], caliper, k, model,
                         None, env, container)
    check_isolation(runs, prompts.skill)
    record = build_record(prompts, runs["with"], k, version, (now or datetime.now(timezone.utc)).replace(microsecond=0))
    record["method"]["sandbox"] = _sandbox(container)
    record["method"]["home"] = _home_kind(env)
    if not record["sets"]["should_trigger"]["attempts"]:
        raise EvalError("caliper saw no attempt it could check for a load (every attempt failed or timed out)")
    return record


def _pct(x: float | None) -> str:
    return "-" if x is None else f"{round(x * 100)}%"


def _range(pair) -> str:
    return f" (95% interval {_pct(pair[0])} to {_pct(pair[1])})" if pair else ""


def terminal_lines(record: dict, prompts: Prompts | None = None) -> list[str]:
    r = record["result"]
    s, n = record["sets"]["should_trigger"], record["sets"]["should_not_trigger"]
    text = {name: t for name, (_, _, t) in labels(prompts).items()} if prompts else {}
    lines = [f"{record['skill']}: loaded on {s['loaded']} of {s['attempts']} attempts at prompts that should use it: "
             f"{_pct(r['trigger_rate'])}{_range(r['interval'])}, over {s['prompts']} prompts, k={record['method']['k']}"]
    if n["prompts"]:
        lines.append(f"  loaded on {n['loaded']} of {n['attempts']} attempts at prompts that should not: "
                     f"{_pct(r['false_trigger_rate'])}{_range(r['false_interval'])}")
    for label, names in (("never loaded", r["missed"]), ("loaded only sometimes", r["partly_missed"]),
                         ("loaded though it should not be", r["false_triggers"])):
        for name in names:
            c = (s if name.startswith("T") else n)["per_prompt"][name]
            lines.append(f"  {label}: {name} ({c['loaded']}/{c['attempts']})"
                         + (f": {text[name][:120]}" if name in text else ""))
    if r["unobserved_prompts"]:
        lines.append(f"  {r['unobserved_prompts']} prompts had no attempt that could be checked (errors or timeouts)")
    lines.append("  Attempts at one prompt are not independent, so the intervals are narrower than they should be; "
                 "the agent saw this one skill only, where a real session lists many.")
    return lines


def trigger_cell(rec: dict | None) -> dict | None:
    """What the scorecard and the web view's measures carry of a skill's latest trigger test."""
    if rec is None:
        return None
    r = rec["result"]
    s = (rec.get("sets") or {}).get("should_trigger") or {}
    n = (rec.get("sets") or {}).get("should_not_trigger") or {}
    return {"trigger_rate": r.get("trigger_rate"), "interval": r.get("interval"),
            "false_trigger_rate": r.get("false_trigger_rate"), "false_interval": r.get("false_interval"),
            "prompts": s.get("prompts"), "negatives": n.get("prompts"), "loaded": s.get("loaded"),
            "attempts": s.get("attempts"), "missed": r.get("missed"), "false_triggers": r.get("false_triggers"),
            "k": (rec.get("method") or {}).get("k"), "evaluated_at": rec.get("generated_at"),
            "model": (rec.get("runner") or {}).get("model")}
