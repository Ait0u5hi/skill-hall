"""Copilot's plugin skills and the folders `copilot skill add` adds, laid out as Copilot CLI 1.0.121 writes them."""

from __future__ import annotations

import json
import unittest

from catalog_fixtures import Home


class CopilotPlugins(unittest.TestCase):
    def setUp(self) -> None:
        self.h = Home(self)
        base = self.h.home / ".copilot"
        installed = base / "installed-plugins"
        self.plain = installed / "_direct" / "plain-1fc73732"  # no skills field: skills/
        self.h.skill(".copilot/installed-plugins/_direct/plain-1fc73732/skills", "plain-a")
        (self.plain / "plugin.json").write_text(json.dumps({"name": "plain", "version": "0.1.0"}))
        self.listed = installed / "kit-market" / "listed"  # a skills list replaces skills/
        self.h.skill(".copilot/installed-plugins/kit-market/listed/skills", "listed-hidden")
        self.h.skill(".copilot/installed-plugins/kit-market/listed/extra/group", "listed-b")
        (self.listed / ".github" / "plugin").mkdir(parents=True)
        (self.listed / ".github" / "plugin" / "plugin.json").write_text(
            json.dumps({"name": "listed", "skills": ["extra/", "../outside", "/abs"]}))
        self.off = installed / "_direct" / "off-0a1b2c3d"
        self.h.skill(".copilot/installed-plugins/_direct/off-0a1b2c3d/skills", "off-a")
        self.agentp = installed / "_direct" / "ap-9f8e7d6c"  # Agent Plugins: skills/ only, the field is ignored
        self.h.skill(".copilot/installed-plugins/_direct/ap-9f8e7d6c/skills", "ap-a")
        self.h.skill(".copilot/installed-plugins/_direct/ap-9f8e7d6c/more", "ap-hidden")
        (self.agentp / "plugin.json").write_text(json.dumps({
            "$schema": "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json", "name": "ap", "skills": "more/"}))
        self.h.skill("added", "added-a")
        self.h.skill(".copilot/skills", "plain-a", body="A personal copy that wins.\n")

        def record(name, path, market="", enabled=True):
            return {"name": name, "marketplace": market, "version": "0.1.0", "cache_path": str(path),
                    "enabled": enabled, "source": {"source": "local", "path": "/elsewhere"}}
        (base / "config.json").write_text("// User settings belong in settings.json.\n// This file is managed "
                                          "automatically.\n" + json.dumps({"installedPlugins": [
                                              record("plain", self.plain), record("listed", self.listed, "kit-market"),
                                              record("off", self.off, enabled=False), record("ap", self.agentp)]}))
        (base / "settings.json").write_text(json.dumps({"enabledPlugins": {},
                                                        "skillDirectories": [str(self.h.home / "added")]}))

    def test_enabled_plugins_and_added_folders_are_read_as_copilot_does(self) -> None:
        tool = self.copilot_tool()[0]
        folders = [(f["path"], f["role"], f["plugin"]) for f in tool["folders"]]
        self.assertEqual(folders, [
            ("~/.copilot/skills", "user", None), ("~/.agents/skills", "shared", None),
            ("~/.copilot/installed-plugins/_direct/plain-1fc73732/skills", "plugin", "plain"),
            ("~/.copilot/installed-plugins/kit-market/listed/extra", "plugin", "@".join(("listed", "kit-market"))),
            ("~/.copilot/installed-plugins/_direct/ap-9f8e7d6c/skills", "plugin", "ap"),
            ("~/added", "user", None)])

    def copilot_tool(self):
        done, data = self.h.catalog()
        self.assertEqual(done.returncode, 0, done.stderr)
        self.data = data
        return [t for t in data["agent_tools"] if t["id"] == "copilot"]

    def test_a_personal_skill_wins_over_a_plugins_copy(self) -> None:
        self.copilot_tool()
        reached = {i["path"]: r["loaded"] for i in self.data["instances"] if i["name"] == "plain-a"
                   for r in i["reached_by"] if r["agent_tool"] == "copilot"}
        self.assertEqual(reached, {"~/.copilot/skills/plain-a": True,
                                   "~/.copilot/installed-plugins/_direct/plain-1fc73732/skills/plain-a": False})

    def test_only_enabled_plugins_and_declared_folders_are_read(self) -> None:
        self.copilot_tool()
        names = sorted({i["name"] for i in self.data["instances"]})
        for want in ("plain-a", "listed-b", "ap-a", "added-a"):
            self.assertIn(want, names)
        for hidden in ("listed-hidden", "off-a", "ap-hidden"):
            self.assertNotIn(hidden, names)

    def test_a_broken_config_is_said_not_fatal(self) -> None:
        (self.h.home / ".copilot" / "config.json").write_text("{not json")
        tool = self.copilot_tool()[0]
        self.assertIn("~/added", [f["path"] for f in tool["folders"]])
        self.assertTrue(any("config.json could not be parsed" in n for n in tool["notes"]), tool["notes"])


if __name__ == "__main__":
    unittest.main()
