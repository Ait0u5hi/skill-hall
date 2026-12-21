"""`skill-hall lint`: the reference validator on each catalogued skill, kept for the web view and the scorecard."""

from __future__ import annotations

import json
import shutil
import sys
import unittest
from pathlib import Path

from catalog_fixtures import Home

AGENTSKILLS = Path(sys.executable).parent / "agentskills"


class Split(unittest.TestCase):
    """An unknown front-matter field is a warning; every other finding of the validator stays a problem."""

    HEADER = "Validation failed for <skill folder>:"
    FIELDS = ("- Unexpected fields in frontmatter: argument-hint. Only ['allowed-tools', 'compatibility', "
              "'description', 'license', 'metadata', 'name'] are allowed.")

    def test_only_unknown_fields_means_no_problem(self):
        from skill_hall.library import split_reference
        self.assertEqual(split_reference([self.HEADER, self.FIELDS]), ([], [self.FIELDS]))

    def test_a_real_problem_is_kept_with_its_header(self):
        from skill_hall.library import split_reference
        name = "- Skill name 'x_y' contains invalid characters. Only letters, digits, and hyphens are allowed."
        self.assertEqual(split_reference([self.HEADER, self.FIELDS, name]), ([self.HEADER, name], [self.FIELDS]))
        for line in ("- Missing required field in frontmatter: description", "the validator crashed: boom",
                     "exit 2", "- Directory name 'a' must match skill name 'b'"):
            with self.subTest(line=line):
                self.assertEqual(split_reference([self.HEADER, line])[0], [self.HEADER, line])

    def test_a_hooks_field_stays_a_problem(self):
        from skill_hall.library import split_reference
        for fields in ("hooks", "author, hooks", "hooks, zeta"):
            line = f"- Unexpected fields in frontmatter: {fields}. Only ['allowed-tools', 'name'] are allowed."
            with self.subTest(fields=fields):
                self.assertEqual(split_reference([self.HEADER, line]), ([self.HEADER, line], []))

    def test_a_field_named_like_the_warning_inside_another_line_is_still_a_problem(self):
        from skill_hall.library import split_reference
        line = "- Field 'description' must be a non-empty string; Unexpected fields in frontmatter: x"
        self.assertEqual(split_reference([line]), ([line], []))


@unittest.skipUnless(AGENTSKILLS.is_file() or shutil.which("agentskills"), "the reference validator is not installed")
class Lint(unittest.TestCase):
    def setUp(self) -> None:
        self.h = Home(self)
        self.good = self.h.skill(".claude/skills", "alpha")
        self.bad = self.h.skill(".claude/skills", "beta", frontmatter="name: Not-The-Folder\ndescription: x\n")
        self.state = self.h.home / ".local" / "state" / "skill-hall"

    def lint(self, *args: str):
        return self.h.run("lint", *args)

    def kept(self, name: str) -> dict:
        return json.loads((self.state / "lint" / f"{name}.json").read_text(encoding="utf-8"))

    def test_each_skill_is_linted_and_kept_without_its_path(self):
        done = self.lint()
        self.assertEqual(done.returncode, 1, done.stdout + done.stderr)
        self.assertIn("PASS  alpha", done.stdout)
        self.assertRegex(done.stdout, r"FAIL  (beta|Not-The-Folder)")
        self.assertIn("2 skill(s) linted, 1 with problems", done.stdout)
        alpha = self.kept("alpha")
        self.assertEqual((alpha["passed"], alpha["problems"], alpha["validator"]["name"]), (True, [], "skills-ref"))
        failed = [p for p in (self.state / "lint").glob("*.json") if not json.loads(p.read_text())["passed"]]
        self.assertEqual(len(failed), 1)
        self.assertNotIn(str(self.h.home), failed[0].read_text(encoding="utf-8"))
        self.assertNotIn(str(self.h.home), done.stdout)

    def test_a_field_the_spec_does_not_name_warns_and_still_passes(self):
        self.h.skill(".claude/skills", "gamma", frontmatter="name: gamma\ndescription: x\nargument-hint: '[file]'\n")
        self.h.skill(".claude/skills", "delta", frontmatter="name: delta\ndescription: ''\nauthor: someone\n")
        done = self.lint("gamma", "delta")
        self.assertEqual(done.returncode, 1, done.stdout + done.stderr)
        self.assertIn("PASS  gamma (warning: - Unexpected fields in frontmatter: argument-hint", done.stdout)
        gamma, delta = self.kept("gamma"), self.kept("delta")
        self.assertEqual((gamma["passed"], gamma["problems"], gamma["rules"]), (True, [], 1))
        self.assertEqual(len(gamma["warnings"]), 1)
        self.assertFalse(delta["passed"], "an empty description still fails")
        self.assertFalse(any("Unexpected fields" in p for p in delta["problems"]), delta["problems"])
        self.assertTrue(any("author" in w for w in delta["warnings"]), delta["warnings"])

    def test_a_validator_crash_is_kept_as_its_error_without_its_traceback(self):
        folder = self.h.skill(".claude/skills", "gamma")
        (folder / "SKILL.md").write_bytes(b"---\nname: gamma\ndescription: x\n---\n\xff\xfe not UTF-8\n")
        done = self.lint("gamma")
        self.assertEqual(done.returncode, 1, done.stdout + done.stderr)
        problems = self.kept("gamma")["problems"]
        self.assertEqual(len(problems), 1, problems)
        self.assertTrue(problems[0].startswith("the validator crashed: "), problems)
        self.assertNotIn("Traceback", done.stdout)
        self.assertNotIn(sys.prefix, json.dumps(problems), "the validator's own files are not named")

    def test_names_that_read_alike_once_made_plain_keep_two_records(self):
        from skill_hall.lint import _safe
        self.assertEqual(_safe("alpha"), "alpha")
        self.assertNotEqual(_safe("ünï"), _safe("_n_"))
        self.assertNotEqual(_safe("a b"), _safe("a_b"))
        self.assertRegex(_safe(".."), r"^\.\.-[0-9a-f]{16}$")

    def test_named_skills_only_and_an_unknown_name_is_a_usage_error(self):
        self.assertEqual(self.lint("alpha").returncode, 0)
        self.assertEqual([p.name for p in (self.state / "lint").glob("*.json")], ["alpha.json"])
        done = self.lint("no-such-skill")
        self.assertEqual(done.returncode, 2)
        self.assertIn("not a catalogued skill", done.stderr)

    def test_a_missing_validator_is_a_usage_error(self):
        done = self.lint("--skills-ref", str(self.h.root / "nothing-here"))
        self.assertEqual(done.returncode, 2)

    def test_the_scorecard_and_measures_carry_the_result_and_say_when_it_is_for_another_version(self):
        self.assertEqual(self.lint("alpha").returncode, 0)
        done = self.h.run("scorecard", "--out", str(self.h.out))
        self.assertEqual(done.returncode, 0, done.stderr)
        card = json.loads((self.h.out / "scorecard.json").read_text(encoding="utf-8"))
        row = next(r for r in card["skills"] if r["name"] == "alpha")
        self.assertEqual((row["lint"]["passed"], row["lint"]["current"]), (True, True))
        self.assertIsNone(row["scan"], "scan is still not measured")
        (self.good / "SKILL.md").write_text((self.good / "SKILL.md").read_text() + "\nA new line.\n")
        self.h.run("scorecard", "--out", str(self.h.out))
        card = json.loads((self.h.out / "scorecard.json").read_text(encoding="utf-8"))
        row = next(r for r in card["skills"] if r["name"] == "alpha")
        self.assertIs(row["lint"]["current"], False, "a result for an earlier version is not the skill's state now")


if __name__ == "__main__":
    unittest.main()
