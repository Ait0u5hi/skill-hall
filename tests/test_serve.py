"""`skill-hall serve` (serve.py): which skills and files are served and how their text is published, the keys that may
read them, and the HTTP rules: no key or an events key is refused, no browser page, HTTPS off this machine, and each
SKILL.md read recorded as a load under the key's machine."""

from __future__ import annotations

import json
import os
import shutil
import socket
import ssl
import subprocess
import tempfile
import threading
import unittest
import urllib.error
import urllib.request
from pathlib import Path

from catalog_fixtures import Home
from skill_hall.catalog import build_catalog
from skill_hall.config import load_config
from skill_hall.hub import Keys
from skill_hall.lint import lint_dir
from skill_hall.serve import EXTENSION, ServeError, SkillServer, answer, snapshot, unchecked_reason
from skill_hall.skillscan import scan_dir
from skill_hall.usage import SCHEMA, read_events, usage_dir

MODERN = {"io.modelcontextprotocol/protocolVersion": "2026-07-28"}


def rpc(method: str, params: dict | None = None, rid: int = 1) -> dict:
    return {"jsonrpc": "2.0", "id": rid, "method": method, "params": {**(params or {}), "_meta": MODERN}}


class Library(unittest.TestCase):
    """A home with two sources, an agent tool's own folder, and one folder outside the home."""

    @classmethod
    def setUpClass(cls) -> None:
        h = cls.h = Home(_Cleanups(cls))
        cls.secret = h.root / "secret.txt"
        cls.secret.write_text("SECRET-OUTSIDE\n", encoding="utf-8")
        first = h.skill("team/skills", "alpha", body=f"Notes live in {h.home}/notes.\n",
                        files={"refs/guide.md": "Read me.\n", ".hidden": "no\n", "blob.bin": b"\xff\xfe\x00",
                               "__pycache__/x.pyc": b"\x00"})
        os.symlink(cls.secret, first / "leak.md")
        os.symlink(first / "refs" / "guide.md", first / "inside-link.md")
        h.skill("other/skills", "alpha", body="The later source's copy.\n")
        h.skill("other/skills", "beta", body="Beta.\n")
        h.skill(".claude/skills", "agent-only", body="Only in an agent tool's folder.\n")
        h.skill("team/skills", "Bad_Name", frontmatter="name: Bad_Name\ndescription: d\n")
        cls.outside = h.root / "outside-src"
        outside_skill = cls.outside / "gamma"
        outside_skill.mkdir(parents=True)
        (outside_skill / "SKILL.md").write_text(f"---\nname: gamma\ndescription: Kept in {cls.outside}.\n---\n\n"
                                                f"Files are in {cls.outside}/gamma.\n", encoding="utf-8")
        cls.config = h.config({"sources": [str(h.home / "team/skills"), str(h.home / "other/skills"),
                                           str(cls.outside)]})
        cfg = load_config(cls.config, h.home, explicit=True)
        cls.snap = snapshot(build_catalog(cfg, h.home), h.home)

    def test_the_earliest_source_wins_and_agent_folders_are_not_served(self):
        self.assertEqual(sorted(self.snap.skills), ["alpha", "beta", "gamma"])
        self.assertIn(b"Notes live in", self.snap.skills["alpha"].files["SKILL.md"])

    def test_only_plain_utf8_files_inside_the_folder_are_served(self):
        files = self.snap.skills["alpha"].files
        self.assertEqual(sorted(files), ["SKILL.md", "refs/guide.md"])
        self.assertFalse(any(b"SECRET-OUTSIDE" in data for s in self.snap.skills.values() for data in s.files.values()))
        notes = "\n".join(self.snap.notes)
        self.assertIn("leak.md", notes)
        self.assertIn("inside-link.md", notes)
        self.assertIn("blob.bin", notes)
        self.assertIn("Bad_Name: left out", notes)

    def test_text_is_published_as_site_publishes_it(self):
        everything = b"".join(d for s in self.snap.skills.values() for d in s.files.values())
        everything += json.dumps([s.frontmatter for s in self.snap.skills.values()]).encode()
        self.assertNotIn(str(self.h.home).encode(), everything)
        self.assertNotIn(str(self.outside).encode(), everything)
        self.assertIn(b"~/notes", self.snap.skills["alpha"].files["SKILL.md"])
        self.assertIn(b"<external-", self.snap.skills["gamma"].files["SKILL.md"])
        self.assertIn("<external-", self.snap.skills["gamma"].frontmatter["description"])

    def test_listing_gives_each_file_a_digest_and_reading_a_skill_md_is_a_load(self):
        loads = []
        listed = answer(rpc("skills/list"), self.snap.skills, lambda s, m: loads.append(s.name))["result"]["skills"]
        alpha = next(s for s in listed if s["uri"] == "skill://alpha/SKILL.md")
        self.assertEqual({r["uri"] for r in alpha["resources"]}, {"skill://alpha/SKILL.md", "skill://alpha/refs/guide.md"})
        self.assertTrue(all(r["digest"].startswith("sha256:") for r in alpha["resources"]))
        self.assertEqual(loads, [])
        read = answer(rpc("resources/read", {"uri": "skill://alpha/refs/guide.md"}), self.snap.skills,
                      lambda s, m: loads.append(s.name))
        self.assertEqual(read["result"]["contents"][0]["text"], "Read me.\n")
        self.assertEqual(loads, [])
        answer(rpc("resources/read", {"uri": "skill://alpha/SKILL.md"}), self.snap.skills,
               lambda s, m: loads.append(s.name))
        self.assertEqual(loads, ["alpha"])

    def test_a_modern_result_says_it_is_complete(self):
        modern = answer(rpc("skills/list"), self.snap.skills, lambda s, m: None)["result"]
        self.assertEqual(modern["resultType"], "complete")
        self.assertEqual(answer({"jsonrpc": "2.0", "id": 1, "method": "server/discover"}, {}, lambda s, m: None)
                         ["result"]["resultType"], "complete")
        old = answer({"jsonrpc": "2.0", "id": 2, "method": "skills/list"}, self.snap.skills, lambda s, m: None)
        self.assertNotIn("resultType", old["result"])

    def test_unknown_and_escaping_uris_are_refused(self):
        for uri in ("skill://alpha/../beta/SKILL.md", "skill://alpha/leak.md", "skill://nope/SKILL.md",
                    "file:///etc/passwd", "skill://alpha/.hidden", 7):
            reply = answer(rpc("resources/read", {"uri": uri}), self.snap.skills, lambda s, m: None)
            self.assertIn("error", reply, uri)

    def test_discovery_declares_the_extension_and_no_tools(self):
        found = answer(rpc("server/discover"), {}, lambda s, m: None)["result"]
        self.assertIn(EXTENSION, found["capabilities"]["extensions"])
        self.assertNotIn("tools", found["capabilities"])
        self.assertEqual(answer(rpc("tools/list"), {}, lambda s, m: None)["result"]["tools"], [])
        old = answer({"jsonrpc": "2.0", "id": 2, "method": "initialize", "params": {"protocolVersion": "2025-06-18"}},
                     {}, lambda s, m: None)["result"]
        self.assertEqual(old["protocolVersion"], "2025-06-18")
        self.assertIsNone(answer({"jsonrpc": "2.0", "method": "notifications/initialized"}, {}, lambda s, m: None))
        wrong = answer({**rpc("skills/list"), "params": {"_meta": {"io.modelcontextprotocol/protocolVersion": "1999"}}},
                       {}, lambda s, m: None)
        self.assertEqual(wrong["error"]["code"], -32022)


class Http(unittest.TestCase):
    def setUp(self) -> None:
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        h = Home(self)
        h.skill("team/skills", "alpha")
        cfg = load_config(h.config({"sources": [str(h.home / "team/skills")]}), h.home, explicit=True)
        self.snap = snapshot(build_catalog(cfg, h.home), h.home)
        self.keys = Keys(self.root / "hub-keys.json")
        self.reader = self.keys.add("laptop", "skills")
        self.sender = self.keys.add("desktop")
        self.state = self.root / "state"

    def start(self, tls=None) -> SkillServer:
        server = SkillServer(self.snap, self.keys, self.state, "127.0.0.1", 0, tls)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        self.addCleanup(server.server_close)
        self.addCleanup(server.shutdown)
        return server

    def post(self, server, body, key=None, headers=None, context=None, method="POST"):
        data = body if isinstance(body, bytes) else json.dumps(body).encode()
        req = urllib.request.Request(server.url(), data=data if method == "POST" else None, method=method,
                                     headers={"Content-Type": "application/json", **({"Authorization": f"Bearer {key}"}
                                              if key else {}), **(headers or {})})
        try:
            with urllib.request.urlopen(req, timeout=10, context=context) as r:
                raw = r.read()
                return r.status, json.loads(raw) if raw else None
        except urllib.error.HTTPError as e:
            raw = e.read()
            return e.code, json.loads(raw) if raw else None

    def test_only_a_skills_key_reads(self):
        server = self.start()
        self.assertEqual(self.post(server, rpc("skills/list"))[0], 401)
        self.assertEqual(self.post(server, rpc("skills/list"), self.sender)[0], 401)
        status, body = self.post(server, rpc("skills/list"), self.reader)
        self.assertEqual(status, 200)
        self.assertEqual([s["uri"] for s in body["result"]["skills"]], ["skill://alpha/SKILL.md"])

    def test_a_skills_key_cannot_send_events_and_an_old_key_cannot_read(self):
        self.assertIsNone(self.keys.machine_of(f"Bearer {self.reader}"))
        self.assertEqual(self.keys.machine_of(f"Bearer {self.sender}"), "desktop")
        data = json.loads(self.keys.path.read_text())
        del data["machines"]["desktop"]["scopes"]  # a key written before scopes existed
        self.keys.path.write_text(json.dumps(data))
        self.assertEqual(self.keys.machine_of(f"Bearer {self.sender}"), "desktop")
        self.assertIsNone(self.keys.machine_of(f"Bearer {self.sender}", scope="skills"))

    def test_browser_pages_other_methods_and_other_bodies_are_refused(self):
        server = self.start()
        self.assertEqual(self.post(server, rpc("skills/list"), self.reader, {"Origin": "https://example.invalid"})[0],
                         403)
        self.assertEqual(self.post(server, rpc("skills/list"), self.reader, {"Content-Type": "text/plain"})[0], 415)
        self.assertEqual(self.post(server, b"{not json", self.reader)[0], 400)
        self.assertEqual(self.post(server, None, self.reader, method="GET")[0], 405)

    def test_deep_nesting_and_bad_batches_get_an_answer(self):
        server = self.start()
        status, body = self.post(server, b"[" * 100_000, self.reader)
        self.assertEqual((status, body["error"]["code"]), (400, -32700), "nested past the parser: a parse error")
        self.assertEqual(self.post(server, [], self.reader)[0], 400, "an empty batch is not a request")
        self.assertEqual(self.post(server, [rpc("ping", rid=n) for n in range(101)], self.reader)[0], 400,
                         "every message of a batch gets an answer or the batch is refused, never cut short")
        status, body = self.post(server, [rpc("ping", rid=n) for n in range(100)], self.reader)
        self.assertEqual((status, len(body)), (200, 100))

    def test_a_failed_request_names_no_client(self):
        import contextlib
        import io
        server = SkillServer(self.snap, self.keys, self.state, "127.0.0.1", 0)
        self.addCleanup(server.server_close)
        for exc in (ssl.SSLError("bad handshake"), ConnectionResetError(), KeyError("x")):
            err = io.StringIO()
            with contextlib.redirect_stderr(err):
                try:
                    raise exc
                except Exception:
                    server.handle_error(None, ("client.invalid", 4242))
            self.assertNotIn("client.invalid", err.getvalue())
            self.assertEqual(err.getvalue(), "" if isinstance(exc, OSError) else
                             "skill-hall serve: a request failed (KeyError)\n")

    def test_a_skill_md_read_is_recorded_under_the_keys_machine(self):
        server = self.start()
        status, body = self.post(server, rpc("resources/read", {"uri": "skill://alpha/SKILL.md"}), self.reader)
        self.assertEqual(status, 200)
        self.assertIn("Do the one thing", body["result"]["contents"][0]["text"])
        events = list(read_events(usage_dir(self.state), SCHEMA))
        self.assertEqual(len(events), 1)
        self.assertEqual((events[0]["skill"], events[0]["machine"], events[0]["via"]), ("alpha", "laptop", "mcp"))
        self.assertRegex(events[0]["skill_sha256"], r"^[0-9a-f]{64}$")

    def test_one_key_cannot_inflate_a_skills_loads(self):
        from skill_hall import serve as servemod
        server = self.start()
        now = [1000.0]
        server.clock = lambda: now[0]
        read = rpc("resources/read", {"uri": "skill://alpha/SKILL.md"})
        for _ in range(5):  # a burst: every read is served, one load is counted
            self.assertEqual(self.post(server, read, self.reader)[0], 200)
        self.assertEqual(len(list(read_events(usage_dir(self.state), SCHEMA))), 1)
        now[0] += servemod.LOAD_GAP_SECONDS
        self.post(server, read, self.reader)
        self.assertEqual(len(list(read_events(usage_dir(self.state), SCHEMA))), 2)
        for _ in range(servemod.LOADS_PER_HOUR + 10):  # spaced out, but past the hourly cap
            now[0] += servemod.LOAD_GAP_SECONDS
            self.post(server, read, self.reader)
        self.assertEqual(len(list(read_events(usage_dir(self.state), SCHEMA))), servemod.LOADS_PER_HOUR)
        now[0] += 3600
        self.post(server, read, self.reader)
        self.assertEqual(len(list(read_events(usage_dir(self.state), SCHEMA))), servemod.LOADS_PER_HOUR + 1)

    def test_off_this_machine_only_with_https(self):
        with self.assertRaises(ServeError):
            SkillServer(self.snap, self.keys, self.state, "0.0.0.0", 0)

    @unittest.skipUnless(shutil.which("openssl"), "openssl makes the test certificate")
    def test_https_serves(self):
        cert, key = self.root / "cert.pem", self.root / "key.pem"
        subprocess.run(["openssl", "req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "1", "-subj", "/CN=127.0.0.1",
                        "-keyout", str(key), "-out", str(cert)], check=True, capture_output=True, timeout=60)
        server = self.start((cert, key))
        self.assertTrue(server.url().startswith("https://"))
        context = ssl.create_default_context(cafile=str(cert))
        context.check_hostname = False
        status, body = self.post(server, rpc("skills/list"), self.reader, context=context)
        self.assertEqual(status, 200)
        # A client that connects and never starts the handshake holds up no one else.
        stalled = socket.create_connection(server.server_address[:2], timeout=5)
        self.addCleanup(stalled.close)
        self.assertEqual(self.post(server, rpc("skills/list"), self.reader, context=context)[0], 200)


class Checked(unittest.TestCase):
    """A skill is served only when lint passed and a Gitleaks scan found nothing on its current version."""

    def setUp(self) -> None:
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.state = Path(tmp.name)
        self.skill = {"name": "alpha", "reference_variant": "v2"}

    def records(self, lint=None, scan=None) -> None:
        for folder, rec in ((lint_dir(self.state), lint), (scan_dir(self.state), scan)):
            folder.mkdir(parents=True, exist_ok=True)
            if rec is not None:
                (folder / "alpha.json").write_text(json.dumps({"skill": "alpha", **rec}))

    def reason(self) -> str | None:
        return unchecked_reason(self.skill, self.state)

    def test_each_missing_or_failed_check_keeps_it_out(self):
        clean_scan = {"variant": "v2", "tools": {"gitleaks": {"ran": True}}, "by_severity": {"low": 3, "medium": 0,
                                                                                              "high": 0}}
        self.assertIn("not linted", self.reason())
        self.records(lint={"variant": "v1", "passed": True})
        self.assertIn("changed since it was linted", self.reason())
        self.records(lint={"variant": "v2", "passed": False, "rules": 1})
        self.assertIn("lint found problems", self.reason())
        self.records(lint={"variant": "v2", "passed": True})
        self.assertIn("not scanned", self.reason())
        self.records(scan={**clean_scan, "variant": "v1"})
        self.assertIn("changed since it was scanned", self.reason())
        self.records(scan={**clean_scan, "tools": {"gitleaks": {"ran": False}}})
        self.assertIn("Gitleaks did not run", self.reason())
        self.records(scan={**clean_scan, "by_severity": {"low": 0, "medium": 1, "high": 0}})
        self.assertIn("1 finding at medium", self.reason())
        self.records(scan=clean_scan)
        self.assertIsNone(self.reason())  # low findings are under the default floor

    def test_a_record_that_failed_under_older_rules_is_judged_again(self):
        self.records(lint={"variant": "v2", "passed": False})
        self.assertIn("linted under older rules", self.reason(), "sync.check_new lints it again")
        self.records(lint={"variant": "v2", "passed": True}, scan={"variant": "v2", "tools": {"gitleaks": {"ran": True}},
                                                                  "by_severity": {}})
        self.assertIsNone(self.reason(), "one that passed stays: the newer rules only relax")

    def test_the_snapshot_applies_it(self):
        h = Home(self)
        h.skill("team/skills", "alpha")
        cfg = load_config(h.config({"sources": [str(h.home / "team/skills")]}), h.home, explicit=True)
        snap = snapshot(build_catalog(cfg, h.home), h.home, self.state)
        self.assertEqual(snap.skills, {})
        self.assertIn("alpha: left out; not linted", "\n".join(snap.notes))


class _Cleanups:
    def __init__(self, cls) -> None:
        self.cls = cls

    def addCleanup(self, function, *args, **kwargs) -> None:  # noqa: N802 - unittest's name
        self.cls.addClassCleanup(function, *args, **kwargs)


if __name__ == "__main__":
    unittest.main()
