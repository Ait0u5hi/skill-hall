"""A joined machine keeps a copy of its hub's skills (sync.py): who may read them, what the hub sends, the managed
folder kept in step, the links into the agent tools (never over what is there), same-as-hub and the swap, and
`serve --from-hub` counting loads as this machine's."""

from __future__ import annotations

import json
import os
import unittest
from pathlib import Path
from types import SimpleNamespace

from catalog_fixtures import Home
from skill_hall import sync
from skill_hall.catalog import build_catalog
from skill_hall.config import load_config
from skill_hall.hub import Hub, Keys, Pairings, joined_record, note_machine, push_or_check
from skill_hall.serve import skill_files
from test_ui_network import _Served, request


def md(name: str, body: str = "Do it.") -> str:
    return f"---\nname: {name}\ndescription: Helps with {name} work.\n---\n\n{body}\n"


class Scopes(unittest.TestCase):
    def test_a_key_may_have_both_scopes_and_an_admin_changes_them(self) -> None:
        h = Home(self)
        keys = Keys(h.root / "k.json")
        key = keys.add("desk", ("events", "skills"))
        self.assertEqual(keys.machine_of(f"Bearer {key}", "skills"), "desk")
        self.assertEqual(keys.set_scopes("desk", ["events"]), ["events"])
        self.assertIsNone(keys.machine_of(f"Bearer {key}", "skills"), "a usage-only key reads nothing")
        self.assertEqual(keys.machine_of(f"Bearer {key}"), "desk", "the key itself keeps working")

    def test_a_join_line_gives_both_unless_the_admin_said_usage_only(self) -> None:
        pairings = Pairings(lambda: 0.0)
        both, _, _ = pairings.make("desk")
        only, _, _ = pairings.make("laptop", ("events",))
        self.assertEqual(pairings.take_with_scopes(both), ("desk", ("events", "skills")))
        self.assertEqual(pairings.take_with_scopes(only), ("laptop", ("events",)))
        self.assertIsNone(pairings.take_with_scopes(only), "once")


class TheHubsName(unittest.TestCase):
    def test_the_machine_keeps_the_name_the_hub_gives_it(self) -> None:
        h = Home(self)
        config = h.root / "config.yaml"
        (h.root / "hub.json").write_text(json.dumps({"schema": "hub/0", "url": "http://h/", "machine": "laptopdesk"}))
        heard: dict = {}
        push_or_check(h.root / "s", "http://h/", "shk_" + "1" * 64,
                      lambda u, k, b: (200, {"machine": "desk", "taken": 0, "dropped": 0}), heard_as=heard)
        self.assertEqual(heard, {"machine": "desk"})
        self.assertTrue(note_machine(config, "desk"))
        self.assertEqual(joined_record(config)["machine"], "desk")
        self.assertFalse(note_machine(config, "desk"), "unchanged: nothing written")


class Machine(unittest.TestCase):
    """A hub home with a library, and a machine home that pulls from it through a stand-in for the HTTP calls."""

    def setUp(self) -> None:
        self.hub = Home(self)
        self.hub.skill("lib", "pdf", body="Read PDFs.", files={"references/a.md": "a"})
        self.hub.skill("lib", "review")
        self.hub.config({"sources": ["~/lib"]})
        self.m = Home(self)
        self.m.config({})
        self.state = self.m.root / "state"
        self.folder = self.m.home / ".local" / "share" / "skill-hall" / "hub-skills"
        self.calls: list[str] = []

    def hub_catalog(self):
        cfg = load_config(self.hub.home / ".config" / "skill-hall" / "config.yaml", self.hub.home, explicit=True)
        return build_catalog(cfg, self.hub.home)

    def poster(self, status: int = 200):
        def post(url, path, key, body):
            self.calls.append(path)
            if status != 200:
                return status, {"error": "this machine's key may not read the hub's skills"}
            snap = sync.library(self.hub_catalog(), self.hub.home, None)  # None: unchecked, for these tests only
            if path == sync.LIBRARY_PATH:
                return 200, {"skills": sync.listing(snap)}
            return 200, sync.one(snap, json.loads(body)["name"])
        return post

    def pull(self, status: int = 200):
        return sync.pull(self.state, self.folder, "http://hub/", "shk_" + "1" * 64, self.poster(status))

    def cfg(self):
        return load_config(self.m.home / ".config" / "skill-hall" / "config.yaml", self.m.home, explicit=True)

    def test_the_library_is_kept_in_step_and_fetched_only_when_changed(self) -> None:
        got = self.pull()
        self.assertEqual((sorted(got.fetched), got.kept), (["pdf", "review"], 0))
        self.assertEqual((self.folder / "pdf" / "references" / "a.md").read_text(), "a")
        record = sync.read_record(self.state)
        self.assertEqual(record["hub"], "http://hub/")
        self.assertEqual(record["skills"]["pdf"]["hash"], sync.content_hash(skill_files(self.hub.home / "lib" / "pdf")[0]),
                         "the hub's hash is recorded as the copy's provenance, and the machine's own count agrees")
        self.calls.clear()
        again = self.pull()
        self.assertEqual((again.fetched, again.kept), ([], 2))
        self.assertEqual(self.calls, [sync.LIBRARY_PATH], "nothing unchanged is fetched again")
        (self.hub.home / "lib" / "pdf" / "SKILL.md").write_text(md("pdf", "Read PDFs well."))
        self.assertEqual(self.pull().fetched, ["pdf"])
        self.assertIn("well", (self.folder / "pdf" / "SKILL.md").read_text())
        import shutil
        shutil.rmtree(self.hub.home / "lib" / "review")
        self.assertEqual(self.pull().removed, ["review"])
        self.assertFalse((self.folder / "review").exists())

    def test_a_key_that_may_not_read_skills_reads_nothing_and_writes_nothing(self) -> None:
        got = self.pull(status=403)
        self.assertIn("may not read", got.off)
        self.assertFalse(self.folder.exists())

    def test_links_reach_the_tools_but_never_over_what_is_there(self) -> None:
        mine = self.m.skill(".claude/skills", "pdf", body="Read PDFs.", files={"references/a.md": "a"})  # the same
        self.m.skill(".agents/skills", "review", body="Ours, edited.")  # differs
        self.pull()
        linked = sync.reach(self.cfg(), self.m.home, self.state, self.folder)
        self.assertEqual((linked.same, linked.differs), (["pdf"], ["review"]))
        self.assertFalse(mine.is_symlink(), "the machine's own copy stays")
        self.assertFalse((self.m.home / ".agents" / "skills" / "review").is_symlink())
        made = self.m.home / ".agents" / "skills" / "pdf"
        self.assertTrue(made.is_symlink(), "a tool that did not load pdf gets the hub's copy")
        self.assertEqual(os.path.realpath(made), os.path.realpath(self.folder / "pdf"))
        self.assertIn(str(made), sync.read_record(self.state)["links"])
        # The hub drops pdf: its copy and the links this job made to it go; the machine's own copy stays.
        import shutil
        shutil.rmtree(self.hub.home / "lib" / "pdf")
        self.pull()
        again = sync.reach(self.cfg(), self.m.home, self.state, self.folder)
        self.assertIn(str(made), again.unlinked)
        self.assertFalse(made.is_symlink())
        self.assertTrue((mine / "SKILL.md").is_file())

    def test_only_the_hubs_skills_are_linked_a_sources_own_are_left_to_skill_hall_link(self) -> None:
        self.m.skill("team", "ours")
        self.m.config({"sources": [{"path": "~/team", "reach": "all"}]})
        self.pull()
        linked = sync.reach(self.cfg(), self.m.home, self.state, self.folder)
        self.assertFalse(any(path.endswith("/ours") for path in linked.made), linked.made)
        self.assertFalse((self.m.home / ".claude" / "skills" / "ours").exists())

    def test_use_hub_copy_swaps_only_a_copy_that_is_the_same_and_keeps_a_backup(self) -> None:
        same = self.m.skill(".claude/skills", "pdf", body="Read PDFs.", files={"references/a.md": "a"})
        self.m.skill(".agents/skills", "pdf", body="Other.")
        self.pull()
        backup = self.m.root / "backup"
        done = dict(sync.use_hub_copy(self.cfg(), self.m.home, self.state, self.folder, "pdf", backup))
        self.assertTrue(same.is_symlink())
        self.assertEqual(os.path.realpath(same), os.path.realpath(self.folder / "pdf"))
        self.assertIn("backup", done[str(same)])
        self.assertTrue(any((p / "SKILL.md").is_file() for p in backup.glob("*/pdf")), "the old copy is kept")
        self.assertIn("differs", done[str(self.m.home / ".agents" / "skills" / "pdf")])
        with self.assertRaises(sync.SyncError):
            sync.use_hub_copy(self.cfg(), self.m.home, self.state, self.folder, "nope", backup)

    def test_another_hub_or_a_stray_folder_leaves_nothing_behind_and_links_nothing(self) -> None:
        self.pull()
        stray = self.folder / "planted"
        stray.mkdir()
        (stray / "SKILL.md").write_text(md("planted"))
        outside = self.m.root / "outside"
        outside.mkdir()
        (self.folder / "evil").symlink_to(outside)
        def other_hub(url, path, key, body):  # another hub, with only review
            snap = sync.library(self.hub_catalog(), self.hub.home, None)
            del snap.skills["pdf"]
            return 200, ({"skills": sync.listing(snap)} if path == sync.LIBRARY_PATH else sync.one(snap, "review"))
        got = sync.pull(self.state, self.folder, "http://other/", "k", other_hub)
        self.assertEqual(got.removed, ["pdf"], "what the last hub sent and this one does not goes")
        self.assertEqual(sorted(p.name for p in self.folder.iterdir()), ["review"])
        self.assertTrue(outside.is_dir(), "a planted link is removed, never what it leads to")
        linked = sync.reach(self.cfg(), self.m.home, self.state, self.folder)
        self.assertFalse(any("planted" in p or "pdf" in p for p in linked.made))

    def test_a_hub_that_lists_nothing_takes_nothing_away(self) -> None:
        self.pull()
        got = sync.pull(self.state, self.folder, "http://hub/", "k", lambda u, p, k, b: (200, {"skills": []}))
        self.assertIn("lists no skill", got.off)
        self.assertTrue((self.folder / "pdf" / "SKILL.md").is_file())

    def test_the_hub_shares_only_skills_lint_and_gitleaks_passed_and_checks_new_ones_itself(self) -> None:
        import skill_hall.library as library
        import skill_hall.skillscan as skillscan
        state = self.hub.root / "hub-state"
        catalog = self.hub_catalog()
        self.assertEqual(sync.library(catalog, self.hub.home, state).skills, {}, "nothing checked: nothing shared")
        tool = self.hub.root / "gitleaks"
        tool.write_text("#!/bin/sh\necho '[]'\n")
        tool.chmod(0o755)
        validator = self.hub.root / "agentskills"
        validator.write_text("#!/bin/sh\n[ \"$1\" = --version ] && echo 0.1.1; exit 0\n")
        validator.chmod(0o755)
        real_tool, real_ref = skillscan.find_tool, library.find_skills_ref
        skillscan.find_tool = lambda name, given: str(tool) if name == "gitleaks" else None
        library.find_skills_ref = lambda given: str(validator)
        try:
            self.assertEqual(sync.check_new(catalog, self.hub.home, state), [])
        finally:
            skillscan.find_tool, library.find_skills_ref = real_tool, real_ref
        self.assertEqual(sorted(sync.library(catalog, self.hub.home, state).skills), ["pdf", "review"])
        skillscan.find_tool = lambda name, given: None
        try:
            (self.hub.home / "lib" / "pdf" / "SKILL.md").write_text(md("pdf", "Changed."))
            catalog = self.hub_catalog()
            problems = sync.check_new(catalog, self.hub.home, state)
        finally:
            skillscan.find_tool = real_tool
        self.assertTrue(any("Gitleaks is not installed" in p for p in problems))
        self.assertEqual(sorted(sync.library(catalog, self.hub.home, state).skills), ["review"],
                         "a changed skill waits for its new check")

    def test_a_bad_archive_or_a_hash_that_does_not_match_is_not_kept(self) -> None:
        def post(url, path, key, body):
            if path == sync.LIBRARY_PATH:
                return 200, {"skills": [{"name": "pdf", "hash": "sha256:" + "0" * 64}]}
            real = sync.one(sync.library(self.hub_catalog(), self.hub.home, None), "pdf")
            return 200, {**real, "hash": "sha256:" + "0" * 64}
        got = sync.pull(self.state, self.folder, "http://hub/", "k", post)
        self.assertEqual([n for n, _ in got.refused], ["pdf"])
        self.assertFalse((self.folder / "pdf").exists())


class OverHttp(_Served):
    def test_only_a_key_with_the_skills_scope_reads_the_library_and_never_a_browser(self) -> None:
        from skill_hall.cli.ui import _ui_jobs
        h = Home(self)
        h.skill("lib", "pdf")
        h.config({"sources": ["~/lib"]})
        cfg = load_config(h.home / ".config" / "skill-hall" / "config.yaml", h.home, explicit=True)
        server = self.serve(protected=True)
        keys = Keys(h.root / "hub-keys.json")
        usage = keys.add("desk")
        both = keys.add("laptop", ("events", "skills"))
        server.hub = Hub(keys, h.root / "state")
        server.jobs = _ui_jobs(SimpleNamespace(path=cfg.path), h.home, h.root / "run", server, "127.0.0.1",
                               build_catalog(cfg, h.home))
        real_check, real_library = sync.check_new, sync.library  # the tools' own checks are tested above
        sync.check_new = lambda catalog, home, state: []
        sync.library = lambda catalog, home, state, floor=None: real_library(catalog, home, None)
        self.addCleanup(setattr, sync, "check_new", real_check)
        self.addCleanup(setattr, sync, "library", real_library)

        def ask(key, path="/api/library", body=b"{}", origin=False):
            headers = {"Content-Type": "application/json", "Authorization": f"Bearer {key}"}
            if origin:
                headers["Origin"] = "http://elsewhere.example"
            return request(server.port, "POST", path, headers=headers, body=body)
        self.assertEqual(ask(usage)[0], 403, "a usage-only key")
        self.assertEqual(ask("shk_" + "0" * 64)[0], 401)
        self.assertEqual(ask(both, origin=True)[0], 403, "a browser page")
        status, _, data = ask(both)
        self.assertEqual(status, 200)
        self.assertEqual([r["name"] for r in json.loads(data)["skills"]], ["pdf"])
        status, _, data = ask(both, "/api/library/skill", b'{"name": "pdf"}')
        self.assertEqual((status, json.loads(data)["name"]), (200, "pdf"))
        self.assertEqual(ask(both, "/api/library/skill", b'{"name": "../etc"}')[0], 404)

    def test_an_admin_sets_whether_a_machine_reads_skills(self) -> None:
        from skill_hall import server as srv
        self.assertIn("/api/machines/scopes", srv.ADMIN_PATHS)


class ServeFromHub(unittest.TestCase):
    def test_a_load_from_the_hubs_copy_is_this_machines_own_use(self) -> None:
        from skill_hall.serve import Served, SkillServer, Snapshot
        from skill_hall.usage import SCHEMA, read_events, usage_dir
        h = Home(self)
        server = SkillServer(Snapshot(), Keys(h.root / "k.json"), h.root / "state", port=0, own_loads=True)
        self.addCleanup(server.server_close)
        server.loaded(Served("pdf", {}, {"SKILL.md": b"x"}, "a" * 64), "claude-a", {})
        event = list(read_events(usage_dir(h.root / "state"), SCHEMA))[0]
        self.assertNotIn("machine", event, "so `hub push` sends it, and the hub counts it as this machine's")
        self.assertEqual(event["client"], "claude-a")


if __name__ == "__main__":
    unittest.main()
