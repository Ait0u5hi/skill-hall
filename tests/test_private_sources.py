"""`private: true` on a source: its skills, and every copy of them, stay out of what `site` publishes, while the local
view and the catalog still list them."""

from __future__ import annotations

import json
import unittest

from catalog_fixtures import Home


class PrivateSource(unittest.TestCase):
    def setUp(self) -> None:
        h = self.h = Home(self)
        h.skill("secret/skills", "inner-plan", body="PRIVATE-BODY-TEXT\n", description="PRIVATE-DESCRIPTION")
        h.skill(".claude/skills", "inner-plan", body="PRIVATE-BODY-TEXT changed\n", description="PRIVATE-DESCRIPTION")
        h.skill("open/skills", "shared-tool", body="Public body.\n")
        h.config({"sources": [{"path": str(h.home / "secret/skills"), "private": True}, str(h.home / "open/skills")]})

    def published(self) -> str:
        out = self.h.root / "site"
        done = self.h.run("site", "--out", str(out))
        self.assertEqual(done.returncode, 0, done.stderr)
        self.assertIn("1 skill from private sources left out", done.stderr + done.stdout)
        return "\n".join(p.read_text(encoding="utf-8", errors="replace") for p in sorted(out.rglob("*")) if p.is_file())

    def test_a_private_sources_skills_are_not_published_anywhere(self):
        text = self.published()
        for planted in ("inner-plan", "PRIVATE-BODY-TEXT", "PRIVATE-DESCRIPTION"):
            self.assertNotIn(planted, text)
        self.assertIn("shared-tool", text)

    def test_the_catalog_still_lists_them_and_marks_the_source(self):
        done, data = self.h.catalog()
        self.assertEqual(done.returncode, 0, done.stderr)
        self.assertIn("inner-plan", {s["name"] for s in data["skills"]})
        self.assertEqual([s["private"] for s in data["sources"]], [True, False])

    def test_private_takes_true_or_false_only(self):
        self.h.config({"sources": [{"path": str(self.h.home / "secret/skills"), "private": "yes"}]})
        done, _ = self.h.catalog()
        self.assertNotEqual(done.returncode, 0)
        self.assertIn("private: true or false", done.stderr)


if __name__ == "__main__":
    unittest.main()
