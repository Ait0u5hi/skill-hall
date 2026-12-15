"""`skill-hall ui service`: the unit file it writes and the systemctl calls it makes, with systemctl stood in for."""

from __future__ import annotations

import os
import stat
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

from skill_hall import service


class FakeSystemctl:
    def __init__(self, fragment: str = "", fail: str | None = None) -> None:
        self.calls: list[list[str]] = []
        self.fragment = fragment
        self.fail = fail

    def __call__(self, args: list[str]) -> subprocess.CompletedProcess:
        self.calls.append(args)
        if args[0] == "show":
            return subprocess.CompletedProcess(args, 0, self.fragment + "\n", "")
        if self.fail and args[0] == self.fail:
            return subprocess.CompletedProcess(args, 1, "", "Failed to do it")
        return subprocess.CompletedProcess(args, 0, "", "")


class UnitTextTest(unittest.TestCase):
    def test_shape_matches_the_workroom_page_unit(self) -> None:
        text = service.unit_text(["/opt/sh/bin/skill-hall"], Path("/srv/me"), "0.0.0.0", 8765, None)
        self.assertIn('ExecStart="/opt/sh/bin/skill-hall" "ui" "--host" "0.0.0.0" "--port" "8765"\n', text)
        for line in ("Type=simple", "Restart=on-failure", "RestartSec=5", "WantedBy=default.target",
                     "WorkingDirectory=/srv/me", "After=network-online.target"):
            self.assertIn(line + "\n", text)
        self.assertIn('Environment="PATH=/opt/sh/bin:/srv/me/.local/bin:/usr/local/bin:/usr/bin:/bin"', text)

    def test_flags_only_when_given(self) -> None:
        text = service.unit_text(["/usr/bin/python3", "-m", "skill_hall"], Path("/srv/me"), None, None, None)
        self.assertIn('ExecStart="/usr/bin/python3" "-m" "skill_hall" "ui"\n', text)
        self.assertNotIn("--host", text)
        self.assertNotIn("--port", text)
        # /usr/bin is on the fixed PATH already, so it is not added twice
        self.assertIn('Environment="PATH=/srv/me/.local/bin:/usr/local/bin:/usr/bin:/bin"', text)

    def test_config_is_passed(self) -> None:
        text = service.unit_text(["/x/skill-hall"], Path("/srv/me"), None, None, Path("/srv/me/c.yaml"))
        self.assertIn('"ui" "--config" "/srv/me/c.yaml"', text)

    def test_specifiers_and_variables_are_escaped(self) -> None:
        text = service.unit_text(['/we"ird/$HOME%n/skill-hall'], Path("/srv/me"), None, None, None)
        self.assertIn('ExecStart="/we\\"ird/$$HOME%%n/skill-hall" "ui"', text)

    def test_unit_dir(self) -> None:
        self.assertEqual(service.unit_dir({}, Path("/srv/me")), Path("/srv/me/.config/systemd/user"))
        self.assertEqual(service.unit_dir({"XDG_CONFIG_HOME": "/cfg"}, Path("/srv/me")), Path("/cfg/systemd/user"))
        self.assertEqual(service.unit_dir({"XDG_CONFIG_HOME": "rel"}, Path("/srv/me")),
                         Path("/srv/me/.config/systemd/user"))


class InstallTest(unittest.TestCase):
    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.target = Path(self.tmp.name) / "systemd" / "user" / service.UNIT

    def test_install_writes_reloads_enables_restarts(self) -> None:
        run = FakeSystemctl(fragment="")
        self.assertEqual(service.install(self.target, "unit\n", run), [])
        self.assertEqual(self.target.read_text(), "unit\n")
        self.assertEqual([c[0] for c in run.calls], ["show", "daemon-reload", "enable", "restart"])

    def test_install_stops_a_transient_unit_of_the_same_name_first(self) -> None:
        run = FakeSystemctl(fragment="/run/user/1000/systemd/transient/skill-hall-ui.service")
        service.install(self.target, "unit\n", run)
        self.assertEqual([c[0] for c in run.calls], ["show", "stop", "daemon-reload", "enable", "restart"])

    def test_install_reports_the_failing_step_and_stops_there(self) -> None:
        run = FakeSystemctl(fail="enable")
        problems = service.install(self.target, "unit\n", run)
        self.assertEqual(len(problems), 1)
        self.assertIn("enable", problems[0])
        self.assertNotIn(["restart", service.UNIT], run.calls)

    def test_uninstall_removes_the_file(self) -> None:
        service.install(self.target, "unit\n", FakeSystemctl())
        run = FakeSystemctl()
        self.assertEqual(service.uninstall(self.target, run), [])
        self.assertFalse(self.target.exists())
        self.assertEqual(run.calls[0], ["disable", "--now", service.UNIT])

    def test_uninstall_with_nothing_installed_only_reloads(self) -> None:
        run = FakeSystemctl()
        self.assertEqual(service.uninstall(self.target, run), [])
        self.assertEqual(run.calls, [["daemon-reload"]])

    def test_lingering(self) -> None:
        def answer(out: str, code: int = 0):
            return lambda a: subprocess.CompletedProcess(a, code, out, "")
        self.assertIs(service.lingering("u", answer("yes\n")), True)
        self.assertIs(service.lingering("u", answer("no\n")), False)
        self.assertIsNone(service.lingering("u", answer("", 1)))


if __name__ == "__main__":
    unittest.main()


class InstallCommandTest(unittest.TestCase):
    """`skill-hall ui service install` as the program, with systemctl on PATH replaced by a stand-in that only notes
    it was called, so no test ever reaches the real service manager."""

    def setUp(self) -> None:
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        root = Path(self.tmp.name)
        self.home = root / "home"
        self.home.mkdir()
        fake = root / "bin"
        fake.mkdir()
        self.called = root / "systemctl-called"
        for name in ("systemctl", "loginctl"):
            exe = fake / name
            exe.write_text(f"#!/bin/sh\necho \"$0 $*\" >> '{self.called}'\nexit 1\n")
            exe.chmod(exe.stat().st_mode | stat.S_IXUSR)
        self.env = {"HOME": str(self.home), "PATH": f"{fake}{os.pathsep}{os.environ['PATH']}",
                    "XDG_CONFIG_HOME": str(self.home / ".config")}

    def test_a_config_file_that_is_not_there_is_refused_before_anything_is_written(self) -> None:
        missing = self.home / "nowhere" / "config.yaml"
        done = subprocess.run([sys.executable, "-m", "skill_hall", "ui", "service", "install", "--config", str(missing)],
                              env=self.env, capture_output=True, text=True, timeout=60)
        self.assertEqual(done.returncode, 2, done.stdout + done.stderr)
        self.assertIn("--config ~/nowhere/config.yaml is not a file", done.stderr)
        self.assertFalse((self.home / ".config" / "systemd" / "user" / service.UNIT).exists())
        self.assertFalse(self.called.exists())
