"""Kept eval records, read and shown: the newest per skill, the scorecard's and the web view's cells, and the lines
`skill-hall eval` prints. Running an eval is evaluate.py's."""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Iterable

from .evaluate import EVAL_SCHEMA, JUDGE_PROMPT_VERSION, MIN_K, MIN_PROMPTS, NOT_LOADED, eval_dir


def latest_records(state: Path, kind: str = "with-without") -> dict[str, dict]:
    """The newest record of each skill of one kind (with/without by default), by its generated_at; unreadable files
    and records of the other kind are skipped."""
    out: dict[str, dict] = {}
    keys: dict[str, tuple[str, str]] = {}
    root = eval_dir(state)
    if not root.is_dir():
        return out
    for path in root.glob("*/*.json"):
        try:
            rec = json.loads(path.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            continue
        if not isinstance(rec, dict) or rec.get("schema") != EVAL_SCHEMA or not isinstance(rec.get("skill"), str):
            continue
        if not isinstance(rec.get("result"), dict) or not isinstance(rec.get("generated_at"), str):
            continue
        if rec.get("kind", "with-without") != kind:
            continue
        key = (rec["generated_at"], path.stem)  # the stem breaks a tie: "<time>-2" was written after "<time>"
        if rec["skill"] not in keys or key > keys[rec["skill"]]:
            out[rec["skill"]], keys[rec["skill"]] = rec, key
    return out


def scorecard_cell(rec: dict | None) -> dict | None:
    """What the scorecard shows for a skill: the latest result, or None when it was never evaluated."""
    if rec is None:
        return None
    r = rec["result"]
    return {"verdict": r.get("verdict"), "win_rate": r.get("win_rate"), "interval": r.get("interval"),
            "prompts": r.get("prompts"), "reportable": r.get("reportable"), "vs_placebo": r.get("vs_placebo"),
            "evaluated_at": rec.get("generated_at"), "model": (rec.get("runner") or {}).get("model"),
            # The with arm's prompts call for the skill without naming it, so this is how often the agent picked it on
            # its own in the test: the rest are missed triggers.
            "activation_rate": r.get("activation_rate"),
            "activated_attempts": ((rec.get("arms") or {}).get("with") or {}).get("activated_attempts")}


def version_cell(rec: dict | None) -> dict | None:
    """What the web view shows of a skill's latest new-version test: its decision and the checks behind it."""
    if rec is None:
        return None
    r = rec["result"]
    held = rec.get("held_out") or {}
    return {"decision": r.get("decision"), "verdict": r.get("verdict"), "win_rate": r.get("win_rate"),
            "interval": r.get("interval"), "prompts": r.get("prompts"), "reportable": r.get("reportable"),
            "try": rec.get("try"), "evaluated_at": rec.get("generated_at"),
            "held_out": {"passed": held.get("passed"), "use": held.get("use"), "budget": held.get("budget")}
            if held.get("ran") else None,
            "judge_check": (rec.get("judge_check") or {}).get("passed"),
            "pass_rate_change": (rec.get("pass_rate") or {}).get("change"),
            "cost_flag": (rec.get("cost") or {}).get("flag")}


UI_RECORDS = 200  # eval records the local web view shows, newest first


def all_records(state: Path, limit: int = UI_RECORDS) -> list[tuple[str, dict]]:
    """Every readable with/without and new-version record, newest first, as (file stem, record); at most `limit`."""
    root = eval_dir(state)
    if not root.is_dir():
        return []
    found = []
    for path in root.glob("*/*.json"):
        try:
            rec = json.loads(path.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            continue
        if not isinstance(rec, dict) or rec.get("schema") != EVAL_SCHEMA or not isinstance(rec.get("skill"), str):
            continue
        if not isinstance(rec.get("result"), dict) or not isinstance(rec.get("generated_at"), str):
            continue
        if rec.get("kind") == "triggers":  # no judged comparison to show: the scorecard's triggers cell carries it
            continue
        found.append((path.stem, rec))
    found.sort(key=lambda item: (item[1]["generated_at"], item[0]), reverse=True)
    return found[:limit]


def _num(value: object) -> float | int | None:
    return value if isinstance(value, (int, float)) and not isinstance(value, bool) else None


def _pair(value: object) -> list[float] | None:
    if isinstance(value, list) and len(value) == 2 and all(_num(v) is not None for v in value):
        return [value[0], value[1]]
    return None


def _comparison(c: object, labels: dict[str, str]) -> dict | None:
    """One judged comparison as the web view shows it: counts, rates and intervals, and each prompt's score under its
    label (P1, P2, ...), never the task's own name."""
    if not isinstance(c, dict):
        return None
    lc = c.get("length_controlled") if isinstance(c.get("length_controlled"), dict) else {}
    per = c.get("per_prompt") if isinstance(c.get("per_prompt"), dict) else {}
    return {
        "verdict": c.get("verdict") if isinstance(c.get("verdict"), str) else None,
        "verdict_note": c.get("verdict_note") if isinstance(c.get("verdict_note"), str) else None,
        "prompts": _num(c.get("prompts")), "pairs": _num(c.get("pairs")),
        "win_rate": _num(c.get("win_rate")), "interval": _pair(c.get("interval")),
        "sign_flip_p": _pair(c.get("sign_flip_p")),
        "length_controlled": _num(lc.get("win_rate")),
        "wins": _num(c.get("wins")), "losses": _num(c.get("losses")), "ties": _num(c.get("ties")),
        "swap_agreement": _num(c.get("swap_agreement")), "judge_errors": _num(c.get("judge_errors")),
        "per_prompt": [{"label": labels[t], "score": _num(v)} for t, v in per.items() if t in labels],
    }


_ARM_KEYS = ("attempts", "usable", "success_rate", "wall_seconds", "tool_calls", "tool_errors", "activation_rate",
             "activated_attempts", "infra_errors", "no_answer", "spec_leaks")


_ISO_SECONDS = re.compile(r"\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z")


def ui_record(stem: str, rec: dict) -> dict:
    """What the local web view shows of one eval record: verdicts, rates, intervals, counts, checks and the method's
    settings. Tasks appear as P1, P2, ... (in the order of their names), and no spec name, path, prompt or answer is
    kept: a person may share a screenshot of this page."""
    comparisons = rec.get("comparisons") if isinstance(rec.get("comparisons"), dict) else {}
    names = sorted({t for c in comparisons.values() if isinstance(c, dict)
                    for t in (c.get("per_prompt") or {}) if isinstance(t, str)})
    names = sorted(set(names) | {t for t in rec.get("regressions") or [] if isinstance(t, str)})
    labels = {t: f"P{i + 1}" for i, t in enumerate(names)}
    method = rec.get("method") if isinstance(rec.get("method"), dict) else {}
    judge = method.get("judge") if isinstance(method.get("judge"), dict) else {}
    runner = rec.get("runner") if isinstance(rec.get("runner"), dict) else {}
    jc = rec.get("judge_check") if isinstance(rec.get("judge_check"), dict) else {}
    arms = {}
    for arm, s in (rec.get("arms") or {}).items():
        if not isinstance(s, dict):
            continue
        tokens = s.get("tokens") if isinstance(s.get("tokens"), dict) else None
        arms[arm] = {**{k: _num(s.get(k)) for k in _ARM_KEYS},
                     "tokens": sum(v for v in tokens.values() if _num(v) is not None) if tokens else None}
    result = rec["result"]
    out = {
        "id": stem,
        "kind": rec.get("kind", "with-without"),
        "skill": rec["skill"],
        "generated_at": rec["generated_at"],
        "method": {"k": _num(method.get("k")), "min_prompts": _num(method.get("min_prompts")),
                   "sandbox": method.get("sandbox") if method.get("sandbox") in ("container", "host") else None,
                   "home": method.get("home") if method.get("home") in ("scratch", "user") else None,
                   "judge_model": judge.get("model") if isinstance(judge.get("model"), str) else None,
                   # False when an older judge prompt judged this record: its verdict may differ from today's judge's.
                   "judge_current": judge.get("prompt") == JUDGE_PROMPT_VERSION
                   if isinstance(judge.get("prompt"), str) else None,
                   "max_dev_tries": _num(method.get("max_dev_tries")),
                   "answers_from": method.get("answers_from") if isinstance(method.get("answers_from"), str)
                   and _ISO_SECONDS.fullmatch(method["answers_from"]) else None},
        "runner": {k: runner.get(k) if isinstance(runner.get(k), str) else None
                   for k in ("version", "backend", "model")},
        "arms": arms,
        "comparisons": {k: _comparison(v, labels) for k, v in comparisons.items()},
        "noise": _comparison(rec.get("noise"), labels),
        "judge_check": {"pairs": _num(jc.get("pairs")), "canary_wins": _num(jc.get("canary_wins")),
                        "passed": jc.get("passed") if isinstance(jc.get("passed"), bool) else None} if jc else None,
        "result": {
            "verdict": result.get("verdict") if isinstance(result.get("verdict"), str) else None,
            "decision": result.get("decision") if isinstance(result.get("decision"), str) else None,
            "reportable": result.get("reportable") if isinstance(result.get("reportable"), bool) else None,
            "not_reportable_because": [w for w in result.get("not_reportable_because") or [] if isinstance(w, str)],
            "win_rate": _num(result.get("win_rate")), "interval": _pair(result.get("interval")),
            "prompts": _num(result.get("prompts")),
            "vs_placebo": result.get("vs_placebo") if isinstance(result.get("vs_placebo"), str) else None,
        },
    }
    if out["kind"] == "new-version":
        pr = rec.get("pass_rate") if isinstance(rec.get("pass_rate"), dict) else {}
        cost = rec.get("cost") if isinstance(rec.get("cost"), dict) else {}
        held = rec.get("held_out") if isinstance(rec.get("held_out"), dict) else {}
        versions = rec.get("versions") if isinstance(rec.get("versions"), dict) else {}
        folder = versions.get("candidate_folder_sha256")
        out.update({
            "try": _num(rec.get("try")),
            "regressions": [labels[t] for t in rec.get("regressions") or [] if t in labels],
            "pass_rate": {"tasks": _num(pr.get("tasks")), "change": _num(pr.get("change")),
                          "interval": _pair(pr.get("interval")), "margin": _num(pr.get("margin")),
                          "status": pr.get("status") if isinstance(pr.get("status"), str) else None},
            "cost": {"tokens_ratio": _num(cost.get("tokens_ratio")), "wall_ratio": _num(cost.get("wall_ratio")),
                     "flag": cost.get("flag") if isinstance(cost.get("flag"), bool) else None},
            "held_out": {"ran": held.get("ran") is True, "passed": held.get("passed") if held.get("ran") else None,
                         "use": _num(held.get("use")), "budget": _num(held.get("budget"))},
            "candidate_folder": folder[:10] if isinstance(folder, str) and re.fullmatch(r"[0-9a-f]{64}", folder)
            else None,
        })
    return out


def _pct(x: float | None) -> str:
    return "-" if x is None else f"{round(x * 100)}%"


def cell_text(cell: dict | None) -> str:
    if cell is None:
        return "-"
    ci = cell.get("interval")
    text = f"{cell['verdict']} {_pct(cell.get('win_rate'))}"
    if ci:
        text += f" [{_pct(ci[0])}, {_pct(ci[1])}]"
    text += f", {cell.get('prompts')} prompts"
    if not cell.get("reportable"):
        text += " (below the minimum)"
    return text


def terminal_lines(record: dict) -> list[str]:
    res = record["result"]
    lines = [f"{record['skill']}: {res['verdict']} against no skill: win rate {_pct(res['win_rate'])}"
             + (f", 95% interval {_pct(res['interval'][0])} to {_pct(res['interval'][1])}" if res["interval"] else "")
             + f", over {res['prompts']} prompts"]
    if res["verdict"] == NOT_LOADED:
        lines[0] = (f"{record['skill']}: {NOT_LOADED}: the agent loaded it in none of the attempts, so the arms ran the "
                    f"same agent (win rate {_pct(res['win_rate'])} over {res['prompts']} prompts). Make the prompts "
                    "call for the skill, or check its description")
    if record["method"].get("answers_from"):
        lines.append(f"  judged again: the answers of the eval of {record['method']['answers_from']}; no agent ran")
    placebo = record["comparisons"].get("vs_placebo")
    if placebo:
        lines.append(f"  against the placebo: {placebo['verdict']}, win rate {_pct(placebo['win_rate'])}")
    noise = record["noise"]
    lines.append(f"  noise band (with against with): win rate {_pct(noise['win_rate'])}"
                 + (f", {_pct(noise['interval'][0])} to {_pct(noise['interval'][1])}" if noise["interval"] else ""))
    main = record["comparisons"]["vs_without"]
    if main.get("verdict_note"):
        lines.append(f"  no verdict: {main['verdict_note']}")
    lc = (main.get("length_controlled") or {}).get("win_rate")
    if lc is not None:
        lines.append(f"  length-controlled win rate {_pct(lc)}")
    jc = record.get("judge_check") or {}
    if jc and not jc.get("passed"):
        lines.append(f"  judge check failed: it preferred a canary answer {jc['canary_wins']} of {jc['pairs']} times; "
                     "the result is not reportable")
    leaks = sum(s.get("spec_leaks", 0) for s in record["arms"].values())
    if leaks:
        lines.append(f"  {leaks} attempts held the spec's expected outcomes: the agent read the spec")
    agree = record["comparisons"]["vs_without"]["swap_agreement"]
    lines.append(f"  judge agreed with itself across orders on {_pct(agree)} of pairs")
    for arm, s in record["arms"].items():
        tok = s["tokens"]
        tok_text = "-" if tok is None else f"{sum(tok.values()):,}"
        lines.append(f"  {arm:<8} success {_pct(s['success_rate'])}  tokens {tok_text}  wall {s['wall_seconds']} s  "
                     f"tool calls {s['tool_calls']}  attempts {s['attempts']}")
    if not res["reportable"]:
        why = res.get("not_reportable_because") or [f"a reportable result needs at least {MIN_PROMPTS} prompts and k >= {MIN_K} (docs/eval.md)"]
        lines.append(f"  not a reportable result: {'; '.join(why)}")
    return lines


def candidate_lines(record: dict) -> list[str]:
    res = record["result"]
    lines = [f"{record['skill']}: new version {res['decision']}",
             f"  candidate against the version in use: {res['verdict']}, win rate {_pct(res['win_rate'])}"
             + (f", 95% interval {_pct(res['interval'][0])} to {_pct(res['interval'][1])}" if res["interval"] else "")
             + f", over {res['prompts']} prompts"]
    if record["regressions"]:
        lines.append(f"  tasks lost: {', '.join(record['regressions'])}")
    pr = record.get("pass_rate") or {}
    if pr.get("change") is not None:
        lines.append(f"  pass rate change (caliper's grading): {pr['change'] * 100:+.0f} points, 95% interval "
                     f"{pr['interval'][0] * 100:+.0f} to {pr['interval'][1] * 100:+.0f}, over {pr['tasks']} tasks")
    comp = record["comparisons"]["candidate_vs_current"]
    lc = (comp.get("length_controlled") or {}).get("win_rate")
    if lc is not None:
        lines.append(f"  length-controlled win rate {_pct(lc)}; sign-flip p {comp['sign_flip_p'][0]}"
                     if comp.get("sign_flip_p") else f"  length-controlled win rate {_pct(lc)}")
    if comp.get("verdict_note"):
        lines.append(f"  no verdict: {comp['verdict_note']}")
    jc = record.get("judge_check") or {}
    if jc and not jc.get("passed"):
        lines.append(f"  judge check failed: it preferred a canary answer {jc['canary_wins']} of {jc['pairs']} times")
    leaks = sum(s.get("spec_leaks", 0) for s in record["arms"].values())
    if leaks:
        lines.append(f"  {leaks} attempts held the spec's expected outcomes: the agent read the spec")
    held = record.get("held_out") or {}
    if held.get("ran"):
        lines.append(f"  held-out confirmation: {'passed' if held['passed'] else 'failed'} "
                     f"(use {held['use']} of {held['budget']})")
    cost = record.get("cost") or {}
    if cost.get("flag"):
        lines.append(f"  warning: the candidate used {cost.get('tokens_ratio')}x the tokens and "
                     f"{cost.get('wall_ratio')}x the time of the version in use")
    noise = record["noise"]
    lines.append(f"  noise band (version in use against itself): win rate {_pct(noise['win_rate'])}")
    for arm, s in record["arms"].items():
        tok = s["tokens"]
        lines.append(f"  {arm:<9} success {_pct(s['success_rate'])}  tokens "
                     f"{'-' if tok is None else format(sum(tok.values()), ',')}  wall {s['wall_seconds']} s")
    return lines


def records_for(skills: Iterable[str], state: Path) -> dict[str, dict | None]:
    latest = latest_records(state)
    return {name: scorecard_cell(latest.get(name)) for name in skills}
