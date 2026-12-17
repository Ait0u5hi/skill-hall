"""`skill-hall usage pull` (vendor.py) against recorded answers, and the scorecard's join of what it keeps.

The answers follow the shapes the vendors document: the Claude Analytics API reference's example for
GET /v1/organizations/analytics/skills, and GitHub's example schema for the Copilot organization-1-day report
(a JSON answer with download_links, then NDJSON records holding totals_by_skill). No test reaches the network.
"""

from __future__ import annotations

import json
import unittest
from datetime import date, datetime, timedelta, timezone
from urllib.parse import parse_qs, urlsplit

from catalog_fixtures import Home
from skill_hall import vendor
from skill_hall.vendor import VendorError, VendorUsageError, pull, read_vendor

TODAY = date(2026, 12, 17)
NOW = datetime(2026, 12, 17, 6, 0, tzinfo=timezone.utc)


def claude_row(name, invocations, users, sessions=1, conversations=0, **extra):
    """One AnalyticsSkillActivity as the API reference shows it."""
    return {"attributed_list_price": None, "chat_metrics": {"distinct_conversation_skill_used_count": conversations},
            "claude_code_metrics": {"distinct_session_skill_used_count": sessions},
            "cowork_metrics": {"distinct_session_skill_used_count": None}, "currency": None,
            "distinct_user_count": users, "enable_count": 4, "estimated_overage_spend": None,
            "invocation_count": invocations, "office_metrics": {}, "plugin_id": None, "share_status": "organization",
            "skill_display_name": name.title(), "skill_name": name, **extra}


class FakeHttp:
    """Answers by URL; records every request with its headers."""

    def __init__(self, routes):
        self.routes = routes
        self.calls = []

    def __call__(self, url, headers):
        self.calls.append((url, dict(headers)))
        for match, answer in self.routes:
            if match(url):
                return answer(url) if callable(answer) else answer
        return 404, b'{"message": "Not Found"}'


def body(obj) -> bytes:
    return json.dumps(obj).encode()


class ClaudePull(unittest.TestCase):
    def setUp(self):
        self.h = Home(self)
        self.state = self.h.home / "state"

    def test_pages_are_followed_and_kept_per_day(self):
        def answer(url):
            q = parse_qs(urlsplit(url).query)
            self.assertNotIn("group_by[]", q, "never per person")
            if "page" not in q:
                return 200, body({"data": [claude_row("alpha", 5, 2, sessions=3), claude_row("../etc", 9, 1)],
                                  "next_page": "p2"})
            return 200, body({"data": [claude_row("plug:beta", 1, 1, conversations=2)], "next_page": None})
        http = FakeHttp([(lambda u: u.startswith(vendor.CLAUDE_API), answer)])
        result = pull("claude", self.state, {"ANTHROPIC_ANALYTICS_KEY": "sk-test"}, 2, today=TODAY, fetch=http,
                      now=NOW)
        self.assertEqual([p.name for p in result.written], ["2026-12-15.json", "2026-12-16.json"],
                         "whole days ending yesterday")
        rec = json.loads(result.written[0].read_text())
        self.assertEqual(rec["schema"], "vendor-usage/0")
        self.assertEqual(rec["skills"]["alpha"], {"invocations": 5, "users": 2, "sessions": 3, "conversations": 0})
        self.assertEqual(rec["skills"]["plug:beta"]["conversations"], 2)
        self.assertEqual(rec["other"], 9, "a name that is not a skill name is counted, never kept")
        self.assertNotIn("../etc", result.written[0].read_text())
        self.assertTrue(rec["complete"])
        self.assertEqual(oct(result.written[0].stat().st_mode & 0o777), "0o600")
        self.assertEqual(len(http.calls), 4)
        self.assertEqual(http.calls[0][1]["x-api-key"], "sk-test")
        for path in result.written:
            self.assertNotIn("sk-test", path.read_text(), "the key is never written")

    def test_pulling_again_replaces_the_day(self):
        n = {"v": 1}
        http = FakeHttp([(lambda u: True, lambda u: (200, body({"data": [claude_row("alpha", n["v"], 1)],
                                                                  "next_page": None})))])
        pull("claude", self.state, {"ANTHROPIC_ANALYTICS_KEY": "k"}, 1, today=TODAY, fetch=http, now=NOW)
        n["v"] = 7
        pull("claude", self.state, {"ANTHROPIC_ANALYTICS_KEY": "k"}, 1, today=TODAY, fetch=http, now=NOW)
        recs = list(read_vendor(self.state))
        self.assertEqual(len(recs), 1)
        self.assertEqual(recs[0]["skills"]["alpha"]["invocations"], 7)

    def test_a_refused_key_and_a_missing_key_are_errors(self):
        with self.assertRaisesRegex(VendorError, "ANTHROPIC_ANALYTICS_KEY is not set"):
            pull("claude", self.state, {}, 1, today=TODAY)
        http = FakeHttp([(lambda u: True, (403, body({"error": {"message": "missing_scope"}})))])
        with self.assertRaisesRegex(VendorError, "HTTP 403.*read:analytics"):
            pull("claude", self.state, {"ANTHROPIC_ANALYTICS_KEY": "k"}, 1, today=TODAY, fetch=http, now=NOW)
        self.assertEqual(list(read_vendor(self.state)), [])

    def test_rate_limits_wait_and_try_again(self):
        answers = [(429, b"{}"), (200, body({"data": [], "next_page": None}))]
        waits = []
        http = FakeHttp([(lambda u: True, lambda u: answers.pop(0))])
        result = pull("claude", self.state, {"ANTHROPIC_ANALYTICS_KEY": "k"}, 1, today=TODAY, fetch=http, now=NOW,
                      sleep=waits.append)
        self.assertEqual(len(result.written), 1)
        self.assertEqual(waits, [vendor.RETRY_WAIT_S])

    def test_days_out_of_range_are_a_usage_error(self):
        for days in (0, vendor.MAX_DAYS + 1):
            with self.assertRaises(VendorUsageError):
                pull("claude", self.state, {"ANTHROPIC_ANALYTICS_KEY": "k"}, days, today=TODAY)
        with self.assertRaises(VendorUsageError):
            pull("gemini", self.state, {}, 1)


class CopilotPull(unittest.TestCase):
    def setUp(self):
        self.h = Home(self)
        self.state = self.h.home / "state"
        self.ndjson = "\n".join(json.dumps(r) for r in [
            {"day": "2026-12-16", "enterprise_id": "1", "organization_id": "2",
             "totals_by_skill": [{"skill": "alpha", "interaction_count": 4}, {"skill": "code-review",
                                                                            "interaction_count": 2},
                                 {"skill": "skills/beta/SKILL.md", "interaction_count": 1},
                                 {"skill": "other", "interaction_count": 6}]},
            {"day": "2026-12-16", "totals_by_skill": None},
        ]).encode() + b"\nnot json\n"

    def routes(self, report_status=200):
        report = "https://api.github.com/orgs/acme/copilot/metrics/reports/organization-1-day"
        link = "https://example.blob.core.windows.net/r/2026-12-16.ndjson?sig=abc"
        return FakeHttp([
            (lambda u: u.startswith(report) and "2026-12-16" in u,
             (report_status, body({"download_links": [link], "report_day": "2026-12-16"}))),
            (lambda u: u.startswith(report), (204, b"")),
            (lambda u: u == link, (200, self.ndjson)),
        ])

    def test_totals_by_skill_are_kept_and_the_token_stays_on_github(self):
        http = self.routes()
        result = pull("copilot", self.state, {"GH_TOKEN": "gh-tok"}, 2, org="acme", today=TODAY, fetch=http,
                      now=NOW)
        self.assertEqual([p.name for p in result.written], ["2026-12-16.json"])
        self.assertEqual(result.missing, [date(2026, 12, 15)], "204: no report for that day yet")
        rec = json.loads(result.written[0].read_text())
        self.assertEqual(rec["skills"], {"alpha": {"interactions": 4}, "code-review": {"interactions": 2}})
        self.assertEqual(rec["other"], 7, "'other' and a path-like name are counted, never kept")
        self.assertFalse(rec["complete"], "GitHub lists only the top 25")
        for url, headers in http.calls:
            if urlsplit(url).netloc == "api.github.com":
                self.assertEqual(headers["Authorization"], "Bearer gh-tok")
            else:
                self.assertNotIn("Authorization", headers, "a signed link is fetched without the token")

    def test_org_and_token_are_required(self):
        with self.assertRaises(VendorUsageError):
            pull("copilot", self.state, {"GH_TOKEN": "t"}, 1, today=TODAY)
        with self.assertRaises(VendorUsageError):
            pull("copilot", self.state, {"GH_TOKEN": "t"}, 1, org="acme/../x", today=TODAY)
        with self.assertRaisesRegex(VendorError, "GITHUB_TOKEN nor GH_TOKEN"):
            pull("copilot", self.state, {}, 1, org="acme", today=TODAY)

    def test_a_refused_token_names_the_permission(self):
        with self.assertRaisesRegex(VendorError, "HTTP 403.*Copilot metrics"):
            pull("copilot", self.state, {"GITHUB_TOKEN": "t"}, 2, org="acme", today=TODAY,
                 fetch=self.routes(report_status=403), now=NOW)


class Fetching(unittest.TestCase):
    def test_only_https_is_fetched(self):
        with self.assertRaisesRegex(VendorError, "not https"):
            vendor.http_fetch("http://example.com/x", {})

    def test_only_a_keyless_download_follows_redirects_and_only_to_https(self):
        seen = []

        def fake_get(url, headers):
            seen.append((url, dict(headers)))
            if url.startswith("http://"):
                raise VendorError("refusing a link that is not https")
            if url.endswith("/start"):
                return 302, b"", "https://files.example/final"
            if url.endswith("/plain"):
                return 302, b"", "http://files.example/final"
            return 200, b"data", None
        real = vendor._get
        vendor._get = fake_get
        self.addCleanup(setattr, vendor, "_get", real)
        self.assertEqual(vendor.http_fetch("https://dl.example/start", {}), (200, b"data"))
        self.assertEqual([h for _, h in seen], [{}, {}], "the followed request carries no key")
        self.assertEqual(vendor.http_fetch("https://api.example/start", {"Authorization": "x"}), (302, b""),
                         "a request with a key never follows a redirect")
        with self.assertRaisesRegex(VendorError, "not https"):
            vendor.http_fetch("https://dl.example/plain", {})


class ScorecardJoin(unittest.TestCase):
    def setUp(self):
        self.h = Home(self)
        for name in ("alpha", "beta", "gamma"):
            self.h.skill(".claude/skills", name)
        self.state = self.h.home / ".local" / "state" / "skill-hall"

    def day(self, source, days_ago, skills, complete=True, other=0):
        d = (datetime.now(timezone.utc) - timedelta(days=days_ago)).date().isoformat()
        folder = self.state / "vendor" / source
        folder.mkdir(parents=True, exist_ok=True)
        (folder / f"{d}.json").write_text(json.dumps({
            "schema": "vendor-usage/0", "source": source, "day": d, "pulled_at": "x", "complete": complete,
            "other": other, "skills": skills}))

    def card(self, *args):
        done = self.h.run("scorecard", "--out", str(self.h.out), *args)
        self.assertEqual(done.returncode, 0, done.stderr)
        return json.loads((self.h.out / "scorecard.json").read_text()), \
            (self.h.out / "SCORECARD.md").read_text()

    def row(self, card, name):
        return next(r for r in card["skills"] if r["name"] == name)

    def test_vendor_totals_sit_beside_the_hooks_counts(self):
        self.day("claude", 1, {"alpha": {"invocations": 5, "users": 2, "sessions": 3, "conversations": 0},
                               "plug:beta": {"invocations": 1, "users": 1, "sessions": 1, "conversations": 0},
                               "elsewhere": {"invocations": 4, "users": 1, "sessions": 1, "conversations": 0}})
        self.day("claude", 2, {"alpha": {"invocations": 2, "users": 4, "sessions": 1, "conversations": 1}})
        self.day("claude", 60, {"alpha": {"invocations": 100, "users": 9, "sessions": 9, "conversations": 0}})
        self.day("copilot", 1, {"alpha": {"interactions": 3}}, complete=False, other=6)
        card, md = self.card()
        alpha = self.row(card, "alpha")
        self.assertEqual(alpha["runs"], 0, "vendor counts are never added to the hooks' runs")
        self.assertEqual(alpha["vendor"]["claude"], {"invocations": 7, "peak_daily_users": 4, "sessions": 4,
                                                     "conversations": 1, "days_used": 2},
                         "inside the window only; users are the busiest day's, not a sum")
        self.assertEqual(alpha["vendor"]["copilot"], {"interactions": 3, "days_used": 1})
        self.assertEqual(self.row(card, "beta")["vendor"]["claude"]["invocations"], 1, "plugin prefix matches")
        gamma = self.row(card, "gamma")
        self.assertEqual(gamma["vendor"]["claude"]["invocations"], 0, "Claude lists every skill used: missing is 0")
        self.assertNotIn("copilot", gamma["vendor"], "Copilot lists only its top 25: missing is unmeasured")
        seen = card["sources"]["vendor"]
        self.assertEqual(seen["claude"]["days"], 2)
        self.assertEqual(seen["claude"]["uncatalogued"], 4)
        self.assertEqual(seen["copilot"]["other"], 6)
        self.assertNotIn("elsewhere", json.dumps(card))
        self.assertIn("## Use counted by the vendors", md)
        self.assertIn("| alpha | 7 | 4 | 4 | 3 |", md)

    def test_no_pull_means_no_vendor_section(self):
        card, md = self.card()
        self.assertIsNone(self.row(card, "alpha")["vendor"])
        self.assertEqual(card["sources"]["vendor"], {})
        self.assertNotIn("counted by the vendors", md)


if __name__ == "__main__":
    unittest.main()
