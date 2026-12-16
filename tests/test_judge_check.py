"""`skill-hall judge-check`: the eval's judge measured against a person's labels."""

from __future__ import annotations

import json
import os
import unittest
from pathlib import Path

from catalog_fixtures import Home
from test_eval import FAKE_CLAUDE, FAKE_SIGN_IN, SIGN_IN_VAR, _script

from skill_hall import judge_check as jc
from skill_hall import evaluate as ev
from skill_hall.evaluate import JUDGE_PROMPT_VERSION, EvalError


class Numbers(unittest.TestCase):
    def test_wilson_interval(self):
        self.assertEqual(jc.wilson(15, 20), (0.5313, 0.8881))
        low, high = jc.wilson(20, 20)
        self.assertEqual(high, 1.0)
        self.assertGreater(low, 0.8)
        self.assertLess(jc.wilson(0, 20)[1], 0.2)
        self.assertIsNone(jc.wilson(0, 0))

    def test_kappa(self):
        self.assertEqual(jc.kappa([("A", "A"), ("B", "B"), ("tie", "tie")]), 1.0)
        self.assertEqual(jc.kappa([("A", "B"), ("B", "A")]), -1.0)
        self.assertIsNone(jc.kappa([("A", "A"), ("A", "A")]), "one label throughout: chance agreement is total")
        self.assertIsNone(jc.kappa([]))

    def test_agreement_counts_outright_opposites_and_leaves_out_no_verdicts(self):
        labels = ["A", "A", "B", "tie", "B"]
        picks = ["A", "B", "B", "A", None]
        r = jc.agreement(labels, picks)
        self.assertEqual((r["pairs"], r["agree"], r["judge_errors"]), (4, 2, 1))
        self.assertEqual((r["opposite"], r["both_picked"]), (1, 3), "a tie on either side is not an opposite pick")
        self.assertEqual(r["person"], {"A": 2, "B": 1, "tie": 1})
        self.assertFalse(r["enough"])

    def test_order_agreement_counts_pairs_whose_orders_differed(self):
        o = jc.order_agreement(["win", "disagree", "tie", "loss", "error", "disagree"])
        self.assertEqual(o, {"agreed": 3, "of": 5, "rate": 0.6}, "a pair with no verdict is left out")
        self.assertEqual(jc.order_agreement(["error"]), {"agreed": 0, "of": 0, "rate": None})

    def test_length_bias_is_read_against_the_labels(self):
        long, short = "x" * 50, "y" * 5
        pairs = [{"a": long, "b": short}, {"a": short, "b": long}, {"a": long, "b": short},
                 {"a": short, "b": long}, {"a": "same", "b": "size"}]
        labels = ["A", "A", "B", "tie", "A"]  # longer, shorter, shorter, tie, same length
        picks = ["A", "B", "A", "B", None]    # the judge took the longer answer every time
        ln = jc.length_bias(pairs, labels, picks)
        self.assertEqual(ln["judge_longer"], 1.0)
        self.assertEqual(ln["labels_longer"], round(1 / 3, 4), "a tie and a same-length pair are not counted")
        self.assertEqual(ln["label_shorter"], {"pairs": 2, "agree": 0})
        self.assertEqual(ln["label_longer"], {"pairs": 1, "agree": 1})

    def test_canaries_meet_the_labelled_better_answer(self):
        pairs = [{"request": f"r{i}", "inputs": "", "expected": "", "a": f"a{i}", "b": f"b{i}"} for i in range(6)]
        trials = jc.canary_pairs(pairs, ["tie", "B", "A", "A", "B", "A"], count=2)
        self.assertEqual(len(trials), 2 * len(jc.CANARIES))
        self.assertEqual({real for _, real, _ in trials}, {"b1", "a2"}, "tied pairs are passed over")
        self.assertEqual(jc.canary_pairs(pairs, ["A"] * 6, count=0), [])


class Command(unittest.TestCase):
    def setUp(self) -> None:
        self.h = Home(self)
        self.bin = self.h.root / "bin"
        self.bin.mkdir()
        _script(self.bin / "claude", FAKE_CLAUDE)
        self.state = self.h.home / ".local" / "state" / "skill-hall"
        self.marker = "PRIVATE-REQUEST-TEXT"

    def pairs(self, labels: list[str]) -> Path:
        path = self.h.root / "labelled.jsonl"
        # The fake judge prefers the answer that starts with "with", so it picks A on every pair here.
        path.write_text("".join(json.dumps({"request": f"{self.marker} {i}", "expected": "it is tidy",
                                            "a": "with a good answer", "b": "without a weaker one", "label": label})
                                + "\n" for i, label in enumerate(labels)), encoding="utf-8")
        return path

    def run_check(self, *args: str, code: int = 0, **env: str):
        full = {"PATH": f"{self.bin}{os.pathsep}{os.environ.get('PATH', '')}", SIGN_IN_VAR: FAKE_SIGN_IN,
                **env}
        done = self.h.run("judge-check", *args, env=full)
        self.assertEqual(done.returncode, code, done.stderr + done.stdout)
        return done

    def record(self) -> dict:
        files = list((self.state / "judge-check").glob("*.json"))
        self.assertEqual(len(files), 1)
        self.raw = files[0].read_text(encoding="utf-8")
        return json.loads(self.raw)

    def test_agreement_is_measured_and_recorded_without_the_pairs(self):
        done = self.run_check(str(self.pairs(["A"] * 15 + ["B"] * 3 + ["tie"] * 2)))
        rec = self.record()
        self.assertEqual(rec["schema"], "skill-hall/judge-check@0")
        self.assertEqual(rec["judge"]["prompt"], JUDGE_PROMPT_VERSION)
        r = rec["result"]
        self.assertEqual((r["pairs"], r["agree"], r["opposite"], r["both_picked"]), (20, 15, 3, 18))
        self.assertEqual(r["interval"], [0.5313, 0.8881])
        self.assertTrue(r["enough"])
        self.assertNotIn(self.marker, self.raw, "the record holds numbers, never the pairs")
        self.assertNotIn("tidy", self.raw)
        self.assertNotIn(str(self.h.root), self.raw)
        self.assertIn("agreed with your labels on 15 of 20 pairs: 75%", done.stdout)

    def test_bias_measures_are_recorded(self):
        done = self.run_check(str(self.pairs(["A"] * 20)))
        rec = self.record()
        self.assertEqual(rec["result"]["orders"], {"agreed": 20, "of": 20, "rate": 1.0})
        self.assertEqual(rec["result"]["length"]["labels_longer"], 0.0, "every labelled answer here is the shorter")
        self.assertEqual(rec["result"]["length"]["label_shorter"], {"pairs": 20, "agree": 20})
        self.assertEqual(rec["canaries"]["pairs"], 4 * len(jc.CANARIES))
        self.assertEqual(rec["canaries"]["canary_wins"], 0)
        self.assertTrue(rec["canaries"]["passed"])
        self.assertIn("both orders gave the same verdict on 20 of 20 pairs (100%)", done.stdout)
        self.assertIn("canaries: never preferred one in 12 trials", done.stdout)
        cell = jc.ui_check(rec)
        self.assertEqual((cell["orders_agreed"], cell["canary_wins"], cell["canary_pairs"]), (1.0, 0, 12))

    def test_a_judge_fooled_by_a_canary_says_so(self):
        done = self.run_check(str(self.pairs(["A"] * 20)), "--canaries", "1", FAKE_JUDGE_FOOLED="1")
        rec = self.record()
        self.assertEqual((rec["canaries"]["pairs"], rec["canaries"]["canary_wins"]), (3, 1))
        self.assertFalse(rec["canaries"]["passed"])
        self.assertIn("it preferred a canary answer 1 of 3 times", done.stdout)

    def test_canaries_can_be_left_out(self):
        self.run_check(str(self.pairs(["A"] * 20)), "--canaries", "0")
        self.assertNotIn("canaries", self.record())
        self.assertIn("--canaries must be 0 or more", self.run_check(str(self.pairs(["A"])), "--canaries", "-1",
                                                                       code=2).stderr)

    def test_the_calibrated_judge_is_the_default_and_default_means_claude_codes_own(self):
        self.run_check(str(self.pairs(["A"] * 3)), "--canaries", "0")
        self.assertEqual(self.record()["judge"]["model"], ev.DEFAULT_JUDGE_MODEL)
        for f in (self.state / "judge-check").glob("*.json"):
            f.unlink()
        self.run_check(str(self.pairs(["A"] * 3)), "--canaries", "0", "--judge-model", "default")
        self.assertIsNone(self.record()["judge"]["model"])

    def test_labels_from_a_model_say_so(self):
        done = self.run_check(str(self.pairs(["A"] * 20)), "--labeler-model", "stronger-model")
        rec = self.record()
        self.assertEqual(rec["labeler"], {"kind": "model", "model": "stronger-model"})
        self.assertIn("agreed with the labels of stronger-model (a model) on 20 of 20", done.stdout)
        cell = jc.ui_check(rec)
        self.assertEqual((cell["labeler"], cell["labeler_model"]), ("model", "stronger-model"))

    def test_bad_labels_are_refused(self):
        path = self.h.root / "bad.jsonl"
        path.write_text(json.dumps({"request": "r", "a": "x", "b": "y", "label": "maybe"}) + "\n")
        done = self.run_check(str(path), code=2)
        self.assertIn("'label' must be A, B or tie", done.stderr)
        path.write_text(json.dumps({"request": "r", "a": "x", "label": "A"}) + "\n")
        self.assertIn("no 'b'", self.run_check(str(path), code=2).stderr)
        self.assertFalse((self.state / "judge-check").exists())

    def test_a_broken_judge_records_nothing(self):
        done = self.run_check(str(self.pairs(["A"] * 3)), code=2, FAKE_JUDGE="broken")
        self.assertIn("no verdict on any pair", done.stderr)
        self.assertFalse((self.state / "judge-check").exists())

    def test_runs_from_a_scratch_home(self):
        log = self.h.root / "env.log"
        self.run_check(str(self.pairs(["A"])), FAKE_JUDGE_ENV_LOG=str(log))
        for line in log.read_text().splitlines():
            home = line.split("HOME=")[1].split()[0]
            self.assertFalse(Path(home).is_relative_to(self.h.home))

    def test_too_few_pairs_say_so(self):
        done = self.run_check(str(self.pairs(["A"] * 5)))
        self.assertIn("too few to lean on", done.stdout)
        self.assertFalse(self.record()["result"]["enough"])


class Matching(unittest.TestCase):
    def test_a_check_counts_only_for_the_same_judge(self):
        checks = [{"judge_model": "opus", "judge_prompt": JUDGE_PROMPT_VERSION, "generated_at": "2"},
                  {"judge_model": None, "judge_prompt": JUDGE_PROMPT_VERSION, "generated_at": "1"},
                  {"judge_model": None, "judge_prompt": "pairwise/2", "generated_at": "0"}]
        self.assertEqual(jc.matching_check(checks, None, JUDGE_PROMPT_VERSION)["generated_at"], "1")
        self.assertEqual(jc.matching_check(checks, "opus", JUDGE_PROMPT_VERSION)["generated_at"], "2")
        self.assertIsNone(jc.matching_check(checks, "sonnet", JUDGE_PROMPT_VERSION))

    def test_a_person_check_comes_before_a_newer_model_check(self):
        checks = [{"judge_model": None, "judge_prompt": "p", "generated_at": "2", "labeler": "model"},
                  {"judge_model": None, "judge_prompt": "p", "generated_at": "1", "labeler": "person"}]
        self.assertEqual(jc.matching_check(checks, None, "p")["generated_at"], "1")
        self.assertEqual(jc.matching_check(checks[:1], None, "p")["generated_at"], "2")

    def test_unreadable_records_are_skipped(self):
        h = Home(self)
        folder = h.root / "judge-check"
        folder.mkdir()
        (folder / "a.json").write_text("not json")
        (folder / "b.json").write_text(json.dumps({"schema": "other"}))
        good = jc.build_check("p.jsonl", ["A", "B"], ["A", "A"], None)
        (folder / "c.json").write_text(json.dumps(good))
        found = jc.all_checks(h.root)
        self.assertEqual(len(found), 1)
        self.assertEqual((found[0]["agree"], found[0]["pairs"]), (1, 2))
        self.assertNotIn("pairs_file", found[0])


class WebDefaultJudgeTest(unittest.TestCase):
    def test_the_web_view_names_the_evaluators_default_judge(self):
        model_js = (Path(ev.__file__).parent / "web" / "model.js").read_text(encoding="utf-8")
        self.assertIn(f'export const DEFAULT_JUDGE_MODEL = "{ev.DEFAULT_JUDGE_MODEL}";', model_js,
                      "the setup form's calibrated judge must be the model `skill-hall eval` judges with by default")


if __name__ == "__main__":
    unittest.main()
