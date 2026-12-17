"""`skill-hall publish`: the fixture library written as a plugin marketplace that Claude Code and Copilot both read.

The layout follows the Claude Code marketplace reference (.claude-plugin/marketplace.json; name, owner and plugins
required; relative sources start with ./) and Copilot's CLI plugin reference (it reads .github/plugin/marketplace.json
and also .claude-plugin/; a legacy manifest at .claude-plugin/plugin.json; skills in skills/NAME/SKILL.md).
"""

from __future__ import annotations

import json
import os
import re
import shutil
import unittest
from pathlib import Path

from catalog_fixtures import Home

FIXTURE = Path(__file__).resolve().parent / "fixtures" / "library"
PLUGIN_NAME = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._-]*$")  # Claude Code's rule for plugin and marketplace names


class Publish(unittest.TestCase):
    def setUp(self):
        self.h = Home(self)
        self.lib = self.h.root / "lib"
        shutil.copytree(FIXTURE, self.lib)
        self.out = self.h.root / "market"

    def publish(self, *extra: str, code: int = 0):
        done = self.h.run("publish", str(self.lib), "--out", str(self.out), "--name", "acme-skills",
                          "--owner", "Acme platform team", *extra)
        self.assertEqual(done.returncode, code, done.stdout + done.stderr)
        return done

    def read(self, rel: str):
        return json.loads((self.out / rel).read_text(encoding="utf-8"))

    def test_one_plugin_per_tier_in_a_layout_both_tools_read(self):
        done = self.publish("--repo", "acme/skills-market")
        market = self.read(".claude-plugin/marketplace.json")
        self.assertEqual(market, self.read(".github/plugin/marketplace.json"), "Copilot's copy is the same file")
        self.assertEqual(market["name"], "acme-skills")
        self.assertEqual(market["owner"], {"name": "Acme platform team"})
        names = [p["name"] for p in market["plugins"]]
        self.assertEqual(names, [f"acme-skills-{t}" for t in ("always-on", "core", "domain", "experimental",
                                                              "vendor")])
        for entry in market["plugins"]:
            self.assertRegex(entry["name"], PLUGIN_NAME)
            self.assertTrue(entry["source"].startswith("./plugins/"))
            self.assertNotIn("version", entry, "no version: the repo's commit is the version, so every push updates")
            self.assertNotIn("skills", entry, "skills/ is found by default; no component field in the entry")
            plugin = self.out / entry["source"]
            manifest = json.loads((plugin / ".claude-plugin" / "plugin.json").read_text())
            self.assertEqual(manifest["name"], entry["name"])
            self.assertEqual(manifest["repository"], "https://github.com/acme/skills-market")
            skills = [p.parent.name for p in (plugin / "skills").glob("*/SKILL.md")]
            self.assertEqual(len(skills), 1)
        on = {p["name"]: p["defaultEnabled"] for p in market["plugins"]}
        self.assertEqual(on, {"acme-skills-always-on": True, "acme-skills-core": True, "acme-skills-domain": False,
                              "acme-skills-experimental": False, "acme-skills-vendor": False})
        core = self.out / "plugins" / "acme-skills-core" / "skills" / "fixture-core"
        self.assertEqual((core / "SKILL.md").read_bytes(),
                         (self.lib / "skills" / "core" / "fixture-core" / "SKILL.md").read_bytes())
        self.assertFalse((core / "evals").exists(), "evals stay in the library")
        managed = self.read("settings/claude-code-managed.json")
        self.assertEqual(managed["extraKnownMarketplaces"],
                         {"acme-skills": {"source": {"source": "github", "repo": "acme/skills-market"}}})
        self.assertEqual(managed["enabledPlugins"], {"acme-skills-always-on@acme-skills": True,  # leak-gate: allow plugin@marketplace ids, not addresses
                                                     "acme-skills-core@acme-skills": True})  # leak-gate: allow plugin@marketplace ids, not addresses
        record = self.read("publish.json")
        self.assertEqual(record["schema"], "skill-hall/publish@0")
        self.assertEqual({s["name"]: s["tier"] for s in record["skills"]}["fixture-vendor"], "vendor")
        self.assertTrue(all(len(s["sha256"]) == 64 for s in record["skills"]))
        md = (self.out / "PUBLISHED.md").read_text()
        self.assertIn("| `acme-skills-always-on` | always-on | 1 | yes | Required |", md)
        self.assertIn("acme-skills-core@acme-skills", done.stdout)  # leak-gate: allow plugin@marketplace ids, not addresses

    def test_publishing_again_replaces_its_own_files_and_keeps_the_rest(self):
        self.out.mkdir()
        (self.out / "README.md").write_text("ours\n")
        (self.out / ".git").mkdir()
        self.publish()
        shutil.rmtree(self.lib / "skills" / "vendor" / "fixture-vendor")
        (self.lib / "skills" / "core" / "fixture-core" / "notes.md").write_text("new file\n")
        self.publish()
        self.assertFalse((self.out / "plugins" / "acme-skills-vendor").exists(), "a removed tier goes")
        self.assertTrue((self.out / "plugins" / "acme-skills-core" / "skills" / "fixture-core" / "notes.md").is_file())
        self.assertEqual((self.out / "README.md").read_text(), "ours\n")
        self.assertTrue((self.out / ".git").is_dir())
        self.assertEqual([p.name for p in self.out.iterdir() if p.name.startswith(".skill-hall-publish")], [])
        managed = self.read("settings/copilot.json")
        self.assertEqual(managed["extraKnownMarketplaces"]["acme-skills"]["source"]["repo"], "OWNER/REPO")

    def test_hidden_files_and_caches_are_not_shipped(self):
        core = self.lib / "skills" / "core" / "fixture-core"
        (core / ".env").write_text("SETTING=stays-in-the-library\n")
        (core / ".git").mkdir()
        (core / ".git" / "config").write_text("[core]\n")
        for rel in ("__pycache__/x.pyc", "node_modules/m/index.js", "scripts/run.pyc", "scripts/.secret"):
            (core / rel).parent.mkdir(parents=True, exist_ok=True)
            (core / rel).write_text("x\n")
        (core / "scripts" / "run.py").write_text("print(1)\n")
        self.publish()
        shipped = self.out / "plugins" / "acme-skills-core" / "skills" / "fixture-core"
        found = sorted(p.relative_to(shipped).as_posix() for p in shipped.rglob("*") if p.is_file())
        self.assertEqual(found, ["SKILL.md", "scripts/run.py"])

    @unittest.skipIf(os.geteuid() == 0, "root reads every file")
    def test_a_file_that_cannot_be_read_is_named_and_nothing_is_published(self):
        script = self.lib / "skills" / "core" / "fixture-core" / "scripts" / "run.py"
        script.parent.mkdir(parents=True, exist_ok=True)
        script.write_text("print(1)\n")
        script.chmod(0)
        self.addCleanup(script.chmod, 0o644)
        done = self.publish(code=1)
        self.assertIn("fixture-core: cannot read scripts/run.py", done.stderr)
        self.assertNotIn("Traceback", done.stderr)
        self.assertFalse((self.out / "plugins").exists())

    def test_a_linked_folder_on_an_owned_path_is_refused(self):
        elsewhere = self.h.root / "elsewhere"
        elsewhere.mkdir()
        self.out.mkdir()
        (self.out / ".claude-plugin").symlink_to(elsewhere)
        done = self.publish(code=1)
        self.assertIn("symlink", done.stderr)
        self.assertEqual(list(elsewhere.iterdir()), [])

    def test_a_plugins_folder_that_is_not_ours_is_left_alone(self):
        (self.out / "plugins" / "theirs").mkdir(parents=True)
        done = self.publish(code=1)
        self.assertIn("no publish.json", done.stderr)
        self.assertTrue((self.out / "plugins" / "theirs").is_dir())

    def test_a_library_that_fails_policy_is_not_published(self):
        md = self.lib / "skills" / "core" / "fixture-core" / "SKILL.md"
        md.write_text(md.read_text().replace("status: stable", "status: draft"))
        done = self.publish(code=1)
        self.assertIn("POLICY-STATUS", done.stderr)
        self.assertFalse(self.out.exists())

    def test_deprecated_skills_are_left_out_unless_asked(self):
        md = self.lib / "skills" / "domain" / "fixture-domain" / "SKILL.md"
        md.write_text(md.read_text().replace("status: stable", "status: deprecated"))
        done = self.publish()
        self.assertIn("left out: fixture-domain (deprecated)", done.stdout)
        self.assertFalse((self.out / "plugins" / "acme-skills-domain").exists())
        self.publish("--include-deprecated")
        self.assertTrue((self.out / "plugins" / "acme-skills-domain").is_dir())

    def test_bad_names_are_usage_errors(self):
        for name in ("Acme", "claude-plugins-official", "my-claude-skills", "-acme", "x" * 50):
            done = self.h.run("publish", str(self.lib), "--out", str(self.out), "--name", name, "--owner", "A")
            self.assertEqual(done.returncode, 2, name)
        done = self.h.run("publish", str(self.lib), "--out", str(self.out), "--name", "acme", "--owner", "A",
                          "--repo", "not a repo")
        self.assertEqual(done.returncode, 2)
        self.assertFalse(self.out.exists())


if __name__ == "__main__":
    unittest.main()
