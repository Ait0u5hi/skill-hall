"""Sending in the background after `hub join`: the timer and launchd files, the systemctl calls (stood in for), the
heartbeat push, `hub status` and `hub leave`, and `--usage` writing Claude Code's hooks."""

from __future__ import annotations

import json
import plistlib
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

from catalog_fixtures import clean_env
from skill_hall import sender
from skill_hall.agent_hooks import HooksError, add_claude_code, has_skill_hall_hook
from skill_hall.hub import (HubError, join, joined_record, last_push, leave, note_push, push_or_check)
from skill_hall.usage import claude_code_settings

KEY = "shk_" + "3" * 64


class FakeSystemctl:
    def __init__(self, fail: str | None = None, answers: dict[str, str] | None = None) -> None:
        self.calls: list[list[str]] = []
        self.fail = fail
        self.answers = answers or {}

    def __call__(self, args: list[str]) -> subprocess.CompletedProcess:
        self.calls.append(args)
        if self.fail and args[0] == self.fail:
            return subprocess.CompletedProcess(args, 1, "", "Failed to do it")
        return subprocess.CompletedProcess(args, 0, self.answers.get(args[0], "") + "\n", "")


class Temp(unittest.TestCase):
    def setUp(self) -> None:
        self.root = Path(tempfile.mkdtemp(prefix="skill-hall-sender-"))
        self.addCleanup(lambda: subprocess.run(["rm", "-rf", str(self.root)], check=False))
        self.home = self.root / "me"
        self.home.mkdir()


class UnitsTest(Temp):
    def test_the_timer_runs_a_heartbeat_push_by_full_path_every_five_minutes_and_after_boot(self) -> None:
        units = sender.systemd_units(["/opt/sh/bin/skill-hall"], Path("/srv/me"), Path("/srv/me/.config/x.yaml"))
        service, timer = units[sender.SERVICE], units[sender.TIMER]
        self.assertIn('ExecStart="/opt/sh/bin/skill-hall" "hub" "push" "--heartbeat" "--config" '
                      '"/srv/me/.config/x.yaml"\n', service)
        for line in ("Type=oneshot", 'Environment="HOME=/srv/me"', "WorkingDirectory=/srv/me"):
            self.assertIn(line + "\n", service)
        self.assertNotIn("[Install]", service, "the timer is what is enabled; the service only runs from it")
        for line in ("OnBootSec=1min", "OnUnitActiveSec=300s", "WantedBy=timers.target"):
            self.assertIn(line + "\n", timer)
        self.assertNotIn("shk_", service + timer, "the key stays in its file")
        uv = sender.systemd_units(["/srv/me/.local/bin/skill-hall"], Path("/srv/me"), None)[sender.SERVICE]
        self.assertIn('Environment="PATH=/srv/me/.local/bin:/usr/local/bin:/usr/bin:/bin"\n', uv, "each folder once")

    def test_a_state_folder_set_now_is_passed_on_and_nothing_expands(self) -> None:
        units = sender.systemd_units(["/opt/a $b/skill-hall"], Path("/srv/me"), None,
                                     extra_env={"XDG_STATE_HOME": "/srv/state"})
        service = units[sender.SERVICE]
        self.assertIn('Environment="XDG_STATE_HOME=/srv/state"\n', service)
        self.assertIn('ExecStart="/opt/a $$b/skill-hall" "hub" "push" "--heartbeat"\n', service)

    def test_a_line_break_in_a_path_is_refused(self) -> None:
        with self.assertRaises(ValueError):
            sender.systemd_units(["/opt/sh/bin/skill-hall"], Path("/srv/me"), Path("/srv/x\nExecStartPre=/bin/evil"))
        self.assertNotIn("Persistent", sender.systemd_units(["/x"], Path("/srv/me"), None)[sender.TIMER],
                         "Persistent= applies only to OnCalendar= timers")

    def test_launchd_agent_runs_at_load_and_every_five_minutes(self) -> None:
        plist = plistlib.loads(sender.launchd_plist(["/opt/sh/bin/skill-hall"], Path("/srv/mac"), None))
        self.assertEqual(plist["Label"], sender.LAUNCHD_LABEL)
        self.assertEqual(plist["ProgramArguments"], ["/opt/sh/bin/skill-hall", "hub", "push", "--heartbeat"])
        self.assertEqual((plist["StartInterval"], plist["RunAtLoad"]), (300, True))
        self.assertEqual(plist["EnvironmentVariables"]["HOME"], "/srv/mac")


class InstallTest(Temp):
    def test_systemd_install_writes_both_units_enables_the_timer_and_runs_once(self) -> None:
        run = FakeSystemctl()
        env = {"XDG_CONFIG_HOME": str(self.root / "cfg")}
        self.assertEqual(sender.install(["/opt/sh/bin/skill-hall"], self.home, None, env, "systemd", run), [])
        folder = self.root / "cfg" / "systemd" / "user"
        self.assertTrue((folder / sender.SERVICE).is_file() and (folder / sender.TIMER).is_file())
        self.assertEqual(run.calls, [["daemon-reload"], ["enable", "--now", sender.TIMER],
                                     ["start", "--no-block", sender.SERVICE]])
        self.assertEqual(sender.status(self.home, env, "systemd", FakeSystemctl(answers={"is-active": "active",
                                                                                          "show": "success"})),
                         "systemd timer active")
        run = FakeSystemctl()
        self.assertEqual(sender.uninstall(self.home, env, "systemd", run), [])
        self.assertEqual(run.calls, [["disable", "--now", sender.TIMER], ["daemon-reload"]])
        self.assertFalse((folder / sender.TIMER).exists() or (folder / sender.SERVICE).exists())
        self.assertEqual(sender.status(self.home, env, "systemd", FakeSystemctl()), "not set up")

    def test_a_refusing_systemctl_is_reported_and_nothing_is_there_to_uninstall(self) -> None:
        problems = sender.install(["/x/skill-hall"], self.home, None, {}, "systemd", FakeSystemctl(fail="enable"))
        self.assertEqual(len(problems), 1)
        self.assertIn("enable --now", problems[0])
        fresh = self.root / "other"
        fresh.mkdir()
        run = FakeSystemctl()
        self.assertEqual(sender.uninstall(fresh, {}, "systemd", run), [])
        self.assertEqual(run.calls, [], "nothing installed, nothing asked")

    def test_a_timer_that_will_not_stop_keeps_its_files_and_is_found_by_its_files(self) -> None:
        sender.install(["/x/skill-hall"], self.home, None, {}, "systemd", FakeSystemctl())
        self.assertEqual(sender.installed(self.home, {}), "systemd")
        problems = sender.uninstall(self.home, {}, "systemd", FakeSystemctl(fail="disable"))
        self.assertEqual(len(problems), 1)
        self.assertEqual(sender.installed(self.home, {}), "systemd", "kept, so a second leave can stop it")
        self.assertEqual(sender.uninstall(self.home, {}, "systemd", FakeSystemctl()), [])
        self.assertEqual(sender.installed(self.home, {}), "none")

    def test_launchd_install_and_uninstall(self) -> None:
        calls = []

        def lc(args):
            calls.append(args)
            return subprocess.CompletedProcess(args, 0, "", "")
        self.assertEqual(sender.install(["/x/skill-hall"], self.home, None, {}, "launchd", launchctl=lc), [])
        target = sender.launchd_path(self.home)
        self.assertTrue(target.is_file())
        self.assertEqual([c[0] for c in calls], ["unload", "load"])
        self.assertEqual(sender.status(self.home, {}, "launchd"), "launchd agent set up")
        sender.uninstall(self.home, {}, "launchd", launchctl=lc)
        self.assertFalse(target.exists())

    def test_kind_honours_the_variable_and_needs_a_user_manager_on_linux(self) -> None:
        self.assertEqual(sender.kind("linux", env={"SKILL_HALL_SCHEDULER": "none"}), "none")
        self.assertEqual(sender.kind("darwin", env={}), "launchd")
        self.assertEqual(sender.kind("win32", env={}), "none")
        self.assertEqual(sender.kind("linux", FakeSystemctl(answers={"is-system-running": "degraded"}), env={}),
                         "systemd")
        self.assertEqual(sender.kind("linux", FakeSystemctl(answers={"is-system-running": "offline"}), env={}),
                         "none")

        def missing(args):
            raise FileNotFoundError("systemctl")
        self.assertEqual(sender.kind("linux", missing, env={}), "none")


class HeartbeatTest(Temp):
    def test_nothing_new_still_checks_in(self) -> None:
        state = self.root / "state"
        sent = []

        def hub(url, key, body):
            sent.append(json.loads(body))
            return 200, {"machine": "desk", "taken": len(json.loads(body)["events"]), "dropped": 0}
        self.assertEqual(push_or_check(state, "http://hub.example/", KEY, hub), (0, 0))
        self.assertEqual(sent, [{"events": []}], "an empty push, so the hub sees the machine")

    def test_a_refusal_says_to_join_again(self) -> None:
        with self.assertRaisesRegex(HubError, "join again with a new join line"):
            push_or_check(self.root / "s", "http://hub.example/", KEY, lambda u, k, b: (401, {}))

        def down(u, k, b):
            raise OSError("refused")
        with self.assertRaisesRegex(HubError, "sends again next time") as caught:
            push_or_check(self.root / "s", "http://hub.example/", KEY, down)
        self.assertNotIn("--no-check", str(caught.exception), "a background job has nothing to join")

    def test_pushes_take_turns(self) -> None:
        import fcntl
        import threading
        state = self.root / "state"
        state.mkdir()
        fd = __import__("os").open(state / "hub-push.lock", __import__("os").O_WRONLY | __import__("os").O_CREAT)
        fcntl.flock(fd, fcntl.LOCK_EX)
        done = []
        t = threading.Thread(target=lambda: done.append(push_or_check(state, "http://h/", KEY,
                                                                      lambda u, k, b: (200, {"machine": "m"}))))
        t.start()
        t.join(0.5)
        self.assertEqual(done, [], "waits while another push holds the lock")
        __import__("os").close(fd)
        t.join(5)
        self.assertEqual(done, [(0, 0)])

    def test_the_last_push_is_kept_for_status(self) -> None:
        state = self.root / "state"
        self.assertEqual(last_push(state), {})
        note_push(state, 3, now="2026-12-20T12:00:00Z")
        self.assertEqual(last_push(state), {"at": "2026-12-20T12:00:00Z", "ok": True, "taken": 3})
        note_push(state, 0, "could not reach it", now="2026-12-20T12:05:00Z")
        self.assertEqual(last_push(state)["error"], "could not reach it")


class LeaveTest(Temp):
    def test_join_keeps_the_machine_name_and_leave_removes_both_files(self) -> None:
        config = self.root / "cfg" / "config.yaml"
        join(config, "http://hub.example:8765", KEY, sender=lambda u, k, b: (200, {"machine": "desk"}))
        self.assertEqual(joined_record(config)["machine"], "desk")
        self.assertEqual(len(leave(config)), 2)
        self.assertEqual(joined_record(config), {})
        self.assertEqual(leave(config), [])


class ClaudeCodeHooksTest(Temp):
    COMMAND = '"$HOME"/.local/bin/skill-hall'

    def test_no_claude_folder_means_nothing_written(self) -> None:
        self.assertEqual(add_claude_code(self.home / ".claude" / "settings.json", self.COMMAND), ("absent", None))
        self.assertFalse((self.home / ".claude").exists())

    def test_a_new_file_gets_the_block_privately(self) -> None:
        path = self.home / ".claude" / "settings.json"
        path.parent.mkdir()
        self.assertEqual(add_claude_code(path, self.COMMAND), ("added", None))
        self.assertEqual(json.loads(path.read_text()), claude_code_settings(self.COMMAND))
        self.assertEqual(path.stat().st_mode & 0o777, 0o600)

    def test_merged_beside_other_hooks_with_a_copy_kept_and_never_twice(self) -> None:
        path = self.home / ".claude" / "settings.json"
        path.parent.mkdir()
        mine = {"model": "x", "hooks": {"PreToolUse": [{"matcher": "Bash", "hooks": [
            {"type": "command", "command": "guard"}]}]}}
        path.write_text(json.dumps(mine))
        path.chmod(0o640)
        done, backup = add_claude_code(path, self.COMMAND)
        self.assertEqual(done, "added")
        self.assertEqual(json.loads(backup.read_text()), mine)
        merged = json.loads(path.read_text())
        self.assertEqual(merged["model"], "x")
        self.assertEqual(merged["hooks"]["PreToolUse"][0]["hooks"][0]["command"], "guard")
        self.assertEqual(len(merged["hooks"]["PreToolUse"]), 2)
        self.assertTrue(has_skill_hall_hook(merged))
        self.assertEqual(path.stat().st_mode & 0o777, 0o640)
        self.assertEqual(add_claude_code(path, '"$HOME"/elsewhere/skill-hall'), ("present", None),
                         "a hook from another install counts")
        self.assertEqual(json.loads(path.read_text()), merged)

    def test_the_python_dash_m_form_counts_as_present(self) -> None:
        path = self.home / ".claude" / "settings.json"
        path.parent.mkdir()
        self.assertEqual(add_claude_code(path, "/usr/bin/python3 -m skill_hall")[0], "added")
        self.assertEqual(add_claude_code(path, "/usr/bin/python3 -m skill_hall"), ("present", None))
        self.assertEqual(len(json.loads(path.read_text())["hooks"]["Stop"]), 1)

    def test_a_linked_settings_file_is_changed_where_it_lives_and_backups_never_overwrite(self) -> None:
        dotfiles = self.root / "dotfiles"
        dotfiles.mkdir()
        real = dotfiles / "settings.json"
        real.write_text('{"theme": "dark ✓"}')
        (self.home / ".claude").mkdir()
        link = self.home / ".claude" / "settings.json"
        link.symlink_to(real)
        from datetime import datetime, timezone
        same = datetime(2026, 12, 20, 12, 0, 0, tzinfo=timezone.utc)
        _, first = add_claude_code(link, self.COMMAND, now=same)
        self.assertTrue(link.is_symlink())
        self.assertTrue(has_skill_hall_hook(json.loads(real.read_text())))
        self.assertIn("dark ✓", real.read_text(), "text is kept as written, not escaped")
        real.write_text('{"theme": "light"}')
        _, second = add_claude_code(link, self.COMMAND, now=same)
        self.assertNotEqual(first, second)
        self.assertEqual(json.loads(first.read_text()), {"theme": "dark ✓"})
        self.assertEqual(json.loads(second.read_text()), {"theme": "light"})
        self.assertEqual([p for p in dotfiles.iterdir() if p.name.startswith(".")], [], "no temp file left")

    def test_a_file_that_does_not_parse_is_left_alone(self) -> None:
        path = self.home / ".claude" / "settings.json"
        path.parent.mkdir()
        for text in ("{not json", "[1]", '{"hooks": []}', '{"hooks": {"Stop": {}}}'):
            path.write_text(text)
            with self.assertRaises(HooksError):
                add_claude_code(path, self.COMMAND)
            self.assertEqual(path.read_text(), text)
        self.assertEqual(sorted(p.name for p in path.parent.iterdir()), ["settings.json"], "no copy, no temp file")


class CliTest(Temp):
    def cli(self, *args: str, stdin: str = "") -> subprocess.CompletedProcess:
        return subprocess.run([sys.executable, "-m", "skill_hall", *args], env=clean_env(self.home), input=stdin,
                              text=True, capture_output=True, timeout=60, cwd=str(self.home))

    def test_join_with_usage_then_status_then_leave(self) -> None:
        (self.home / ".claude").mkdir()
        done = self.cli("hub", "join", "http://hub.example:8765", "--no-check", "--usage", stdin=KEY + "\n")
        self.assertEqual(done.returncode, 0, done.stderr)
        self.assertIn("Usage recording: on for Claude Code", done.stdout)
        self.assertIn("hub push --every 300", done.stdout, "no scheduler here: it says what to run")
        settings = json.loads((self.home / ".claude" / "settings.json").read_text())
        self.assertTrue(has_skill_hall_hook(settings))
        status = self.cli("hub", "status")
        self.assertEqual(status.returncode, 0, status.stderr)
        self.assertIn("Hub: http://hub.example:8765/", status.stdout)
        self.assertIn("Sending in the background: no scheduler here", status.stdout)
        self.assertIn("Last push: none yet", status.stdout)
        gone = self.cli("hub", "leave")
        self.assertEqual(gone.returncode, 0, gone.stderr)
        self.assertIn("left the hub", gone.stdout)
        self.assertEqual(self.cli("hub", "status").returncode, 1)
        self.assertNotIn(KEY, done.stdout + status.stdout + gone.stdout)

    def test_a_push_that_cannot_reach_the_hub_is_kept_for_status(self) -> None:
        self.cli("hub", "join", "http://127.0.0.1:9/", "--no-check", "--no-service", stdin=KEY + "\n")
        self.assertEqual(self.cli("hub", "push", "--heartbeat").returncode, 1)
        self.assertIn("failed", self.cli("hub", "status").stdout)


if __name__ == "__main__":
    unittest.main()
