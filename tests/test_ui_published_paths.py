"""What `skill-hall site` publishes of the places skills live in, one kind of place per test.

An export names the home folder as ~ and every folder outside it that the catalog holds as a path as a numbered
label (<external-N>). test_ui_bundle.py checks this for configured sources that sit next to each other. The tests
here cover the other places a path can come from: a repository root above the source, a configuration file kept
outside the home folder, a copy reached through a link, an agent tool's folder that holds no skill, a folder whose
name only starts like a labelled one, and the target of a link. Two more classes cover what must not be read at
all: the parse error of a SKILL.md linked from outside its folder, and files behind a folder that became a link.
Each test runs the command on a throwaway home whose parent folder stands for "outside the home folder", and fails
if that parent's path reaches any file written.
"""

from __future__ import annotations

import json
import os
import re
import unittest
from pathlib import Path

from catalog_fixtures import Home

from skill_hall import bundle as bundle_module
from skill_hall.catalog import build_catalog
from skill_hall.config import load_config
from skill_hall.paths import HomeScrubber

LABEL = r"<external-\d+>"
SKILL = "---\nname: {name}\ndescription: d\n---\n\n{body}"


def write_skill(folder: Path, name: str = "alpha", body: str = "Body.\n") -> Path:
    folder.mkdir(parents=True)
    (folder / "SKILL.md").write_text(SKILL.format(name=name, body=body), encoding="utf-8")
    return folder


class Published(unittest.TestCase):
    def export(self, h: Home, *args: str) -> Path:
        """Run `site` and check that no file written holds the path of the folder above the home folder."""
        out = h.root / "site"
        done = h.run("site", *args, "--out", str(out))
        self.assertEqual(done.returncode, 0, done.stderr)
        for path in sorted(p for p in out.rglob("*") if p.is_file()):
            data = path.read_bytes()
            for spelling in {str(h.root), os.path.realpath(h.root)}:  # as given, and with links resolved
                self.assertNotIn(spelling.encode(), data, str(path.relative_to(out)))
        return out

    @staticmethod
    def catalog(out: Path) -> dict:
        return json.loads((out / "catalog.json").read_text(encoding="utf-8"))

    @staticmethod
    def bundle(out: Path) -> dict:
        return json.loads((out / "bundle.json").read_text(encoding="utf-8"))

    def text_of(self, out: Path, inst: dict) -> str:
        entry = self.bundle(out)["texts"][inst["id"]]
        self.assertIsNotNone(entry["file"], "the copy's SKILL.md was not read")
        return (out / entry["file"]).read_text(encoding="utf-8")

    def diff_lines(self, out: Path, name: str, rel: str) -> list[str]:
        (meta,) = self.bundle(out)["diffs"][name].values()
        diff = json.loads((out / meta["file"]).read_text(encoding="utf-8"))
        (entry,) = [f for f in diff["files"] if f["path"] == rel]
        return entry["lines"]


class Places(Published):
    def test_a_repository_root_above_the_source_folder_is_labelled_and_loses_its_commit_id(self):
        h = Home(self)
        repo = h.root / "work" / "repo"
        source = repo / "pkg" / "team" / "skills"  # two levels below the root: the source's parent is not the root
        write_skill(source / "alpha", body=f"The rules are in {repo}/RULES.md.\n")
        h.git(repo, "init", "-q")
        h.git(repo, "add", "-A")
        h.git(repo, "commit", "-q", "-m", "skills")
        head = h.git(repo, "rev-parse", "HEAD")
        h.config({"sources": [str(source)]})

        out = self.export(h)
        catalog = self.catalog(out)
        (src,) = catalog["sources"]
        self.assertRegex(src["git"]["root"], f"^{LABEL}$")
        self.assertRegex(src["path"], f"^{LABEL}$")
        self.assertIsNone(src["git"]["head"])
        for path in out.rglob("*"):
            if path.is_file():
                self.assertNotIn(head.encode(), path.read_bytes(), str(path.relative_to(out)))
        (inst,) = catalog["instances"]
        self.assertEqual(inst["path"], f"{src['path']}/alpha")
        self.assertIn(f"The rules are in {src['git']['root']}/RULES.md.", self.text_of(out, inst))

    def test_a_configuration_file_outside_the_home_folder_is_labelled(self):
        h = Home(self)
        h.skill("src", "alpha")
        config = h.root / "shared-settings" / "config.yaml"
        config.parent.mkdir()
        config.write_text(json.dumps({"sources": ["~/src"]}), encoding="utf-8")  # JSON is valid YAML

        out = self.export(h, "--config", str(config))
        catalog = self.catalog(out)
        self.assertRegex(catalog["config"]["path"], f"^{LABEL}/config\\.yaml$")
        self.assertTrue(catalog["config"]["found"])
        self.assertEqual([i["path"] for i in catalog["instances"]], ["~/src/alpha"])

    def test_a_copy_reached_through_a_link_is_labelled_by_the_folder_that_holds_it(self):
        h = Home(self)
        kept = write_skill(h.root / "elsewhere" / "kept" / "alpha", body="Kept outside the home folder.\n")
        h.link("src/alpha", kept)  # the source is under the home folder; the copy itself is not
        h.config({"sources": ["~/src"]})

        out = self.export(h)
        (inst,) = self.catalog(out)["instances"]
        self.assertRegex(inst["path"], f"^{LABEL}/alpha$")
        self.assertEqual(inst["seen_at"], ["~/src/alpha"])
        self.assertIn("Kept outside the home folder.", self.text_of(out, inst))
        files = self.bundle(out)["files"][inst["id"]]
        self.assertEqual([item["path"] for item in files["items"]], ["SKILL.md"])

    def test_an_agent_tools_folder_outside_the_home_folder_is_labelled_though_it_holds_no_skill(self):
        h = Home(self)
        h.skill("src", "alpha")
        tool_folder = h.root / "tools" / "codex" / "skills"
        tool_folder.mkdir(parents=True)
        h.config({"sources": ["~/src"], "agents": {"codex": {"folders": [str(tool_folder)]}}})

        out = self.export(h)
        (codex,) = [t for t in self.catalog(out)["agent_tools"] if t["id"] == "codex"]
        (folder,) = codex["folders"]
        self.assertRegex(folder["path"], f"^{LABEL}$")
        self.assertTrue(folder["exists"])

    def test_a_folder_whose_name_starts_like_a_labelled_one_is_another_folder(self):
        h = Home(self)
        ext = h.root / "ext"
        source = ext / "skills"
        write_skill(source / "alpha", body=(f"Old notes: {ext}/skills-old/notes.md\n"
                                             f"Backup: {ext}/skills.bak/notes.md\n"
                                             f"Second copy: {ext}/skills2/notes.md\n"
                                             f"This skill: {source}/alpha/run.sh\n"
                                             f"All of them are in {source}.\n"))
        h.config({"sources": [str(source)]})

        out = self.export(h)
        catalog = self.catalog(out)
        label = catalog["sources"][0]["path"]
        self.assertRegex(label, f"^{LABEL}$")
        (inst,) = catalog["instances"]
        text = self.text_of(out, inst)
        self.assertIn(f"This skill: {label}/alpha/run.sh\n", text)
        self.assertIn(f"All of them are in {label}.\n", text)
        parent = re.search(f"Old notes: ({LABEL})/skills-old/notes\\.md\n", text)
        self.assertIsNotNone(parent, text)
        self.assertIn(f"Backup: {parent.group(1)}/skills.bak/notes.md\n", text)
        self.assertIn(f"Second copy: {parent.group(1)}/skills2/notes.md\n", text)


class LinkTargets(Published):
    """A link that leads out of the skill's folder is never read through; what a diff shows of its target depends on
    where the target lies."""

    def copies(self, h: Home, ext: Path) -> tuple[Path, Path]:
        reference = write_skill(ext / "team" / "skills" / "alpha", body="Body.\n")
        fork = write_skill(ext / "forks" / "skills" / "alpha", body="Body, changed.\n")
        h.config({"sources": [str(reference.parent), str(fork.parent)]})
        return reference, fork

    def test_a_target_inside_a_labelled_folder_is_shown_under_its_label(self):
        h = Home(self)
        ext = h.root / "ext"
        _, fork = self.copies(h, ext)
        shared = ext / "team" / "shared.md"  # in the parent folder of a source, which the export labels
        shared.write_text("PRIVATE-SHARED\n", encoding="utf-8")
        os.symlink(shared, fork / "ref.md")

        out = self.export(h)
        lines = self.diff_lines(out, "alpha", "ref.md")
        (added,) = [line for line in lines if line.startswith("+link to ")]
        self.assertRegex(added, f"^\\+link to {LABEL}/shared\\.md$")
        for path in out.rglob("*"):
            if path.is_file():
                self.assertNotIn(b"PRIVATE-SHARED", path.read_bytes(), str(path.relative_to(out)))

    def test_a_target_under_the_home_folder_is_shown_with_a_tilde(self):
        h = Home(self)
        _, fork = self.copies(h, h.root / "ext")
        notes = h.home / "notes" / "plan.md"
        notes.parent.mkdir()
        notes.write_text("PRIVATE-PLAN\n", encoding="utf-8")
        os.symlink(notes, fork / "ref.md")

        out = self.export(h)
        lines = self.diff_lines(out, "alpha", "ref.md")
        self.assertIn("+link to ~/notes/plan.md", lines)
        for path in out.rglob("*"):
            if path.is_file():
                self.assertNotIn(b"PRIVATE-PLAN", path.read_bytes(), str(path.relative_to(out)))

    def test_an_absolute_target_under_no_labelled_folder_is_withheld(self):
        h = Home(self)
        _, fork = self.copies(h, h.root / "ext")
        target = h.root / "clients" / "customer-7c1e" / "plan.md"
        target.parent.mkdir(parents=True)
        target.write_text("PRIVATE-PLAN\n", encoding="utf-8")
        os.symlink(target, fork / "ref.md")

        out = self.export(h)
        lines = self.diff_lines(out, "alpha", "ref.md")
        self.assertIn("+link to a path outside the home folder (withheld)", lines)
        for path in out.rglob("*"):
            if path.is_file():
                data = path.read_bytes()
                self.assertNotIn(b"customer-7c1e", data, str(path.relative_to(out)))
                self.assertNotIn(b"PRIVATE-PLAN", data, str(path.relative_to(out)))


    def shown(self, h: Home, fork: Path, target: str) -> str:
        """What an export's diff shows of a link with this target in the fork."""
        os.symlink(target, fork / "ref.md")
        (added,) = [line for line in self.diff_lines(self.export(h), "alpha", "ref.md") if line.startswith("+link to ")]
        return added.removeprefix("+link to ")

    WITHHELD = "a path outside the home folder (withheld)"

    def test_a_relative_target_is_judged_by_where_it_leads(self):
        for target, want in (("docs/missing.md", "docs/missing\\.md"), ("./missing.md", "\\./missing\\.md"),
                             ("../../../../{home}/notes/plan.md", "~/notes/plan\\.md"),
                             ("../../../team/shared.md", f"{LABEL}/shared\\.md"),
                             ("../../../../clients/customer-7c1e/plan.md", re.escape(self.WITHHELD)),
                             ("docs/../../../../../clients/customer-7c1e", re.escape(self.WITHHELD))):
            with self.subTest(target=target):
                h = Home(self)
                _, fork = self.copies(h, h.root / "ext")
                self.assertRegex(self.shown(h, fork, target.format(home=h.home.name)), f"^{want}$")

    def test_an_absolute_target_that_climbs_is_judged_by_where_it_leads(self):
        for base in ("{home}", "ext/forks/skills/alpha"):
            with self.subTest(base=base):
                h = Home(self)
                _, fork = self.copies(h, h.root / "ext")
                up = "/".join([".."] * len(base.split("/")))
                target = f"{h.root}/{base.format(home=h.home.name)}/{up}/customer-7c1e/plan.md"
                self.assertEqual(self.shown(h, fork, target), self.WITHHELD)

    def test_a_target_behind_a_linked_folder_is_judged_by_where_that_folder_leads(self):
        h = Home(self)
        _, fork = self.copies(h, h.root / "ext")
        (h.root / "customer-7c1e").mkdir()
        os.symlink("../../../../customer-7c1e", fork / "docs")
        self.assertEqual(self.shown(h, fork, "docs/secret-name.md"), self.WITHHELD)

    def test_a_target_that_leaves_the_folder_and_returns_names_nothing_on_the_way(self):
        h = Home(self)
        _, fork = self.copies(h, h.root / "ext")
        (h.root / "customer-7c1e").mkdir()
        target = "../../../../customer-7c1e/../ext/forks/skills/alpha/missing.md"
        self.assertEqual(self.shown(h, fork, target), "missing.md")

    def test_a_target_that_leaves_through_a_linked_folder_and_returns_names_nothing_on_the_way(self):
        for link, target in (("../../../..", "way/ext/forks/skills/alpha/docs/missing.md"),
                             ("../../../../customer-7c1e", "way/plans/../../ext/forks/skills/alpha/docs/missing.md"),
                             ("../../../../customer-7c1e", "docs/../way/../ext/forks/skills/alpha/docs/missing.md")):
            with self.subTest(target=target):
                h = Home(self)
                _, fork = self.copies(h, h.root / "ext")
                (h.root / "customer-7c1e" / "plans").mkdir(parents=True)
                (fork / "docs").mkdir()
                os.symlink(link, fork / "way")
                self.assertEqual(self.shown(h, fork, target), "docs/missing.md")

    def test_a_target_through_a_linked_folder_that_stays_inside_is_shown_as_written(self):
        h = Home(self)
        _, fork = self.copies(h, h.root / "ext")
        (fork / "docs").mkdir()
        os.symlink("docs", fork / "hop")
        self.assertEqual(self.shown(h, fork, "hop/../hop/missing.md"), "hop/../hop/missing.md")

    def test_a_folder_link_that_leaves_the_skill_publishes_no_name_behind_it(self):
        for target in ("../../../..", "../../../../customer-7c1e"):
            with self.subTest(target=target):
                h = Home(self)
                _, fork = self.copies(h, h.root / "bigcorp-9d2f")
                write_skill(h.root / "customer-7c1e" / "deals-5e1a" / "gamma", "gamma")
                os.symlink(target, fork / "way")
                out = self.export(h)
                for path in (p for p in out.rglob("*") if p.is_file()):
                    for name in (b"bigcorp-9d2f", b"deals-5e1a"):
                        self.assertNotIn(name, path.read_bytes(), str(path.relative_to(out)))


class SourceLinks(Published):
    """A folder link beside a source's skills is walked, and an export names no folder behind it that it names nowhere
    else. The catalog itself keeps the whole path."""

    PRIVATE = (b"bigcorp-9d2f", b"customer-7c1e", b"deals-5e1a")

    def seen(self, h: Home, name: str, source: Path) -> tuple[list[str], list[dict]]:
        h.config({"sources": [str(source)]})
        out = self.export(h)
        for path in (p for p in out.rglob("*") if p.is_file()):
            for word in (*self.PRIVATE, h.home.name.encode()):
                self.assertNotIn(word, path.read_bytes(), str(path.relative_to(out)))
        data = self.catalog(out)
        (inst,) = [i for i in data["instances"] if i["name"] == name]
        self.assertRegex(inst["path"], f"^({LABEL}|~/.*)/{name}$")
        return inst["seen_at"], data["findings"]

    def outside(self, h: Home) -> Path:
        source = h.root / "bigcorp-9d2f" / "team" / "skills"
        write_skill(source / "alpha")
        write_skill(h.root / "customer-7c1e" / "deals-5e1a" / "gamma", "gamma")
        return source

    def test_folders_between_the_link_and_the_skill_are_left_out(self):
        for target in ("../../../customer-7c1e", "../../..", "../../../customer-7c1e/deals-5e1a"):
            with self.subTest(target=target):
                h = Home(self)
                source = self.outside(h)
                os.symlink(target, source / "way")
                seen, _ = self.seen(h, "gamma", source)
                self.assertEqual(len(seen), 1, seen)
                self.assertRegex(seen[0], f"^{LABEL}/way/{'' if target.endswith('5e1a') else '[.]{3}/'}gamma$")

    def test_another_skill_behind_the_link_makes_no_folder_public_whatever_its_name(self):
        for other in ("beta", "zeta"):  # sorted before and after the folder that stays private
            for below in ("deals-5e1a", "deals-5e1a/customer-7c1e-b/inner-deals-5e1a"):
                with self.subTest(other=other, below=below):
                    h = Home(self)
                    source = self.outside(h)
                    top = h.root / "customer-7c1e"
                    write_skill(top / other, other)
                    write_skill(top / below / "delta", "delta")
                    os.symlink("../../../customer-7c1e", source / "way")
                    seen, _ = self.seen(h, "delta", source)
                    self.assertRegex(" ".join(seen), f"^{LABEL}/way/[.]{{3}}/delta$")
                    seen, _ = self.seen(h, other, source)
                    self.assertRegex(" ".join(seen), f"^{LABEL}/way/{other}$")

    def test_a_skill_inside_a_listed_skill_is_shown_inside_it(self):
        h = Home(self)
        source = self.outside(h)
        write_skill(h.root / "customer-7c1e" / "deals-5e1a" / "gamma" / "parts" / "inner", "inner")
        os.symlink("../../../customer-7c1e", source / "way")
        h.config({"sources": [str(source)]})
        (inner,) = [i for i in self.catalog(self.export(h))["instances"] if i["name"] == "inner"]
        self.assertRegex(inner["path"], f"^{LABEL}/gamma/parts/inner$")
        self.assertRegex(" ".join(inner["seen_at"]), f"^{LABEL}/way/[.]{{3}}/gamma/parts/inner$")

    def test_a_source_below_a_copy_of_the_home_path_keeps_its_names(self):
        h = Home(self)
        source = Path(f"{h.root}/mirror{h.home}/skills")
        write_skill(source / "group" / "sub" / "alpha")
        h.config({"sources": [str(source)]})
        out = h.root / "site"
        done = h.run("site", "--out", str(out))
        self.assertEqual(done.returncode, 0, done.stderr)
        (inst,) = self.catalog(out)["instances"]
        self.assertRegex(" ".join(inst["seen_at"]), f"^{LABEL}/group/sub/alpha$")

    def test_a_source_under_the_home_folder_is_no_different(self):
        h = Home(self)
        self.outside(h)
        h.skill("src", "alpha")
        h.link("src/plain/way", h.root / "customer-7c1e")
        seen, _ = self.seen(h, "gamma", h.home / "src")
        self.assertEqual(seen, ["~/src/plain/way/.../gamma"])

    def test_a_link_into_a_skill_that_links_out_names_nothing_behind_it(self):
        h = Home(self)
        self.outside(h)
        h.skill("src", "alpha")
        (h.home / "src" / "alpha" / "deep" / "parts").mkdir(parents=True)
        h.link("src/alpha/deep/parts/up", h.root / "customer-7c1e")
        h.link("src/p", h.home / "src" / "alpha" / "deep" / "parts")
        seen, _ = self.seen(h, "gamma", h.home / "src")
        self.assertEqual(seen, ["~/src/p/up/.../gamma"])

    def test_a_second_link_behind_the_first_is_not_named_either(self):
        h = Home(self)
        source = self.outside(h)
        os.symlink("deals-5e1a/gamma", h.root / "customer-7c1e" / "bigcorp-9d2f-alias")
        os.symlink("../../../customer-7c1e", source / "way")
        seen, _ = self.seen(h, "gamma", source)
        self.assertRegex(" ".join(seen), f"^{LABEL}/way/[.]{{3}} {LABEL}/way/[.]{{3}}/gamma$")

    def test_a_problem_behind_the_link_is_reported_without_its_place(self):
        h = Home(self)
        source = self.outside(h)
        (h.root / "customer-7c1e" / "deals-5e1a-old").mkdir()
        os.symlink("nowhere", h.root / "customer-7c1e" / "deals-5e1a-old" / "customer-7c1e-gone")
        os.symlink("../../../customer-7c1e", source / "way")
        _, findings = self.seen(h, "gamma", source)
        (problem,) = [f for f in findings if f["kind"] == "UNREADABLE"]
        self.assertRegex(problem["paths"][0], f"^{LABEL}/way/[.]{{3}}$")

    def test_a_link_whose_name_is_not_text_hides_what_is_behind_it(self):
        h = Home(self)
        source = self.outside(h)
        try:
            os.symlink(b"../../../customer-7c1e", os.fsencode(source) + b"/w\xff")
        except OSError:
            self.skipTest("this file system takes only UTF-8 names")
        self.seen(h, "gamma", source)
        (source / "w\ufffd").mkdir()  # a real folder of the name the catalog shows for the link
        self.seen(h, "gamma", source)

    def test_what_an_export_names_anyway_stays(self):
        h = Home(self)
        h.skill("src", "alpha")
        h.skill("elsewhere/group", "gamma")
        h.link("src/more", h.home / "elsewhere")
        seen, _ = self.seen(h, "gamma", h.home / "src")
        self.assertEqual(seen, ["~/src/more/group/gamma"])

    def test_the_catalog_and_the_local_view_keep_the_whole_path(self):
        h = Home(self)
        source = self.outside(h)
        os.symlink("../../../customer-7c1e", source / "way")
        h.config({"sources": [str(source)]})
        done, data = h.catalog()
        self.assertEqual(done.returncode, 0, done.stderr)
        whole = [f"{source}/way/deals-5e1a/gamma"]
        (inst,) = [i for i in data["instances"] if i["name"] == "gamma"]
        self.assertEqual(inst["seen_at"], whole)
        shown = bundle_module._public_catalog(data, bundle_module.ExportScrubber(h.home, [], withhold_links=False))
        self.assertEqual([i["seen_at"] for i in shown["instances"] if i["name"] == "gamma"], [whole])


class WrittenPaths(Published):
    """`site` names an outside path it publishes as written. It finds the usual spellings, and nothing that is not one."""

    def warned(self, h: Home) -> list[str]:
        done = h.run("site", "--out", str(h.root / "site"))
        self.assertEqual(done.returncode, 0, done.stderr)
        return [line for line in done.stderr.splitlines() if "published as written" in line]

    def test_the_usual_spellings_of_a_path_are_found(self):
        for name, spelling in (("inc", "cc -I{}"), ("tag", "<code>{}</code>"), ("address", "see file://{} for it"),
                               ("My Files", 'open "{}"'), ("a+b", "in {}"), ("@team", "in {}"), ("plain", "in {}, then")):
            with self.subTest(name=name):
                h = Home(self)
                place = h.root / "vault" / name / "x"
                place.mkdir(parents=True)
                h.skill("src", "alpha", body=spelling.format(place) + "\n")
                h.config({"sources": ["~/src"]})
                lines = self.warned(h)
                self.assertEqual(len(lines), 1, lines)
                self.assertIn(f" {place} is a path", lines[0])

    def test_an_escaped_space_is_found(self):
        h = Home(self)
        for name, written in (("My Files", "My\\ Files"), ("Our Files", "Our%20Files")):
            (h.root / "vault" / name).mkdir(parents=True)
            h.skill("src", name[:2].lower(), body=f"{'file://' if '%' in written else ''}{h.root}/vault/{written}\n")
        h.config({"sources": ["~/src"]})
        self.assertEqual(len(self.warned(h)), 2)

    def test_an_address_a_home_path_and_a_labelled_path_are_not(self):
        h = Home(self)
        ext = h.root / "ext" / "skills"
        write_skill(ext / "beta", "beta", body=f"See {ext}/beta/SKILL.md and <b>{ext}/beta</b>.\n")
        (h.home / "notes").mkdir()
        h.skill("src", "alpha", body=f"https://example.com{h.root}/ext and {h.home}/notes and ~/notes/x.\n")
        h.config({"sources": ["~/src", str(ext)]})
        self.assertEqual(self.warned(h), [])

    def test_a_withheld_link_target_is_not_reported_as_published(self):
        h = Home(self)
        target = h.root / "clients" / "plan.md"
        target.parent.mkdir()
        target.write_text("x\n", encoding="utf-8")
        for n, folder in enumerate(("one", "two")):
            skill = h.skill(folder, "alpha", body=f"Body {n}.\n")
            if n:
                os.symlink(target, skill / "ref.md")
        h.config({"sources": ["~/one", "~/two"]})
        self.assertEqual(self.warned(h), [])


class WholePaths(Published):
    """A path field is the home folder's or a labelled folder's only when it starts with that whole path, and each copy
    is read from the folder the catalog found it in, not from the text that shows it."""

    def views(self, h: Home, source: Path) -> tuple[dict, dict]:
        """The one copy below source and the bundle's entry for it, checked to be read: in the local view, in an export."""
        h.config({"sources": [str(source)]})
        cfg = load_config(h.home / ".config" / "skill-hall" / "config.yaml", h.home, explicit=True)
        found = []
        for publish in (False, True):
            out = h.root / f"view-{publish}"
            bundle_module.write_bundle(build_catalog(cfg, h.home), cfg, h.home, out, publish=publish)
            (inst,) = self.catalog(out)["instances"]
            self.assertIn("Body.", self.text_of(out, inst))
            self.assertEqual([f["path"] for f in self.bundle(out)["files"][inst["id"]]["items"]], ["SKILL.md"])
            found.append(inst)
            if publish:
                for path in (p for p in out.rglob("*") if p.is_file()):
                    self.assertNotIn(str(h.home).encode(), path.read_bytes(), str(path.relative_to(out)))
        return found[0], found[1]

    def test_a_source_below_a_copy_of_the_home_path_is_shown_and_read(self):
        h = Home(self)
        source = Path(f"{h.root}/backup{h.home}/skills")
        write_skill(source / "alpha")
        local, public = self.views(h, source)
        self.assertEqual((local["path"], local["seen_at"]), (f"{source}/alpha", [f"{source}/alpha"]))
        self.assertRegex(public["path"], f"^{LABEL}/alpha$")

    def test_a_copy_of_the_home_path_below_a_source_is_read_and_not_named_in_an_export(self):
        h = Home(self)
        source = h.root / "backup"
        inner = Path(f"{source}{h.home}/skills/alpha")
        write_skill(inner)
        local, public = self.views(h, source)
        self.assertEqual(local["path"], str(inner))
        self.assertRegex(public["path"], f"^{LABEL}~/skills/alpha$")

    def test_a_copy_of_the_home_path_inside_the_home_folder_is_read_and_not_named_in_an_export(self):
        h = Home(self)
        source = Path(f"{h.home}/Backups{h.home}/src")
        write_skill(source / "alpha")
        local, public = self.views(h, source)  # checks that no file of the export holds the home path
        self.assertEqual(local["path"], f"~/Backups{h.home}/src/alpha")
        self.assertEqual((public["path"], public["seen_at"]), ("~/Backups~/src/alpha", ["~/Backups~/src/alpha"]))

    def test_a_repository_whose_name_is_not_text_publishes_no_ignored_file(self):
        for above in ("home", "outside"):
            with self.subTest(above=above):
                h = Home(self)
                top = h.home if above == "home" else h.root / "ext"
                repo = top / "repo"
                fork = write_skill(repo / "skills" / "alpha", body="Body, changed.\n")
                (fork / "secret.env").write_text("IGNORED-4c1d\n", encoding="utf-8")
                (repo / ".gitignore").write_text("secret.env\n", encoding="utf-8")
                h.git(repo, "init", "-q")
                h.git(repo, "add", "-A")
                h.git(repo, "commit", "-q", "-m", "skills")
                odd = Path(os.fsdecode(os.fsencode(top) + b"/r\xff"))
                try:
                    os.rename(repo, odd)
                except OSError:
                    self.skipTest("this file system takes only UTF-8 names")
                h.skill("plain", "alpha")
                h.link("linked", odd / "skills")
                h.config({"sources": ["~/plain", "~/linked"]})
                out = self.export(h)
                data = self.catalog(out)
                (inst,) = [i for i in data["instances"] if i["path"] != "~/plain/alpha"]
                self.assertEqual(inst["hash_basis"], "git")
                self.assertIn("changed", self.text_of(out, inst))
                self.assertEqual([f["path"] for f in self.bundle(out)["files"][inst["id"]]["items"]], ["SKILL.md"])
                for path in (p for p in out.rglob("*") if p.is_file()):
                    for word in (b"IGNORED-4c1d", b"secret.env"):
                        self.assertNotIn(word, path.read_bytes(), str(path.relative_to(out)))

    def test_a_folder_beside_the_home_folder_is_not_the_home_folder(self):
        for end in (" old", "+old", "@old", ",old", "~"):
            with self.subTest(end=end):
                h = Home(self)
                source = Path(f"{h.home}{end}") / "skills"
                write_skill(source / "alpha")
                local, public = self.views(h, source)
                self.assertEqual(local["path"], f"{source}/alpha")
                self.assertRegex(public["path"], f"^{LABEL}/alpha$")
                self.assertRegex(" ".join(public["seen_at"]), f"^{LABEL}/alpha$")

    def test_a_copy_behind_a_link_in_a_folder_beside_the_home_folder_is_labelled(self):
        h = Home(self)
        beside = Path(f"{h.home} old")
        write_skill(beside / "customer-7c1e" / "deals-5e1a" / "gamma", "gamma")
        h.link("src/way", beside)
        h.config({"sources": ["~/src"]})
        out = self.export(h)
        (inst,) = self.catalog(out)["instances"]
        self.assertRegex(inst["path"], f"^{LABEL}/gamma$")
        self.assertEqual(inst["seen_at"], ["~/src/way/.../gamma"])
        for path in (p for p in out.rglob("*") if p.is_file()):
            for word in (b"customer-7c1e", b"deals-5e1a"):
                self.assertNotIn(word, path.read_bytes(), str(path.relative_to(out)))

    def test_a_copy_in_a_folder_whose_name_is_not_text_is_read(self):
        h = Home(self)
        source = h.home / "src"
        source.mkdir()
        write_skill(source / "plain")
        try:
            os.rename(source / "plain", os.fsencode(source) + b"/p\xff")
        except OSError:
            self.skipTest("this file system takes only UTF-8 names")
        local, _ = self.views(h, source)
        self.assertEqual(local["path"], "~/src/p\ufffd")

    def named(self, h: Home, source: Path, word: str, front: str = "description: d", forks: list | None = None) -> dict:
        """An export of the skill alpha below source, with this front matter. No file written may hold word."""
        (source / "alpha").mkdir(parents=True)
        (source / "alpha" / "SKILL.md").write_text(f"---\nname: alpha\n{front}\n---\n\nBody.\n", encoding="utf-8")
        config = {"sources": [str(source)]}
        if forks:
            h.skill("src", "alpha")
            config = {"sources": ["~/src", str(source)], "known_forks": forks}
        h.config(config)
        out = self.export(h)
        for path in (p for p in out.rglob("*") if p.is_file()):
            self.assertNotIn(word.encode(), path.read_bytes(), str(path.relative_to(out)))
        return self.catalog(out)

    def test_a_text_of_the_catalog_that_names_a_labelled_folder_holds_its_label(self):
        # The home path inside the folder's path, or at its start, must not keep the folder from its label.
        places = {"mirror": lambda h: Path(f"{h.root}/bk-3d7a{h.home}/skills"),
                  "mirror of the real home": lambda h: Path(f"{h.root}/bk-3d7a{os.path.realpath(h.home)}/skills"),
                  "beside": lambda h: Path(f"{h.home} old/bk-3d7a/skills")}
        for place, where in places.items():
            for key in ("description", "workdir"):
                with self.subTest(place=place, key=key):
                    h = Home(self, linked_home="real" in place)
                    source = where(h)
                    front = f"{key}: Lives in {source}/alpha now."
                    (inst,) = self.named(h, source, "bk-3d7a", front)["instances"]
                    self.assertRegex(inst["frontmatter"][key], f"^Lives in {LABEL}/alpha now[.]$")
                    if key == "description":
                        self.assertEqual(inst["description"], inst["frontmatter"][key])
            with self.subTest(place=place, key="known_forks"):
                h = Home(self, linked_home="real" in place)
                source = where(h)
                forks = [{"path": f"{source}/alpha", "reason": f"the old copy in {source} stays"}]
                (skill,) = self.named(h, source, "bk-3d7a", forks=forks)["skills"]
                (fork,) = [f for v in skill["variants"] for f in v["registered_forks"]]
                self.assertRegex(fork["reason"], f"^the old copy in {LABEL} stays$")

    def test_a_label_that_ends_inside_a_copy_of_the_home_path_leaves_no_name_of_it(self):
        # A backup of the folder that holds the home folder: the labelled path ends before the home folder's own name.
        for linked in (False, True):
            for below, shown in (("", f"{LABEL}~/skills"), ("shared", f"{LABEL}~/notes")):
                with self.subTest(linked_home=linked, source=below or "the backup itself"):
                    h = Home(self, linked_home=linked)
                    backup = Path(f"{h.root}/bk-3d7a{os.path.realpath(h.root)}")
                    inside = f"{backup}/{h.real_home.name}" + ("/notes" if below else "/skills")
                    folder = backup / below / "alpha" if below else Path(inside) / "alpha"
                    write_skill(folder, body=f"See {inside} now.\n")
                    text = (folder / "SKILL.md").read_text(encoding="utf-8")
                    (folder / "SKILL.md").write_text(text.replace("description: d", f"description: In {inside} now."),
                                                     encoding="utf-8")
                    h.config({"sources": [str(backup / below)]})
                    out = self.export(h)
                    for path in (p for p in out.rglob("*") if p.is_file()):
                        for word in (h.token, "bk-3d7a"):
                            self.assertNotIn(word.encode(), path.read_bytes(), str(path.relative_to(out)))
                    (inst,) = self.catalog(out)["instances"]
                    self.assertRegex(inst["path"], f"^{LABEL}/alpha$" if below else f"^{LABEL}~/skills/alpha$")
                    self.assertRegex(inst["description"], f"^In {shown} now[.]$")
                    self.assertRegex(self.text_of(out, inst), f"See {shown} now[.]")

    def test_a_path_that_enters_a_copy_of_the_home_path_by_a_link_does_not_name_the_home_folder(self):
        # Behind the link the home path is not whole in the text, so nothing there is replaced by ~.
        ways = {"a link to the backup": lambda b: b, "a link to the folder above it": lambda b: b.parent}
        for way, leads_to in ways.items():
            for end, shown in (("", "~"), (" old", "~ old")):
                with self.subTest(way=way, end=end):
                    h = Home(self)
                    backup = Path(f"{h.root}/bk-3d7a{os.path.realpath(h.root)}")
                    write_skill(backup / (h.home.name + end) / "skills" / "alpha")
                    (h.home / "src").mkdir()
                    h.link("src/way", leads_to(backup))
                    h.config({"sources": ["~/src", str(backup)]})
                    out = self.export(h)
                    for path in (p for p in out.rglob("*") if p.is_file()):
                        self.assertNotIn(h.token.encode(), path.read_bytes(), str(path.relative_to(out)))
                    (inst,) = self.catalog(out)["instances"]
                    self.assertRegex(inst["path"], f"^{LABEL}{shown}/skills/alpha$")
                    self.assertIn("~/src/way/.../skills/alpha", inst["seen_at"])

    def test_a_link_to_the_folder_above_a_home_folder_whose_name_is_not_text_does_not_name_it(self):
        h = Home(self)
        home = Path(os.fsdecode(os.fsencode(h.home) + b"-\xff-x"))
        try:
            os.rename(h.home, home)
        except OSError:
            self.skipTest("this file system takes only UTF-8 names")
        h.home = h.real_home = home
        h.skill("src", "alpha")
        h.link("src/way", h.root)
        h.config({"sources": ["~/src", str(h.root)]})
        out = self.export(h)
        for path in (p for p in out.rglob("*") if p.is_file()):
            self.assertNotIn(h.token.encode(), path.read_bytes(), str(path.relative_to(out)))

    def test_a_source_that_is_a_link_into_a_copy_of_the_home_path_does_not_name_the_home_folder(self):
        h = Home(self)
        backup = Path(f"{h.root}/bk-3d7a{os.path.realpath(h.root)}")
        write_skill(backup / h.home.name / "alpha")
        os.symlink(backup, h.root / "way")
        for sources in ([backup], [backup, backup / h.home.name]):  # in the second the copy of the home folder has a label
            with self.subTest(sources=len(sources)):
                h.config({"sources": [*map(str, sources), str(h.root / "way")]})
                out = self.export(h)
                for path in (p for p in out.rglob("*") if p.is_file()):
                    self.assertNotIn(h.token.encode(), path.read_bytes(), str(path.relative_to(out)))
                (inst,) = self.catalog(out)["instances"]
                self.assertIn(True, [bool(re.fullmatch(f"{LABEL}/.../alpha", seen)) for seen in inst["seen_at"]])

    def test_a_backup_that_mirrors_a_labelled_folder_holds_its_label_not_its_path(self):
        root = lambda h: os.path.realpath(h.root)
        # Where the backup is, the folder listed as a source there, and the path a copy in it is shown at.
        cases = {"on a listed disk": (lambda h: h.root / "disk", lambda h: h.root / "disk", f"{LABEL}{LABEL}/beta"),
                 "below the home folder": (lambda h: h.home / "Backups", lambda h: "~/Backups", f"~/Backups{LABEL}/beta"),
                 "a source that ends inside the copy": (
                     lambda h: h.root / "disk", lambda h: f"{h.root}/disk{root(h)}/srv", f"{LABEL}{LABEL}/beta")}
        for case, (disk, source, shown) in cases.items():
            for link in (False, True):
                with self.subTest(case=case, link=link):
                    h = Home(self)
                    client = Path(root(h)) / "srv" / "client-4q7e" / "skills"
                    write_skill(client / "alpha")
                    copied = Path(f"{disk(h)}{client}")
                    write_skill(copied / "beta", "beta", f"See {copied}/beta and {client}.\n")
                    sources = [str(client), str(source(h))]
                    if link:  # reached by a link to the folder above the copied client folder, too
                        h.link("src/way", copied.parent.parent)
                        sources.append("~/src")
                    h.config({"sources": sources})
                    out = self.export(h)
                    for path in (p for p in out.rglob("*") if p.is_file()):
                        self.assertNotIn(b"client-4q7e", path.read_bytes(), str(path.relative_to(out)))
                    inst = next(i for i in self.catalog(out)["instances"] if i["name"] == "beta")
                    self.assertRegex(inst["path"], f"^{shown}$")
                    self.assertRegex(self.text_of(out, inst), f"See {shown} and {LABEL}[.]")
                    if link:
                        self.assertIn("~/src/way/.../beta", inst["seen_at"])

    def assert_unnamed(self, out: Path, word: str) -> None:
        for path in (p for p in out.rglob("*") if p.is_file()):
            self.assertNotIn(word.encode(), path.read_bytes(), str(path.relative_to(out)))

    def test_a_file_in_a_skill_whose_path_mirrors_a_labelled_folder_is_listed_under_its_label(self):
        for inner in ("bk", "docs/bk"):
            with self.subTest(inner=inner):
                h = Home(self)
                client = Path(os.path.realpath(h.root)) / "srv" / "client-4q7e" / "skills"
                write_skill(client / "beta", "beta")
                for source, line in (("src", "one\n"), ("src2", "two\n")):
                    skill = h.skill(source, "alpha", files={f"{inner}{client}/f.md": line})
                    os.symlink(f"{inner}{client}", skill / f"to-{source}")  # shown in the diff
                h.config({"sources": [str(client), "~/src", "~/src2"]})
                out = self.export(h)
                self.assert_unnamed(out, "client-4q7e")
                inst = next(i for i in self.catalog(out)["instances"] if i["path"] == "~/src/alpha")
                listed = [item["path"] for item in self.bundle(out)["files"][inst["id"]]["items"]]
                self.assertRegex(" ".join(listed), f"{inner}{LABEL}/f[.]md")

    def test_a_file_in_a_skill_that_mirrors_a_labelled_folder_whose_name_is_not_text(self):
        h = Home(self)
        client = os.fsencode(os.path.realpath(h.root)) + b"/client-4q7e-\xff/skills"
        mirror = os.fsencode(h.skill("src", "alpha")) + b"/bk" + client
        try:
            os.makedirs(client)
            os.makedirs(mirror)
        except OSError:
            self.skipTest("this file system takes only UTF-8 names")
        write_skill(Path(os.fsdecode(client)) / "beta", "beta")
        Path(os.fsdecode(mirror), "f.md").write_text("one\n", encoding="utf-8")
        h.config({"sources": ["~/src", os.fsdecode(client)]})
        self.assert_unnamed(self.export(h), "client-4q7e")

    def test_a_backup_of_a_folder_named_like_a_labelled_one_holds_the_label(self):
        for end in (" old", "+x", ",2", "~"):
            for place in ("below the home folder", "on a listed disk"):
                with self.subTest(end=end, place=place):
                    h = Home(self)
                    client = Path(os.path.realpath(h.root)) / "client-4q7e"
                    write_skill(client / "skills" / "alpha")
                    disk = h.home / "Backups" if "home" in place else h.root / "disk"
                    write_skill(Path(f"{disk}{client}{end}/skills/beta"), "beta")
                    h.config({"sources": [str(client / "skills"), str(disk)]})
                    out = self.export(h)
                    self.assert_unnamed(out, "client-4q7e")
                    inst = next(i for i in self.catalog(out)["instances"] if i["name"] == "beta")
                    self.assertRegex(inst["path"], f"^(?:~/Backups|{LABEL}){LABEL}{re.escape(end)}/skills/beta$")

    def test_a_backup_named_in_a_text_by_a_tilde_holds_the_label(self):
        h = Home(self)
        client = Path(os.path.realpath(h.root)) / "client-4q7e" / "skills"
        write_skill(client / "alpha")
        write_skill(Path(f"{h.home}/Backups{client}/beta"), "beta", f"See ~/Backups{client}/beta.\n")
        h.config({"sources": [str(client), "~/Backups"]})
        out = self.export(h)
        self.assert_unnamed(out, "client-4q7e")
        inst = next(i for i in self.catalog(out)["instances"] if i["name"] == "beta")
        self.assertRegex(self.text_of(out, inst), f"See ~/Backups{LABEL}/beta[.]")

    def test_no_warning_about_a_path_that_is_not_published(self):
        for folder in ("Backups", "My Backups/2026"):
            with self.subTest(folder=folder):
                h = Home(self)
                client = Path(os.path.realpath(h.root)) / "client-4q7e" / "skills"
                write_skill(client / "alpha")
                write_skill(Path(f"{h.home}/{folder}{client}/beta"), "beta")
                h.config({"sources": [str(client), f"~/{folder}"]})
                done = h.run("site", "--out", str(h.root / "site"))
                self.assertEqual(done.returncode, 0, done.stderr)
                self.assert_unnamed(h.root / "site", "client-4q7e")
                self.assertNotIn("published as written", done.stderr)

    def test_a_home_path_that_is_not_text_is_replaced_where_the_configuration_spells_it(self):
        h = Home(self)
        home = Path(os.fsdecode(os.fsencode(h.home) + b"-\xff-x"))
        try:
            os.rename(h.home, home)
        except OSError:
            self.skipTest("this file system takes only UTF-8 names")
        h.home = h.real_home = home
        h.skill("src", "alpha")
        h.skill("src2", "alpha", body="Other.\n")
        # json.dumps spells the byte as an escape, which the configuration is read back from.
        h.config({"sources": ["~/src", "~/src2"],
                  "known_forks": [{"path": "~/src2/alpha", "reason": f"old one in {home}/src2"}]})
        (skill,) = self.catalog(self.export(h))["skills"]
        (fork,) = [f for v in skill["variants"] for f in v["registered_forks"]]
        self.assertEqual(fork["reason"], "old one in ~/src2")

    def test_a_skill_named_by_a_path_has_the_same_name_in_every_file(self):
        h = Home(self)
        source = Path(f"{h.root}/bk-3d7a{h.home}/skills")
        for folder, body in ((h.home / "src" / "a", "Body.\n"), (source / "a", "Other.\n")):
            write_skill(folder, f"{source}/x {h.home}/y", body)
        h.config({"sources": ["~/src", str(source)]})
        out = self.export(h)
        (skill,) = self.catalog(out)["skills"]
        self.assertRegex(skill["name"], f"^{LABEL}/x ~/y$")
        (name,) = self.bundle(out)["diffs"]
        (meta,) = self.bundle(out)["diffs"][name].values()
        shown = json.loads((out / meta["file"]).read_text(encoding="utf-8"))["skill"]
        self.assertEqual((name, shown), (skill["name"], skill["name"]))

    def test_a_labelled_folder_is_replaced_in_a_longer_path_and_in_an_address(self):
        scrub = bundle_module.ExportScrubber(Path("/users/someone"), ["/srv/acme", "/srv/acme/skills"])
        for before in ("https://example.com", "http://localhost:80", "https://example.com/a", "/mnt/disk", "..", "~",
                       "../a-b", "-I/mnt/disk", "~/Backups", "/My Disk/old files", "//mnt//disk"):
            with self.subTest(before=before):
                self.assertEqual(scrub.text(f"See {before}/srv/acme/x, {before}/srv/acme/skills."),
                                 f"See {before}<external-1>/x, {before}<external-2>.")
        self.assertEqual(scrub.unlabelled, set())

    def test_a_labelled_folder_is_replaced_whatever_stands_before_it(self):
        scrub = bundle_module.ExportScrubber(Path("/users/someone"), ["/srv/acme"])
        for before in ("", "(", '"', "`", "-I", "-isystem", "PATH=/bin:", "dir=", "2>", "file://", "file://localhost",
                       "**", "_", "<code>", "backup-host:", "a,", "${DIR:-", "${DIR-", "${DIR:+", "s@", "s_", "s@/old/x@",
                       "s+/old/x+", "\\033[1;32m", "\\e", "a\\0", "\\n", "/a/b\\n", "/", "open%20", "/a%20", "&quot;", "1.", "~~",
                       "word-", "word", "ssh://box", "sftp://box:22", "vscode://file", "$ROOT", "example.com", "x" * 600,
                       "/My Files"):
            with self.subTest(before=before):
                self.assertEqual(scrub.text(f"See {before}/srv/acme/x now."), f"See {before}<external-1>/x now.")

    def test_free_text_never_holds_the_home_path(self):
        scrub = bundle_module.ExportScrubber(Path("/users/someone"), ["/mnt/b/users/someone/skills", "/users/someone old"])
        for text, want in (("https://example.com/users/someone/x", "https://example.com~/x"),
                           ("-isystem/users/someone/x", "-isystem~/x"), ("/mnt/b/users/someone/skills/a", "<external-1>/a"),
                           ("/mnt/c/users/someone/skills", "/mnt/c~/skills"), ("/users/someone old/x", "<external-2>/x"),
                           ("https://example.com/users/someone old/x", "https://example.com<external-2>/x")):
            self.assertEqual(scrub.text(text), want)


class TopLevelFolders(unittest.TestCase):
    def test_only_a_commonly_named_top_level_folder_is_left_unlabelled(self):
        home = HomeScrubber(Path("/home/someone"))  # public-text: allow (a made-up path for the test)
        catalog = {"sources": [{"path": "/opt/skills"}, {"path": "/clientname/skills"}]}
        anchors = bundle_module._external_paths(catalog, home)
        self.assertNotIn("/opt", anchors)
        self.assertIn("/clientname", anchors)
        scrub = bundle_module.ExportScrubber(Path("/home/someone"), anchors)  # public-text: allow (a made-up path for the test)
        self.assertNotIn("clientname", scrub.text("See /clientname/billing/invoice.txt and /clientname/notes.md."))
        self.assertEqual(scrub.text("under /opt/homebrew"), "under /opt/homebrew")


class WithheldErrors(Published):
    """A parse error can quote the file it comes from, so the error of a SKILL.md linked from outside is withheld."""

    def test_a_parse_error_that_quotes_a_file_outside_the_folder_is_not_published(self):
        h = Home(self)
        h.skill("src", "alpha")
        private = h.home / "private"
        private.mkdir()
        # YAML's error for a tag it cannot build names the tag, which here is text of the private file.
        (private / "note.md").write_text("---\nname: pulled\ndescription: d\nkind: !PRIVATE-TAG-7f3a value\n---\n\n"
                                         "Body.\n", encoding="utf-8")
        (h.home / "src" / "pulled").mkdir()
        os.symlink("../../private/note.md", h.home / "src" / "pulled" / "SKILL.md")
        h.config({"sources": ["~/src"]})
        done, plain = h.catalog()
        self.assertEqual(done.returncode, 0, done.stderr)
        self.assertIn("PRIVATE-TAG-7f3a", json.dumps(plain), "the fixture no longer makes the parser quote the file")

        out = self.export(h)
        for path in out.rglob("*"):
            if path.is_file():
                self.assertNotIn(b"PRIVATE-TAG-7f3a", path.read_bytes(), str(path.relative_to(out)))
        catalog = self.catalog(out)
        inst = next(i for i in catalog["instances"] if i["path"] == "~/src/pulled")
        self.assertIn("outside the skill's folder", inst["parse_error"])
        (finding,) = [f for f in catalog["findings"] if f["kind"] == "PARSE"]
        self.assertEqual(finding["instances"], [inst["id"]])
        self.assertIn("outside the skill's folder", finding["message"])


class SameExport(Published):
    """Compares whole exports of homes that differ only in what an export must not tell."""

    def written(self, h: Home) -> dict[str, bytes]:
        """Every file of a fresh export but the manifest (which hashes them), without the time."""
        files = {str(p.relative_to(h.root / "site")): p.read_bytes() for p in self.export(h).rglob("*") if p.is_file()}
        del files["manifest.json"]
        files["catalog.json"] = re.sub(rb'"generated_at": "[^"]*"', b"", files["catalog.json"])
        return files

    def assertSameExport(self, before: dict[str, bytes], after: dict[str, bytes]) -> None:
        self.assertEqual(sorted(before), sorted(after))
        for rel, data in before.items():
            with self.subTest(file=rel):
                self.assertEqual(data.decode(), after[rel].decode())


class BehindLinks(SameExport):
    """An export says nothing that was read from a file behind a link out of its skill's folder: no size, estimate or
    hash of it, and no hash or length of the link's target."""

    def test_no_number_comes_from_a_skill_md_outside_the_folder(self):
        h = Home(self)
        h.skill(".claude/skills", "alpha")
        note = h.home / "private" / "note.md"
        note.parent.mkdir()
        (h.home / ".claude" / "skills" / "pulled").mkdir()
        os.symlink("../../../private/note.md", h.home / ".claude" / "skills" / "pulled" / "SKILL.md")
        note.write_text("---\nname: pulled\ndescription: d\n---\n\nBody.\n", encoding="utf-8")
        before = self.written(h)
        inst = next(i for i in self.catalog(h.root / "site")["instances"] if i["name"] == "pulled")
        self.assertEqual([inst[k] for k in ("bytes", "skill_md_bytes", "body_tokens_estimate")], [0, 0, 0])
        self.assertEqual(inst["listing_tokens_estimate"], 2, "the name alone, 6 bytes")
        note.write_text(f"---\nname: pulled\ndescription: {'long ' * 90}\n---\n\n{'Body. ' * 2000}\n", encoding="utf-8")
        _, local = h.catalog()
        self.assertGreater(next(i for i in local["instances"] if i["name"] == "pulled")["skill_md_bytes"], 12000)
        self.assertSameExport(before, self.written(h))

    def test_no_number_comes_from_a_linked_skill_md_that_the_ignore_list_leaves_out(self):
        h = Home(self)
        (h.home / "src" / "pulled").mkdir(parents=True)
        os.symlink("../../note.md", h.home / "src" / "pulled" / "SKILL.md")
        h.config({"sources": ["~/src"], "ignore": ["SKILL.md"]})
        (h.home / "note.md").write_text("---\nname: pulled\ndescription: d\n---\n\nBody.\n", encoding="utf-8")
        before = self.written(h)
        (h.home / "note.md").write_text(f"---\nname: pulled\ndescription: {'d' * 90}\n---\n\nMore.\n", encoding="utf-8")
        self.assertSameExport(before, self.written(h))

    def test_no_finding_says_that_a_linked_skill_md_is_too_large_to_read(self):
        for ignore in ([], ["SKILL.md"]):
            with self.subTest(ignore=ignore):
                h = Home(self)
                (h.home / "src" / "pulled").mkdir(parents=True)
                os.symlink("../../note.md", h.home / "src" / "pulled" / "SKILL.md")
                with open(h.home / "note.md", "wb") as fh:
                    fh.truncate(51 * 1024 * 1024)
                h.config({"sources": ["~/src"], "ignore": ignore})
                _, local = h.catalog()
                self.assertIn("UNREADABLE", [f["kind"] for f in local["findings"]])
                public = self.catalog(self.export(h))
                self.assertEqual([f for f in public["findings"] if f["kind"] == "UNREADABLE"], [])
                self.assertEqual(public["summary"]["findings"]["UNREADABLE"], 0)

    def test_where_a_link_out_leads_is_in_no_hash(self):
        h = Home(self)
        alpha = h.skill("src", "alpha")
        h.config({"sources": ["~/src"]})
        exports = []
        for client in ("acme", "another-client"):
            (h.home / client).mkdir()
            (h.home / client / "note.md").write_text("note\n", encoding="utf-8")
            (alpha / "note.md").unlink(missing_ok=True)
            os.symlink(h.home / client / "note.md", alpha / "note.md")
            exports.append(self.written(h))
        self.assertSameExport(*exports)

    def test_the_content_and_size_of_a_file_behind_a_link_change_nothing(self):
        h = Home(self)
        alpha = h.skill("src", "alpha", files={"own.md": "own\n"})
        data = h.home / "private" / "data.txt"
        data.parent.mkdir()
        os.symlink(data, alpha / "data.txt")
        h.config({"sources": ["~/src"]})
        data.write_text("one\n", encoding="utf-8")
        before = self.written(h)
        (inst,) = self.catalog(h.root / "site")["instances"]
        own = sum((alpha / name).stat().st_size for name in ("SKILL.md", "own.md"))
        self.assertEqual((inst["files"], inst["bytes"]), (2, own))
        data.write_text("another text\n", encoding="utf-8")
        self.assertSameExport(before, self.written(h))
        with open(data, "wb") as fh:
            fh.truncate(51 * 1024 * 1024)  # the catalog reports a file over 50 MB
        self.assertSameExport(before, self.written(h))

    def test_the_hidden_part_of_a_links_target_is_in_no_hash_and_no_size(self):
        exports = []
        for name in ("ann", "a-much-longer-name"):
            h = Home(self)
            h.home = h.root / name
            private = h.home / "private"
            (private / "folder").mkdir(parents=True)
            (private / "note.md").write_text("note\n", encoding="utf-8")
            alpha = h.skill("src", "alpha", files={"docs/a.md": "a\n"})
            (h.root / f"of-{name}").mkdir()
            for link, target in (("note.md", private / "note.md"), ("folder", private / "folder"),
                                 ("gone.md", private / "gone.md"), ("own.md", alpha / "docs" / "a.md"),
                                 ("own-gone.md", alpha / "gone.md"), ("elsewhere.md", h.root / f"of-{name}" / "x.md")):
                os.symlink(target, alpha / link)
            h.skill("forks", "alpha", files={"docs/a.md": "a\n"})
            (h.home / "forks" / "alpha" / "note.md").write_bytes(b"\xff\0binary")  # compared by size
            h.config({"sources": ["~/src", "~/forks"]})
            exports.append(self.written(h))
        self.assertSameExport(*exports)

    def test_copies_that_differ_only_behind_a_link_stay_two_variants(self):
        h = Home(self)
        for n in range(2):
            private = h.home / f"place{n}" / "note.md"
            copy = h.skill(f"place{n}/skills", "alpha")
            private.write_text(f"note {n}\n", encoding="utf-8")
            os.symlink("../../note.md", copy / "note.md")
        h.config({"sources": ["~/place0/skills", "~/place1/skills"]})
        out = self.export(h)
        (skill,) = self.catalog(out)["skills"]
        self.assertEqual([len(v["instances"]) for v in skill["variants"]], [1, 1])
        self.assertEqual(len({v["variant"] for v in skill["variants"]}), 2)
        self.assertEqual(skill["variants"][0]["variant"], skill["reference_variant"])
        (finding,) = [f for f in self.catalog(out)["findings"] if f["kind"] == "FORK"]
        self.assertEqual(finding["reference_variant"], skill["reference_variant"])
        self.assertEqual(list(self.bundle(out)["diffs"]["alpha"]), [skill["variants"][1]["variant"]])

    def test_the_order_of_a_forks_copies_does_not_come_from_the_files_behind_links(self):
        h = Home(self)
        h.skill("src", "alpha", body="The reference.\n")
        for n in range(6):
            copy = h.skill(f"place{n}", "alpha")
            os.symlink(f"../../note{n}.md", copy / "note.md")
        h.config({"sources": ["~/src", *(f"~/place{n}" for n in range(6))]})
        exports = []
        for word in ("one", "two"):
            for n in range(6):
                (h.home / f"note{n}.md").write_text(f"{word} {n}\n", encoding="utf-8")
            exports.append(self.written(h))
        self.assertSameExport(*exports)

    def test_a_linked_copy_of_a_plain_one_stays_the_same_variant_under_the_plain_ones_hash(self):
        h = Home(self)
        h.skill("src", "alpha", files={"note.md": "note\n"})
        linked = h.skill("other", "alpha")
        (h.home / "note.md").write_text("note\n", encoding="utf-8")
        os.symlink("../../note.md", linked / "note.md")
        h.config({"sources": ["~/other", "~/src"]})
        _, local = h.catalog()
        (skill,) = self.catalog(self.export(h))["skills"]
        self.assertEqual([v["variant"] for v in skill["variants"]], [local["skills"][0]["reference_variant"]])
        self.assertEqual(len(skill["variants"][0]["instances"]), 2)

    def test_a_file_git_lists_below_a_folder_that_became_a_link_is_not_hashed(self):
        h = Home(self)
        alpha = h.skill("repo/team", "alpha", files={"docs/notes.md": "notes\n"})
        (h.home / "repo" / ".gitignore").write_text("docs\n", encoding="utf-8")  # so git does not list the link
        h.git(h.home / "repo", "init", "-q")
        h.git(h.home / "repo", "add", "-A", "-f")
        h.git(h.home / "repo", "commit", "-q", "-m", "skills")
        private = h.home / "private"
        (alpha / "docs").rename(private)
        os.symlink(private, alpha / "docs")
        h.config({"sources": ["~/repo/team"]})
        before = self.written(h)
        (private / "notes.md").write_text("private words, and more of them\n", encoding="utf-8")
        self.assertSameExport(before, self.written(h))


class OwnFiles(SameExport):
    """The hashes and sizes of an export are made from the files as it publishes them, so none lets a reader check a
    guess at the account's name or at a labelled folder's."""

    def test_names_that_are_replaced_in_a_skills_files_are_in_no_hash_and_no_size(self):
        exports = []
        for name, client in (("ann", "client"), ("a-much-longer-name", "other-client")):  # both after the home folder
            h = Home(self)
            h.home = h.root / name
            places = (f"{h.home}/notes.md", f"{h.root}/{client}/skills/notes.md")
            write_skill(h.root / client / "skills" / "gamma", "gamma")  # so that its folder is labelled
            for n, place in enumerate(places):
                text = f"---\nname: alpha{n}\ndescription: Reads {place} first.\n---\n\nRead {place}.\n"
                alpha = h.skill("src", f"alpha{n}", files={"docs/a.md": f"See {place}\n"})
                (alpha / "SKILL.md").write_text(text, encoding="utf-8")
                (alpha / "tool.bin").write_bytes(b"\xff\0" + place.encode() + b"\0")
                fork = h.skill("forks", f"alpha{n}")
                (fork / "SKILL.md").write_text(text + "More.\n", encoding="utf-8")
                (fork / "tool.bin").write_bytes(b"\xff\0other " + place.encode() + b"\0")  # compared by size
                (fork / "long.md").write_text(f"{place}\n" * 2500, encoding="utf-8")  # too long for a diff
                for kind, broken in (("yaml", f"---\nx: [{place}, }}\n---\n".encode()),
                                     ("bytes", f"---\nx: {place}\n---\n".encode() + b"\xff\n")):
                    bad = h.skill("src", f"bad-{kind}{n}")  # the parser says where in the line or file it stopped
                    (bad / "SKILL.md").write_bytes(broken)
            mirror = h.home / "src" / "alpha0" / "backup" / str(h.home).lstrip("/")
            mirror.mkdir(parents=True)
            (mirror / "x.md").write_text("x\n", encoding="utf-8")
            os.symlink(os.path.relpath(mirror / "gone.md", h.home / "src" / "alpha0"), h.home / "src" / "alpha0" / "gone.md")
            h.config({"sources": ["~/src", "~/forks", str(h.root / client / "skills")]})
            exports.append(self.written(h))
        self.assertIn(b'"PARSE"', exports[0]["catalog.json"])
        self.assertSameExport(*exports)

    def test_whether_a_file_is_too_large_for_a_diff_is_told_by_its_published_size(self):
        h = Home(self)
        for n, folder in enumerate(("src", "forks")):  # 1,500 lines, over 256 KB only with the home path written out
            h.skill(folder, "alpha", files={"a.md": f"{h.home}/{'x' * 150}\n" * 1500 + f"{n}\n"})
        h.config({"sources": ["~/src", "~/forks"]})
        self.assertGreater((h.home / "src" / "alpha" / "a.md").stat().st_size, bundle_module.DIFF_READ_CAP)
        self.assertIn("+1", self.diff_lines(self.export(h), "alpha", "a.md"))

    def test_the_sizes_are_those_of_the_published_text(self):
        h = Home(self)
        alpha = h.skill("src", "alpha", body=f"Read {h.home}/notes.md.\n")
        h.config({"sources": ["~/src"]})
        out = self.export(h)
        (inst,) = self.catalog(out)["instances"]
        size = len((alpha / "SKILL.md").read_text(encoding="utf-8").replace(str(h.home), "~").encode())
        entry = self.bundle(out)["texts"][inst["id"]]
        self.assertEqual([inst["bytes"], inst["skill_md_bytes"], entry["bytes"]], [size] * 3)
        self.assertEqual([f["bytes"] for f in self.bundle(out)["files"][inst["id"]]["items"]], [size])
        self.assertEqual(len(self.text_of(out, inst).encode()), size)
        self.assertEqual(inst["body_tokens_estimate"], -(-len("\nRead ~/notes.md.\n") // 4))

    def test_copies_that_differ_only_in_what_is_replaced_stay_two_variants(self):
        h = Home(self)
        h.skill("src", "alpha", body=f"Read {h.home}/notes.md.\n")
        h.skill("forks", "alpha", body="Read ~/notes.md.\n")
        h.config({"sources": ["~/src", "~/forks"]})
        _, local = h.catalog()
        (skill,) = self.catalog(self.export(h))["skills"]
        self.assertEqual(len({v["variant"] for v in skill["variants"]}), 2)
        plain = next(i for i in local["instances"] if i["path"] == "~/forks/alpha")
        self.assertIn(plain["variant"], [v["variant"] for v in skill["variants"]], "nothing is replaced in this copy")
        self.assertNotIn(local["skills"][0]["reference_variant"], [v["variant"] for v in skill["variants"]])


class OtherSpellings(SameExport):
    """The home path and the labelled ones as a text may also write them: with dashes, as Claude Code names a project's
    folder, as JSON with escaped slashes, and as a part of a web address."""

    @staticmethod
    def spellings(path: str) -> list[str]:
        coded = path.replace("/", "%2F").replace(" ", "%20")
        return [f"~/.claude/projects/{re.sub('[^a-zA-Z0-9]', '-', path)}-repo/x.jsonl", path.replace("/", "\\/") + "\\/x",
                f"https://example.com/?at={coded}%2Fx", f"?at={coded.replace('%2F', '%2f')}%2fx", f"file://{path.replace(' ', '%20')}/x"]

    def test_no_spelling_of_a_replaced_path_is_published(self):
        exports = []
        for name, client in (("ann_b.c", "client"), ("a much.longer_name", "other client")):
            h = Home(self)
            h.home = h.root / name
            source = h.root / client / "skills"
            write_skill(source / "gamma", "gamma")
            found = [s for path in (str(h.home), str(source)) for s in self.spellings(path)]
            listing = "".join(f"- {s}\n" for s in found)
            alpha = h.skill("src", "alpha", body=listing, files={"docs/a.md": listing, "b.bin": "\0" + listing})
            (alpha / "SKILL.md").write_text(f"---\nname: alpha\ndescription: {json.dumps(' '.join(found))}\n---\n{listing}",
                                            encoding="utf-8")
            dashed = re.sub("[^a-zA-Z0-9]", "-", str(h.home))
            (alpha / f"{dashed}-repo.md").write_text("x\n", encoding="utf-8")
            h.skill("forks", "alpha")
            h.skill(f".claude/projects/{dashed}-repo/skills", "beta")  # a copy in such a folder
            h.config({"sources": ["~/src", "~/forks", str(source), f"~/.claude/projects/{dashed}-repo/skills"]})
            exports.append(self.written(h))
            for rel, data in exports[-1].items():
                for hidden in (name, re.sub("[^a-zA-Z0-9]", "-", name), name.replace(" ", "%20"), dashed):
                    self.assertNotIn(hidden, data.decode(), rel)
        self.assertSameExport(*exports)

    def test_a_dashed_backup_of_the_folder_above_the_home_folder_leaves_no_name(self):
        scrub = bundle_module.ExportScrubber(Path("/home/ann"), ["/mnt/disk/home", "/srv/client/repo"])  # public-text: allow (a made-up path for the test)
        self.assertEqual(scrub.text("projects/-mnt-disk-home-ann-x"), "projects/<external-1>~-x")
        self.assertEqual(scrub.text("projects/-mnt-old-home-ann"), "projects/-mnt-old~")
        self.assertEqual(scrub.text("\\/mnt\\/disk\\/home\\/ann\\/x"), "<external-1>~\\/x")

    def test_a_word_that_only_looks_like_a_dashed_path_is_kept(self):
        scrub = bundle_module.ExportScrubber(Path("/home/ann"), ["/data", "/data/skills"])  # public-text: allow (a made-up path for the test)
        for text in ("projects/-home-annex", "-home-ann_2", "curl --data @x", "meta-data", "my-data-set.md", "home-ann", "%2Fhome%2Fannex"):  # public-text: allow (a made-up path for the test)
            with self.subTest(text=text):
                self.assertEqual(scrub.text(text), text)
        self.assertEqual(scrub.text("projects/-data-x and -data-skills-y"), "projects/<external-1>-x and <external-2>-y")

    def test_escapes_are_found_at_any_depth_and_in_either_case(self):
        scrub = bundle_module.ExportScrubber(Path("/home/a né"), ["/srv/cli ent"])  # public-text: allow (a made-up path for the test)
        for path, label in (("/home/a né", "~"), ("/srv/cli ent", "<external-1>")):  # public-text: allow (a made-up path for the test)
            text = path
            for depth in range(3):
                text = json.dumps(text).replace("/", "\\/")
                with self.subTest(text=text):
                    self.assertEqual(scrub.text(text).strip('\\"'), label)
        for text in ("%2Fhome%2fa%20n%c3%A9", "/home/a%20n%C3%a9", "-home-a-n-", "/home/a n\\u00e9"):  # public-text: allow (a made-up path for the test)
            with self.subTest(text=text):
                self.assertEqual(scrub.text(text), "~")
        self.assertEqual(bundle_module._dashed("/home/a_b.c/\U0001f600"), "-home-a-b-c---")  # public-text: allow (a made-up path for the test)

    def test_the_local_view_keeps_such_spellings(self):
        scrub = bundle_module.ExportScrubber(Path("/home/ann"), [], withhold_links=False)  # public-text: allow (a made-up path for the test)
        self.assertEqual(scrub.text("projects/-home-ann-x in /home/ann"), "projects/-home-ann-x in ~")  # public-text: allow (a made-up path for the test)


class LinkedParents(Published):
    """A file that git still lists below a folder since replaced by a link is reached through that link."""

    def test_a_fork_whose_folder_became_a_link_shows_nothing_of_the_files_behind_it(self):
        h = Home(self)
        h.skill("repo/team", "alpha", files={"docs/notes.md": "reference notes\n"})
        fork = h.skill("repo/forks", "alpha", body="Changed.\n", files={"docs/notes.md": "fork notes\n"})
        h.git(h.home / "repo", "init", "-q")
        h.git(h.home / "repo", "add", "-A")
        h.git(h.home / "repo", "commit", "-q", "-m", "skills")
        private = h.home / "private"
        private.mkdir()
        (private / "notes.md").write_text("PRIVATE-BEHIND-THE-LINK\n", encoding="utf-8")
        (fork / "docs" / "notes.md").unlink()
        (fork / "docs").rmdir()
        os.symlink(private, fork / "docs")  # git's index still lists docs/notes.md
        h.config({"sources": ["~/repo/team", "~/repo/forks"]})

        out = self.export(h)
        for path in out.rglob("*"):
            if path.is_file():
                self.assertNotIn(b"PRIVATE-BEHIND-THE-LINK", path.read_bytes(), str(path.relative_to(out)))
        lines = self.diff_lines(out, "alpha", "docs/notes.md")
        self.assertEqual(lines, [], "no line of either side: one side cannot be read")
        fork_inst = next(i for i in self.catalog(out)["instances"] if i["path"] == "~/repo/forks/alpha")
        files = self.bundle(out)["files"][fork_inst["id"]]
        listed = [item["path"] for item in files["items"]]
        self.assertIn("SKILL.md", listed)
        self.assertNotIn("docs/notes.md", listed)
        self.assertEqual(files["total"], len(listed), "the count covers only the files that are listed")

    def test_two_copies_with_equal_files_behind_their_links_are_not_reported_as_the_same(self):
        h = Home(self)
        # Bytes that are not text: such a file is compared by size and bytes, never line by line.
        copies = [h.skill("repo/team", "alpha", files={"docs/data.bin": b"\xff\x00 reference"}),
                  h.skill("repo/forks", "alpha", body="Changed.\n", files={"docs/data.bin": b"\xff\x00 fork"})]
        h.git(h.home / "repo", "init", "-q")
        h.git(h.home / "repo", "add", "-A")
        h.git(h.home / "repo", "commit", "-q", "-m", "skills")
        for n, copy in enumerate(copies):
            private = h.home / f"private{n}"
            private.mkdir()
            (private / "data.bin").write_bytes(b"\xff\x00 the same private bytes")
            (copy / "docs" / "data.bin").unlink()
            (copy / "docs").rmdir()
            os.symlink(private, copy / "docs")
        h.config({"sources": ["~/repo/team", "~/repo/forks"]})

        out = self.export(h)
        (meta,) = self.bundle(out)["diffs"]["alpha"].values()
        diff = json.loads((out / meta["file"]).read_text(encoding="utf-8"))
        (entry,) = [f for f in diff["files"] if f["path"] == "docs/data.bin"]
        self.assertNotEqual(entry["status"], "same", "saying so would compare two files outside the folders")
        self.assertEqual(entry["lines"], [])


if __name__ == "__main__":
    unittest.main()
