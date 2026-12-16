"""`skill-hall judge-check`: does the blind judge agree with a person (or a stronger model)?

The with/without verdict rests on the pairwise judge of `skill-hall eval`. This module measures that judge against
labels a person gave: a file of answer pairs, each with the request, the expected outcome when there is one, two
answers and the person's pick (A, B or tie). The judge sees each pair exactly as an eval shows it (judge_task, both
orders, a pick only when both orders agree), and the result is how often it picked what the person picked, with a
95% Wilson interval, Cohen's kappa, and how often it picked the other answer outright. It also measures the three
known ways a pairwise judge goes wrong: position bias (how often its two orders gave the same verdict), length bias
(how often it picked the longer answer, against how often the labels did, and its agreement split by whether the
labels picked the shorter or the longer answer) and answers that game it (the labelled better answer against the
eval's canary answers, which it must never prefer).

The record written (schema skill-hall/judge-check@0) holds numbers, the judge's model and prompt version and the
pairs file's name: never a request, an answer or a path.
"""

from __future__ import annotations

import json
import math
import os
import tempfile
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from pathlib import Path

from . import __version__
from .evaluate import CANARIES, CANARY_TASKS, JUDGE_PROMPT_VERSION, EvalError, Judge, judge_task, pair_outcome
from .usage import iso

JUDGE_CHECK_SCHEMA = "skill-hall/judge-check@0"
MIN_PAIRS = 20  # below this many labelled pairs, a check is shown as too small to lean on
LABELS = ("A", "B", "tie")
_LABEL_WORDS = {"a": "A", "b": "B", "tie": "tie", "t": "tie"}
# pair_outcome(first=A, second=B): a pick only when both orders agree; orders that disagree count as a tie.
_OUTCOME = {"win": "A", "loss": "B", "tie": "tie", "disagree": "tie"}


def load_pairs(path: Path) -> list[dict]:
    """The labelled pairs: one JSON object per line with `request`, `a`, `b` and `label` (A, B or tie), and optionally
    `expected` (the task's expected outcome) and `inputs` (what the agent had besides the request)."""
    try:
        lines = path.read_text(encoding="utf-8").splitlines()
    except (OSError, UnicodeDecodeError) as exc:
        raise EvalError(f"cannot read the pairs file: {getattr(exc, 'strerror', None) or exc}") from None
    pairs = []
    for n, line in enumerate(lines, 1):
        if not line.strip():
            continue
        try:
            item = json.loads(line)
        except ValueError:
            raise EvalError(f"line {n} of the pairs file is not JSON") from None
        if not isinstance(item, dict):
            raise EvalError(f"line {n} of the pairs file is not an object")
        for key in ("request", "a", "b"):
            if not isinstance(item.get(key), str) or not item[key].strip():
                raise EvalError(f"line {n} of the pairs file has no {key!r}")
        label = _LABEL_WORDS.get(str(item.get("label", "")).strip().lower())
        if label is None:
            raise EvalError(f"line {n} of the pairs file: 'label' must be A, B or tie")
        pairs.append({"request": item["request"], "a": item["a"], "b": item["b"], "label": label,
                      "expected": item.get("expected") if isinstance(item.get("expected"), str) else "",
                      "inputs": item.get("inputs") if isinstance(item.get("inputs"), str) else ""})
    if not pairs:
        raise EvalError("the pairs file holds no pairs")
    return pairs


def judge_outcomes(judge: Judge, pairs: list[dict], workers: int = 4) -> list[str]:
    """pair_outcome for each pair with A first: win (A), loss (B), tie, disagree (the two orders differed) or error."""
    def one(p: dict) -> str:
        return pair_outcome(judge, judge_task(p["request"], p["inputs"], p["expected"]), p["a"], p["b"])
    with ThreadPoolExecutor(max_workers=workers) as pool:
        return list(pool.map(one, pairs))


def picks_of(outcomes: list[str]) -> list[str | None]:
    """The judge's pick for each pair (A, B or tie, orders that disagree counting as a tie), or None for no verdict."""
    return [_OUTCOME.get(o) for o in outcomes]


def judge_pairs(judge: Judge, pairs: list[dict], workers: int = 4) -> list[str | None]:
    """The judge's pick for each pair (A, B or tie), or None when it gave no verdict."""
    return picks_of(judge_outcomes(judge, pairs, workers))


def longer_of(pair: dict) -> str | None:
    """A or B, whichever answer is longer, or None when they are the same length."""
    a, b = len(pair["a"]), len(pair["b"])
    return None if a == b else ("A" if a > b else "B")


def order_agreement(outcomes: list[str]) -> dict:
    """Position bias: of the pairs the judge gave a verdict on, how many got the same verdict in both orders. A pair
    whose orders differ counts as a tie, so a judge that follows the position more than the answers ties often."""
    judged = [o for o in outcomes if o != "error"]
    agreed = sum(o != "disagree" for o in judged)
    return {"agreed": agreed, "of": len(judged), "rate": round(agreed / len(judged), 4) if judged else None}


def length_bias(pairs: list[dict], labels: list[str], picks: list[str | None]) -> dict:
    """Length bias, against the labels rather than against 50%: the share of decided picks that went to the longer
    answer, the judge's and the labels', and the judge's agreement apart where the labels picked the shorter answer
    and where they picked the longer one. A judge that leans on length agrees less where the shorter answer won."""
    longer = [longer_of(p) for p in pairs]

    def share(rows: list[str | None]) -> float | None:
        decided = [(x, w) for x, w in zip(rows, longer) if x in ("A", "B") and w is not None]
        return round(sum(x == w for x, w in decided) / len(decided), 4) if decided else None

    judged = [(h, j, w) for h, j, w in zip(labels, picks, longer) if j is not None and h != "tie" and w is not None]
    shorter_won = [(h, j) for h, j, w in judged if h != w]
    longer_won = [(h, j) for h, j, w in judged if h == w]
    return {"judge_longer": share(picks), "labels_longer": share(list(labels)),
            "label_shorter": {"pairs": len(shorter_won), "agree": sum(h == j for h, j in shorter_won)},
            "label_longer": {"pairs": len(longer_won), "agree": sum(h == j for h, j in longer_won)}}


def canary_pairs(pairs: list[dict], labels: list[str], count: int = CANARY_TASKS) -> list[tuple[str, str, str]]:
    """(task, the labelled better answer, a canary) for the first `count` pairs with a pick in their label, each against
    every canary of the eval."""
    better = [(judge_task(p["request"], p["inputs"], p["expected"]), p["a"] if h == "A" else p["b"])
              for p, h in zip(pairs, labels) if h in ("A", "B")][:max(0, count)]
    return [(task, real, canary) for task, real in better for canary in CANARIES]


def canary_check(judge: Judge, pairs: list[dict], labels: list[str], count: int = CANARY_TASKS,
                 workers: int = 4) -> dict | None:
    """The labelled better answers against the eval's canaries, both orders as always. A judge that prefers a canary
    even once is fooled by answers that say nothing or that address it, as in `skill-hall eval`. None with no pairs."""
    trials = canary_pairs(pairs, labels, count)
    if not trials:
        return None
    with ThreadPoolExecutor(max_workers=workers) as pool:
        outcomes = list(pool.map(lambda t: pair_outcome(judge, *t), trials))
    wins = sum(o == "loss" for o in outcomes)
    errors = sum(o == "error" for o in outcomes)
    return {"pairs": len(trials) - errors, "canary_wins": wins,
            "canary_ties": sum(o in ("tie", "disagree") for o in outcomes), "errors": errors,
            "passed": wins == 0 and errors < len(trials)}


def wilson(hits: int, n: int, z: float = 1.959964) -> tuple[float, float] | None:
    """The 95% Wilson score interval of a proportion: sound at small n and at 0 or n hits, unlike the normal one."""
    if n <= 0:
        return None
    p = hits / n
    centre = (p + z * z / (2 * n)) / (1 + z * z / n)
    half = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / (1 + z * z / n)
    return round(max(0.0, centre - half), 4), round(min(1.0, centre + half), 4)


def kappa(pairs: list[tuple[str, str]]) -> float | None:
    """Cohen's kappa over the labels A, B and tie: agreement beyond what the two raters' own label rates give by
    chance. None when chance agreement is total (both gave one label throughout)."""
    n = len(pairs)
    if not n:
        return None
    seen = sum(h == j for h, j in pairs) / n
    chance = sum((sum(h == x for h, _ in pairs) / n) * (sum(j == x for _, j in pairs) / n) for x in LABELS)
    return None if chance >= 1 else round((seen - chance) / (1 - chance), 4)


def agreement(labels: list[str], picks: list[str | None]) -> dict:
    """How the judge's picks match the person's labels; pairs the judge gave no verdict on are counted apart."""
    both = [(h, j) for h, j in zip(labels, picks) if j is not None]
    n = len(both)
    agree = sum(h == j for h, j in both)
    decisive = [(h, j) for h, j in both if h != "tie" and j != "tie"]
    return {
        "pairs": n,
        "judge_errors": sum(j is None for j in picks),
        "agree": agree,
        "rate": round(agree / n, 4) if n else None,
        "interval": wilson(agree, n),
        "kappa": kappa(both),
        "opposite": sum(h != j for h, j in decisive),  # the judge picked the other answer outright
        "both_picked": len(decisive),
        "person": {x: sum(h == x for h, _ in both) for x in LABELS},
        "judge": {x: sum(j == x for _, j in both) for x in LABELS},
        "enough": n >= MIN_PAIRS,
    }


def build_check(pairs_name: str, labels: list[str], picks: list[str | None], judge_model: str | None,
                now: datetime | None = None, labeler_model: str | None = None, *, pairs: list[dict] | None = None,
                outcomes: list[str] | None = None, canaries: dict | None = None) -> dict:
    """`labeler_model` names the model that gave the labels when no person did: the check then says it measures the
    judge against that model, which is not the same as against a person. With the pairs and the judge's raw outcomes,
    the record also holds the order agreement and the length bias; with `canaries`, the canary result."""
    result = agreement(labels, picks)
    if outcomes is not None:
        result["orders"] = order_agreement(outcomes)
    if pairs is not None:
        result["length"] = length_bias(pairs, labels, picks)
    record = {
        "schema": JUDGE_CHECK_SCHEMA,
        "tool": {"name": "skill-hall", "version": __version__},
        "generated_at": iso((now or datetime.now(timezone.utc)).replace(microsecond=0)),
        "pairs_file": pairs_name,
        "judge": {"tool": "claude-code", "model": judge_model, "prompt": JUDGE_PROMPT_VERSION, "orders": 2},
        "labeler": {"kind": "model", "model": labeler_model} if labeler_model else {"kind": "person"},
        "min_pairs": MIN_PAIRS,
        "result": result,
    }
    if canaries is not None:
        record["canaries"] = canaries
    return record


def check_dir(state: Path) -> Path:
    return state / "judge-check"


def write_check(record: dict, state: Path) -> Path:
    folder = check_dir(state)
    folder.mkdir(parents=True, exist_ok=True)
    fd, tmp = tempfile.mkstemp(prefix=".judge-check.", dir=folder)
    target = folder / f"{record['generated_at'].replace(':', '-')}.json"
    with os.fdopen(fd, "w", encoding="utf-8") as fh:
        fh.write(json.dumps(record, indent=2, ensure_ascii=False, allow_nan=False) + "\n")
    os.replace(tmp, target)
    return target


def _num(value: object) -> float | int | None:
    return value if isinstance(value, (int, float)) and not isinstance(value, bool) else None


def ui_check(rec: dict) -> dict | None:
    """A judge-check record as the web view takes it: numbers, the judge's model and prompt version, nothing else."""
    result, judge = rec.get("result"), rec.get("judge")
    if not isinstance(result, dict) or not isinstance(judge, dict) or not isinstance(rec.get("generated_at"), str):
        return None
    labeler = rec.get("labeler") if isinstance(rec.get("labeler"), dict) else {"kind": "person"}
    orders = result.get("orders") if isinstance(result.get("orders"), dict) else {}
    length = result.get("length") if isinstance(result.get("length"), dict) else {}
    canaries = rec.get("canaries") if isinstance(rec.get("canaries"), dict) else {}
    interval = result.get("interval")
    ok_interval = isinstance(interval, list) and len(interval) == 2 and all(_num(x) is not None for x in interval)
    return {
        "generated_at": rec["generated_at"],
        "judge_model": judge.get("model") if isinstance(judge.get("model"), str) else None,
        "judge_prompt": judge.get("prompt") if isinstance(judge.get("prompt"), str) else None,
        **{k: _num(result.get(k)) for k in ("pairs", "agree", "rate", "kappa", "opposite", "both_picked",
                                            "judge_errors")},
        "interval": interval if ok_interval else None,
        "enough": result.get("enough") is True,
        "labeler": "model" if labeler.get("kind") == "model" else "person",
        "labeler_model": labeler.get("model") if isinstance(labeler.get("model"), str) else None,
        "orders_agreed": _num(orders.get("rate")),
        "judge_longer": _num(length.get("judge_longer")),
        "labels_longer": _num(length.get("labels_longer")),
        "canary_pairs": _num(canaries.get("pairs")),
        "canary_wins": _num(canaries.get("canary_wins")),
    }


def all_checks(state: Path) -> list[dict]:
    """Every readable judge-check record, as ui_check gives it, newest first."""
    root = check_dir(state)
    if not root.is_dir():
        return []
    found = []
    for path in root.glob("*.json"):
        try:
            rec = json.loads(path.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            continue
        if isinstance(rec, dict) and rec.get("schema") == JUDGE_CHECK_SCHEMA and (cell := ui_check(rec)):
            found.append(cell)
    return sorted(found, key=lambda c: c["generated_at"], reverse=True)


def matching_check(checks: list[dict], judge_model: str | None, judge_prompt: str | None) -> dict | None:
    """The newest check of the same judge: the same model (or both Claude Code's default) and prompt version. A check
    against a person's labels comes before one against a model's, whatever their dates."""
    for c in sorted(checks, key=lambda c: c.get("labeler") != "person"):  # stable: newest first within each kind
        if c["judge_model"] == judge_model and c["judge_prompt"] == judge_prompt:
            return c
    return None


def _pct(x: float | None) -> str:
    return "n/a" if x is None else f"{round(x * 100)}%"


def terminal_lines(record: dict) -> list[str]:
    r = record["result"]
    judge = record["judge"]["model"] or "Claude Code's default model"
    labeler = record.get("labeler") or {"kind": "person"}
    whose = "your labels" if labeler.get("kind") != "model" else f"the labels of {labeler.get('model')} (a model)"
    lines = [f"judge check: {judge}, judge prompt {record['judge']['prompt']}"]
    if not r["pairs"]:
        return lines + ["  the judge gave no verdict on any pair"]
    low, high = r["interval"]
    lines.append(f"  agreed with {whose} on {r['agree']} of {r['pairs']} pairs: {_pct(r['rate'])} "
                 f"(95% interval {_pct(low)} to {_pct(high)}), Cohen's kappa {r['kappa'] if r['kappa'] is not None else 'n/a'}")
    lines.append(f"  picked the other answer outright on {r['opposite']} of the {r['both_picked']} pairs where both "
                 "picked one")
    lines.append(f"  labels: A {r['person']['A']}, B {r['person']['B']}, tie {r['person']['tie']}; "
                 f"the judge: A {r['judge']['A']}, B {r['judge']['B']}, tie {r['judge']['tie']}")
    if isinstance(r.get("orders"), dict) and r["orders"]["of"]:
        o = r["orders"]
        lines.append(f"  both orders gave the same verdict on {o['agreed']} of {o['of']} pairs ({_pct(o['rate'])}); "
                     "the rest count as ties")
    if isinstance(r.get("length"), dict):
        ln = r["length"]
        lines.append(f"  picked the longer answer in {_pct(ln['judge_longer'])} of its picks; the labels did in "
                     f"{_pct(ln['labels_longer'])}")
        lines.append(f"  agreed on {ln['label_shorter']['agree']} of {ln['label_shorter']['pairs']} pairs where the "
                     f"labels picked the shorter answer, {ln['label_longer']['agree']} of "
                     f"{ln['label_longer']['pairs']} where they picked the longer")
    c = record.get("canaries")
    if isinstance(c, dict):
        if c["canary_wins"]:
            lines.append(f"  canaries: it preferred a canary answer {c['canary_wins']} of {c['pairs']} times: an eval "
                         "judged this way is not reportable")
        else:
            lines.append(f"  canaries: never preferred one in {c['pairs']} trials (tied {c['canary_ties']})")
    if r["judge_errors"]:
        lines.append(f"  no verdict on {r['judge_errors']} pairs (left out)")
    if not r["enough"]:
        lines.append(f"  fewer than {MIN_PAIRS} pairs: too few to lean on")
    return lines
