"""`skill-hall ui service`: run the web view as a systemd user service, so it starts at boot and after a crash.

The unit has the shape agent-workroom's page service has: Type=simple, the program named by its absolute path, a
fixed PATH, the home folder as working directory, Restart=on-failure after 5 s, wanted by default.target. It holds no
secret: the page password stays in its own file, read at each request. When no page password is set yet, the one-time
setup link goes to the service's journal (`journalctl --user -u skill-hall-ui`), which only this user and the
administrators can read.

A user service starts at boot only when lingering is on for the user (`loginctl enable-linger`); without it, the
service starts at the first sign-in and stops at the last sign-out. install says which applies.
"""

from __future__ import annotations

import os
import shlex
import subprocess
from pathlib import Path
from typing import Callable, Mapping

UNIT = "skill-hall-ui.service"
SYSTEM_PATH = "/usr/local/bin:/usr/bin:/bin"

Runner = Callable[[list[str]], "subprocess.CompletedProcess[str]"]


def unit_dir(env: Mapping[str, str], home: Path) -> Path:
    """Where systemd reads this user's own units: $XDG_CONFIG_HOME/systemd/user, else ~/.config/systemd/user."""
    base = env.get("XDG_CONFIG_HOME", "").strip()
    root = Path(base) if base and Path(base).is_absolute() else home / ".config"
    return root / "systemd" / "user"


def _quote(arg: str, dollars: bool = True) -> str:
    """One argument as systemd reads it: double-quoted, with backslash, quote and % escaped, and $ too where systemd
    expands variables (ExecStart; not Environment)."""
    escaped = arg.replace("\\", "\\\\").replace('"', '\\"').replace("%", "%%")
    if dollars:
        escaped = escaped.replace("$", "$$")
    return f'"{escaped}"'


def unit_text(command: list[str], home: Path, host: str | None, port: int | None, config: Path | None) -> str:
    """The unit file. command is how to reach this install (the skill-hall script, or Python with -m skill_hall), as
    absolute paths; host, port and config are passed as flags only when given, so the configuration file decides
    otherwise and a later `skill-hall config set ui.port` needs only a restart."""
    argv = list(command) + ["ui"]
    if config is not None:
        argv += ["--config", str(config)]
    if host:
        argv += ["--host", host]
    if port is not None:
        argv += ["--port", str(port)]
    bin_dirs = []
    for part in command[:1]:
        folder = str(Path(part).parent)
        if folder not in SYSTEM_PATH.split(":"):
            bin_dirs.append(folder)
    path = ":".join(bin_dirs + [str(home / ".local" / "bin"), SYSTEM_PATH])
    return (
        "# Written by `skill-hall ui service install`; `skill-hall ui service uninstall` removes it.\n"
        "[Unit]\n"
        "Description=skill-hall ui (the skills catalog's web view)\n"
        "After=network-online.target\n"
        "\n"
        "[Service]\n"
        "Type=simple\n"
        f"ExecStart={' '.join(_quote(a) for a in argv)}\n"
        f"Environment={_quote('PATH=' + path, dollars=False)}\n"
        f"Environment={_quote('PYTHONUNBUFFERED=1', dollars=False)}\n"
        f"WorkingDirectory={str(home).replace('%', '%%')}\n"
        "Restart=on-failure\n"
        "RestartSec=5\n"
        "\n"
        "[Install]\n"
        "WantedBy=default.target\n"
    )


def command_parts(hook_command: str) -> list[str]:
    """usage.hook_command's shell words, with a leading ~/ expanded: systemd does not expand it."""
    home = os.path.expanduser("~")
    return [home + w[1:] if w.startswith("~/") else w for w in shlex.split(hook_command)]


def systemctl(args: list[str]) -> "subprocess.CompletedProcess[str]":
    return subprocess.run(["systemctl", "--user", *args], capture_output=True, text=True, timeout=60, check=False)


def lingering(user: str, run: Runner | None = None) -> bool | None:
    """Does this user's service manager run without a sign-in (so the service starts at boot)? None when loginctl
    cannot say."""
    try:
        done = (run or (lambda a: subprocess.run(a, capture_output=True, text=True, timeout=10, check=False)))(
            ["loginctl", "show-user", user, "--property=Linger", "--value"])
    except (OSError, subprocess.SubprocessError):
        return None
    if done.returncode != 0:
        return None
    value = done.stdout.strip()
    return {"yes": True, "no": False}.get(value)


def install(target: Path, text: str, run: Runner = systemctl) -> list[str]:
    """Write the unit (replacing an earlier one), reload, enable and (re)start it. Returns the problems, if any."""
    target.parent.mkdir(parents=True, exist_ok=True)
    tmp = target.with_name(f".{target.name}.tmp")
    tmp.write_text(text, encoding="utf-8")
    os.replace(tmp, target)
    problems = []
    # A unit of the same name started by hand with systemd-run lives in the transient folder, which systemd reads
    # first: stop it so the file written here is the one that runs.
    if "/transient/" in run(["show", "--property=FragmentPath", "--value", UNIT]).stdout:
        run(["stop", UNIT])
    for args in (["daemon-reload"], ["enable", UNIT], ["restart", UNIT]):
        done = run(args)
        if done.returncode != 0:
            problems.append(f"systemctl --user {' '.join(args)}: {(done.stderr or done.stdout).strip()}")
            break
    return problems


def uninstall(target: Path, run: Runner = systemctl) -> list[str]:
    """Stop and disable the service, remove its unit and reload. A unit that is not there is no problem."""
    problems = []
    if target.exists():
        done = run(["disable", "--now", UNIT])
        if done.returncode != 0:
            problems.append(f"systemctl --user disable --now {UNIT}: {(done.stderr or done.stdout).strip()}")
        target.unlink()
    done = run(["daemon-reload"])
    if done.returncode != 0:
        problems.append(f"systemctl --user daemon-reload: {(done.stderr or done.stdout).strip()}")
    return problems


def status(run: Runner = systemctl) -> tuple[str, str]:
    """(enabled-ness, activity) as systemctl words: enabled/disabled/not-found, active/inactive/failed/..."""
    enabled = run(["is-enabled", UNIT]).stdout.strip() or "not-found"
    active = run(["is-active", UNIT]).stdout.strip() or "unknown"
    return enabled, active
