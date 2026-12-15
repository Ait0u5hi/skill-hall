"""Tests for scripts/check_public_text.py: each rule refuses a planted example, and clean text passes."""
import importlib.util
import os
import pathlib
import subprocess
import tempfile
import unittest

# CI sets the real private-name list for the check itself; the tests bring lists of their own.
os.environ.pop("PRIVATE_NAMES", None)

ROOT = pathlib.Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("check_public_text", ROOT / "scripts" / "check_public_text.py")
cpt = importlib.util.module_from_spec(spec)
spec.loader.exec_module(cpt)


def git(repo, *args):
    subprocess.run(["git", "-C", str(repo), "-c", "user.name=t", "-c", "user.email=t@example.invalid",
                    *args], check=True, capture_output=True)


class Repo:
    """A throwaway git repo with an origin/main ref at its first commit."""

    def __init__(self, files):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = pathlib.Path(self.tmp.name)
        git(self.root, "init", "-q")
        self.write(files)
        git(self.root, "add", "-A")
        git(self.root, "commit", "-q", "-m", "base")
        git(self.root, "update-ref", "refs/remotes/origin/main", "HEAD")

    def write(self, files):
        for rel, text in files.items():
            p = self.root / rel
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_text(text, encoding="utf-8")

    def commit(self, files, message):
        self.write(files)
        git(self.root, "add", "-A")
        git(self.root, "commit", "-q", "-m", message)

    def findings(self):
        return cpt.check(self.root)[0]

    def close(self):
        self.tmp.cleanup()


CLEAN = {"README.md": "# demo\n\nA tool for teams.\n", "docs/guide.md": "How to use it.\n"}
OWNER = "the " + "owner"
CARD = "9a18cf" + "20f0ba"
LIB = "cl-" + "nhwrczsc"


class TestRules(unittest.TestCase):
    def run_case(self, files, message=None):
        r = Repo(CLEAN)
        try:
            if message is None:
                r.write(files)
                git(r.root, "add", "-A")
            else:
                r.commit(files, message)
            return r.findings()
        finally:
            r.close()

    def test_clean_passes(self):
        self.assertEqual(self.run_case({}), [])

    def test_phrase(self):
        f = self.run_case({"docs/a.md": f"Decided by {OWNER.title()} on a day.\n"})
        self.assertTrue(any("docs/a.md:1: [phrase]" in x for x in f), f)

    def test_each_phrase_is_caught(self):
        for p in cpt.PHRASES:
            with self.subTest(p=p):
                self.assertTrue(cpt.text_findings(f"x {p} y", str), p)

    def test_phrase_needs_whole_words(self):
        self.assertEqual(cpt.text_findings("the owners-guide and theowner", str), [])

    def test_library_id(self):
        f = self.run_case({"docs/a.md": f"see {LIB} for this\n"})
        self.assertTrue(any("[library-id]" in x for x in f), f)

    def test_card_id(self):
        f = self.run_case({"docs/a.md": f"done in {CARD}\n"})
        self.assertTrue(any("[card-id]" in x for x in f), f)

    def test_card_id_shape_in_url_and_fence_is_left(self):
        text = f"see https://example.org/x/{CARD}/y\n```\n{CARD}\n```\n"
        self.assertEqual(self.run_case({"docs/a.md": text}), [])

    def test_hex_without_a_letter_or_digit_is_left(self):
        self.assertEqual(cpt.text_findings("123456789012 and abcdefabcdef", str), [])

    def test_file_outside_allowlist(self):
        f = self.run_case({".github/public-text-files.txt": "README.md\ndocs/*\n.github/*\n", "notes/x.txt": "ok\n"})
        self.assertTrue(any(x.startswith("notes/x.txt: [file]") for x in f), f)

    def test_allow_marker_lets_one_line_only(self):
        text = f"{OWNER} here <!-- {cpt.ALLOW_MARKER} -->\n{OWNER} again\n"
        f = self.run_case({"docs/a.md": text})
        self.assertEqual(len(f), 1, f)
        self.assertIn("docs/a.md:2:", f[0])

    def test_commit_message(self):
        f = self.run_case({"docs/b.md": "fine\n"}, message=f"Fix it\n\nAs {OWNER} asked in {CARD}.")
        self.assertTrue(any("[commit phrase]" in x for x in f), f)
        self.assertTrue(any("[commit card-id]" in x for x in f), f)

    def test_no_origin_main_skips_commit_messages(self):
        r = Repo(CLEAN)
        try:
            git(r.root, "update-ref", "-d", "refs/remotes/origin/main")
            r.commit({"docs/b.md": "fine\n"}, f"As {OWNER} asked")
            findings, has_base = cpt.check(r.root)
            self.assertEqual((findings, has_base), ([], False))
        finally:
            r.close()

    def test_main_exit_codes(self):
        r = Repo(CLEAN)
        try:
            git(r.root, "config", "publictext.names", "none")
            self.assertEqual(cpt.main([str(r.root)]), 0)
            r.write({"docs/a.md": f"{OWNER}\n"})
            git(r.root, "add", "-A")
            self.assertEqual(cpt.main([str(r.root)]), 1)
            with self.assertRaises(SystemExit) as bad:   # two roots: usage error
                cpt.main(["a", "b"])
            self.assertEqual(bad.exception.code, 2)
        finally:
            r.close()


class TestBypassesFromReview(unittest.TestCase):
    """Each way the first review got insider text past the check."""

    def assert_caught(self, text, rule="[phrase]"):
        f = cpt.text_findings(text, lambda n: f"x:{n}")
        self.assertTrue(any(rule in x for x in f), (text, f))
        return f

    def test_phrase_across_a_line_break_names_its_first_line(self):
        f = self.assert_caught("intro\ndecided by the\nowner.\n")
        self.assertTrue(any(x.startswith("x:2:") for x in f), f)

    def test_typographic_apostrophe(self):
        self.assert_caught("by owner\u2019s rule")
        self.assert_caught("by owner\u2018s rule")
        self.assert_caught("by owner\u02bcs rule")

    def test_spacing(self):
        self.assert_caught("the  owner")
        self.assert_caught("the\u00a0owner")
        self.assert_caught("our \t private repository")

    def test_markdown_emphasis(self):
        self.assert_caught("the **owner**")
        self.assert_caught("the _owner_")
        self.assert_caught("**our private** repository")

    def test_uppercase_library_id(self):
        self.assert_caught("see " + "CL-" + "NHWRCZSC", "[library-id]")

    def test_commit_body_wrapped_inside_a_phrase(self):
        r = Repo(CLEAN)
        try:
            r.commit({"docs/b.md": "fine\n"}, "Fix it\n\nAs decided by the\nowner yesterday.")
            self.assertTrue(any("[commit phrase]" in x for x in r.findings()))
        finally:
            r.close()

    def test_any_text_file_is_scanned_whatever_its_suffix(self):
        r = Repo(CLEAN)
        try:
            r.write({"docs/x.svg": f"<svg><text>{OWNER}</text></svg>\n"})
            git(r.root, "add", "-A")
            self.assertTrue(any(x.startswith("docs/x.svg:1: [phrase]") for x in r.findings()))
        finally:
            r.close()

    def test_binary_file_is_not_scanned(self):
        r = Repo(CLEAN)
        try:
            (r.root / "docs").mkdir(exist_ok=True)
            (r.root / "docs" / "x.png").write_bytes(b"\x89PNG\0" + OWNER.encode())
            git(r.root, "add", "-A")
            self.assertEqual(r.findings(), [])
        finally:
            r.close()

    def test_words_that_only_contain_a_phrase_stay_clean(self):
        self.assertEqual(cpt.text_findings("the owners and theowner and our privateer", str), [])


class TestBypassesFromSecondReview(unittest.TestCase):
    """Ways the second review got insider text past the check."""

    def caught(self, text, rule="[phrase]"):
        f = cpt.text_findings(text, lambda n: f"x:{n}")
        return any(rule in x for x in f)

    def test_phrase_wrapped_across_comment_lines(self):
        for prefix in ("# ", "## ", "// ", "-- ", "; ", " * ", "> ", ">> "):
            with self.subTest(prefix=prefix):
                self.assertTrue(self.caught(f"{prefix}decided by the\n{prefix}owner\n"), prefix)

    def test_comment_markers_do_not_create_phrases_out_of_code(self):
        self.assertEqual(cpt.text_findings("x = 1  # the\ny = 2  # values\n", str), [])

    def test_zero_width_and_entities(self):
        for gap in ("\u200b ", " \u200b", "&nbsp;", "&#160;", "&#xa0;"):
            with self.subTest(gap=gap):
                self.assertTrue(self.caught(f"the{gap}owner"), gap)
        self.assertTrue(self.caught("by owner&rsquo;s rule"))
        self.assertTrue(self.caught("by owner&#8217;s rule"))

    def test_link_around_a_word(self):
        self.assertTrue(self.caught("the [owner](https://example.org)"))
        self.assertTrue(self.caught("[our private](x) repository"))

    def test_table_cells_and_hyphens(self):
        self.assertTrue(self.caught("| the | owner |"))
        self.assertTrue(self.caught("the-owner"))

    def test_text_that_is_not_utf8(self):
        r = Repo(CLEAN)
        try:
            (r.root / "docs").mkdir(exist_ok=True)
            (r.root / "docs" / "latin1.txt").write_bytes(f"caf\xe9 {OWNER}\n".encode("latin-1"))
            (r.root / "docs" / "utf16.txt").write_bytes(f"{OWNER}\n".encode("utf-16"))
            git(r.root, "add", "-A")
            f = r.findings()
            self.assertTrue(any(x.startswith("docs/latin1.txt:1:") for x in f), f)
            self.assertTrue(any(x.startswith("docs/utf16.txt:1:") for x in f), f)
        finally:
            r.close()

    def test_rev_mode_checks_a_commit_not_the_working_tree(self):
        r = Repo(CLEAN)
        try:
            git(r.root, "checkout", "-q", "-b", "side")
            r.commit({"docs/p.md": f"{OWNER}\n"}, "Side page")
            side = subprocess.run(["git", "-C", str(r.root), "rev-parse", "HEAD"], capture_output=True,
                                  text=True, check=True).stdout.strip()
            git(r.root, "checkout", "-q", "-")
            self.assertEqual(r.findings(), [])
            findings, _ = cpt.check(r.root, rev=side)
            self.assertTrue(any(x.startswith("docs/p.md:1: [phrase]") for x in findings), findings)
        finally:
            r.close()


class TestFollowUps(unittest.TestCase):
    """Findings left open by the approved review of the check."""

    def caught(self, text, prose=True):
        return any("[phrase]" in x for x in cpt.text_findings(text, str, prose=prose))

    def test_snake_case_names_in_code_pass(self):
        r = Repo(CLEAN)
        try:
            r.write({"scripts/x.py": "get_the_owner = 1\nour_tools = []\nthe_owner_id = 2\n"})
            git(r.root, "add", "-A")
            self.assertEqual(r.findings(), [])
        finally:
            r.close()

    def test_emphasis_in_prose_still_fails(self):
        self.assertTrue(self.caught("the _owner_"))
        self.assertTrue(self.caught("the __owner__"))

    def test_more_shapes_between_words(self):
        for text in ("the `owner`", "the [owner][1]", "the <b>owner</b>", "the\u2013owner",
                     "the\u2014owner", "the\u2011owner", "by owner\uff07s rule", "the\\ owner",
                     "the owner-approved plan", "ow\u00adner of the \u00adowner"):
            with self.subTest(text=text):
                self.assertTrue(self.caught(text), text)

    def test_a_range_checks_the_files_of_every_commit(self):
        r = Repo(CLEAN)
        try:
            r.commit({"docs/p.md": f"{OWNER}\n"}, "Add a page")
            r.commit({"docs/p.md": "fine\n"}, "Reword the page")
            findings, _ = cpt.check(r.root, rev_range=["origin/main..HEAD"])
            self.assertTrue(any("docs/p.md:1: [phrase]" in x and "commit " in x for x in findings), findings)
        finally:
            r.close()


class TestPrePushHook(unittest.TestCase):
    """.githooks/pre-push refuses a push whose tree or pushed commit messages fail the check."""

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        t = pathlib.Path(self.tmp.name)
        self.remote, self.work, self.gate_log = t / "remote.git", t / "work", t / "gate.log"
        gate = t / "gate.sh"
        gate.write_text(f"#!/bin/sh\necho \"$@\" >> '{self.gate_log}'\nexit 0\n", encoding="utf-8")
        gate.chmod(0o755)
        subprocess.run(["git", "init", "-q", "--bare", str(self.remote)], check=True)
        subprocess.run(["git", "init", "-q", "-b", "main", str(self.work)], check=True)
        for rel in ("scripts/check_public_text.py", ".githooks/pre-push"):
            dst = self.work / rel
            dst.parent.mkdir(parents=True, exist_ok=True)
            dst.write_bytes((ROOT / rel).read_bytes())
            dst.chmod(0o755)
        (self.work / "README.md").write_text("# demo\n", encoding="utf-8")
        for k, v in (("core.hooksPath", ".githooks"), ("leakgate.path", str(gate)), ("publictext.names", "none")):
            git(self.work, "config", k, v)
        git(self.work, "remote", "add", "origin", str(self.remote))
        git(self.work, "add", "-A")
        git(self.work, "commit", "-q", "-m", "Start")

    def tearDown(self):
        self.tmp.cleanup()

    def push(self):
        return subprocess.run(["git", "-C", str(self.work), "push", "-q", "origin", "main"],
                              capture_output=True, text=True)

    def test_clean_push_passes_and_runs_the_leak_gate(self):
        r = self.push()
        self.assertEqual(r.returncode, 0, r.stderr)
        calls = self.gate_log.read_text()
        self.assertIn("--tree", calls)
        self.assertIn("--range", calls)

    def test_insider_text_in_the_tree_is_refused(self):
        self.assertEqual(self.push().returncode, 0)
        (self.work / "README.md").write_text(f"# demo\nBy {OWNER}.\n", encoding="utf-8")
        git(self.work, "commit", "-q", "-am", "Edit")
        r = self.push()
        self.assertNotEqual(r.returncode, 0)
        self.assertIn("[phrase]", r.stdout + r.stderr)

    def test_insider_text_in_a_pushed_commit_message_is_refused(self):
        self.assertEqual(self.push().returncode, 0)
        (self.work / "docs").mkdir()
        (self.work / "docs" / "a.md").write_text("fine\n", encoding="utf-8")
        git(self.work, "add", "-A")
        git(self.work, "commit", "-q", "-m", "Add a page\n\nAs decided by the\nowner.")
        r = self.push()
        self.assertNotEqual(r.returncode, 0)
        self.assertIn("[commit phrase]", r.stdout + r.stderr)


    def test_pushing_a_branch_that_is_not_checked_out_checks_that_branch(self):
        self.assertEqual(self.push().returncode, 0)
        git(self.work, "checkout", "-q", "-b", "side")
        (self.work / "README.md").write_text(f"# demo\nBy {OWNER}.\n", encoding="utf-8")
        git(self.work, "commit", "-q", "-am", "Edit")
        git(self.work, "checkout", "-q", "main")
        r = subprocess.run(["git", "-C", str(self.work), "push", "-q", "origin", "side"],
                           capture_output=True, text=True)
        self.assertNotEqual(r.returncode, 0, r.stderr)
        self.assertIn("[phrase]", r.stdout + r.stderr)

    def test_text_added_then_removed_inside_a_push_is_refused(self):
        self.assertEqual(self.push().returncode, 0)
        (self.work / "README.md").write_text(f"# demo\nBy {OWNER}.\n", encoding="utf-8")
        git(self.work, "commit", "-q", "-am", "Edit")
        (self.work / "README.md").write_text("# demo\n", encoding="utf-8")
        git(self.work, "commit", "-q", "-am", "Undo")
        r = self.push()
        self.assertNotEqual(r.returncode, 0, r.stderr)
        self.assertIn("[phrase]", r.stdout + r.stderr)

    def test_taking_in_commits_already_on_the_remote_does_not_rescan_them(self):
        # A commit the remote already has (say a squash merge made on the forge) is public already: merging it into
        # a branch and pushing that branch checks only the new commits.
        self.assertEqual(self.push().returncode, 0)
        git(self.work, "branch", "side")
        self.assertEqual(subprocess.run(["git", "-C", str(self.work), "push", "-q", "origin", "side"],
                                        capture_output=True, text=True).returncode, 0)
        (self.work / "docs").mkdir()
        (self.work / "docs" / "a.md").write_text("fine\n", encoding="utf-8")
        git(self.work, "add", "-A")
        git(self.work, "commit", "-q", "-m", "Add a page\n\nAs decided by the\nowner.")
        made_on_the_forge = subprocess.run(["git", "-C", str(self.work), "-c", "core.hooksPath=/dev/null", "push",
                                            "-q", "origin", "main"], capture_output=True, text=True)
        self.assertEqual(made_on_the_forge.returncode, 0, made_on_the_forge.stderr)
        git(self.work, "checkout", "-q", "side")
        (self.work / "docs").mkdir(exist_ok=True)
        (self.work / "docs" / "b.md").write_text("fine\n", encoding="utf-8")
        git(self.work, "add", "-A")
        git(self.work, "commit", "-q", "-m", "Add b")
        git(self.work, "merge", "-q", "--no-edit", "main")
        r = subprocess.run(["git", "-C", str(self.work), "push", "-q", "origin", "side"], capture_output=True, text=True)
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        git(self.work, "commit", "-q", "--allow-empty", "-m", "More\n\nAs decided by the\nowner.")
        r = subprocess.run(["git", "-C", str(self.work), "push", "-q", "origin", "side"], capture_output=True, text=True)
        self.assertNotEqual(r.returncode, 0, "a new commit is still checked")
        self.assertIn("[commit phrase]", r.stdout + r.stderr)

    def test_no_leak_gate_configured_refuses(self):
        git(self.work, "config", "--unset", "leakgate.path")
        r = self.push()
        self.assertNotEqual(r.returncode, 0)
        self.assertIn("leakgate.path", r.stderr)


if __name__ == "__main__":
    unittest.main()
