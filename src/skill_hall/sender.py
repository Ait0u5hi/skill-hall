"""Keep a joined machine sending to its hub in the background: `skill-hall hub push --heartbeat` every few minutes.

`hub join` sets it up and `hub leave` takes it down; `hub status` reads it. On Linux it is a systemd user timer and a
oneshot service (skill-hall-send.timer, skill-hall-send.service), so it
survives a reboot; on macOS a launchd agent (StartInterval). Elsewhere there is no scheduler skill-hall knows, and
setup says what to run instead. Each run sends what was written since the last one, or, with nothing new, an empty
check-in, so the hub can tell a machine that is quiet from one that is gone.

The job holds no secret: it runs this install by its absolute path, and the key stays in its file beside the
configuration (hub-key, mode 0600). A user timer runs at boot only when lingering is on (`loginctl enable-linger`);
without it, it runs while the user is signed in.
"""

from __future__ import annotations

import os
import plistlib
import subprocess
import sys
from pathlib import Path
from typing import Callable, Mapping

from .service import SYSTEM_PATH, _quote, systemctl, unit_dir

SERVICE, TIMER = "skill-hall-send.service", "skill-hall-send.timer"
LAUNCHD_LABEL = "io.github.ait0u5hi.skill-hall-send"
EVERY_SECONDS = 300

Runner = Callable[[list[str]], "subprocess.CompletedProcess[str]"]


def kind(platform: str | None = None, run: Runner | None = None, env: Mapping[str, str] | None = None) -> str:
    """systemd, launchd or none: what keeps the sender running here. systemd only when the user's manager answers.
    SKILL_HALL_SCHEDULER=none (or systemd, launchd) decides instead: none to leave the machine's schedulers alone."""
    chosen = (os.environ if env is None else env).get("SKILL_HALL_SCHEDULER", "").strip()
    if chosen in ("none", "systemd", "launchd"):
        return chosen
    platform = sys.platform if platform is None else platform
    if platform == "darwin":
        return "launchd"
    if platform.startswith("linux"):
        try:
            done = (run or systemctl)(["is-system-running"])
        except (OSError, subprocess.SubprocessError):
            return "none"
        # "running" or "degraded" both mean the manager is there; "offline"/errors mean no user session bus.
        return "systemd" if done.stdout.strip() in ("running", "degraded", "starting", "initializing", "maintenance") else "none"
    return "none"


def push_argv(command: list[str], config: Path | None) -> list[str]:
    argv = list(command) + ["hub", "push", "--heartbeat"]
    return argv + (["--config", str(config)] if config is not None else [])


def systemd_units(command: list[str], home: Path, config: Path | None, every: int = EVERY_SECONDS,
                  extra_env: Mapping[str, str] | None = None) -> dict[str, str]:
    """The two unit files, by name. extra_env: variables the job needs as they are now (XDG_STATE_HOME, where the
    usage hooks write). ValueError for a path or value with a line break, which would start a line of its own."""
    for value in [*command, str(home), str(config or ""), *(f"{k}={v}" for k, v in (extra_env or {}).items())]:
        if any(c in value for c in "\n\r\0"):
            raise ValueError(f"a path or value with a line break cannot go in a unit file: {value!r}")
    folder = str(Path(command[0]).parent)
    path = ":".join(([folder] if folder not in SYSTEM_PATH.split(":") else []) + [str(home / ".local" / "bin"),
                                                                                 SYSTEM_PATH])
    service = (
        "# Written by `skill-hall hub join`; `skill-hall hub leave` removes it.\n"
        "[Unit]\n"
        "Description=skill-hall: send this machine's usage to its hub\n"
        "After=network-online.target\n"
        "\n"
        "[Service]\n"
        "Type=oneshot\n"
        f"ExecStart={' '.join(_quote(a) for a in push_argv(command, config))}\n"
        f"Environment={_quote('PATH=' + path, dollars=False)}\n"
        f"Environment={_quote('HOME=' + str(home), dollars=False)}\n"
        + "".join(f"Environment={_quote(f'{k}={v}', dollars=False)}\n" for k, v in sorted((extra_env or {}).items()))
        + f"WorkingDirectory={str(home).replace('%', '%%')}\n"
    )
    timer = (
        "# Written by `skill-hall hub join`; `skill-hall hub leave` removes it.\n"
        "[Unit]\n"
        "Description=skill-hall: send to the hub every few minutes\n"
        "\n"
        "[Timer]\n"
        "OnBootSec=1min\n"
        f"OnUnitActiveSec={every}s\n"
        "\n"
        "[Install]\n"
        "WantedBy=timers.target\n"
    )
    return {SERVICE: service, TIMER: timer}


def launchd_plist(command: list[str], home: Path, config: Path | None, every: int = EVERY_SECONDS,
                  extra_env: Mapping[str, str] | None = None) -> bytes:
    return plistlib.dumps({
        "Label": LAUNCHD_LABEL,
        "ProgramArguments": push_argv(command, config),
        "StartInterval": every,
        "RunAtLoad": True,
        "EnvironmentVariables": {**(extra_env or {}), "HOME": str(home),
                                 "PATH": f"{Path(command[0]).parent}:{home / '.local' / 'bin'}:{SYSTEM_PATH}"},
        "StandardOutPath": str(home / "Library" / "Logs" / "skill-hall-send.log"),
        "StandardErrorPath": str(home / "Library" / "Logs" / "skill-hall-send.log"),
    })


def launchd_path(home: Path) -> Path:
    return home / "Library" / "LaunchAgents" / f"{LAUNCHD_LABEL}.plist"


def _write(target: Path, data: bytes | str) -> None:
    target.parent.mkdir(parents=True, exist_ok=True)
    tmp = target.with_name(f".{target.name}.tmp")
    if isinstance(data, bytes):
        tmp.write_bytes(data)
    else:
        tmp.write_text(data, encoding="utf-8")
    os.replace(tmp, target)


def installed(home: Path, env: Mapping[str, str]) -> str:
    """systemd, launchd or none: which sender's files are here, whatever kind() says now (a shell without a user bus,
    or SKILL_HALL_SCHEDULER=none set since the join)."""
    folder = unit_dir(env, home)
    if (folder / TIMER).exists() or (folder / SERVICE).exists():
        return "systemd"
    return "launchd" if launchd_path(home).exists() else "none"


def install(command: list[str], home: Path, config: Path | None, env: Mapping[str, str], how: str,
            run: Runner = systemctl, launchctl: Runner | None = None,
            extra_env: Mapping[str, str] | None = None) -> list[str]:
    """Set the sender up (replacing an earlier one) and start it once now. The problems, if any."""
    problems: list[str] = []
    if how == "systemd":
        folder = unit_dir(env, home)
        for name, text in systemd_units(command, home, config, extra_env=extra_env).items():
            _write(folder / name, text)
        for args in (["daemon-reload"], ["enable", "--now", TIMER], ["start", "--no-block", SERVICE]):
            done = run(args)
            if done.returncode != 0:
                problems.append(f"systemctl --user {' '.join(args)}: {(done.stderr or done.stdout).strip()}")
                break
    elif how == "launchd":
        target = launchd_path(home)
        (home / "Library" / "Logs").mkdir(parents=True, exist_ok=True)
        _write(target, launchd_plist(command, home, config, extra_env=extra_env))
        lc = launchctl or (lambda a: subprocess.run(["launchctl", *a], capture_output=True, text=True, timeout=30,
                                                    check=False))
        lc(["unload", str(target)])  # an earlier one, if loaded; its failure says only that there was none
        done = lc(["load", "-w", str(target)])
        if done.returncode != 0:
            problems.append(f"launchctl load {target}: {(done.stderr or done.stdout).strip()}")
    else:
        problems.append("no scheduler skill-hall knows here")
    return problems


def uninstall(home: Path, env: Mapping[str, str], how: str, run: Runner = systemctl,
              launchctl: Runner | None = None) -> list[str]:
    """Stop the sender and remove its files. Nothing there is no problem."""
    problems: list[str] = []
    if how == "systemd":
        folder = unit_dir(env, home)
        if (folder / TIMER).exists() or (folder / SERVICE).exists():
            done = run(["disable", "--now", TIMER])
            if done.returncode != 0:  # the timer may still be running: keep its files, so a retry can stop it
                return [f"systemctl --user disable --now {TIMER}: {(done.stderr or done.stdout).strip()}"]
            for name in (TIMER, SERVICE):
                (folder / name).unlink(missing_ok=True)
            run(["daemon-reload"])
    elif how == "launchd":
        target = launchd_path(home)
        if target.exists():
            lc = launchctl or (lambda a: subprocess.run(["launchctl", *a], capture_output=True, text=True,
                                                        timeout=30, check=False))
            lc(["unload", "-w", str(target)])  # fails only when it was not loaded, so nothing runs it either way
            target.unlink()
    return problems


def status(home: Path, env: Mapping[str, str], how: str, run: Runner = systemctl) -> str:
    """One phrase: whether the sender is set up and running."""
    if how == "systemd":
        if not (unit_dir(env, home) / TIMER).exists():
            return "not set up"
        active = run(["is-active", TIMER]).stdout.strip() or "unknown"
        result = run(["show", "--property=Result", "--value", SERVICE]).stdout.strip()
        return f"systemd timer {active}" + (f", last run {result}" if result and result != "success" else "")
    if how == "launchd":
        return "launchd agent set up" if launchd_path(home).exists() else "not set up"
    return "no scheduler here"
