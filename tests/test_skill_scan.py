"""`skill-hall scan`: Gitleaks, Bandit and Semgrep on each catalogued skill, kept without the matched text."""

from __future__ import annotations

import json
import os
import secrets
import shutil
import string
import sys
import textwrap
import unittest
from pathlib import Path

from catalog_fixtures import Home

# A real Gitleaks for the one test that runs it: $GITLEAKS, else gitleaks on PATH.
REAL_GITLEAKS = Path(os.environ.get("GITLEAKS") or shutil.which("gitleaks") or "/nonexistent")


def fake(path: Path, report: object, code: int = 0, version: str = "9.9.9") -> str:
    """A stand-in scanner that prints its version for --version or `version`, else the given JSON report."""
    path.write_text(textwrap.dedent(f"""\
        #!{sys.executable}
        import json, sys
        if sys.argv[1:] in (["--version"], ["version"]):
            print("{version}")
            sys.exit(0)
        with open({str(path) + ".argv"!r}, "a") as fh:
            fh.write(json.dumps(sys.argv[1:]) + "\\n")
        print(json.dumps({report!r}))
        sys.exit({code})
        """), encoding="utf-8")
    path.chmod(0o755)
    return str(path)


class Scan(unittest.TestCase):
    def setUp(self) -> None:
        self.h = Home(self)
        self.skill = self.h.skill(".claude/skills", "alpha", files={"scripts/run.py": "import subprocess\n"})
        self.bin = self.h.root / "bin"
        self.bin.mkdir()
        self.state = self.h.home / ".local" / "state" / "skill-hall"

    def scan(self, *args: str):
        return self.h.run("scan", *args, env={"PATH": str(self.bin)})

    def kept(self) -> dict:
        return json.loads((self.state / "scan" / "alpha.json").read_text(encoding="utf-8"))

    def test_findings_are_kept_by_rule_file_and_line_never_the_matched_text(self):
        hit = "s3cr3t-" + secrets.token_hex(8)
        leaks = fake(self.bin / "gl", [{"RuleID": "github-pat", "Description": "A GitHub token", "StartLine": 3,
                                        "File": str(self.skill / "notes.md"), "Match": hit, "Secret": hit}],
                     code=1)
        band = fake(self.bin / "bd", {"results": [{"test_id": "B404", "issue_severity": "LOW", "line_number": 1,
                                                   "filename": str(self.skill / "scripts" / "run.py"),
                                                   "issue_text": "subprocess", "code": hit}], "errors": []})
        done = self.scan("--gitleaks", leaks, "--bandit", band)
        self.assertEqual(done.returncode, 1, done.stdout + done.stderr)
        self.assertIn("FIND   alpha: gitleaks github-pat in notes.md:3", done.stdout)
        self.assertIn("not run: semgrep", done.stdout)
        rec = self.kept()
        self.assertEqual([(f["tool"], f["rule"], f["file"], f["line"]) for f in rec["findings"]],
                         [("gitleaks", "github-pat", "notes.md", 3), ("bandit", "B404", "scripts/run.py", 1)])
        self.assertEqual(rec["tools"]["gitleaks"], {"ran": True, "version": "9.9.9", "findings": 1})
        self.assertFalse(rec["tools"]["semgrep"]["ran"])
        text = (self.state / "scan" / "alpha.json").read_text(encoding="utf-8")
        self.assertNotIn(hit, text)
        self.assertNotIn(str(self.h.home), text)
        self.assertNotIn(hit, done.stdout)
        argv = json.loads((self.bin / "gl.argv").read_text().splitlines()[0])
        self.assertIn("--redact", argv)
        self.assertIn("--ignore-gitleaks-allow", argv)

    def test_a_missing_scanner_is_reported_not_a_failure(self):
        band = fake(self.bin / "bandit", {"results": [], "errors": []})
        done = self.scan("--bandit", band)
        self.assertEqual(done.returncode, 0, done.stdout + done.stderr)
        self.assertIn("CLEAN  alpha", done.stdout)
        self.assertIn("not run: gitleaks (install Gitleaks", done.stdout)
        self.assertIn("not installed", self.kept()["tools"]["gitleaks"]["why"])

    def test_no_scanner_at_all_is_a_usage_error(self):
        done = self.scan()
        self.assertEqual(done.returncode, 2)
        self.assertIn("no scanner is installed", done.stderr)

    def test_semgrep_runs_only_with_a_local_rules_file_and_without_metrics(self):
        sg = fake(self.bin / "semgrep", {"results": [{"check_id": "r1", "path": str(self.skill / "SKILL.md"),
                                                      "start": {"line": 2}, "extra": {"severity": "WARNING",
                                                                                      "message": "m"}}]}, code=1)
        rules = self.h.root / "rules.yml"
        rules.write_text("rules: []\n")
        self.assertEqual(self.scan("--semgrep", sg).returncode, 2, "semgrep without rules is no scanner")
        done = self.scan("--semgrep", sg, "--semgrep-config", str(rules))
        self.assertEqual(done.returncode, 1, done.stdout + done.stderr)
        argv = json.loads((self.bin / "semgrep.argv").read_text().splitlines()[-1])
        self.assertEqual(argv[:3], ["scan", "--config", str(rules)])
        self.assertIn("--metrics", argv)
        self.assertEqual(argv[argv.index("--metrics") + 1], "off")
        self.assertEqual(self.kept()["findings"][0]["severity"], "warning")

    def test_a_scanner_that_fails_is_said_and_others_still_run(self):
        leaks = fake(self.bin / "gl", [], code=7)
        band = fake(self.bin / "bd", {"results": [], "errors": []})
        self.assertEqual(self.scan("--gitleaks", leaks, "--bandit", band).returncode, 0)
        self.assertEqual(self.kept()["tools"]["gitleaks"]["why"], "exited 7")
        self.assertTrue(self.kept()["tools"]["bandit"]["ran"])

    def test_the_scorecard_carries_the_result(self):
        band = fake(self.bin / "bd", {"results": [], "errors": []})
        self.assertEqual(self.scan("--bandit", band).returncode, 0)
        done = self.h.run("scorecard", "--out", str(self.h.out))
        self.assertEqual(done.returncode, 0, done.stderr)
        row = next(r for r in json.loads((self.h.out / "scorecard.json").read_text())["skills"] if r["name"] == "alpha")
        self.assertEqual((row["scan"]["findings"], row["scan"]["ran"], row["scan"]["current"]), (0, ["bandit"], True))

    @unittest.skipUnless(REAL_GITLEAKS.is_file() and os.access(REAL_GITLEAKS, os.X_OK), "gitleaks is not installed")
    def test_real_gitleaks_finds_a_token_and_the_token_is_not_kept(self):
        token = "ghp_" + "".join(secrets.choice(string.ascii_letters + string.digits) for _ in range(36))
        (self.skill / "notes.md").write_text(f'token = "{token}"\n')
        done = self.scan("--gitleaks", str(REAL_GITLEAKS))
        self.assertEqual(done.returncode, 1, done.stdout + done.stderr)
        rec = self.kept()
        self.assertIn(("gitleaks", "notes.md", 1), [(f["tool"], f["file"], f["line"]) for f in rec["findings"]])
        self.assertNotIn(token, (self.state / "scan" / "alpha.json").read_text())
        self.assertNotIn(token, done.stdout)


if __name__ == "__main__":
    unittest.main()
