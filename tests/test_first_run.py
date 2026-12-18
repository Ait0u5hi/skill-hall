"""What the page's first run reads: a source's `from:` note, whether usage was ever recorded, whether this machine joined
a hub, and the skills added from a link or a file (bundle.settings_view)."""

from __future__ import annotations

import json
import unittest

from catalog_fixtures import Home
from skill_hall.bundle import settings_view
from skill_hall.config import ConfigError, load_config


class FirstRun(unittest.TestCase):
    def setUp(self) -> None:
        self.h = Home(self)
        self.state = self.h.root / "state"

    def view(self, data: dict) -> dict:
        cfg = load_config(self.h.config(data), self.h.home)
        return settings_view(cfg, self.h.home, state=self.state)

    def test_a_fresh_home_has_nothing_to_tick(self):
        view = self.view({"sources": ["~/skills"]})
        self.assertEqual(view["start"], {"usage_recorded": False, "joined_hub": False})
        self.assertEqual(view["added"], [])
        self.assertEqual(view["sources"][0]["from"], None)

    def test_a_from_note_is_shown_as_written(self):
        view = self.view({"sources": [{"path": "~/library/team", "layout": "tiers",
                                       "from": {"machine": "workstation", "path": "~/src/team/skills",
                                                "how": "copied every hour"}}]})
        self.assertEqual(view["sources"][0]["from"],
                         {"machine": "workstation", "path": "~/src/team/skills", "how": "copied every hour"})

    def test_a_from_note_may_hold_one_key(self):
        view = self.view({"sources": [{"path": "~/library/team", "from": {"machine": "laptop"}}]})
        self.assertEqual(view["sources"][0]["from"], {"machine": "laptop"})

    def test_a_bad_from_note_is_refused_with_its_place(self):
        for bad, words in (({}, "a mapping"), ("laptop", "a mapping"), ({"host": "x"}, "unknown key"),
                           ({"machine": ""}, "one line"), ({"machine": "a\nb"}, "one line"),
                           ({"how": "x" * 201}, "one line"), ({"machine": 3}, "one line")):
            with self.subTest(bad=bad):
                with self.assertRaises(ConfigError) as caught:
                    self.view({"sources": [{"path": "~/library/team", "from": bad}]})
                self.assertIn("sources[0].from", str(caught.exception))
                self.assertIn(words, str(caught.exception))

    def test_usage_counts_as_recorded_once_a_monthly_file_has_a_line(self):
        usage = self.state / "usage"
        usage.mkdir(parents=True)
        (usage / "2026-12.jsonl").write_text("", encoding="utf-8")
        self.assertFalse(self.view({})["start"]["usage_recorded"], "an empty file is no run")
        (usage / "2026-12.jsonl").write_text('{"schema": "x"}\n', encoding="utf-8")
        self.assertTrue(self.view({})["start"]["usage_recorded"])

    def test_a_joined_hub_is_seen_beside_the_config_file(self):
        path = self.h.config({})
        (path.parent / "hub.json").write_text("{}", encoding="utf-8")
        self.assertTrue(self.view({})["start"]["joined_hub"])

    def test_added_skills_come_from_added_jsonl_and_skip_broken_lines(self):
        self.state.mkdir(parents=True)
        origin = {"kind": "github", "repo": "acme/skills", "commit": "a" * 40, "url": "https://github.com/acme/skills"}
        lines = [json.dumps({"at": "2026-12-18T13:40:00Z", "name": "pdf-tables", "folder": "~/skills/pdf-tables",
                             "origin": origin}),
                 "not json", json.dumps({"name": 3}),
                 json.dumps({"name": "notes", "folder": "~/skills/notes", "origin": "zip"})]
        (self.state / "added.jsonl").write_text("\n".join(lines) + "\n", encoding="utf-8")
        added = self.view({})["added"]
        self.assertEqual([a["name"] for a in added], ["pdf-tables", "notes"])
        self.assertEqual(added[0]["origin"], origin)
        self.assertIsNone(added[1]["origin"], "an origin that is not a mapping is dropped")
        self.assertIsNone(added[1]["at"])


if __name__ == "__main__":
    unittest.main()
