"""`skill-hall scorecard`, run as a program in a throwaway home folder holding skills and event files.

The events are written as the hook and the receiver write them (test_usage.py tests those); this file tests the join:
one row per catalogued skill, cost shown as missing rather than zero, names the catalog does not know left out.
"""

from __future__ import annotations

import json
import unittest
from datetime import datetime, timedelta, timezone

from catalog_fixtures import Home


def ago(days: float) -> str:
    return (datetime.now(timezone.utc) - timedelta(days=days)).strftime("%Y-%m-%dT%H:%M:%SZ")


def use(skill: str, days: float, by: str = "model", session: str = "s1", project: str | None = "p1",
        sha: str | None = None) -> dict:
    e = {"schema": "skill-use/0", "ts": ago(days), "skill": skill, "skill_sha256": sha, "invoked_by": by,
         "tool": "claude-code", "session": session}
    if project:
        e["project"] = project
    return e


def cost(skill: str | None, days: float, usd: float | None, outcome: str = "ok", **tokens) -> dict:
    return {"schema": "skill-cost/0", "ts": ago(days), "skill": skill, "plugin": None, "tool": "claude-code",
            "model": "m", "outcome": outcome, "status_code": None, "duration_ms": tokens.get("ms", 1000),
            "cost_usd": usd, "input_tokens": tokens.get("i", 10), "output_tokens": tokens.get("o", 5),
            "cache_read_tokens": 0, "cache_creation_tokens": 0, "session": "s1"}


def end(skill: str, days: float, ms: int | None, outcome: str = "done", failures: dict | None = None) -> dict:
    failures = failures or {}
    return {"schema": "skill-end/0", "ts": ago(days), "skill": skill, "started": ago(days), "invoked_by": "model",
            "tool": "claude-code", "session": "s1", "outcome": outcome, "duration_ms": ms,
            "tool_failures": sum(failures.values()), "failed_tools": failures}


class Scorecard(unittest.TestCase):
    def setUp(self) -> None:
        self.h = Home(self)
        for name in ("alpha", "beta", "gamma"):
            self.h.skill(".claude/skills", name)
        self.state = self.h.home / ".local" / "state" / "skill-hall"

    def write(self, kind: str, events: list[dict], month: str = "2026-12") -> None:
        folder = self.state / kind
        folder.mkdir(parents=True, exist_ok=True)
        with (folder / f"{month}.jsonl").open("a", encoding="utf-8") as fh:
            for e in events:
                fh.write(json.dumps(e) + "\n")

    def card(self, *args: str, code: int = 0) -> dict:
        done = self.h.run("scorecard", "--out", str(self.h.out), *args)
        self.assertEqual(done.returncode, code, done.stderr)
        self.done = done
        if code:
            return {}
        return json.loads((self.h.out / "scorecard.json").read_text(encoding="utf-8"))

    def row(self, card: dict, name: str) -> dict:
        return next(r for r in card["skills"] if r["name"] == name)

    def test_a_hub_lists_skills_it_has_no_copy_of_that_joined_machines_ran(self):
        def sent(skill, days, machine):
            return {**use(skill, days), "machine": machine}
        recent = sent("remote-only", 1, "desk")
        self.write("usage", [recent, sent("remote-only", 2, "laptop"),
                             sent("remote-only", 3, "desk"), sent("other", 1, "desk"), sent("alpha", 1, "desk"),
                             use("typed-here", 1)])
        card = self.card()
        self.assertEqual(card["on_machines"], [
            {"name": "remote-only", "runs": 3, "machines": ["desk", "laptop"], "last_used": recent["ts"]},
            {"name": "other", "runs": 1, "machines": ["desk"], "last_used": card["on_machines"][1]["last_used"]}])
        self.assertEqual(self.row(card, "alpha")["runs"], 1, "a catalogued skill counts in its own row")
        self.assertNotIn("typed-here", json.dumps(card), "a name recorded on this machine is not listed")

    def test_usage_and_cost_join_per_skill(self):
        self.write("usage", [use("alpha", 1), use("alpha", 2, by="user", session="s2"),
                             use("alpha", 9, session="s3", project="p2", sha="a" * 64),
                             use("my-plugin:beta", 1), use("not-a-skill", 1), "broken line"])
        self.write("cost", [cost("alpha", 1, 0.30, i=100, o=10, ms=2000), cost("alpha", 2, 0.30),
                            cost("alpha", 2, None, outcome="error"), cost(None, 1, 1.0),
                            cost("third-party", 1, 0.2), cost("elsewhere", 1, 0.05)])
        card = self.card()
        alpha = self.row(card, "alpha")
        self.assertEqual(alpha["runs"], 3)
        self.assertEqual(alpha["invoked_by"], {"model": 2, "user": 1})
        self.assertEqual((alpha["sessions"], alpha["projects"], alpha["versions_seen"]), (3, 2, 1))
        self.assertGreaterEqual(alpha["weeks_used"], 2)
        self.assertEqual(alpha["cost"]["requests"], 2)
        self.assertEqual(alpha["cost"]["errors"], 1)
        self.assertAlmostEqual(alpha["cost"]["cost_usd"], 0.6)
        self.assertAlmostEqual(alpha["cost"]["cost_per_run_usd"], 0.2)
        self.assertEqual(alpha["cost"]["model_time_ms"], 3000)
        beta = self.row(card, "beta")
        self.assertEqual(beta["runs"], 1, "a plugin prefix matches the catalogued name")
        self.assertIsNone(beta["cost"], "no cost events: missing, never zero")
        gamma = self.row(card, "gamma")
        self.assertEqual(gamma["runs"], 0)
        self.assertEqual(card["summary"], {"skills": 3, "used": 2, "unused": 1, "runs": 4, "evaluated": 0})
        self.assertEqual(card["sources"]["other_names"], 1)
        self.assertNotIn("not-a-skill", json.dumps(card))
        outside = card["outside_skills"]
        self.assertAlmostEqual(outside["(no skill active)"]["cost_usd"], 1.0)
        self.assertAlmostEqual(outside["(name withheld by the agent tool)"]["cost_usd"], 0.2)
        self.assertAlmostEqual(outside["(skills not in the catalog)"]["cost_usd"], 0.05)
        self.assertIsNone(alpha["lint"])
        self.assertIsNone(alpha["with_without"])
        self.assertEqual([r["name"] for r in card["skills"]], ["alpha", "beta", "gamma"])
        md = (self.h.out / "SCORECARD.md").read_text(encoding="utf-8")
        self.assertIn("| alpha | 3 | 2 / 1 |", md)
        self.assertIn("$0.60", md)
        self.assertIn("alpha", self.done.stdout)

    def test_a_cost_json_cannot_hold_is_not_added(self):
        # An older collector wrote NaN and Infinity, which Python reads back but JSON has not: summed, they made the
        # scorecard (and the page's data) a file a strict reader refuses.
        self.write("usage", [use("alpha", 1)])
        self.write("cost", [cost("alpha", 1, 0.30), cost("alpha", 1, float("nan")), cost("alpha", 1, float("inf")),
                            cost("alpha", 1, -2.0)])
        card = self.card()
        self.assertAlmostEqual(self.row(card, "alpha")["cost"]["cost_usd"], 0.3)

        def refuse(name: str):
            raise ValueError(f"{name} is not JSON")

        json.loads((self.h.out / "scorecard.json").read_text(encoding="utf-8"), parse_constant=refuse)

    def test_use_events_are_counted_per_agent_tool(self):
        other = {**use("alpha", 1), "tool": "not-a-tool"}
        self.write("usage", [use("alpha", 1), use("beta", 2), use("alpha", 40), other])
        by_tool = self.card()["sources"]["by_tool"]
        self.assertEqual(by_tool["claude-code"], 2, "within the window only")
        self.assertNotIn("not-a-tool", by_tool, "a tool id the catalog does not know is not counted")
        self.assertTrue(all(n == 0 for t, n in by_tool.items() if t != "claude-code"), by_tool)

    def test_end_events_give_time_outcomes_and_failed_tools(self):
        self.write("usage", [use("alpha", 1), use("alpha", 1), use("alpha", 1), use("alpha", 1)])
        self.write("usage", [end("alpha", 1, 4000), end("alpha", 1, 2000, failures={"Bash": 2}),
                             end("alpha", 1, 60000, "interrupted", {"mcp": 1}), end("alpha", 1, None, "unknown"),
                             end("alpha", 40, 1, "api-error"), end("not-a-skill", 1, 5)])
        card = self.card()
        ends = self.row(card, "alpha")["ends"]
        self.assertEqual((ends["ended"], ends["timed"]), (4, 3))
        self.assertEqual((ends["median_ms"], ends["p90_ms"]), (4000, 60000))
        self.assertEqual(ends["outcomes"]["done"], 2)
        self.assertEqual(ends["outcomes"]["interrupted"], 1)
        self.assertEqual(ends["outcomes"]["unknown"], 1)
        self.assertEqual(ends["outcomes"]["api-error"], 0, "outside the window")
        self.assertEqual((ends["tool_failures"], ends["runs_with_tool_failures"]), (3, 2))
        self.assertEqual(ends["failed_tools"], {"Bash": 2, "mcp": 1})
        self.assertIsNone(self.row(card, "beta")["ends"], "no end events: missing, never zero")
        self.assertEqual(card["sources"]["end_events"], 5)
        self.assertEqual(self.row(card, "alpha")["runs"], 4, "end events are not runs")
        md = (self.h.out / "SCORECARD.md").read_text(encoding="utf-8")
        self.assertIn("| 4.0 s | 3 (2) | 1 / 0 |", md)

    def test_files_read_count_runs_per_file_and_name_the_tools_that_list_none(self):
        listed = [{**end("alpha", 1, 100), "files_read": ["SKILL.md", "references/api.md", "SKILL.md"]},
                  {**end("alpha", 1, 100), "files_read": ["SKILL.md"]},
                  {**end("alpha", 1, 100), "files_read": []},
                  {**end("alpha", 1, 100), "tool": "codex"}]
        self.write("usage", [use("alpha", 1)] + listed)
        fr = self.row(self.card(), "alpha")["ends"]["files_read"]
        self.assertEqual(fr["runs"], 3, "an empty list is a run that read nothing; no list is not recorded")
        self.assertEqual(fr["files"], [["SKILL.md", 2], ["references/api.md", 1]], "runs per file, not reads")
        self.assertEqual(fr["not_recorded"], {"codex": 1})

    def test_window_leaves_out_older_events(self):
        self.write("usage", [use("alpha", 1), use("alpha", 40)])
        self.write("cost", [cost("alpha", 40, 9.0)])
        card = self.card("--days", "30")
        alpha = self.row(card, "alpha")
        self.assertEqual(alpha["runs"], 1)
        self.assertIsNone(alpha["cost"])
        self.assertIn("cost: not measured", self.done.stdout)
        self.assertNotIn("usage: no skill run recorded", self.done.stdout)
        self.assertEqual(self.row(self.card("--days", "60"), "alpha")["runs"], 2)


    def test_with_no_run_in_the_window_it_says_how_to_start_recording(self):
        self.write("usage", [use("alpha", 40)])
        self.card("--days", "7")
        self.assertIn("usage: no skill run recorded in the last 7 days (add the hooks `skill-hall usage install "
                      "claude-code` prints", self.done.stdout)

    def test_a_time_not_written_as_skill_hall_writes_it_or_far_ahead_is_not_counted(self):
        bad = [dict(use("alpha", 1), ts=ts) for ts in ("garbage", "2026-12-16 07:00:00", ago(-0.5)[:-1], ago(-30))]
        self.write("usage", [use("alpha", 1), use("alpha", -0.5), *bad])
        alpha = self.row(self.card("--days", "30"), "alpha")
        self.assertEqual(alpha["runs"], 2, "a clock a few hours ahead still counts; a month ahead or no date does not")

    def test_no_events_at_all(self):
        card = self.card()
        self.assertEqual(card["summary"]["unused"], 3)
        self.assertTrue(all(r["cost"] is None for r in card["skills"]))
        md = (self.h.out / "SCORECARD.md").read_text(encoding="utf-8")
        self.assertIn("cost not measured", md)
        self.assertIn("Neither is measured yet", md)

    def test_skill_names_are_escaped_in_markdown(self):
        self.h.skill(".claude/skills", "pipe", frontmatter="name: a|b<i>\ndescription: d\n")
        self.write("usage", [use("a|b<i>", 1)])
        self.card()
        md = (self.h.out / "SCORECARD.md").read_text(encoding="utf-8")
        self.assertIn("a\\|b&lt;i&gt;", md)
        self.assertNotIn("<i>", md)

    def test_bad_days_is_a_usage_error(self):
        self.card("--days", "0", code=2)

    def test_the_usage_window_in_the_configuration_is_the_default_and_a_flag_wins(self):
        self.write("usage", [use("alpha", 1), use("alpha", 40)])
        self.assertEqual(self.card()["window"]["days"], 30)
        self.h.config({"usage": {"window_days": 60}})
        card = self.card()
        self.assertEqual(card["window"]["days"], 60)
        self.assertEqual(self.row(card, "alpha")["runs"], 2)
        self.assertEqual(self.card("--days", "30")["window"]["days"], 30)

    def test_output_never_names_the_home_folder(self):
        self.write("usage", [use("alpha", 1)])
        self.card()
        for name in ("scorecard.json", "SCORECARD.md"):
            self.assertNotIn(self.h.token, (self.h.out / name).read_text(encoding="utf-8"))
        self.assertNotIn(self.h.token, self.done.stdout.replace(str(self.h.out), ""))


class Trends(unittest.TestCase):
    """The Trends page's weekly series: runs per ISO week per catalogued skill, and how runs ended, from the events."""

    NOW = datetime(2026, 12, 16, 12, tzinfo=timezone.utc)  # a Wednesday in 2026-W51

    def test_weekly_runs_and_ends(self):
        from skill_hall.scorecard import build_trends
        catalog = {"skills": [{"name": "alpha"}, {"name": "beta"}, {"name": "idle"}]}
        uses = [{"ts": "2026-12-15T09:00:00Z", "skill": "alpha"}, {"ts": "2026-12-14T00:00:00Z", "skill": "kit:alpha"},
                {"ts": "2026-12-13T23:59:59Z", "skill": "beta"}, {"ts": "2026-12-01T10:00:00Z", "skill": "elsewhere"},
                {"ts": "2026-01-01T00:00:00Z", "skill": "alpha"}]
        ends = [{"ts": "2026-12-15T09:01:00Z", "skill": "alpha", "duration_ms": 60000, "outcome": "done",
                 "tool_failures": 2, "failed_tools": {"Bash": 2}},
                {"ts": "2026-12-14T00:00:30Z", "skill": "alpha", "duration_ms": 1000, "outcome": "interrupted"},
                {"ts": "2026-11-02T00:00:30Z", "skill": "beta", "duration_ms": 5000, "outcome": "api-error"}]
        t = build_trends(catalog, uses, ends, weeks=12, now=self.NOW)
        self.assertEqual(len(t["weeks"]), 12)
        self.assertEqual(t["weeks"][-1], {"week": "2026-W51", "start": "2026-12-14"})
        self.assertEqual(t["partial"], "2026-W51")
        self.assertEqual(t["since"], "2026-09-28T00:00:00Z")
        self.assertEqual(t["runs"]["alpha"][-1], 2, "a plugin's prefix is matched; the January run is outside")
        self.assertEqual(t["runs"]["beta"][-2], 1, "Sunday 23:59 belongs to the week before")
        self.assertNotIn("idle", t["runs"], "a skill with no run is left out, not listed as zeros")
        self.assertEqual(sum(t["other_runs"]), 1)
        self.assertEqual(t["events"], {"usage": 4, "end": 3})
        self.assertEqual(t["ends"]["ended"][-1], 2)
        self.assertEqual(t["ends"]["median_ms"][-1], 1000)
        self.assertIsNone(t["ends"]["median_ms"][-2], "a week with no ended run has no time, not zero")
        self.assertEqual(t["ends"]["runs_with_tool_failures"][-1], 1)
        self.assertEqual(t["ends"]["interrupted"][-1], 1)
        self.assertEqual(list(t["skill_ends"]), ["4", "12"], "only ranges the data covers")
        self.assertNotIn("beta", t["skill_ends"]["4"], "the beta run ended six weeks ago")
        self.assertEqual(t["skill_ends"]["12"]["beta"]["outcomes"]["api-error"], 1)
        self.assertEqual(t["skill_ends"]["4"]["alpha"]["failed_tools"], {"Bash": 2})
        self.assertEqual(json.loads(json.dumps(t)), t)

    def test_runs_by_model(self):
        from skill_hall.scorecard import build_trends
        catalog = {"skills": [{"name": "alpha"}, {"name": "beta"}]}
        uses = [{"ts": "2026-12-15T09:00:00Z", "skill": "alpha", "tool": "claude-code", "session": "s1"},
                {"ts": "2026-12-15T10:00:00Z", "skill": "beta", "tool": "claude-code", "session": "s1"},
                {"ts": "2026-12-08T10:00:00Z", "skill": "alpha", "tool": "claude-code", "session": "s2"},
                {"ts": "2026-12-15T11:00:00Z", "skill": "alpha", "tool": "codex", "session": "s3"},
                {"ts": "2026-12-15T11:00:00Z", "skill": "elsewhere", "tool": "claude-code", "session": "s2"},
                {"ts": "2026-12-15T12:00:00Z", "skill": "alpha", "tool": "claude-code"}]
        costs = [{"ts": "2026-12-15T09:00:05Z", "session": "s1", "model": "model-a", "skill": "alpha"},
                 {"ts": "2026-12-15T09:59:00Z", "session": "s1", "model": "model-b", "skill": None},
                 {"ts": "2026-12-15T10:00:30Z", "session": "s1", "model": "model-a", "skill": "beta"},
                 {"ts": "2026-12-08T10:00:01Z", "session": "s2", "model": "model-b"},
                 {"ts": "2026-12-15T11:00:01Z", "session": "s3", "model": None}]
        t = build_trends(catalog, uses, [], weeks=4, now=self.NOW, costs=costs)
        m = t["models"]
        self.assertEqual(list(m["by_model"]), ["model-a", "model-b"], "most runs first")
        self.assertEqual(m["by_model"]["model-a"]["runs"], {"alpha": [0, 0, 0, 1], "beta": [0, 0, 0, 1]},
                         "a request tied to the same skill wins over a nearer one that is not")
        self.assertEqual(m["by_model"]["model-b"]["runs"], {"alpha": [0, 0, 1, 0]})
        self.assertEqual(m["by_model"]["model-b"]["other_runs"], [0, 0, 0, 1], "a skill the catalog lacks keeps its model")
        self.assertEqual(m["by_model"]["model-b"]["total"], 2)
        self.assertEqual(m["no_model"], {"claude-code": 1, "codex": 1},
                         "a cost event without a model, or a run with no session, gives no model")
        self.assertEqual(json.loads(json.dumps(t)), t)

    def test_nothing_recorded(self):
        from skill_hall.scorecard import build_trends
        t = build_trends({"skills": [{"name": "alpha"}]}, [], [], now=self.NOW)
        self.assertEqual(len(t["weeks"]), 26)
        self.assertEqual(t["runs"], {})
        self.assertEqual(t["ends"]["median_ms"], [None] * 26)
        self.assertEqual(t["skill_ends"], {"4": {}, "12": {}, "26": {}})
        self.assertEqual(t["models"], {"by_model": {}, "no_model": {}})


if __name__ == "__main__":
    unittest.main()


class ServedTwins(unittest.TestCase):
    """A load that skill-hall serve recorded and the agent's hook recorded too is counted once."""

    SERVED = {"schema": "skill-use/0", "ts": "2026-12-17T04:57:28Z", "skill": "alpha", "skill_sha256": "a" * 64,
              "invoked_by": None, "tool": None, "session": None, "machine": "laptop", "via": "mcp"}
    HOOK = {"schema": "skill-use/0", "ts": "2026-12-17T04:57:28Z", "skill": "hub:alpha", "skill_sha256": None,
            "invoked_by": "model", "tool": "claude-code", "session": "848a35d77bbc7b4f"}

    def test_a_hook_event_at_the_same_time_is_the_same_load(self):
        from skill_hall.scorecard import without_served_twins
        out = without_served_twins([self.SERVED, self.HOOK])
        self.assertEqual(len(out), 1)
        self.assertEqual((out[0]["skill"], out[0]["via"], out[0]["invoked_by"], out[0]["session"]),
                         ("alpha", "mcp", "model", "848a35d77bbc7b4f"))

    def test_far_apart_or_unpaired_events_all_count(self):
        from skill_hall.scorecard import without_served_twins
        later = {**self.HOOK, "ts": "2026-12-17T04:58:28Z"}
        self.assertEqual(len(without_served_twins([self.SERVED, {**self.HOOK, "skill": "mcp:hub:alpha"}])), 1)
        self.assertEqual(len(without_served_twins([self.SERVED, later])), 2)
        self.assertEqual(len(without_served_twins([self.SERVED, self.HOOK, {**self.HOOK, "session": "1" * 16}])), 2)
        self.assertEqual(len(without_served_twins([self.SERVED, {**self.HOOK, "skill": "hub:beta"}])), 2)
        self.assertEqual(len(without_served_twins([self.HOOK, {**self.HOOK, "ts": "2026-12-17T04:57:29Z"}])), 2)
