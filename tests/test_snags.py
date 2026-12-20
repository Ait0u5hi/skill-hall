"""Snags (snags.py): an agent logs a skill that let it down with `skill-hall snag SKILL --tried --expected --got`.

Run as a program in a throwaway home folder: the event's fields, the caps, secrets left out, the home folder written
as ~, one event per problem, the log-snag skill text, the hub's opt-in, and the counts on the scorecard and the page.
"""

from __future__ import annotations

import fcntl
import hashlib
import json
import os
import subprocess
import sys
import tempfile
import time
import unittest
from datetime import datetime, timedelta, timezone
from pathlib import Path

from catalog_fixtures import Home, clean_env

from skill_hall import hub as hubmod
from skill_hall.hub import clean_event, push
from skill_hall.scorecard import ui_measures
from skill_hall.snags import FIELD_MAX, SNAG_SCHEMA, clean_field, eval_command, problem_text, read_snags, snags_dir
from skill_hall.usage import append_event, read_events

GITHUB_TOKEN = "ghp_" + "b" * 30  # the form of a token, never a real one


def ago(days: float) -> str:
    return (datetime.now(timezone.utc) - timedelta(days=days)).strftime("%Y-%m-%dT%H:%M:%SZ")


class Cli(unittest.TestCase):
    def setUp(self) -> None:
        self.h = Home(self)
        self.h.skill(".claude/skills", "tidy")
        self.state = self.h.home / ".local" / "state" / "skill-hall"

    def run_cli(self, *args: str, env: dict | None = None) -> subprocess.CompletedProcess:
        base = {k: v for k, v in clean_env(self.h.home).items() if k != "CLAUDECODE"}  # the run's own agent marker
        return subprocess.run([sys.executable, "-m", "skill_hall", *args], env={**base, **(env or {})},
                              cwd=self.h.home, capture_output=True, text=True, timeout=60)

    def snags(self) -> list[dict]:
        return list(read_events(snags_dir(self.state), SNAG_SCHEMA))

    def test_a_snag_is_one_private_event_with_the_four_fields(self):
        done = self.run_cli("snag", "tidy", "--tried", "ran step 2, the cleanup script",
                            "--expected", "the script to exist in the skill's folder",
                            "--got", "no such file: scripts/clean.sh", "--fix", "add the script or drop step 2",
                            "--agent", "codex")
        self.assertEqual(done.returncode, 0, done.stderr)
        self.assertIn("logged for tidy", done.stdout)
        (event,) = self.snags()
        md = (self.h.home / ".claude" / "skills" / "tidy" / "SKILL.md").read_bytes()
        self.assertEqual(event["skill_sha256"], hashlib.sha256(md).hexdigest())
        self.assertEqual((event["skill"], event["tool"], event["got"], event["fix"]),
                         ("tidy", "codex", "no such file: scripts/clean.sh", "add the script or drop step 2"))
        self.assertRegex(event["id"], r"^[0-9a-f]{16}$")
        self.assertRegex(event["ts"], r"^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$")
        self.assertEqual(set(event), {"schema", "ts", "id", "skill", "skill_sha256", "tool", "tried", "expected",
                                      "got", "fix"})
        files = list(snags_dir(self.state).iterdir())
        self.assertEqual([f.stat().st_mode & 0o777 for f in files], [0o600])

    def test_the_same_problem_twice_is_one_snag(self):
        args = ("snag", "tidy", "--tried", "step 2", "--expected", "a script", "--got", "no script")
        self.assertEqual(self.run_cli(*args).returncode, 0)
        again = self.run_cli(*args, "--fix", "a different fix")
        self.assertEqual(again.returncode, 0)
        self.assertIn("already logged", again.stdout)
        self.assertEqual(len(self.snags()), 1)
        self.assertEqual(self.run_cli("snag", "tidy", "--tried", "step 2", "--expected", "a script",
                                      "--got", "the script failed").returncode, 0)
        self.assertEqual(len(self.snags()), 2)

    def test_the_same_problem_logged_at_the_same_moment_is_one_snag(self):
        # Two agents (or one retrying) logging the same snag at once both looked, found none, and both wrote it.
        args = ("snag", "tidy", "--tried", "step 2", "--expected", "a script", "--got", "no script")
        self.state.mkdir(parents=True, exist_ok=True)
        fd = os.open(self.state / ".snags.lock", os.O_RDWR | os.O_CREAT, 0o600)
        try:
            fcntl.flock(fd, fcntl.LOCK_EX)  # the other logger, between its look and its write
            base = {k: v for k, v in clean_env(self.h.home).items() if k != "CLAUDECODE"}
            child = subprocess.Popen([sys.executable, "-m", "skill_hall", *args], env=base, cwd=self.h.home,
                                     stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
            time.sleep(2.0)
            waited = child.poll() is None
            now = datetime.now(timezone.utc).replace(microsecond=0)
            append_event(snags_dir(self.state), {"schema": SNAG_SCHEMA, "ts": now.strftime("%Y-%m-%dT%H:%M:%SZ"),
                                                 "id": "0" * 16, "skill": "tidy", "skill_sha256": None, "tool": None,
                                                 "tried": "step 2", "expected": "a script", "got": "no script",
                                                 "fix": None}, now)
        finally:
            os.close(fd)
        out, err = child.communicate(timeout=60)
        self.assertEqual(child.returncode, 0, err)
        self.assertTrue(waited, "the second logger waited for the first")
        self.assertIn("already logged", out)
        self.assertEqual(len(self.snags()), 1)

    def test_fields_are_capped_secrets_dropped_and_the_home_folder_written_as_tilde(self):
        done = self.run_cli("snag", "tidy", "--tried", f"read {self.h.home}/notes/a.md\n\n  then   step 3",
                            "--expected", "x" * 2000, "--got", f"it printed {GITHUB_TOKEN} to the log",
                            "--fix", "ok")
        self.assertEqual(done.returncode, 0, done.stderr)
        self.assertIn("left out --got, --fix", done.stderr)
        (event,) = self.snags()
        self.assertEqual(event["tried"], "read ~/notes/a.md then step 3")
        self.assertEqual(len(event["expected"]), FIELD_MAX)
        self.assertTrue(event["expected"].endswith("..."))
        self.assertIsNone(event["got"])
        self.assertIsNone(event["fix"], "too short to keep")
        raw = "".join(p.read_text() for p in snags_dir(self.state).iterdir())
        self.assertNotIn(GITHUB_TOKEN, raw)
        self.assertNotIn(str(self.h.home), raw)

    def test_nothing_to_keep_writes_nothing(self):
        token = "sk-" + "c" * 30
        done = self.run_cli("snag", "tidy", "--tried", token, "--expected", "x", "--got", f"key {token}")
        self.assertEqual(done.returncode, 2)
        self.assertIn("nothing to keep", done.stderr)
        self.assertEqual(self.snags(), [])

    def test_usage_errors(self):
        for args, said in ((("snag",), "name the skill"), (("snag", "tidy"), "--tried, --expected, --got"),
                           (("snag", "tidy", "--tried", "a b c", "--got", "d e f"), "--expected"),
                           (("snag", "tidy", "--prompt", "x"), "go with --problem"),
                           (("snag", "../x", "--tried", "a b c", "--expected", "d e f", "--got", "g h i"),
                            "not a skill name"),
                           (("snag", "tidy", "--print-skill"), "takes nothing else")):
            with self.subTest(args=args):
                done = self.run_cli(*args)
                self.assertEqual(done.returncode, 2, done.stdout)
                self.assertIn(said, done.stderr)
        self.assertFalse(snags_dir(self.state).exists())

    def test_the_agent_tool_is_claude_code_only_when_its_marker_is_set(self):
        args = ("snag", "tidy", "--tried", "step 1", "--expected", "a list", "--got")
        self.run_cli(*args, "a table")
        self.run_cli(*args, "a blank page", env={"CLAUDECODE": "1"})
        self.assertEqual(sorted(str(e["tool"]) for e in self.snags()), ["None", "claude-code"])

    def test_print_skill_names_the_command_by_full_path(self):
        done = self.run_cli("snag", "--print-skill")
        self.assertEqual(done.returncode, 0, done.stderr)
        text = done.stdout
        self.assertTrue(text.startswith("---\nname: log-snag\ndescription: "))
        (line,) = [x for x in text.splitlines() if " snag SKILL_NAME --tried" in x]
        program = line.split(" -m skill_hall snag ")[0]
        self.assertTrue(os.path.isabs(program) and Path(program).samefile(sys.executable), line)
        self.assertNotIn("\nskill-hall snag", text, "never the bare command")
        for words in ("Never put secrets", "once per problem", "Not for mistakes in the user's request"):
            self.assertIn(words, text)
        self.assertIn("~/.claude/skills/log-snag/SKILL.md", done.stderr)


class Fields(unittest.TestCase):
    def test_clean_field(self):
        self.assertEqual(clean_field("  a\n b\tc  "), "a b c")
        self.assertEqual(clean_field("/srv/u/x is gone", Path("/srv/u")), "~/x is gone")
        for bad in (None, 3, "", "ab", "pass" + "word=" + "hunter22", "aws " + "AKIA" + "QZ" * 8):
            self.assertIsNone(clean_field(bad), bad)

    def test_the_eval_command_quotes_for_the_shell(self):
        event = {"skill": "tidy", "expected": "a list", "got": "it's a table; rm -rf /", "tried": "x"}
        self.assertEqual(problem_text(event), "Expected: a list. Got: it's a table; rm -rf /.")
        self.assertEqual(eval_command(event),
                         "skill-hall snag tidy --problem 'Expected: a list. Got: it'\"'\"'s a table; rm -rf /.'")
        self.assertEqual(problem_text({"tried": "step 2"}), "Went wrong when: step 2.")


class HubSnags(unittest.TestCase):
    SNAG = {"schema": SNAG_SCHEMA, "ts": "2026-12-14T10:00:00Z", "id": "0123456789abcdef", "skill": "alpha",
            "skill_sha256": "a" * 64, "tool": "claude-code", "tried": "step 2", "expected": "a script",
            "got": "no script", "fix": None}

    def setUp(self) -> None:
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)

    def test_the_hub_keeps_the_fields_capped_and_checked_with_the_keys_machine(self):
        out = clean_event({**self.SNAG, "machine": "someone-else", "prompt": "secret words"}, "laptop")
        self.assertEqual(out, {**self.SNAG, "machine": "laptop"})
        out = clean_event({**self.SNAG, "got": "x" * 5000, "fix": f"use {GITHUB_TOKEN}", "id": "../../x",
                           "skill_sha256": "nope", "tool": "a b"}, "m")
        self.assertEqual((len(out["got"]), out["fix"], out["id"], out["skill_sha256"], out["tool"]),
                         (FIELD_MAX, None, None, None, None))
        for bad in ({**self.SNAG, "skill": "a b"}, {**self.SNAG, "tried": None, "expected": 3, "got": "x"},
                    {**self.SNAG, "ts": "yesterday"}):
            self.assertIsNone(clean_event(bad, "m"))

    def test_push_sends_snags_only_when_asked(self):
        client = self.root / "client"
        append_event(snags_dir(client), self.SNAG, hubmod.datetime(2026, 12, 14))
        sent: list[dict] = []

        def hub(url, key, body):
            events = json.loads(body)["events"]
            sent.extend(events)
            return 200, {"taken": len(events)}
        self.assertEqual(push(client, "http://x/", "k", hub), (0, 0))
        self.assertEqual(sent, [], "off by default")
        self.assertEqual(push(client, "http://x/", "k", hub, snags=True), (1, 0))
        self.assertEqual([e["schema"] for e in sent], [SNAG_SCHEMA])
        self.assertEqual(push(client, "http://x/", "k", hub, snags=True), (0, 0), "each one once")

    def test_the_hub_writes_snags_to_its_own_snags_files(self):
        state = self.root / "hub"
        keys = hubmod.Keys(self.root / "keys.json")
        keys.add("laptop")
        taken = hubmod.Hub(keys, state).take("laptop", [self.SNAG, {**self.SNAG, "skill": None}])
        self.assertEqual(taken, (1, 1))
        (kept,) = read_snags(state)
        self.assertEqual(kept["machine"], "laptop")


class Counts(unittest.TestCase):
    def setUp(self) -> None:
        self.h = Home(self)
        for name in ("alpha", "beta"):
            self.h.skill(".claude/skills", name)
        self.state = self.h.home / ".local" / "state" / "skill-hall"
        folder = snags_dir(self.state)
        folder.mkdir(parents=True)
        lines = [{"schema": SNAG_SCHEMA, "ts": ago(d), "id": f"{i:016x}", "skill": s, "skill_sha256": None,
                  "tool": "claude-code", "tried": "t t t", "expected": "e e e", "got": f"g{i} g g", "fix": None}
                 for i, (s, d) in enumerate((("alpha", 1), ("alpha", 2), ("alpha", 60), ("beta", 3),
                                             ("not-in-catalog", 1)))]
        (folder / "2026-12.jsonl").write_text("".join(json.dumps(x) + "\n" for x in lines) + "not json\n")

    def test_the_scorecard_counts_snags_per_skill_in_its_window(self):
        done = self.h.run("scorecard", "--out", str(self.h.out), "--days", "30")
        self.assertEqual(done.returncode, 0, done.stderr)
        card = json.loads((self.h.out / "scorecard.json").read_text(encoding="utf-8"))
        rows = {r["name"]: r["snags"] for r in card["skills"]}
        self.assertEqual(rows, {"alpha": 2, "beta": 1})
        self.assertEqual(card["sources"]["snag_events"], 4)
        markdown = (self.h.out / "SCORECARD.md").read_text(encoding="utf-8")
        self.assertIn("| Snags |", markdown)
        self.assertNotIn("g0 g g", markdown, "the scorecard counts snags; their text stays on the page")

    def test_the_page_gets_every_snag_newest_first_with_its_eval_command(self):
        catalog = {"skills": [{"name": n, "agent_tools": ["claude-code"], "variants": [{}]} for n in ("alpha", "beta")],
                   "agent_tools": [{"id": "claude-code"}]}
        m = ui_measures(catalog, self.state, days=30)
        self.assertEqual((m["skills"]["alpha"]["snags"], m["skills"]["beta"]["snags"], m["snags_total"]), (2, 1, 5))
        self.assertEqual([s["skill"] for s in m["snags"]][:2], ["alpha", "not-in-catalog"])
        first = m["snags"][0]
        self.assertEqual(first["command"], "skill-hall snag alpha --problem 'Expected: e e e. Got: g0 g g.'")
        self.assertEqual(set(first), {"id", "ts", "skill", "tool", "machine", "version", "tried", "expected", "got",
                                      "fix", "command"})


if __name__ == "__main__":
    unittest.main()
