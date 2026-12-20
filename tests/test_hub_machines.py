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


class MachineSkillsTest(Temp):
    def test_ran_and_listed_skills_merge_and_catalogued_ones_stay_out(self) -> None:
        state = self.root / "state"
        hub = Hub(Keys(self.root / "k.json"), state)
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
        bad = json.dumps({"events": [], "extra": 1}).encode()
        self.assertEqual(request(server.port, "POST", "/api/events", headers=h, body=bad)[0], 400)
        session = session_of(self.sign_in(server)[1])
        listed = json.loads(request(server.port, "GET", "/api/machines", cookie=session)[2])["machines"]
        self.assertEqual(listed[0]["skills"], 2)
        self.assertIsNotNone(listed[0]["skills_at"])


if __name__ == "__main__":
    unittest.main()
