"""The README's screenshots, taken from a made-up demo home, never from a real one.

The demo home holds a dozen skills with ordinary names, links from three agent tools, a few weeks of usage events,
cost events and with/without results, all invented here. Nothing on this machine is read. Run it with
`make readme-shots`; the pictures land in docs/assets/ and the README says they come from demo data.

  .venv-e2e/bin/python tests/e2e/readme_shots.py --skill-hall .venv/bin/skill-hall --out docs/assets
"""

from __future__ import annotations

import argparse
import base64
import json
import random
import sys
import unittest
from datetime import datetime, timedelta, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from catalog_fixtures import Home  # noqa: E402
from e2e_ui import STEADY_JS, UiProcess, Watched  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

TEAM = "team/skills"
# name, description, a few lines of body
SKILLS = {
    "release-notes": "Write release notes from merged pull requests, grouped by area, in the project's voice.",
    "sql-review": "Review SQL migrations for locking, missing indexes and irreversible changes before they merge.",
    "api-client": "Generate a typed client for an OpenAPI service and keep it in step with the spec.",
    "test-writer": "Write focused unit tests for a changed function, one behaviour per test.",
    "incident-runbook": "Walk an on-call engineer through the first fifteen minutes of an incident.",
    "pdf-forms": "Fill and check PDF forms from structured data.",
    "frontend-review": "Review a UI change for accessibility, layout shift and missing states.",
    "commit-message": "Write a commit message in the repository's convention from the staged diff.",
    "terraform-plan": "Read a Terraform plan and say in plain words what will be replaced or destroyed.",
    "data-cleanup": "Find and fix duplicate, malformed and out-of-range rows in a CSV before analysis.",
    "changelog-check": "Check that a pull request updates the changelog when it changes behaviour.",
    "dependency-bump": "Bump one dependency, read its release notes and run the affected tests.",
}
# skill -> (verdict, win rate, interval, wins, ties, losses)
RESULTS = {
    "sql-review": ("helps", 0.78, [0.67, 0.88], 15, 2, 3),
    "release-notes": ("helps", 0.69, [0.57, 0.80], 13, 2, 5),
    "test-writer": ("no detectable effect", 0.53, [0.41, 0.65], 10, 1, 9),
    "commit-message": ("hurts", 0.36, [0.25, 0.47], 6, 2, 12),
    "terraform-plan": ("helps", 0.72, [0.60, 0.83], 14, 1, 5),
}
# skill -> runs in the last 30 days
USES = {"commit-message": 41, "test-writer": 33, "sql-review": 18, "release-notes": 12, "frontend-review": 9,
        "terraform-plan": 7, "api-client": 5, "incident-runbook": 2}


class _Cleanup(unittest.TestCase):
    """Home wants a test case for its cleanups; this one runs them when the script ends."""

    def runTest(self) -> None:  # pragma: no cover
        pass


def stamp(dt: datetime) -> str:
    return dt.strftime("%Y-%m-%dT%H:%M:%SZ")


def build(h: Home) -> None:
    now = datetime.now(timezone.utc)
    rnd = random.Random(7)
    for name, desc in SKILLS.items():
        h.skill(TEAM, name, description=desc,
                body=f"# {name}\n\n1. Read what the user asked for.\n2. {desc}\n3. Say what was checked.\n")
    for name in SKILLS:
        h.link(f".claude/skills/{name}", h.home / TEAM / name)
    for name in ("release-notes", "sql-review", "test-writer", "commit-message", "api-client"):
        h.link(f".agents/skills/{name}", h.home / TEAM / name)
    for name in ("frontend-review", "test-writer"):
        h.link(f".copilot/skills/{name}", h.home / TEAM / name)
    # One fork worth fixing: Codex reads an older copy of commit-message.
    old = h.copy(h.home / TEAM / "commit-message", "old/skills/commit-message")
    (old / "SKILL.md").write_text("---\nname: commit-message\ndescription: Write a commit message.\n---\n\n"
                                  "Write a short commit message.\n", encoding="utf-8")
    (h.home / ".agents/skills/commit-message").unlink()
    h.link(".agents/skills/commit-message", old)
    h.config({"sources": [f"~/{TEAM}"]})

    state = h.home / ".local" / "state" / "skill-hall"
    for i, (skill, (verdict, rate, interval, won, tied, lost)) in enumerate(RESULTS.items()):
        scores = [1.0] * won + [0.5] * tied + [0.0] * lost
        arm = {"attempts": 60, "activated_attempts": 56, "wall_seconds": 840.0, "activation_rate": 0.93,
               "success_rate": 0.8, "tool_calls": 280, "tokens": {"input": 88000, "output": 11000}}
        comparison = {"verdict": verdict, "win_rate": rate, "interval": interval, "prompts": 20,
                      "per_prompt": {f"task-{n:02d}": v for n, v in enumerate(scores)}, "swap_agreement": 0.9}
        record = {"schema": "skill-hall/eval@0", "kind": "with-without", "skill": skill,
                  "generated_at": stamp(now - timedelta(days=1 + i * 2, hours=3)),
                  "method": {"k": 3, "min_prompts": 20, "sandbox": "container", "judge": {"model": "judge-model"}},
                  "runner": {"version": "0.26.0", "backend": "claude-code", "model": "agent-model"},
                  "arms": {"with": arm, "without": {**arm, "activated_attempts": 0}},
                  "comparisons": {"vs_without": comparison}, "noise": {"win_rate": 0.5, "interval": [0.44, 0.56]},
                  "judge_check": {"pairs": 20, "canary_wins": 0, "passed": True},
                  "result": {"verdict": verdict, "win_rate": rate, "interval": interval, "prompts": 20,
                             "reportable": True}}
        folder = state / "eval" / skill
        folder.mkdir(parents=True)
        (folder / f"run-{i + 1}.json").write_text(json.dumps(record), encoding="utf-8")

    events, costs = [], []
    for skill, n in USES.items():
        for k in range(n):
            when = now - timedelta(days=rnd.uniform(0.2, 29.5))
            ts, session = stamp(when), f"{skill}-{k}"
            by = "model" if rnd.random() < 0.7 else "user"
            failed = 1 if rnd.random() < (0.3 if skill == "commit-message" else 0.08) else 0
            events.append({"schema": "skill-use/0", "ts": ts, "skill": skill, "invoked_by": by,
                           "tool": "claude-code", "session": session})
            events.append({"schema": "skill-end/0", "ts": ts, "skill": skill, "started": ts, "invoked_by": by,
                           "tool": "claude-code", "session": session,
                           "outcome": "interrupted" if rnd.random() < 0.05 else "done",
                           "duration_ms": int(rnd.uniform(20, 240) * 1000), "tool_failures": failed,
                           "failed_tools": {"Bash": failed} if failed else {}})
            costs.append({"schema": "skill-cost/0", "ts": ts, "skill": skill, "plugin": None, "tool": "claude-code",
                          "model": "agent-model", "outcome": "ok", "status_code": None,
                          "duration_ms": int(rnd.uniform(2, 20) * 1000), "cost_usd": round(rnd.uniform(0.02, 0.4), 4),
                          "input_tokens": rnd.randint(8000, 60000), "output_tokens": rnd.randint(500, 4000),
                          "cache_read_tokens": 0, "cache_creation_tokens": 0, "session": session})
    for kind, rows in (("usage", events), ("cost", costs)):
        (state / kind).mkdir(parents=True, exist_ok=True)
        rows.sort(key=lambda e: e["ts"])
        (state / kind / "events.jsonl").write_text("".join(json.dumps(e) + "\n" for e in rows), encoding="utf-8")


SHOTS = [  # file stem, route, full page
    ("overview", "#/", False),
    ("result", "#/result/sql-review/run-1", False),
    ("scorecard", "#/scorecard", False),
    ("skill", "#/skill/commit-message", False),
    ("trends", "#/trends", False),
]


# The repository's social preview: 1280 x 640 on a solid background (GitHub's advice). GitHub's card template asks for a
# 40pt (80 px) border that may be cropped, so the name, the line and the screenshot's frame all sit inside 80..1200 x
# 80..560; only the background reaches the edge.
CARD = """<!doctype html><html><head><style>
body {{ margin: 0; width: 1280px; height: 640px; overflow: hidden; background: #09090b; color: #fafafa;
  font-family: system-ui, sans-serif; }}
.safe {{ position: absolute; left: 96px; top: 96px; width: 1088px; height: 448px; display: flex; gap: 40px;
  align-items: center; }}
.text {{ flex: 0 0 420px; }}
h1 {{ font-size: 68px; margin: 0 0 24px; letter-spacing: -2px; white-space: nowrap; }}
p {{ font-size: 32px; line-height: 1.3; margin: 0 0 28px; color: #d4d4d8; }}
.tools {{ font-size: 19px; color: #22d3ee; font-family: ui-monospace, monospace; line-height: 1.6; }}
.shot {{ flex: 1; height: 448px; overflow: hidden; border-radius: 14px; border: 1px solid #3f3f46; }}
.shot img {{ width: 900px; display: block; }}
</style></head><body><div class="safe"><div class="text"><h1>skill-hall</h1>
<p>Know which agent skills earn their place.</p>
<div class="tools">catalog &middot; usage &middot; cost<br>with/without evals<br>lint &middot; security scan</div></div>
<div class="shot"><img src="data:image/png;base64,{shot}"></div></div></body></html>"""


# The README's banner, one per colour scheme: the page's own mark (cut from the Overview screenshot, so it is the
# mark the app shows), the name, the line and what it does, on a transparent background so it sits on GitHub's own.
BANNER = """<!doctype html><html><head><style>
body {{ margin: 0; width: 1280px; height: 300px; overflow: hidden; background: transparent; color: {fg};
  font-family: system-ui, sans-serif; display: flex; align-items: center; justify-content: center; }}
.wrap {{ display: flex; align-items: center; gap: 40px; }}
.mark {{ width: 120px; height: 120px; border-radius: 26px; background-image: url(data:image/png;base64,{shot});
  background-size: 4800px auto; background-position: -61px -97px; flex: none; }}
h1 {{ font-size: 84px; margin: 0; letter-spacing: -3px; line-height: 1; }}
p {{ font-size: 30px; margin: 12px 0 14px; color: {muted}; }}
.what {{ font-size: 19px; color: {accent}; font-family: ui-monospace, monospace; }}
</style></head><body><div class="wrap"><div class="mark"></div><div><h1>skill-hall</h1>
<p>Know which agent skills earn their place.</p>
<div class="what">catalog &middot; usage &middot; cost &middot; blind with/without evals &middot; lint &middot; scan</div>
</div></div></body></html>"""
SCHEMES = {"light": {"bg": "#fafafa", "fg": "#09090b", "muted": "#52525b", "accent": "#0e7490"},
           "dark": {"bg": "#09090b", "fg": "#fafafa", "muted": "#d4d4d8", "accent": "#22d3ee"}}


def banner(browser, shot: Path, out: Path, scheme: str) -> None:
    page = browser.new_page(viewport={"width": 1280, "height": 300}, device_scale_factor=2)
    try:
        page.set_content(BANNER.format(shot=base64.b64encode(shot.read_bytes()).decode("ascii"), **SCHEMES[scheme]))
        page.wait_for_timeout(300)
        page.screenshot(path=str(out), omit_background=True)
    finally:
        page.close()


def social_card(browser, shot: Path, out: Path) -> None:
    page = browser.new_page(viewport={"width": 1280, "height": 640})
    try:
        page.set_content(CARD.format(shot=base64.b64encode(shot.read_bytes()).decode("ascii")))
        page.wait_for_timeout(300)
        page.screenshot(path=str(out))
    finally:
        page.close()


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--skill-hall", required=True)
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    case = _Cleanup()
    h = Home(case)
    try:
        build(h)
        ui = UiProcess(args.skill_hall, h.home, h.root / "cache")
        try:
            with sync_playwright() as pw:
                browser = pw.chromium.launch()
                for scheme in ("light", "dark"):
                    w = Watched(browser, {"width": 1280, "height": 800}, scheme, scale=2)
                    try:
                        # The first visit shows a welcome card; a picture of the product shows it dismissed.
                        w.go(ui.url + "#/")
                        got = w.page.get_by_role("button", name="Got it")
                        if got.count():
                            got.first.click()
                            w.page.wait_for_timeout(300)
                        for stem, route, full in SHOTS:
                            w.go(ui.url + route)
                            w.page.wait_for_timeout(400)
                            w.page.evaluate(STEADY_JS)
                            path = args.out / f"{stem}-{scheme}.png"
                            w.page.screenshot(path=str(path), full_page=full, animations="disabled", caret="hide")
                            print(f"wrote {path}", flush=True)
                        if w.errors:
                            print("page errors: " + "; ".join(w.errors[:3]), file=sys.stderr)
                            return 1
                    finally:
                        w.close()
                social_card(browser, args.out / "overview-dark.png", args.out / "social-preview.png")
                for scheme in SCHEMES:
                    banner(browser, args.out / f"overview-{scheme}.png", args.out / f"banner-{scheme}.png", scheme)
                    print(f"wrote {args.out / f'banner-{scheme}.png'}", flush=True)
                print(f"wrote {args.out / 'social-preview.png'}", flush=True)
                browser.close()
        finally:
            ui.stop()
    finally:
        case.doCleanups()
    return 0


if __name__ == "__main__":
    sys.exit(main())
