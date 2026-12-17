"""`skill-hall init` and `skill-hall check`, run as the program: each planted fault must fail with its named code.

The reference validator is the pinned skills-ref in the repo's environment (requirements-ci.txt). Git runs with the
global and system configuration switched off, and with every GIT_* variable dropped, so a user's settings or a hook's
GIT_DIR cannot change a result.
"""

from __future__ import annotations

import os
import shutil
import stat
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

from skill_hall import library

FIXTURES = Path(__file__).resolve().parent / "fixtures" / "library" / "skills"
MAINTAINER = "@example-maintainer"
GIT_ENV = {k: v for k, v in os.environ.items() if not k.startswith("GIT_")}
GIT_ENV.update({"GIT_CONFIG_GLOBAL": os.devnull, "GIT_CONFIG_NOSYSTEM": "1"})


def skill_hall(*args: str, cwd: Path | None = None, env: dict | None = None) -> subprocess.CompletedProcess:
    return subprocess.run([sys.executable, "-m", "skill_hall", *args], cwd=cwd, env=env or GIT_ENV,
                          capture_output=True, text=True)


def frontmatter_set(skill_md: Path, key: str, value: str) -> None:
    """Replace one front matter line (top level or under metadata), or add it after the name line."""
    lines = skill_md.read_text().split("\n")
    for i, line in enumerate(lines):
        if line.strip().startswith(f"{key}:"):
            lines[i] = line[: len(line) - len(line.lstrip())] + f"{key}: {value}"
            break
    else:
        lines.insert(lines.index(next(x for x in lines if x.startswith("name:"))) + 1, f"{key}: {value}")
    skill_md.write_text("\n".join(lines))


def frontmatter_drop(skill_md: Path, key: str) -> None:
    skill_md.write_text("\n".join(x for x in skill_md.read_text().split("\n") if not x.strip().startswith(f"{key}:")))


def skill_text(name: str, body: str = "", status: str = "stable") -> str:
    return (f"---\nname: {name}\ndescription: Test skill {name}.\nlicense: Apache-2.0\nmetadata:\n  author: test\n"
            f"  status: {status}\n---\n\n# {name}\n\n{body}")


class Library(unittest.TestCase):
    """A copy of the fixture library, not a git repository: checks run with --no-frozen."""

    def setUp(self) -> None:
        self._tmp = tempfile.TemporaryDirectory()
        self.lib = Path(self._tmp.name) / "lib"
        self.root = self.lib / "skills"
        shutil.copytree(FIXTURES, self.root)
        (self.lib / "CODEOWNERS").write_text(f"* {MAINTAINER}\n")

    def tearDown(self) -> None:
        self._tmp.cleanup()

    def check(self, *args: str) -> subprocess.CompletedProcess:
        return skill_hall("check", str(self.lib), "--no-frozen", *args)

    def assertFinding(self, result: subprocess.CompletedProcess, code: str, text: str = "") -> None:
        self.assertEqual(result.returncode, 1, result.stdout + result.stderr)
        lines = [x for x in result.stdout.splitlines() if x.startswith(f"FAIL {code} ")]
        self.assertTrue(lines, f"no FAIL {code} in:\n{result.stdout}")
        if text:
            self.assertTrue(any(text in x for x in lines), f"no FAIL {code} with {text!r} in:\n{result.stdout}")

    def assertClean(self, result: subprocess.CompletedProcess) -> None:
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertNotIn("FAIL", result.stdout)


class LayoutTests(Library):
    def test_fixture_library_passes(self):
        result = self.check()
        self.assertClean(result)
        self.assertIn("5 skill(s)", result.stdout)
        self.assertIn("skills-ref 0.1.1", result.stdout)

    def test_readme_in_tier_is_allowed(self):
        (self.root / "core" / "README.md").write_text("# core\n")
        self.assertClean(self.check())

    def test_skill_in_unknown_tier_fails(self):
        (self.root / "misc").mkdir()
        shutil.move(self.root / "core" / "fixture-core", self.root / "misc" / "fixture-core")
        self.assertFinding(self.check(), "LAYOUT-TIER")

    def test_skill_without_a_tier_fails(self):
        shutil.move(self.root / "core" / "fixture-core", self.root / "fixture-core")
        self.assertFinding(self.check(), "LAYOUT-TIER")

    def test_skill_inside_a_skill_fails(self):
        inner = self.root / "core" / "fixture-core" / "inner"
        inner.mkdir()
        shutil.copy(self.root / "core" / "fixture-core" / "SKILL.md", inner / "SKILL.md")
        self.assertFinding(self.check(), "LAYOUT-DEPTH")

    def test_lowercase_skill_file_fails(self):
        skill = self.root / "core" / "fixture-core"
        (skill / "SKILL.md").rename(skill / "skill.md")
        self.assertFinding(self.check(), "LAYOUT-CASE")

    def test_folder_without_skill_file_fails(self):
        (self.root / "core" / "half-made").mkdir()
        (self.root / "core" / "half-made" / "notes.md").write_text("notes\n")
        self.assertFinding(self.check(), "LAYOUT-NO-SKILL")

    def test_stray_files_fail(self):
        (self.root / "notes.txt").write_text("notes\n")
        (self.root / "core" / "notes.md").write_text("notes\n")
        result = self.check()
        self.assertFinding(result, "LAYOUT-STRAY", "notes.txt")
        self.assertFinding(result, "LAYOUT-STRAY", "notes.md")

    def test_non_tier_folder_without_skills_fails(self):
        (self.root / "misc").mkdir()
        (self.root / "misc" / "notes.md").write_text("notes\n")
        self.assertFinding(self.check(), "LAYOUT-STRAY")

    def test_same_name_in_two_tiers_fails(self):
        shutil.copytree(self.root / "core" / "fixture-core", self.root / "domain" / "fixture-core")
        self.assertFinding(self.check(), "LAYOUT-DUPLICATE")

    def test_missing_root_fails(self):
        self.assertFinding(self.check("--root", "absent"), "LAYOUT-ROOT")

    def test_symlinked_root_fails(self):
        (self.lib / "linked").symlink_to(self.root, target_is_directory=True)
        self.assertFinding(self.check("--root", "linked"), "LAYOUT-SYMLINK")

    def test_symlinked_skill_folder_fails(self):
        outside = self.lib.parent / "outside" / "linked"
        shutil.copytree(self.root / "core" / "fixture-core", outside)
        (self.root / "core" / "linked").symlink_to(outside, target_is_directory=True)
        self.assertFinding(self.check(), "LAYOUT-SYMLINK")

    def test_broken_symlink_is_a_finding_not_a_crash(self):
        (self.root / "core" / "dangling").symlink_to(self.lib.parent / "nowhere")
        result = self.check()
        self.assertFinding(result, "LAYOUT-SYMLINK")
        self.assertNotIn("Traceback", result.stderr)

    def test_symlinked_evals_folder_fails(self):
        evals = self.root / "core" / "fixture-core" / "evals"
        shutil.move(evals, self.lib.parent / "shared-evals")
        evals.symlink_to(self.lib.parent / "shared-evals", target_is_directory=True)
        self.assertFinding(self.check(), "LAYOUT-SYMLINK")

    def test_eval_folder_in_another_case_fails(self):
        skill = self.root / "core" / "fixture-core"
        (skill / "evals").rename(skill / "Evals")
        self.assertFinding(self.check(), "LAYOUT-CASE")

    def test_skill_template_inside_a_skill_fails(self):
        template = self.root / "core" / "fixture-core" / "assets" / "template"
        template.mkdir(parents=True)
        (template / "SKILL.md").write_text("---\nname: your-skill\ndescription: Template.\n---\n")
        self.assertFinding(self.check(), "LAYOUT-DEPTH")

    def test_empty_library_is_a_note_not_a_failure(self):
        shutil.rmtree(self.root)
        self.root.mkdir()
        result = self.check()
        self.assertClean(result)
        self.assertIn("NOTE EMPTY", result.stdout)


class FrontMatterTests(unittest.TestCase):
    def test_front_matter_python_cannot_build_is_none(self):
        # An impossible date or nesting deeper than the parser goes raised out of `skill-hall publish`.
        with tempfile.TemporaryDirectory() as tmp:
            md = Path(tmp) / "SKILL.md"
            for front in ("name: x\ncreated: 2026-13-45", "name: " + "[" * 5000):
                with self.subTest(front=front[:20]):
                    md.write_text(f"---\n{front}\n---\nbody\n", encoding="utf-8")
                    self.assertIsNone(library.front_matter(md))


class ReferenceTests(Library):
    """The spec's reference validator, run as a program."""

    def test_name_not_equal_to_folder_fails(self):
        frontmatter_set(self.root / "core" / "fixture-core" / "SKILL.md", "name", "fixture-renamed")
        self.assertFinding(self.check(), "REFERENCE", "must match skill name 'fixture-renamed'")

    def test_description_over_1024_characters_fails(self):
        frontmatter_set(self.root / "core" / "fixture-core" / "SKILL.md", "description", "x" * 1025)
        self.assertFinding(self.check(), "REFERENCE", "exceeds 1024 character limit")

    def test_description_of_1024_characters_passes(self):
        frontmatter_set(self.root / "core" / "fixture-core" / "SKILL.md", "description", "x" * 1024)
        self.assertClean(self.check())

    def test_field_outside_the_spec_fails(self):
        path = self.root / "core" / "fixture-core" / "SKILL.md"
        path.write_text(path.read_text().replace("license:", "version: 1.0.0\nlicense:", 1))
        self.assertFinding(self.check(), "REFERENCE", "Unexpected fields in frontmatter: version")

    def test_missing_validator_is_an_error_not_a_pass(self):
        result = self.check("--skills-ref", str(self.lib / "no-such-command"))
        self.assertEqual(result.returncode, 2, result.stdout + result.stderr)
        self.assertIn("cannot run", result.stderr)

    def test_other_validator_version_is_refused(self):
        fake = self.lib.parent / "agentskills"
        fake.write_text("#!/bin/sh\necho 'agentskills, version 0.2.0'\n")
        fake.chmod(fake.stat().st_mode | stat.S_IXUSR)
        result = self.check("--skills-ref", str(fake))
        self.assertEqual(result.returncode, 2, result.stdout + result.stderr)
        self.assertIn("needs skills-ref 0.1.1", result.stderr)

    def test_validator_that_passes_everything_still_meets_the_policy(self):
        """A validator answering yes to all does not hide the product's own rules."""
        fake = self.lib.parent / "agentskills"
        fake.write_text("#!/bin/sh\necho 'agentskills, version 0.1.1'\n")
        fake.chmod(fake.stat().st_mode | stat.S_IXUSR)
        frontmatter_set(self.root / "core" / "fixture-core" / "SKILL.md", "status", "draft")
        self.assertFinding(self.check("--skills-ref", str(fake)), "POLICY-STATUS")


class PolicyTests(Library):
    def test_draft_outside_experimental_fails(self):
        frontmatter_set(self.root / "core" / "fixture-core" / "SKILL.md", "status", "draft")
        self.assertFinding(self.check(), "POLICY-STATUS", "belongs in experimental")

    def test_draft_in_experimental_passes(self):
        self.assertClean(self.check())

    def test_missing_status_fails(self):
        frontmatter_drop(self.root / "experimental" / "fixture-experimental" / "SKILL.md", "status")
        self.assertFinding(self.check(), "POLICY-STATUS", "missing")

    def test_unknown_status_fails(self):
        frontmatter_set(self.root / "domain" / "fixture-domain" / "SKILL.md", "status", "beta")
        self.assertFinding(self.check(), "POLICY-STATUS", "beta")

    def test_deprecated_is_a_note(self):
        frontmatter_set(self.root / "core" / "fixture-core" / "SKILL.md", "status", "deprecated")
        result = self.check()
        self.assertClean(result)
        self.assertIn("NOTE POLICY-DEPRECATED", result.stdout)

    def test_domain_skill_without_author_fails(self):
        frontmatter_drop(self.root / "domain" / "fixture-domain" / "SKILL.md", "author")
        self.assertFinding(self.check(), "POLICY-AUTHOR")

    def test_experimental_skill_without_author_passes(self):
        frontmatter_drop(self.root / "experimental" / "fixture-experimental" / "SKILL.md", "author")
        self.assertClean(self.check())

    def test_vendor_skill_under_another_licence_fails(self):
        frontmatter_set(self.root / "vendor" / "fixture-vendor" / "SKILL.md", "license", "MIT")
        self.assertFinding(self.check(), "POLICY-VENDOR", "Apache-2.0")

    def test_vendor_skill_without_origin_fails(self):
        frontmatter_drop(self.root / "vendor" / "fixture-vendor" / "SKILL.md", "origin-revision")
        self.assertFinding(self.check(), "POLICY-VENDOR", "metadata.origin-revision")


class OwnersTests(Library):
    def test_missing_codeowners_fails(self):
        (self.lib / "CODEOWNERS").unlink()
        self.assertFinding(self.check(), "OWNERS", "no CODEOWNERS")

    def test_codeowners_without_a_star_line_fails(self):
        (self.lib / "CODEOWNERS").write_text("skills/domain/ @area-reviewer\n")
        self.assertFinding(self.check(), "OWNERS", "no `*` line")

    def test_area_line_without_the_maintainer_fails(self):
        (self.lib / "CODEOWNERS").write_text(f"* {MAINTAINER}\nskills/domain/ @area-reviewer\n")
        self.assertFinding(self.check(), "OWNERS", "leaves out the maintainer")

    def test_area_line_with_the_maintainer_passes(self):
        (self.lib / "CODEOWNERS").write_text(f"# reviewers\n* {MAINTAINER}\nskills/domain/ @area-reviewer {MAINTAINER}\n")
        self.assertClean(self.check())

    def test_codeowners_in_github_folder_counts(self):
        (self.lib / ".github").mkdir()
        (self.lib / "CODEOWNERS").rename(self.lib / ".github" / "CODEOWNERS")
        self.assertClean(self.check())


class FrozenEvaluatorTests(unittest.TestCase):
    """A throwaway git repository per test: main holds two skills, a branch changes them."""

    def setUp(self) -> None:
        self._tmp = tempfile.TemporaryDirectory()
        self.repo = Path(self._tmp.name)
        self.git("init", "--quiet", "--initial-branch=main")
        for tier, name in (("core", "alpha"), ("domain", "beta")):
            # Several lines each, as real files have, so git's rename detection can pair moves.
            steps = "".join(f"{i}. Step {i} of the {name} skill.\n" for i in range(1, 9))
            self.write(f"skills/{tier}/{name}/SKILL.md", skill_text(name, steps))
            self.write(f"skills/{tier}/{name}/evals/cases.jsonl",
                       "".join(f'{{"id": {i}, "skill": "{name}"}}\n' for i in range(1, 7)))
        self.write("skills/README.md", "# skills\n")
        self.write("CODEOWNERS", f"* {MAINTAINER}\n")
        self.commit("base")
        self.git("checkout", "--quiet", "-b", "change")

    def tearDown(self) -> None:
        self._tmp.cleanup()

    def git(self, *args: str) -> str:
        done = subprocess.run(["git", "-c", "user.name=test", "-c", "user.email=test@example.invalid", *args],
                              cwd=self.repo, env=GIT_ENV, capture_output=True, text=True, check=True)
        return done.stdout

    def write(self, rel: str, text: str) -> None:
        path = self.repo / rel
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text)

    def append(self, rel: str, text: str = "edit\n") -> None:
        with open(self.repo / rel, "a") as handle:
            handle.write(text)

    def move(self, src: str, dst: str) -> None:
        (self.repo / dst).parent.mkdir(parents=True, exist_ok=True)
        self.git("mv", src, dst)

    def commit(self, message: str) -> None:
        self.git("add", "--all")
        self.git("commit", "--quiet", "-m", message)

    def frozen(self, *args: str) -> subprocess.CompletedProcess:
        return skill_hall("check", str(self.repo), *(args or ("--base", "main")))

    def assertFails(self, result: subprocess.CompletedProcess, skill: str) -> None:
        self.assertEqual(result.returncode, 1, result.stdout + result.stderr)
        self.assertIn(f"FAIL FROZEN-EVALUATOR skills/*/{skill}:", result.stdout)

    def assertPasses(self, result: subprocess.CompletedProcess) -> None:
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertNotIn("FAIL", result.stdout)

    def test_skill_and_its_evals_together_fail(self):
        self.append("skills/core/alpha/SKILL.md")
        self.append("skills/core/alpha/evals/cases.jsonl", '{"id": 2}\n')
        self.commit("both")
        self.assertFails(self.frozen(), "alpha")

    def test_both_across_two_commits_fail(self):
        self.append("skills/core/alpha/SKILL.md")
        self.commit("skill")
        self.append("skills/core/alpha/evals/cases.jsonl", '{"id": 2}\n')
        self.commit("evals")
        self.assertFails(self.frozen(), "alpha")

    def test_skill_edit_with_an_evals_file_deleted_fails(self):
        self.append("skills/core/alpha/SKILL.md")
        self.git("rm", "--quiet", "skills/core/alpha/evals/cases.jsonl")
        self.commit("drop the evals")
        self.assertFails(self.frozen(), "alpha")

    def test_skill_alone_passes(self):
        self.append("skills/core/alpha/SKILL.md")
        self.commit("skill")
        self.assertPasses(self.frozen())

    def test_evals_alone_pass(self):
        self.append("skills/core/alpha/evals/cases.jsonl", '{"id": 2}\n')
        self.commit("evals")
        self.assertPasses(self.frozen())

    def test_two_skills_one_part_each_pass(self):
        self.append("skills/core/alpha/SKILL.md")
        self.append("skills/domain/beta/evals/cases.jsonl", '{"id": 2}\n')
        self.commit("one part of each")
        self.assertPasses(self.frozen())

    def test_new_skill_with_evals_passes(self):
        self.write("skills/core/gamma/SKILL.md", skill_text("gamma"))
        self.write("skills/core/gamma/evals/cases.jsonl", '{"id": 1}\n')
        self.commit("new skill")
        result = self.frozen()
        self.assertPasses(result)
        self.assertIn("a new skill arrives with its evals", result.stdout)

    def test_removed_skill_passes(self):
        self.git("rm", "-r", "--quiet", "skills/core/alpha")
        self.commit("retire alpha")
        result = self.frozen()
        self.assertPasses(result)
        self.assertIn("removed in this change", result.stdout)

    def test_tier_move_without_edits_passes(self):
        self.git("mv", "skills/domain/beta", "skills/core/beta")
        self.commit("promote beta")
        self.assertPasses(self.frozen())

    def test_tier_move_with_skill_edit_only_passes(self):
        self.git("mv", "skills/domain/beta", "skills/core/beta")
        self.append("skills/core/beta/SKILL.md")
        self.commit("promote beta and edit it")
        self.assertPasses(self.frozen())

    def test_tier_move_with_both_edited_fails(self):
        self.git("mv", "skills/domain/beta", "skills/core/beta")
        self.append("skills/core/beta/SKILL.md")
        self.append("skills/core/beta/evals/cases.jsonl", '{"id": 2}\n')
        self.commit("promote beta and edit both")
        self.assertFails(self.frozen(), "beta")

    def test_only_the_branch_counts_not_later_base_commits(self):
        self.append("skills/core/alpha/SKILL.md")
        self.commit("skill on the branch")
        self.git("checkout", "--quiet", "main")
        self.append("skills/core/alpha/evals/cases.jsonl", '{"id": 2}\n')
        self.commit("evals on main after the branch point")
        self.git("checkout", "--quiet", "change")
        self.assertPasses(self.frozen())

    def test_an_all_zero_base_counts_as_no_base(self):
        self.append("skills/core/alpha/SKILL.md")
        self.commit("skill")
        result = self.frozen("--base", "0" * 40)
        self.assertPasses(result)
        self.assertIn("(base main)", result.stdout)

    def rename_alpha(self, new: str = "alpha2") -> None:
        self.git("mv", "skills/core/alpha", f"skills/core/{new}")
        path = self.repo / f"skills/core/{new}/SKILL.md"
        path.write_text(path.read_text().replace("name: alpha", f"name: {new}"))

    def test_rename_with_both_edited_fails(self):
        self.rename_alpha()
        self.append("skills/core/alpha2/SKILL.md", "weakened\n")
        self.append("skills/core/alpha2/evals/cases.jsonl", '{"id": 2}\n')
        self.commit("rename, edit both")
        self.assertFails(self.frozen(), "alpha")

    def test_rename_with_the_name_edit_only_passes(self):
        self.rename_alpha()
        self.commit("rename")
        self.assertPasses(self.frozen())

    def test_rename_that_rewrites_both_fails(self):
        self.git("rm", "-r", "--quiet", "skills/core/alpha")
        self.write("skills/core/omega/SKILL.md", skill_text("omega", "Other body.\n"))
        self.write("skills/core/omega/evals/cases.jsonl", '{"case": "completely different rows"}\n')
        self.commit("remove alpha, add omega with evals")
        result = self.frozen()
        self.assertFails(result, "omega")
        self.assertIn("also removes alpha", result.stdout)

    def test_rename_with_a_rewritten_skill_and_unchanged_evals_passes(self):
        self.git("mv", "skills/core/alpha", "skills/core/alpha2")
        self.write("skills/core/alpha2/SKILL.md", skill_text("alpha2", "New body.\n"))
        self.commit("rename alpha and rewrite its text; the evals move unchanged")
        self.assertPasses(self.frozen())

    def test_eval_file_moved_into_a_kept_skill_with_its_skill_edit_fails(self):
        self.git("mv", "skills/core/alpha/evals/cases.jsonl", "skills/domain/beta/evals/from-alpha.jsonl")
        self.append("skills/domain/beta/SKILL.md", "weakened\n")
        self.commit("give beta alpha's rows and edit beta")
        self.assertFails(self.frozen(), "beta")

    def test_skill_merged_into_a_kept_skill_fails(self):
        self.git("mv", "skills/core/alpha/evals/cases.jsonl", "skills/domain/beta/evals/alpha-cases.jsonl")
        self.git("rm", "-r", "--quiet", "skills/core/alpha")
        self.append("skills/domain/beta/SKILL.md", "Also covers what alpha did.\n")
        self.commit("merge alpha into beta")
        self.assertFails(self.frozen(), "beta")

    def add_reference_to_alpha(self) -> None:
        self.git("checkout", "--quiet", "main")
        self.write("skills/core/alpha/references/guide.md", "".join(f"Guide line {i}.\n" for i in range(1, 9)))
        self.commit("alpha reference")
        self.git("checkout", "--quiet", "-B", "change", "main")

    def test_reference_moved_between_kept_skills_keeps_them_apart(self):
        self.add_reference_to_alpha()
        self.move("skills/core/alpha/references/guide.md", "skills/domain/beta/references/guide.md")
        self.append("skills/core/alpha/SKILL.md")
        self.append("skills/domain/beta/evals/cases.jsonl", '{"id": 2}\n')
        self.commit("move the guide; one part of each skill")
        self.assertPasses(self.frozen())

    def test_reference_move_is_not_a_removal(self):
        self.add_reference_to_alpha()
        self.move("skills/core/alpha/references/guide.md", "skills/domain/beta/references/guide.md")
        self.write("skills/core/gamma/SKILL.md", skill_text("gamma"))
        self.write("skills/core/gamma/evals/cases.jsonl", '{"id": 1}\n')
        self.commit("move the guide; add gamma with its evals")
        result = self.frozen()
        self.assertPasses(result)
        self.assertNotIn("removes", result.stdout)

    def test_eval_folder_in_another_case_still_counts(self):
        self.git("mv", "skills/core/alpha/evals", "skills/core/alpha/Evals")
        self.commit("rename the folder")
        self.append("skills/core/alpha/SKILL.md")
        self.append("skills/core/alpha/Evals/cases.jsonl", '{"id": 2}\n')
        self.commit("both")
        self.assertFails(self.frozen("--base", "HEAD~1"), "alpha")

    def test_uncommitted_edits_are_not_read(self):
        self.append("skills/core/alpha/SKILL.md")
        self.append("skills/core/alpha/evals/cases.jsonl", '{"id": 2}\n')
        self.assertPasses(self.frozen())

    def test_git_variables_from_a_hook_cannot_redirect_the_tests(self):
        for name in ("GIT_DIR", "GIT_WORK_TREE", "GIT_INDEX_FILE", "GIT_OBJECT_DIRECTORY", "GIT_COMMON_DIR"):
            self.assertNotIn(name, GIT_ENV)

    def test_no_change_against_base_passes(self):
        result = self.frozen("--base", "change")
        self.assertPasses(result)
        self.assertIn("no change against", result.stdout)

    def test_unresolvable_base_is_an_error_not_a_pass(self):
        result = self.frozen("--base", "no-such-branch")
        self.assertEqual(result.returncode, 2, result.stdout + result.stderr)
        self.assertIn("cannot resolve the base", result.stderr)

    def test_not_a_repository_is_an_error_not_a_pass(self):
        shutil.rmtree(self.repo / ".git")
        result = self.frozen()
        self.assertEqual(result.returncode, 2, result.stdout + result.stderr)
        self.assertIn("not in a git repository", result.stderr)


class InitTests(unittest.TestCase):
    def setUp(self) -> None:
        self._tmp = tempfile.TemporaryDirectory()
        self.lib = Path(self._tmp.name) / "team-skills"

    def tearDown(self) -> None:
        self._tmp.cleanup()

    def git(self, *args: str) -> None:
        subprocess.run(["git", "-c", "user.name=test", "-c", "user.email=test@example.invalid", *args],
                       cwd=self.lib, env=GIT_ENV, capture_output=True, check=True)

    def test_init_then_check_passes(self):
        result = skill_hall("init", str(self.lib), "--maintainer", MAINTAINER)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        for tier in library.TIERS:
            self.assertTrue((self.lib / "skills" / tier / "README.md").is_file())
        self.assertIn(f"* {MAINTAINER}", (self.lib / "CODEOWNERS").read_text())
        self.assertTrue((self.lib / ".git").is_dir())
        self.git("add", "--all")
        self.git("commit", "--quiet", "-m", "init")
        check = skill_hall("check", str(self.lib))
        self.assertEqual(check.returncode, 0, check.stdout + check.stderr)
        self.assertIn("NOTE EMPTY", check.stdout)

    def test_first_skill_in_a_change_passes_and_a_bad_one_fails(self):
        skill_hall("init", str(self.lib), "--maintainer", MAINTAINER)
        self.git("add", "--all")
        self.git("commit", "--quiet", "-m", "init")
        self.git("checkout", "--quiet", "-b", "add")
        skill = self.lib / "skills" / "experimental" / "first-skill"
        skill.mkdir()
        (skill / "SKILL.md").write_text(skill_text("first-skill", status="draft"))
        self.git("add", "--all")
        self.git("commit", "--quiet", "-m", "add")
        self.assertEqual(skill_hall("check", str(self.lib)).returncode, 0)
        (skill / "SKILL.md").write_text(skill_text("first-skill", status="draft").replace("name: first-skill",
                                                                                          "name: other"))
        result = skill_hall("check", str(self.lib), "--no-frozen")
        self.assertEqual(result.returncode, 1, result.stdout)
        self.assertIn("FAIL REFERENCE", result.stdout)

    def test_workflow_pins_the_product_revision(self):
        skill_hall("init", str(self.lib), "--maintainer", MAINTAINER, "--product-revision", "0123abcd")
        workflow = (self.lib / ".github" / "workflows" / "skill-hall-check.yml").read_text()
        self.assertIn("SKILL_HALL_REVISION: 0123abcd", workflow)
        self.assertIn("skill-hall@${{ env.SKILL_HALL_REVISION }}", workflow)
        self.assertIn(f"skills-ref=={library.SKILLS_REF_VERSION}", workflow)
        self.assertIn("fetch-depth: 0", workflow)

    def test_init_never_overwrites(self):
        self.lib.mkdir()
        (self.lib / "CODEOWNERS").write_text("* @someone-else\n")
        result = skill_hall("init", str(self.lib), "--maintainer", MAINTAINER)
        self.assertEqual(result.returncode, 2, result.stdout + result.stderr)
        self.assertIn("never overwrites", result.stderr)
        self.assertEqual((self.lib / "CODEOWNERS").read_text(), "* @someone-else\n")
        self.assertFalse((self.lib / "skills").exists())

    def test_init_inside_a_repository_does_not_make_another(self):
        self.lib.mkdir()
        self.git("init", "--quiet")
        sub = self.lib / "library"
        self.assertEqual(skill_hall("init", str(sub), "--maintainer", MAINTAINER).returncode, 0)
        self.assertFalse((sub / ".git").exists())

    def test_bad_maintainer_is_refused(self):
        result = skill_hall("init", str(self.lib), "--maintainer", "not a handle")
        self.assertEqual(result.returncode, 2)
        self.assertFalse(self.lib.exists())

    def test_bad_revision_is_refused(self):
        result = skill_hall("init", str(self.lib), "--maintainer", MAINTAINER, "--product-revision", "x; rm -rf /")
        self.assertEqual(result.returncode, 2)


if __name__ == "__main__":
    unittest.main()
