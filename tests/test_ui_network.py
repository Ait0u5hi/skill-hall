"""`skill-hall ui --host` (ADR 0008, amended 2026-12-13, after agent-workroom's decisions.md entry 12): any address but
127.0.0.1 is behind a page password, kept only as a scrypt hash. With none set yet the start prints a one-time setup
link, and the browser that opens it chooses one. Other browsers get a sign-in page and a session cookie; this user's
own browser on this machine needs none. Wrong passwords and setup codes: 5 a minute or 30 an hour. POST is taken only
on the three sign-in endpoints, as small JSON from the page's own origin; the page itself stays read-only."""

from __future__ import annotations

import argparse
import http.client
import json
import os
import re
import signal
import stat
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

from catalog_fixtures import Home, clean_env
from skill_hall import cli
from skill_hall import server as srv
from skill_hall.config import ConfigError, load_config
from skill_hall.server import (UiServer, check_password, hash_password, password_problem, same_user_peer, socket_owner,
                               write_password)

PASSWORD = "correct horse battery"
ELSEWHERE = "skills.example"  # a Host that is not 127.0.0.1 or localhost: never this user's own browser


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
            body: bytes | None = None, cookie: str | None = None):
    conn = http.client.HTTPConnection("127.0.0.1", port, timeout=10)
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
    """The body of a setup request."""
    return dict(code=code, password=typed)


def given(typed: str) -> dict:
    """The body of a sign-in request."""
    return dict(password=typed)


def session_of(headers) -> str:
    m = re.match(rf"^{srv.COOKIE}=([0-9a-f]+);", headers["Set-Cookie"] or "")
    assert m, headers["Set-Cookie"]
    return m.group(1)


class Passwords(unittest.TestCase):
    def test_a_hash_checks_its_own_password_and_no_other(self):
        stored = hash_password(PASSWORD)
        self.assertRegex(stored, r"^scrypt\$16384\$8\$1\$")
        self.assertNotIn(PASSWORD, stored)
        self.assertTrue(check_password(stored, PASSWORD))
        self.assertFalse(check_password(stored, PASSWORD + "x"))
        self.assertNotEqual(stored, hash_password(PASSWORD), "each hash has its own salt")

    def test_a_malformed_or_extreme_hash_checks_nothing(self):
        good = hash_password(PASSWORD)
        for stored in ("", "plain", good.replace("scrypt", "md5"), good.replace("$16384$", "$3$"),
                       good.replace("$16384$", "$1073741824$"), good[:-6] + "!!!!!!"):
            with self.subTest(stored=stored):
                self.assertFalse(check_password(stored, PASSWORD))

    def test_a_short_or_multi_line_password_is_refused(self):
        self.assertIsNone(password_problem(PASSWORD))
        self.assertIn("at least 12", password_problem("short"))
        self.assertIn("one line", password_problem("twelve chars\nmore"))

    def test_another_address_without_a_password_file_is_refused(self):
        with self.assertRaises(ValueError):
            UiServer(port=0, host="localhost")


class _Served(unittest.TestCase):
    """A real bundle served on another address than 127.0.0.1 ("localhost" here, so the test needs no network). Every
    request is addressed to ELSEWHERE and own_check says no, so each one needs the sign-in, unless a test says so."""

    @classmethod
    def setUpClass(cls) -> None:
        cls.out, cls.manifest = _bundle(cls)

    def setUp(self) -> None:
        self.folder = Path(tempfile.mkdtemp(prefix="skill-hall-pw-"))
        self.addCleanup(lambda: [p.unlink() for p in self.folder.iterdir()] and None or self.folder.rmdir())
        self.file = self.folder / "ui-password"
        self.clock = Clock()

    def serve(self, protected: bool, **kwargs) -> UiServer:
        if protected:
            write_password(self.file, PASSWORD)
        server = UiServer(self.out, self.manifest, port=0, host="localhost", password_path=self.file,
                          clock=self.clock, **kwargs)
        server.own_check = lambda peer, here: False
        server.start()
        self.addCleanup(server.server_close)
        self.addCleanup(server.shutdown)
        return server

    def sign_in(self, server: UiServer, typed: str = PASSWORD, **kwargs):
        return post(server.port, "/api/signin", given(typed), **kwargs)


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
        self.assertEqual(json.loads(body), {"password_set": False, "signed_in": False})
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
        self.assertIn(b"at least 12", body)
        self.assertFalse(self.file.exists())
        status, headers, _ = post(server.port, "/api/setup", chosen(code, PASSWORD))
        self.assertEqual(status, 200)
        self.assertTrue(check_password(self.file.read_text(), PASSWORD))
        self.assertEqual(stat.S_IMODE(self.file.stat().st_mode), 0o600)
        session = session_of(headers)
        self.assertEqual(request(server.port, "GET", "/catalog.json", cookie=session)[0], 200)
        self.assertEqual(post(server.port, "/api/setup", chosen(code, "another one, longer"))[0], 409)
        self.file.unlink()  # cleared while running: the code stays used, and nothing is served
        self.assertEqual(post(server.port, "/api/setup", chosen(code, PASSWORD))[0], 403)
        self.assertEqual(request(server.port, "GET", "/")[0], 403)

    def test_a_wrong_code_is_refused_and_counted(self):
        server = self.serve(protected=False)
        other = self.serve(protected=False)
        self.assertNotEqual(server.setup_code, other.setup_code, "each start makes its own code")
        for code in (other.setup_code, "", "0" * 32):
            self.assertEqual(post(server.port, "/api/setup", chosen(code, PASSWORD))[0], 403)
        self.assertEqual(len(server.gate.wrong), 3)
        for _ in range(srv.TRIES_PER_MINUTE - 3):
            post(server.port, "/api/setup", chosen("nope", PASSWORD))
        status, _, _ = post(server.port, "/api/setup", chosen(server.setup_code, PASSWORD))
        self.assertEqual(status, 429, "too many wrong codes: not even the right one is checked")
        self.assertFalse(self.file.exists())


class SignIn(_Served):
    def test_signed_out_a_browser_gets_the_sign_in_page_and_nothing_of_the_catalog(self):
        server = self.serve(protected=True)
        status, _, body = request(server.port, "GET", "/")
        self.assertEqual(status, 200)
        self.assertIn(b'id="signin"', body)
        self.assertNotIn(b"alpha", body)
        self.assertEqual(json.loads(request(server.port, "GET", "/api/signin")[2]),
                         {"password_set": True, "signed_in": False})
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
                         {"password_set": True, "signed_in": True})
        _, headers, _ = self.sign_in(server, headers={"X-Forwarded-Proto": "https"})
        self.assertTrue(headers["Set-Cookie"].endswith("; Secure"), "HTTPS at the proxy: Secure")

    def test_sign_out_ends_the_session(self):
        server = self.serve(protected=True)
        session = session_of(self.sign_in(server)[1])
        status, headers, _ = request(server.port, "POST", "/api/signout", cookie=session, body=b"{}",
                                     headers={"Content-Type": "application/json"})
        self.assertEqual(status, 200)
        self.assertIn("Max-Age=0", headers["Set-Cookie"])
        self.assertEqual(request(server.port, "GET", "/catalog.json", cookie=session)[0], 401)

    def test_a_new_password_or_none_ends_every_session(self):
        server = self.serve(protected=True)
        sessions = [session_of(self.sign_in(server)[1]) for _ in range(2)]
        write_password(self.file, "a different page password")
        for session in sessions:
            self.assertEqual(request(server.port, "GET", "/catalog.json", cookie=session)[0], 401)
        session = session_of(self.sign_in(server, "a different page password")[1])
        self.file.unlink()
        self.assertEqual(request(server.port, "GET", "/catalog.json", cookie=session)[0], 403)

    def test_a_session_lasts_a_week(self):
        server = self.serve(protected=True)
        session = session_of(self.sign_in(server)[1])
        self.clock.now += srv.SESSION_SECONDS - 1
        self.assertEqual(request(server.port, "GET", "/catalog.json", cookie=session)[0], 200)
        self.clock.now += 2
        self.assertEqual(request(server.port, "GET", "/catalog.json", cookie=session)[0], 401)

    def test_five_wrong_a_minute_or_thirty_an_hour_stop_the_checking_for_a_while(self):
        server = self.serve(protected=True)
        for _ in range(srv.TRIES_PER_MINUTE):
            self.assertEqual(self.sign_in(server, "wrong password!")[0], 401)
        self.assertEqual(self.sign_in(server)[0], 429, "not even the right one is checked")
        self.clock.now += 61
        self.assertEqual(self.sign_in(server)[0], 200)
        for _ in range(srv.TRIES_PER_HOUR - srv.TRIES_PER_MINUTE):
            self.clock.now += 13  # under five a minute
            self.assertEqual(self.sign_in(server, "wrong password!")[0], 401)
        self.assertEqual(self.sign_in(server)[0], 429, "thirty in the hour")
        self.clock.now += 3600
        self.assertEqual(self.sign_in(server)[0], 200)


class Posting(_Served):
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
        self.assertEqual(len(server.gate.wrong), 0, "a refused post is not a wrong guess")

    def test_post_is_taken_only_on_the_sign_in_endpoints_and_other_methods_never(self):
        server = self.serve(protected=True)
        session = session_of(self.sign_in(server)[1])
        for path in ("/", "/catalog.json", "/api/other"):
            with self.subTest(path=path):
                self.assertEqual(request(server.port, "POST", path, cookie=session, body=b"{}",
                                         headers={"Content-Type": "application/json"})[0], 405)
        for method in ("PUT", "DELETE", "PATCH"):
            self.assertEqual(request(server.port, method, "/api/signin", cookie=session)[0], 405)
        loop = UiServer(self.out, self.manifest, port=0)
        loop.start()
        self.addCleanup(loop.server_close)
        self.addCleanup(loop.shutdown)
        self.assertEqual(post(loop.port, "/api/signin", given(PASSWORD), host=f"127.0.0.1:{loop.port}")[0],
                         405, "on 127.0.0.1 there is no sign-in to post to")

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
        server.own_check = same_user_peer
        for host in (f"127.0.0.1:{server.port}", f"localhost:{server.port}"):
            with self.subTest(host=host):
                status, _, body = request(server.port, "GET", "/catalog.json", host=host)
                self.assertEqual(status, 200)
                self.assertIn(b"alpha", body)
                self.assertEqual(json.loads(request(server.port, "GET", "/api/signin", host=host)[2]),
                                 {"password_set": True, "signed_in": False})
        for host, headers in ((ELSEWHERE, {}), (f"localhost:{server.port + 1}", {}),
                              (f"localhost:{server.port}", {"X-Forwarded-For": "192.0.2.1"}),
                              (f"localhost:{server.port}", {"Forwarded": "for=192.0.2.1"}),
                              (f"127.0.0.1:{server.port}", {"X-Real-IP": "192.0.2.1"})):
            with self.subTest(host=host, headers=headers):
                self.assertEqual(request(server.port, "GET", "/catalog.json", host=host, headers=headers)[0], 401)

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
        for uid, want in ((os.getuid(), True), (os.getuid() + 1, False)):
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


class AllowedHosts(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        out, manifest = _bundle(cls)
        cls.folder = Path(tempfile.mkdtemp(prefix="skill-hall-pw-"))
        cls.addClassCleanup(lambda: [p.unlink() for p in cls.folder.iterdir()] and None or cls.folder.rmdir())
        write_password(cls.folder / "ui-password", PASSWORD)
        cls.loop = UiServer(out, manifest, port=0, allow_hosts=("Skills.Example",))
        cls.net = UiServer(out, manifest, port=0, host="localhost", password_path=cls.folder / "ui-password",
                           allow_hosts=("skills.example",))
        cls.net.own_check = lambda peer, here: False
        for s in (cls.loop, cls.net):
            s.start()

    @classmethod
    def tearDownClass(cls) -> None:
        for s in (cls.loop, cls.net):
            s.shutdown()
            s.server_close()

    def test_a_listed_name_passes_with_or_without_the_port_and_others_are_400(self):
        session = session_of(post(self.net.port, "/api/signin", given(PASSWORD), host="skills.example")[1])
        loop_path = f"/s/{self.loop.token}/"
        for server, path, cookie in ((self.loop, loop_path, None), (self.net, "/", session)):
            for host, want in (("skills.example", 200), (f"SKILLS.example:{server.port}", 200),
                               ("evil.example", 400), (f"localhost:{server.port}", 200)):
                with self.subTest(server=server.host, host=host):
                    self.assertEqual(request(server.port, "GET", path, host=host, cookie=cookie)[0], want)

    def test_any_host_name_passes_when_none_is_listed(self):
        open_net = UiServer(port=0, host="localhost", password_path=self.folder / "ui-password")
        self.addCleanup(open_net.server_close)
        self.assertIsNone(open_net.hosts)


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
            return cli._ui_place(args, cfg)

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


class Command(unittest.TestCase):
    def setUp(self) -> None:
        self.h = Home(self)
        self.h.skill("src", "alpha")
        self.h.config({"sources": ["~/src"]})
        self.file = self.h.home / ".config" / "skill-hall" / "ui-password"

    def password(self, *what: str, text: str = "") -> subprocess.CompletedProcess:
        return subprocess.run([sys.executable, "-m", "skill_hall", "ui", "password", *what], input=text, text=True,
                              env=clean_env(self.h.home), capture_output=True, timeout=60)

    def test_set_keeps_only_a_hash_readable_by_this_user_and_bare_password_is_set(self):
        for what in ((), ("set",)):
            with self.subTest(what=what):
                done = self.password(*what, text=PASSWORD + "\n")
                self.assertEqual(done.returncode, 0, done.stderr)
                self.assertNotIn(str(self.h.home), done.stdout)
                stored = self.file.read_text()
                self.assertNotIn(PASSWORD, stored)
                self.assertTrue(check_password(stored, PASSWORD))
                self.assertEqual(stat.S_IMODE(self.file.stat().st_mode), 0o600)
                self.assertEqual(sorted(p.name for p in self.file.parent.iterdir() if p.name.startswith(".")), [])

    def test_a_short_password_changes_nothing(self):
        self.assertEqual(self.password("set", text=PASSWORD + "\n").returncode, 0)
        before = self.file.read_text()
        done = self.password("set", text="short\n")
        self.assertEqual(done.returncode, 2)
        self.assertIn("at least 12", done.stderr)
        self.assertEqual(self.file.read_text(), before)

    def test_status_and_clear(self):
        self.assertIn("no page password is set", self.password("status").stdout)
        self.password("set", text=PASSWORD + "\n")
        self.assertIn("a page password is set", self.password("status").stdout)
        done = self.password("clear")
        self.assertEqual(done.returncode, 0, done.stderr)
        self.assertFalse(self.file.exists())
        self.assertIn("no page password is set", self.password("status").stdout)
        self.assertEqual(self.password("clear").returncode, 0, "clearing twice is fine")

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
        self.assertFalse(self.file.exists())
        self.assertEqual(request(port, "GET", "/catalog.json")[0], 401)
        status, headers, _ = post(port, "/api/setup", chosen(link.group(1), PASSWORD))
        self.assertEqual(status, 200)
        self.assertTrue(check_password(self.file.read_text(), PASSWORD))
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

    def test_the_default_on_127_0_0_1_keeps_its_token_and_writes_no_bundle_flag(self):
        proc, lines = self.start()
        m = re.search(r"^Open http://127\.0\.0\.1:(\d+)/s/([A-Za-z0-9_-]{43})/$", "\n".join(lines), re.M)
        self.assertIsNotNone(m, lines)
        port, token = int(m.group(1)), m.group(2)
        status, _, body = request(port, "GET", f"/s/{token}/bundle.json", host=f"127.0.0.1:{port}")
        self.assertEqual(status, 200)
        self.assertNotIn("signin", json.loads(body))
        self.stop(proc)


if __name__ == "__main__":
    unittest.main()
