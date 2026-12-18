"""`skill-hall listing`: the estimate of Claude Code's skill listing against its budget.

The module's own rules are tested on a small catalog built in the test; the command is run once as a program over a
throwaway home folder, with settings, a plugin and usage events, so the parts are tested joined.
"""

from __future__ import annotations

import json
import unittest
from datetime import datetime, timedelta, timezone

from catalog_fixtures import AT, Home
from skill_hall.listing import (DESC_CAP, ENTRY_OVERHEAD, TRIGGER_LATE, budget, build_listing, listing_summary,
                                trigger_at)

NOW = datetime(2026, 12, 18, 12, 0, tzinfo=timezone.utc)


def at(days: float) -> str:
    return (NOW - timedelta(days=days)).strftime("%Y-%m-%dT%H:%M:%SZ")


def use(skill: str, days: float, tool: str = "claude-code") -> dict:
    return {"schema": "skill-use/0", "ts": at(days), "skill": skill, "invoked_by": "model", "tool": tool}


def catalog(*skills: tuple) -> dict:
    """skills: (name, description, front matter extras, folder role, plugin key or None)."""
    folders = [{"path": "~/.claude/skills", "role": "user", "plugin": None},
               {"path": "~/plugins/p/skills", "role": "plugin", "plugin": f"p{AT}market"},
               {"path": "~/.claude/skills/synced", "role": "synced", "plugin": None}]
    via = {"user": folders[0]["path"], "plugin": folders[1]["path"], "synced": folders[2]["path"]}
    prefix = {"user": "", "plugin": "p:", "synced": "anthropic-skills:"}
    instances = []
    for n, (name, desc, extra, role, _plugin) in enumerate(skills, start=1):
        instances.append({"id": f"i{n}", "name": name, "description": desc,
                          "frontmatter": {"name": name, "description": desc, **(extra or {})},
                          "reached_by": [{"agent_tool": "claude-code", "listed_as": prefix[role] + name,
                                          "via": via[role], "loaded": True},
                                         {"agent_tool": "codex", "listed_as": name, "via": "x", "loaded": True}]})
    return {"agent_tools": [{"id": "claude-code", "folders": folders}], "instances": instances}


def plain(name: str, desc: str = "Helps with the work.", extra: dict | None = None, role: str = "user") -> tuple:
    return (name, desc, extra, role, None)


def run(cat: dict, settings: dict | None = None, env: dict | None = None, uses: list | None = None,
        context_tokens: int = 200_000) -> dict:
    return build_listing(cat, settings or {}, env or {}, uses or [], 30, context_tokens, NOW)


def entry(listing: dict, listed_as: str) -> dict:
    return next(x for x in listing["skills"] if x["listed_as"] == listed_as)


class Budget(unittest.TestCase):
    def test_default_is_one_percent_of_the_window_at_four_characters_a_token(self):
        self.assertEqual(budget({}, {}, 200_000)["chars"], 8000)  # the documented fallback
        self.assertEqual(budget({}, {}, 1_000_000)["chars"], 40_000)

    def test_the_fraction_setting_and_the_variable(self):
        self.assertEqual(budget({"skillListingBudgetFraction": 0.02}, {}, 200_000)["chars"], 16_000)
        b = budget({"skillListingBudgetFraction": 0.02}, {"SLASH_COMMAND_TOOL_CHAR_BUDGET": "3000"}, 200_000)
        self.assertEqual((b["chars"], b["source"]), (3000, "SLASH_COMMAND_TOOL_CHAR_BUDGET"))
        b = budget({"env": {"SLASH_COMMAND_TOOL_CHAR_BUDGET": "5000"}}, {}, 200_000)
        self.assertEqual(b["chars"], 5000)

    def test_values_that_are_not_numbers_fall_back_to_the_default(self):
        for bad in ("0.02", True, -1, 0, 5):
            self.assertEqual(budget({"skillListingBudgetFraction": bad}, {}, 200_000)["source"], "default")
        self.assertEqual(budget({}, {"SLASH_COMMAND_TOOL_CHAR_BUDGET": "lots"}, 200_000)["source"], "default")


class Listing(unittest.TestCase):
    def test_everything_fits_in_a_small_catalog(self):
        out = run(catalog(plain("alpha"), plain("beta")))
        self.assertTrue(out["summary"]["fits"])
        self.assertEqual(out["summary"]["dropped"], 0)
        a = entry(out, "alpha")
        self.assertEqual(a["chars_full"], len("alpha") + ENTRY_OVERHEAD + len("Helps with the work."))
        self.assertEqual(out["summary"]["tokens_wanted"], -(-out["summary"]["chars_wanted"] // 4))

    def test_only_claude_code_reach_counts_and_plugins_keep_their_prefix(self):
        out = run(catalog(plain("alpha"), plain("tool", role="plugin")))
        self.assertEqual([x["listed_as"] for x in out["skills"]], ["alpha", "p:tool"])
        self.assertEqual(entry(out, "p:tool")["plugin"], f"p{AT}market")

    def test_over_budget_drops_descriptions_least_invoked_first_and_names_stay(self):
        long = "Does a thing. " * 30  # 420 characters
        cat = catalog(*(plain(f"s{i}", long) for i in range(30)))
        uses = [use("s5", 1)] * 3 + [use("s7", 2)]
        out = run(cat, uses=uses)
        s = out["summary"]
        self.assertFalse(s["fits"])
        self.assertLessEqual(s["chars_listed"], s["budget_chars"])
        self.assertEqual(entry(out, "s5")["state"], "full")
        self.assertEqual(entry(out, "s7")["state"], "full")
        dropped = [x["listed_as"] for x in out["skills"] if x["state"] == "dropped"]
        self.assertEqual(dropped, sorted(dropped))  # all with 0 runs, so in name order
        self.assertIn("s0", dropped)
        self.assertEqual(entry(out, "s0")["chars_listed"], len("s0") + ENTRY_OVERHEAD)

    def test_runs_from_other_tools_or_outside_the_window_do_not_rank(self):
        long = "x" * 1000
        cat = catalog(plain("a", long), plain("b", long), plain("c", long), plain("d", long), plain("e", long),
                      plain("f", long), plain("g", long), plain("h", long), plain("i", long))
        out = run(cat, uses=[use("a", 1, tool="codex"), use("b", 40), use("c", 1)])
        self.assertEqual(entry(out, "a")["runs"], 0)
        self.assertEqual(entry(out, "b")["runs"], 0)
        self.assertEqual(entry(out, "c")["state"], "full")
        self.assertEqual(entry(out, "a")["state"], "dropped")
        self.assertEqual(out["usage"]["first_event"], at(40))

    def test_overrides_and_disable_model_invocation(self):
        cat = catalog(plain("off"), plain("quiet"), plain("hidden"), plain("manual", extra={"disable-model-invocation": True}),
                      plain("plug", role="plugin"))
        settings = {"skillOverrides": {"off": "off", "quiet": "name-only", "hidden": "user-invocable-only",
                                       "plug": "off", "manual": "bogus"}}
        out = run(cat, settings)
        self.assertEqual(entry(out, "off")["state"], "hidden")
        self.assertEqual(entry(out, "hidden")["state"], "hidden")
        self.assertEqual(entry(out, "quiet")["state"], "name-only")
        self.assertEqual(entry(out, "quiet")["chars_listed"], len("quiet") + ENTRY_OVERHEAD)
        self.assertEqual(entry(out, "manual")["state"], "hidden")
        self.assertEqual(entry(out, "manual")["why"], "disable-model-invocation: true")
        self.assertEqual(entry(out, "p:plug")["state"], "full")  # skillOverrides does not reach plugin skills
        self.assertIsNone(entry(out, "p:plug")["override"])
        self.assertEqual(out["summary"]["listed"], 2)  # quiet and p:plug

    def test_when_to_use_is_appended_and_counted_under_the_cap(self):
        cat = catalog(plain("w", "Short.", {"when_to_use": "When the user asks for a w."}),
                      plain("big", "y" * (DESC_CAP + 100)))
        out = run(cat)
        w = entry(out, "w")
        self.assertEqual(w["description_chars"], len("Short.\nWhen the user asks for a w."))
        self.assertEqual(w["trigger_at"], len("Short.") + 1)
        big = entry(out, "big")
        self.assertTrue(big["capped"])
        self.assertEqual(big["chars_full"], len("big") + ENTRY_OVERHEAD + DESC_CAP)
        self.assertTrue(big["warnings"])

    def test_a_late_trigger_is_flagged(self):
        early = "Use when deploying. " + "z" * 400
        late = "z" * (TRIGGER_LATE + 10) + " Use when deploying."
        out = run(catalog(plain("early", early), plain("late", late), plain("none", "Nothing said.")))
        self.assertFalse(entry(out, "early")["trigger_late"])
        self.assertTrue(entry(out, "late")["trigger_late"])
        self.assertIsNone(entry(out, "none")["trigger_at"])
        self.assertEqual(out["summary"]["trigger_late"], 1)

    def test_trigger_phrases(self):
        for text, where in (("Triggers - deploy", 0), ("Does x. Use this when y.", 8), ("Trigger with \"go\"", 0),
                            ("Helps. When the user asks.", 7), ("Nothing here.", None)):
            self.assertEqual(trigger_at(text), where, text)

    def test_the_summary_for_the_page_holds_no_description(self):
        long = "Secret plan text. " * 40
        out = run(catalog(*(plain(f"s{i}", long) for i in range(20))))
        page = listing_summary(out)
        self.assertNotIn("Secret plan", json.dumps(page))
        self.assertTrue(page["skills"])
        self.assertTrue(all(x["state"] == "dropped" or x["warnings"] for x in page["skills"]))


class BySource(unittest.TestCase):
    def cat(self) -> dict:
        return catalog(plain("mine"), plain("idle"), plain("off"), plain("tool", role="plugin"),
                       plain("other", role="plugin"), plain("doc", role="synced"))

    def test_one_row_per_source_with_never_used_once_the_window_is_recorded(self):
        out = run(self.cat(), {"skillOverrides": {"off": "off"}}, uses=[use("mine", 1), use("p:tool", 2), use("x", 31)])
        self.assertTrue(out["usage"]["complete"])
        rows = {r["source"]: r for r in out["by_source"]}
        self.assertEqual(set(rows), {"user", "p", "synced"})
        user = rows["user"]
        self.assertEqual((user["skills"], user["listed"], user["used"], user["never_used"]), (3, 2, 1, 1))
        self.assertEqual(user["never_used_names"], ["idle"])  # "off" is hidden, so it is not counted as listed
        self.assertEqual(user["chars"], entry(out, "mine")["chars_full"] + entry(out, "idle")["chars_full"])
        self.assertEqual(user["chars_unused"], entry(out, "idle")["chars_full"])
        self.assertIn("skillOverrides", user["fix"])
        plugin = rows["p"]
        self.assertEqual((plugin["kind"], plugin["plugin"], plugin["used"], plugin["never_used"]),
                         ("plugin", f"p{AT}market", 1, 1))
        self.assertIn("/plugin", plugin["fix"])
        self.assertIn("cannot be turned off alone", plugin["fix"])
        self.assertEqual(rows["synced"]["never_used"], 1)

    def test_never_used_is_null_until_the_hooks_have_recorded_the_whole_window(self):
        out = run(self.cat(), uses=[use("mine", 3)])
        self.assertFalse(out["usage"]["complete"])
        for r in out["by_source"]:
            self.assertIsNone(r["never_used"])
            self.assertIsNone(r["never_used_names"])
        self.assertTrue(all(r["never_used"] is None for r in run(self.cat())["by_source"]))  # nothing recorded

    def test_rows_with_the_most_unused_characters_come_first_and_reach_the_page(self):
        out = run(catalog(plain("a"), plain("big", "w" * 900, role="plugin")), uses=[use("a", 40)])
        self.assertEqual(out["by_source"][0]["source"], "p")
        self.assertEqual(listing_summary(out)["by_source"], out["by_source"])

    def test_every_kind_has_a_fix(self):
        from skill_hall.listing import FIXES
        self.assertEqual(set(FIXES), {"user", "synced", "plugin", "mcp"})


class Command(unittest.TestCase):
    def test_listing_as_a_program(self):
        h = Home(self)
        for i in range(25):
            h.skill(".claude/skills", f"skill{i:02d}", description="Does many things. " * 25)
        h.skill(".claude/skills", "kept", description="Does many things. " * 25)
        (h.home / ".claude" / "settings.json").write_text(json.dumps({"skillOverrides": {"skill00": "off"}}),
                                                          encoding="utf-8")
        usage = h.home / ".local" / "state" / "skill-hall" / "usage"
        usage.mkdir(parents=True)
        now = datetime.now(timezone.utc)
        (usage / f"{now:%Y-%m}.jsonl").write_text(json.dumps(
            {"schema": "skill-use/0", "ts": now.strftime("%Y-%m-%dT%H:%M:%SZ"), "skill": "kept", "invoked_by": "user",
             "tool": "claude-code"}) + "\n", encoding="utf-8")
        done = h.run("listing", "--json")
        self.assertEqual(done.returncode, 0, done.stderr)
        out = json.loads(done.stdout)
        self.assertEqual(out["summary"]["skills"], 26)
        self.assertEqual(out["summary"]["hidden"], 1)
        self.assertEqual(entry(out, "kept")["state"], "full")
        self.assertEqual(entry(out, "kept")["runs"], 1)
        self.assertGreater(out["summary"]["dropped"], 0)
        text = h.run("listing")
        self.assertEqual(text.returncode, 0, text.stderr)
        self.assertIn("(estimate)", text.stdout)
        self.assertIn("least-invoked first", text.stdout)
        self.assertIn("by source", text.stdout)
        self.assertEqual([r["source"] for r in out["by_source"]], ["user"])
        self.assertNotIn(str(h.home), text.stdout + done.stdout)
        wide = json.loads(h.run("listing", "--json", "--context-tokens", "1000000").stdout)
        self.assertTrue(wide["summary"]["fits"])

    def test_usage_errors(self):
        h = Home(self)
        for args in (("--tool", "codex"), ("--context-tokens", "10"), ("--days", "0")):
            self.assertEqual(h.run("listing", *args).returncode, 2, args)


if __name__ == "__main__":
    unittest.main()
