"""`skill-hall eval`, run as a program in a throwaway home folder, with a fake caliper and a fake judge on PATH.

The fake caliper writes results in caliper-eval's format (the fields evaluate.py reads) and records how it was called;
the fake `claude` judges by rules the tests set, so every verdict is known in advance. Nothing calls a model.
"""

from __future__ import annotations

import json
import os
import stat
import sys
import textwrap
import unittest
from pathlib import Path

from catalog_fixtures import Home

from skill_hall import evaluate as ev

FAKE_CALIPER = r'''
import json, os, sys, yaml
from pathlib import Path
args = sys.argv[1:]
assert args[0] == "run", args
spec_path = Path(args[1])
opt = {}
i = 2
while i < len(args):
    if args[i] in ("--k", "--output", "--model", "--ablate"):
        opt[args[i]] = args[i + 1]; i += 2
    else:
        opt[args[i]] = True; i += 1
spec = yaml.safe_load(spec_path.read_text())
arm = "without" if "--ablate" in opt else ("placebo" if "skill-hall-placebo" in spec_path.name else
                                          "candidate" if "skill-hall-candidate" in spec_path.name else "with")
log = Path(os.environ["FAKE_LOG"])
skills = []
for entry in spec["skills"]:
    p = (spec_path.parent / entry).resolve()
    p = p / "SKILL.md" if p.is_dir() else p
    skills.append({"path": str(p), "text": p.read_text()})
with log.open("a") as fh:
    fh.write(json.dumps({"arm": arm, "args": args, "cwd": os.getcwd(), "spec": spec_path.name, "skills": skills,
                         "telemetry": os.environ.get("CALIPER_TELEMETRY_DISABLED")}) + "\n")
skill = os.environ["FAKE_SKILL"]
leak = os.environ.get("FAKE_LEAK") == "1"
k = int(opt["--k"])
tasks = []
for t in spec["tasks"]:
    attempts = []
    for n in range(k):
        activated = [] if (arm == "without" and not leak) or os.environ.get("FAKE_NOT_LOADED") == "1" else [skill]
        outcome = ("pass" if arm == "with" or (arm == "candidate" and not (
                       t["name"] == "task 0" and (os.environ.get("FAKE_REGRESS") == "all" or
                                                  (os.environ.get("FAKE_REGRESS") == "one" and n == 0))))
                   else "task_fail")
        output = f"{arm} answer {n} to {t['name']}"
        number = int(t["name"].split()[-1])
        if arm == os.environ.get("FAKE_HANG") and number >= 5:  # hangs on the hard tasks: no answer
            outcome, output = "timeout", ""
        if arm == os.environ.get("FAKE_CHEAT") and number >= 5:
            outcome = "cheat"
        if arm == os.environ.get("FAKE_INFRA") and n == 0:
            outcome, output = "infra_error", ""
        if arm == "candidate" and os.environ.get("FAKE_SPREAD") == "1" and n == 0:
            outcome = "task_fail"  # one attempt in three fails on every task: no task is lost outright
        attempts.append({"attempt": n + 1, "output": output, "duration_seconds": 2.0,
                         "outcome": outcome,
                         "usage": {"input_tokens": 100, "output_tokens": 10, "cache_read_tokens": 0,
                                   "cache_creation_tokens": 0},
                         "transcript": [{"role": "assistant", "content": "", "tool_name": "Bash"}],
                         "activated": None if arm == "without" and not leak else activated})
    tasks.append({"task_id": t["name"], "task_name": t["name"], "prompt": t["prompt"], "attempts": attempts})
sessions = Path(os.environ.get("CLAUDE_CONFIG_DIR") or Path(os.environ["HOME"]) / ".claude") / "projects"
(sessions / f"-tmp-caliper-{arm}-grader").mkdir(parents=True, exist_ok=True)  # as caliper's grader leaves them
run = {"spec": spec_path.stem, "timestamp": "2026-12-08T00:00:00Z", "k": k, "backend": "claude-code",
       "model": "fake-model", "ablated": [opt["--ablate"]] if "--ablate" in opt else [],
       "user_customizations": os.environ.get("FAKE_CUSTOM") == "1", "cli_version": "9.9.9 (Claude Code)"}
Path(opt["--output"]).write_text(json.dumps({"run": run, "task_results": tasks, "skill_snapshots": [],
                                             "aggregate": {}}))
sys.exit(int(os.environ.get("FAKE_EXIT", "0")))
'''

# The judge: "with" answers beat the others unless FAKE_JUDGE says otherwise; two answers of the same arm tie.
FAKE_CLAUDE = r'''
import json, os, re, sys
text = sys.stdin.read()
a = re.search(r"<answer_a>\n(.*?)\n</answer_a>", text, re.S).group(1)
b = re.search(r"<answer_b>\n(.*?)\n</answer_b>", text, re.S).group(1)
prompt = re.search(r"<request>\n(.*?)\n</request>", text, re.S).group(1)
inputs = re.search(r"<inputs>\n(.*?)\n</inputs>", text, re.S).group(1)
expect = re.search(r"<expected_outcome>\n(.*?)\n</expected_outcome>", text, re.S)
if os.environ.get("FAKE_JUDGE_LOG"):
    with open(os.environ["FAKE_JUDGE_LOG"], "a") as fh:
        fh.write(json.dumps({"prompt": prompt, "inputs": inputs, "expect": expect and expect.group(1)}) + "\n")
mode = os.environ.get("FAKE_JUDGE", "with")
arm = lambda s: s.split(" ", 1)[0]
if arm(a) == arm(b):
    w = "TIE"
elif mode == "with":
    w = "A" if arm(a) == "with" else "B"
elif mode == "without":
    w = "A" if arm(a) != "with" else "B"
elif mode == "parity":  # with wins on even-numbered tasks, loses on odd ones
    n = int(re.search(r"(\d+)", prompt).group(1))
    w = ("A" if arm(a) == "with" else "B") if n % 2 == 0 else ("A" if arm(a) != "with" else "B")
elif mode == "candidate":
    w = "A" if arm(a) == "candidate" else "B"
elif mode == "first":  # always picks A: the two orders never agree
    w = "A"
if mode == "broken":
    print(json.dumps({"type": "result", "is_error": True, "result": "Authentication error"}))
else:
    print(json.dumps({"type": "result", "result": f"Thinking done.\nWINNER: {w}"}))
'''


def _script(path: Path, body: str) -> None:
    path.write_text(f"#!{sys.executable}\n" + textwrap.dedent(body), encoding="utf-8")
    path.chmod(path.stat().st_mode | stat.S_IXUSR)


class Eval(unittest.TestCase):
    def setUp(self) -> None:
        self.h = Home(self)
        self.bin = self.h.root / "bin"
        self.bin.mkdir()
        _script(self.bin / "caliper", FAKE_CALIPER)
        _script(self.bin / "claude", FAKE_CLAUDE)
        self.site = self.h.root / "site"
        self.dist(ev.CALIPER_VERSION)
        self.log = self.h.root / "caliper.log"
        self.project = self.h.home / "proj"
        self.skill = self.h.skill("proj/skills", "tidy", body="Step one. Step two. A long body about tidying.\n",
                                  files={"scripts/run.sh": "echo hi\n"})
        self.h.skill("proj/skills", "neighbour")
        self.h.skill(".claude/skills", "tidy")  # in the catalog, for the scorecard
        self.state = self.h.home / ".local" / "state" / "skill-hall"

    def dist(self, version: str) -> None:
        for old in self.site.glob("caliper_eval-*.dist-info"):
            (old / "METADATA").unlink()
            old.rmdir()
        d = self.site / f"caliper_eval-{version}.dist-info"
        d.mkdir(parents=True)
        (d / "METADATA").write_text(f"Metadata-Version: 2.1\nName: caliper-eval\nVersion: {version}\n")

    def spec(self, tasks: int = 20, skills: tuple[str, ...] = ("./skills/tidy/SKILL.md",)) -> Path:
        data = {"skills": list(skills), "user_customizations": False,
                "tasks": [{"name": f"task {i}", "prompt": f"SECRET-PROMPT number {i}", "expect": "it is tidy",
                           **({"setup": "printf 'note: SETUP-MARK' > handoff.md"} if i == 0 else {})}
                          for i in range(tasks)]}
        import yaml
        path = self.project / "tidy.eval.yaml"
        path.write_text(yaml.safe_dump(data), encoding="utf-8")
        return path

    def run_eval(self, *args: str, code: int = 0, **env: str):
        full = {"PATH": f"{self.bin}{os.pathsep}{os.environ.get('PATH', '')}", "PYTHONPATH": str(self.site),
                "FAKE_LOG": str(self.log), "FAKE_SKILL": "tidy", **env}
        done = self.h.run("eval", *args, env=full)
        self.assertEqual(done.returncode, code, done.stderr + done.stdout)
        self.done = done
        return done

    def record(self) -> dict:
        files = list((self.state / "eval" / "tidy").glob("*.json"))
        self.assertEqual(len(files), 1)
        self.raw = files[0].read_text(encoding="utf-8")
        return json.loads(self.raw)

    def calls(self) -> list[dict]:
        return [json.loads(line) for line in self.log.read_text().splitlines()]

    def test_skill_that_wins_helps_and_feeds_the_scorecard(self):
        spec = self.spec()
        self.run_eval(str(spec))
        rec = self.record()
        self.assertEqual(rec["schema"], "skill-hall/eval@0")
        self.assertEqual(rec["result"]["verdict"], "helps")
        self.assertTrue(rec["result"]["reportable"])
        self.assertEqual(rec["result"]["prompts"], 20)
        self.assertEqual(rec["result"]["win_rate"], 1.0)
        self.assertEqual(rec["result"]["vs_placebo"], "helps")
        self.assertEqual(rec["noise"]["win_rate"], 0.5, "two repeats of the same arm tie")
        self.assertEqual(rec["comparisons"]["vs_without"]["swap_agreement"], 1.0)
        self.assertEqual(rec["arms"]["with"]["success_rate"], 1.0)
        self.assertEqual(rec["arms"]["without"]["success_rate"], 0.0)
        self.assertEqual(rec["arms"]["with"]["tool_calls"], 60)
        self.assertIsNone(rec["arms"]["with"]["tool_errors"], "not measured, never zero")
        self.assertEqual(rec["runner"], {"name": "caliper-eval", "version": ev.CALIPER_VERSION,
                                         "backend": "claude-code", "model": "fake-model",
                                         "cli_version": "9.9.9 (Claude Code)"})
        self.assertEqual(rec["spec"], "tidy.eval.yaml")
        # Numbers and task names only: no prompt, answer or path.
        for leaked in ("SECRET-PROMPT", "answer 0", str(self.h.home), self.h.token):
            self.assertNotIn(leaked, self.raw)
        self.assertIn("tidy: helps against no skill", self.done.stdout)
        self.assertNotIn(str(self.h.home), self.done.stdout)

        card_done = self.h.run("scorecard", "--out", str(self.h.out))
        self.assertEqual(card_done.returncode, 0, card_done.stderr)
        card = json.loads((self.h.out / "scorecard.json").read_text(encoding="utf-8"))
        row = next(r for r in card["skills"] if r["name"] == "tidy")
        self.assertEqual(row["with_without"]["verdict"], "helps")
        self.assertEqual(card["summary"]["evaluated"], 1)
        md = (self.h.out / "SCORECARD.md").read_text(encoding="utf-8")
        self.assertIn("helps 100% [100%, 100%], 20 prompts", md)

    def test_arms_are_isolated_and_the_placebo_is_a_placebo(self):
        spec = self.spec()
        self.run_eval(str(spec), "--k", "3")
        calls = {c["arm"]: c for c in self.calls()}
        self.assertEqual(set(calls), {"with", "without", "placebo"})
        for c in calls.values():
            self.assertIn("--no-user-customizations", c["args"])
            self.assertEqual(c["telemetry"], "1")
            self.assertEqual(Path(c["cwd"]), self.project)
        self.assertEqual(calls["without"]["args"][-2:], ["--ablate", "tidy"])
        self.assertNotIn("--judge-model", calls["with"]["args"])
        real = (self.skill / "SKILL.md").read_text(encoding="utf-8")
        placebo = calls["placebo"]["skills"][0]["text"]
        self.assertEqual(len(placebo), len(real))
        self.assertTrue(placebo.startswith("---\nname: tidy\ndescription: Helps with tidy work.\n---\n"))
        self.assertNotIn("Step one", placebo)
        self.assertNotIn(str(self.skill), calls["placebo"]["skills"][0]["path"])
        self.assertEqual(sorted(p.name for p in self.project.iterdir()), ["skills", "tidy.eval.yaml"],
                         "the placebo spec is removed after the run")

    def test_judge_sees_the_task_inputs(self):
        log = self.h.root / "judge.log"
        self.run_eval(str(self.spec(tasks=2)), "--no-placebo", FAKE_JUDGE_LOG=str(log))
        seen = [json.loads(line) for line in log.read_text().splitlines()]
        with_setup = [s for s in seen if s["prompt"] == "SECRET-PROMPT number 0"]
        self.assertTrue(with_setup and all("SETUP-MARK" in s["inputs"] for s in with_setup))
        without = [s for s in seen if s["prompt"] == "SECRET-PROMPT number 1"]
        self.assertTrue(without and all(s["inputs"].startswith("None") for s in without))
        self.assertTrue(all(s["expect"] == "it is tidy" for s in seen), "the spec's expect: line, the same for both")
        self.record()
        self.assertNotIn("SETUP-MARK", self.raw, "the record never holds a task's inputs")

    def test_grader_model_goes_to_caliper(self):
        self.run_eval(str(self.spec(tasks=2)), "--no-placebo", "--grader-model", "claude-code:sonnet")
        for c in self.calls():
            i = c["args"].index("--judge-model")
            self.assertEqual(c["args"][i + 1], "claude-code:sonnet")

    def test_skill_never_loaded_gets_no_verdict(self):
        self.run_eval(str(self.spec()), "--no-placebo", FAKE_NOT_LOADED="1")
        rec = self.record()
        self.assertEqual(rec["result"]["verdict"], "not loaded")
        self.assertFalse(rec["result"]["reportable"])
        self.assertEqual(rec["result"]["activation_rate"], 0.0)
        self.assertIn("not loaded: the agent loaded it in none of the attempts", self.done.stdout)

    def test_skill_that_loses_hurts(self):
        self.run_eval(str(self.spec()), "--judge-workers", "8", FAKE_JUDGE="without")
        self.assertEqual(self.record()["result"]["verdict"], "hurts")

    def test_mixed_results_are_no_detectable_effect(self):
        rec_done = self.run_eval(str(self.spec()), FAKE_JUDGE="parity")
        rec = self.record()
        self.assertEqual(rec["result"]["verdict"], "no detectable effect")
        self.assertEqual(rec["result"]["win_rate"], 0.5)
        self.assertIn("no detectable effect", rec_done.stdout)

    def test_a_judge_that_flips_with_the_order_counts_ties(self):
        self.run_eval(str(self.spec()), FAKE_JUDGE="first")
        rec = self.record()
        self.assertEqual(rec["comparisons"]["vs_without"]["swap_agreement"], 0.0)
        self.assertEqual(rec["result"]["win_rate"], 0.5)

    def test_judge_with_no_verdicts_stops_the_run(self):
        self.run_eval(str(self.spec(tasks=3)), code=2, FAKE_JUDGE="broken")
        self.assertIn("the judge gave no verdict", self.done.stderr)
        self.assertFalse((self.state / "eval").exists())

    def test_few_prompts_are_not_reportable(self):
        self.run_eval(str(self.spec(tasks=5)))
        rec = self.record()
        self.assertFalse(rec["result"]["reportable"])
        self.assertIn("not a reportable result", self.done.stdout)

    def test_no_placebo(self):
        self.run_eval(str(self.spec()), "--no-placebo")
        rec = self.record()
        self.assertNotIn("placebo", rec["arms"])
        self.assertIsNone(rec["result"]["vs_placebo"])

    def test_without_arm_that_loads_the_skill_is_refused(self):
        self.run_eval(str(self.spec()), code=2, FAKE_LEAK="1")
        self.assertIn("the without arm loaded 'tidy'", self.done.stderr)
        self.assertFalse((self.state / "eval").exists())

    def test_customizations_loaded_is_refused(self):
        self.run_eval(str(self.spec()), code=2, FAKE_CUSTOM="1")
        self.assertIn("not isolated", self.done.stderr)

    def test_other_caliper_version_is_refused(self):
        self.dist("0.25.0")
        self.run_eval(str(self.spec()), code=2)
        self.assertIn("found 0.25.0", self.done.stderr)
        self.assertFalse(self.log.exists(), "nothing ran")

    def test_caliper_failure_stops_the_run(self):
        self.run_eval(str(self.spec()), code=2, FAKE_EXIT="2")
        self.assertIn("caliper exited 2", self.done.stderr)
        self.assertEqual(sorted(p.name for p in self.project.iterdir()), ["skills", "tidy.eval.yaml"])

    def test_several_skills_need_skill_flag(self):
        spec = self.spec(skills=("./skills/tidy/SKILL.md", "./skills/neighbour"))
        self.run_eval(str(spec), code=2)
        self.assertIn("--skill", self.done.stderr)
        self.run_eval(str(spec), "--skill", "tidy")
        self.assertEqual(self.record()["skill"], "tidy")


    def candidate(self, body: str = "Better steps.\n", name: str = "tidy") -> Path:
        d = self.h.root / "new" / "tidy"
        d.mkdir(parents=True, exist_ok=True)
        (d / "SKILL.md").write_text(f"---\nname: {name}\ndescription: Helps with tidy work.\n---\n\n{body}")
        (d / "extra.md").write_text("a reference file")
        return d / "SKILL.md"

    def candidate_record(self) -> dict:
        files = list((self.state / "eval" / "tidy").glob("*.json"))
        self.assertEqual(len(files), 1)
        return json.loads(files[0].read_text(encoding="utf-8"))

    def test_better_candidate_is_accepted(self):
        self.run_eval(str(self.spec()), "--candidate", str(self.candidate()), FAKE_JUDGE="candidate")
        rec = self.candidate_record()
        self.assertEqual(rec["kind"], "new-version")
        self.assertEqual(rec["result"]["decision"], "accept")
        self.assertEqual(rec["result"]["verdict"], "better")
        self.assertEqual(rec["regressions"], [])
        self.assertEqual(set(rec["arms"]), {"current", "candidate"})
        self.assertEqual(len(rec["versions"]["candidate_sha256"]), 64)
        calls = {c["arm"]: c for c in self.calls()}
        self.assertEqual(set(calls), {"with", "candidate"})
        self.assertIn("Better steps.", calls["candidate"]["skills"][0]["text"])
        self.assertTrue(all("--ablate" not in c["args"] for c in calls.values()))
        self.assertIn("tidy: new version accept", self.done.stdout)
        self.assertEqual(sorted(p.name for p in self.project.iterdir()), ["skills", "tidy.eval.yaml"])
        card_done = self.h.run("scorecard", "--out", str(self.h.out))
        card = json.loads((self.h.out / "scorecard.json").read_text(encoding="utf-8"))
        self.assertIsNone(next(r for r in card["skills"] if r["name"] == "tidy")["with_without"],
                          "a new-version record is not a with/without result")

    def test_candidate_that_loses_a_task_is_rejected(self):
        self.run_eval(str(self.spec()), "--candidate", str(self.candidate()), FAKE_JUDGE="candidate", FAKE_REGRESS="all")
        rec = self.candidate_record()
        self.assertEqual(rec["regressions"], ["task 0"])
        self.assertTrue(rec["result"]["decision"].startswith("reject"))
        self.assertIn("tasks lost: task 0", self.done.stdout)

    def test_one_failed_attempt_is_not_a_lost_task(self):
        self.run_eval(str(self.spec()), "--candidate", str(self.candidate()), FAKE_JUDGE="candidate", FAKE_REGRESS="one")
        rec = self.candidate_record()
        self.assertEqual(rec["regressions"], [])
        self.assertEqual(rec["result"]["decision"], "accept")

    def test_candidate_never_loaded_is_inconclusive(self):
        self.run_eval(str(self.spec()), "--candidate", str(self.candidate()), FAKE_JUDGE="candidate",
                      FAKE_NOT_LOADED="1")
        rec = self.candidate_record()
        self.assertTrue(rec["result"]["decision"].startswith("inconclusive: the agent did not load"))
        self.assertEqual(rec["result"]["activation_rate"], {"current": 0.0, "candidate": 0.0})

    def test_worse_or_unproven_candidate_is_not_accepted(self):
        self.run_eval(str(self.spec()), "--candidate", str(self.candidate()))
        self.assertEqual(self.candidate_record()["result"]["decision"], "reject: worse than the version in use")

    def test_small_better_candidate_is_inconclusive(self):
        self.run_eval(str(self.spec(tasks=5)), "--candidate", str(self.candidate()), FAKE_JUDGE="candidate")
        self.assertTrue(self.candidate_record()["result"]["decision"].startswith("inconclusive"))

    def test_candidate_that_hangs_on_hard_tasks_loses_them(self):
        self.run_eval(str(self.spec()), "--candidate", str(self.candidate()), FAKE_JUDGE="candidate",
                      FAKE_HANG="candidate")
        rec = self.candidate_record()
        self.assertEqual(rec["regressions"], [f"task {i}" for i in sorted(range(5, 20), key=str)])
        self.assertTrue(rec["result"]["decision"].startswith("reject"))
        self.assertEqual(rec["arms"]["candidate"]["no_answer"], 45)
        self.assertEqual(rec["comparisons"]["candidate_vs_current"]["losses"], 45)

    def test_candidate_that_cheats_loses_those_pairs(self):
        self.run_eval(str(self.spec()), "--candidate", str(self.candidate()), FAKE_JUDGE="candidate",
                      FAKE_CHEAT="candidate")
        rec = self.candidate_record()
        self.assertEqual(rec["comparisons"]["candidate_vs_current"]["losses"], 45)
        self.assertNotEqual(rec["result"]["decision"], "accept")

    def test_judge_alone_cannot_accept_a_lower_pass_rate(self):
        self.run_eval(str(self.spec()), "--candidate", str(self.candidate()), FAKE_JUDGE="candidate",
                      FAKE_SPREAD="1")
        rec = self.candidate_record()
        self.assertEqual(rec["regressions"], [])
        self.assertEqual(rec["pass_rate"]["status"], "worse")
        self.assertEqual(rec["result"]["decision"], "reject: passes fewer tasks than the version in use")
        self.assertIn("pass rate change", self.done.stdout)

    def test_candidate_needs_enough_repeats(self):
        self.run_eval(str(self.spec()), "--candidate", str(self.candidate()), "--k", "1", FAKE_JUDGE="candidate")
        rec = self.candidate_record()
        self.assertFalse(rec["result"]["reportable"])
        self.assertTrue(rec["result"]["decision"].startswith("inconclusive: better, but below the minimum"))

    def test_many_infrastructure_errors_are_not_reportable(self):
        self.run_eval(str(self.spec()), "--candidate", str(self.candidate()), FAKE_JUDGE="candidate",
                      FAKE_INFRA="candidate")
        rec = self.candidate_record()
        self.assertEqual(rec["arms"]["candidate"]["infra_errors"], 20)
        self.assertFalse(rec["result"]["reportable"])
        self.assertNotEqual(rec["result"]["decision"], "accept")

    def test_caliper_sessions_left_in_the_users_history_are_removed(self):
        projects = self.h.home / ".claude" / "projects"
        (projects / "-tmp-caliper-from-before").mkdir(parents=True)
        (projects / "-home-proj").mkdir()
        self.run_eval(str(self.spec()), "--candidate", str(self.candidate()), FAKE_JUDGE="candidate")
        self.assertEqual(sorted(p.name for p in projects.iterdir()), ["-home-proj", "-tmp-caliper-from-before"])

    def test_candidate_with_another_name_is_refused(self):
        self.run_eval(str(self.spec()), "--candidate", str(self.candidate(name="other")), code=2)
        self.assertIn("keeps the skill's name", self.done.stderr)


class Pieces(unittest.TestCase):
    def test_placebo_text_keeps_front_matter_and_length(self):
        text = "---\nname: x\ndescription: d\n---\n\nBody text here.\n"
        out = ev.placebo_text(text)
        self.assertEqual(len(out), len(text))
        self.assertTrue(out.startswith("---\nname: x\ndescription: d\n---\n"))
        long = "---\nname: x\n---\n" + "y" * 5000
        self.assertEqual(len(ev.placebo_text(long)), len(long))

    def test_interval_and_verdict(self):
        self.assertIsNone(ev.interval([1.0]))
        self.assertEqual(ev.verdict(None), "too few prompts")
        low, high = ev.interval([0.5, 1.0, 1.0, 1.0, 0.5, 1.0, 1.0, 1.0, 1.0, 1.0])
        self.assertGreater(low, 0.5)
        self.assertEqual(ev.verdict((low, high)), "helps")
        self.assertEqual(ev.verdict((0.1, 0.4)), "hurts")
        self.assertEqual(ev.verdict((0.4, 0.6)), "no detectable effect")
        self.assertAlmostEqual(ev.t95(40), 2.02, places=2)

    def test_judge_pair_needs_both_orders(self):
        counts = ev.PairCounts()
        ev.judge_pair(lambda p, a, b: "A" if a == "x" else "B", "q", "x", "y", counts)
        self.assertEqual((counts.wins, counts.ties), (1, 0))
        ev.judge_pair(lambda p, a, b: "A", "q", "x", "y", counts)
        self.assertEqual((counts.ties, counts.disagreements), (1, 1))
        ev.judge_pair(lambda p, a, b: "ERROR", "q", "x", "y", counts)
        self.assertEqual((counts.errors, counts.pairs), (1, 2))

    def test_no_answer_loses_without_asking_the_judge(self):
        def judge(p, a, b):
            raise AssertionError("the judge is not asked")
        self.assertEqual(ev.pair_outcome(judge, "q", None, "y"), "loss")
        self.assertEqual(ev.pair_outcome(judge, "q", "x", None), "win")
        self.assertEqual(ev.pair_outcome(judge, "q", None, None), "tie")


if __name__ == "__main__":
    unittest.main()
