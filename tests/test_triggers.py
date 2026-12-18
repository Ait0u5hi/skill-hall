"""`skill-hall triggers`, run as a program in a throwaway home folder with a fake caliper on PATH.

The fake caliper reads the spec skill-hall wrote, logs it, and reports for each attempt whether the skill was loaded,
as the test sets in FAKE_LOADS; nothing calls a model and no judge runs.
"""

from __future__ import annotations

import json
import os
import unittest

import yaml

from catalog_fixtures import Home
from test_eval import SIGN_IN_VAR, FAKE_SIGN_IN, _script

from skill_hall import evaluate as ev
from skill_hall.triggers import wilson

FAKE_CALIPER = r'''
import json, os, sys, yaml
from pathlib import Path
args = sys.argv[1:]
spec_path = Path(args[1])
k = int(args[args.index("--k") + 1])
out = Path(args[args.index("--output") + 1])
spec = yaml.safe_load(spec_path.read_text())
with open(os.environ["FAKE_LOG"], "a") as fh:
    fh.write(json.dumps({"args": args, "spec": spec, "isolated": os.environ.get("SKILL_HALL_EVAL_ISOLATED")}) + "\n")
loads = json.loads(os.environ.get("FAKE_LOADS", "{}"))
skill = os.environ["FAKE_SKILL"]
tasks = []
for t in spec["tasks"]:
    marks = loads.get(t["name"], [0] * k)
    attempts = []
    for n in range(k):
        mark = marks[n] if n < len(marks) else 0
        outcome = "infra_error" if mark == "infra" else "pass"
        attempts.append({"attempt": n + 1, "output": "an answer", "outcome": outcome, "duration_seconds": 1.0,
                         "usage": {"input_tokens": 10, "output_tokens": 2, "cache_read_tokens": 0,
                                   "cache_creation_tokens": 0}, "transcript": [],
                         "activated": [skill] if mark == 1 else []})
    tasks.append({"task_id": t["name"], "task_name": t["name"], "prompt": t["prompt"], "attempts": attempts})
run = {"spec": spec_path.stem, "timestamp": "2026-12-18T00:00:00Z", "k": k, "backend": "claude-code",
       "model": "fake-model", "ablated": [], "user_customizations": False, "cli_version": "9.9.9 (Claude Code)"}
out.write_text(json.dumps({"run": run, "task_results": tasks, "skill_snapshots": [], "aggregate": {}}))
'''


class Triggers(unittest.TestCase):
    def setUp(self) -> None:
        self.h = Home(self)
        self.bin = self.h.root / "bin"
        self.bin.mkdir()
        _script(self.bin / "caliper", FAKE_CALIPER)
        self.site = self.h.root / "site"
        d = self.site / f"caliper_eval-{ev.CALIPER_VERSION}.dist-info"
        d.mkdir(parents=True)
        (d / "METADATA").write_text(f"Metadata-Version: 2.1\nName: caliper-eval\nVersion: {ev.CALIPER_VERSION}\n")
        self.log = self.h.root / "caliper.log"
        self.h.skill("proj/skills", "tidy", description="Tidies a messy folder. Use when the user asks to tidy.")
        self.h.skill(".claude/skills", "tidy")  # in the catalog, for the scorecard
        self.state = self.h.home / ".local" / "state" / "skill-hall"

    def prompts(self, should=("PRIVATE-ONE clean up my downloads", "sort these files", "my desk folder is a mess"),
                should_not=("what is 2 + 2",), **extra) -> str:
        data = {"skill": "skills/tidy", "should_trigger": list(should), "should_not_trigger": list(should_not),
                **extra}
        path = self.h.home / "proj" / "tidy.triggers.yaml"
        path.write_text(yaml.safe_dump(data), encoding="utf-8")
        return str(path)

    def run_triggers(self, *args: str, code: int = 0, loads: dict | None = None):
        env = {"PATH": f"{self.bin}{os.pathsep}{os.environ.get('PATH', '')}", "PYTHONPATH": str(self.site),
               "FAKE_LOG": str(self.log), "FAKE_SKILL": "tidy", "FAKE_LOADS": json.dumps(loads or {}),
               SIGN_IN_VAR: FAKE_SIGN_IN}
        done = self.h.run("triggers", *args, env=env)
        self.assertEqual(done.returncode, code, done.stderr + done.stdout)
        return done

    def record(self) -> dict:
        files = list((self.state / "eval" / "tidy").glob("*.json"))
        self.assertEqual(len(files), 1)
        self.raw = files[0].read_text(encoding="utf-8")
        return json.loads(self.raw)

    def test_rates_misses_and_false_triggers(self):
        done = self.run_triggers(self.prompts(), "--k", "2",
                                 loads={"T1": [1, 1], "T2": [1, 0], "T3": [0, 0], "N1": [1, 0]})
        rec = self.record()
        self.assertEqual((rec["schema"], rec["kind"], rec["skill"]), ("skill-hall/eval@0", "triggers", "tidy"))
        r = rec["result"]
        self.assertEqual(r["trigger_rate"], 0.5)
        self.assertEqual(r["interval"], list(wilson(3, 6)))
        self.assertEqual(r["false_trigger_rate"], 0.5)
        self.assertEqual((r["missed"], r["partly_missed"], r["false_triggers"]), (["T3"], ["T2"], ["N1"]))
        self.assertIsNone(rec["method"]["judge"])
        self.assertEqual(rec["method"]["home"], "scratch")
        self.assertNotIn("PRIVATE-ONE", self.raw)  # the record keeps labels, never the prompts
        self.assertIn("never loaded: T3 (0/2): my desk folder is a mess", done.stdout)
        self.assertIn("loaded though it should not be: N1 (1/2)", done.stdout)
        self.assertIn("3 of 6 attempts", done.stdout)

    def test_the_spec_checks_loads_only_and_isolates_the_agent(self):
        self.run_triggers(self.prompts(), "--k", "3")
        call = json.loads(self.log.read_text().splitlines()[0])
        tasks = {t["name"]: t for t in call["spec"]["tasks"]}
        self.assertEqual(tasks["T1"]["activates"], ["tidy"])
        self.assertEqual(tasks["N1"]["activates"], [])
        self.assertTrue(all("expect" not in t and "assert" not in t for t in tasks.values()))  # no grader, no judge
        self.assertFalse(call["spec"]["user_customizations"])
        self.assertIn("--no-user-customizations", call["args"])
        self.assertEqual(call["isolated"], "1")
        self.assertEqual(call["args"][call["args"].index("--k") + 1], "3")

    def test_attempts_lost_to_errors_are_not_counted(self):
        self.run_triggers(self.prompts(should=("a", "b"), should_not=()), "--k", "2",
                          loads={"T1": [1, "infra"], "T2": ["infra", "infra"]})
        rec = self.record()
        s = rec["sets"]["should_trigger"]
        self.assertEqual((s["attempts"], s["loaded"], s["rate"]), (1, 1, 1.0))
        self.assertEqual(rec["result"]["unobserved_prompts"], 1)
        self.assertIsNone(rec["result"]["false_trigger_rate"])

    def test_the_scorecard_carries_the_latest_and_the_evals_list_does_not(self):
        self.run_triggers(self.prompts(), "--k", "2", loads={"T1": [1, 1]})
        done = self.h.run("scorecard", "--out", str(self.h.out))
        self.assertEqual(done.returncode, 0, done.stderr)
        card = json.loads((self.h.out / "scorecard.json").read_text(encoding="utf-8"))
        row = next(r for r in card["skills"] if r["name"] == "tidy")
        self.assertEqual(row["triggers"]["trigger_rate"], round(2 / 6, 4))
        self.assertEqual(row["triggers"]["k"], 2)
        self.assertIsNone(row["with_without"])
        from skill_hall.eval_records import all_records
        from skill_hall.scorecard import ui_measures
        self.assertEqual(all_records(self.state), [])
        catalog = {"skills": [{"name": "tidy", "agent_tools": [], "variants": [{}]}], "agent_tools": []}
        self.assertEqual(ui_measures(catalog, self.state)["skills"]["tidy"]["triggers"]["loaded"], 2)

    def test_bad_prompt_files_are_usage_errors(self):
        for data in ({"should_trigger": ["a"]}, {"skill": "skills/tidy", "should_trigger": []},
                     {"skill": "skills/tidy", "should_trigger": "a"}, {"skill": "skills/tidy", "should_trigger": ["a"],
                                                                        "extra": 1},
                     {"skill": "skills/none", "should_trigger": ["a"]}):
            path = self.h.home / "proj" / "bad.yaml"
            path.write_text(yaml.safe_dump(data), encoding="utf-8")
            done = self.run_triggers(str(path), code=2)
            self.assertIn("skill-hall triggers:", done.stderr)
        self.assertFalse((self.state / "eval").exists())
        self.run_triggers(self.prompts(), "--k", "0", code=2)


class Wilson(unittest.TestCase):
    def test_known_values(self):
        self.assertIsNone(wilson(0, 0))
        low, high = wilson(10, 10)
        self.assertEqual(high, 1.0)
        self.assertAlmostEqual(low, 0.7225, places=3)
        low, high = wilson(5, 10)
        self.assertAlmostEqual(low, 0.2366, places=3)
        self.assertAlmostEqual(high, 0.7634, places=3)


if __name__ == "__main__":
    unittest.main()
