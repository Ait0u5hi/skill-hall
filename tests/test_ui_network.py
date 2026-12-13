"""`skill-hall ui --host` (ADR 0008, amended 2026-12-12): any address but 127.0.0.1 needs a password, set with
`skill-hall ui password` and kept only as a hash; every request then carries it (HTTP Basic), wrong ones are
counted per client, and the page is still read-only with the same headers. --allow-host widens the Host check."""

from __future__ import annotations

import base64
import http.client
import json
import os
import re
import signal
import stat
import subprocess
import sys
import unittest

from catalog_fixtures import Home, clean_env
from skill_hall import server as srv
from skill_hall.server import UiServer, check_password, hash_password

PASSWORD = "correct horse battery"


def basic(password: str, user: str = "anyone") -> str:
    return "Basic " + base64.b64encode(f"{user}:{password}".encode()).decode()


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


def request(port: int, method: str, path: str, host: str | None = None, auth: str | None = None):
    conn = http.client.HTTPConnection("127.0.0.1", port, timeout=10)
    try:
        conn.putrequest(method, path, skip_host=True, skip_accept_encoding=True)
        conn.putheader("Host", host or f"localhost:{port}")
        if auth is not None:
            conn.putheader("Authorization", auth)
        conn.endheaders()
        resp = conn.getresponse()
        return resp.status, dict(resp.getheaders()), resp.read()
    finally:
        conn.close()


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

    def test_another_address_without_a_password_hash_is_refused(self):
        with self.assertRaises(ValueError):
            UiServer(port=0, host="localhost")
        with self.assertRaises(ValueError):
            UiServer(port=0, host="localhost", password_hash="not a hash")


class Network(unittest.TestCase):
    """A real bundle served on another address than 127.0.0.1 ("localhost" here, so the test needs no network)."""

    @classmethod
    def setUpClass(cls) -> None:
        out, manifest = _bundle(cls)
        cls.server = UiServer(out, manifest, port=0, host="localhost", password_hash=hash_password(PASSWORD))
        cls.server.start()
        cls.port = cls.server.port

    @classmethod
    def tearDownClass(cls) -> None:
        cls.server.shutdown()
        cls.server.server_close()

    def setUp(self) -> None:
        self.server.failures.clear()

    def test_the_page_sits_at_the_root_with_no_token_and_the_address_says_so(self):
        self.assertIsNone(self.server.token)
        self.assertEqual(self.server.url, f"http://localhost:{self.port}/")
        for path in ("/", "/index.html", "/app.js", "/catalog.json"):
            with self.subTest(path=path):
                status, headers, _ = request(self.port, "GET", path, auth=basic(PASSWORD))
                self.assertEqual(status, 200)
                self.assertTrue(headers["Content-Security-Policy"].startswith("default-src 'none'"))

    def test_without_the_password_every_path_is_401_and_asks_for_basic(self):
        for auth in (None, basic("wrong password!"), "Bearer " + PASSWORD, "Basic %%%", basic(PASSWORD)[:-2]):
            with self.subTest(auth=auth):
                status, headers, body = request(self.port, "GET", "/", auth=auth)
                self.assertEqual(status, 401)
                self.assertEqual(headers["WWW-Authenticate"], 'Basic realm="skill-hall", charset="UTF-8"')
                self.assertEqual(headers["Cache-Control"], "no-store")
                self.assertNotIn(b"alpha", body)

    def test_any_user_name_goes_with_the_password(self):
        for user in ("", "admin", "someone else"):
            with self.subTest(user=user):
                self.assertEqual(request(self.port, "GET", "/", auth=basic(PASSWORD, user))[0], 200)

    def test_any_host_name_passes_when_none_is_listed(self):
        for host in ("my-box.lan", "192.0.2.10:8765", "[2001:db8::1]:80"):
            with self.subTest(host=host):
                self.assertEqual(request(self.port, "GET", "/", host=host, auth=basic(PASSWORD))[0], 200)

    def test_it_stays_read_only_and_inside_the_manifest(self):
        self.assertEqual(request(self.port, "POST", "/", auth=basic(PASSWORD))[0], 405)
        for path in ("/../outside.txt", "/%2e%2e/x", "/manifest.jsonx", "/s/anything/index.html"):
            with self.subTest(path=path):
                self.assertEqual(request(self.port, "GET", path, auth=basic(PASSWORD))[0], 404)

    def test_ten_wrong_passwords_block_that_client_for_a_while_even_with_the_right_one(self):
        for _ in range(srv.FAILURES_ALLOWED):
            self.assertEqual(request(self.port, "GET", "/", auth=basic("wrong password!"))[0], 401)
        status, headers, _ = request(self.port, "GET", "/", auth=basic(PASSWORD))
        self.assertEqual(status, 429)
        self.assertEqual(headers["Retry-After"], str(int(srv.FAILURE_WINDOW)))
        self.server.failures.clear()
        self.assertEqual(request(self.port, "GET", "/", auth=basic(PASSWORD))[0], 200)

    def test_asking_without_any_password_is_not_counted_as_a_wrong_one(self):
        for _ in range(srv.FAILURES_ALLOWED + 2):
            request(self.port, "GET", "/")
        self.assertEqual(request(self.port, "GET", "/", auth=basic(PASSWORD))[0], 200)


class AllowedHosts(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        out, manifest = _bundle(cls)
        cls.loop = UiServer(out, manifest, port=0, allow_hosts=("Skills.Example",))
        cls.net = UiServer(out, manifest, port=0, host="localhost", password_hash=hash_password(PASSWORD),
                           allow_hosts=("skills.example",))
        for s in (cls.loop, cls.net):
            s.start()

    @classmethod
    def tearDownClass(cls) -> None:
        for s in (cls.loop, cls.net):
            s.shutdown()
            s.server_close()

    def test_a_listed_name_passes_with_or_without_the_port_and_others_are_400(self):
        loop_path = f"/s/{self.loop.token}/"
        for server, path, auth in ((self.loop, loop_path, None), (self.net, "/", basic(PASSWORD))):
            for host, want in (("skills.example", 200), (f"SKILLS.example:{server.port}", 200),
                               ("evil.example", 400), (f"localhost:{server.port}", 200)):
                with self.subTest(server=server.host, host=host):
                    self.assertEqual(request(server.port, "GET", path, host=host, auth=auth)[0], want)


class Command(unittest.TestCase):
    def setUp(self) -> None:
        self.h = Home(self)
        self.h.skill("src", "alpha")
        self.h.config({"sources": ["~/src"]})
        self.file = self.h.home / ".config" / "skill-hall" / "ui-password"

    def set_password(self, text: str) -> subprocess.CompletedProcess:
        return subprocess.run([sys.executable, "-m", "skill_hall", "ui", "password"], input=text, text=True,
                              env=clean_env(self.h.home), capture_output=True, timeout=60)

    def test_password_keeps_only_a_hash_readable_by_this_user(self):
        done = self.set_password(PASSWORD + "\n")
        self.assertEqual(done.returncode, 0, done.stderr)
        self.assertNotIn(str(self.h.home), done.stdout)
        stored = self.file.read_text()
        self.assertNotIn(PASSWORD, stored)
        self.assertTrue(check_password(stored, PASSWORD))
        self.assertEqual(stat.S_IMODE(self.file.stat().st_mode), 0o600)
        self.assertEqual(sorted(p.name for p in self.file.parent.iterdir() if p.name.startswith(".")), [])

    def test_a_short_password_changes_nothing(self):
        self.assertEqual(self.set_password(PASSWORD + "\n").returncode, 0)
        before = self.file.read_text()
        done = self.set_password("short\n")
        self.assertEqual(done.returncode, 2)
        self.assertIn("at least 12", done.stderr)
        self.assertEqual(self.file.read_text(), before)

    def test_with_a_password_another_host_serves_the_page_behind_it(self):
        self.assertEqual(self.set_password(PASSWORD + "\n").returncode, 0)
        proc = subprocess.Popen([sys.executable, "-m", "skill_hall", "ui", "--host", "localhost", "--port", "0",
                                 "--cache", str(self.h.root / "cache")], cwd=self.h.home, text=True,
                                env={**clean_env(self.h.home), "PYTHONUNBUFFERED": "1"},
                                stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        try:
            port = None
            for _ in range(20):
                m = re.match(r"^Open http://localhost:(\d+)/$", proc.stdout.readline().strip())
                if m:
                    port = int(m.group(1))
                    break
            self.assertIsNotNone(port, "no address printed")
            self.assertEqual(request(port, "GET", "/")[0], 401)
            self.assertEqual(request(port, "GET", "/", auth=basic(PASSWORD))[0], 200)
        finally:
            proc.send_signal(signal.SIGINT)
            self.assertEqual(proc.wait(timeout=20), 0)
            err = proc.stderr.read()
            proc.stdout.close()
            proc.stderr.close()
        self.assertIn("plain HTTP", err)
        self.assertIn("VPN", err)


if __name__ == "__main__":
    unittest.main()
