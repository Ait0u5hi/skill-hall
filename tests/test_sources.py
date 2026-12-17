"""Adding a source (sources.py, `skill-hall source`, POST /api/sources/check and /add): a check writes nothing; an add
writes one item into the sources list, keeps every other line, and refuses folders outside the home folder, the home
folder itself, a file, one skill, and a folder already listed."""

from __future__ import annotations

import io
import os
import tempfile
import unittest
from contextlib import redirect_stderr, redirect_stdout
from pathlib import Path
from types import SimpleNamespace
from unittest import mock

from skill_hall.config import load_config
from skill_hall.jobs import JobRefused
from skill_hall.sources import SourceRefused, add_source, check_source, sources_text


def skill(folder: Path, name: str) -> None:
    (folder / name).mkdir(parents=True)
    (folder / name / "SKILL.md").write_text(f"---\nname: {name}\ndescription: d\n---\nbody\n")


class Folders(unittest.TestCase):
    def setUp(self) -> None:
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        root = Path(tmp.name).resolve()
        self.home = root / "home"
        self.outside = root / "outside"
        self.outside.mkdir()
        skill(self.outside, "stray")
        self.flat = self.home / "skills"
        for n in ("alpha", "beta", "gamma"):
            skill(self.flat, n)
        self.tiers = self.home / "lib"
        skill(self.tiers / "core", "one")
        skill(self.tiers / "core", "two")
        skill(self.tiers / "domain", "three")
        (self.home / "empty").mkdir()
        (self.home / "note.txt").write_text("x")
        self.config = self.home / ".config" / "skill-hall" / "config.yaml"

    def cfg(self):
        return load_config(self.config, self.home)


class Check(Folders):
    def test_a_flat_folder_and_a_tiered_one_are_told_apart(self):
        flat = check_source("~/skills", self.home, self.cfg())
        self.assertEqual((flat["path"], flat["layout"], flat["flat"], flat["sample"]), ("~/skills", "flat", 3, ["alpha", "beta", "gamma"]))
        tiers = check_source(str(self.tiers) + "/", self.home, self.cfg())
        self.assertEqual((tiers["path"], tiers["layout"], tiers["tiers"]), ("~/lib", "tiers", 3))
        empty = check_source("~/empty", self.home, self.cfg())
        self.assertEqual((empty["flat"], empty["tiers"], empty["sample"]), (0, 0, []))

    def test_what_cannot_be_added_is_refused_in_words(self):
        os.symlink(self.outside, self.home / "link-out")
        cases = {
            "": "Type a folder", "skills": "full path", "~/missing": "no folder at ~/missing",
            "~/note.txt": "is a file", "~": "whole home folder", str(self.outside): "inside your home folder",
            "~/link-out": "inside your home folder", "~/skills/alpha": "one skill", "~/a\0b": "not a path",
            "~/" + "a" * 300: "not a path",  # a name longer than the file system takes raised OSError
        }
        for raw, words in cases.items():
            with self.subTest(raw=raw), self.assertRaises(SourceRefused) as caught:
                check_source(raw, self.home, self.cfg())
            self.assertIn(words, str(caught.exception))
            self.assertNotIn(str(self.home), str(caught.exception))
        self.assertFalse(self.config.exists(), "a check writes nothing")


class Add(Folders):
    def test_an_add_creates_the_file_and_a_second_keeps_every_other_line(self):
        found = add_source(self.config, self.home, "~/skills", None)
        self.assertEqual(found["layout"], "flat")
        self.assertEqual(self.config.read_text(), 'sources:\n  - path: "~/skills"\n    layout: flat\n')
        self.config.write_text("# mine\nsources:\n  - path: \"~/skills\"\n    layout: flat\n\n  # keep me\nignore:\n  - node_modules/\n")
        add_source(self.config, self.home, "~/lib", "auto")
        self.assertEqual(self.config.read_text(),
                         '# mine\nsources:\n  - path: "~/skills"\n    layout: flat\n  - path: "~/lib"\n    layout: tiers\n\n'
                         "  # keep me\nignore:\n  - node_modules/\n")
        self.assertEqual([(s.path, s.layout) for s in self.cfg().sources],
                         [(self.flat, "flat"), (self.tiers, "tiers")])
        with self.assertRaises(SourceRefused) as caught:
            add_source(self.config, self.home, str(self.flat), None)
        self.assertIn("already a source", str(caught.exception))

    def test_the_list_may_be_unindented_empty_or_absent(self):
        for before, after in (
            ("sources:\n- ~/skills\nui:\n  port: 1\n", 'sources:\n- ~/skills\n- path: "~/lib"\n  layout: tiers\nui:\n  port: 1\n'),
            ("sources: []\nui:\n  port: 1\n", 'sources:\n  - path: "~/lib"\n    layout: tiers\nui:\n  port: 1\n'),
            ("ui:\n  port: 1", 'ui:\n  port: 1\n\nsources:\n  - path: "~/lib"\n    layout: tiers\n'),
        ):
            with self.subTest(before=before):
                self.assertEqual(sources_text(before, "~/lib", "tiers"), after)
        self.assertIsNone(sources_text("sources: [~/a]\n", "~/lib", "flat"))

    def test_a_flow_list_or_a_bad_layout_leaves_the_file_as_it_was(self):
        self.config.parent.mkdir(parents=True)
        self.config.write_text("sources: [~/skills]\n")
        for layout, words in ((None, "one item per line"), ("deep", "layout: one of")):
            with self.subTest(layout=layout), self.assertRaises(SourceRefused) as caught:
                add_source(self.config, self.home, "~/lib", layout)
            self.assertIn(words, str(caught.exception))
        self.assertEqual(self.config.read_text(), "sources: [~/skills]\n")
        self.assertEqual(sorted(p.name for p in self.config.parent.iterdir()), ["config.yaml"])

    def test_the_command_checks_and_adds(self):
        from skill_hall.cli import main
        out = io.StringIO()
        with mock.patch.dict(os.environ, {"HOME": str(self.home), "XDG_CONFIG_HOME": str(self.home / ".config")}), \
                redirect_stdout(out), redirect_stderr(io.StringIO()):
            self.assertEqual(main(["source", "check", "~/lib"]), 0)
            self.assertEqual(main(["source", "add", "~/skills", "--layout", "flat"]), 0)
            self.assertEqual(main(["source", "add", "~/skills"]), 2)
        self.assertIn("~/lib: 3 skills laid out tiers", out.getvalue())
        self.assertEqual([s.path for s in self.cfg().sources], [self.flat])


class FromThePage(Folders):
    def jobs(self):
        from skill_hall.cli.ui import _ui_jobs
        return _ui_jobs(SimpleNamespace(path=self.config), self.home, self.home / "run", SimpleNamespace(hub=None),
                        "127.0.0.1", {"skills": [], "instances": []})

    def test_check_writes_nothing_and_add_writes_then_rescans(self):
        jobs = self.jobs()
        started = []
        jobs.start_rescan = lambda: started.append(1) or SimpleNamespace(id=1)  # noqa: E731 - a stand-in
        jobs.get = lambda job_id: {"id": job_id}  # noqa: E731
        answer = jobs.act("/api/sources/check", {"path": "~/skills"})
        self.assertEqual(answer["check"]["flat"], 3)
        self.assertFalse(self.config.exists())
        answer = jobs.act("/api/sources/add", {"path": "~/lib", "layout": "tiers"})
        self.assertEqual((answer["added"]["path"], answer["job"]), ("~/lib", {"id": 1}))
        self.assertEqual(started, [1])
        self.assertEqual([s.path for s in self.cfg().sources], [self.tiers])

    def test_refusals_are_4xx_and_name_no_home_path(self):
        jobs = self.jobs()
        self.assertEqual(jobs.act("/api/sources/check", {"path": "~/missing"}),
                         {"problem": "There is no folder at ~/missing. Check the spelling, or create it first."})
        for path, given, status in (("/api/sources/add", {"path": str(self.outside)}, 422),
                                    ("/api/sources/add", {"path": "~/missing"}, 422),
                                    ("/api/sources/add", {"path": "~/lib", "also": 1}, 400)):
            with self.subTest(given=given), self.assertRaises(JobRefused) as caught:
                jobs.act(path, given)
            self.assertEqual(caught.exception.status, status)
            self.assertNotIn(str(self.home), caught.exception.reason)
        self.assertFalse(self.config.exists())


if __name__ == "__main__":
    unittest.main()
