"""Adding a skill (addskill.py, `skill-hall skill`, POST /api/skills/check and /add): a check stages a copy and writes
nothing in a skills folder; an add copies exactly what was checked into a folder the check listed, never over one that
is there; an archive that is absolute, climbs out, holds a link or holds several skills is refused; a GitHub link is
read at one commit from GitHub's hosts only."""

from __future__ import annotations

import base64
import io
import json
import os
import stat
import tempfile
import unittest
import zipfile
from pathlib import Path
from types import SimpleNamespace

from skill_hall import addskill
from skill_hall.addskill import SkillRefused
from skill_hall.config import load_config
from skill_hall.jobs import JobRefused


def md(name: str, extra: str = "") -> bytes:
    return f"---\nname: {name}\ndescription: Does {name} things.\n{extra}---\nbody\n".encode()


def zipped(entries: dict[str, bytes], links: tuple[str, ...] = ()) -> bytes:
    out = io.BytesIO()
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
        for name, data in entries.items():
            z.writestr(name, data)
        for name in links:
            info = zipfile.ZipInfo(name)
            info.external_attr = (stat.S_IFLNK | 0o777) << 16
            z.writestr(info, "../../outside")
    return out.getvalue()


class Library(unittest.TestCase):
    def setUp(self) -> None:
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.home = Path(tmp.name).resolve() / "home"
        (self.home / "lib" / "core").mkdir(parents=True)
        (self.home / "lib" / "domain").mkdir()
        (self.home / "flat").mkdir()
        self.config = self.home / ".config" / "skill-hall" / "config.yaml"
        self.config.parent.mkdir(parents=True)
        self.config.write_text("sources:\n  - path: ~/lib\n    layout: tiers\n  - ~/flat\n")
        self.state = self.home / ".local" / "state" / "skill-hall"

    def cfg(self):
        return load_config(self.config, self.home)

    def check(self, bundle, **kw):
        return addskill.check(bundle, self.cfg(), self.home, self.state, **kw)


class Archives(Library):
    def test_a_zip_of_one_folder_keeps_its_subfolders_and_leaves_hidden_files_out(self):
        data = zipped({"refactor/SKILL.md": md("refactor"), "refactor/references/catalog.md": b"x",
                       "refactor/scripts/run.py": b"print(1)", "__MACOSX/refactor/._SKILL.md": b"junk",
                       "refactor/.DS_Store": b"junk"})
        found = self.check(addskill.from_zip(data))
        self.assertEqual(found["name"], "refactor")
        self.assertEqual(found["files"], ["SKILL.md", "references/catalog.md", "scripts/run.py"])
        self.assertIn("2 hidden or archive-tool file(s) are left out.", found["warnings"])
        self.assertEqual([d["value"] for d in found["destinations"]], ["~/lib/core", "~/lib/domain", "~/flat"])
        self.assertEqual(list((self.home / "lib" / "core").iterdir()), [], "a check writes nothing in a source")

    def test_a_zip_with_skill_md_at_its_top_works_too(self):
        found = self.check(addskill.from_zip(zipped({"SKILL.md": md("top"), "notes/a.md": b"a"})))
        self.assertEqual((found["name"], found["files"]), ("top", ["SKILL.md", "notes/a.md"]))

    def test_what_an_archive_must_not_hold_refuses_the_whole_archive(self):
        cases = {
            "climbs": zipped({"s/SKILL.md": md("s"), "s/../../evil.sh": b"x"}),
            "absolute": zipped({"s/SKILL.md": md("s"), "/etc/evil": b"x"}),
            "link": zipped({"s/SKILL.md": md("s")}, links=("s/escape",)),
            "two skills": zipped({"a/SKILL.md": md("a"), "b/SKILL.md": md("b")}),
            "no skill": zipped({"readme.md": b"x"}),
            "not a zip": b"PK\x03\x04 not really",
        }
        for why, data in cases.items():
            with self.subTest(why), self.assertRaises(SkillRefused):
                self.check(addskill.from_zip(data))
        self.assertFalse(any((self.home / "lib").rglob("SKILL.md")))

    def test_an_entry_that_unpacks_far_larger_than_it_packs_is_refused(self):
        data = zipped({"s/SKILL.md": md("s"), "s/big.txt": b"\0" * 5_000_000})
        with self.assertRaises(SkillRefused) as caught:
            addskill.from_zip(data)
        self.assertIn("times its packed size", str(caught.exception))

    def test_an_upload_over_the_limit_is_refused_before_it_is_read(self):
        with self.assertRaises(SkillRefused):
            addskill.from_zip(b"\0" * (addskill.MAX_UPLOAD + 1))


class Names(Library):
    def test_the_name_must_be_a_skill_name(self):
        for bad in ("Refactor", "re_factor", "a--b", "-a", "x" * 65):
            with self.subTest(bad), self.assertRaises(SkillRefused):
                self.check(addskill.from_markdown(md(bad)))
        with self.assertRaises(SkillRefused):
            self.check(addskill.from_markdown(b"no front matter\n"))

    def test_a_skill_md_is_a_one_file_skill_and_its_license_is_read(self):
        found = self.check(addskill.from_markdown(md("solo", "license: MIT\n")))
        self.assertEqual((found["files"], found["license"], found["description"]), (["SKILL.md"], "MIT", "Does solo things."))


class Adding(Library):
    def test_add_copies_what_was_checked_as_plain_files_and_records_it(self):
        found = self.check(addskill.from_zip(zipped({"s/SKILL.md": md("s"), "s/run.sh": b"echo hi"})))
        added = addskill.add(found["id"], "~/lib/domain", self.cfg(), self.home, self.state)
        folder = self.home / "lib" / "domain" / "s"
        self.assertEqual(added["folder"], "~/lib/domain/s")
        self.assertEqual((folder / "run.sh").read_bytes(), b"echo hi")
        self.assertEqual(stat.S_IMODE((folder / "run.sh").stat().st_mode), 0o644)
        self.assertFalse((self.state / "add-staging" / found["id"]).exists(), "the staged copy is removed")
        record = json.loads((self.state / "added.jsonl").read_text().splitlines()[-1])
        self.assertEqual((record["name"], record["folder"], record["origin"]["kind"]), ("s", "~/lib/domain/s", "file"))
        self.assertNotIn(str(self.home), (self.state / "added.jsonl").read_text())

    def test_add_never_writes_over_a_folder_and_takes_only_a_listed_folder(self):
        found = self.check(addskill.from_markdown(md("s")))
        (self.home / "flat" / "s").mkdir()
        (self.home / "flat" / "s" / "mine.txt").write_text("keep")
        for dest in ("~/flat", "~/elsewhere", str(self.home / "lib")):
            with self.subTest(dest), self.assertRaises(SkillRefused):
                addskill.add(found["id"], dest, self.cfg(), self.home, self.state)
        self.assertEqual(os.listdir(self.home / "flat" / "s"), ["mine.txt"])

    def test_an_unknown_or_malformed_check_id_is_refused(self):
        for ident in ("0" * 24, "../../etc", None, "x"):
            with self.subTest(ident), self.assertRaises(SkillRefused):
                addskill.add(ident, "~/flat", self.cfg(), self.home, self.state)

    def test_a_folder_that_already_holds_the_name_is_left_out_and_said(self):
        (self.home / "lib" / "core" / "s").mkdir()
        found = self.check(addskill.from_markdown(md("s")), catalogued={"s"})
        self.assertNotIn("~/lib/core", [d["value"] for d in found["destinations"]])
        self.assertTrue(any("already catalogued" in w for w in found["warnings"]))
        self.assertTrue(any("~/lib/core already holds" in w for w in found["warnings"]))

    def test_staged_copies_are_capped_and_expire(self):
        ids = [self.check(addskill.from_markdown(md(f"s{i}")), now=1000.0 + i)["id"] for i in range(addskill.STAGE_KEPT + 5)]
        kept = os.listdir(self.state / "add-staging")
        self.assertLessEqual(len(kept), addskill.STAGE_KEPT)
        self.assertIn(ids[-1], kept)
        self.check(addskill.from_markdown(md("late")), now=1e12)
        self.assertEqual(len(os.listdir(self.state / "add-staging")), 1, "copies older than STAGE_HOURS go")

    def test_with_no_source_the_first_skill_makes_skills_and_adds_it_as_a_source(self):
        self.config.write_text("sources: []\n")
        found = self.check(addskill.from_markdown(md("s")))
        self.assertEqual([d["value"] for d in found["destinations"]], ["~/skills"])
        self.assertIn("first source", found["destinations"][0]["label"])
        self.assertFalse((self.home / "skills").exists(), "a check writes nothing")
        added = addskill.add(found["id"], "~/skills", self.cfg(), self.home, self.state)
        self.assertEqual(added["folder"], "~/skills/s")
        self.assertTrue((self.home / "skills" / "s" / "SKILL.md").is_file())
        self.assertEqual([s.path for s in self.cfg().sources], [self.home / "skills"])
        found = self.check(addskill.from_markdown(md("t")))
        self.assertEqual([d["label"] for d in found["destinations"]], ["~/skills"], "now an ordinary source")

    def test_with_no_source_and_skills_taken_by_a_file_the_check_says_to_add_a_source_first(self):
        self.config.write_text("sources: []\n")
        (self.home / "skills").write_text("not a folder")
        with self.assertRaises(SkillRefused) as caught:
            self.check(addskill.from_markdown(md("s")))
        self.assertIn("add a source first", str(caught.exception))
        self.assertEqual(os.listdir(self.state / "add-staging"), [], "a refused check leaves no staged copy")


class FakeGitHub:
    """GitHub's API and raw hosts for one repository with two skills, read by path; records every URL asked for."""

    SHA = "a" * 40

    def __init__(self) -> None:
        self.asked: list[str] = []
        self.files = {"skills/refactor/SKILL.md": md("refactor", "license: MIT\n"),
                      "skills/refactor/references/smells.md": b"smells",
                      "skills/other/SKILL.md": md("other"), "README.md": b"readme"}
        self.status = 200

    def tree(self, prefix: str) -> list[dict]:
        out, dirs = [], set()
        for path, data in self.files.items():
            if not path.startswith(prefix):
                continue
            rel = path[len(prefix):]
            parts = rel.split("/")
            for i in range(1, len(parts)):
                dirs.add("/".join(parts[:i]))
            out.append({"path": rel, "mode": "100644", "type": "blob", "size": len(data)})
        return out + [{"path": d, "mode": "040000", "type": "tree", "sha": f"t:{prefix}{d}/"} for d in sorted(dirs)]

    def __call__(self, url: str) -> tuple[int, bytes]:
        self.asked.append(url)
        if self.status != 200:
            return self.status, b""
        api = "https://api.github.com/repos/o/r"
        raw = f"https://raw.githubusercontent.com/o/r/{self.SHA}/"
        if url == api:
            return 200, json.dumps({"default_branch": "main"}).encode()
        if url in (f"{api}/commits/main", f"{api}/commits/feature%2Fx"):
            return 200, json.dumps({"sha": self.SHA}).encode()
        if url.startswith(f"{api}/commits/"):
            return 404, b""
        if url == f"{api}/git/commits/{self.SHA}":
            return 200, json.dumps({"tree": {"sha": "t:"}}).encode()
        if url.startswith(f"{api}/git/trees/"):
            sha = url[len(f"{api}/git/trees/"):]
            recursive = sha.endswith("?recursive=1")
            prefix = sha.removesuffix("?recursive=1")[2:]
            entries = self.tree(prefix)
            if not recursive:
                entries = [e for e in entries if "/" not in e["path"]]
            return 200, json.dumps({"tree": entries, "truncated": False}).encode()
        if url.startswith(raw):
            path = url[len(raw):]
            return (200, self.files[path]) if path in self.files else (404, b"")
        return 599, b""


class GitHub(Library):
    def test_a_folder_link_is_read_at_one_commit_with_its_subfolders(self):
        gh = FakeGitHub()
        bundle = addskill.from_github("https://github.com/o/r/tree/main/skills/refactor", gh)
        self.assertEqual(sorted(bundle.files), ["SKILL.md", "references/smells.md"])
        self.assertEqual((bundle.origin["commit"], bundle.origin["path"], bundle.origin["ref"]),
                         (FakeGitHub.SHA, "skills/refactor", "main"))
        self.assertTrue(all(u.startswith(("https://api.github.com/", "https://raw.githubusercontent.com/"))
                            for u in gh.asked))
        self.assertTrue(all(FakeGitHub.SHA in u for u in gh.asked if "raw.githubusercontent" in u),
                        "files are read at the commit, not the branch")

    def test_a_blob_link_to_skill_md_and_a_branch_with_a_slash(self):
        gh = FakeGitHub()
        found = self.check(addskill.from_github("https://github.com/o/r/blob/main/skills/refactor/SKILL.md", gh))
        self.assertEqual((found["name"], found["license"]), ("refactor", "MIT"))
        bundle = addskill.from_github("https://github.com/o/r/tree/feature/x/skills/other", gh)
        self.assertEqual((bundle.origin["ref"], sorted(bundle.files)), ("feature/x", ["SKILL.md"]))

    def test_a_repository_with_several_skills_names_them_and_asks_for_one(self):
        with self.assertRaises(SkillRefused) as caught:
            addskill.from_github("https://github.com/o/r", FakeGitHub())
        self.assertIn("2 skills", str(caught.exception))
        self.assertIn("refactor", str(caught.exception))

    def test_a_link_in_the_repository_is_refused(self):
        gh = FakeGitHub()
        orig = gh.tree
        gh.tree = lambda prefix: orig(prefix) + [{"path": "escape", "mode": "120000", "type": "blob", "size": 9}]
        with self.assertRaises(SkillRefused):
            addskill.from_github("https://github.com/o/r/tree/main/skills/refactor", gh)

    def test_links_that_are_not_github_are_refused_without_asking_anyone(self):
        gh = FakeGitHub()
        for url in ("https://example.com/o/r", "https://github.com.evil.test/o/r", "file:///etc/passwd",
                    "https://github.com/o", "https://github.com/o/r/issues/1", "https://github.com/o/r/tree/../x", ""):
            with self.subTest(url), self.assertRaises(SkillRefused):
                addskill.from_github(url, gh)
        self.assertEqual(gh.asked, [])

    def test_the_rate_limit_and_a_missing_repository_are_said_in_words(self):
        gh = FakeGitHub()
        gh.status = 403
        with self.assertRaises(SkillRefused) as caught:
            addskill.from_github("https://github.com/o/r/tree/main/skills/refactor", gh)
        self.assertIn("GITHUB_TOKEN", str(caught.exception))
        gh.status = 404
        with self.assertRaises(SkillRefused) as caught:
            addskill.from_github("https://github.com/o/r", gh)
        self.assertIn("private", str(caught.exception))

    def test_the_real_fetcher_asks_only_githubs_hosts(self):
        fetch = addskill.github_fetch({})
        with self.assertRaises(SkillRefused):
            fetch("https://example.com/x")
        with self.assertRaises(SkillRefused):
            fetch("http://api.github.com/repos/o/r")


class FromThePage(Library):
    def jobs(self):
        from skill_hall.cli.ui import _ui_jobs
        return _ui_jobs(SimpleNamespace(path=self.config), self.home, self.home / "run", SimpleNamespace(hub=None),
                        "127.0.0.1", {"skills": [], "instances": []})

    def test_check_then_add_from_an_upload_starts_a_rescan(self):
        jobs = self.jobs()
        started = []
        jobs.start_rescan = lambda: started.append(1) or SimpleNamespace(id=1)  # noqa: E731 - a stand-in
        jobs.get = lambda job_id: {"id": job_id}  # noqa: E731
        data = base64.b64encode(zipped({"s/SKILL.md": md("s"), "s/references/a.md": b"a"})).decode()
        answer = jobs.act("/api/skills/check", {"file": {"name": "s.zip", "data": data}})
        found = answer["check"]
        self.assertEqual((found["name"], found["files"]), ("s", ["SKILL.md", "references/a.md"]))
        answer = jobs.act("/api/skills/add", {"id": found["id"], "to": "~/flat"})
        self.assertEqual((answer["added"]["folder"], answer["job"]), ("~/flat/s", {"id": 1}))
        self.assertEqual(started, [1])
        self.assertTrue((self.home / "flat" / "s" / "references" / "a.md").is_file())

    def test_a_refused_check_is_an_answer_and_a_bad_add_is_4xx_naming_no_home_path(self):
        jobs = self.jobs()
        data = base64.b64encode(zipped({"a/SKILL.md": md("a"), "b/SKILL.md": md("b")})).decode()
        answer = jobs.act("/api/skills/check", {"file": {"name": "two.zip", "data": data}})
        self.assertIn("2 skills", answer["problem"])
        self.assertIn("problem", jobs.act("/api/skills/check", {"file": {"name": "x.zip", "data": "!!"}}))
        self.assertIn("problem", jobs.act("/api/skills/check", {"link": "https://example.com/x"}))
        self.assertIn("problem", jobs.act("/api/skills/check", {"link": "x", "file": {}}))
        for given, status in (({"id": "0" * 24, "to": "~/flat"}, 422), ({"id": "0" * 24, "also": 1}, 400)):
            with self.subTest(given=given), self.assertRaises(JobRefused) as caught:
                jobs.act("/api/skills/add", given)
            self.assertEqual(caught.exception.status, status)
            self.assertNotIn(str(self.home), caught.exception.reason)


if __name__ == "__main__":
    unittest.main()
