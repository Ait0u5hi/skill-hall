"""The team view (hub.py): machine keys kept as hashes, POST /api/events with a key and never from a browser, events
written again from their schema's fields with the key's machine name, and `hub push` sending each event once."""

from __future__ import annotations

import fcntl
import http.server
import json
import os
import subprocess
import sys
import tempfile
import threading
import time
import unittest
from pathlib import Path

from skill_hall import hub as hubmod
from skill_hall.hub import Hub, HubError, Keys, Pairings, claim, clean_event, join, joined, push, send
from skill_hall.usage import COST_SCHEMA, END_SCHEMA, SCHEMA, append_event, cost_dir, read_events, usage_dir
from skill_hall import server as srv
from test_ui_network import PASSWORD, _Served, chosen, request, session_of

USE = {"schema": SCHEMA, "ts": "2026-12-14T10:00:00Z", "skill": "alpha", "skill_sha256": "a" * 64,
       "invoked_by": "model", "tool": "claude-code", "session": "0123456789abcdef"}
END = {"schema": END_SCHEMA, "ts": "2026-12-14T10:01:00Z", "skill": "alpha", "started": "2026-12-14T10:00:00Z",
       "invoked_by": "model", "tool": "claude-code", "session": "0123456789abcdef", "outcome": "done",
       "duration_ms": 60000, "tool_failures": 1, "failed_tools": {"bash": 1}}
COST = {"schema": COST_SCHEMA, "ts": "2026-12-14T10:00:30Z", "skill": "alpha", "plugin": None, "tool": "claude-code",
        "model": "claude-x", "outcome": "ok", "status_code": None, "duration_ms": 900, "cost_usd": 0.0123,
        "input_tokens": 10, "output_tokens": 20, "cache_read_tokens": 0, "cache_creation_tokens": 0,
        "session": "0123456789abcdef"}


class Temp(unittest.TestCase):
    def setUp(self) -> None:
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)


class KeysTest(Temp):
    def test_a_key_is_shown_once_and_kept_as_a_hash_readable_by_this_user_only(self):
        keys = Keys(self.root / "hub-keys.json")
        key = keys.add("laptop-1")
        self.assertRegex(key, r"^shk_[0-9a-f]{64}$")
        text = keys.path.read_text()
        self.assertNotIn(key, text)
        self.assertNotIn(key[4:], text)
        self.assertEqual(keys.path.stat().st_mode & 0o777, 0o600)
        self.assertEqual(keys.machine_of(f"Bearer {key}"), "laptop-1")
        near = key[:-1] + ("1" if key.endswith("0") else "0")  # one character off, never the key itself
        for header in (None, key, f"Basic {key}", f"Bearer {near}", "Bearer shk_" + "0" * 64):
            self.assertIsNone(keys.machine_of(header), header)

    def test_a_new_key_replaces_the_old_and_revoke_stops_it(self):
        keys = Keys(self.root / "hub-keys.json")
        old = keys.add("laptop")
        new = keys.add("laptop")
        self.assertIsNone(keys.machine_of(f"Bearer {old}"))
        self.assertEqual(keys.machine_of(f"Bearer {new}"), "laptop")
        self.assertTrue(keys.revoke("laptop"))
        self.assertIsNone(keys.machine_of(f"Bearer {new}"))
        self.assertFalse(keys.revoke("laptop"))

    def test_a_change_waits_for_another_process_changing_the_keys(self):
        # `hub keys revoke` runs as its own process while the hub notes pushes. Each read-change-write must wait for
        # the other's, or a push noted at the same moment writes back the keys it read, revoked key included.
        keys = Keys(self.root / "hub-keys.json")
        keys.add("laptop")
        child = subprocess.Popen(
            [sys.executable, "-c", "import sys; from pathlib import Path; from skill_hall.hub import Keys; "
             "print(Keys(Path(sys.argv[1])).revoke('laptop'))", str(keys.path)],
            stdout=subprocess.PIPE, text=True)
        try:
            fd = os.open(keys.path.with_name(f".{keys.path.name}.lock"), os.O_RDWR | os.O_CREAT, 0o600)
        except BaseException:
            child.kill()
            raise
        try:
            fcntl.flock(fd, fcntl.LOCK_EX)  # taken before the child gets there, as the hub would hold it
            started = time.monotonic()
            done = threading.Thread(target=keys.note_push, args=("laptop", 1))
            done.start()
            time.sleep(2.0)
            self.assertIsNone(child.poll(), "the revoke waited for the lock")
            self.assertTrue(done.is_alive(), "the hub's own change waited too")
        finally:
            os.close(fd)
        done.join(10)
        out, _ = child.communicate(timeout=30)
        self.assertGreaterEqual(time.monotonic() - started, 2.0)
        self.assertFalse(done.is_alive())
        self.assertEqual(keys.read(), {}, "revoked, and not written back")
        self.assertEqual(out.strip(), "True")

    def test_bad_machine_names_are_refused(self):
        keys = Keys(self.root / "hub-keys.json")
        for name in ("", "Laptop", "-x", "a/b", "a b", "x" * 64, "../x"):
            with self.subTest(name=name), self.assertRaises(HubError):
                keys.add(name)


class CleanTest(unittest.TestCase):
    def test_each_schema_keeps_its_fields_and_gains_the_keys_machine(self):
        for given in (USE, END, COST):
            with self.subTest(schema=given["schema"]):
                out = clean_event({**given, "prompt": "secret words", "machine": "someone-else", "cwd": "/x"},
                                  "laptop")
                self.assertEqual(out["machine"], "laptop")
                self.assertNotIn("prompt", out)
                self.assertNotIn("cwd", out)
                self.assertEqual({k: v for k, v in out.items() if k != "machine"}, given)

    def test_bad_values_are_cleared_and_bad_events_dropped(self):
        out = clean_event({**USE, "session": "not hex!", "invoked_by": "root", "skill_sha256": "z"}, "m")
        self.assertEqual((out["session"], out["invoked_by"], out["skill_sha256"]), (None, None, None))
        out = clean_event({**END, "failed_tools": {"bash": 1, "a b": 2, "x": -1}, "duration_ms": "9"}, "m")
        self.assertEqual((out["failed_tools"], out["duration_ms"]), ({"bash": 1}, None))
        for given in ({**USE, "schema": "other/0"}, {**USE, "ts": "yesterday"}, {**USE, "skill": "../etc"},
                      {**USE, "ts": "2026-13-45T99:00:00Z"}, {**USE, "ts": USE["ts"] + "\n"},
                      [USE], "x", {**END, "skill": None}):
            self.assertIsNone(clean_event(given, "m"), given)


class Served(_Served):
    def setUp(self) -> None:
        super().setUp()
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.work = Path(tmp.name)

    def hub_server(self):
        server = self.serve(protected=True)
        self.state = self.work / "state"
        keys = Keys(self.work / "hub-keys.json")
        self.key = keys.add("laptop")
        server.hub = Hub(keys, self.state)
        return server

    def post_events(self, server, events, key=None, headers=None):
        body = json.dumps({"events": events}).encode()
        h = {"Content-Type": "application/json", **(headers or {})}
        if key is not False:
            h["Authorization"] = f"Bearer {key or self.key}"
        return request(server.port, "POST", "/api/events", headers=h, body=body)

    def test_events_with_the_key_land_under_the_keys_machine(self):
        server = self.hub_server()
        status, _, body = self.post_events(server, [USE, END, COST, {"schema": "nope", "ts": USE["ts"]}])
        self.assertEqual(status, 200, body)
        self.assertEqual(json.loads(body), {"machine": "laptop", "taken": 3, "dropped": 1})
        uses = list(read_events(usage_dir(self.state), SCHEMA))
        costs = list(read_events(cost_dir(self.state), COST_SCHEMA))
        self.assertEqual([e["machine"] for e in uses + costs], ["laptop", "laptop"])
        self.assertEqual(len(list(read_events(usage_dir(self.state), END_SCHEMA))), 1)
        session = session_of(self.sign_in(server)[1])
        listed = json.loads(request(server.port, "GET", "/api/machines", cookie=session)[2])["machines"]
        self.assertEqual((listed[0]["name"], listed[0]["events"]), ("laptop", 3))
        self.assertEqual(request(server.port, "GET", "/api/machines")[0], 401, "machines need a sign-in")

    def test_no_key_a_wrong_key_a_browser_or_a_get_is_refused(self):
        server = self.hub_server()
        self.assertEqual(self.post_events(server, [USE], key=False)[0], 401)
        self.assertEqual(self.post_events(server, [USE], key="shk_" + "0" * 64)[0], 401)
        self.assertEqual(self.post_events(server, [USE], headers={"Origin": "http://skills.example"})[0], 403)
        self.assertEqual(self.post_events(server, [USE], headers={"Cookie": "x=1"})[0], 403)
        self.assertEqual(self.post_events(server, [USE] * 2001)[0], 400)
        self.assertEqual(request(server.port, "GET", "/api/events")[0], 405)
        self.assertFalse(usage_dir(self.state).exists(), "nothing was written")

    def test_a_revoked_key_stops_at_once(self):
        server = self.hub_server()
        server.hub.keys.revoke("laptop")
        self.assertEqual(self.post_events(server, [USE])[0], 401)

    def test_a_server_that_is_not_a_hub_answers_404(self):
        server = self.serve(protected=True)
        self.assertEqual(request(server.port, "POST", "/api/events", body=b"{}",
                                 headers={"Content-Type": "application/json"})[0], 404)

    def test_push_sends_each_event_once_and_never_what_the_hub_itself_was_sent(self):
        server = self.hub_server()
        client = self.work / "client-state"
        for event in (USE, END):
            append_event(usage_dir(client), event, hubmod.datetime(2026, 12, 14))
        append_event(cost_dir(client), COST, hubmod.datetime(2026, 12, 14))
        append_event(usage_dir(client), {**USE, "machine": "elsewhere"}, hubmod.datetime(2026, 12, 14))
        url = f"http://127.0.0.1:{server.port}/"

        def to_test_server(u, key, body):  # the real sender, with the Host header the test server expects
            return send(u, key, body)
        self.assertEqual(push(client, url, self.key, to_test_server), (3, 0))
        self.assertEqual(push(client, url, self.key, to_test_server), (0, 0), "nothing new")
        append_event(usage_dir(client), {**USE, "ts": "2026-12-14T11:00:00Z"}, hubmod.datetime(2026, 12, 14))
        self.assertEqual(push(client, url, self.key, to_test_server), (1, 0))
        self.assertEqual(len(list(read_events(usage_dir(self.state), SCHEMA))), 2)

    def test_join_checks_against_a_real_hub_and_an_empty_check_is_not_a_push(self):
        server = self.hub_server()
        url = f"http://127.0.0.1:{server.port}/"
        config = self.work / "cfg" / "config.yaml"
        self.assertEqual(join(config, url, self.key), "laptop")
        listed = server.hub.keys.listing()[0]
        self.assertEqual((listed["last_push"], listed["events"]), (None, 0), "joining is not a push")
        server.hub.keys.revoke("laptop")
        with self.assertRaises(HubError) as caught:
            join(self.work / "other" / "config.yaml", url, self.key)
        self.assertIn("does not take this key", str(caught.exception))
        plain = self.serve(protected=True)
        with self.assertRaises(HubError) as caught:
            join(self.work / "other" / "config.yaml", f"http://127.0.0.1:{plain.port}/", self.key)
        self.assertIn("is not a hub", str(caught.exception))

    def test_a_failed_push_is_sent_again_next_time(self):
        client = self.work / "client-state"
        append_event(usage_dir(client), USE, hubmod.datetime(2026, 12, 14))
        with self.assertRaises(HubError):
            push(client, "http://x/", "k", lambda u, k, b: (401, {"error": "no"}))
        sent = []
        push(client, "http://x/", "k", lambda u, k, b: (sent.append(b), (200, {"taken": 1}))[1])
        self.assertEqual(len(sent), 1)


    def test_a_large_backlog_goes_in_posts_the_hub_takes(self):
        # 2,000 snags with long escaped fields once made one body of megabytes: the hub refused it (413) and the
        # push was stuck on it for good. Each post now stays under the hub's body limit, and one event too large to
        # send alone is skipped, not retried forever.
        client = self.work / "client-state"
        snag = {"schema": "snag/0", "ts": "2026-12-14T10:00:00Z", "id": "0123456789abcdef", "skill": "alpha",
                "skill_sha256": None, "tool": "claude-code", **{f: "\u00e9" * 490 for f in ("tried", "expected", "got", "fix")}}
        for _ in range(400):
            append_event(hubmod.snags_dir(client), snag, hubmod.datetime(2026, 12, 14))
        append_event(usage_dir(client), {**USE, "skill": "x" * 100, "junk": "y" * hubmod.EVENTS_BODY_LIMIT},
                     hubmod.datetime(2026, 12, 14))
        append_event(usage_dir(client), USE, hubmod.datetime(2026, 12, 14))
        sizes = []

        def hub(u, k, body):
            sizes.append(len(body))
            if len(body) > hubmod.EVENTS_BODY_LIMIT:
                return 413, {"error": "too large"}
            return 200, {"taken": len(json.loads(body)["events"])}
        self.assertEqual(push(client, "http://x/", "k", hub, snags=True), (401, 1))
        self.assertGreater(len(sizes), 2)
        self.assertLessEqual(max(sizes), hubmod.EVENTS_BODY_LIMIT)
        self.assertEqual(push(client, "http://x/", "k", hub, snags=True), (0, 0), "nothing left to send")

    def test_an_answer_that_is_not_an_object_is_a_hub_error(self):
        client = self.work / "client-state"
        append_event(usage_dir(client), USE, hubmod.datetime(2026, 12, 14))
        with self.assertRaises(HubError):
            push(client, "http://x/", "k", lambda u, k, b: (502, ["not", "an", "object"]))


class PairingsTest(unittest.TestCase):
    def setUp(self) -> None:
        self.now = 1000.0
        self.pairings = Pairings(lambda: self.now)

    def test_a_code_works_once_for_its_name_and_reads_as_typed(self):
        code, seconds, made = self.pairings.make("laptop")
        self.assertRegex(made, r"^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$")
        self.assertRegex(code, r"^[2-9A-HJKMNP-TV-Z]{4}-[2-9A-HJKMNP-TV-Z]{4}$")
        self.assertEqual(seconds, 600)
        self.assertEqual(self.pairings.waiting(), [{"name": "laptop", "seconds_left": 600, "made": made}])
        self.assertEqual(self.pairings.take(" " + code.lower().replace("-", " ") + " "), "laptop")
        self.assertIsNone(self.pairings.take(code), "used")
        self.assertEqual(self.pairings.waiting(), [])

    def test_a_code_ends_after_ten_minutes_and_a_new_one_replaces_the_old(self):
        old, _, _ = self.pairings.make("laptop")
        new, _, _ = self.pairings.make("laptop")
        self.assertIsNone(self.pairings.take(old), "a new code for the name ends the old one")
        self.now += 601
        self.assertIsNone(self.pairings.take(new), "expired")

    def test_a_malformed_code_is_simply_wrong(self):
        code, _, _ = self.pairings.make("laptop")
        for given in ("é" * 8, "2222", "22222222x", "", "0O1IL0O1"):
            with self.subTest(given=given):
                self.assertIsNone(self.pairings.take(given))
        self.assertEqual(self.pairings.take(code), "laptop", "wrong codes do not end a right one")

    def test_a_bad_name_is_refused(self):
        for name in ("", "Laptop", "-x", "a b", "x" * 64):
            with self.subTest(name=name), self.assertRaises(HubError):
                self.pairings.make(name)


class PairServed(Served):
    def admin(self, server):
        return session_of(self.sign_in(server)[1])

    def make_code(self, server, session, name="laptop", headers=None):
        body = json.dumps({"name": name}).encode()
        return request(server.port, "POST", "/api/machines/pair", cookie=session, body=body, headers={
            "Content-Type": "application/json", "Origin": "http://skills.example", **(headers or {})})

    def poster(self, server):
        def to_test_server(url, body):
            return hubmod._post_pair(url, body)
        return to_test_server

    def test_a_code_made_on_the_page_joins_a_machine_that_shows_at_once(self):
        server = self.hub_server()
        session = self.admin(server)
        status, _, body = self.make_code(server, session, "desk")
        self.assertEqual(status, 200, body)
        code = json.loads(body)["code"]
        self.assertFalse(json.loads(body)["replaces"])
        self.assertTrue(json.loads(self.make_code(server, session, "laptop")[2])["replaces"], "laptop has a key")
        listed = json.loads(request(server.port, "GET", "/api/machines", cookie=session)[2])
        self.assertEqual(listed["waiting"][0]["name"], "desk")
        url = f"http://127.0.0.1:{server.port}/"
        machine, key = claim(url, code, self.poster(server))
        self.assertEqual(machine, "desk")
        self.assertEqual(join(self.work / "cfg" / "config.yaml", url, key), "desk")
        desk = next(m for m in server.hub.keys.listing() if m["name"] == "desk")
        self.assertIsNotNone(desk["last_seen"], "the join's check-in shows the machine")
        self.assertEqual((desk["last_push"], desk["events"]), (None, 0), "joining is not a push")
        with self.assertRaises(HubError) as caught:
            claim(url, code, self.poster(server))
        self.assertIn("wrong, used or older", str(caught.exception))

    def test_only_a_signed_in_admin_makes_a_code_and_only_from_the_page(self):
        server = self.hub_server()
        self.assertEqual(self.make_code(server, None)[0], 401)
        session = self.admin(server)
        self.assertEqual(self.make_code(server, session, headers={"Origin": "http://elsewhere.example"})[0], 403)
        self.assertEqual(self.make_code(server, session, name="Bad Name")[0], 400)
        self.assertIn("/api/machines/pair", srv.ADMIN_PATHS)
        invite = request(server.port, "POST", "/api/accounts/invite", cookie=session, body=b'{"role": "editor"}',
                         headers={"Content-Type": "application/json", "Origin": "http://skills.example"})
        self.assertEqual(invite[0], 200, invite[2])
        link_code = json.loads(invite[2])["link"].rsplit("=", 1)[1]
        ed = chosen(link_code, PASSWORD)
        ed["name"] = "ed"
        accepted = request(server.port, "POST", "/api/accept", body=json.dumps(ed).encode(),
            headers={"Content-Type": "application/json", "Origin": "http://skills.example"})
        self.assertEqual(accepted[0], 200, accepted[2])
        editor = session_of(accepted[1])
        self.assertEqual(self.make_code(server, editor)[0], 403, "an editor makes no code")
        self.assertEqual(json.loads(request(server.port, "GET", "/api/machines", cookie=editor)[2])["waiting"], [],
                         "nor sees which are waiting")

    def test_the_pair_route_refuses_a_browser_a_get_and_too_many_tries(self):
        server = self.hub_server()
        code, _, _ = server.pairings.make("desk")
        h = {"Content-Type": "application/json"}
        body = json.dumps({"code": code}).encode()
        for extra in ({"Origin": f"http://127.0.0.1:{server.port}"}, {"Cookie": "x=1"}):
            with self.subTest(extra=extra):
                status, _, said = request(server.port, "POST", "/api/pair", body=body, headers={**h, **extra},
                                          host=f"127.0.0.1:{server.port}")
                self.assertEqual(status, 403)
                self.assertIn(b"not from a browser", said)
        self.assertEqual(server.pairings.waiting()[0]["name"], "desk", "a refused browser did not spend the code")
        self.assertEqual(request(server.port, "GET", "/api/pair")[0], 405)
        wrong = json.dumps({"code": "2222-2222"}).encode()
        statuses = [request(server.port, "POST", "/api/pair", body=wrong, headers=h)[0] for _ in range(11)]
        self.assertEqual(statuses[:10], [403] * 10)
        self.assertEqual(statuses[-1], 429, "ten tries a minute from one address")

    def test_a_server_that_is_not_a_hub_makes_no_code(self):
        server = self.serve(protected=True)
        self.assertEqual(self.make_code(server, self.admin(server))[0], 404)
        self.assertEqual(request(server.port, "POST", "/api/pair", body=b"{}",
                                 headers={"Content-Type": "application/json"})[0], 404)


class JoinTest(Temp):
    def test_join_keeps_the_address_and_key_privately_and_the_variables_win(self):
        config = self.root / "cfg" / "config.yaml"
        key = "shk_" + "1" * 64
        self.assertIsNone(join(config, "http://hub.example:8765", key, verify=False))
        self.assertEqual(joined(config, {}), ("http://hub.example:8765/", key))
        for name in ("hub.json", "hub-key"):
            self.assertEqual((config.parent / name).stat().st_mode & 0o777, 0o600)
        self.assertEqual(joined(config, {"SKILL_HALL_HUB_URL": "https://other.example/", "SKILL_HALL_HUB_KEY": "k"}),
                         ("https://other.example/", "k"))
        for url, k in (("ftp://x", key), ("http://x", "nope")):
            with self.assertRaises(HubError):
                join(config, url, k, verify=False)
        with self.assertRaises(HubError):
            joined(self.root / "none" / "config.yaml", {})

    def test_join_asks_the_hub_and_keeps_nothing_it_refuses(self):
        config = self.root / "cfg" / "config.yaml"
        key = "shk_" + "2" * 64
        sent = []

        def hub(url, k, body):
            sent.append((url, k, json.loads(body)))
            return 200, {"machine": "laptop-2", "taken": 0, "dropped": 0}
        self.assertEqual(join(config, "http://hub.example:8765", key, sender=hub), "laptop-2")
        self.assertEqual(sent, [("http://hub.example:8765/", key, {"events": []})])
        self.assertEqual(joined(config, {}), ("http://hub.example:8765/", key))

        fresh = self.root / "fresh" / "config.yaml"
        not_a_hub = {"error": "this skill-hall ui is not a hub: start it with --host"}
        cases = ((lambda u, k, b: (401, {"error": "no"}), "does not take this key"),
                 (lambda u, k, b: (404, not_a_hub), "not a hub"),
                 (lambda u, k, b: (404, {}), "not a skill-hall hub"),
                 (lambda u, k, b: (200, {"ok": True}), "not a skill-hall hub"),
                 (lambda u, k, b: (_ for _ in ()).throw(ConnectionRefusedError("refused")), "could not reach"))
        for sender, words in cases:
            with self.assertRaises(HubError) as caught:
                join(fresh, "http://wrong.example/", key, sender=sender)
            self.assertIn(words, str(caught.exception))
            self.assertFalse((fresh.parent / "hub.json").exists())
            self.assertFalse((fresh.parent / "hub-key").exists())


if __name__ == "__main__":
    unittest.main()


class NoRedirectTest(unittest.TestCase):
    def test_send_never_takes_the_key_to_the_address_a_redirect_names(self):
        seen: list = []

        class Elsewhere(http.server.BaseHTTPRequestHandler):
            def log_message(self, *args) -> None:
                pass

            def do_GET(self) -> None:
                seen.append(self.headers.get("Authorization"))
                self.send_response(200)
                self.send_header("Content-Length", "2")
                self.end_headers()
                self.wfile.write(b"{}")

            do_POST = do_GET

        class Hub(http.server.BaseHTTPRequestHandler):
            def log_message(self, *args) -> None:
                pass

            def do_POST(self) -> None:
                self.send_response(302)
                self.send_header("Location", f"http://localhost:{other.server_address[1]}/x")
                self.send_header("Content-Length", "0")
                self.end_headers()

        servers = [http.server.HTTPServer(("127.0.0.1", 0), handler) for handler in (Elsewhere, Hub)]
        other, first = servers
        for server in servers:
            threading.Thread(target=server.serve_forever, daemon=True).start()
            self.addCleanup(server.server_close)
            self.addCleanup(server.shutdown)
        status, _ = send(f"http://127.0.0.1:{first.server_address[1]}/", "k" * 40, b'{"events": []}')
        self.assertEqual(status, 302)
        self.assertEqual(seen, [], "the other address was never asked, so it never saw the key")
