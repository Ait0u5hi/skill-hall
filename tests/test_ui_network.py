"""`skill-hall ui --host` (ADR 0008, amended 2026-12-13, after agent-workroom's decisions.md entry 12; accounts from
the shared sign-in gate since 2026-12-18): any address but 127.0.0.1 is behind accounts, each password kept only as an
Argon2id hash in agent-workroom's format. With none yet the start prints a one-time setup link, and the browser that
opens it makes the first account, an admin. A page password set before accounts becomes that admin. Other browsers get
a sign-in page and a session cookie; this user's own browser on this machine needs none. Wrong passwords and codes: 5 a
minute or 30 an hour. POST is taken only on the sign-in endpoints, the write actions and the admin's account changes,
as small JSON from the page's own origin."""

from __future__ import annotations

import argparse
import http.client
import ipaddress
import json
import os
import re
import shutil
import signal
import stat
import subprocess
import sys
import tempfile
import threading
import unittest
from pathlib import Path
from unittest import mock

from catalog_fixtures import Home, clean_env
from skill_hall.cli import ui as cli_ui
from skill_hall import server as srv
from skill_hall.config import ConfigError, load_config
from skill_hall.gate import app_gate as gate
from skill_hall.gate.app_gate import check_password, hash_password, password_problem
from skill_hall.server import UiServer, peer_kind, same_user_peer, socket_owner


def write_password(path: Path, typed: str) -> None:
    """A page password as skill-hall kept it before accounts: one Argon2id hash in a 0600 file. The server makes it
    the first admin account, named admin."""
    path.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
    path.write_text(hash_password(typed) + "\n", encoding="ascii")
    path.chmod(0o600)


def stored_of(path: Path, name: str = "admin") -> str:
    """The hash an account keeps, read from the accounts file beside the old page password's."""
    import sqlite3
    with sqlite3.connect(path.parent / srv.ACCOUNTS_DB) as db:
        return db.execute("SELECT password FROM accounts WHERE name = ?", (name,)).fetchone()[0]

PASSWORD = "correct horse battery"
ELSEWHERE = "skills.example"
WORKROOM_HASH_TAIL = "ghdwEymwUaksPmufDqtlyA$Y9nu894hJKRzsp5+3XsrncHBZlbuUPiConkPs9y2o5E"  # a Host that is not 127.0.0.1 or localhost: never this user's own browser


class Clock:
    def __init__(self) -> None:
        self.now = 1_800_000_000.0

    def __call__(self) -> float:
        return self.now


class _ClassCleanups:
    def __init__(self, cls) -> None:
        self.cls = cls

    def addCleanup(self, function, *args, **kwargs) -> None:
        self.cls.addClassCleanup(function, *args, **kwargs)


def _bundle(cls) -> tuple:
    cls.h = Home(_ClassCleanups(cls))
    cls.h.skill("src", "alpha")
    cls.h.config({"sources": ["~/src"]})
    out = cls.h.root / "bundle"
    done = cls.h.run("site", "--out", str(out))
    if done.returncode != 0:
        raise AssertionError(f"site failed: {done.stderr}")
    return out, json.loads((out / "manifest.json").read_text(encoding="utf-8"))["files"]


def request(port: int, method: str, path: str, host: str | None = None, headers: dict | None = None,
            body: bytes | None = None, cookie: str | None = None, timeout: float = 10):
    conn = http.client.HTTPConnection("127.0.0.1", port, timeout=timeout)
    try:
        conn.putrequest(method, path, skip_host=True, skip_accept_encoding=True)
        conn.putheader("Host", host or ELSEWHERE)
        if cookie:
            conn.putheader("Cookie", f"{srv.COOKIE}={cookie}")
        for key, value in (headers or {}).items():
            conn.putheader(key, value)
        if body is not None:
            conn.putheader("Content-Length", str(len(body)))
        conn.endheaders(body)
        resp = conn.getresponse()
        return resp.status, resp.headers, resp.read()
    finally:
        conn.close()


def post(port: int, path: str, value, host: str | None = None, headers: dict | None = None):
    host = host or ELSEWHERE
    return request(port, "POST", path, host=host, body=json.dumps(value).encode(),
                   headers={"Content-Type": "application/json", "Origin": f"http://{host}", **(headers or {})})


def chosen(code: str, typed: str) -> dict:
    """The body of a setup request: the first account, named admin."""
    return dict(code=code, name="admin", password=typed)


def given(typed: str) -> dict:
    """The body of a sign-in request, as the admin."""
    return dict(name="admin", password=typed)


def as_account(name: str, typed: str = PASSWORD) -> dict:
    """A name and a password, as the sign-in and invite bodies carry them."""
    return dict(name=name, password=typed)


def session_of(headers) -> str:
    m = re.match(rf"^{srv.COOKIE}=([0-9a-f]+);", headers["Set-Cookie"] or "")
    assert m, headers["Set-Cookie"]
    return m.group(1)


class Passwords(unittest.TestCase):
    def test_a_hash_is_argon2id_with_workrooms_settings_and_checks_its_own_password_only(self):
        stored = hash_password(PASSWORD)
        self.assertRegex(stored, r"^\$argon2id\$v=19\$m=19456,t=2,p=1\$[A-Za-z0-9+/]{22}\$[A-Za-z0-9+/]{43}$")
        self.assertNotIn(PASSWORD, stored)
        self.assertTrue(check_password(stored, PASSWORD))
        self.assertFalse(check_password(stored, PASSWORD + "x"))
        self.assertNotEqual(stored, hash_password(PASSWORD), "each hash has its own salt")

    def test_a_hash_made_by_agent_workroom_checks_here(self):
        # `workroom password set` (agent-workroom e6fa77d, Rust argon2 0.6.0) with the password below.
        stored = ("$argon2id$v=19$m=19456,t=2,p=1$" + WORKROOM_HASH_TAIL)
        self.assertTrue(check_password(stored, PASSWORD))
        self.assertFalse(check_password(stored, "another password"))

    def test_a_malformed_old_or_extreme_hash_checks_nothing_and_counts_as_no_password(self):
        good = hash_password(PASSWORD)
        scrypt = "scrypt$16384$8$1$c2FsdHNhbHRzYWx0c2FsdA==$a2V5a2V5a2V5a2V5a2V5a2V5a2V5a2V5a2V5a2V5a2U="
        for stored in ("", "plain", scrypt, good.replace("argon2id", "argon2i"), good.replace("m=19456", "m=4194304"),
                       good.replace("t=2", "t=99"), good[:-6] + "!!!!!!"):
            with self.subTest(stored=stored):
                self.assertFalse(check_password(stored, PASSWORD))

    def test_a_short_or_multi_line_password_is_refused(self):
        self.assertIsNone(password_problem(PASSWORD))
        self.assertIn("at least 15", password_problem("short"))
        self.assertIn("one line", password_problem("twelve chars\nmore"))

    def test_a_server_without_a_password_file_is_refused(self):
        for host in ("127.0.0.1", "localhost"):
            with self.assertRaises(ValueError):
                UiServer(port=0, host=host)


class _Served(unittest.TestCase):
    """A real bundle served on another address than 127.0.0.1 ("localhost" here, so the test needs no network). Every
    request is addressed to ELSEWHERE and peer_kind says another machine, so each one needs the sign-in, unless a test says so."""

    @classmethod
    def setUpClass(cls) -> None:
        cls.out, cls.manifest = _bundle(cls)

    def setUp(self) -> None:
        self.folder = Path(tempfile.mkdtemp(prefix="skill-hall-pw-"))
        self.addCleanup(shutil.rmtree, self.folder, True)
        self.file = self.folder / "page-password"
        self.clock = Clock()

    def serve(self, protected: bool, **kwargs) -> UiServer:
        server = UiServer(self.out, self.manifest, port=0, host="localhost", password_path=self.file,
                          clock=self.clock, **kwargs)
        if protected and not server.accounts.has_accounts():  # the first admin, as `ui password set` makes it
            server.accounts.set_up(server.accounts.open_setup(), "admin", PASSWORD)
            server.setup_code = None
        server.peer_kind = lambda peer, here: "away"
        server.start()
        self.addCleanup(server.server_close)
        self.addCleanup(server.shutdown)
        return server

    def sign_in(self, server: UiServer, typed: str = PASSWORD, **kwargs):
        return post(server.port, "/api/signin", given(typed), **kwargs)


def _ip(*parts: int) -> str:
    """An address from a private range, joined here so the public-text check does not read it as a real one."""
    return ".".join(map(str, parts))


LAN = _ip(192, 168, 1, 20)


class FirstAccountWindow(_Served):
    """For ui.first_account_minutes after serving begins, a browser on the local network makes the first account from
    the sign-in page itself, with no setup link; outside that window, address, name or with a proxy header, only the
    code does. The test browser is on 127.0.0.1, which is not let in (a tunnel or proxy on the machine looks like
    that), so the requests through the server count loopback as the local network here, with the Host a LAN address."""

    def setUp(self) -> None:
        super().setUp()
        patcher = mock.patch.object(srv, "LOCAL_NETWORKS", srv.LOCAL_NETWORKS + (ipaddress.ip_network("127.0.0.0/8"),))
        patcher.start()
        self.addCleanup(patcher.stop)

    def state(self, server: UiServer, host: str = LAN, **kwargs) -> dict:
        return json.loads(request(server.port, "GET", "/api/signin", host=host, **kwargs)[2])

    def first(self, server: UiServer, host: str = LAN, **kwargs):
        body = chosen("", PASSWORD)
        del body["code"]  # the page's own form sends none
        return post(server.port, "/api/setup", body, host=host, **kwargs)

    def test_in_the_window_the_page_offers_and_makes_the_first_account_without_a_code(self):
        server = self.serve(protected=False, first_account_minutes=15)
        self.assertEqual(self.state(server)["first_account_minutes_left"], 15)
        status, headers, body = self.first(server)
        self.assertEqual(status, 200, body)
        self.assertTrue(server.accounts.has_accounts())
        self.assertIsNone(server.setup_code, "the printed link is spent with it")
        self.assertEqual(self.state(server, cookie=session_of(headers))["role"], "admin")
        self.assertNotIn("first_account_minutes_left", self.state(server))
        self.assertEqual(self.first(server)[0], 409, "one first account only")

    def test_the_window_closes_with_time(self):
        server = self.serve(protected=False, first_account_minutes=15)
        self.clock.now += 14 * 60 + 30
        self.assertEqual(self.state(server)["first_account_minutes_left"], 1)
        self.clock.now += 31
        self.assertNotIn("first_account_minutes_left", self.state(server))
        self.assertEqual(self.first(server)[0], 403)
        self.assertFalse(server.accounts.has_accounts())
        self.assertEqual(post(server.port, "/api/setup", chosen(server.setup_code, PASSWORD))[0], 200,
                         "the printed link still works after the window")

    def test_a_clock_set_back_does_not_stretch_it(self):
        server = self.serve(protected=False, first_account_minutes=15)
        self.clock.now -= 3600
        self.assertNotIn("first_account_minutes_left", self.state(server))

    def test_off_by_default_and_with_zero_minutes(self):
        for kwargs in ({}, {"first_account_minutes": 0}):
            with self.subTest(**kwargs):
                server = self.serve(protected=False, **kwargs)
                self.assertNotIn("first_account_minutes_left", self.state(server))
                self.assertEqual(self.first(server)[0], 403)
                self.assertFalse(server.accounts.has_accounts())

    def test_a_proxy_header_closes_it(self):
        server = self.serve(protected=False, first_account_minutes=15)
        for header in srv.RELAYED_HEADERS:
            with self.subTest(header=header):
                self.assertNotIn("first_account_minutes_left", self.state(server, headers={header: LAN}))
                self.assertNotEqual(self.first(server, headers={header: LAN})[0], 200)
        self.assertFalse(server.accounts.has_accounts())

    def test_a_name_that_is_not_this_machines_closes_it(self):
        server = self.serve(protected=False, first_account_minutes=15)
        for host in (ELSEWHERE, f"{ELSEWHERE}:{server.port}", "rebind.attacker.example"):
            with self.subTest(host=host):
                self.assertNotIn("first_account_minutes_left", self.state(server, host=host))
                self.assertEqual(self.first(server, host=host)[0], 403)
        self.assertFalse(server.accounts.has_accounts())
        self.assertEqual(self.first(server, host=f"localhost:{server.port}")[0], 200, "this machine's own name")

    def test_a_loopback_peer_is_not_the_local_network(self):
        server = UiServer(self.out, self.manifest, port=0, host="localhost", password_path=self.file,
                          clock=self.clock, first_account_minutes=15)
        self.addCleanup(server.server_close)
        with mock.patch.object(srv, "LOCAL_NETWORKS", srv.LOCAL_NETWORKS[:6]):
            for ip in ("127.0.0.1", "::1", "::ffff:127.0.0.1"):
                with self.subTest(ip=ip):
                    self.assertEqual(server.first_account_left(ip, False, LAN), 0)

    def test_only_local_network_addresses_are_offered_it(self):
        server = UiServer(self.out, self.manifest, port=0, host="localhost", password_path=self.file,
                          clock=self.clock, first_account_minutes=15)
        self.addCleanup(server.server_close)
        for ip in (_ip(10, 1, 2, 3), _ip(172, 16, 0, 9), LAN, "169.254.3.4", "fd00::5", "fe80::1%eth0", "::ffff:" + LAN):
            with self.subTest(ip=ip):
                self.assertGreater(server.first_account_left(ip, False, LAN), 0)
        for ip in ("8.8.8.8", "1.1.1.1", "2001:4860::8888", "::ffff:8.8.8.8", "100.64.0.1", "2001:0:4136:e378::1",
                   "192.0.2.7", "not an ip", ""):
            with self.subTest(ip=ip):
                self.assertEqual(server.first_account_left(ip, False, LAN), 0)
        self.assertEqual(server.first_account_left(LAN, True, LAN), 0, "a proxy header")
        self.assertEqual(server.first_account_left(LAN, False, "evil.example"), 0, "a name not this machine's")
        for host in (LAN, f"{LAN}:8765", "[fd00::5]:8765", "localhost:8765"):
            with self.subTest(host=host):
                self.assertTrue(server.own_host(host))

    def test_the_minutes_come_from_the_configuration_file(self):
        home = Path(tempfile.mkdtemp(prefix="skill-hall-cfg-"))
        self.addCleanup(shutil.rmtree, home, True)
        file = home / "config.yaml"
        file.write_text("sources: []\n", encoding="utf-8")
        self.assertEqual(load_config(file, home).ui_first_account_minutes, 15)
        for given, want in (("0", 0), ("30", 30), ("1440", 1440)):
            file.write_text(f"sources: []\nui:\n  first_account_minutes: {given}\n", encoding="utf-8")
            self.assertEqual(load_config(file, home).ui_first_account_minutes, want)
        for given in ("-1", "1441", "true", "'15'", "1.5"):
            with self.subTest(given=given):
                file.write_text(f"sources: []\nui:\n  first_account_minutes: {given}\n", encoding="utf-8")
                with self.assertRaises(ConfigError):
                    load_config(file, home)

    def test_an_https_public_address_means_a_proxy_in_front_so_it_stays_closed(self):
        server = self.serve(protected=False, first_account_minutes=15, public_url="https://skills.example")
        self.assertNotIn("first_account_minutes_left", self.state(server))
        self.assertEqual(self.first(server)[0], 403)
        self.assertTrue(server.setup_url.startswith("https://skills.example/#setup="), server.setup_url)


class SetupLink(_Served):
    def test_with_no_password_the_start_has_a_setup_link_whose_code_rides_in_the_fragment(self):
        server = self.serve(protected=False)
        self.assertRegex(server.setup_url, rf"^http://localhost:{server.port}/#setup=[0-9a-f]{{32}}$")
        self.assertIsNone(self.serve(protected=True).setup_url, "a password set: no setup link")

    def test_before_setup_only_the_setup_page_and_what_it_needs_are_served(self):
        server = self.serve(protected=False)
        status, headers, body = request(server.port, "GET", "/")
        self.assertEqual(status, 200)
        self.assertIn(b'id="setup"', body)
        self.assertTrue(headers["Content-Security-Policy"].startswith("default-src 'none'"))
        for path in ("/signin.js", "/signin.css"):
            self.assertEqual(request(server.port, "GET", path)[0], 200)
        status, _, body = request(server.port, "GET", "/api/signin")
        self.assertEqual(json.loads(body), {"password_set": False, "signed_in": False, "name": None, "role": None, "passkeys": False, "org_login": False})
        for path in ("/catalog.json", "/app.js", "/api/anything"):
            with self.subTest(path=path):
                status, _, body = request(server.port, "GET", path)
                self.assertEqual(status, 401)
                self.assertIn(b"setup link", body)
                self.assertNotIn(b"alpha", body)
        self.assertEqual(self.sign_in(server)[0], 409, "no password to sign in with yet")

    def test_the_right_code_chooses_the_password_once_and_signs_this_browser_in(self):
        server = self.serve(protected=False)
        code = server.setup_code
        status, _, body = post(server.port, "/api/setup", chosen(code, "short"))
        self.assertEqual(status, 400, "a short password keeps the code")
        self.assertIn(b"at least 15", body)
        self.assertFalse(server.accounts.has_accounts())
        status, headers, body = post(server.port, "/api/setup", chosen(code, PASSWORD))
        self.assertEqual(status, 200)
        self.assertEqual(len(json.loads(body)["backup_codes"]), 10, "the first account's backup codes, shown once")
        self.assertTrue(check_password(stored_of(self.file), PASSWORD))
        self.assertNotIn(PASSWORD.encode(), (self.folder / srv.ACCOUNTS_DB).read_bytes())
        self.assertEqual(stat.S_IMODE((self.folder / srv.ACCOUNTS_DB).stat().st_mode), 0o600)
        session = session_of(headers)
        self.assertEqual(request(server.port, "GET", "/catalog.json", cookie=session)[0], 200)
        self.assertEqual(json.loads(request(server.port, "GET", "/api/signin", cookie=session)[2])["role"], "admin")
        self.assertEqual(post(server.port, "/api/setup", chosen(code, "another one, longer"))[0], 409)

    def test_a_wrong_code_is_refused_and_counted(self):
        server = self.serve(protected=False)
        elsewhere = Path(tempfile.mkdtemp(prefix="skill-hall-pw-"))
        self.addCleanup(shutil.rmtree, elsewhere, True)
        other_file = elsewhere / "page-password"
        other = UiServer(self.out, self.manifest, 0, "localhost", other_file)
        self.addCleanup(other.server_close)
        self.assertNotEqual(server.setup_code, other.setup_code, "each start makes its own code")
        for code in (other.setup_code, "", "0" * 32):
            self.assertEqual(post(server.port, "/api/setup", chosen(code, PASSWORD))[0], 403)
        self.assertEqual(len(server.accounts.limiter.tries), 3)
        for _ in range(gate.TRIES_PER_MINUTE - 3):
            post(server.port, "/api/setup", chosen("nope", PASSWORD))
        status, _, _ = post(server.port, "/api/setup", chosen(server.setup_code, PASSWORD))
        self.assertEqual(status, 429, "too many wrong codes: not even the right one is checked")
        self.assertFalse(server.accounts.has_accounts())


class SignIn(_Served):
    def test_signed_out_a_browser_gets_the_sign_in_page_and_nothing_of_the_catalog(self):
        server = self.serve(protected=True)
        status, _, body = request(server.port, "GET", "/")
        self.assertEqual(status, 200)
        self.assertIn(b'id="signin"', body)
        self.assertNotIn(b"alpha", body)
        self.assertEqual(json.loads(request(server.port, "GET", "/api/signin")[2]),
                         {"password_set": True, "signed_in": False, "name": None, "role": None, "passkeys": False, "org_login": False})
        for path in ("/catalog.json", "/index.html/x", "/bundle.json"):
            self.assertEqual(request(server.port, "GET", path)[0], 401)
        self.assertEqual(request(server.port, "GET", "/catalog.json", cookie="0" * 64)[0], 401, "a made-up session")

    def test_the_right_password_gives_a_cookie_with_workrooms_flags(self):
        server = self.serve(protected=True)
        self.assertEqual(self.sign_in(server, "wrong password!")[0], 401)
        status, headers, _ = self.sign_in(server)
        self.assertEqual(status, 200)
        cookie = headers["Set-Cookie"]
        self.assertRegex(cookie, rf"^{srv.COOKIE}=[0-9a-f]{{64}}; Path=/; HttpOnly; SameSite=Strict; "
                                 rf"Max-Age={7 * 24 * 3600}$")
        session = session_of(headers)
        for path in ("/", "/catalog.json", "/app.js"):
            self.assertEqual(request(server.port, "GET", path, cookie=session)[0], 200)
        self.assertIn(b"app.js", request(server.port, "GET", "/", cookie=session)[2], "the page itself, not sign-in")
        self.assertEqual(json.loads(request(server.port, "GET", "/api/signin", cookie=session)[2]),
                         {"password_set": True, "signed_in": True, "name": "admin", "role": "admin", "passkeys": False, "org_login": False})
        _, headers, _ = self.sign_in(server, headers={"X-Forwarded-Proto": "https", "Origin": f"https://{ELSEWHERE}"})
        self.assertTrue(headers["Set-Cookie"].endswith("; Secure"), "HTTPS at the proxy: Secure")

    def test_sign_out_ends_the_session(self):
        server = self.serve(protected=True)
        session = session_of(self.sign_in(server)[1])
        status, headers, _ = request(server.port, "POST", "/api/signout", cookie=session, body=b"{}",
                                     headers={"Content-Type": "application/json"})
        self.assertEqual(status, 200)
        self.assertIn("Max-Age=0", headers["Set-Cookie"])
        self.assertEqual(request(server.port, "GET", "/catalog.json", cookie=session)[0], 401)

    def test_a_new_password_ends_every_session_of_that_account(self):
        server = self.serve(protected=True)
        sessions = [session_of(self.sign_in(server)[1]) for _ in range(2)]
        accounts = server.accounts
        accounts.use_reset(accounts.offline_reset("admin"), "a different page password")  # `ui password set`
        for session in sessions:
            self.assertEqual(request(server.port, "GET", "/catalog.json", cookie=session)[0], 401)
        self.assertEqual(self.sign_in(server)[0], 401, "the old password no longer works")
        self.assertEqual(self.sign_in(server, "a different page password")[0], 200)

    def test_a_page_password_set_before_accounts_is_retired_not_adopted(self):
        # A shared page password could be shorter than an account's and had no backup codes: it makes no admin.
        write_password(self.file, "twelve chars")
        server = self.serve(protected=False)
        self.assertTrue(server.retired_password)
        self.assertFalse(self.file.exists())
        self.assertTrue(self.file.with_name("page-password.retired").exists(), "kept, to undo by renaming back")
        self.assertFalse(server.accounts.has_accounts())
        self.assertIsNotNone(server.setup_url, "the first account is made as for a new install")
        self.assertEqual(post(server.port, "/api/signin", as_account("admin", "twelve chars"))[0], 409)

    def test_a_session_lasts_a_week(self):
        server = self.serve(protected=True)
        session = session_of(self.sign_in(server)[1])
        self.clock.now += srv.SESSION_SECONDS - 1
        self.assertEqual(request(server.port, "GET", "/catalog.json", cookie=session)[0], 200)
        self.clock.now += 2
        self.assertEqual(request(server.port, "GET", "/catalog.json", cookie=session)[0], 401)

    def test_wrong_passwords_sent_at_once_are_counted_one_after_another(self):
        server = self.serve(protected=True)
        statuses: list[object] = []

        def one() -> None:
            # Five Argon2 checks run one after another: on a machine busy with the rest of the suite, the last answer
            # can take longer than a request's usual 10 seconds. A lost answer is recorded, never dropped.
            try:
                body = json.dumps(given("wrong password!")).encode()
                statuses.append(request(server.port, "POST", "/api/signin", body=body, timeout=120, headers={
                    "Content-Type": "application/json", "Origin": f"http://{ELSEWHERE}"})[0])
            except OSError as exc:
                statuses.append(repr(exc))

        threads = [threading.Thread(target=one) for _ in range(20)]
        for thread in threads:
            thread.start()
        for thread in threads:
            thread.join()
        self.assertEqual(len(statuses), 20, statuses)
        self.assertEqual(statuses.count(401), gate.TRIES_PER_MINUTE, "only five are checked, however they arrive")
        self.assertEqual(statuses.count(429), 20 - gate.TRIES_PER_MINUTE, statuses)

    def test_twenty_connections_at_once_are_all_held_for_an_answer(self):
        from skill_hall.server import UiServer
        self.assertGreaterEqual(UiServer.request_queue_size, 20, "socketserver's 5 resets a burst of connections")

    def test_five_wrong_a_minute_or_thirty_an_hour_stop_the_checking_for_a_while(self):
        server = self.serve(protected=True)
        for _ in range(gate.TRIES_PER_MINUTE):
            self.assertEqual(self.sign_in(server, "wrong password!")[0], 401)
        self.assertEqual(self.sign_in(server)[0], 429, "not even the right one is checked")
        self.clock.now += 61
        self.assertEqual(self.sign_in(server)[0], 200)
        for _ in range(gate.TRIES_PER_HOUR - gate.TRIES_PER_MINUTE):
            self.clock.now += 13  # under five a minute
            self.assertEqual(self.sign_in(server, "wrong password!")[0], 401)
        self.assertEqual(self.sign_in(server)[0], 429, "thirty in the hour")
        self.clock.now += 3600
        self.assertEqual(self.sign_in(server)[0], 200)


class Roles(_Served):
    """Each account has a role: a reader sees the catalog, an editor also starts jobs and makes changes, an admin also
    manages accounts and the hub's machines. Invites, reset links and backup codes over HTTP."""

    def admin(self, server: UiServer) -> str:
        return session_of(self.sign_in(server)[1])

    def invite(self, server: UiServer, admin: str, role: str, name: str) -> str:
        status, _, body = request(server.port, "POST", "/api/accounts/invite", cookie=admin,
                                  body=json.dumps({"role": role}).encode(), headers={"Content-Type": "application/json"})
        self.assertEqual(status, 200, body)
        code = re.fullmatch(r"/#invite=([0-9a-f]{32})", json.loads(body)["link"]).group(1)
        status, headers, body = post(server.port, "/api/accept", dict(code=code, **as_account(name)))
        self.assertEqual(status, 200, body)
        self.assertEqual(len(json.loads(body)["backup_codes"]), 10)
        return session_of(headers)

    def write(self, server: UiServer, path: str, session: str, value: dict | None = None) -> int:
        return request(server.port, "POST", path, cookie=session, body=json.dumps(value or {}).encode(),
                       headers={"Content-Type": "application/json"})[0]

    def test_a_reader_reads_but_never_writes(self):
        server = self.serve(protected=True)
        reader = self.invite(server, self.admin(server), "reader", "rita")
        self.assertEqual(request(server.port, "GET", "/catalog.json", cookie=reader)[0], 200)
        for path in ("/api/rescan", "/api/evals", "/api/sources/add", "/api/machines/revoke",
                     "/api/accounts/invite"):
            with self.subTest(path=path):
                self.assertEqual(self.write(server, path, reader, {"role": "admin"}), 403)
        self.assertEqual(request(server.port, "GET", "/api/accounts", cookie=reader)[0], 403)

    def test_an_editor_writes_but_does_not_manage(self):
        server = self.serve(protected=True)
        editor = self.invite(server, self.admin(server), "editor", "eve")
        self.assertEqual(self.write(server, "/api/rescan", editor), 503, "past the role check: no jobs here")
        self.assertEqual(self.write(server, "/api/machines/revoke", editor), 403)
        self.assertEqual(self.write(server, "/api/machines/rename", editor, {"name": "a", "to": "b"}), 403)
        self.assertEqual(self.write(server, "/api/accounts/invite", editor, {"role": "reader"}), 403)

    def test_an_admin_manages_accounts(self):
        server = self.serve(protected=True)
        admin = self.admin(server)
        self.invite(server, admin, "reader", "rita")
        status, _, body = request(server.port, "GET", "/api/accounts", cookie=admin)
        listed = {a["name"]: a for a in json.loads(body)["accounts"]}
        self.assertEqual({n: a["role"] for n, a in listed.items()}, {"admin": "admin", "rita": "reader"})
        self.assertNotIn(b"argon2", body)
        self.assertEqual(json.loads(body)["you"], listed["admin"]["id"], "the page marks the admin's own row")
        rita = listed["rita"]["id"]
        self.assertEqual(self.write(server, "/api/accounts/role", admin, {"account": rita, "role": "editor"}), 200)
        status, _, body = request(server.port, "POST", "/api/accounts/reset", cookie=admin,
                                  body=json.dumps({"account": rita}).encode(),
                                  headers={"Content-Type": "application/json"})
        code = re.fullmatch(r"/#reset=([0-9a-f]{32})", json.loads(body)["link"]).group(1)
        status, headers, body = post(server.port, "/api/reset", dict(code=code, password="rita's brand new password"))
        self.assertEqual(status, 200, body)
        self.assertEqual(post(server.port, "/api/signin", as_account("rita"))[0], 401)
        rita_session = session_of(headers)
        self.assertEqual(json.loads(request(server.port, "GET", "/api/signin", cookie=rita_session)[2])["role"],
                         "editor")
        self.assertEqual(self.write(server, "/api/accounts/delete", admin, {"account": rita}), 200)
        self.assertEqual(request(server.port, "GET", "/catalog.json", cookie=rita_session)[0], 401)

    def test_a_backup_code_signs_in_once(self):
        server = self.serve(protected=False)
        status, _, body = post(server.port, "/api/setup", chosen(server.setup_code, PASSWORD))
        codes = json.loads(body)["backup_codes"]
        status, headers, _ = post(server.port, "/api/signin", dict(name="admin", backup_code=codes[0]))
        self.assertEqual(status, 200)
        self.assertEqual(post(server.port, "/api/signin", dict(name="admin", backup_code=codes[0]))[0], 401)

    def test_account_changes_are_in_the_audit_log_without_secrets(self):
        server = self.serve(protected=True)
        admin = self.admin(server)
        self.invite(server, admin, "reader", "rita")
        self.sign_in(server, "wrong password!")
        log = (self.folder / srv.AUDIT_LOG).read_text()
        self.assertEqual(stat.S_IMODE((self.folder / srv.AUDIT_LOG).stat().st_mode), 0o600)
        for secret in (PASSWORD, admin, "rita"):
            self.assertNotIn(secret, log)
        actions = [json.loads(line)["action"] for line in log.splitlines()]
        for action in ("account.create", "invite.create", "signin"):
            self.assertIn(action, actions)


class Posting(_Served):
    def test_a_post_the_browser_did_not_make_from_this_page_is_refused(self):
        server = self.serve(protected=True)
        for headers in ({"Sec-Fetch-Site": "none"}, {"Sec-Fetch-Site": "same-site"},
                        {"Origin": f"http://{ELSEWHERE}", "X-Forwarded-Proto": "https"},
                        {"Origin": f"https://{ELSEWHERE}"}):
            with self.subTest(headers=headers):
                self.assertEqual(post(server.port, "/api/signin", given(PASSWORD), headers=headers)[0], 403)
        self.assertEqual(post(server.port, "/api/signin", given(PASSWORD),
                              headers={"Origin": f"https://{ELSEWHERE}", "X-Forwarded-Proto": "https"})[0], 200)

    def test_a_post_from_another_origin_or_not_small_json_is_refused(self):
        server = self.serve(protected=True)
        typed = json.dumps(given(PASSWORD)).encode()
        cases = (
            ({"Content-Type": "application/json", "Origin": "http://evil.example"}, typed, 403),
            ({"Content-Type": "application/json", "Origin": f"https://{ELSEWHERE}.evil"}, typed, 403),
            ({"Content-Type": "application/json", "Sec-Fetch-Site": "cross-site"}, typed, 403),
            ({"Content-Type": "text/plain"}, typed, 415),
            ({"Content-Type": "application/json"}, b"[1]", 400),
            ({"Content-Type": "application/json"}, b"{not json", 400),
            ({"Content-Type": "application/json"}, b" " * (srv.BODY_LIMIT + 1), 413),
        )
        for headers, body, want in cases:
            with self.subTest(headers=headers, want=want):
                self.assertEqual(request(server.port, "POST", "/api/signin", headers=headers, body=body)[0], want)
        self.assertEqual(request(server.port, "POST", "/api/signin", headers={"Content-Type": "application/json"},
                                 body=typed)[0], 200, "no Origin, as from curl: taken")
        self.assertEqual(len(server.accounts.limiter.tries), 0, "a refused post is not a wrong guess")

    def test_post_is_taken_only_on_the_sign_in_endpoints_and_other_methods_never(self):
        server = self.serve(protected=True)
        session = session_of(self.sign_in(server)[1])
        for path in ("/", "/catalog.json", "/api/other"):
            with self.subTest(path=path):
                self.assertEqual(request(server.port, "POST", path, cookie=session, body=b"{}",
                                         headers={"Content-Type": "application/json"})[0], 405)
        for method in ("PUT", "DELETE", "PATCH"):
            self.assertEqual(request(server.port, method, "/api/signin", cookie=session)[0], 405)

    def test_it_stays_inside_the_manifest(self):
        server = self.serve(protected=True)
        session = session_of(self.sign_in(server)[1])
        for path in ("/../outside.txt", "/%2e%2e/x", "/manifest.jsonx", "/s/anything/index.html", "/signin.html"):
            with self.subTest(path=path):
                self.assertEqual(request(server.port, "GET", path, cookie=session)[0], 404)


class OwnBrowser(_Served):
    def test_this_users_browser_asking_127_0_0_1_or_localhost_directly_needs_no_sign_in(self):
        if not os.path.exists("/proc/net/tcp"):
            self.skipTest("no /proc/net/tcp: every request signs in")
        server = self.serve(protected=True)
        server.peer_kind = peer_kind
        for host in (f"127.0.0.1:{server.port}", f"localhost:{server.port}"):
            with self.subTest(host=host):
                status, _, body = request(server.port, "GET", "/catalog.json", host=host)
                self.assertEqual(status, 200)
                self.assertIn(b"alpha", body)
                self.assertEqual(json.loads(request(server.port, "GET", "/api/signin", host=host)[2]),
                                 {"password_set": True, "signed_in": False, "name": None, "role": "admin", "passkeys": False, "org_login": False})
        for host, headers in ((ELSEWHERE, {}), (f"localhost:{server.port + 1}", {}),
                              (f"localhost:{server.port}", {"X-Forwarded-For": "192.0.2.1"}),
                              (f"localhost:{server.port}", {"Forwarded": "for=192.0.2.1"}),
                              (f"127.0.0.1:{server.port}", {"X-Real-IP": "192.0.2.1"})):
            with self.subTest(host=host, headers=headers):
                self.assertEqual(request(server.port, "GET", "/catalog.json", host=host, headers=headers)[0], 401)

    def test_on_127_0_0_1_another_account_is_refused_without_a_password_and_signs_in_with_one(self):
        loop = UiServer(self.out, self.manifest, port=0, password_path=self.file)
        loop.peer_kind = lambda peer, here: "here"  # another account on this machine
        loop.start()
        self.addCleanup(loop.server_close)
        self.addCleanup(loop.shutdown)
        here = f"127.0.0.1:{loop.port}"
        self.assertIsNone(loop.setup_url, "no setup link on 127.0.0.1")
        status, _, body = request(loop.port, "GET", "/catalog.json", host=here)
        self.assertEqual(status, 403)
        self.assertIn(b"another user", body)
        loop.accounts.set_up(loop.accounts.open_setup(), "admin", PASSWORD)  # `skill-hall ui password set`
        self.assertEqual(request(loop.port, "GET", "/catalog.json", host=here)[0], 401)
        session = session_of(post(loop.port, "/api/signin", given(PASSWORD), host=here)[1])
        self.assertEqual(request(loop.port, "GET", "/catalog.json", host=here, cookie=session)[0], 200)

    def test_the_socket_table_names_the_owner_of_the_browsers_end(self):
        table = ("  sl  local_address rem_address   st tx_queue rx_queue tr tm->when retrnsmt   uid  timeout inode\n"
                 "   0: 0100007F:D431 0100007F:223D 01 00000000:00000000 00:00000000 00000000  1000        0 1\n"
                 "   1: 0100007F:223D 0100007F:D431 01 00000000:00000000 00:00000000 00000000  2000        0 2\n")
        self.assertEqual(socket_owner(table, ("127.0.0.1", 0xD431), ("127.0.0.1", 0x223D)), 1000)
        self.assertEqual(socket_owner(table, ("127.0.0.1", 0x223D), ("127.0.0.1", 0xD431)), 2000)
        self.assertIsNone(socket_owner(table, ("127.0.0.1", 1), ("127.0.0.1", 0x223D)))

    def test_only_a_socket_this_user_owns_is_this_users_own(self):
        row = ("  sl  local_address rem_address   st tx_queue rx_queue tr tm->when retrnsmt   uid  timeout inode\n"
               "   0: 0100007F:D431 0100007F:223D 01 00000000:00000000 00:00000000 00000000 {uid}        0 1\n")
        table = self.folder / "tcp"
        for uid, want in ((os.getuid(), True), (os.getuid() + 1, False)):  # windows-footgun: ok - POSIX only
            with self.subTest(uid=uid):
                table.write_text(row.format(uid=uid), encoding="ascii")
                self.assertIs(same_user_peer(("127.0.0.1", 0xD431), ("127.0.0.1", 0x223D), table_path=str(table)),
                              want)
                self.assertIs(same_user_peer(("::ffff:127.0.0.1", 0xD431, 0, 0), ("::ffff:127.0.0.1", 0x223D, 0, 0),
                                             table_path=str(table)), want, "an IPv4 address in IPv6 form")

    def test_another_machine_ipv6_or_no_socket_table_is_never_this_users_own(self):
        self.assertFalse(same_user_peer(("192.0.2.7", 5000), ("192.0.2.1", 8765)))
        self.assertFalse(same_user_peer(("::1", 5000, 0, 0), ("::1", 8765, 0, 0)))
        self.assertFalse(same_user_peer(("127.0.0.1", 5000), ("127.0.0.1", 8765), table_path="/nonexistent/tcp"))


class ServesLoopback(unittest.TestCase):
    """The start says 127.0.0.1 needs no sign-in only when the server answers there: on 127.0.0.1, localhost or every
    address, and not on one other address, where nothing listens at 127.0.0.1."""

    def setUp(self) -> None:
        self.folder = Path(tempfile.mkdtemp(prefix="skill-hall-lo-"))
        self.addCleanup(shutil.rmtree, self.folder, True)

    def served(self, host: str) -> bool:
        try:
            server = UiServer(port=0, host=host, password_path=self.folder / "page-password")
        except OSError as exc:
            self.skipTest(f"cannot listen on {host}: {exc}")
        self.addCleanup(server.server_close)
        return server.serves_loopback

    def test_127_0_0_1_localhost_and_every_address_serve_it(self):
        for host in ("127.0.0.1", "localhost", "0.0.0.0"):
            with self.subTest(host=host):
                self.assertTrue(self.served(host))

    def test_one_other_address_does_not(self):
        self.assertFalse(self.served("127.0.0.2"))  # another address than 127.0.0.1; Linux has the whole 127/8


class Settings(unittest.TestCase):
    """Where `skill-hall ui` listens: a flag, else SKILL_HALL_HOST / SKILL_HALL_PORT, else `ui:` in the
    configuration file, else 127.0.0.1:8765 (agent-workroom's order)."""

    def setUp(self) -> None:
        self.h = Home(self)

    def place(self, cfg_ui: dict | None, env: dict, host=None, port=None):
        self.h.config({"ui": cfg_ui} if cfg_ui is not None else {})
        cfg = load_config(self.h.home / ".config" / "skill-hall" / "config.yaml", self.h.home)
        args = argparse.Namespace(host=host, port=port)
        with mock.patch.dict(os.environ, env, clear=False):
            for name in ("SKILL_HALL_HOST", "SKILL_HALL_PORT"):
                if name not in env:
                    os.environ.pop(name, None)
            return cli_ui._ui_place(args, cfg)

    def test_a_flag_wins_over_a_variable_and_a_variable_over_the_file(self):
        file = {"host": "0.0.0.0", "port": 9000}
        env = {"SKILL_HALL_HOST": "192.0.2.5", "SKILL_HALL_PORT": "9100"}
        self.assertEqual(self.place(None, {}), ("127.0.0.1", 8765))
        self.assertEqual(self.place(file, {}), ("0.0.0.0", 9000))
        self.assertEqual(self.place(file, env), ("192.0.2.5", 9100))
        self.assertEqual(self.place(file, env, host="localhost", port=9200), ("localhost", 9200))
        self.assertEqual(self.place({"port": 9000}, {"SKILL_HALL_HOST": "0.0.0.0"}), ("0.0.0.0", 9000))

    def test_a_bad_port_anywhere_is_a_usage_error(self):
        self.assertIsNone(self.place(None, {"SKILL_HALL_PORT": "eighty"}))
        self.assertIsNone(self.place(None, {}, port=70000))
        for ui in ({"port": "9000"}, {"port": 70000}, {"port": True}, {"host": ""}, {"hostname": "x"}, "0.0.0.0"):
            with self.subTest(ui=ui):
                self.h.config({"ui": ui})
                with self.assertRaises(ConfigError):
                    load_config(self.h.home / ".config" / "skill-hall" / "config.yaml", self.h.home)


class ConfigCommand(unittest.TestCase):
    def test_the_page_offers_a_command_for_every_key_config_takes(self):
        from skill_hall.cli.settings import CONFIG_KEYS
        model = (Path(__file__).resolve().parents[1] / "src" / "skill_hall" / "web" / "model.js").read_text(encoding="utf-8")
        listed = re.search(r"CONFIG_CLI_KEYS = new Set\(\[([^\]]*)\]\)", model)
        self.assertIsNotNone(listed)
        self.assertEqual(set(re.findall(r'"([^"]+)"', listed.group(1))), set(CONFIG_KEYS),
                         "a key missing on the page shows an empty command box")

    """`skill-hall config path | list | get | set | unset` for ui.host and ui.port, as `workroom config` does: the
    rest of the file kept line for line, and a flag or variable still wins over it."""

    def setUp(self) -> None:
        self.h = Home(self)
        self.file = self.h.home / ".config" / "skill-hall" / "config.yaml"

    def config(self, *args: str, env: dict | None = None) -> subprocess.CompletedProcess:
        return self.h.run("config", *args, env=env)

    def test_set_and_unset_keep_the_rest_of_the_file(self):
        self.file.parent.mkdir(parents=True)
        original = "# my skills\nsources:\n  - ~/src   # the team's folder\n\nignore:\n  - '*.bak'\n"
        self.file.write_text(original, encoding="utf-8")
        self.assertEqual(self.config("set", "ui.host", "0.0.0.0").returncode, 0)
        self.assertEqual(self.config("set", "ui.port", "9000").returncode, 0)
        self.assertEqual(self.file.read_text(), original + 'ui:\n  port: 9000\n  host: "0.0.0.0"\n')
        self.assertEqual(self.config("set", "ui.host", "::").returncode, 0)
        self.assertIn('  host: "::"\n', self.file.read_text())
        self.assertEqual(self.config("get", "ui.host").stdout, "::\n")
        self.assertEqual(self.config("get", "ui.port").stdout, "9000\n")
        self.assertEqual(self.config("unset", "ui.host").returncode, 0)
        self.assertEqual(self.config("unset", "ui.port").returncode, 0)
        self.assertEqual(self.file.read_text(), original + "ui:\n")
        cfg = load_config(self.file, self.h.home)
        self.assertEqual((cfg.ui_host, cfg.ui_port), (None, None))

    def test_set_writes_a_new_file_and_list_names_each_source(self):
        self.assertEqual(self.config("set", "ui.port", "9100").returncode, 0)
        self.assertEqual(self.file.read_text(), "ui:\n  port: 9100\n")
        listed = self.config("list", env={"SKILL_HALL_HOST": "192.0.2.5"}).stdout.splitlines()
        self.assertEqual(listed, ["ui.host = 192.0.2.5  (SKILL_HALL_HOST, over the file)",
                                  "ui.port = 9100  (the file)", "ui.public_url = not set  (default)",
                                  "usage.window_days = 30  (default)",
                                  "hub.send_snags = false  (default)", "hub.send_skills = true  (default)",
                                  "hub.send_skill_files = true  (default)", "hub.receive_skills = true  (default)"])
        self.assertIn("config.yaml", self.config("path").stdout)

    def test_the_usage_window_is_set_read_back_and_unset(self):
        self.file.parent.mkdir(parents=True)
        original = "sources:\n  - ~/src\nui:\n  port: 9000\n"
        self.file.write_text(original, encoding="utf-8")
        self.assertEqual(self.config("set", "usage.window_days", "90").returncode, 0)
        self.assertEqual(self.file.read_text(), original + "usage:\n  window_days: 90\n")
        self.assertEqual(self.config("get", "usage.window_days").stdout, "90\n")
        self.assertEqual(load_config(self.file, self.h.home).usage_window, 90)
        for bad in ("45", "x", "0", "-30", " "):
            with self.subTest(value=bad):
                self.assertEqual(self.config("set", "usage.window_days", bad).returncode, 2)
                self.assertIn("window_days: 90", self.file.read_text())
        self.assertEqual(self.config("unset", "usage.window_days").returncode, 0)
        self.assertEqual(self.file.read_text(), original + "usage:\n")
        self.assertEqual(load_config(self.file, self.h.home).usage_window, 30)

    def test_send_snags_is_set_read_back_and_unset(self):
        self.assertIsNone(load_config(self.file, self.h.home).hub_send_snags)
        self.assertEqual(self.config("set", "hub.send_snags", "True").returncode, 0)
        self.assertEqual(self.file.read_text(), "hub:\n  send_snags: true\n")
        self.assertEqual(self.config("get", "hub.send_snags").stdout, "true\n")
        self.assertIs(load_config(self.file, self.h.home).hub_send_snags, True)
        for bad in ("yes", "1", " "):
            with self.subTest(value=bad):
                self.assertEqual(self.config("set", "hub.send_snags", bad).returncode, 2)
        self.assertEqual(self.config("set", "hub.send_snags", "false").returncode, 0)
        self.assertIs(load_config(self.file, self.h.home).hub_send_snags, False)
        self.assertEqual(self.config("unset", "hub.send_snags").returncode, 0)
        self.assertEqual(self.file.read_text(), "hub:\n")
        for hub in ({"send_snags": "true"}, {"send_snags": 1}, {"snags": True}, [True]):
            with self.subTest(hub=hub):
                self.h.config({"hub": hub})
                with self.assertRaises(ConfigError):
                    load_config(self.file, self.h.home)

    def test_a_usage_window_outside_the_four_is_a_usage_error(self):
        for usage in ({"window_days": 45}, {"window_days": "90"}, {"window_days": True}, {"days": 90}, [90]):
            with self.subTest(usage=usage):
                self.h.config({"usage": usage})
                with self.assertRaises(ConfigError):
                    load_config(self.file, self.h.home)
        for days in (30, 60, 90, 180):
            self.h.config({"usage": {"window_days": days}})
            self.assertEqual(load_config(self.file, self.h.home).usage_window, days)

    def test_bad_keys_values_and_flow_style_change_nothing(self):
        self.file.parent.mkdir(parents=True)
        self.file.write_text("ui: {host: 0.0.0.0}\n", encoding="utf-8")
        for args in (("set", "ui.port", "70000"), ("set", "ui.port", "x"), ("set", "ui.host", " "),
                     ("set", "sources", "x"), ("get",), ("set", "ui.port"), ("set", "ui.host", "1.2.3.4")):
            with self.subTest(args=args):
                done = self.config(*args)
                self.assertEqual(done.returncode, 2, done.stdout)
                self.assertEqual(self.file.read_text(), "ui: {host: 0.0.0.0}\n")
        self.assertEqual(sorted(p.name for p in self.file.parent.iterdir()), ["config.yaml"], "no temporary file left")


class Command(unittest.TestCase):
    def setUp(self) -> None:
        self.h = Home(self)
        self.h.skill("src", "alpha")
        self.h.config({"sources": ["~/src"]})
        self.file = self.h.home / ".config" / "skill-hall" / "page-password"

    def password(self, *what: str, text: str = "") -> subprocess.CompletedProcess:
        return subprocess.run([sys.executable, "-m", "skill_hall", "ui", "password", *what], input=text, text=True,
                              env=clean_env(self.h.home), capture_output=True, timeout=60)

    def accounts(self, *what: str) -> subprocess.CompletedProcess:
        return subprocess.run([sys.executable, "-m", "skill_hall", "ui", "accounts", *what], text=True,
                              env=clean_env(self.h.home), capture_output=True, timeout=60)

    def test_set_makes_the_first_admin_then_resets_and_keeps_only_hashes(self):
        for what in ((), ("set",)):
            with self.subTest(what=what):
                done = self.password(*what, text=PASSWORD + "\n")
                self.assertEqual(done.returncode, 0, done.stderr)
                self.assertNotIn(str(self.h.home), done.stdout)
                self.assertEqual(len(re.findall(r"^  [a-z2-9]{4}-[a-z2-9]{4}-[a-z2-9]{4}$", done.stdout, re.M)), 10,
                                 "ten backup codes, shown once")
                stored = stored_of(self.file)
                self.assertTrue(check_password(stored, PASSWORD))
                db = self.file.parent / srv.ACCOUNTS_DB
                self.assertNotIn(PASSWORD.encode(), db.read_bytes())
                self.assertEqual(stat.S_IMODE(db.stat().st_mode), 0o600)

    def test_a_short_password_changes_nothing(self):
        self.assertEqual(self.password("set", text=PASSWORD + "\n").returncode, 0)
        before = stored_of(self.file)
        done = self.password("set", text="short\n")
        self.assertEqual(done.returncode, 2)
        self.assertIn("at least 15", done.stderr)
        self.assertEqual(stored_of(self.file), before)

    def test_status_clear_and_accounts(self):
        self.assertIn("no account yet", self.password("status").stdout)
        self.password("set", text=PASSWORD + "\n")
        self.assertIn("admin\tadmin\tperson", self.password("status").stdout)
        done = self.password("clear")
        self.assertEqual(done.returncode, 2, "there is no single page password to clear")
        self.assertIn("accounts delete", done.stderr)
        done = self.accounts("invite", "editor")
        self.assertEqual(done.returncode, 0, done.stderr)
        self.assertRegex(done.stdout, r"/#invite=[0-9a-f]{32}")
        self.assertEqual(self.accounts("role", "nobody", "reader").returncode, 2)
        self.assertEqual(self.accounts("delete", "admin").returncode, 2, "the last admin stays")
        self.assertEqual(self.accounts("invite", "superuser").returncode, 2)
        self.assertEqual(self.accounts("frobnicate").returncode, 2)
        self.assertIn("admin\tadmin", self.accounts().stdout)

    def start(self, *args: str, env: dict | None = None):
        proc = subprocess.Popen([sys.executable, "-m", "skill_hall", "ui", *args, "--port", "0", "--cache",
                                 str(self.h.root / "cache")], cwd=self.h.home, text=True,
                                env={**clean_env(self.h.home), "PYTHONUNBUFFERED": "1", **(env or {})},
                                stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        self.addCleanup(self.stop, proc)
        lines = []
        for _ in range(30):
            line = proc.stdout.readline()
            if not line:
                break
            lines.append(line.rstrip("\n"))
            if "Ctrl-C stops it" in line:
                break
        return proc, lines

    @staticmethod
    def stop(proc) -> str:
        """Stop the run with Ctrl-C; what it wrote to standard error."""
        if proc.poll() is None:
            proc.send_signal(signal.SIGINT)
            proc.wait(timeout=20)
        err = "" if proc.stderr.closed else proc.stderr.read()
        proc.stdout.close()
        proc.stderr.close()
        return err

    def test_with_no_password_another_host_prints_a_setup_link_that_chooses_it(self):
        proc, lines = self.start("--host", "localhost")
        port = int(re.search(r"^Open http://localhost:(\d+)/$", "\n".join(lines), re.M).group(1))
        link = re.search(rf"^  http://localhost:{port}/#setup=([0-9a-f]{{32}})$", "\n".join(lines), re.M)
        self.assertIsNotNone(link, lines)
        self.assertEqual(request(port, "GET", "/catalog.json")[0], 401)
        status, headers, _ = post(port, "/api/setup", chosen(link.group(1), PASSWORD))
        self.assertEqual(status, 200)
        self.assertTrue(check_password(stored_of(self.file), PASSWORD))
        self.assertEqual(request(port, "GET", "/catalog.json", cookie=session_of(headers))[0], 200)
        bundle = json.loads(request(port, "GET", "/bundle.json", cookie=session_of(headers))[2])
        self.assertIs(bundle.get("signin"), True, "the page offers a sign-out")
        self.stop(proc)

    def test_with_a_password_the_settings_place_it_and_it_says_plain_http(self):
        self.password("set", text=PASSWORD + "\n")
        self.h.config({"sources": ["~/src"], "ui": {"host": "localhost"}})
        proc, lines = self.start(env={"SKILL_HALL_HOST": ""})
        joined = "\n".join(lines)
        port = int(re.search(r"^Open http://localhost:(\d+)/$", joined, re.M).group(1))
        self.assertNotIn("#setup=", joined)
        self.assertEqual(request(port, "GET", "/catalog.json")[0], 401)
        session = session_of(post(port, "/api/signin", given(PASSWORD))[1])
        self.assertEqual(request(port, "GET", "/catalog.json", cookie=session)[0], 200)
        err = self.stop(proc)
        self.assertEqual(proc.returncode, 0)
        self.assertIn("plain HTTP", err)
        self.assertIn("VPN", err)
        self.assertIn(f"http://127.0.0.1:{port}/ needs none", err)

    def test_the_default_on_127_0_0_1_has_no_token_and_no_setup_link(self):
        proc, lines = self.start()
        joined = "\n".join(lines)
        m = re.search(r"^Open http://127\.0\.0\.1:(\d+)/$", joined, re.M)
        self.assertIsNotNone(m, lines)
        self.assertNotIn("#setup=", joined)
        port = int(m.group(1))
        self.assertEqual(request(port, "GET", "/catalog.json", host=f"127.0.0.1:{port}")[0], 200,
                         "this user's own browser")
        self.assertEqual(request(port, "GET", "/catalog.json")[0], 403, "any other name, with no password")
        self.stop(proc)

if __name__ == "__main__":
    unittest.main()
