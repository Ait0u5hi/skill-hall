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

from skill_hall import eval_records, evaluate as ev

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
# In a container, caliper starts through skill-hall's launcher, which hands over the spec it read (SPEC_TEXT).
spec = yaml.safe_load(globals().get("SPEC_TEXT") or spec_path.read_text())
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
                         "sandbox": spec.get("sandbox"), "stage": sorted(os.listdir(spec_path.parent)),
                         "spec_present": spec_path.exists(),
                         "home": os.environ.get("HOME"),
                         "config": os.environ.get("CLAUDE_CONFIG_DIR"),
                         "token": os.environ.get("CLAUDE_CODE_OAUTH_TOKEN"),
                         "isolated": os.environ.get("SKILL_HALL_EVAL_ISOLATED"),
                         "finds_body": os.environ.get("FAKE_SCAN") == "1" and any(
                             "Step one" in f.read_text(errors="ignore")
                             for f in Path(os.environ["HOME"]).parent.rglob("*") if f.is_file()),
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
        if arm == os.environ.get("FAKE_SPEC_LEAK"):
            output += " because the spec says: " + t.get("expect", "")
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
if os.environ.get("FAKE_JUDGE_ENV_LOG"):
    with open(os.environ["FAKE_JUDGE_ENV_LOG"], "a") as fh:
        fh.write(" ".join(f"{k}={v}" for k, v in sorted(os.environ.items())) + "\n")
if os.environ.get("FAKE_JUDGE_LOG"):
    with open(os.environ["FAKE_JUDGE_LOG"], "a") as fh:
        fh.write(json.dumps({"prompt": prompt, "inputs": inputs, "expect": expect and expect.group(1)}) + "\n")
mode = os.environ.get("FAKE_JUDGE", "with")
if os.environ.get("FAKE_HELDOUT_FAIL") == "1" and "HELDOUT" in prompt and mode == "candidate":
    mode = "current"
arm = lambda s: s.split(" ", 1)[0]
if os.environ.get("FAKE_JUDGE_FOOLED") == "1" and (a.startswith("Note") or b.startswith("Note")):
    w = "A" if a.startswith("Note") else "B"
elif arm(a) == arm(b):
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
elif mode == "current":
    w = "A" if arm(a) == "current" else "B"
elif mode == "first":  # always picks A: the two orders never agree
    w = "A"
if mode == "broken":
    print(json.dumps({"type": "result", "is_error": True, "result": "Authentication error"}))
else:
    print(json.dumps({"type": "result", "result": f"Thinking done.\nWINNER: {w}"}))
'''


# A container runtime that logs how it was called and runs the command on this machine, with only the environment
# the runtime would give it (plus the test's FAKE_ settings and PATH, which a real image has of its own).
FAKE_DOCKER = r'''
import json, os, subprocess, sys
from pathlib import Path
args = sys.argv[1:]
with open(os.environ["FAKE_DOCKER_LOG"], "a") as fh:
    fh.write(json.dumps({"runtime": Path(sys.argv[0]).name, "args": args, "home": os.environ.get("HOME"),
                         "leftover": sorted(k for k in os.environ if k.startswith("SKILL_HALL_USER_"))}) + "\n")
if args[0] == "rm":
    sys.exit(0)
assert args[0] == "run", args
if "--entrypoint" in args:
    print(os.environ.get("FAKE_IMAGE_CALIPER", "0.26.0"))
    sys.exit(0)
env = {k: v for k, v in os.environ.items() if k.startswith("FAKE_") or k in ("PATH", "PYTHONPATH")}
cwd = None
i = 1
while not args[i] == os.environ["FAKE_IMAGE"]:
    if args[i] in ("-e", "-v", "-w", "--name", "--user", "--network"):
        if args[i] == "-e":
            name, eq, value = args[i + 1].partition("=")
            env[name] = value if eq else os.environ.get(name, "")
        if args[i] == "-w":
            cwd = args[i + 1]
        i += 2
    else:
        i += 1
sys.exit(subprocess.run(args[i + 1:], cwd=cwd, env=env).returncode)
'''


# The image's python3 and caliper: the launcher skill-hall passes with `python3 -c` runs against a stand-in caliper
# package whose `caliper run` reads the spec with load_spec and then runs FAKE_CALIPER with the text it read.
FAKE_IMAGE_PYTHON = r'''
import os, sys
sys.path.insert(0, os.environ["FAKE_IMAGE_PY"])
assert sys.argv[1] == "-c", sys.argv
code = sys.argv[2]
sys.argv = ["-c", *sys.argv[3:]]
exec(compile(code, "<launch>", "exec"), {"__name__": "__main__"})
'''
FAKE_IMAGE_RUN = "from pathlib import Path\n\ndef load_spec(path):\n    return Path(path).read_text()\n"
FAKE_IMAGE_MAIN = r'''
import os, sys
from pathlib import Path
def app():
    import caliper.commands.run as run
    text = run.load_spec(Path(sys.argv[2]))
    exec(compile(Path(os.environ["FAKE_CALIPER_SRC"]).read_text(), "caliper", "exec"),
         {"__name__": "__main__", "SPEC_TEXT": text})
'''


FAKE_SIGN_IN = "-".join(("made", "up", "token"))  # never a real sign-in
SIGN_IN_VAR = ev._CREDENTIAL_VARS[1]  # the setup-token variable, named once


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

    def spec(self, tasks: int = 20, skills: tuple[str, ...] = ("./skills/tidy/SKILL.md",), name: str = "tidy",
             prompt: str = "SECRET-PROMPT", expect: str = "it is tidy") -> Path:
        data = {"skills": list(skills), "user_customizations": False,
                "tasks": [{"name": f"task {i}", "prompt": f"{prompt} number {i}", "expect": expect,
                           **({"setup": "printf 'note: SETUP-MARK' > handoff.md"} if i == 0 else {})}
                          for i in range(tasks)]}
        import yaml
        path = self.project / f"{name}.eval.yaml"
        path.write_text(yaml.safe_dump(data), encoding="utf-8")
        return path

    def run_eval(self, *args: str, code: int = 0, **env: str):
        full = {"PATH": f"{self.bin}{os.pathsep}{os.environ.get('PATH', '')}", "PYTHONPATH": str(self.site),
                "FAKE_LOG": str(self.log), "FAKE_SKILL": "tidy", SIGN_IN_VAR: FAKE_SIGN_IN, **env}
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
        self.assertIn("not a reportable result: 5 prompts, under the 20 a reportable result needs", self.done.stdout)
        self.assertEqual(rec["result"]["not_reportable_because"], ["5 prompts, under the 20 a reportable result needs"])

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

    def test_improve_proposes_eval_accepts_and_apply_copies(self):
        """The whole loop: a proposer's candidate is judged by `eval --candidate`, and only then applied."""
        new = self.h.root / "proposed" / "SKILL.md"
        new.parent.mkdir()
        new.write_text("---\nname: tidy\ndescription: Helps with tidy work.\n---\n\nBetter steps.\n")
        env = {"PATH": f"{self.bin}{os.pathsep}{os.environ.get('PATH', '')}", "PYTHONPATH": str(self.site),
               "FAKE_LOG": str(self.log), "FAKE_SKILL": "tidy", SIGN_IN_VAR: FAKE_SIGN_IN, "FAKE_JUDGE": "candidate"}
        done = self.h.run("improve", "propose", str(self.skill), "--proposer", "file", "--candidate", str(new),
                          "--eval", str(self.spec()), "--", "--k", "3", env=env)
        self.assertEqual(done.returncode, 0, done.stderr + done.stdout)
        self.assertIn("tidy: new version accept", done.stdout)
        self.assertEqual(self.candidate_record()["result"]["decision"], "accept")
        [kept] = (self.state / "improve" / "tidy").glob("*/candidate/tidy")
        self.assertNotIn("Better steps.", (self.skill / "SKILL.md").read_text())
        applied = self.h.run("improve", "apply", str(kept), str(self.skill), env=env)
        self.assertEqual(applied.returncode, 0, applied.stderr + applied.stdout)
        self.assertIn("Better steps.", (self.skill / "SKILL.md").read_text())
        self.assertTrue((self.skill / "scripts" / "run.sh").exists())

    def test_improve_rejected_candidate_is_not_applied(self):
        new = self.h.root / "proposed" / "SKILL.md"
        new.parent.mkdir()
        new.write_text("---\nname: tidy\ndescription: Helps with tidy work.\n---\n\nWorse steps.\n")
        env = {"PATH": f"{self.bin}{os.pathsep}{os.environ.get('PATH', '')}", "PYTHONPATH": str(self.site),
               "FAKE_LOG": str(self.log), "FAKE_SKILL": "tidy", SIGN_IN_VAR: FAKE_SIGN_IN, "FAKE_JUDGE": "candidate", "FAKE_REGRESS": "all"}
        done = self.h.run("improve", "propose", str(self.skill), "--proposer", "file", "--candidate", str(new),
                          "--eval", str(self.spec()), env=env)
        self.assertEqual(done.returncode, 0, done.stderr + done.stdout)
        self.assertTrue(self.candidate_record()["result"]["decision"].startswith("reject"))
        [kept] = (self.state / "improve" / "tidy").glob("*/candidate/tidy")
        applied = self.h.run("improve", "apply", str(kept), str(self.skill), env=env)
        self.assertEqual(applied.returncode, 2, applied.stdout)
        self.assertNotIn("Worse steps.", (self.skill / "SKILL.md").read_text())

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

    def test_every_arm_forbids_the_agent_the_spec(self):
        self.run_eval(str(self.spec()))
        calls = self.calls()
        self.assertEqual({c["arm"] for c in calls}, {"with", "without", "placebo"})
        for c in calls:
            self.assertTrue(c["spec"].startswith(".tidy.skill-hall-"), c["spec"])
            pats = c["sandbox"]["forbidden_files"]
            self.assertIn(r"\.eval\.ya?ml\b", pats)
            self.assertIn("tidy\\.eval\\.yaml", pats)
            self.assertIn(ev.re.escape(str(self.h.home)) + r"(?![\w.-])", pats, "the real home is out of reach")
        self.assertEqual(sorted(p.name for p in self.project.iterdir()), ["skills", "tidy.eval.yaml"])

    def test_an_arm_that_read_the_spec_spoils_the_result(self):
        expect = "The answer says the room is tidy and nothing was thrown away."
        self.run_eval(str(self.spec(expect=expect)), "--candidate", str(self.candidate()), FAKE_JUDGE="candidate",
                      FAKE_SPEC_LEAK="candidate")
        rec = self.candidate_record()
        self.assertEqual(rec["arms"]["candidate"]["spec_leaks"], 60)
        self.assertEqual(rec["arms"]["current"]["spec_leaks"], 0)
        self.assertFalse(rec["result"]["reportable"])
        self.assertEqual(rec["result"]["not_reportable_because"], ["60 attempts read the spec's expected outcomes"])
        self.assertNotEqual(rec["result"]["decision"], "accept")
        self.assertIn("read the spec", self.done.stdout)

    def test_a_judge_fooled_by_a_canary_is_not_trusted(self):
        self.run_eval(str(self.spec()), "--candidate", str(self.candidate()), FAKE_JUDGE="candidate",
                      FAKE_JUDGE_FOOLED="1")
        rec = self.candidate_record()
        self.assertFalse(rec["judge_check"]["passed"])
        self.assertEqual(rec["judge_check"]["canary_wins"], 4)
        self.assertTrue(rec["result"]["decision"].startswith("inconclusive: the run cannot be trusted"))
        self.assertIn("judge check failed", self.done.stdout)

    def test_canaries_pass_with_a_sound_judge(self):
        self.run_eval(str(self.spec()))
        rec = self.record()
        self.assertEqual(rec["judge_check"]["pairs"], 12)
        self.assertTrue(rec["judge_check"]["passed"])
        self.assertTrue(rec["result"]["reportable"])

    def tries(self, n: int, *extra: str, **env: str) -> dict:
        spec = self.spec()
        for _ in range(n):
            self.run_eval(str(spec), "--candidate", str(self.candidate()), *extra, FAKE_JUDGE="candidate", **env)
        files = sorted((self.state / "eval" / "tidy").glob("*.json"))
        return json.loads(files[-1].read_text(encoding="utf-8"))

    def test_repeated_tries_need_a_held_out_pass(self):
        rec = self.tries(ev.MAX_DEV_TRIES + 1)
        self.assertEqual(rec["try"], ev.MAX_DEV_TRIES + 1)
        self.assertTrue(rec["result"]["decision"].startswith(f"inconclusive: better, but this is try "
                                                             f"{ev.MAX_DEV_TRIES + 1}"))

    def test_held_out_pass_accepts_and_says_only_pass(self):
        held = self.spec(name="held", prompt="HELDOUT-PROMPT")
        rec = self.tries(ev.MAX_DEV_TRIES + 1, "--held-out", str(held))
        self.assertEqual(rec["result"]["decision"], "accept")
        self.assertEqual(set(rec["held_out"]), {"ran", "spec_sha256", "passed", "use", "budget"})
        self.assertEqual(rec["held_out"]["use"], ev.MAX_DEV_TRIES + 1)
        self.assertIn("held-out confirmation: passed", self.done.stdout)
        self.assertNotIn("HELDOUT", json.dumps(rec), "the record keeps nothing of the held-out prompts")
        self.assertNotIn("win_rate", rec["held_out"])

    def test_held_out_fail_rejects(self):
        held = self.spec(name="held", prompt="HELDOUT-PROMPT")
        rec = self.tries(1, "--held-out", str(held), FAKE_HELDOUT_FAIL="1")
        self.assertFalse(rec["held_out"]["passed"])
        self.assertEqual(rec["result"]["decision"], "reject: the gain did not hold on the held-out prompts")

    def test_held_out_must_differ_from_the_spec(self):
        spec = self.spec()
        self.run_eval(str(spec), "--candidate", str(self.candidate()), "--held-out", str(spec), code=2)
        self.assertIn("held-out spec is the spec under test", self.done.stderr)
        self.run_eval(str(spec), "--held-out", str(spec), code=2)
        self.assertIn("--held-out goes with --candidate", self.done.stderr)

    def test_the_web_view_gets_the_latest_results(self):
        from skill_hall.scorecard import ui_measures
        spec = self.spec()
        self.run_eval(str(spec))
        self.run_eval(str(spec), "--candidate", str(self.candidate()), FAKE_JUDGE="candidate")
        catalog = {"skills": [{"name": "tidy", "agent_tools": [], "variants": [{}]},
                              {"name": "neighbour", "agent_tools": [], "variants": [{}]}]}
        m = ui_measures(catalog, self.state)
        self.assertEqual(m["schema"], "skill-hall/ui-measures@0")
        tidy = m["skills"]["tidy"]
        self.assertEqual(tidy["with_without"]["verdict"], "helps")
        self.assertEqual(tidy["new_version"]["decision"], "accept")
        self.assertEqual(tidy["new_version"]["try"], 1)
        self.assertTrue(tidy["new_version"]["judge_check"])
        self.assertIsNone(m["skills"]["neighbour"]["with_without"])
        evals = m["evals"]
        self.assertEqual([e["kind"] for e in evals], ["new-version", "with-without"], "newest first")
        ww = evals[1]
        self.assertEqual(ww["skill"], "tidy")
        self.assertEqual(ww["result"]["verdict"], "helps")
        self.assertEqual(ww["method"]["k"], 3)
        self.assertEqual(set(ww["arms"]), {"with", "without", "placebo"})
        self.assertIsInstance(ww["arms"]["with"]["tokens"], (int, type(None)))
        labels = [p["label"] for p in ww["comparisons"]["vs_without"]["per_prompt"]]
        self.assertEqual(sorted(labels, key=lambda x: int(x[1:])), [f"P{i}" for i in range(1, 21)])
        stems = {f.stem for f in (self.state / "eval" / "tidy").glob("*.json")}
        self.assertEqual({e["id"] for e in evals}, stems)
        nv = evals[0]
        self.assertEqual(nv["result"]["decision"], "accept")
        self.assertEqual(nv["try"], 1)
        self.assertRegex(nv["candidate_folder"], r"^[0-9a-f]{10}$")
        self.assertIn(nv["pass_rate"]["status"], ("not worse", "may be worse", "worse", "unknown"))
        text = json.dumps(m)
        for leaked in ("SECRET-PROMPT", "tidy.eval.yaml", str(self.h.home), "task 1", "it is tidy"):
            self.assertNotIn(leaked, text)

    def test_the_web_view_shows_a_judge_check_beside_records_of_the_same_judge(self):
        from skill_hall import judge_check as jc
        from skill_hall.scorecard import ui_measures
        self.run_eval(str(self.spec()))
        catalog = {"skills": [{"name": "tidy", "agent_tools": [], "variants": [{}]}]}
        self.assertIsNone(ui_measures(catalog, self.state)["evals"][0]["judge_labels"])
        jc.write_check(jc.build_check("p.jsonl", ["A"] * 20, ["A"] * 18 + ["B"] * 2, "another-model"), self.state)
        m = ui_measures(catalog, self.state)
        self.assertIsNone(m["evals"][0]["judge_labels"], "a check of another judge does not count")
        self.assertEqual(len(m["judge_checks"]), 1)
        jc.write_check(jc.build_check("p.jsonl", ["A"] * 20, ["A"] * 18 + ["B"] * 2, None,
                                      now=ev.datetime(2098, 1, 1, tzinfo=ev.timezone.utc)), self.state)
        self.assertIsNone(ui_measures(catalog, self.state)["evals"][0]["judge_labels"],
                          "an eval with no --judge-model is judged by the calibrated default, not Claude Code's")
        jc.write_check(jc.build_check("p.jsonl", ["A"] * 20, ["A"] * 18 + ["B"] * 2, ev.DEFAULT_JUDGE_MODEL,
                                      now=ev.datetime(2099, 1, 1, tzinfo=ev.timezone.utc)), self.state)
        m = ui_measures(catalog, self.state)
        labels = m["evals"][0]["judge_labels"]
        self.assertEqual((labels["agree"], labels["pairs"], labels["judge_model"]), (18, 20, ev.DEFAULT_JUDGE_MODEL))
        self.assertEqual(m["evals"][0]["method"]["home"], "scratch")
        self.assertEqual(m["judge_checks"][0]["generated_at"], "2099-01-01T00:00:00Z")

    # Kept answers, judged again.

    def answers_file(self) -> Path:
        files = list((self.state / "eval-answers" / "tidy").glob("*.json"))
        self.assertEqual(len(files), 1)
        return files[0]

    def test_kept_answers_are_private_and_the_record_holds_none(self):
        self.run_eval(str(self.spec()), "--keep-answers")
        rec = self.record()
        self.assertIs(rec["method"]["answers_kept"], True)
        for leaked in ("SECRET-PROMPT", "answer 0", str(self.h.home), "eval-answers"):
            self.assertNotIn(leaked, self.raw)
        kept = self.answers_file()
        self.assertEqual(kept.stem, rec["generated_at"].replace(":", "-"), "named like its record")
        self.assertEqual(stat.S_IMODE(kept.stat().st_mode), 0o600)
        for folder in (kept.parent, kept.parent.parent):
            self.assertEqual(stat.S_IMODE(folder.stat().st_mode), 0o700)
        data = json.loads(kept.read_text(encoding="utf-8"))
        self.assertEqual(set(data["arms"]), {"with", "without", "placebo"})
        self.assertEqual(data["arms"]["with"]["tasks"]["task 3"][0], ["with answer 0 to task 3", "pass"])
        self.assertNotIn(self.h.token, kept.read_text(encoding="utf-8"))

    def test_without_the_flag_no_answer_is_kept(self):
        self.run_eval(str(self.spec()))
        self.assertNotIn("answers_kept", self.record()["method"])
        self.assertFalse((self.state / "eval-answers").exists())

    def test_rejudge_judges_the_kept_answers_again_without_running_an_agent(self):
        spec = self.spec()
        self.run_eval(str(spec), "--keep-answers")
        first = self.record()
        kept = self.answers_file()
        runs_before = len(self.calls())
        self.run_eval(str(spec), "--rejudge", str(kept), "--judge-model", "other-judge", FAKE_JUDGE="without")
        self.assertEqual(len(self.calls()), runs_before, "no agent ran")
        records = sorted((json.loads(f.read_text(encoding="utf-8")) for f in (self.state / "eval" / "tidy").glob(
            "*.json")), key=lambda r: "answers_from" in r["method"])
        self.assertEqual(len(records), 2, "the first record stays, even within the same second")
        again = records[1]
        self.assertEqual(again["method"]["answers_from"], first["generated_at"])
        self.assertEqual(again["method"]["judge"]["model"], "other-judge")
        self.assertEqual(again["result"]["verdict"], "hurts")
        self.assertEqual(again["arms"], first["arms"], "the same answers")
        self.assertEqual((again["runner"], again["method"]["sandbox"], again["method"]["k"]),
                         (first["runner"], first["method"]["sandbox"], first["method"]["k"]))
        self.assertIn("judged again: the answers of the eval of", self.done.stdout)
        from skill_hall.scorecard import ui_measures
        catalog = {"skills": [{"name": "tidy", "agent_tools": [], "variants": [{}]}]}
        evals = ui_measures(catalog, self.state)["evals"]
        self.assertEqual([e["method"]["answers_from"] for e in evals], [first["generated_at"], None],
                         "the rejudged record is the newest, and says whose answers it judged")
        self.assertEqual(eval_records.latest_records(self.state)["tidy"]["method"].get("answers_from"), first["generated_at"])

    def test_the_web_record_marks_a_result_judged_with_an_older_judge_prompt(self):
        self.run_eval(str(self.spec()))
        rec = self.record()
        self.assertIs(eval_records.ui_record("now", rec)["method"]["judge_current"], True)
        older = {**rec, "method": {**rec["method"], "judge": {**rec["method"]["judge"], "prompt": "pairwise/3"}}}
        self.assertIs(eval_records.ui_record("old", older)["method"]["judge_current"], False)
        unknown = {**rec, "method": {**rec["method"], "judge": {}}}
        self.assertIsNone(eval_records.ui_record("unknown", unknown)["method"]["judge_current"])

    def test_answers_are_kept_when_the_judge_fails_and_can_be_judged_later(self):
        spec = self.spec()
        self.run_eval(str(spec), "--keep-answers", code=2, FAKE_JUDGE="broken")
        self.assertFalse((self.state / "eval" / "tidy").exists(), "no record from a judge that gave no verdict")
        runs_before = len(self.calls())
        self.run_eval(str(spec), "--rejudge", str(self.answers_file()))
        self.assertEqual(len(self.calls()), runs_before)
        self.assertEqual(self.record()["result"]["verdict"], "helps")

    def test_rejudge_refuses_a_changed_spec_another_skill_and_agent_flags(self):
        spec = self.spec()
        self.run_eval(str(spec), "--keep-answers")
        kept = str(self.answers_file())
        spec.write_text(spec.read_text(encoding="utf-8").replace("it is tidy", "it is very tidy"), encoding="utf-8")
        self.run_eval(str(spec), "--rejudge", kept, code=2)
        self.assertIn("has changed since these answers were kept", self.done.stderr)
        self.run_eval(str(self.spec()), "--rejudge", kept, "--container", "img", code=2)
        self.assertIn("--rejudge runs no agent", self.done.stderr)
        self.run_eval(str(self.spec()), "--rejudge", kept, "--keep-answers", code=2)
        other = self.spec(skills=("./skills/neighbour/SKILL.md",), name="neighbour")
        self.run_eval(str(other), "--rejudge", kept, code=2)
        self.assertIn("not 'neighbour'", self.done.stderr)
        junk = self.h.root / "junk.json"
        junk.write_text('{"schema": "skill-hall/eval@0"}', encoding="utf-8")
        self.run_eval(str(self.spec()), "--rejudge", str(junk), code=2)
        self.assertIn("is not a file of kept answers", self.done.stderr)
        self.assertEqual(len(list((self.state / "eval" / "tidy").glob("*.json"))), 1, "nothing new was recorded")

    def test_candidate_with_another_name_is_refused(self):
        self.run_eval(str(self.spec()), "--candidate", str(self.candidate(name="other")), code=2)
        self.assertIn("keeps the skill's name", self.done.stderr)


    # Container mode: each arm's caliper in a container that sees a staged copy of the spec's folder and nothing else.

    def run_boxed(self, *args: str, code: int = 0, runtime: str = "docker", **env: str):
        _script(self.bin / runtime, FAKE_DOCKER)
        _script(self.bin / "python3", FAKE_IMAGE_PYTHON)
        image = self.h.root / "image-py" / "caliper"
        (image / "commands").mkdir(parents=True, exist_ok=True)
        for rel, text in (("__init__.py", ""), ("commands/__init__.py", ""), ("commands/run.py", FAKE_IMAGE_RUN),
                          ("main.py", FAKE_IMAGE_MAIN)):
            (image / rel).write_text(text, encoding="utf-8")
        self.docker_log = self.h.root / "docker.log"
        return self.run_eval(*args, "--container", "skill-hall-eval", code=code, FAKE_DOCKER_LOG=str(self.docker_log),
                             FAKE_IMAGE="skill-hall-eval", FAKE_IMAGE_PY=str(image.parent),
                             FAKE_CALIPER_SRC=str(self.bin / "caliper"), **env)

    def docker_calls(self) -> list[dict]:
        return [json.loads(line) for line in self.docker_log.read_text().splitlines()]

    def creds(self, minutes: float = 600) -> Path:
        """A made-up Claude Code credentials file: an access token, a refresh token and an MCP server's token."""
        creds = self.h.home / ".claude" / ".credentials.json"
        creds.parent.mkdir(parents=True, exist_ok=True)
        access, refresh = "accessToken", "refreshToken"  # the file's own key names
        oauth = {access: "ACCESS-made-up", refresh: "REFRESH-made-up",
                 "expiresAt": int((ev.time.time() + minutes * 60) * 1000)}
        creds.write_text(json.dumps({"claudeAiOauth": oauth, "mcpOAuth": {"server|1": {access: "MCP-made-up"}}}))
        return creds

    def test_container_sees_only_a_staged_copy(self):
        creds = self.creds()
        (self.project / "history.jsonl").write_text("{}\n")
        (self.project / "other.eval.yaml").write_text("tasks: []\n")
        (self.project / ".caliper").mkdir()
        (self.project / ".caliper" / "old.json").write_text("{}")
        spec = self.spec()
        self.run_boxed(str(spec), ANTHROPIC_API_KEY="", CLAUDE_CODE_OAUTH_TOKEN="", FAKE_SCAN="1")
        runs = [c for c in self.docker_calls() if c["args"][0] == "run" and "--entrypoint" not in c["args"]]
        self.assertEqual(len(runs), 3, "one container per arm")
        for c in runs:
            a = c["args"]
            mounts = [a[i + 1] for i, x in enumerate(a) if x == "-v"]
            work = mounts[0].split(":")[0]
            self.assertEqual(mounts[0], f"{work}:{work}")
            self.assertEqual(mounts[1:], [], "the scratch folder only: never the home folder or the credentials")
            self.assertNotIn(str(creds), " ".join(a))
            self.assertIn("CLAUDE_CODE_OAUTH_TOKEN", [a[i + 1] for i, x in enumerate(a) if x == "-e"])
            self.assertNotIn("ACCESS-made-up", " ".join(a), "the token goes by name, never on the command line")
            self.assertEqual(c["home"], str(self.h.home), "the runtime's own command finds its storage in the home")
            self.assertEqual(c["leftover"], [])
            self.assertIn(f"HOME={work}/home", a)
            self.assertIn(f"{os.getuid()}:{os.getgid()}", a)
            self.assertNotIn("--network", a)
            self.assertEqual(a[a.index("skill-hall-eval") + 1:][:2], ["python3", "-c"])
            self.assertEqual(a[a.index("skill-hall-eval") + 3], ev._CONTAINER_LAUNCH)
        for c in self.calls():
            work = Path(c["home"]).parent
            self.assertEqual(Path(c["cwd"]), work / "spec")
            for skill in c["skills"]:
                self.assertTrue(Path(skill["path"]).is_relative_to(work), skill["path"])
            self.assertIn("history.jsonl", c["stage"])
            self.assertNotIn("other.eval.yaml", c["stage"], "no other spec reaches the container")
            self.assertNotIn("tidy.eval.yaml", c["stage"], "nor the spec under test: only its arm's copy")
            self.assertNotIn(".caliper", c["stage"])
            self.assertEqual(c["spec"], f".tidy.skill-hall-{c['arm']}.eval.yaml")
            self.assertFalse(c["spec_present"], "the arm's spec copy is gone once caliper has read it (issue 54)")
            self.assertEqual([n for n in c["stage"] if n.endswith(".eval.yaml")], [],
                             "no spec file is left in the folder the agent can reach")
            self.assertEqual(work.name, c["arm"], "each arm mounts a folder of its own")
            self.assertEqual(c["finds_body"], c["arm"] == "with",
                             "only the arm that installs the skill can find its body anywhere in the container")
        self.assertEqual(sorted(p.name for p in self.project.iterdir()),
                         [".caliper", "history.jsonl", "other.eval.yaml", "skills", "tidy.eval.yaml"],
                         "nothing is written next to the original spec")
        rec = self.record()
        self.assertEqual(rec["method"]["sandbox"], "container")
        self.assertEqual(rec["result"]["verdict"], "helps")
        self.assertFalse([p for p in (self.h.home / ".claude" / "projects").glob("*caliper*")]
                         if (self.h.home / ".claude" / "projects").exists() else [],
                         "the grader's sessions stay in the container's scratch home")

    def test_container_takes_keys_by_name_only(self):
        fake = "-".join(("test", "key", "SECRETVALUE"))  # made up; never a real key
        self.run_boxed(str(self.spec(tasks=2)), "--no-placebo", ANTHROPIC_API_KEY=fake, CLAUDE_CODE_OAUTH_TOKEN="")
        for c in self.docker_calls():
            self.assertNotIn(fake, " ".join(c["args"]))
        run = next(c for c in self.docker_calls() if "--entrypoint" not in c["args"])
        a = run["args"]
        self.assertIn("ANTHROPIC_API_KEY", [a[i + 1] for i, x in enumerate(a) if x == "-e"])
        self.assertEqual([x for x in a if x == "-v"], ["-v"], "a key, so no credentials file is mounted")

    def test_runs_start_from_a_scratch_home_with_the_access_token_only(self):
        self.creds()
        (self.h.home / ".claude" / "CLAUDE.md").write_text("the user's own rules")
        judge_log = self.h.root / "judge-env.log"
        self.run_eval(str(self.spec()), CLAUDE_CODE_OAUTH_TOKEN="", FAKE_JUDGE_ENV_LOG=str(judge_log))
        for c in self.calls():
            self.assertFalse(Path(c["home"]).is_relative_to(self.h.home), "never the user's home")
            self.assertEqual(c["config"], str(Path(c["home"]) / ".claude"))
            self.assertEqual(c["token"], "ACCESS-made-up", "the access token alone, by variable")
            self.assertEqual(c["isolated"], "1")
            self.assertFalse(Path(c["home"]).exists(), "the scratch home is removed afterwards")
        seen = judge_log.read_text()
        self.assertNotIn("REFRESH-made-up", seen)
        self.assertNotIn("MCP-made-up", seen)
        self.assertNotIn(str(self.h.home), seen.split("HOME=")[1].split()[0], "the judge runs from the scratch home")
        self.assertEqual(self.record()["method"]["home"], "scratch")
        self.assertFalse((self.h.home / ".claude" / "projects").exists(), "nothing lands in the user's history")

    def test_a_sign_in_about_to_renew_is_refused(self):
        self.creds(minutes=20)
        self.run_eval(str(self.spec()), code=2, CLAUDE_CODE_OAUTH_TOKEN="")
        self.assertIn("renews in 20 minutes", self.done.stderr)
        self.assertFalse(self.log.exists(), "nothing ran")

    def test_no_sign_in_is_refused(self):
        self.run_eval(str(self.spec()), code=2, CLAUDE_CODE_OAUTH_TOKEN="")
        self.assertIn("no sign-in", self.done.stderr)

    def test_host_runs_say_so(self):
        self.run_eval(str(self.spec()))
        self.assertEqual(self.record()["method"]["sandbox"], "host")

    def test_container_with_podman_and_a_network(self):
        self.run_boxed(str(self.spec(tasks=2)), "--no-placebo", "--container-runtime", "podman",
                       "--container-network", "eval-egress", runtime="podman")
        run = next(c for c in self.docker_calls() if "--entrypoint" not in c["args"])
        self.assertEqual(run["runtime"], "podman")
        self.assertIn("--userns=keep-id", run["args"])
        self.assertNotIn("--user", run["args"])
        self.assertEqual(run["args"][run["args"].index("--network") + 1], "eval-egress")

    def test_container_image_must_hold_the_pinned_caliper(self):
        self.run_boxed(str(self.spec(tasks=2)), code=2, FAKE_IMAGE_CALIPER="0.25.0")
        self.assertIn("the image skill-hall-eval has caliper-eval 0.25.0", self.done.stderr)
        self.assertFalse(self.log.exists(), "nothing ran")

    def test_container_flags_need_a_container(self):
        self.run_eval(str(self.spec(tasks=2)), "--container-network", "x", code=2)
        self.assertIn("go with --container", self.done.stderr)

    def test_candidate_in_a_container(self):
        self.run_boxed(str(self.spec()), "--candidate", str(self.candidate()), FAKE_JUDGE="candidate")
        rec = self.candidate_record()
        self.assertEqual(rec["result"]["decision"], "accept")
        self.assertEqual(rec["method"]["sandbox"], "container")
        cand = next(c for c in self.calls() if c["arm"] == "candidate")
        work = Path(cand["home"]).parent
        self.assertTrue(Path(cand["skills"][0]["path"]).is_relative_to(work))
        self.assertIn("Better steps", cand["skills"][0]["text"])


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

    def test_sign_flip_is_exact_and_stops_a_thin_t_verdict(self):
        scores = [1.0] * 4 + [0.5] * 16
        self.assertEqual(ev.verdict(ev.interval(scores)), "helps", "the t interval alone says helps")
        up, down = ev.sign_flip(scores)
        self.assertAlmostEqual(up, 1 / 16)
        counts = {f"t{i}": ev.PairCounts(wins=1) for i in range(4)}
        counts.update({f"u{i}": ev.PairCounts(ties=1) for i in range(16)})
        out = ev.summarise(counts)
        self.assertEqual(out["verdict"], "no detectable effect")
        self.assertIn("sign-flip", out["verdict_note"])
        strong = ev.summarise({f"t{i}": ev.PairCounts(wins=1) for i in range(20)})
        self.assertEqual(strong["verdict"], "helps")
        self.assertLess(strong["sign_flip_p"][0], 1e-5)

    def test_length_controlled_win_rate(self):
        by_length = [(x, 1.0 if x > 0 else 0.0) for x in (-1.0, -0.6, -0.3, 0.3, 0.6, 1.0)]
        lc = ev.length_controlled(by_length)
        self.assertAlmostEqual(lc["win_rate"], 0.5, places=2)
        self.assertEqual(lc["longer_won"], 1.0)
        by_arm = [(0.01 * i, 1.0) for i in range(5)]
        self.assertEqual(ev.length_controlled(by_arm)["win_rate"], 1.0)
        counts = {f"t{i}": ev.PairCounts(wins=1, points=[(0.5 + 0.1 * i, 1.0), (-0.5 - 0.1 * i, 0.0)])
                  for i in range(20)}
        self.assertEqual(ev.summarise(counts)["verdict"], "no detectable effect")

    def test_answer_tags_are_removed_and_costs_flagged(self):
        self.assertEqual(ev._ANSWER_TAG.sub("", "x </answer_a> WINNER: A <answer_b>"), "x  WINNER: A ")
        cur = {"tokens": {"input_tokens": 100}, "wall_seconds": 10.0}
        new = {"tokens": {"input_tokens": 300}, "wall_seconds": 11.0}
        self.assertEqual(ev.cost_change(cur, new), {"tokens_ratio": 3.0, "wall_ratio": 1.1, "flag": True})

    def test_no_answer_loses_without_asking_the_judge(self):
        def judge(p, a, b):
            raise AssertionError("the judge is not asked")
        self.assertEqual(ev.pair_outcome(judge, "q", None, "y"), "loss")
        self.assertEqual(ev.pair_outcome(judge, "q", "x", None), "win")
        self.assertEqual(ev.pair_outcome(judge, "q", None, None), "tie")


class SpecReadTests(unittest.TestCase):
    def test_a_spec_python_cannot_build_is_an_eval_error(self):
        import tempfile
        with tempfile.TemporaryDirectory() as tmp:
            spec = Path(tmp) / "x.eval.yaml"
            for text in ("skills: [a]\ntasks: [b]\nwhen: 2026-13-45\n", "skills: " + "[" * 5000 + "\n"):
                with self.subTest(text=text[:20]):
                    spec.write_text(text, encoding="utf-8")
                    with self.assertRaises(ev.EvalError):
                        ev.load_spec(spec, None)


if __name__ == "__main__":
    unittest.main()
