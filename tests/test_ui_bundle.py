"""The web view's files, as `skill-hall site` writes them (and `skill-hall ui` serves them): the meta copy of the
policy, the manifest, no home path, nothing read from outside a skill's own folder, and the caps."""

from __future__ import annotations

import hashlib
import html
import json
import os
import re
import signal
import subprocess
import sys
import tempfile
import unittest
import uuid
import zipfile
from pathlib import Path
from unittest import mock

import ui_fixtures
from catalog_fixtures import Home, clean_env
from skill_hall import bundle as bundle_module
from skill_hall.bundle import DIFF_LINES_CAP, FILES_CAP, TEXT_CAP, WEB_FILES, meta_policy
from skill_hall.catalog import build_catalog
from skill_hall.config import load_config
from skill_hall.paths import HomeScrubber

REPO = Path(__file__).resolve().parents[1]


class _ClassCleanups:
    def __init__(self, cls) -> None:
        self.cls = cls

    def addCleanup(self, function, *args, **kwargs) -> None:
        self.cls.addClassCleanup(function, *args, **kwargs)


class Export(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        h = cls.h = Home(_ClassCleanups(cls), linked_home=True)
        ui_fixtures.build(h)
        team = h.home / ui_fixtures.TEAM
        cls.marker = "MARKER" + uuid.uuid4().hex
        secret = h.root / "secret.txt"
        secret.write_text(f"{cls.marker}\n", encoding="utf-8")
        # A skill holding a link to a file outside its folder, and a fork of it, so its files are listed and diffed.
        leaky = h.skill(ui_fixtures.TEAM, "leaky")
        os.symlink(secret, leaky / "notes.md")
        fork = h.copy(leaky, "forks/leaky")
        (fork / "SKILL.md").write_text("---\nname: leaky\ndescription: d\n---\n\nChanged.\n", encoding="utf-8")
        h.link(".claude/skills/leaky", fork)
        # A SKILL.md that is itself a link to a file outside the folder; the secret sits in its body only.
        outside_md = h.root / "outside-skill.md"
        outside_md.write_text(f"---\nname: linked-md\ndescription: d\n---\n\n{cls.marker}\n", encoding="utf-8")
        (team / "linked-md").mkdir()
        os.symlink(outside_md, team / "linked-md" / "SKILL.md")
        # The caps: a long text, many files, a long diff.
        h.skill(ui_fixtures.TEAM, "big", body="x" * 120 + "\n" * 1 + ("y" * 99 + "\n") * 3000)
        h.skill(ui_fixtures.TEAM, "many", files={f"refs/f{i:03d}.md": "z\n" for i in range(FILES_CAP + 1)})
        # Three files, each under the line limit for a diff, whose changes together pass the cap on diff lines.
        lines = DIFF_LINES_CAP // 3 + 200
        h.skill(ui_fixtures.TEAM, "long", body="".join(f"line {i}\n" for i in range(lines)),
                files={f"refs/{n}.md": "".join(f"line {i}\n" for i in range(lines)) for n in ("a", "b")})
        long_fork = h.copy(team / "long", "forks/long")
        (long_fork / "SKILL.md").write_text("---\nname: long\ndescription: Helps with long work.\n---\n\n"
                                            + "".join(f"other {i}\n" for i in range(lines)), encoding="utf-8")
        for n in ("a", "b"):
            (long_fork / "refs" / f"{n}.md").write_text("".join(f"other {i}\n" for i in range(lines)), encoding="utf-8")
        h.link(".claude/skills/long", long_fork)
        # The home path inside a skill's text, and two folders with the same SKILL.md.
        h.skill(ui_fixtures.TEAM, "homey", body=f"Notes live in {h.home}/notes and {h.real_home}/notes.\n")
        homey_fork = h.copy(team / "homey", "forks/homey")
        (homey_fork / "SKILL.md").write_text("---\nname: homey\ndescription: Helps with homey work.\n---\n\n"
                                             f"Notes moved to {h.home}/elsewhere and {h.real_home}/elsewhere.\n",
                                             encoding="utf-8")
        h.link(".claude/skills/homey", homey_fork)
        # A reference whose notes.md is a plain file, and a fork whose notes.md links to the secret outside.
        plain = h.skill(ui_fixtures.TEAM, "plain", files={"notes.md": "plain notes\n"})
        plain_fork = h.copy(plain, "forks/plain")
        (plain_fork / "notes.md").unlink()
        os.symlink(secret, plain_fork / "notes.md")
        h.link(".claude/skills/plain", plain_fork)
        h.skill(ui_fixtures.TEAM, "twin")
        h.copy(team / "twin", "lib/skills/core/twin")
        cls.out = h.root / "site"
        cls.done = h.run("site", "--out", str(cls.out))
        cls.bundle = json.loads((cls.out / "bundle.json").read_text(encoding="utf-8")) if cls.done.returncode == 0 else {}
        cls.catalog = json.loads((cls.out / "catalog.json").read_text(encoding="utf-8")) if cls.done.returncode == 0 else {}

    def setUp(self) -> None:
        self.assertEqual(self.done.returncode, 0, self.done.stderr)

    def inst(self, rel: str) -> dict:
        return next(i for i in self.catalog["instances"] if i["path"] == "~/" + rel)

    def files(self) -> dict[str, bytes]:
        return {str(p.relative_to(self.out)): p.read_bytes() for p in self.out.rglob("*") if p.is_file()}

    def test_a_published_site_carries_no_settings(self):
        # What the configuration file says is for the local view only (bundle.settings_view): `site` leaves it out.
        self.assertNotIn("settings", self.bundle)
        self.assertNotIn("settings", self.files()["bundle.json"].decode("utf-8").split('"catalog"')[0])

    def test_index_carries_the_policy_without_what_a_meta_element_ignores(self):
        page = (self.out / "index.html").read_text(encoding="utf-8")
        metas = re.findall(r'<meta http-equiv="Content-Security-Policy" content="([^"]*)">', page)
        self.assertEqual(len(metas), 1)
        policy = html.unescape(metas[0])
        self.assertEqual(policy, meta_policy())
        for directive in ("frame-ancestors", "report-uri", "sandbox"):
            self.assertNotIn(directive, policy)
        for directive in ("default-src 'none'", "script-src 'self'", "require-trusted-types-for 'script'",
                          "base-uri 'none'", "form-action 'none'"):
            self.assertIn(directive, policy)
        self.assertLess(page.index("Content-Security-Policy"), page.index("<script"), "the policy must come first")
        self.assertNotIn("<script>", page, "no inline script")
        self.assertNotIn("style=", page, "no inline style")

    def test_the_manifest_lists_every_file_written_and_nothing_else(self):
        on_disk = json.loads((self.out / "manifest.json").read_text(encoding="utf-8"))
        self.assertEqual(on_disk["schema"], "skill-hall/ui-bundle@0")
        manifest = on_disk["files"]
        written = {k: v for k, v in self.files().items() if k != "manifest.json"}
        self.assertEqual(set(manifest), set(written))
        for rel, data in written.items():
            self.assertEqual(manifest[rel], {"bytes": len(data), "sha256": hashlib.sha256(data).hexdigest()}, rel)
        for name in WEB_FILES:
            self.assertIn(name, manifest)

    def test_no_file_holds_the_home_path(self):
        for rel, data in self.files().items():
            text = data.decode("utf-8", "replace")
            with self.subTest(rel=rel):
                self.assertNotIn(self.h.token, text)
                self.assertNotIn(str(self.h.home), text)
                self.assertNotIn(str(self.h.real_home), text)
        homey = self.bundle["texts"][self.inst(ui_fixtures.TEAM + "/homey")["id"]]
        self.assertIn("~/notes", (self.out / homey["file"]).read_text(encoding="utf-8"))

    def test_nothing_is_read_from_a_file_outside_the_skills_own_folder(self):
        for rel, data in self.files().items():
            with self.subTest(rel=rel):
                self.assertNotIn(self.marker.encode(), data)
        linked = self.bundle["texts"][self.inst(ui_fixtures.TEAM + "/linked-md")["id"]]
        self.assertIsNone(linked["file"])
        self.assertIn("outside the skill's folder", linked["withheld"])
        leaky = self.inst(ui_fixtures.TEAM + "/leaky")
        listed = {f["path"]: f for f in self.bundle["files"][leaky["id"]]["items"]}
        self.assertTrue(listed["notes.md"]["link"])

    def test_a_fork_has_a_diff_against_its_reference(self):
        entry = self.bundle["diffs"]["alpha"]
        self.assertEqual(len(entry), 1)
        (meta,) = entry.values()
        diff = json.loads((self.out / meta["file"]).read_text(encoding="utf-8"))
        self.assertEqual(diff["reference"]["path"], f"~/{ui_fixtures.TEAM}/alpha")
        self.assertEqual(diff["copy"]["path"], f"~/{ui_fixtures.FORKS}/alpha")
        (changed,) = [f for f in diff["files"] if f["status"] != "same"]
        self.assertEqual(changed["path"], "SKILL.md")
        self.assertIn("+Step two, changed.", changed["lines"])
        self.assertIn("-Step two.", changed["lines"])

    def test_a_diff_never_reads_a_file_outside_the_skills_folder(self):
        (meta,) = self.bundle["diffs"]["plain"].values()
        diff = json.loads((self.out / meta["file"]).read_text(encoding="utf-8"))
        (notes,) = [f for f in diff["files"] if f["path"] == "notes.md"]
        self.assertEqual(notes["status"], "changed")
        self.assertIn("-plain notes", notes["lines"])
        self.assertTrue(any(line.startswith("+link to ") for line in notes["lines"]), notes["lines"])
        for rel, data in self.files().items():
            with self.subTest(rel=rel):
                self.assertNotIn(self.marker.encode(), data)

    def test_diff_lines_name_the_home_folder_as_a_tilde(self):
        (meta,) = self.bundle["diffs"]["homey"].values()
        text = (self.out / meta["file"]).read_text(encoding="utf-8")
        self.assertIn("~/elsewhere", text)
        self.assertNotIn(str(self.h.home), text)
        self.assertNotIn(str(self.h.real_home), text)

    def test_the_caps_hold(self):
        big = self.bundle["texts"][self.inst(ui_fixtures.TEAM + "/big")["id"]]
        self.assertTrue(big["truncated"])
        self.assertLessEqual((self.out / big["file"]).stat().st_size, TEXT_CAP)
        many = self.bundle["files"][self.inst(ui_fixtures.TEAM + "/many")["id"]]
        self.assertTrue(many["truncated"])
        self.assertEqual((len(many["items"]), many["total"]), (FILES_CAP, FILES_CAP + 2))
        (meta,) = self.bundle["diffs"]["long"].values()
        diff = json.loads((self.out / meta["file"]).read_text(encoding="utf-8"))
        self.assertTrue(meta["truncated"] and diff["truncated"])
        self.assertLessEqual(sum(len(f["lines"]) for f in diff["files"]), DIFF_LINES_CAP)
        self.assertEqual(self.bundle["caps"], {"text_bytes": TEXT_CAP, "diff_lines": DIFF_LINES_CAP, "files": FILES_CAP})

    def test_each_distinct_text_is_stored_once(self):
        a = self.bundle["texts"][self.inst(ui_fixtures.TEAM + "/twin")["id"]]
        b = self.bundle["texts"][self.inst("lib/skills/core/twin")["id"]]
        self.assertEqual(a["file"], b["file"])
        self.assertRegex(a["file"], r"^texts/[0-9a-f]{64}\.txt$")


class Withheld(unittest.TestCase):
    """A SKILL.md that is a link to a file outside the skill's folder: nothing read from that file is published."""

    def test_external_source_paths_and_git_metadata_are_not_published(self):
        h = Home(self)
        repo = h.root / "private-repo"  # outside the home folder
        alpha = repo / "skills" / "alpha"
        alpha.mkdir(parents=True)
        (alpha / "SKILL.md").write_text("---\nname: alpha\ndescription: d\n---\n\nBody.\n", encoding="utf-8")
        h.git(repo, "init", "-q")
        h.git(repo, "add", "-A")
        h.git(repo, "commit", "-q", "-m", "external skills")
        h.config({"sources": [str(repo / "skills")]})

        out = h.root / "site"
        done = h.run("site", "--out", str(out))
        self.assertEqual(done.returncode, 0, done.stderr)
        head = h.git(repo, "rev-parse", "HEAD")
        self.assertTrue(head)

        for path in sorted(p for p in out.rglob("*") if p.is_file()):
            text = path.read_bytes()
            self.assertNotIn(str(repo).encode(), text, str(path))
            self.assertNotIn(head.encode(), text, str(path))

    def test_a_diff_between_external_copies_does_not_publish_their_paths(self):
        h = Home(self)
        repos = [h.root / "private-a", h.root / "private-b"]
        for n, repo in enumerate(repos):
            alpha = repo / "skills" / "alpha"
            alpha.mkdir(parents=True)
            (alpha / "SKILL.md").write_text(f"---\nname: alpha\ndescription: d\n---\n\nBody {n}.\n", encoding="utf-8")
        h.config({"sources": [str(repo / "skills") for repo in repos]})

        out = h.root / "site"
        done = h.run("site", "--out", str(out))
        self.assertEqual(done.returncode, 0, done.stderr)
        diffs = sorted((out / "diffs").glob("*.json"))
        self.assertTrue(diffs, "the two copies of alpha should have a diff")
        for path in sorted(p for p in out.rglob("*") if p.is_file()):
            text = path.read_bytes()
            for repo in repos:
                self.assertNotIn(str(repo).encode(), text, str(path))

    def test_external_paths_in_links_and_free_text_are_labelled_and_other_text_is_kept(self):
        h = Home(self)
        private = h.root / "srv-private"  # outside the home folder
        target = h.root / "elsewhere" / "secret-target"  # under no folder the catalog names
        target.mkdir(parents=True)
        for n in range(2):
            (target / f"t{n}").write_text("t\n", encoding="utf-8")
        copies = []
        for n in range(2):
            alpha = private / f"copy{n}" / "alpha"
            alpha.mkdir(parents=True)
            (alpha / "SKILL.md").write_text(
                "---\nname: alpha\ndescription: /deploy runs it\nargument-hint: /usr/share/x\n---\n\n"
                f"Body {n}. Run {private}/bin/tool.\n", encoding="utf-8")
            os.symlink(target / f"t{n}", alpha / "ref.md")  # outside, and different in each copy
            copies.append(alpha)
        # A repository under the home folder keeps its commit id: the home path is never part of it.
        mine = h.skill("work/repo/skills", "beta")
        h.git(h.home / "work" / "repo", "init", "-q")
        h.git(h.home / "work" / "repo", "add", "-A")
        h.git(h.home / "work" / "repo", "commit", "-q", "-m", "mine")
        home_head = h.git(h.home / "work" / "repo", "rev-parse", "HEAD")
        h.config({"sources": [str(c.parent) for c in copies] + [str(mine.parent)],
                  "known_forks": [{"path": str(copies[1]), "reason": f"patched copy kept at {copies[1]} for ops"}]})

        out = h.root / "site"
        done = h.run("site", "--out", str(out))
        self.assertEqual(done.returncode, 0, done.stderr)
        for path in sorted(p for p in out.rglob("*") if p.is_file()):
            text = path.read_bytes()
            self.assertNotIn(str(private).encode(), text, str(path))
            self.assertNotIn(str(h.root).encode(), text, str(path))

        catalog = json.loads((out / "catalog.json").read_text(encoding="utf-8"))
        alphas = [i for i in catalog["instances"] if i["name"] == "alpha"]
        self.assertEqual({i["description"] for i in alphas}, {"/deploy runs it"})
        self.assertEqual({i["frontmatter"]["argument-hint"] for i in alphas}, {"/usr/share/x"})
        self.assertEqual(len({i["path"] for i in alphas}), 2, "the two copies stay told apart")
        self.assertTrue(all(i["path"].startswith("<external-") for i in alphas))
        reasons = [r["reason"] for s in catalog["skills"] for v in s["variants"] for r in v["registered_forks"]]
        self.assertEqual(len(reasons), 1)
        self.assertRegex(reasons[0], r"^patched copy kept at <external-\d+>(/alpha)? for ops$")
        heads = {s["git"]["head"] for s in catalog["sources"] if s["git"]}
        self.assertEqual(heads, {home_head})
        diff = json.loads(next((out / "diffs").glob("*.json")).read_text(encoding="utf-8"))
        lines = [line for f in diff["files"] for line in f["lines"]]
        self.assertNotIn("secret-target", "\n".join(lines))
        ref = next(f for f in diff["files"] if f["path"] == "ref.md")
        self.assertEqual(ref["status"], "changed", "links to different places differ, though both are withheld")

    def test_the_local_view_keeps_external_paths_unless_asked_to_show_what_is_published(self):
        h = Home(self)
        elsewhere = h.root / "elsewhere"  # outside the home folder
        (elsewhere / "t").mkdir(parents=True)
        copies = []
        for n in range(2):
            alpha = h.root / "srv" / f"copy{n}" / "alpha"
            alpha.mkdir(parents=True)
            (alpha / "SKILL.md").write_text(f"---\nname: alpha\ndescription: d\n---\n\nBody {n}.\n", encoding="utf-8")
            os.symlink(elsewhere / "t" / f"f{n}", alpha / "ref.md")
            copies.append(alpha)
        h.config({"sources": [str(c.parent) for c in copies]})
        cfg = load_config(h.home / ".config" / "skill-hall" / "config.yaml", h.home, explicit=True)
        catalog = build_catalog(cfg, h.home)

        def everything(out: Path) -> str:
            return "\n".join(p.read_text(encoding="utf-8") for p in sorted(out.rglob("*")) if p.is_file())

        local = h.root / "local"
        bundle_module.write_bundle(catalog, cfg, h.home, local, publish=False)
        text = everything(local)
        self.assertIn(str(copies[0]), text)
        self.assertIn(f"link to {elsewhere}/t/f0", text)
        self.assertNotIn("<external-", text)

        published = h.root / "published"
        bundle_module.write_bundle(catalog, cfg, h.home, published)
        self.assertNotIn(str(h.root), everything(published))


    def test_a_relative_link_out_of_the_skills_folder_is_withheld_in_an_export(self):
        h = Home(self)
        for n in range(2):
            alpha = h.root / "srv" / f"copy{n}" / "alpha"
            alpha.mkdir(parents=True)
            (alpha / "SKILL.md").write_text("---\nname: alpha\ndescription: d\n---\n\nBody.\n", encoding="utf-8")
            os.symlink(f"../../../private-notes/x{n}", alpha / "ref.md")  # climbs out, differs per copy
            os.symlink("docs/missing.md", alpha / "inside.md")  # stays inside: shown as written
        h.config({"sources": [str(h.root / "srv" / f"copy{n}") for n in range(2)]})
        out = h.root / "site"
        done = h.run("site", "--out", str(out))
        self.assertEqual(done.returncode, 0, done.stderr)
        for path in sorted(p for p in out.rglob("*") if p.is_file()):
            self.assertNotIn(b"private-notes", path.read_bytes(), str(path))
        diff = json.loads(next((out / "diffs").glob("*.json")).read_text(encoding="utf-8"))
        ref = next(f for f in diff["files"] if f["path"] == "ref.md")
        self.assertEqual(ref["status"], "changed")

    def test_an_export_warns_about_a_path_outside_home_written_in_a_skill(self):
        h = Home(self)
        tool = h.root / "elsewhere" / "bin" / "tool"  # exists, outside home, named by no catalog path
        tool.parent.mkdir(parents=True)
        tool.write_text("x\n", encoding="utf-8")
        h.skill("src", "alpha", description="/deploy runs it", body=f"Run {tool} first.\n")
        h.skill("src", "beta", body="Nothing private here; see /usr/share/nothing-such-folder.\n")
        h.skill("src", "gamma", body="Run /usr/bin/env, or write to /dev/null.\n")  # the system's own: no warning
        h.config({"sources": ["~/src"]})
        out = h.root / "site"
        done = h.run("site", "--out", str(out))
        self.assertEqual(done.returncode, 0, done.stderr)
        warnings = [line for line in done.stderr.splitlines() if "outside the home folder" in line]
        self.assertEqual(len(warnings), 1, done.stderr)
        self.assertIn(str(tool), warnings[0])
        self.assertIn("published as written", warnings[0])

    def test_external_folders_cover_a_copy_at_the_top_and_leave_top_level_parents_alone(self):
        home = HomeScrubber(Path("/home/someone"))  # public-text: allow (a made-up path for the test)
        catalog = {"config": {"path": "~/.config/skill-hall/config.yaml"},
                   "sources": [{"path": "/opt/skills", "git": None},
                               {"path": "/srv/private-repo/skills", "git": None}],
                   "agent_tools": [], "findings": [],
                   "instances": [{"path": "/alpha", "seen_at": [], "reached_by": []}]}
        anchors = bundle_module._external_paths(catalog, home)
        self.assertIn("/alpha", anchors, "a copy directly under / is labelled itself")
        self.assertIn("/srv/private-repo", anchors, "a source's parent folder is labelled")
        self.assertNotIn("/opt", anchors, "a top-level parent such as /opt is not: it names no one's project")
        scrub = bundle_module.ExportScrubber(Path("/home/someone"), anchors)  # public-text: allow (a made-up path for the test)
        self.assertEqual(scrub.text("installed under /opt/homebrew"), "installed under /opt/homebrew")

    def test_a_linked_parent_folder_never_publishes_a_file_from_outside(self):
        h = Home(self)
        skill = h.skill("src", "alpha", files={"docs/notes.md": "tracked notes\n"})
        h.git(skill.parent.parent, "init", "-q")
        h.git(skill.parent.parent, "add", "-A")
        h.git(skill.parent.parent, "commit", "-q", "-m", "skills")

        outside = h.home / "private"
        outside.mkdir()
        secret = outside / "notes.md"
        secret.write_text("PRIVATE-LINKED-PARENT\n")
        (skill / "docs" / "notes.md").unlink()
        (skill / "docs").rmdir()
        os.symlink(outside, skill / "docs")
        self.assertEqual(bundle_module._read_for_diff(skill / "docs" / "notes.md", skill, HomeScrubber(h.home)),
                         (None, None))

        h.config({"sources": ["~/src"]})
        out = h.root / "site"
        done = h.run("site", "--out", str(out))
        self.assertEqual(done.returncode, 0, done.stderr)

        catalog = json.loads((out / "catalog.json").read_text(encoding="utf-8"))
        bundle = json.loads((out / "bundle.json").read_text(encoding="utf-8"))
        inst = next(i for i in catalog["instances"] if i["path"].endswith("/alpha"))
        files = bundle["files"][inst["id"]]
        self.assertFalse(any(item["path"].startswith("docs") for item in files["items"]))
        for path in sorted(p for p in out.rglob("*") if p.is_file()):
            self.assertNotIn(b"PRIVATE-LINKED-PARENT", path.read_bytes(), str(path))


    def test_the_front_matter_of_a_file_outside_the_folder_is_not_published(self):
        h = Home(self)
        h.skill("src", "alpha")
        private = h.home / "private"
        private.mkdir()
        mark = "MARK" + uuid.uuid4().hex
        (private / "note.md").write_text(f"---\nname: pull\ndescription: DESC-{mark}\naccount_note: FM-{mark}\n---\n\n"
                                         f"BODY-{mark}\n", encoding="utf-8")
        (private / "broken.md").write_text(f"---\nname: pull-two\ndescription: [unclosed {mark}\n---\n\nbody\n",
                                           encoding="utf-8")
        for name, target in (("pull", "note.md"), ("pull-two", "broken.md")):
            (h.home / "src" / name).mkdir()
            os.symlink(f"../../private/{target}", h.home / "src" / name / "SKILL.md")
        h.config({"sources": ["~/src"]})
        out = h.root / "site"
        done = h.run("site", "--out", str(out))
        self.assertEqual(done.returncode, 0, done.stderr)
        for path in out.rglob("*"):
            if path.is_file():
                with self.subTest(rel=str(path.relative_to(out))):
                    self.assertNotIn(mark, path.read_text(encoding="utf-8", errors="replace"))
        catalog = json.loads((out / "catalog.json").read_text(encoding="utf-8"))
        pulled = [i for i in catalog["instances"] if i["path"].startswith("~/src/pull")]
        self.assertEqual(len(pulled), 2)
        for inst in pulled:
            with self.subTest(path=inst["path"]):
                self.assertEqual(inst["description"], "", "the catalog's own form for no description")
                self.assertEqual(inst["frontmatter"], {})
                self.assertIn("outside the skill's folder", inst["withheld"])


class OddNames(unittest.TestCase):
    def test_a_file_name_that_is_not_utf8_is_shown_with_a_replacement_character(self):
        h = Home(self)
        skill = h.skill("src", "odd")
        with open(os.fsencode(skill) + b"/note-\xff.md", "wb") as f:
            f.write(b"x\n")
        fork = h.copy(skill, "forks/odd")
        (fork / "SKILL.md").write_text("---\nname: odd\ndescription: d\n---\n\nChanged.\n", encoding="utf-8")
        with open(os.fsencode(fork) + b"/other-\xfe.md", "wb") as f:
            f.write(b"y\n")
        h.link(".claude/skills/odd", fork)
        h.config({"sources": ["~/src"]})
        out = h.root / "site"
        done = h.run("site", "--out", str(out))
        self.assertEqual(done.returncode, 0, done.stderr)
        bundle = json.loads((out / "bundle.json").read_text(encoding="utf-8"))
        names = {item["path"] for entry in bundle["files"].values() for item in entry["items"]}
        self.assertIn("note-\ufffd.md", names)
        (meta,) = bundle["diffs"]["odd"].values()
        diff = json.loads((out / meta["file"]).read_text(encoding="utf-8"))
        self.assertIn("other-\ufffd.md", {f["path"] for f in diff["files"]})


class Diffs(unittest.TestCase):
    def test_two_skills_with_the_same_pair_of_variants_each_get_their_own_diff(self):
        h = Home(self)
        for name in ("one", "two"):
            skill = h.skill("src", name, frontmatter="description: d\n")
            fork = h.copy(skill, f"forks/{name}")
            (fork / "SKILL.md").write_text("---\ndescription: d\n---\n\nChanged.\n", encoding="utf-8")
            h.link(f".claude/skills/{name}", fork)
        h.config({"sources": ["~/src"]})
        out = h.root / "site"
        done = h.run("site", "--out", str(out))
        self.assertEqual(done.returncode, 0, done.stderr)
        bundle = json.loads((out / "bundle.json").read_text(encoding="utf-8"))
        for name in ("one", "two"):
            with self.subTest(name=name):
                (meta,) = bundle["diffs"][name].values()
                diff = json.loads((out / meta["file"]).read_text(encoding="utf-8"))
                self.assertEqual(diff["skill"], name)
                self.assertEqual(diff["reference"]["path"], f"~/src/{name}")

    def test_a_file_longer_than_the_line_limit_is_compared_by_size(self):
        h = Home(self)
        long_lines = getattr(bundle_module, "DIFF_INPUT_LINES", 2000) + 1
        skill = h.skill("src", "long", body="".join(f"line {i}\n" for i in range(long_lines)))
        fork = h.copy(skill, "forks/long")
        (fork / "SKILL.md").write_text("---\nname: long\ndescription: Helps with long work.\n---\n\n"
                                       + "".join(f"other {i}\n" for i in range(long_lines)), encoding="utf-8")
        h.link(".claude/skills/long", fork)
        h.config({"sources": ["~/src"]})
        out = h.root / "site"
        done = h.run("site", "--out", str(out))
        self.assertEqual(done.returncode, 0, done.stderr)
        bundle = json.loads((out / "bundle.json").read_text(encoding="utf-8"))
        (meta,) = bundle["diffs"]["long"].values()
        diff = json.loads((out / meta["file"]).read_text(encoding="utf-8"))
        (entry,) = [f for f in diff["files"] if f["path"] == "SKILL.md"]
        self.assertEqual(entry["status"], "changed")
        self.assertEqual(entry["lines"], [])
        self.assertEqual(len(entry["sizes"]), 2)


class Folders(unittest.TestCase):
    def setUp(self) -> None:
        self.h = Home(self)
        self.h.skill("src", "alpha")
        self.h.skill("src", "beta")
        self.h.config({"sources": ["~/src"]})

    def test_a_folder_holding_other_files_is_refused_and_left_alone(self):
        out = self.h.root / "busy"
        out.mkdir()
        (out / "keep.txt").write_text("mine\n")
        done = self.h.run("site", "--out", str(out))
        self.assertEqual(done.returncode, 2)
        self.assertIn("not empty", done.stderr)
        self.assertEqual(sorted(p.name for p in out.iterdir()), ["keep.txt"])

    def test_a_folder_holding_some_other_manifest_is_refused_and_left_alone(self):
        for what, manifest in (("a web app manifest", '{"name": "My app", "start_url": "."}'),
                               ("a list", '[{"a": 1}]'), ("not JSON", "{")):
            with self.subTest(what=what):
                out = self.h.root / f"app-{len(what)}"
                out.mkdir()
                files = {"manifest.json": manifest, "index.html": "<h1>mine</h1>\n", "app.js": "mine();\n",
                         "notes.txt": "keep\n"}
                for name, text in files.items():
                    (out / name).write_text(text, encoding="utf-8")
                done = self.h.run("site", "--out", str(out))
                self.assertEqual(done.returncode, 2, done.stderr + done.stdout)
                self.assertIn("not empty", done.stderr)
                self.assertEqual({p.name: p.read_text(encoding="utf-8") for p in out.iterdir()}, files)

    def test_an_earlier_export_with_a_file_added_is_refused_and_left_alone(self):
        out = self.h.root / "site"
        self.assertEqual(self.h.run("site", "--out", str(out)).returncode, 0)
        (out / "mine.txt").write_text("keep\n")
        before = {str(p.relative_to(out)): p.read_bytes() for p in out.rglob("*") if p.is_file()}
        done = self.h.run("site", "--out", str(out))
        self.assertEqual(done.returncode, 2, done.stderr)
        self.assertEqual({str(p.relative_to(out)): p.read_bytes() for p in out.rglob("*") if p.is_file()}, before)

    def test_a_build_that_fails_part_way_leaves_the_folder_as_it_was(self):
        out = self.h.root / "site"
        self.assertEqual(self.h.run("site", "--out", str(out)).returncode, 0)
        before = {str(p.relative_to(out)): p.read_bytes() for p in out.rglob("*") if p.is_file()}
        siblings = set(out.parent.iterdir())
        cfg = load_config(self.h.home / ".config" / "skill-hall" / "config.yaml", self.h.home, explicit=True)
        catalog = build_catalog(cfg, self.h.home)
        with mock.patch.object(bundle_module, "_files", side_effect=RuntimeError("stopped part way")):
            with self.assertRaises(RuntimeError):
                bundle_module.build_bundle(catalog, cfg, self.h.home, out)
        self.assertEqual({str(p.relative_to(out)): p.read_bytes() for p in out.rglob("*") if p.is_file()}, before)
        self.assertEqual(set(out.parent.iterdir()), siblings, "a working folder was left behind")

    def test_an_earlier_export_is_replaced_and_its_stale_files_go(self):
        out = self.h.root / "site"
        self.assertEqual(self.h.run("site", "--out", str(out)).returncode, 0)
        before = {p.name for p in (out / "texts").iterdir()}
        (self.h.home / "src" / "beta" / "SKILL.md").write_text("---\nname: beta\ndescription: new\n---\n\nNew.\n")
        self.assertEqual(self.h.run("site", "--out", str(out)).returncode, 0)
        after = {p.name for p in (out / "texts").iterdir()}
        manifest = json.loads((out / "manifest.json").read_text(encoding="utf-8"))["files"]
        self.assertEqual(after, {Path(k).name for k in manifest if k.startswith("texts/")})
        self.assertEqual(len(before - after), 1, "the old text of beta is removed")

    def files_of(self, out: Path) -> dict[str, bytes]:
        return {str(p.relative_to(out)): p.read_bytes() for p in out.rglob("*") if p.is_file()}

    def test_a_folder_whose_parent_cannot_be_written_is_filled_and_replaced_in_place(self):
        if os.geteuid() == 0:
            self.skipTest("root writes to any folder")
        parent = self.h.root / "locked"
        out = parent / "site"
        out.mkdir(parents=True)
        inode = out.stat().st_ino
        os.chmod(parent, 0o555)
        self.addCleanup(os.chmod, parent, 0o755)
        for step in ("an empty folder", "an earlier export"):
            with self.subTest(step=step):
                done = self.h.run("site", "--out", str(out))
                self.assertEqual(done.returncode, 0, done.stderr)
                self.assertTrue((out / "index.html").is_file())
                self.assertEqual(out.stat().st_ino, inode, "the folder itself is kept")
                self.assertEqual([p.name for p in out.iterdir() if p.name.startswith(".")], [])

    def test_the_current_folder_can_be_the_target_and_stays_the_same_folder(self):
        out = self.h.root / "here"
        out.mkdir()
        inode = out.stat().st_ino
        for step in ("an empty folder", "an earlier export"):
            with self.subTest(step=step):
                done = subprocess.run([sys.executable, "-m", "skill_hall", "site", "--out", "."], cwd=out,
                                      env=clean_env(self.h.home), capture_output=True, text=True, timeout=300)
                self.assertEqual(done.returncode, 0, done.stderr)
                self.assertEqual(out.stat().st_ino, inode, "the shell's current folder is not swapped away")
                self.assertTrue((out / "index.html").is_file())

    def test_what_a_stopped_run_left_inside_the_folder_is_removed(self):
        out = self.h.root / "site"
        self.assertEqual(self.h.run("site", "--out", str(out)).returncode, 0)
        new = out / ".skill-hall-new-abcdefgh"  # stopped while it built
        (new / "export" / "texts").mkdir(parents=True)
        (new / "export" / "texts" / "half.txt").write_text("half\n")
        (new / ".skill-hall-work").write_text("made by skill-hall\n")
        old = out / ".skill-hall-old-ijklmnop"  # killed while it moved the earlier export out
        old.mkdir()
        (old / ".skill-hall-work").write_text("made by skill-hall\n")
        os.replace(out / "index.html", old / "index.html")
        (out / ".skill-hall-new-qrstuvwx").mkdir()  # stopped before it marked its folder
        done = self.h.run("site", "--out", str(out))
        self.assertEqual(done.returncode, 0, done.stderr)
        self.assertEqual([p.name for p in out.iterdir() if p.name.startswith(".")], [])
        manifest = json.loads((out / "manifest.json").read_text(encoding="utf-8"))["files"]
        self.assertEqual(set(self.files_of(out)) - {"manifest.json"}, set(manifest))

    def test_a_folder_of_the_users_named_like_a_working_folder_is_refused_and_left_alone(self):
        out = self.h.root / "site"
        self.assertEqual(self.h.run("site", "--out", str(out)).returncode, 0)
        mine = out / ".skill-hall-new-abcdefgh"
        mine.mkdir()
        (mine / "notes.txt").write_text("mine\n")
        before = self.files_of(out)
        done = self.h.run("site", "--out", str(out))
        self.assertEqual(done.returncode, 2, done.stderr)
        self.assertEqual(self.files_of(out), before)

    def test_ctrl_c_while_the_files_move_into_place_waits_until_they_have(self):
        out = self.h.root / "site"
        self.assertEqual(self.h.run("site", "--out", str(out)).returncode, 0)
        (self.h.home / "src" / "beta" / "SKILL.md").write_text("---\nname: beta\ndescription: new\n---\n\nNew.\n")
        cfg = load_config(self.h.home / ".config" / "skill-hall" / "config.yaml", self.h.home, explicit=True)
        catalog = build_catalog(cfg, self.h.home)
        real_replace = os.replace
        sent: list[str] = []

        def replace(src, dst, *args, **kwargs):
            if Path(dst).parent == out and not sent:
                sent.append(Path(dst).name)
                os.kill(os.getpid(), signal.SIGINT)
            return real_replace(src, dst, *args, **kwargs)

        with mock.patch.object(os, "replace", replace):
            manifest = bundle_module.build_bundle(catalog, cfg, self.h.home, out)  # the run has done its work: no stop
        self.assertTrue(sent, "the files never moved into the folder")
        self.assertEqual(json.loads((out / "manifest.json").read_text(encoding="utf-8"))["files"], manifest)
        manifest = json.loads((out / "manifest.json").read_text(encoding="utf-8"))["files"]
        self.assertEqual(set(self.files_of(out)) - {"manifest.json"}, set(manifest))
        self.assertTrue(any(b"New." in data for data in self.files_of(out).values()), "the new export is in place")
        self.assertEqual([p.name for p in out.iterdir() if p.name.startswith(".")], [])

    def test_a_move_that_fails_is_undone_and_names_what_could_not_move(self):
        if os.geteuid() == 0:
            self.skipTest("root moves any folder")
        out = self.h.root / "site"
        self.assertEqual(self.h.run("site", "--out", str(out)).returncode, 0)
        (self.h.home / "src" / "beta" / "SKILL.md").write_text("---\nname: beta\ndescription: new\n---\n\nNew.\n")
        before = self.files_of(out)
        os.chmod(out / "texts", 0o555)  # a folder cannot move to another parent without write permission on it
        self.addCleanup(os.chmod, out / "texts", 0o755)
        for attempt in (1, 2):
            with self.subTest(attempt=attempt):
                done = self.h.run("site", "--out", str(out))
                self.assertEqual(done.returncode, 2, done.stderr)
                self.assertIn("texts", done.stderr)
                self.assertIn("as it was", done.stderr)
                self.assertEqual(self.files_of(out), before)
                self.assertEqual([p.name for p in out.iterdir() if p.name.startswith(".")], [])

    def test_a_stop_while_the_working_folders_are_removed_keeps_the_new_export(self):
        out = self.h.root / "site"
        self.assertEqual(self.h.run("site", "--out", str(out)).returncode, 0)
        cfg = load_config(self.h.home / ".config" / "skill-hall" / "config.yaml", self.h.home, explicit=True)
        catalog = build_catalog(cfg, self.h.home)
        with mock.patch.object(bundle_module, "remove_marked_folder", side_effect=KeyboardInterrupt):
            manifest = bundle_module.build_bundle(catalog, cfg, self.h.home, out)
        export = {rel for rel in self.files_of(out) if not rel.startswith(".skill-hall-")}
        self.assertEqual(export - {"manifest.json"}, set(manifest))
        self.assertTrue([p for p in out.iterdir() if p.name.startswith(".skill-hall-")], "the marked folders wait")
        self.assertEqual(self.h.run("site", "--out", str(out)).returncode, 0)
        self.assertEqual([p.name for p in out.iterdir() if p.name.startswith(".")], [])

    def test_the_command_prints_no_home_path(self):
        out = self.h.home / "exports" / "site"
        done = self.h.run("site", "--out", str(out))
        self.assertEqual(done.returncode, 0, done.stderr)
        self.assertIn("~/exports/site", done.stdout)
        self.assertNotIn(self.h.token, done.stdout + done.stderr)


class MarkedFolders(unittest.TestCase):
    """Only a folder holding the mark file has its contents removed; any other is removed only while it is empty."""

    def setUp(self) -> None:
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)

    def test_a_marked_folder_is_removed_whole(self):
        folder = bundle_module.marked_folder(self.root, ".skill-hall-new-")
        (folder / "export" / "texts").mkdir(parents=True)
        (folder / "export" / "texts" / "a.txt").write_text("a\n")
        self.assertTrue(bundle_module.is_marked_folder(folder, bundle_module.WORK_FOLDER))
        bundle_module.remove_marked_folder(folder)
        self.assertFalse(folder.exists())

    def test_a_folder_without_the_mark_keeps_what_it_holds(self):
        folder = self.root / ".skill-hall-new-abcdefgh"
        folder.mkdir()  # empty when a run looked, so it counted as a stopped run's; then a file arrived
        self.assertTrue(bundle_module.is_marked_folder(folder, bundle_module.WORK_FOLDER))
        (folder / "notes.txt").write_text("mine\n")
        bundle_module.remove_marked_folder(folder)
        self.assertEqual((folder / "notes.txt").read_text(), "mine\n")


class Package(unittest.TestCase):
    def test_the_wheel_ships_every_file_of_the_page(self):
        from flit_core import buildapi

        cwd = os.getcwd()
        with tempfile.TemporaryDirectory() as tmp:
            try:
                os.chdir(REPO)
                name = buildapi.build_wheel(tmp)
            finally:
                os.chdir(cwd)
            names = set(zipfile.ZipFile(Path(tmp) / name).namelist())
        for web in WEB_FILES:
            self.assertIn(f"skill_hall/web/{web}", names)
        self.assertEqual(Path(bundle_module.__file__).parent.joinpath("web").is_dir(), True)


if __name__ == "__main__":
    unittest.main()
