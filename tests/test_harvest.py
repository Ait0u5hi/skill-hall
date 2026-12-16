"""`skill-hall harvest` and `skill-hall snag --problem`: real prompts become private eval tasks, never inside a repository."""

from __future__ import annotations

import json
import os
import stat
import subprocess
import sys
import unittest
from pathlib import Path

import yaml

from catalog_fixtures import Home, clean_env

from skill_hall.evaluate import load_spec
from skill_hall.harvest import clean

TASK_KEYS = {"name", "prompt", "expect", "activates"}  # caliper refuses any key it does not know in a task


def user(text, **extra) -> dict:
    return {"type": "user", "message": {"role": "user", "content": text}, "origin": {"kind": "human"},
            "timestamp": "2026-12-01T10:00:00Z", **extra}


def skill_call(name: str) -> dict:
    return {"type": "assistant", "timestamp": "2026-12-01T10:00:05Z",
            "message": {"content": [{"type": "tool_use", "name": "Skill", "input": {"skill": name}}]}}


class Harvest(unittest.TestCase):
    def setUp(self) -> None:
        self.h = Home(self)
        self.h.skill(".claude/skills", "tidy")
        lines = [
            user("Please tidy the notes in this folder and list what you removed."),
            skill_call("tidy"),
            user([{"type": "tool_result", "content": "x"}]),
            user("<command-message>tidy</command-message>\n<command-name>/tidy</command-name>\n"
                 "<command-args>tidy up the meeting notes for the week</command-args>"),
            user("Read ~/reports/brief.md and do exactly what it says."),
            skill_call("tidy"),
            user("use this token: ghp_" + "a" * 30 + " and tidy things"),
            skill_call("tidy"),
            user("a reminder from the system", isMeta=True),
            user("please   TIDY the notes in this folder and list what you removed."),  # same prompt again
            skill_call("my-plugin:tidy"),
            user("Something unrelated to any skill at all"),
        ]
        folder = self.h.home / ".claude" / "projects" / "-work"
        folder.mkdir(parents=True)
        (folder / "s1.jsonl").write_text("\n".join(json.dumps(x) for x in lines) + "\nnot json\n", encoding="utf-8")
        self.spec = self.h.home / ".local" / "state" / "skill-hall" / "private-evals" / "tidy.eval.yaml"

    def run_cli(self, *args: str, cwd: Path | None = None) -> subprocess.CompletedProcess:
        return subprocess.run([sys.executable, "-m", "skill_hall", *args], env=clean_env(self.h.home),
                              cwd=cwd or self.h.home, capture_output=True, text=True, timeout=60)

    def tasks(self) -> list[dict]:
        return yaml.safe_load(self.spec.read_text(encoding="utf-8"))["tasks"]

    def test_harvest_keeps_real_prompts_only(self) -> None:
        done = self.run_cli("harvest", "tidy")
        self.assertEqual(done.returncode, 0, done.stderr)
        tasks = self.tasks()
        self.assertEqual([t["prompt"] for t in tasks], ["Please tidy the notes in this folder and list what you removed.",
                                                        "tidy up the meeting notes for the week"])
        self.assertEqual([t["name"] for t in tasks], ["real 000 (agent chose it)", "real 001 (typed command)"])
        for t in tasks:
            self.assertLessEqual(set(t), TASK_KEYS)
            # caliper refuses a task with none of expect, assert and activates (caliper-eval 0.26.0 TaskSpec)
            self.assertEqual(t["activates"], ["tidy"])
        text = self.spec.read_text(encoding="utf-8")
        self.assertTrue(text.startswith("# PRIVATE"))
        self.assertNotIn("ghp_", text)
        self.assertNotIn("reports/brief", text)
        self.assertEqual(stat.S_IMODE(self.spec.stat().st_mode), 0o600)
        self.assertEqual(stat.S_IMODE(self.spec.parent.stat().st_mode), 0o700)
        self.assertNotIn(str(self.h.home), done.stdout)

    def test_follow_ups_that_need_the_earlier_turns_are_left_out_unless_kept(self) -> None:
        lines = [user("Please tidy the notes in this folder and list what you removed."), skill_call("tidy"),
                 user("well i want to look into the archive portion"), skill_call("tidy"),
                 user("Tidy the release checklist and group the open items by owner and date."), skill_call("tidy"),
                 user("ok do the same for them"), skill_call("tidy"),
                 user("Plan the relay"), skill_call("tidy")]
        folder = self.h.home / ".claude" / "projects" / "-other"
        folder.mkdir(parents=True)
        (folder / "s2.jsonl").write_text("\n".join(json.dumps(x) for x in lines) + "\n", encoding="utf-8")
        done = self.run_cli("harvest", "tidy", "--days", "0")
        self.assertEqual(done.returncode, 0, done.stderr)
        prompts = [t["prompt"] for t in self.tasks()]
        self.assertIn("Tidy the release checklist and group the open items by owner and date.", prompts)
        for vague in ("well i want to look into the archive portion", "ok do the same for them", "Plan the relay"):
            self.assertNotIn(vague, prompts)
        self.assertIn("Left out 3 follow-up prompts", done.stdout)
        kept = self.run_cli("harvest", "tidy", "--days", "0", "--keep-follow-ups")
        self.assertEqual(kept.returncode, 0, kept.stderr)
        named = {t["prompt"]: t["name"] for t in self.tasks()}
        self.assertTrue(named["Plan the relay"].endswith("(agent chose it, follow-up)"))
        self.assertIn("3 of the prompts read as if they need the earlier turns", kept.stdout)

    def test_leans_on_earlier_reads_the_words(self) -> None:
        from skill_hall.harvest import leans_on_earlier
        for vague in ("do that", "yes", "Well, we need something more like microvms for them", "fix it again please",
                      "and the tests too", "Plan the relay", "?!", "okay go ahead", "sure 1 and 2 together makes sense",
                      "yes can we plan for those as well"):
            self.assertTrue(leans_on_earlier(vague), vague)
        for alone in ("Tidy the release checklist and group the open items by owner and date.",
                      "Research the market for agent skill libraries and write a cited summary",
                      "I read an article on skills and would like a review of ours across every repository, "
                      "with what to keep and what to drop", "thanks can you run the closeout review on the payments service repository"):
            self.assertFalse(leans_on_earlier(alone), alone)

    def test_real_tasks_written_without_a_check_get_one(self) -> None:
        self.spec.parent.mkdir(parents=True)
        self.spec.write_text(yaml.safe_dump({"skills": ["x/tidy/SKILL.md"], "tasks": [
            {"name": "real 000 (agent chose it)", "prompt": "an older harvested prompt here"},
            {"name": "mine", "prompt": "a task the person wrote", "expect": "something"}]}), encoding="utf-8")
        self.run_cli("harvest", "tidy")
        tasks = self.tasks()
        self.assertEqual(tasks[0]["activates"], ["tidy"])
        self.assertNotIn("activates", tasks[1])

    def test_harvest_twice_adds_nothing_new(self) -> None:
        self.run_cli("harvest", "tidy")
        done = self.run_cli("harvest", "tidy")
        self.assertIn("0 added", done.stdout)
        self.assertEqual(len(self.tasks()), 2)

    def test_days_below_zero_or_max_below_one_is_refused(self) -> None:
        """A negative --days read nothing and said "0 prompts"; --max 0 or less wrote nothing; both now say why."""
        for flags in (["--days", "-1"], ["--max", "0"], ["--max", "-3"]):
            with self.subTest(flags=flags):
                done = self.run_cli("harvest", "tidy", *flags)
                self.assertEqual(done.returncode, 2, done.stdout + done.stderr)
                self.assertIn("--days is 0 (all) or more, and --max is 1 or more", done.stderr)
                self.assertFalse(self.spec.exists())

    def test_the_spec_loads_as_an_eval_spec(self) -> None:
        self.run_cli("harvest", "tidy")
        spec = load_spec(self.spec, None)
        self.assertEqual(spec.skill, "tidy")
        self.assertEqual(spec.skill_md, (self.h.home / ".claude" / "skills" / "tidy" / "SKILL.md").resolve())

    def test_never_inside_a_repository(self) -> None:
        repo = self.h.home / "repo"
        (repo / ".git").mkdir(parents=True)
        (repo / "evals").mkdir()
        for args in (("harvest", "tidy", "--out", str(repo / "evals")),
                     ("snag", "tidy", "--problem", "it deleted a file", "--out", str(repo / "evals"))):
            done = self.run_cli(*args)
            self.assertEqual(done.returncode, 2)
            self.assertIn("never written into a repository", done.stderr)
        self.assertEqual(list((repo / "evals").iterdir()), [])

    def test_snag_uses_the_last_real_prompt(self) -> None:
        done = self.run_cli("snag", "tidy", "--problem", "It removed the agenda   section too.")
        self.assertEqual(done.returncode, 0, done.stderr)
        (task,) = self.tasks()
        self.assertEqual(task["prompt"], "tidy up the meeting notes for the week")
        self.assertTrue(task["name"].startswith("snag 000 ("))
        self.assertTrue(task["expect"].endswith("It removed the agenda section too."))
        again = self.run_cli("snag", "tidy", "--problem", "It removed the agenda section too.")
        self.assertEqual(again.returncode, 0)
        self.assertEqual(len(self.tasks()), 1, "the same snag twice is one task")
        self.run_cli("harvest", "tidy")
        self.assertEqual(len(self.tasks()), 2, "harvest adds the other prompt and keeps the snag")

    def test_a_task_an_earlier_version_named_still_counts(self) -> None:
        # A spec an earlier version wrote holds tasks under another prefix: it loads, the same problem is not added
        # twice, and a new one is numbered under the snag prefix.
        old = "earlier"
        self.assertEqual(self.run_cli("snag", "tidy", "--problem", "It removed the agenda section too.").returncode, 0)
        data = yaml.safe_load(self.spec.read_text(encoding="utf-8"))
        data["tasks"][0]["name"] = data["tasks"][0]["name"].replace("snag", old, 1)
        self.spec.write_text(yaml.safe_dump(data, sort_keys=False), encoding="utf-8")
        self.assertEqual(self.run_cli("snag", "tidy", "--problem", "It removed the agenda section too.").returncode, 0)
        self.assertEqual([t["name"].split(" (")[0] for t in self.tasks()], [f"{old} 000"])
        self.assertEqual(self.run_cli("snag", "tidy", "--problem", "It dropped the action items.").returncode, 0)
        self.assertEqual([t["name"].split(" (")[0] for t in self.tasks()], [f"{old} 000", "snag 000"])
        load_spec(self.spec, None)

    def test_the_two_forms_do_not_mix(self) -> None:
        mixed = self.run_cli("snag", "tidy", "--problem", "It removed the agenda.", "--got", "x")
        self.assertEqual(mixed.returncode, 2)
        self.assertIn("one form", mixed.stderr)
        self.assertFalse(self.spec.exists())

    def test_snag_with_a_prompt_and_no_sessions(self) -> None:
        done = self.run_cli("snag", "other-skill", "--problem", "it ignored the word limit",
                            "--prompt", "Summarise this page in 50 words.")
        self.assertEqual(done.returncode, 0, done.stderr)
        spec = self.spec.with_name("other-skill.eval.yaml")
        data = yaml.safe_load(spec.read_text(encoding="utf-8"))
        self.assertIn("REPLACE-WITH-THE-PATH-TO", data["skills"][0])
        missing = self.run_cli("snag", "nobody", "--problem", "it went wrong somehow")
        self.assertEqual(missing.returncode, 2)
        self.assertIn("--prompt", missing.stderr)


class Clean(unittest.TestCase):
    def test_secrets_and_local_files_are_left_out(self) -> None:
        home = Path("/srv/u")
        for text in ("aws " + "AKIA" + "QZ" * 8 + " please", "-----BEGIN RSA PRIVATE KEY----- xx",
                     "pass" + "word" + ": " + "h2" * 5 + " now", "open /srv/u/notes.md and fix it", "see ~/x/y.md please",
                     "short"):
            self.assertIsNone(clean(text, home), text)
        self.assertEqual(clean("Write a haiku about rivers, please.", home), "Write a haiku about rivers, please.")


if __name__ == "__main__":
    unittest.main()
