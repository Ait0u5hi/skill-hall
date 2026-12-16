"""docs/catalog.md documents every field catalog.json can hold, every finding, and each agent tool's page.

The field list comes from a catalog the command writes over a fixture home that produces every finding and every
optional field, so a field added to the code without a row in the documentation fails here, and so does a row for
a field the code no longer writes.
"""

from __future__ import annotations

import re
import unittest
from pathlib import Path

from catalog_fixtures import Home

DOC = Path(__file__).resolve().parents[1] / "docs" / "catalog.md"
EXAMPLE = Path(__file__).resolve().parents[1] / "docs" / "config.example.yaml"
FREE_FORM = {"instances[].frontmatter"}  # the skill's own front matter, copied as found


def key_paths(value, prefix: str = "") -> set[str]:
    """Every field path in a JSON value: `a.b`, with `[]` for list items."""
    if isinstance(value, dict):
        if prefix in FREE_FORM:
            return set()
        out = set()
        for key, item in value.items():
            path = f"{prefix}.{key}" if prefix else key
            out |= {path} | key_paths(item, path)
        return out
    if isinstance(value, list):
        out = set()
        for item in value:
            out |= key_paths(item, prefix + "[]")
        return out
    return set()


def documented_fields(text: str) -> list[str]:
    """The first cell of each row in the Fields section's tables."""
    section = text.split("\n## Fields", 1)[1].split("\n## ", 1)[0]
    return re.findall(r"^\| `([^`]+)` \|", section, re.M)


def rich_catalog(test: unittest.TestCase) -> dict:
    """A fixture home that yields DUPLICATE, FORK (open and registered), PARSE and UNREADABLE, a git source and a
    tiers source."""
    h = Home(test)
    alpha = h.skill("src/skills", "alpha")
    beta = h.skill("src/skills", "beta")
    h.skill("lib/skills/core", "gamma")
    h.link(".claude/skills/alpha", alpha)
    h.link(".agents/skills/alpha", h.home / ".claude" / "skills" / "alpha")
    for dest, extra in ((".agents/skills/beta", "open fork"), (".config/opencode/skills/beta", "registered fork")):
        copy = h.copy(beta, dest)
        (copy / "SKILL.md").write_text((copy / "SKILL.md").read_text() + f"\n{extra}\n")
    h.plugin("kit", "fixtures", {"alpha": alpha})
    h.copy(alpha, ".claude/skills/synced/sync-one/alpha")
    h.skill(".claude/skills", "broken", frontmatter="name: broken\ndescription: a: b\n")
    h.git(h.home / "src", "init", "-q")
    h.git(h.home / "src", "add", "-A")
    h.git(h.home / "src", "commit", "-q", "-m", "skills")
    h.config({
        "sources": ["~/src/skills", {"path": "~/lib/skills", "layout": "tiers"}, "~/missing/skills"],
        "known_forks": [{"path": "~/.config/opencode/skills/beta", "reason": "kept apart on purpose"}],
    })
    done, data = h.catalog()
    test.assertEqual(done.returncode, 0, done.stderr)
    test.assertIsNotNone(data, "catalog.json was not written")
    return data


class CatalogDocs(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.text = DOC.read_text(encoding="utf-8") if DOC.is_file() else ""

    def setUp(self) -> None:
        self.assertTrue(self.text, f"{DOC.name} is missing or empty")

    def test_the_fixture_produces_every_finding(self):
        data = rich_catalog(self)
        self.assertEqual({f["kind"] for f in data["findings"]}, {"DUPLICATE", "FORK", "PARSE", "UNREADABLE"})
        self.assertTrue(any(v["registered_forks"] for s in data["skills"] for v in s["variants"]))

    def test_the_terminal_names_the_file_of_each_parse_and_unreadable_finding(self):
        from skill_hall.output import summary_lines
        data = rich_catalog(self)
        lines = summary_lines(data, [], None)
        for f in data["findings"]:
            if f["kind"] in ("PARSE", "UNREADABLE"):
                self.assertIn(f"  {f['kind']}: {', '.join(f['paths'])}: {f['message']}", lines)

    def test_every_field_is_documented_and_every_documented_field_exists(self):
        fields = key_paths(rich_catalog(self))
        documented = documented_fields(self.text)
        self.assertEqual(sorted(fields - set(documented)), [], "fields catalog.json holds but docs/catalog.md lacks")
        self.assertEqual(sorted(set(documented) - fields), [], "rows in docs/catalog.md for fields the code does not write")
        self.assertEqual(len(documented), len(set(documented)), "a field is documented twice")

    def test_each_finding_and_exit_code_is_described(self):
        for kind in ("DUPLICATE", "FORK", "PARSE", "UNREADABLE"):
            self.assertIn(f"\n### {kind}\n", self.text)
        for phrase in ("exit 0", "exit 1", "exit 2", "--check"):
            self.assertIn(phrase, self.text)

    def test_each_agent_tool_page_and_checked_date_is_cited(self):
        data = rich_catalog(self)
        for tool in data["agent_tools"]:
            self.assertIn(tool["name"], self.text)
            for doc in tool["docs"]:
                self.assertIn(doc["url"], self.text, tool["id"])
                self.assertIn(doc["checked"], self.text, tool["id"])

    def test_the_hash_reference_and_estimates_are_explained(self):
        for heading in ("### The variant hash", "### The reference variant", "### Token estimates"):
            self.assertIn(heading, self.text)

    def test_the_example_configuration_is_accepted_and_names_no_real_home(self):
        self.assertTrue(EXAMPLE.is_file(), f"{EXAMPLE.name} is missing")
        h = Home(self)
        done = h.run("catalog", "--config", str(EXAMPLE), "--out", str(h.out))
        self.assertEqual(done.returncode, 0, done.stderr)
        self.assertNotRegex(EXAMPLE.read_text(encoding="utf-8"), r"/(home|Users)/[^/\s]+")


if __name__ == "__main__":
    unittest.main()
