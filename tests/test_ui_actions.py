"""The web view's write actions (jobs.py): POST /api/rescan and /api/evals, followed with GET /api/jobs. They are taken
only from a request that may read the page (this user's own, or signed in), as small JSON from the page's own origin;
an eval runs only an existing .eval.yaml file under the home folder, with checked values and no flag of the page's."""

from __future__ import annotations

import contextlib
import io
import json
import subprocess
import tempfile
import threading
import time
import unittest
from pathlib import Path

from skill_hall.jobs import JobRefused, Jobs, eval_argv
from test_ui_network import _Served, post, request, session_of

JSON = {"Content-Type": "application/json"}


def wait_for(check, seconds: float = 10.0) -> None:
    end = time.monotonic() + seconds
    while time.monotonic() < end:
        if check():
            return
        time.sleep(0.02)
    raise AssertionError("timed out")


class FakeChild:
    def __init__(self, argv, stdout, release: threading.Event, code: int) -> None:
        self.argv = argv
        stdout.write(b"running the eval\nverdict: helps\n")
        stdout.flush()
        self.release = release
        self.code = code

    def wait(self) -> int:
        self.release.wait(10)
        return self.code


class Home(unittest.TestCase):
    def setUp(self) -> None:
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.home = Path(tmp.name).resolve() / "home"
        (self.home / "specs").mkdir(parents=True)
        self.spec = self.home / "specs" / "alpha.eval.yaml"
        self.spec.write_text("tasks: []\n")
        self.outside = Path(tmp.name).resolve() / "elsewhere.eval.yaml"
        self.outside.write_text("tasks: []\n")


class EvalArgv(Home):
    CMD = ["/opt/bin/skill-hall"]

    def argv(self, **given):
        return eval_argv(self.CMD, given, self.home, {"alpha", "beta"})

    def test_a_good_request_builds_a_fixed_command_with_the_spec_after_a_double_dash(self):
        argv, shown = self.argv(spec="~/specs/alpha.eval.yaml", skill="alpha", k=5, model="claude-code",
                                judge_model="opus")
        self.assertEqual(argv, self.CMD + ["eval", "--skill", "alpha", "--k", "5", "--model", "claude-code",
                                           "--judge-model", "opus", "--", str(self.spec)])
        self.assertEqual(shown["spec"], "~/specs/alpha.eval.yaml")

    def test_arms_default_to_all_three_and_the_placebo_may_be_left_out(self):
        argv, shown = self.argv(spec=str(self.spec))
        self.assertNotIn("--no-placebo", argv)
        self.assertEqual(shown["arms"], ["with", "without", "placebo"])
        argv, shown = self.argv(spec=str(self.spec), arms=["without", "with"])
        self.assertEqual(argv[-3:], ["--no-placebo", "--", str(self.spec)], "a flag before the double dash")
        self.assertEqual(shown["arms"], ["with", "without"], "shown in a fixed order")
        argv, _ = self.argv(spec=str(self.spec), arms=["with", "without", "placebo"])
        self.assertNotIn("--no-placebo", argv)

    def test_k_defaults_to_three(self):
        argv, _ = self.argv(spec=str(self.spec))
        self.assertEqual(argv[-4:], ["--k", "3", "--", str(self.spec)])

    def test_bad_values_are_refused(self):
        link = self.home / "specs" / "link.eval.yaml"
        link.symlink_to(self.outside)
        (self.home / "specs" / "notes.txt").write_text("x")
        cases = [
            {"spec": "specs/alpha.eval.yaml"},  # relative
            {"spec": "~/specs/missing.eval.yaml"},
            {"spec": "~/specs/notes.txt"},
            {"spec": str(self.outside)},
            {"spec": str(link)},  # a link out of the home folder
            {"spec": "~/specs"},
            {"spec": 7},
            {},
            {"spec": str(self.spec), "skill": "gamma"},
            {"spec": str(self.spec), "skill": "--held-out"},
            {"spec": str(self.spec), "k": 2},
            {"spec": str(self.spec), "k": 21},
            {"spec": str(self.spec), "k": True},
            {"spec": str(self.spec), "k": "3; rm"},
            {"spec": str(self.spec), "model": "--container=x"},
            {"spec": str(self.spec), "model": "a b"},
            {"spec": str(self.spec), "judge_model": "x" * 101},
            {"spec": str(self.spec), "candidate": "~/x/SKILL.md"},
            {"spec": str(self.spec), "arms": ["with"]},  # without is always run
            {"spec": str(self.spec), "arms": ["without", "placebo"]},
            {"spec": str(self.spec), "arms": ["with", "without", "with"]},
            {"spec": str(self.spec), "arms": ["with", "without", "--held-out"]},
            {"spec": str(self.spec), "arms": "with,without"},
            {"spec": str(self.spec), "arms": ["with", "without", 1]},
            {"spec": str(self.spec), "arms": []},
        ]
        for given in cases:
            with self.subTest(given=given), self.assertRaises(JobRefused) as caught:
                self.argv(**given)
            self.assertEqual(caught.exception.status, 400)


class Runner(Home):
    def jobs(self, code: int = 0, rescan=lambda: "2 skills, check ok"):
        self.release = threading.Event()
        self.children: list[FakeChild] = []

        def popen(argv, stdout, **kwargs):
            child = FakeChild(argv, stdout, self.release, code)
            self.children.append(child)
            return child
        return Jobs(self.home, self.home / "run" / "jobs", rescan, ["/opt/bin/skill-hall"], lambda: {"alpha"},
                    popen=popen)

    def test_an_eval_runs_once_at_a_time_and_ends_with_its_last_line(self):
        jobs = self.jobs()
        job = jobs.start_eval({"spec": str(self.spec)})
        wait_for(lambda: self.children)
        with self.assertRaises(JobRefused) as caught:
            jobs.start_eval({"spec": str(self.spec)})
        self.assertEqual(caught.exception.status, 409)
        self.assertEqual(caught.exception.job, job.id, "a 409 names the running job")
        listed = jobs.list()[0]
        self.assertEqual((listed["spec"], listed["skill"]), ("~/specs/alpha.eval.yaml", None))
        self.release.set()
        wait_for(lambda: jobs.get(job.id)["state"] == "done")
        seen = jobs.get(job.id)
        self.assertEqual(seen["summary"], "verdict: helps")
        self.assertEqual(seen["log_tail"], ["running the eval", "verdict: helps"])
        self.assertEqual((job.log.stat().st_mode & 0o777), 0o600)
        jobs.start_eval({"spec": str(self.spec)})  # free again once it ended

    def test_a_failing_eval_and_a_failing_rescan_are_failed_jobs(self):
        def broken():
            raise OSError("disk full")
        jobs = self.jobs(code=2, rescan=broken)
        job = jobs.start_eval({"spec": str(self.spec)})
        self.release.set()
        wait_for(lambda: jobs.get(job.id)["state"] == "failed")
        self.assertTrue(jobs.get(job.id)["summary"].startswith("exit 2: "))
        scan = jobs.start_rescan()
        wait_for(lambda: jobs.get(scan.id)["state"] == "failed")
        self.assertIn("disk full", jobs.get(scan.id)["summary"])

    def test_events_arriving_in_a_burst_cost_one_rescan_and_a_busy_one_is_waited_for(self):
        gate = threading.Event()
        runs = []

        def rescan():
            runs.append(1)
            gate.wait(10)
            return "rescanned"
        jobs = self.jobs(rescan=rescan)
        busy = jobs.start_rescan()  # one already running when the events come
        for _ in range(5):
            jobs.rescan_soon(0.05)
        time.sleep(0.3)
        self.assertEqual(len(runs), 1, "the waiting rescan does not start beside the running one")
        gate.set()
        wait_for(lambda: len(runs) == 2)
        wait_for(lambda: all(j["state"] == "done" for j in jobs.list()))
        self.assertEqual(len(jobs.list()), 2, "five calls, one rescan after the busy one")
        self.assertEqual(jobs.get(busy.id)["state"], "done")

    def test_only_the_last_twenty_jobs_are_kept(self):
        jobs = self.jobs()
        for _ in range(25):
            job = jobs.start_rescan()
            wait_for(lambda: jobs.get(job.id)["state"] == "done")
        listed = jobs.list()
        self.assertEqual(len(listed), 20)
        self.assertEqual(listed[0]["id"], 25, "newest first")


class Served(_Served):
    def serve_with_jobs(self, protected: bool):
        server = self.serve(protected=protected)
        self.scans = 0

        def rescan() -> str:
            self.scans += 1
            return "1 skill, check ok"
        server.jobs = Jobs(Path(self.folder), Path(self.folder) / "jobs", rescan, ["/bin/false"], lambda: set())
        return server

    def test_signed_out_nothing_starts_and_no_job_is_shown(self):
        server = self.serve_with_jobs(protected=True)
        for path in ("/api/rescan", "/api/evals", "/api/machines/revoke", "/api/improve/apply"):
            self.assertEqual(request(server.port, "POST", path, headers=JSON, body=b"{}")[0], 401)
        self.assertEqual(request(server.port, "GET", "/api/jobs")[0], 401)
        self.assertEqual(request(server.port, "GET", "/api/jobs/1")[0], 401)
        self.assertEqual(server.jobs.list(), [])

    def test_no_password_and_not_this_users_browser_is_refused(self):
        server = self.serve_with_jobs(protected=False)
        self.assertIn(request(server.port, "POST", "/api/rescan", headers=JSON, body=b"{}")[0], (401, 403))
        self.assertEqual(server.jobs.list(), [])

    def test_signed_in_a_rescan_from_this_page_starts_and_shows_in_the_jobs(self):
        server = self.serve_with_jobs(protected=True)
        session = session_of(self.sign_in(server)[1])
        refused = (
            ({"Content-Type": "application/json", "Origin": "http://evil.example"}, 403),
            ({"Content-Type": "application/json", "Sec-Fetch-Site": "cross-site"}, 403),
            ({"Content-Type": "application/x-www-form-urlencoded"}, 415),
            ({"Content-Type": "text/plain"}, 415),
        )
        for headers, want in refused:
            with self.subTest(headers=headers):
                self.assertEqual(request(server.port, "POST", "/api/rescan", headers=headers, body=b"{}",
                                         cookie=session)[0], want)
        self.assertEqual(server.jobs.list(), [], "a refused post starts nothing")
        status, _, body = request(server.port, "POST", "/api/rescan", cookie=session, body=b"{}",
                                  headers={**JSON, "Origin": "http://skills.example", "Sec-Fetch-Site": "same-origin"})
        self.assertEqual(status, 202)
        job = json.loads(body)["job"]
        self.assertEqual(job["kind"], "rescan")
        wait_for(lambda: server.jobs.get(job["id"])["state"] == "done")
        status, _, body = request(server.port, "GET", "/api/jobs", cookie=session)
        self.assertEqual(status, 200)
        self.assertEqual(json.loads(body)["jobs"][0]["summary"], "1 skill, check ok")
        status, _, body = request(server.port, "GET", f"/api/jobs/{job['id']}", cookie=session)
        self.assertEqual((status, json.loads(body)["id"]), (200, job["id"]))
        self.assertEqual(request(server.port, "GET", "/api/jobs/999", cookie=session)[0], 404)
        self.assertEqual(request(server.port, "GET", "/api/jobs/x", cookie=session)[0], 404)
        self.assertEqual(self.scans, 1)

    def test_a_second_rescan_while_one_runs_is_409_with_its_job(self):
        server = self.serve_with_jobs(protected=True)
        hold = threading.Event()
        server.jobs.rescan_fn = lambda: (hold.wait(10), "done")[1]
        self.addCleanup(hold.set)
        session = session_of(self.sign_in(server)[1])
        first = json.loads(request(server.port, "POST", "/api/rescan", cookie=session, headers=JSON, body=b"{}")[2])
        status, _, body = request(server.port, "POST", "/api/rescan", cookie=session, headers=JSON, body=b"{}")
        self.assertEqual(status, 409)
        self.assertEqual(json.loads(body)["job"], first["job"]["id"])

    def test_a_bad_eval_is_400_with_the_reason(self):
        server = self.serve_with_jobs(protected=True)
        session = session_of(self.sign_in(server)[1])
        status, _, body = request(server.port, "POST", "/api/evals", cookie=session, headers=JSON,
                                  body=json.dumps({"spec": "/etc/passwd"}).encode())
        self.assertEqual(status, 400)
        self.assertIn("spec", json.loads(body)["error"])

    def test_this_users_own_browser_needs_no_sign_in(self):
        server = self.serve_with_jobs(protected=False)
        server.peer_kind = lambda peer, here: "me"
        status = request(server.port, "POST", "/api/rescan", host=f"127.0.0.1:{server.port}", headers=JSON,
                         body=b"{}")[0]
        self.assertEqual(status, 202)

    def test_a_quick_change_answers_200_with_what_was_done(self):
        server = self.serve_with_jobs(protected=True)
        seen = []

        def act(path, given):
            seen.append((path, given))
            if given.get("name") == "nobody":
                raise JobRefused(404, "no machine named nobody has a key")
            return {"revoked": given["name"]} if path == "/api/machines/revoke" else {"applied": "alpha", "rescan": True}
        server.jobs.act_fn = act
        session = session_of(self.sign_in(server)[1])
        status, _, body = request(server.port, "POST", "/api/machines/revoke", cookie=session, headers=JSON,
                                  body=b'{"name": "laptop"}')
        self.assertEqual((status, json.loads(body)), (200, {"revoked": "laptop"}))
        status, _, body = request(server.port, "POST", "/api/machines/revoke", cookie=session, headers=JSON,
                                  body=b'{"name": "nobody"}')
        self.assertEqual((status, json.loads(body)["error"]), (404, "no machine named nobody has a key"))
        status, _, body = request(server.port, "POST", "/api/improve/apply", cookie=session, headers=JSON,
                                  body=b'{"proposal": "alpha/2026-12-01T00-00-00Z"}')
        answer = json.loads(body)
        self.assertEqual((status, answer["applied"], answer["job"]["kind"]), (200, "alpha", "rescan"),
                         "an apply starts a rescan so the page shows the new version")
        self.assertNotIn("rescan", answer)
        self.assertEqual([p for p, _ in seen], ["/api/machines/revoke", "/api/machines/revoke", "/api/improve/apply"])
        status = request(server.port, "POST", "/api/improve/apply", cookie=session, body=b"{}",
                         headers={**JSON, "Origin": "http://evil.example"})[0]
        self.assertEqual(status, 403)
        self.assertEqual(len(seen), 3, "a post from another site reaches nothing")

    def test_a_failure_of_the_servers_own_is_a_500_and_the_server_keeps_answering(self):
        # An error that was not a refusal used to close the connection with no answer, which the page shows as a
        # network failure with nothing to go on.
        server = self.serve_with_jobs(protected=True)

        def act(path, given):
            raise OSError(36, "File name too long", "private-folder-name")
        server.jobs.act_fn = act
        session = session_of(self.sign_in(server)[1])
        with contextlib.redirect_stderr(io.StringIO()) as err:
            status, headers, body = request(server.port, "POST", "/api/sources/check", cookie=session, headers=JSON,
                                            body=b'{"path": "~/x"}')
        self.assertEqual(status, 500)
        self.assertEqual(headers["Connection"], "close")
        self.assertIn("failed on this request", json.loads(body)["error"])
        self.assertNotIn("private-folder-name", body.decode() + err.getvalue(), "only the kind of failure is named")
        self.assertIn("OSError", err.getvalue())
        self.assertEqual(request(server.port, "GET", "/api/jobs", cookie=session)[0], 200)

    def test_a_server_with_no_jobs_answers_503_and_lists_none(self):
        server = self.serve(protected=True)
        session = session_of(self.sign_in(server)[1])
        for path in ("/api/rescan", "/api/machines/revoke", "/api/improve/apply"):
            self.assertEqual(request(server.port, "POST", path, cookie=session, headers=JSON, body=b"{}")[0], 503,
                             path)
        self.assertEqual(json.loads(request(server.port, "GET", "/api/jobs", cookie=session)[2]), {"jobs": []})


class QuickChanges(Home):
    """The quick changes skill-hall ui wires up (cli/ui.py: _ui_jobs): revoke a hub machine, apply a proposal."""

    def jobs(self, hub):
        from types import SimpleNamespace

        from skill_hall.cli.ui import _ui_jobs
        cfg = SimpleNamespace(path=self.home / ".config" / "skill-hall" / "config.yaml")
        server = SimpleNamespace(hub=hub)
        return _ui_jobs(cfg, self.home, self.home / "run", server, "127.0.0.1", {"skills": [], "instances": []})

    def test_revoke_takes_a_machine_name_and_nothing_else(self):
        from skill_hall.hub import Hub, Keys
        keys = Keys(self.home / "hub-keys.json")
        keys.add("laptop")
        jobs = self.jobs(Hub(keys, self.home / "state"))
        for given, status in (({"name": "laptop", "also": 1}, 400), ({"name": "../x"}, 400), ({"name": 7}, 400),
                              ({"name": "desk"}, 404)):
            with self.subTest(given=given), self.assertRaises(JobRefused) as caught:
                jobs.act("/api/machines/revoke", given)
            self.assertEqual(caught.exception.status, status)
        self.assertEqual(jobs.act("/api/machines/revoke", {"name": "laptop"})["revoked"], "laptop")
        self.assertEqual(keys.listing(), [])

    def test_rename_keeps_the_key_and_refuses_a_taken_or_bad_name(self):
        from skill_hall.hub import Hub, Keys
        keys = Keys(self.home / "hub-keys.json")
        key = keys.add("laptopdesk")
        keys.add("other")
        jobs = self.jobs(Hub(keys, self.home / "state"))
        for given, status in (({"name": "laptopdesk"}, 400), ({"name": "laptopdesk", "to": "x", "also": 1}, 400),
                              ({"name": "nope", "to": "x"}, 404), ({"name": "laptopdesk", "to": "other"}, 409),
                              ({"name": "laptopdesk", "to": "Bad Name"}, 400)):
            with self.subTest(given=given), self.assertRaises(JobRefused) as caught:
                jobs.act("/api/machines/rename", given)
            self.assertEqual(caught.exception.status, status)
        answer = jobs.act("/api/machines/rename", {"name": "laptopdesk", "to": "desk"})
        self.assertEqual((answer["renamed"], answer["to"], answer["events"]), ("laptopdesk", "desk", 0))
        self.assertEqual(keys.machine_of(f"Bearer {key}"), "desk")

    def test_rename_to_a_name_with_a_waiting_join_line_is_refused(self):
        from types import SimpleNamespace

        from skill_hall.cli.ui import _ui_jobs
        from skill_hall.hub import Hub, Keys
        keys = Keys(self.home / "hub-keys.json")
        keys.add("laptopdesk")
        server = SimpleNamespace(hub=Hub(keys, self.home / "state"),
                                 pairings=SimpleNamespace(waiting=lambda: [{"name": "desk", "seconds_left": 300}]))
        cfg = SimpleNamespace(path=self.home / ".config" / "skill-hall" / "config.yaml")
        jobs = _ui_jobs(cfg, self.home, self.home / "run", server, "127.0.0.1", {"skills": [], "instances": []})
        with self.assertRaises(JobRefused) as caught:
            jobs.act("/api/machines/rename", {"name": "laptopdesk", "to": "desk"})
        self.assertEqual(caught.exception.status, 409)

    def test_rename_is_for_admins_only(self):
        from skill_hall import server as srv
        self.assertIn("/api/machines/rename", srv.ADMIN_PATHS)
        self.assertIn("/api/machines/rename", srv.ACT_PATHS)

    def test_the_mode_is_hub_or_local_and_nothing_else(self):
        jobs = self.jobs(None)
        for given in ({"mode": "both"}, {"mode": "hub", "also": 1}, {}, {"mode": 1}):
            with self.subTest(given=given), self.assertRaises(JobRefused) as caught:
                jobs.act("/api/settings/mode", given)
            self.assertEqual(caught.exception.status, 400)

    def test_the_mode_is_written_into_the_file_keeping_the_rest(self):
        from skill_hall.cli.ui import _set_mode
        from skill_hall.config import load_config
        file = self.home / ".config" / "skill-hall" / "config.yaml"
        _set_mode(file, "hub", self.home)
        self.assertEqual(file.read_text(), "ui:\n  mode: hub\n")
        file.write_text("sources:\n  - ~/skills  # mine\nui:\n  port: 9000\n  mode: hub\n")
        _set_mode(file, "local", self.home)
        self.assertEqual(file.read_text(), "sources:\n  - ~/skills  # mine\nui:\n  port: 9000\n  mode: local\n")
        self.assertEqual(load_config(file, self.home).ui_mode, "local")
        file.write_text("ui: {port: 9000}\n")
        with self.assertRaises(Exception):
            _set_mode(file, "hub", self.home)
        self.assertEqual(file.read_text(), "ui: {port: 9000}\n", "a file it cannot edit is left as it was")
        self.assertEqual(sorted(p.name for p in file.parent.iterdir()), ["config.yaml"], "no temp file left")

    def test_revoke_on_a_view_that_is_not_a_hub_is_404(self):
        with self.assertRaises(JobRefused) as caught:
            self.jobs(None).act("/api/machines/revoke", {"name": "laptop"})
        self.assertEqual(caught.exception.status, 404)

    def test_apply_of_a_proposal_that_is_not_there_is_409_and_names_no_path(self):
        jobs = self.jobs(None)
        for given, status in (({"proposal": "alpha/2026-12-01T00-00-00Z"}, 409), ({"proposal": "../.."}, 409),
                              ({"proposal": "x", "skill_dir": "/tmp"}, 400)):
            with self.subTest(given=given), self.assertRaises(JobRefused) as caught:
                jobs.act("/api/improve/apply", given)
            self.assertEqual(caught.exception.status, status)
            self.assertNotIn(str(self.home), caught.exception.reason)


if __name__ == "__main__":
    unittest.main()
