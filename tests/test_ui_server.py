"""The web view's server, `skill-hall ui` (ADR 0008), on 127.0.0.1: the page at / for this user's own browser, a
refusal for any other request while no page password is set, GET and HEAD only, only the files the bundle's manifest
lists, and the same security headers on every answer. The sign-in itself is in test_ui_network.py."""

from __future__ import annotations

import http.client
import json
import os
import re
import stat
import signal
import socket
import subprocess
import sys
import unittest

from catalog_fixtures import Home, clean_env
from skill_hall import server as srv
from skill_hall.server import UiServer

POLICY = ("default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; "
          "base-uri 'none'; form-action 'none'; frame-ancestors 'none'; require-trusted-types-for 'script'")
HEADERS = {
    "Content-Security-Policy": POLICY,
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    "Cross-Origin-Resource-Policy": "same-origin",
    "Cache-Control": "no-store",
}


class _ClassCleanups:
    """Lets a Home made in setUpClass remove its folder after the class's tests."""

    def __init__(self, cls) -> None:
        self.cls = cls

    def addCleanup(self, function, *args, **kwargs) -> None:
        self.cls.addClassCleanup(function, *args, **kwargs)


class Served(unittest.TestCase):
    """A real bundle written by `skill-hall site`, served in-process on a free port."""

    @classmethod
    def setUpClass(cls) -> None:
        cls.h = Home(_ClassCleanups(cls))
        cls.h.skill("src", "alpha")
        cls.h.config({"sources": ["~/src"]})
        cls.out = cls.h.root / "bundle"
        done = cls.h.run("site", "--out", str(cls.out))
        if done.returncode != 0:
            raise AssertionError(f"site failed: {done.stderr}")
        (cls.out / "secret.txt").write_text("in the folder but not in the manifest\n")
        (cls.h.root / "outside.txt").write_text("outside the bundle folder\n")
        manifest = json.loads((cls.out / "manifest.json").read_text(encoding="utf-8"))["files"]
        cls.server = UiServer(cls.out, manifest, port=0, password_path=cls.h.root / "no-password" / "page-password")
        cls.server.peer_kind = lambda peer, here: "me"  # this user's own browser (the kernel check: test_ui_network)
        cls.server.start()
        cls.port = cls.server.port
        cls.prefix = "/"

    @classmethod
    def tearDownClass(cls) -> None:
        cls.server.shutdown()
        cls.server.server_close()

    def request(self, method: str, path: str, host: str | None = "default") -> tuple[int, dict, bytes]:
        conn = http.client.HTTPConnection("127.0.0.1", self.port, timeout=10)
        try:
            conn.putrequest(method, path, skip_host=True, skip_accept_encoding=True)
            if host == "default":
                conn.putheader("Host", f"127.0.0.1:{self.port}")
            elif host is not None:
                conn.putheader("Host", host)
            conn.endheaders()
            resp = conn.getresponse()
            return resp.status, dict(resp.getheaders()), resp.read()
        finally:
            conn.close()

    def raw(self, data: bytes) -> bytes:
        with socket.create_connection(("127.0.0.1", self.port), timeout=10) as s:
            s.sendall(data)
            chunks = []
            while True:
                chunk = s.recv(65536)
                if not chunk:
                    break
                chunks.append(chunk)
        return b"".join(chunks)

    def assertHeaders(self, headers: dict, what: str) -> None:
        for key, value in HEADERS.items():
            self.assertEqual(headers.get(key), value, f"{what}: {key}")


class Answers(Served):
    def test_the_page_and_its_files_are_served_at_the_root(self):
        for name, kind in (("", "text/html"), ("index.html", "text/html"), ("app.js", "text/javascript"),
                           ("app.css", "text/css"), ("catalog.json", "application/json"),
                           ("bundle.json", "application/json"), ("icon.svg", "image/svg+xml")):
            with self.subTest(name=name):
                status, headers, body = self.request("GET", self.prefix + name)
                self.assertEqual(status, 200)
                self.assertTrue(headers["Content-Type"].startswith(kind), headers["Content-Type"])
                self.assertEqual(int(headers["Content-Length"]), len(body))

    def test_a_query_string_is_ignored(self):
        self.assertEqual(self.request("GET", self.prefix + "app.js?v=1")[0], 200)

    def test_head_answers_without_a_body(self):
        status, headers, body = self.request("HEAD", self.prefix + "index.html")
        self.assertEqual(status, 200)
        self.assertGreater(int(headers["Content-Length"]), 0)
        # http.client never reads a body after HEAD, so the bytes on the wire are checked.
        reply = self.raw(f"HEAD {self.prefix}index.html HTTP/1.1\r\nHost: 127.0.0.1:{self.port}\r\n"
                         "Connection: close\r\n\r\n".encode())
        head, _, rest = reply.partition(b"\r\n\r\n")
        self.assertTrue(head.startswith(b"HTTP/1.1 200 "), head[:40])
        self.assertEqual(rest, b"")


class Refusals(Served):
    def test_a_request_addressed_to_another_name_is_refused_while_no_password_is_set(self):
        for host in ("evil.example", f"evil.example:{self.port}", "127.0.0.1", f"127.0.0.2:{self.port}",
                     f"127.0.0.1:{self.port + 1}", "", None):
            with self.subTest(host=host):
                status, _, body = self.request("GET", self.prefix, host=host)
                self.assertEqual(status, 403)
                self.assertIn(b"addressed to 127.0.0.1", body)
                self.assertNotIn(b"alpha", body)
        for host in (f"127.0.0.1:{self.port}", f"localhost:{self.port}"):
            with self.subTest(host=host):
                self.assertEqual(self.request("GET", self.prefix, host=host)[0], 200)

    def test_a_path_holding_a_byte_outside_ascii_is_404_with_the_headers(self):
        data = b"GET /\xe9ndex.html HTTP/1.1\r\nHost: 127.0.0.1:%d\r\nConnection: close\r\n\r\n" % self.port
        head = self.raw(data).split(b"\r\n\r\n", 1)[0].decode("latin-1")
        self.assertRegex(head.splitlines()[0] if head else "", r"^HTTP/1\.[01] 404 ")
        self.assertHeaders(dict(line.split(": ", 1) for line in head.splitlines()[1:] if ": " in line), "non-ASCII path")

    def test_only_get_and_head_are_answered(self):
        for method in ("POST", "PUT", "DELETE", "PATCH", "OPTIONS", "TRACE", "PROPFIND"):
            with self.subTest(method=method):
                status, headers, _ = self.request(method, self.prefix + "index.html")
                self.assertIn(status, (405, 501) if method == "PROPFIND" else (405,))
                if status == 405:
                    self.assertEqual(headers.get("Allow"), "GET, HEAD")

    def test_paths_that_leave_the_bundle_or_are_not_in_its_manifest_are_404(self):
        for rest in ("../outside.txt", "../catalog.json", "%2e%2e/outside.txt", "%2E%2E%2Foutside.txt",
                     "..%2foutside.txt", "%2e%2e/", "texts/../../outside.txt", "/etc/passwd", "%2Fetc%2Fpasswd",
                     "secret.txt", "manifest.json", "nothing-here.js", "texts/", "%00index.html"):
            with self.subTest(rest=rest):
                status, _, body = self.request("GET", self.prefix + rest)
                self.assertEqual(status, 404, body[:200])
                self.assertNotIn(b"outside the bundle folder", body)
                self.assertNotIn(b"not in the manifest", body)


class Headers(Served):
    def test_every_answer_carries_the_policy_and_the_other_headers(self):
        answers = {
            "200": self.request("GET", self.prefix),
            "200 HEAD": self.request("HEAD", self.prefix + "app.js"),
            "403": self.request("GET", "/", host="evil.example"),
            "404": self.request("GET", self.prefix + "../outside.txt"),
            "405": self.request("POST", self.prefix),
        }
        for what, (status, headers, _) in answers.items():
            with self.subTest(what=what):
                self.assertEqual(str(status), what.split()[0])
                self.assertHeaders(headers, what)

    def test_errors_the_http_library_raises_itself_carry_the_headers(self):
        for what, data in (("malformed request line", b"NONSENSE\r\n\r\n"),
                           ("HTTP/0.9 request", b"GET /\r\n\r\n"),
                           ("unsupported version", b"GET / HTTP/9.9\r\nHost: x\r\n\r\n")):
            with self.subTest(what=what):
                head = self.raw(data).split(b"\r\n\r\n", 1)[0].decode("latin-1")
                self.assertRegex(head.splitlines()[0], r"^HTTP/1\.[01] [45]\d\d ")
                headers = dict(line.split(": ", 1) for line in head.splitlines()[1:] if ": " in line)
                self.assertHeaders(headers, what)


class Vanished(Served):
    def test_a_listed_file_gone_from_disk_is_404_with_the_headers(self):
        (self.out / "icon.svg").unlink()
        status, headers, _ = self.request("GET", self.prefix + "icon.svg")
        self.assertEqual(status, 404)
        self.assertHeaders(headers, "a listed file gone from disk")
        self.assertEqual(self.request("GET", self.prefix + "index.html")[0], 200, "the server keeps answering")


class UiRun:
    """`skill-hall ui` as a program: its address, a GET through it, and Ctrl-C."""

    def __init__(self, test, h: Home, *args: str, umask: int | None = None) -> None:
        self.proc = subprocess.Popen([sys.executable, "-m", "skill_hall", "ui", "--port", "0", *args], cwd=h.home,
                                     env={**clean_env(h.home), "PYTHONUNBUFFERED": "1"}, text=True,
                                     stdout=subprocess.PIPE, stderr=subprocess.PIPE,
                                     preexec_fn=(lambda: os.umask(umask)) if umask is not None else None)
        test.addCleanup(self.stop)
        self.port = None
        for _ in range(20):
            m = re.match(r"^Open http://127\.0\.0\.1:(\d+)/$", self.proc.stdout.readline().strip())
            if m:
                self.port = int(m.group(1))
                break
        if self.port is None:
            try:
                _, err = self.proc.communicate(timeout=20)
            except subprocess.TimeoutExpired:
                self.proc.kill()
                _, err = self.proc.communicate()
            test.fail(f"skill-hall ui printed no address: {err[:2000]}")

    def get(self, name: str) -> tuple[int, bytes]:
        conn = http.client.HTTPConnection("127.0.0.1", self.port, timeout=10)
        try:
            conn.request("GET", f"/{name}")
            resp = conn.getresponse()
            return resp.status, resp.read()
        except (OSError, http.client.HTTPException) as exc:
            return 0, str(exc).encode()
        finally:
            conn.close()

    def stop(self) -> None:
        if self.proc.poll() is None:
            self.proc.send_signal(signal.SIGINT)
            try:
                self.proc.wait(timeout=20)
            except subprocess.TimeoutExpired:
                self.proc.kill()
                self.proc.wait(timeout=20)
        for stream in (self.proc.stdout, self.proc.stderr):
            stream.close()


class Runs(unittest.TestCase):
    """What one run of `skill-hall ui` writes, and what it leaves to other runs."""

    def setUp(self) -> None:
        self.h = Home(self)
        self.h.skill("src", "alpha")
        self.h.config({"sources": ["~/src"]})
        self.cache = self.h.root / "cache"

    def text_of(self, run: UiRun) -> str:
        status, data = run.get("bundle.json")
        self.assertEqual(status, 200)
        (entry,) = json.loads(data)["texts"].values()
        return entry["file"]

    def test_a_second_run_that_cannot_listen_leaves_the_first_runs_files_alone(self):
        first = UiRun(self, self.h, "--cache", str(self.cache))
        text = self.text_of(first)
        self.assertEqual(first.get(text)[0], 200)
        (self.h.home / "src" / "alpha" / "SKILL.md").write_text("---\nname: alpha\ndescription: d\n---\n\nNew.\n")
        done = self.h.run("ui", "--port", str(first.port), "--cache", str(self.cache))
        self.assertEqual(done.returncode, 2, done.stderr)
        self.assertIn("cannot listen", done.stderr)
        self.assertEqual(first.get(text)[0], 200)

    def test_two_runs_at_once_each_keep_their_own_files(self):
        first = UiRun(self, self.h, "--cache", str(self.cache))
        text = self.text_of(first)
        (self.h.home / "src" / "alpha" / "SKILL.md").write_text("---\nname: alpha\ndescription: d\n---\n\nNew.\n")
        second = UiRun(self, self.h, "--cache", str(self.cache))
        self.assertNotEqual(self.text_of(second), text)
        self.assertEqual(first.get(text)[0], 200)

    def test_what_an_earlier_run_left_does_not_block_the_next(self):
        self.cache.mkdir()
        (self.cache / "catalog.json").write_text("{}\n")
        (self.cache / "texts").mkdir()
        (self.cache / "texts" / "partial.txt").write_text("partial\n")
        gone = self.cache / "run-999999999-abcdefgh"  # a process id above any kernel's limit
        (gone / "export").mkdir(parents=True)
        (gone / "export" / "catalog.json").write_text("{}\n")
        (gone / ".skill-hall-work").write_text("made by skill-hall\n")
        unmarked = self.cache / "run-999999998-ijklmnop"  # a run stopped before it marked its folder
        unmarked.mkdir()
        run = UiRun(self, self.h, "--cache", str(self.cache))
        self.assertEqual(run.get("index.html")[0], 200)
        self.assertFalse(gone.exists(), "a run folder whose process has ended is removed")
        self.assertFalse(unmarked.exists(), "an empty one too")

    def test_a_folder_of_the_users_named_like_a_run_folder_is_left_alone(self):
        names = ("run-999999999-final", "run-999999999-abcdefgh", "run-999999999-abcdefgh.bak", "run-7-notes")
        for name in names:
            (self.cache / name / "sub").mkdir(parents=True)
            (self.cache / name / "sub" / "file.txt").write_text("mine\n")
        run = UiRun(self, self.h, "--cache", str(self.cache))
        self.assertEqual(run.get("index.html")[0], 200)
        run.stop()
        for name in names:
            with self.subTest(name=name):
                self.assertEqual((self.cache / name / "sub" / "file.txt").read_text(), "mine\n")

    def test_a_run_removes_its_files_when_it_stops(self):
        run = UiRun(self, self.h, "--cache", str(self.cache))
        self.assertEqual(len([p for p in self.cache.iterdir() if p.name.startswith("run-")]), 1)
        run.stop()
        self.assertEqual(run.proc.returncode, 0)
        self.assertEqual([p.name for p in self.cache.iterdir() if p.name.startswith("run-")], [])

    def test_the_files_a_run_writes_are_readable_by_this_user_only(self):
        UiRun(self, self.h, umask=0o002)  # the default cache folder, under a home with no .cache yet
        root = self.h.home / ".cache"
        paths = [root, root / "skill-hall", root / "skill-hall" / "ui", *sorted((root / "skill-hall" / "ui").rglob("*"))]
        self.assertGreater(len(paths), 10)
        for path in paths:
            with self.subTest(path=str(path.relative_to(self.h.home))):
                mode = stat.S_IMODE(os.lstat(path).st_mode)
                self.assertEqual(mode, 0o700 if path.is_dir() else 0o600, oct(mode))


class Paths(unittest.TestCase):
    """The local view shows a folder outside the home folder as it is; --as-published shows what `site` writes."""

    def test_external_paths_are_shown_locally_and_labelled_as_published(self):
        h = Home(self)
        outside = h.root / "srv" / "skills"
        (outside / "alpha").mkdir(parents=True)
        (outside / "alpha" / "SKILL.md").write_text("---\nname: alpha\ndescription: d\n---\n\nBody.\n",
                                                    encoding="utf-8")
        h.config({"sources": [str(outside)]})
        cache = h.root / "cache"
        local = UiRun(self, h, "--cache", str(cache))
        status, data = local.get("catalog.json")
        self.assertEqual(status, 200)
        self.assertEqual([s["path"] for s in json.loads(data)["sources"]], [str(outside)])
        local.stop()
        published = UiRun(self, h, "--cache", str(cache), "--as-published")
        status, data = published.get("catalog.json")
        self.assertEqual(status, 200)
        self.assertNotIn(str(h.root).encode(), data)
        (path,) = [s["path"] for s in json.loads(data)["sources"]]
        self.assertRegex(path, r"^<external-\d+>$")


class SettingsSection(unittest.TestCase):
    """The local view carries what the configuration file says, for the Settings page; --as-published does not."""

    def test_a_local_run_carries_the_file_and_a_published_one_does_not(self):
        h = Home(self)
        h.skill("src", "alpha")
        h.config({"sources": ["~/src", {"path": "~/lib", "layout": "tiers"}], "ignore": ["*.log"],
                  "known_forks": [{"path": "~/forks/alpha", "reason": "kept apart on purpose"}],
                  "agents": {"codex": {"enabled": False}, "pi": {"folders": ["~/pi-skills"]}},
                  "ui": {"port": 8899}})
        cache = h.root / "cache"
        local = UiRun(self, h, "--cache", str(cache))
        status, data = local.get("bundle.json")
        self.assertEqual(status, 200)
        settings = json.loads(data)["settings"]
        self.assertEqual(settings["path"], "~/.config/skill-hall/config.yaml")
        self.assertTrue(settings["found"])
        self.assertEqual(settings["sources"], [{"path": "~/src", "layout": "flat", "from": None}, {"path": "~/lib", "layout": "tiers", "from": None}])
        self.assertEqual(settings["ignore"], ["*.log"])
        self.assertEqual(settings["known_forks"], [{"path": "~/forks/alpha", "reason": "kept apart on purpose"}])
        self.assertEqual(settings["agents"]["codex"], {"enabled": False, "folders": None, "listed": True})
        self.assertEqual(settings["agents"]["pi"], {"enabled": True, "folders": ["~/pi-skills"], "listed": True})
        self.assertEqual(settings["agents"]["claude-code"], {"enabled": True, "folders": None, "listed": False})
        self.assertEqual(settings["ui"], {"host": None, "port": 8899, "public_url": None, "mode": None, "served_host": "127.0.0.1",
                                          "served_port": local.port, "password_set": False,
                                          "first_account_minutes": 15, "org_login": False})
        self.assertNotIn(str(h.home).encode(), data)
        listing = json.loads(data)["measures"]["listing"]  # Claude Code's listing estimate, local view only
        self.assertEqual(listing["schema"], "skill-hall/listing@0")
        self.assertTrue(listing["summary"]["fits"])
        local.stop()
        published = UiRun(self, h, "--cache", str(cache), "--as-published")
        status, data = published.get("bundle.json")
        self.assertEqual(status, 200)
        self.assertNotIn("settings", json.loads(data))
        self.assertNotIn("measures", json.loads(data))

    def test_an_account_shows_as_on_and_never_its_hash(self):
        h = Home(self)
        h.skill("src", "alpha")
        cfg = h.config({"sources": ["~/src"]})
        accounts = srv.open_accounts(srv.password_file(cfg))
        accounts.set_up(accounts.open_setup(), "admin", "correct horse battery")  # `skill-hall ui password set`
        stored = accounts._one("SELECT password FROM accounts WHERE name = 'admin'")[0]
        self.assertTrue(stored.startswith("$argon2id$"))
        run = UiRun(self, h, "--cache", str(h.root / "cache"))
        status, data = run.get("bundle.json")
        self.assertEqual(status, 200)
        self.assertIs(json.loads(data)["settings"]["ui"]["password_set"], True)
        for each in ("index.html", "bundle.json", "catalog.json", "settings.js"):
            self.assertNotIn(stored.encode(), run.get(each)[1], each)
            self.assertNotIn(b"$argon2", run.get(each)[1], each)


class Command(unittest.TestCase):
    def setUp(self) -> None:
        self.h = Home(self)
        self.h.skill("src", "alpha")
        self.h.config({"sources": ["~/src"]})

    def test_a_bad_port_or_misplaced_password_word_exits_2_before_any_work(self):
        cache = self.h.root / "cache"
        for args in (("--port", "70000"), ("set",), ("--port", "0", "status")):
            with self.subTest(args=args):
                done = self.h.run("ui", *args, "--cache", str(cache))
                self.assertEqual(done.returncode, 2, done.stderr)
                self.assertFalse(cache.exists(), "the refusal came after work was done")
        done = self.h.run("ui", "--cache", str(cache), env={"SKILL_HALL_PORT": "eighty"})
        self.assertEqual(done.returncode, 2)
        self.assertIn("SKILL_HALL_PORT", done.stderr)

    def test_the_default_run_serves_this_users_browser_at_the_root_with_no_token(self):
        if not os.path.exists("/proc/net/tcp"):
            self.skipTest("no /proc/net/tcp: every browser signs in")
        run = UiRun(self, self.h, "--cache", str(self.h.root / "cache"))
        status, body = run.get("")
        self.assertEqual(status, 200)
        self.assertIn(b"app.js", body)
        self.assertEqual(json.loads(run.get("bundle.json")[1]).get("signin"), True, "the page may offer sign-out")

if __name__ == "__main__":
    unittest.main()
