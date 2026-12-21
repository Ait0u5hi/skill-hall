"""A hub's machines: each one's list of skills (sent with every background push), renaming a machine (its key, its
list and the events it sent), and what the page reads of both."""

from __future__ import annotations

import json
import tempfile
import unittest
from pathlib import Path

from skill_hall.hub import (Hub, HubError, Keys, clean_inventory, inventory, push_or_check)
from skill_hall.scorecard import machine_skills
from skill_hall.usage import SCHEMA, append_event, read_events, usage_dir
from test_hub import USE
from test_ui_network import _Served, request, session_of
import skill_hall.hub as hubmod


class Temp(unittest.TestCase):
    def setUp(self) -> None:
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)


class InventoryTest(Temp):
    def test_only_the_allowed_fields_are_kept(self) -> None:
        rows = clean_inventory([
            {"name": "pdf", "variant": "ab" * 32, "agent_tools": ["claude-code", "bad tool!"],
             "description": "Reads\\nPDFs  well\x07", "path": "/secret/place", "body": "x"},
            {"name": "pdf"}, {"name": "bad name!"}, "nope", {"variant": "00"}])
        self.assertEqual(rows, [{"name": "pdf", "variant": "ab" * 32, "agent_tools": ["claude-code"],
                                 "description": "Reads\\nPDFs well"}])
        self.assertEqual(clean_inventory({"not": "a list"}), [])
        self.assertEqual([r["variant"] for r in clean_inventory([{"name": "a", "variant": "sha256:" + "c" * 64},
                                                                 {"name": "b", "variant": "md5:00"}])],
                         ["sha256:" + "c" * 64, None], "the catalog's own form is kept, any other dropped")
        long = clean_inventory([{"name": "x", "description": "a" * 1000}])[0]["description"]
        self.assertEqual(len(long), hubmod.DESCRIPTION_MAX)

    def test_from_a_catalog(self) -> None:
        catalog = {"instances": [{"id": "i1", "variant": "aa", "description": "one"},
                                 {"id": "i2", "variant": "bb", "description": "fork"}],
                   "skills": [{"name": "pdf", "instances": ["i1", "i2"], "reference_variant": "aa",
                               "agent_tools": ["claude-code"]}]}
        self.assertEqual(inventory(catalog), [{"name": "pdf", "variant": "aa", "agent_tools": ["claude-code"],
                                               "description": "one"}])

    def test_a_push_with_skills_sends_them_first_as_the_check_in(self) -> None:
        sent = []

        def hub(u, k, body):
            sent.append(json.loads(body))
            return 200, {"machine": "desk", "taken": 0, "dropped": 0}
        push_or_check(self.root / "s", "http://h/", "shk_" + "1" * 64, hub, skills=[{"name": "pdf"}])
        self.assertEqual(sent, [{"events": [], "skills": [{"name": "pdf"}]}], "no second check-in")


class RenameTest(Temp):
    def test_the_key_keeps_working_under_the_new_name_and_names_are_checked(self) -> None:
        keys = Keys(self.root / "hub-keys.json")
        key = keys.add("laptopdesk")
        other = keys.add("desk2")
        keys.rename("laptopdesk", "desk")
        self.assertEqual(keys.machine_of(f"Bearer {key}"), "desk")
        self.assertEqual(keys.machine_of(f"Bearer {other}"), "desk2")
        for name, to in (("nope", "x"), ("desk", "desk2"), ("desk", "Bad Name")):
            with self.assertRaises(HubError):
                keys.rename(name, to)
        self.assertEqual(sorted(m["name"] for m in keys.listing()), ["desk", "desk2"])

    def test_a_hub_rename_moves_the_list_and_the_events(self) -> None:
        keys = Keys(self.root / "hub-keys.json")
        keys.add("laptopdesk")
        keys.add("other")
        state = self.root / "state"
        hub = Hub(keys, state)
        hub.take("laptopdesk", [USE])
        hub.take("other", [USE])
        hub.take_skills("laptopdesk", [{"name": "pdf"}])
        self.assertEqual(hub.rename("laptopdesk", "desk"), 1)
        self.assertEqual(sorted(e["machine"] for e in read_events(usage_dir(state), SCHEMA)), ["desk", "other"])
        self.assertEqual(list(hub.inventories()), ["desk"])
        self.assertEqual(hub.inventories()["desk"]["skills"], [{"name": "pdf", "variant": None, "agent_tools": [],
                                                                 "description": None}])


class ReviewFixesTest(Temp):
    def test_an_unchanged_list_asks_for_no_rescan_and_a_gone_machine_writes_nothing(self) -> None:
        keys = Keys(self.root / "k.json")
        keys.add("desk")
        hub = Hub(keys, self.root / "state")
        self.assertTrue(hub.take_skills("desk", [{"name": "pdf"}]))
        self.assertFalse(hub.take_skills("desk", [{"name": "pdf"}]), "the same list again: no rescan")
        self.assertTrue(hub.take_skills("desk", [{"name": "pdf"}, {"name": "x"}]))
        keys.revoke("desk")
        hub.forget("desk")
        self.assertEqual(hub.inventories(), {})
        with self.assertRaises(HubError):
            hub.take_skills("desk", [{"name": "pdf"}])
        with self.assertRaises(HubError):
            hub.take("desk", [USE])
        self.assertEqual(hub.inventories(), {})

    def test_a_list_too_big_for_the_hub_loses_descriptions_then_skills_and_usage_still_goes(self) -> None:
        big = [{"name": f"s{i}", "variant": None, "agent_tools": [], "description": "説" * 300} for i in range(2000)]
        body = hubmod._skills_body(big)
        self.assertLessEqual(len(body), hubmod.SKILLS_BODY_MAX)
        sent = json.loads(body)["skills"]
        self.assertTrue(sent and all(s["description"] is None for s in sent))
        state = self.root / "s"
        append_event(usage_dir(state), USE, hubmod.datetime(2026, 12, 14))
        calls = []

        def hub(u, k, b):
            calls.append(json.loads(b))
            if "skills" in calls[-1]:
                return 413, {"error": "too big"}
            return 200, {"machine": "desk", "taken": len(calls[-1]["events"]), "dropped": 0}
        self.assertEqual(push_or_check(state, "http://h/", "shk_" + "1" * 64, hub, skills=[{"name": "pdf"}]), (1, 0))

    def test_rename_rewrites_events_before_the_key_and_drops_a_leftover_list(self) -> None:
        keys = Keys(self.root / "k.json")
        keys.add("old")
        hub = Hub(keys, self.root / "state")
        hub.take("old", [USE])
        (hub.inventory_dir()).mkdir(parents=True, exist_ok=True)
        (hub.inventory_dir() / "new.json").write_text('{"machine": "new", "skills": [{"name": "stale"}]}')
        hub.rename("old", "new")
        self.assertNotIn("stale", json.dumps(hub.inventories()))


class MachineSkillsTest(Temp):
    def test_ran_and_listed_skills_merge_and_catalogued_ones_stay_out(self) -> None:
        state = self.root / "state"
        keys = Keys(self.root / "k.json")
        keys.add("desk")
        keys.add("laptop")
        hub = Hub(keys, state)
        hub.take_skills("desk", [{"name": "pdf", "description": "Reads PDFs"}, {"name": "alpha"},
                                 {"name": "review"}])
        hub.take_skills("laptop", [{"name": "pdf"}])
        ran = [{"name": "review", "runs": 2, "machines": ["desk"], "last_used": "2026-12-20T10:00:00Z"}]
        rows = machine_skills(ran, state, {"alpha"})
        self.assertEqual(rows, [
            {"name": "review", "runs": 2, "machines": ["desk"], "last_used": "2026-12-20T10:00:00Z", "on": ["desk"],
             "description": None},
            {"name": "pdf", "runs": 0, "machines": [], "last_used": None, "on": ["desk", "laptop"],
             "description": "Reads PDFs"}])


class ServedMachines(_Served):
    def hub_server(self):
        server = self.serve(protected=True)
        keys = Keys(self.root_dir() / "hub-keys.json")
        self.key = keys.add("laptop")
        server.hub = Hub(keys, self.root_dir() / "state")
        return server

    def root_dir(self) -> Path:
        if not hasattr(self, "_work"):
            tmp = tempfile.TemporaryDirectory()
            self.addCleanup(tmp.cleanup)
            self._work = Path(tmp.name)
        return self._work

    def test_skills_ride_on_an_events_post_and_show_in_the_listing(self) -> None:
        server = self.hub_server()
        body = json.dumps({"events": [], "skills": [{"name": "pdf"}, {"name": "review"}]}).encode()
        h = {"Content-Type": "application/json", "Authorization": f"Bearer {self.key}"}
        self.assertEqual(request(server.port, "POST", "/api/events", headers=h, body=body)[0], 200)
        later = json.dumps({"events": [], "a_later_field": 1}).encode()
        self.assertEqual(request(server.port, "POST", "/api/events", headers=h, body=later)[0], 200,
                         "a field from a newer machine is left alone")
        session = session_of(self.sign_in(server)[1])
        listed = json.loads(request(server.port, "GET", "/api/machines", cookie=session)[2])["machines"]
        self.assertEqual(listed[0]["skills"], 2)
        self.assertIsNotNone(listed[0]["skills_at"])



class MachineCatalogTest(Temp):
    def test_machine_skills_join_the_catalog_once_each_with_their_machines(self) -> None:
        from skill_hall.hub import read_inventories, with_machine_skills
        keys = Keys(self.root / "k.json")
        for name in ("desk", "laptop"):
            keys.add(name)
        state = self.root / "state"
        hub = Hub(keys, state)
        hub.take_skills("desk", [{"name": "alpha"}, {"name": "remote", "agent_tools": ["codex"], "description": "Far"}])
        hub.take_skills("laptop", [{"name": "remote", "agent_tools": ["claude-code"]}])
        catalog = {"skills": [{"name": "alpha", "instances": ["i1"], "variants": [{}], "agent_tools": ["claude-code"]}],
                   "summary": {"skills": 1}}
        with_machine_skills(catalog, read_inventories(state))
        by = {s["name"]: s for s in catalog["skills"]}
        self.assertEqual((by["alpha"]["machines"], by["alpha"]["machine_only"]), (["desk"], False))
        self.assertEqual(by["remote"], {"name": "remote", "instances": [], "reference_variant": None, "variants": [],
                                        "agent_tools": ["claude-code", "codex"], "machines": ["desk", "laptop"],
                                        "machine_only": True, "description": "Far"})
        self.assertEqual((catalog["summary"]["skills"], catalog["summary"]["machine_only"]), (2, 1))
        self.assertEqual([r["name"] for r in inventory(catalog)], ["alpha"], "a hub never sends on what others sent")

    def test_a_test_or_proposal_is_offered_only_for_skills_with_a_copy_here(self) -> None:
        from skill_hall.cli.ui import _with_files
        self.assertEqual(_with_files({"skills": [{"name": "a"}, {"name": "b", "machine_only": True}]}), {"a"})

    def test_the_written_page_files_carry_the_machine_skills(self) -> None:
        import os
        from catalog_fixtures import Home
        from skill_hall import bundle as bundle_module
        from skill_hall.catalog import build_catalog
        from skill_hall.config import load_config
        from skill_hall.hub import with_machine_skills
        h = Home(self)
        alpha = h.root / "srv" / "alpha"
        alpha.mkdir(parents=True)
        (alpha / "SKILL.md").write_text("---\nname: alpha\ndescription: d\n---\n\nBody.\n", encoding="utf-8")
        (h.root / "elsewhere").mkdir()
        os.symlink(h.root / "elsewhere", alpha / "out")  # a link out of the folder: the export withholds it
        h.config({"sources": [str(alpha.parent)]})
        cfg = load_config(h.home / ".config" / "skill-hall" / "config.yaml", h.home, explicit=True)
        catalog = build_catalog(cfg, h.home)
        seen = {"desk": {"skills": [{"name": "alpha"}, {"name": "remote", "description": "Far"}]},
                "aaa": {"skills": [{"name": "remote", "description": "Spoof"}]},
                "zed": {"skills": [{"name": "remote", "description": "Far"}]}}
        with_machine_skills(catalog, seen)
        with_machine_skills(catalog, seen)  # twice, as a cache or a second build might
        out = h.root / "out"
        bundle_module.write_bundle(catalog, cfg, h.home, out, publish=False)
        written = json.loads((out / "catalog.json").read_text(encoding="utf-8"))
        by = {s["name"]: s for s in written["skills"]}
        self.assertEqual((by["alpha"]["machines"], by["alpha"]["machine_only"]), (["desk"], False))
        self.assertEqual((by["remote"]["machine_only"], by["remote"]["machines"]), (True, ["aaa", "desk", "zed"]))
        self.assertEqual(by["remote"]["description"], "Far", "the description most machines give")
        self.assertEqual((written["summary"]["skills"], written["summary"]["machine_only"]), (2, 1))
        self.assertEqual([r["name"] for r in inventory(catalog)], ["alpha"])


if __name__ == "__main__":
    unittest.main()
