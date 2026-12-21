"""A hub keeps a copy of a skill only a joined machine has (adopt.py): the hub's asks, what a machine packs and sends,
and what the hub takes, over its HTTP gate too."""

from __future__ import annotations

import base64
import io
import json
import os
import tempfile
import unittest
import zipfile
from pathlib import Path
from types import SimpleNamespace

from skill_hall import adopt
from skill_hall.hub import Hub, Keys, push_or_check
from skill_hall.jobs import JobRefused
from test_ui_network import _Served, request, session_of

GOOD_LEAKS = "#!/bin/sh\necho '[]'\n"  # a Gitleaks that finds nothing
BAD_LEAKS = ("#!/bin/sh\necho '[{\"RuleID\": \"generic-api-key\", \"File\": \"'\"$2\"'/notes.md\", "
             "\"StartLine\": 3, \"Description\": \"Generic API Key\"}]'\nexit 1\n")


def md(name: str) -> bytes:
    return f"---\nname: {name}\ndescription: Helps with {name} work.\n---\n\nDo it.\n".encode()


class _Catalog(dict):
    folders: dict


class Base(unittest.TestCase):
    def setUp(self) -> None:
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name).resolve()
        self.home = self.root / "home"
        (self.home / "lib").mkdir(parents=True)
        self.config = self.home / ".config" / "skill-hall" / "config.yaml"
        self.config.parent.mkdir(parents=True)
        self.config.write_text("sources:\n  - ~/lib\n")
        self.state = self.home / ".local" / "state" / "skill-hall"
        old = os.environ.pop("XDG_STATE_HOME", None)
        if old is not None:
            self.addCleanup(os.environ.__setitem__, "XDG_STATE_HOME", old)

    def tool(self, text: str) -> str:
        path = self.root / f"gitleaks-{len(text)}"
        path.write_text(text)
        path.chmod(0o755)
        return str(path)

    def machine_skill(self, name: str = "pdf", files: dict | None = None) -> Path:
        folder = self.root / "machine" / "skills" / name
        folder.mkdir(parents=True)
        (folder / "SKILL.md").write_bytes(md(name))
        for rel, data in (files or {}).items():
            path = folder / rel
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(data)
        return folder

    def catalog(self, folder: Path, variant: str = "sha256:aa11") -> dict:
        cat = _Catalog({"skills": [{"name": folder.name, "instances": ["i1"], "reference_variant": variant}],
                        "instances": [{"id": "i1", "variant": variant, "sources": [{"source": 1, "in_layout": True}]}]})
        cat.folders = {"i1": folder}
        return cat


class Packing(Base):
    def test_only_the_files_serve_would_send_go_in_the_zip(self) -> None:
        folder = self.machine_skill(files={
            "references/a.md": b"a", ".env": b"SECRET=1", ".git/config": b"x", "__pycache__/m.pyc": b"x",
            "node_modules/x/i.js": b"x", ".venv/bin/python": b"x", "blob.bin": b"\xff\xfe\x00",
            "big.md": b"x" * (1024 * 1024 + 1)})
        os.symlink("/etc/hostname", folder / "out")
        from skill_hall.serve import skill_files
        files, left = skill_files(folder)
        data = adopt.pack(files)
        names = sorted(zipfile.ZipFile(io.BytesIO(data)).namelist())
        self.assertEqual(names, ["SKILL.md", "references/a.md"])
        self.assertEqual(sorted(left), ["big.md", "blob.bin", "out"])
        modes = {i.filename: i.external_attr >> 16 for i in zipfile.ZipFile(io.BytesIO(data)).infolist()}
        self.assertEqual(set(modes.values()), {0o100644}, "plain files, no executable bit, no link")

    def test_a_folder_without_a_text_skill_md_is_refused(self) -> None:
        folder = self.root / "nothing"
        folder.mkdir()
        (folder / "SKILL.md").write_bytes(b"\xff\xfe")
        from skill_hall.serve import skill_files
        with self.assertRaises(adopt.AdoptError):
            adopt.pack(skill_files(folder)[0])


class Answering(Base):
    """The machine's side: each ask is answered with the files or with a reason."""

    def answer(self, folder: Path, asked_variant: str = "sha256:aa11", send_files: bool = True, leaks: str | None = GOOD_LEAKS,
               variant: str = "sha256:aa11"):
        sent = []

        def poster(url, key, body):
            sent.append(json.loads(body))
            return 200, {"state": "copied"}
        tool = self.tool(leaks) if leaks else None
        import skill_hall.adopt as mod
        real = mod.find_tool
        mod.find_tool = lambda name, given: None  # no Gitleaks on PATH unless the test gives one
        try:
            done = adopt.answer(self.catalog(folder, variant), [{"skill": folder.name, "variant": asked_variant}],
                                send_files, None, "http://hub/", "shk_" + "1" * 64, poster, gitleaks_cmd=tool)
        finally:
            mod.find_tool = real
        return sent[0], done[0]

    def test_the_files_go_as_a_zip_with_the_folder_name_only(self) -> None:
        body, done = self.answer(self.machine_skill())
        self.assertEqual((body["skill"], body["variant"], body["folder"]), ("pdf", "sha256:aa11", "pdf"))
        self.assertNotIn("refused", body)
        names = zipfile.ZipFile(io.BytesIO(base64.b64decode(body["zip"]))).namelist()
        self.assertEqual(names, ["SKILL.md"])
        self.assertNotIn(str(self.root), json.dumps(body), "no path leaves the machine")
        self.assertEqual(done["state"], "copied")

    def test_a_changed_skill_is_refused_not_sent(self) -> None:
        body, _ = self.answer(self.machine_skill(), asked_variant="bb22")
        self.assertIn("changed on this machine", body["refused"])
        self.assertNotIn("zip", body)

    def test_the_opt_out_sends_a_reason_and_no_file(self) -> None:
        body, done = self.answer(self.machine_skill(), send_files=False)
        self.assertIn("hub.send_skill_files", body["refused"])
        self.assertNotIn("zip", body)
        self.assertIn("hub.send_skill_files", done["reason"])

    def test_no_gitleaks_means_no_files(self) -> None:
        body, _ = self.answer(self.machine_skill(), leaks=None)
        self.assertIn("Gitleaks is not installed", body["refused"])
        self.assertNotIn("zip", body)

    def test_a_secret_found_means_no_files(self) -> None:
        body, _ = self.answer(self.machine_skill(files={"notes.md": b"key"}), leaks=BAD_LEAKS)
        self.assertIn("Gitleaks found 1 possible secret", body["refused"])
        self.assertIn("notes.md", body["refused"])
        self.assertNotIn("zip", body)

    def test_the_machines_folder_is_never_changed(self) -> None:
        folder = self.machine_skill(files={"references/a.md": b"a", ".env": b"S=1"})
        before = sorted((p.relative_to(folder).as_posix(), p.read_bytes()) for p in folder.rglob("*") if p.is_file())
        self.answer(folder)
        after = sorted((p.relative_to(folder).as_posix(), p.read_bytes()) for p in folder.rglob("*") if p.is_file())
        self.assertEqual(before, after)

    def test_a_refused_list_still_checks_in_when_there_is_nothing_else_to_send(self) -> None:
        sent = []

        def hub(u, k, body):
            sent.append(json.loads(body))
            return (413, {}) if "skills" in sent[-1] else (200, {"machine": "desk", "taken": 0, "dropped": 0})
        push_or_check(self.root / "s", "http://h/", "shk_" + "1" * 64, hub, skills=[{"name": "pdf"}], asked=[])
        self.assertEqual(sent[-1], {"events": []}, "the hub still learns the machine is there")

    def test_a_push_hands_back_what_the_hub_asked_for(self) -> None:
        def hub(u, k, body):
            return 200, {"machine": "desk", "taken": 0, "dropped": 0, "adopt": [{"skill": "pdf", "variant": "aa"}]}
        asked: list = []
        push_or_check(self.root / "s", "http://h/", "shk_" + "1" * 64, hub, skills=[{"name": "pdf"}], asked=asked)
        self.assertEqual(asked, [{"skill": "pdf", "variant": "aa"}])
        asked = []
        push_or_check(self.root / "s2", "http://h/", "shk_" + "1" * 64, hub, asked=asked)
        self.assertEqual(asked, [{"skill": "pdf", "variant": "aa"}], "the empty check-in carries the asks too")


class HubSide(Base):
    """The hub's side, through the page's quick changes (cli/ui.py)."""

    def setUp(self) -> None:
        super().setUp()
        self.keys = Keys(self.root / "hub-keys.json")
        self.keys.add("desk")
        self.hub = Hub(self.keys, self.state)
        self.hub.take_skills("desk", [{"name": "pdf", "variant": "sha256:aa11"}, {"name": "kept", "variant": "cc"},
                                      {"name": "noversion"}])

    def jobs(self, here: set[str] = frozenset()):
        from skill_hall.cli.ui import _ui_jobs
        catalog = {"skills": [{"name": n} for n in here], "instances": []}
        jobs = _ui_jobs(SimpleNamespace(path=self.config), self.home, self.home / "run", SimpleNamespace(hub=self.hub),
                        "127.0.0.1", catalog)
        self.rescans = []
        jobs.start_rescan = lambda: self.rescans.append(1) or SimpleNamespace(id=1)  # noqa: E731 - a stand-in
        jobs.get = lambda job_id: {"id": job_id}  # noqa: E731
        return jobs

    def upload(self, jobs, files: dict, variant: str = "sha256:aa11", name: str = "pdf"):
        out = io.BytesIO()
        with zipfile.ZipFile(out, "w") as z:
            for rel, data in files.items():
                z.writestr(rel, data)
        return jobs.act(adopt.UPLOAD_PATH, {"machine": "desk", "skill": name, "variant": variant, "folder": "pdf-old",
                                            "zip": base64.b64encode(out.getvalue()).decode()})

    def test_asks_skip_what_the_hub_has_and_what_the_machine_did_not_list(self) -> None:
        jobs = self.jobs(here={"kept"})
        answer = jobs.act("/api/machines/adopt", {"machine": "desk", "skills": ["pdf", "kept", "gone", "noversion"]})
        self.assertEqual(answer["asked"], ["pdf"])
        self.assertEqual({s["skill"] for s in answer["skipped"]}, {"kept", "gone", "noversion"})
        self.assertEqual(self.hub.asks.pending("desk"), [{"skill": "pdf", "variant": "sha256:aa11"}])
        everything = jobs.act("/api/machines/adopt", {"machine": "desk", "all": True})
        self.assertEqual(everything["asked"], ["pdf"], "all: the machine's skills the hub has no copy of")
        self.assertEqual(len(self.hub.asks.listing()), 1, "asking again keeps one ask")
        for given, status in (({"machine": "nope", "all": True}, 404), ({"machine": "desk"}, 400),
                              ({"machine": "Bad!", "all": True}, 400), ({"machine": "desk", "all": True, "x": 1}, 400)):
            with self.subTest(given=given), self.assertRaises(JobRefused) as caught:
                jobs.act("/api/machines/adopt", given)
            self.assertEqual(caught.exception.status, status)

    def test_a_name_with_an_underscore_is_skipped_saying_to_use_hyphens(self) -> None:
        inventory = {"skills": [{"name": "swarm_monitor", "variant": "sha256:aa11"},
                                {"name": "Big", "variant": "sha256:aa11"},
                                {"name": "pdf", "variant": "sha256:aa11"}]}
        ask, skip = adopt.plan("desk", None, inventory, set())
        self.assertEqual(ask, [{"skill": "pdf", "variant": "sha256:aa11"}])
        self.assertEqual({s["skill"]: s["reason"] for s in skip},
                         {"swarm_monitor": "name not allowed: use hyphens",
                          "Big": "name not allowed: use lowercase letters, digits and hyphens"})

    def test_an_asked_skill_is_added_with_where_it_came_from_and_a_rescan(self) -> None:
        jobs = self.jobs()
        jobs.act("/api/machines/adopt", {"machine": "desk", "skills": ["pdf"]})
        answer = self.upload(jobs, {"SKILL.md": md("pdf"), "references/a.md": b"a"})
        self.assertEqual((answer["state"], answer["folder"]), ("copied", "~/lib/pdf"))
        self.assertEqual(self.rescans, [1])
        self.assertTrue((self.home / "lib" / "pdf" / "references" / "a.md").is_file())
        record = json.loads((self.state / "added.jsonl").read_text().splitlines()[-1])
        self.assertEqual(record["origin"], {"kind": "machine", "machine": "desk", "folder": "pdf-old",
                                            "variant": "sha256:aa11"})
        self.assertEqual(self.hub.asks.listing()[0]["state"], "copied")
        self.assertEqual(self.hub.asks.pending("desk"), [])
        with self.assertRaises(JobRefused) as caught:  # the ask is over: a second upload is not taken
            self.upload(jobs, {"SKILL.md": md("pdf")})
        self.assertEqual(caught.exception.status, 409)

    def test_an_existing_folder_is_never_written_over(self) -> None:
        (self.home / "lib" / "pdf").mkdir()
        (self.home / "lib" / "pdf" / "SKILL.md").write_bytes(md("pdf") + b"Ours.\n")
        jobs = self.jobs()
        jobs.act("/api/machines/adopt", {"machine": "desk", "skills": ["pdf"]})
        answer = self.upload(jobs, {"SKILL.md": md("pdf")})
        self.assertEqual(answer["state"], "variant")
        self.assertIn("variant", answer["reason"])
        self.assertIn(b"Ours.", (self.home / "lib" / "pdf" / "SKILL.md").read_bytes())
        self.assertEqual(self.rescans, [])

    def test_only_the_asked_version_and_name_are_taken(self) -> None:
        jobs = self.jobs()
        jobs.act("/api/machines/adopt", {"machine": "desk", "skills": ["pdf"]})
        with self.assertRaises(JobRefused) as caught:
            self.upload(jobs, {"SKILL.md": md("pdf")}, variant="bb")
        self.assertEqual(caught.exception.status, 409)
        with self.assertRaises(JobRefused):
            self.upload(jobs, {"SKILL.md": md("kept")}, name="kept")  # never asked for
        answer = self.upload(jobs, {"SKILL.md": md("other")})
        self.assertEqual(answer["state"], "refused")
        self.assertIn("names it other", answer["reason"])
        self.assertFalse((self.home / "lib" / "other").exists())

    def test_a_machines_refusal_is_kept_with_its_reason_and_can_be_asked_again(self) -> None:
        jobs = self.jobs()
        jobs.act("/api/machines/adopt", {"machine": "desk", "skills": ["pdf"]})
        answer = jobs.act(adopt.UPLOAD_PATH, {"machine": "desk", "skill": "pdf", "variant": "sha256:aa11",
                                              "refused": "Gitleaks is not\ninstalled\x07"})
        self.assertEqual((answer["state"], answer["reason"]), ("refused", "Gitleaks is not installed"))
        jobs.act("/api/machines/adopt", {"machine": "desk", "skills": ["pdf"]})
        self.assertEqual(self.hub.asks.listing()[0]["state"], "waiting")

    def test_revoke_and_rename_carry_the_asks(self) -> None:
        self.keys.add("other")
        self.hub.asks.ask("desk", "pdf", "sha256:aa11")
        self.hub.rename("desk", "laptop")
        self.assertEqual(self.hub.asks.pending("laptop"), [{"skill": "pdf", "variant": "sha256:aa11"}])
        self.hub.forget("laptop")
        self.assertEqual(self.hub.asks.listing(), [])


class OverHttp(_Served, Base):
    """The hub's HTTP gate for a machine's upload, and the page's ask (an admin's)."""

    def setUp(self) -> None:
        _Served.setUp(self)
        Base.setUp(self)

    def hub_server(self):
        from skill_hall.cli.ui import _ui_jobs
        server = self.serve(protected=True)
        keys = Keys(self.root / "hub-keys.json")
        self.key = keys.add("desk")
        self.other = keys.add("laptop")
        server.hub = Hub(keys, self.state)
        server.hub.take_skills("desk", [{"name": "pdf", "variant": "sha256:aa11"}])
        server.jobs = _ui_jobs(SimpleNamespace(path=self.config), self.home, self.home / "run", server, "127.0.0.1",
                               {"skills": [], "instances": []})
        server.jobs.start_rescan = lambda: SimpleNamespace(id=1)  # noqa: E731 - a stand-in
        server.jobs.get = lambda job_id: {"id": job_id}  # noqa: E731
        return server

    def send(self, server, key: str, value: dict, origin: bool = False):
        headers = {"Content-Type": "application/json", "Authorization": f"Bearer {key}"}
        if origin:
            headers["Origin"] = "http://elsewhere.example"
        return request(server.port, "POST", "/api/adopt", headers=headers, body=json.dumps(value).encode())

    def test_a_machine_uploads_what_was_asked_with_its_own_key_only(self) -> None:
        server = self.hub_server()
        server.hub.asks.ask("desk", "pdf", "sha256:aa11")
        out = io.BytesIO()
        with zipfile.ZipFile(out, "w") as z:
            z.writestr("SKILL.md", md("pdf"))
        body = {"skill": "pdf", "variant": "sha256:aa11", "zip": base64.b64encode(out.getvalue()).decode()}
        self.assertEqual(self.send(server, "shk_" + "0" * 64, body)[0], 401, "a wrong key")
        self.assertEqual(self.send(server, self.key, body, origin=True)[0], 403, "a browser page")
        self.assertEqual(self.send(server, self.other, body)[0], 409, "another machine's key: not its ask")
        self.assertEqual(self.send(server, self.key, {**body, "machine": "laptop"})[0], 200,
                         "the machine named in the body is ignored")
        self.assertEqual(server.hub.asks.listing()[0]["state"], "copied")
        self.assertTrue((self.home / "lib" / "pdf" / "SKILL.md").is_file())

    def test_the_asks_ride_on_the_events_answer_and_the_page_lists_them(self) -> None:
        server = self.hub_server()
        server.hub.asks.ask("desk", "pdf", "sha256:aa11")
        h = {"Content-Type": "application/json", "Authorization": f"Bearer {self.key}"}
        said = json.loads(request(server.port, "POST", "/api/events", headers=h, body=b'{"events": []}')[2])
        self.assertEqual(said["adopt"], [{"skill": "pdf", "variant": "sha256:aa11"}])
        h["Authorization"] = f"Bearer {self.other}"
        said = json.loads(request(server.port, "POST", "/api/events", headers=h, body=b'{"events": []}')[2])
        self.assertNotIn("adopt", said, "only a machine's own asks")
        session = session_of(self.sign_in(server)[1])
        listed = json.loads(request(server.port, "GET", "/api/machines", cookie=session)[2])
        self.assertEqual([(a["machine"], a["skill"], a["state"]) for a in listed["adopt"]], [("desk", "pdf", "waiting")])

    def test_asking_is_for_admins(self) -> None:
        from skill_hall import server as srv
        self.assertIn("/api/machines/adopt", srv.ADMIN_PATHS)
        self.assertIn("/api/machines/adopt", srv.ACT_PATHS)
        self.assertNotIn("/api/adopt", srv.ACT_PATHS, "the page cannot post a machine's upload")


if __name__ == "__main__":
    unittest.main()
