"""`skill-hall link`: a source's reach: decides which agent tools its skills are linked into, one link per folder."""

from __future__ import annotations

import os
import unittest

from catalog_fixtures import Home


class Link(unittest.TestCase):
    def setUp(self) -> None:
        self.h = Home(self)
        self.lib = "team/skills"
        self.h.skill(f"{self.lib}/shared", "share-me")
        self.h.skill(f"{self.lib}/claude-code", "claude-only")
        # Something else already sits where Antigravity would get share-me.
        (self.h.home / ".gemini" / "config" / "skills" / "share-me").mkdir(parents=True)

    def run_link(self, *extra: str):
        done = self.h.run("link", *extra)
        self.assertEqual(done.returncode, 0, done.stderr)
        return done.stdout

    def test_no_reach_links_nothing(self):
        self.h.config({"sources": [{"path": f"~/{self.lib}", "layout": "tiers"}]})
        self.assertIn("no source has reach: set", self.run_link("--apply"))
        self.assertFalse((self.h.home / ".claude" / "skills").exists())

    def test_reach_by_tier_plans_one_link_per_folder_and_applies_it(self):
        self.h.config({"sources": [{"path": f"~/{self.lib}", "layout": "tiers",
                                    "reach": {"shared": "all", "claude-code": ["claude-code"]}}]})
        plan = self.run_link()
        self.assertIn("would link ~/.claude/skills/share-me", plan)
        self.assertIn("would link ~/.agents/skills/share-me", plan)
        self.assertIn("would link ~/.claude/skills/claude-only", plan)
        self.assertNotIn(".agents/skills/claude-only", plan)
        # The folder Antigravity reads holds another share-me: reported, never replaced.
        self.assertIn("skip share-me:", plan)
        self.assertIn("already taken", plan)
        self.assertFalse((self.h.home / ".claude" / "skills").exists(), "a dry run writes nothing")
        # ~/.agents/skills serves Codex, Pi, Zed and Copilot at once.
        agents_line = next(line for line in plan.splitlines() if ".agents/skills/share-me" in line)
        for tool in ("Codex", "Pi", "Zed", "GitHub Copilot"):
            self.assertIn(tool, agents_line)

        self.assertIn("made 3", self.run_link("--apply"))
        made = self.h.home / ".agents" / "skills" / "share-me"
        self.assertTrue(made.is_symlink())
        self.assertEqual(os.path.realpath(made), str((self.h.home / self.lib / "shared" / "share-me").resolve()))
        again = self.run_link()
        self.assertNotIn("would link", again)

    def test_bad_reach_is_a_config_error(self):
        self.h.config({"sources": [{"path": f"~/{self.lib}", "reach": {"shared": "all"}}]})
        done = self.h.run("link")
        self.assertEqual(done.returncode, 2)
        self.assertIn("needs layout: tiers", done.stderr)
        self.h.config({"sources": [{"path": f"~/{self.lib}", "layout": "tiers", "reach": ["Not A Tool"]}]})
        self.assertEqual(self.h.run("link").returncode, 2)


if __name__ == "__main__":
    unittest.main()
