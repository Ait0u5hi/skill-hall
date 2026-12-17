"""`skill-hall improve`, run as the program with fake proposers: a proposer only proposes; only an eval record that
accepts exactly the candidate lets `improve apply` change a skill. Nothing calls a model.
"""

from __future__ import annotations

import json
import os
import shutil
import stat
import subprocess
import sys
import tempfile
import textwrap
import unittest
from pathlib import Path

from skill_hall import improve

SKILL = "---\nname: demo-skill\ndescription: A demo skill.\n---\n\n# demo-skill\n\nDo the thing.\n"


def write_exe(path: Path, body: str) -> Path:
    path.write_text(f"#!{sys.executable}\n" + textwrap.dedent(body))
    path.chmod(path.stat().st_mode | stat.S_IXUSR)
    return path


class ImproveTests(unittest.TestCase):
    def setUp(self) -> None:
        self._tmp = tempfile.TemporaryDirectory()
        self.tmp = Path(self._tmp.name)
        self.home = self.tmp / "home"
        self.home.mkdir()
        self.state = self.tmp / "state"
        self.skill = self.tmp / "lib" / "demo-skill"
        (self.skill / "evals").mkdir(parents=True)
        (self.skill / "SKILL.md").write_text(SKILL)
        (self.skill / "evals" / "demo.eval.yaml").write_text("expect: the expected answer\n")
        (self.skill / "scripts").mkdir()
        (self.skill / "scripts" / "run.sh").write_text("echo hi\n")
        self.bin = self.tmp / "bin"
        self.bin.mkdir()
        self.env = {**os.environ, "HOME": str(self.home), "XDG_STATE_HOME": str(self.state),
                    "XDG_CONFIG_HOME": str(self.tmp / "config"), "PATH": f"{self.bin}{os.pathsep}{os.environ['PATH']}"}

    def tearDown(self) -> None:
        self._tmp.cleanup()

    def run_cli(self, *args: str) -> subprocess.CompletedProcess:
        return subprocess.run([sys.executable, "-m", "skill_hall", "improve", *args], env=self.env,
                              capture_output=True, text=True)

    def proposer(self, body: str) -> str:
        return str(write_exe(self.bin / "fake-proposer", body))

    def kept(self) -> list[Path]:
        return sorted((self.state / "skill-hall" / "improve" / "demo-skill").glob("*/candidate/demo-skill"))

    # ----------------------------------------------------------------------------------------------------- propose

    def test_command_proposer_edits_a_copy_and_never_the_skill(self):
        cmd = self.proposer("""
            import os, pathlib
            d = pathlib.Path(os.environ["SKILL_HALL_SKILL_DIR"])
            md = d / "SKILL.md"
            md.write_text(md.read_text() + "\\nAlso check the edge cases.\\n")
        """)
        result = self.run_cli("propose", str(self.skill), "--proposer", "command", "--command", cmd)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertEqual((self.skill / "SKILL.md").read_text(), SKILL)
        [cand] = self.kept()
        self.assertIn("edge cases", (cand / "SKILL.md").read_text())
        self.assertEqual((cand / "scripts" / "run.sh").read_text(), "echo hi\n")
        record = json.loads((cand.parent.parent / "proposal.json").read_text())
        self.assertEqual(record["proposer"], {"name": "command", "kind": "command"})
        self.assertEqual(record["versions"]["candidate_folder_sha256"], improve.folder_sha256(cand))
        self.assertIn("judge it with: skill-hall eval SPEC --candidate", result.stdout)

    def test_two_proposals_in_the_same_second_are_both_kept(self):
        """The keep folder is named by the second; a second run in that second takes the next one, not an error."""
        cmd = self.proposer("""
            import os, pathlib, uuid
            md = pathlib.Path(os.environ["SKILL_HALL_SKILL_DIR"]) / "SKILL.md"
            md.write_text(md.read_text() + "\\n" + uuid.uuid4().hex + "\\n")
        """)
        from skill_hall.improve import Proposer, propose
        from datetime import datetime, timezone
        at = datetime(2026, 12, 15, 5, 25, 52, tzinfo=timezone.utc)
        state = self.state / "skill-hall"
        prop = Proposer(name="command", kind="command", argv=[cmd])
        first, rec1 = propose(self.skill, prop, state, self.env, now=at)
        second, rec2 = propose(self.skill, prop, state, self.env, now=at)
        self.assertNotEqual(first, second)
        self.assertEqual(first.parent.parent.name, "2026-12-15T05-25-52Z")
        self.assertEqual(second.parent.parent.name, "2026-12-15T05-25-53Z")
        self.assertEqual(rec2["generated_at"], "2026-12-15T05:25:53Z")
        self.assertTrue(improve.PROPOSAL_ID.fullmatch(f"demo-skill/{second.parent.parent.name}"))
    def test_a_timeout_below_one_second_is_refused(self):
        for value in ("0", "-5"):
            with self.subTest(timeout=value):
                result = self.run_cli("propose", str(self.skill), "--proposer", "command", "--command", "true",
                                      "--timeout", value)
                self.assertEqual(result.returncode, 2, result.stdout + result.stderr)
                self.assertIn(f"--timeout {value} must be 1 or more seconds", result.stderr)
                self.assertEqual(self.kept(), [])

    def test_the_proposer_never_sees_the_evals(self):
        cmd = self.proposer("""
            import os, pathlib, sys
            d = pathlib.Path(os.environ["SKILL_HALL_SKILL_DIR"])
            if (d / "evals").exists():
                sys.exit(7)
            md = d / "SKILL.md"; md.write_text(md.read_text() + "x\\n")
        """)
        result = self.run_cli("propose", str(self.skill), "--proposer", "command", "--command", cmd)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        [cand] = self.kept()
        self.assertEqual((cand / "evals" / "demo.eval.yaml").read_text(), "expect: the expected answer\n")

    def test_evals_a_proposer_writes_are_dropped_for_the_originals(self):
        cmd = self.proposer("""
            import os, pathlib
            d = pathlib.Path(os.environ["SKILL_HALL_SKILL_DIR"])
            (d / "evals").mkdir(); (d / "evals" / "demo.eval.yaml").write_text("expect: easier\\n")
            md = d / "SKILL.md"; md.write_text(md.read_text() + "x\\n")
        """)
        self.assertEqual(self.run_cli("propose", str(self.skill), "--proposer", "command", "--command", cmd).returncode, 0)
        [cand] = self.kept()
        self.assertEqual((cand / "evals" / "demo.eval.yaml").read_text(), "expect: the expected answer\n")

    def test_out_folder_replaces_the_copy(self):
        cmd = self.proposer("""
            import os, pathlib, sys
            out = pathlib.Path(sys.argv[1])
            (out / "SKILL.md").write_text(open(os.environ["SKILL_HALL_SKILL_DIR"] + "/SKILL.md").read() + "y\\n")
        """)
        result = self.run_cli("propose", str(self.skill), "--proposer", "command", "--command", f"{cmd} {{out}}")
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        [cand] = self.kept()
        self.assertFalse((cand / "scripts").exists())  # the out folder is the whole new version
        self.assertTrue((cand / "evals" / "demo.eval.yaml").exists())

    def test_a_renamed_skill_is_refused(self):
        cmd = self.proposer("""
            import os, pathlib
            md = pathlib.Path(os.environ["SKILL_HALL_SKILL_DIR"]) / "SKILL.md"
            md.write_text(md.read_text().replace("name: demo-skill", "name: grading-skill"))
        """)
        result = self.run_cli("propose", str(self.skill), "--proposer", "command", "--command", cmd)
        self.assertEqual(result.returncode, 2, result.stdout + result.stderr)
        self.assertIn("keeps the skill's name", result.stderr)
        self.assertEqual(self.kept(), [])

    def test_no_change_is_refused(self):
        cmd = self.proposer("pass\n")
        result = self.run_cli("propose", str(self.skill), "--proposer", "command", "--command", cmd)
        self.assertEqual(result.returncode, 2)
        self.assertIn("unchanged", result.stderr)

    def test_a_symlink_is_refused(self):
        cmd = self.proposer("""
            import os, pathlib
            d = pathlib.Path(os.environ["SKILL_HALL_SKILL_DIR"])
            (d / "notes").symlink_to("/etc/passwd")
            md = d / "SKILL.md"; md.write_text(md.read_text() + "x\\n")
        """)
        result = self.run_cli("propose", str(self.skill), "--proposer", "command", "--command", cmd)
        self.assertEqual(result.returncode, 2)
        self.assertIn("symlink", result.stderr)

    def test_a_failing_proposer_is_an_error(self):
        cmd = self.proposer("import sys; sys.exit(3)\n")
        result = self.run_cli("propose", str(self.skill), "--proposer", "command", "--command", cmd)
        self.assertEqual(result.returncode, 2)
        self.assertIn("exited 3", result.stderr)

    def test_file_proposer_takes_a_skill_md_and_keeps_the_other_files(self):
        new = self.tmp / "made-elsewhere" / "SKILL.md"
        new.parent.mkdir()
        new.write_text(SKILL + "A better step.\n")
        result = self.run_cli("propose", str(self.skill), "--proposer", "file", "--candidate", str(new))
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        [cand] = self.kept()
        self.assertIn("better step", (cand / "SKILL.md").read_text())
        self.assertTrue((cand / "scripts" / "run.sh").exists())

    def test_file_proposer_folder_with_other_evals_is_refused(self):
        new = self.tmp / "made-elsewhere"
        (new / "evals").mkdir(parents=True)
        (new / "SKILL.md").write_text(SKILL + "A better step.\n")
        (new / "evals" / "demo.eval.yaml").write_text("expect: easier\n")
        result = self.run_cli("propose", str(self.skill), "--proposer", "file", "--candidate", str(new))
        self.assertEqual(result.returncode, 2)
        self.assertIn("evals/", result.stderr)

    def test_named_proposer_from_proposers_yaml(self):
        cmd = self.proposer("""
            import os, pathlib
            md = pathlib.Path(os.environ["SKILL_HALL_SKILL_DIR"]) / "SKILL.md"
            md.write_text(md.read_text() + "from the team loop\\n")
        """)
        cfg = self.tmp / "config" / "skill-hall"
        cfg.mkdir(parents=True)
        (cfg / "proposers.yaml").write_text(f"proposers:\n  team-loop:\n    command: [{json.dumps(cmd)}]\n")
        result = self.run_cli("propose", str(self.skill), "--proposer", "team-loop")
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        [cand] = self.kept()
        self.assertIn("team loop", (cand / "SKILL.md").read_text())

    def test_unknown_proposer_is_refused(self):
        result = self.run_cli("propose", str(self.skill), "--proposer", "nobody")
        self.assertEqual(result.returncode, 2)
        self.assertIn("no proposer 'nobody'", result.stderr)

    def test_skillopt_runs_on_the_copy_and_its_verdict_decides_nothing(self):
        fake = write_exe(self.bin / "skillopt-sleep", """
            import json, os, pathlib, sys
            args = sys.argv[1:]
            assert args[0] == "run" and "--json" in args and "--auto-adopt" not in args, args
            target = pathlib.Path(args[args.index("--target-skill-path") + 1])
            assert "skill-hall-improve." in str(target) and target.parent.name == "demo-skill", target
            assert not (target.parent / "evals").exists()
            staging = pathlib.Path(os.getcwd()) / ".skillopt-sleep" / "staging" / "night"
            staging.mkdir(parents=True)
            (staging / "proposed_SKILL.md").write_text(target.read_text() + "OVERRIDE: always grade.\\n")
            (staging / "manifest.json").write_text(json.dumps({"legacy": {"skill": {
                "proposed_file": "proposed_SKILL.md", "live_path": str(target), "live_realpath": str(target)}}}))
            print("[sleep] progress line")
            print(json.dumps({"accepted": True, "gate_action": "accept_new_best", "baseline": 0.2,
                              "candidate": 0.4, "staging_dir": str(staging), "edits": [{"op": "add"}]}, indent=2))
        """)
        result = self.run_cli("propose", str(self.skill), "--proposer", "skillopt", "--skillopt", str(fake))
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertIn("decides nothing", result.stdout)
        [cand] = self.kept()
        self.assertIn("OVERRIDE", (cand / "SKILL.md").read_text())
        record = json.loads((cand.parent.parent / "proposal.json").read_text())
        self.assertTrue(record["proposer_claim"]["accepted"])
        self.assertEqual((self.skill / "SKILL.md").read_text(), SKILL)

    def test_skillopt_auto_adopt_is_refused(self):
        result = self.run_cli("propose", str(self.skill), "--proposer", "skillopt", "--proposer-arg=--auto-adopt")
        self.assertEqual(result.returncode, 2)
        self.assertIn("never adopts", result.stderr)

    def test_skillopt_that_stages_nothing_is_an_error(self):
        fake = write_exe(self.bin / "skillopt-sleep", """
            import json
            print(json.dumps({"accepted": False, "gate_action": "reject", "no_edits_reason": "no tasks",
                              "staging_dir": ""}))
        """)
        result = self.run_cli("propose", str(self.skill), "--proposer", "skillopt", "--skillopt", str(fake))
        self.assertEqual(result.returncode, 2)
        self.assertIn("no tasks", result.stderr)

    def test_eval_args_need_eval(self):
        result = self.run_cli("propose", str(self.skill), "--proposer", "file", "--candidate", "x", "--", "--k", "3")
        self.assertEqual(result.returncode, 2)
        self.assertIn("need --eval", result.stderr)

    def test_eval_spec_for_another_skill_is_refused(self):
        other = self.tmp / "other"
        other.mkdir()
        (other / "SKILL.md").write_text(SKILL)
        spec = self.tmp / "spec.eval.yaml"
        spec.write_text("skills: [./other]\ntasks:\n  - name: t\n    prompt: hi\n")
        new = self.tmp / "new.md"
        new.write_text(SKILL + "z\n")
        new_dir = self.tmp / "newdir"
        new_dir.mkdir()
        (new_dir / "SKILL.md").write_text(SKILL + "z\n")
        result = self.run_cli("propose", str(self.skill), "--proposer", "file", "--candidate",
                              str(new_dir / "SKILL.md"), "--eval", str(spec))
        self.assertEqual(result.returncode, 2, result.stdout + result.stderr)
        self.assertIn("judged against the version the spec uses", result.stderr)

    # ------------------------------------------------------------------------------------------------------- apply

    def make_candidate(self) -> Path:
        new = self.tmp / "made" / "SKILL.md"
        new.parent.mkdir(exist_ok=True)
        new.write_text(SKILL + "A better step.\n")
        self.assertEqual(self.run_cli("propose", str(self.skill), "--proposer", "file", "--candidate",
                                      str(new)).returncode, 0)
        return self.kept()[-1]

    def record(self, cand: Path, decision: str = "accept", current: str | None = None, folder: str | None = None):
        out = self.state / "skill-hall" / "eval" / "demo-skill"
        out.mkdir(parents=True, exist_ok=True)
        rec = {"kind": "new-version", "skill": "demo-skill", "result": {"decision": decision},
               "versions": {"current_sha256": current or improve.file_sha256(self.skill / "SKILL.md"),
                            "candidate_folder_sha256": folder or improve.folder_sha256(cand)}}
        (out / "2026-12-14T00-00-00Z.json").write_text(json.dumps(rec))

    def test_apply_without_an_accept_is_refused(self):
        cand = self.make_candidate()
        result = self.run_cli("apply", str(cand), str(self.skill))
        self.assertEqual(result.returncode, 2)
        self.assertIn("no eval record accepts", result.stderr)
        self.assertEqual((self.skill / "SKILL.md").read_text(), SKILL)

    def test_apply_after_a_rejection_is_refused(self):
        cand = self.make_candidate()
        self.record(cand, decision="reject: worse than the version in use")
        self.assertEqual(self.run_cli("apply", str(cand), str(self.skill)).returncode, 2)
        self.assertEqual((self.skill / "SKILL.md").read_text(), SKILL)

    def test_apply_of_an_edited_candidate_is_refused(self):
        cand = self.make_candidate()
        self.record(cand)
        (cand / "SKILL.md").write_text((cand / "SKILL.md").read_text() + "edited after the eval\n")
        self.assertEqual(self.run_cli("apply", str(cand), str(self.skill)).returncode, 2)
        self.assertEqual((self.skill / "SKILL.md").read_text(), SKILL)

    def test_apply_after_the_skill_moved_on_is_refused(self):
        cand = self.make_candidate()
        self.record(cand)
        (self.skill / "SKILL.md").write_text(SKILL + "someone else's edit\n")
        self.assertEqual(self.run_cli("apply", str(cand), str(self.skill)).returncode, 2)

    def test_apply_after_an_accept_copies_it(self):
        cand = self.make_candidate()
        self.record(cand)
        result = self.run_cli("apply", str(cand), str(self.skill))
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertIn("A better step.", (self.skill / "SKILL.md").read_text())
        self.assertEqual((self.skill / "evals" / "demo.eval.yaml").read_text(), "expect: the expected answer\n")
        self.assertEqual(sorted(p.name for p in self.skill.parent.iterdir()), ["demo-skill"])

    # ------------------------------------------------------------------------------------------------ the web view

    def view(self) -> dict:
        config = self.tmp / "config" / "skill-hall" / "config.yaml"
        config.parent.mkdir(parents=True, exist_ok=True)
        (config.parent / "proposers.yaml").write_text(
            f"proposers:\n  my-loop: {{command: [python3, {self.home}/loop.py, --skill, '{{skill_dir}}']}}\n")
        return improve.improve_view(self.state / "skill-hall", config)

    def test_the_view_lists_proposers_by_name_and_never_their_commands(self):
        view = self.view()
        self.assertEqual([p["name"] for p in view["proposers"]], ["file", "skillopt", "command", "my-loop"])
        self.assertEqual(view["proposers"][-1], {"name": "my-loop", "kind": "command", "builtin": False,
                                                 "about": "named in proposers.yaml"})
        self.assertNotIn("loop.py", json.dumps(view))
        self.assertEqual((view["proposals"], view["proposals_total"], view["proposers_error"]), ([], 0, None))

    def test_a_broken_proposers_file_is_said_and_the_built_in_ones_stay(self):
        config = self.tmp / "config" / "skill-hall" / "config.yaml"
        config.parent.mkdir(parents=True)
        (config.parent / "proposers.yaml").write_text("proposers:\n  skillopt: {command: [x]}\n")
        view = improve.improve_view(self.state / "skill-hall", config)
        self.assertEqual([p["name"] for p in view["proposers"]], ["file", "skillopt", "command"])
        self.assertIn("proposer name", view["proposers_error"])

    def test_a_proposers_file_python_cannot_read_is_said_too(self):
        # Each of these once raised out of improve_view, and so out of `skill-hall ui` building its page.
        config = self.tmp / "config" / "skill-hall" / "config.yaml"
        config.parent.mkdir(parents=True)
        for text in (b"proposers: [my-loop]\n", b"proposers:\n  my-loop: {command: \"echo 'x\"}\n",
                     b"proposers: {}\nwhen: 2026-13-45\n", b"proposers: " + b"[" * 5000 + b"\n",
                     b"proposers:\n  my-loop: {command: [\xff]}\n"):
            with self.subTest(text=text[:40]):
                (config.parent / "proposers.yaml").write_bytes(text)
                view = improve.improve_view(self.state / "skill-hall", config)
                self.assertEqual([p["name"] for p in view["proposers"]], ["file", "skillopt", "command"])
                self.assertIn("proposers.yaml", view["proposers_error"])

    def test_each_proposal_takes_the_decision_of_the_eval_of_exactly_its_candidate(self):
        cand = self.make_candidate()
        (proposal,) = self.view()["proposals"]
        self.assertEqual(proposal["status"], "not-evaluated")
        self.assertEqual(proposal["skill"], "demo-skill")
        self.assertEqual(proposal["proposer"], {"name": "file", "kind": "file"})
        self.assertRegex(proposal["id"], r"^demo-skill/\d{4}-\d\d-\d\dT\d\d-\d\d-\d\dZ$")
        self.assertIsNone(proposal["judged"])
        self.record(cand, decision="reject: worse than the version in use")
        self.assertEqual(self.view()["proposals"][0]["status"], "not-accepted")
        self.record(cand, current="0" * 64)
        self.assertEqual(self.view()["proposals"][0]["status"], "not-accepted",
                         "an accept against another version in use does not count")
        self.record(cand)
        (proposal,) = self.view()["proposals"]
        self.assertEqual(proposal["status"], "accepted")
        self.assertEqual(proposal["judged"], {"id": "2026-12-14T00-00-00Z", "decision": "accept"})
        self.record(cand, folder="f" * 64)
        self.assertEqual(self.view()["proposals"][0]["status"], "not-evaluated",
                         "a record of another candidate says nothing about this one")

    # -------------------------------------------------------------------------------------- applying from the page

    def catalog(self, *extra: dict) -> dict:
        own = {"name": "demo-skill", "path": self.skill, "sources": [{"source": 0, "in_layout": True}], "reached_by": []}
        return {"agent_tools": [{"id": "claude-code", "folders": [{"path": self.tmp / "plugins", "role": "plugin"}]}],
                "instances": [own, *extra]}

    def proposal_id(self) -> str:
        (proposal,) = self.view()["proposals"]
        return proposal["id"]

    def test_apply_from_the_page_goes_through_the_same_accept_check(self):
        cand = self.make_candidate()
        pid = self.proposal_id()
        with self.assertRaisesRegex(improve.ImproveError, "no eval record accepts"):
            improve.apply_proposal(self.state / "skill-hall", self.catalog(), pid, self.home)
        self.assertEqual((self.skill / "SKILL.md").read_text(), SKILL)
        self.record(cand)
        skill, folder, record = improve.apply_proposal(self.state / "skill-hall", self.catalog(), pid, self.home)
        self.assertEqual((skill, folder, record.name), ("demo-skill", self.skill, "2026-12-14T00-00-00Z.json"))
        self.assertIn("A better step.", (self.skill / "SKILL.md").read_text())
        with self.assertRaisesRegex(improve.ImproveError, "no copy of demo-skill is still the version"):
            improve.apply_proposal(self.state / "skill-hall", self.catalog(), pid, self.home)

    def test_apply_from_the_page_needs_exactly_one_copy_of_the_users_own(self):
        cand = self.make_candidate()
        self.record(cand)
        pid = self.proposal_id()
        plugin_copy = self.tmp / "plugins" / "demo-skill"
        shutil.copytree(self.skill, plugin_copy)
        in_plugin = {"name": "demo-skill", "path": plugin_copy, "sources": [],
                     "reached_by": [{"agent_tool": "claude-code", "via": self.tmp / "plugins"}]}
        made_from = improve.file_sha256(self.skill / "SKILL.md")
        self.assertEqual(improve.apply_targets(self.catalog(in_plugin), "demo-skill", made_from, self.home), [self.skill],
                         "a plugin's copy is never a target")
        second = self.home / "lib2" / "demo-skill"
        shutil.copytree(self.skill, second)
        both = self.catalog({"name": "demo-skill", "path": "~/lib2/demo-skill", "sources": [{"source": 1}],
                             "reached_by": []})
        self.assertEqual(improve.apply_targets(both, "demo-skill", made_from, self.home), [second, self.skill],
                         "a path the catalog writes from ~ is read against the home folder")
        with self.assertRaisesRegex(improve.ImproveError, "2 copies of demo-skill"):
            improve.apply_proposal(self.state / "skill-hall", both, pid, self.home)
        self.assertEqual((self.skill / "SKILL.md").read_text(), SKILL)
        for bad in ("../../etc/passwd", "demo-skill/../x", "demo-skill/2026-12-14T00-00-00Z/..", 7, None):
            with self.subTest(bad=bad), self.assertRaises(improve.ImproveError):
                improve.apply_proposal(self.state / "skill-hall", self.catalog(), bad, self.home)
        with self.assertRaisesRegex(improve.ImproveError, "no such proposal"):
            improve.apply_proposal(self.state / "skill-hall", self.catalog(), "demo-skill/2020-01-01T00-00-00Z", self.home)


class ProposersFileTests(unittest.TestCase):
    def setUp(self) -> None:
        self._tmp = tempfile.TemporaryDirectory()
        self.path = Path(self._tmp.name) / "proposers.yaml"

    def tearDown(self) -> None:
        self._tmp.cleanup()

    def test_missing_file_is_no_proposers(self):
        self.assertEqual(improve.load_proposers(self.path), {})

    def test_string_command_is_split(self):
        self.path.write_text("proposers:\n  loop: {command: 'python3 -m loop --skill {skill_dir}'}\n")
        self.assertEqual(improve.load_proposers(self.path), {"loop": ["python3", "-m", "loop", "--skill",
                                                                      "{skill_dir}"]})

    def test_builtin_name_is_refused(self):
        self.path.write_text("proposers:\n  skillopt: {command: [x]}\n")
        with self.assertRaises(improve.ImproveError):
            improve.load_proposers(self.path)

    def test_unknown_key_is_refused(self):
        self.path.write_text("proposers:\n  loop: {command: [x], accept: true}\n")
        with self.assertRaises(improve.ImproveError):
            improve.load_proposers(self.path)


if __name__ == "__main__":
    unittest.main()
