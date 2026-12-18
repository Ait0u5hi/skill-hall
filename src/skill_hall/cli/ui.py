"""`ui`: the web view, its page password and its user service."""

from __future__ import annotations

import argparse
import getpass
import os
import shlex
import shutil
import signal
import subprocess
import sys
import threading
from pathlib import Path

from .. import addskill, service
from ..bundle import BundleError, remove_marked_folder, settings_view, write_bundle
from ..catalog import build_catalog
from ..config import Config, ConfigError, load_config
from ..hub import MACHINE, Hub, Keys, keys_file
from ..jobs import JobRefused, Jobs
from ..improve import ImproveError, apply_proposal, apply_targets, improve_view
from ..library import LibraryError, find_skills_ref
from ..listing import listing_from_state, listing_summary
from ..sources import SourceRefused, add_source, check_source
from ..output import check_word
from ..paths import HomeScrubber, default_cache_dir
from ..scorecard import ui_measures
from ..server import LOOPBACK, UiServer, password_file, password_problem, read_password, start_run_folder, \
    write_password
from ..usage import hook_command, state_dir
from ._common import TRUST_LINE, UI_PORT, config_path, home_dir, load, raise_interrupt, user_path


def _ui_password(home: Path, what: str, config_file: Path) -> int:
    path = password_file(config_file)
    shown = HomeScrubber(home).path(path)
    if what == "status":
        if read_password(path) is not None:
            print(f"skill-hall ui: a page password is set ({shown})")
        elif path.exists():
            print(f"skill-hall ui: no page password is set: {shown} holds no Argon2id hash. Choose one with "
                  "`skill-hall ui password set`, or the setup link of `skill-hall ui --host`")
        else:
            print(f"skill-hall ui: no page password is set ({shown})")
        return 0
    if what == "clear":
        try:
            path.unlink(missing_ok=True)
        except OSError as exc:
            print(f"skill-hall ui: cannot remove {shown}: {exc.strerror or exc}", file=sys.stderr)
            return 2
        print("skill-hall ui: no page password is set now; every browser signed in with the old one is signed out. "
              "`skill-hall ui --host` prints a new setup link at its next start.")
        return 0
    try:
        if sys.stdin.isatty():
            typed = getpass.getpass("New page password for skill-hall ui: ")
            if getpass.getpass("Again: ") != typed:
                print("skill-hall ui: the two did not match; nothing was changed", file=sys.stderr)
                return 2
        else:
            typed = sys.stdin.readline().rstrip("\r\n")
    except (EOFError, KeyboardInterrupt):
        print("\nskill-hall ui: stopped; nothing was changed", file=sys.stderr)
        return 2
    problem = password_problem(typed)
    if problem:
        print(f"skill-hall ui: {problem}; nothing was changed", file=sys.stderr)
        return 2
    try:
        write_password(path, typed)
    except OSError as exc:
        print(f"skill-hall ui: cannot write {shown}: {exc.strerror or exc}", file=sys.stderr)
        return 2
    print(f"skill-hall ui: kept a hash of it in {shown} (readable by you only); every browser signed in with an "
          "earlier one is signed out. `skill-hall ui --host 0.0.0.0` now asks for it.")
    return 0


def _ui_service(args: argparse.Namespace, home: Path) -> int:
    what = args.what or "status"
    if what not in ("install", "uninstall", "status", "print"):
        print(f"skill-hall ui service: choose install, uninstall, status or print, not {what}", file=sys.stderr)
        return 2
    target = service.unit_dir(os.environ, home) / service.UNIT
    shown = HomeScrubber(home).path(target)
    if what in ("install", "print"):
        if args.port is not None and not 0 < args.port <= 65535:
            print(f"skill-hall ui service: --port {args.port} must be a fixed port from 1 to 65535",
                  file=sys.stderr)
            return 2
        config = user_path(args.config, home).absolute() if args.config else None
        if what == "install" and config is not None and not config.is_file():
            # The service would stop at once on "config file not found" and restart every few seconds, for ever.
            print(f"skill-hall ui service: --config {HomeScrubber(home).path(config)} is not a file; the service "
                  "would fail at every start", file=sys.stderr)
            return 2
        text = service.unit_text(service.command_parts(hook_command(home=None)), home, args.host, args.port, config)
        if what == "print":
            print(text, end="")
            return 0
        try:
            problems = service.install(target, text)
        except (OSError, subprocess.SubprocessError) as exc:
            print(f"skill-hall ui service: cannot install {shown}: {exc}", file=sys.stderr)
            return 2
        if problems:
            print("skill-hall ui service: wrote " + shown + ", but " + "; ".join(problems), file=sys.stderr)
            return 2
        print(f"skill-hall ui service: installed {shown}, enabled and started. Its output, a setup link included: "
              f"journalctl --user -u {service.UNIT}")
        linger = service.lingering(getpass.getuser())
        if linger is False:
            print("It starts when you sign in and stops at your last sign-out. To start it at boot, run once: "
                  "loginctl enable-linger", file=sys.stderr)
        elif linger is None:
            print("loginctl did not say whether your services run without a sign-in; if it should start at boot, "
                  "run once: loginctl enable-linger", file=sys.stderr)
        return 0
    if what == "uninstall":
        try:
            problems = service.uninstall(target)
        except (OSError, subprocess.SubprocessError) as exc:
            print(f"skill-hall ui service: cannot uninstall: {exc}", file=sys.stderr)
            return 2
        if problems:
            print("skill-hall ui service: " + "; ".join(problems), file=sys.stderr)
            return 2
        print(f"skill-hall ui service: stopped, disabled and removed {shown}")
        return 0
    try:
        enabled, active = service.status()
    except (OSError, subprocess.SubprocessError) as exc:
        print(f"skill-hall ui service: systemctl --user did not answer ({exc})", file=sys.stderr)
        return 2
    print(f"skill-hall ui service: {enabled}, {active} ({shown}{'' if target.exists() else ' is not there'})")
    return 0


def _ui_place(args: argparse.Namespace, cfg: Config) -> tuple[str, int] | None:
    """Where to listen: a flag, else SKILL_HALL_HOST / SKILL_HALL_PORT, else the configuration file, else the
    default (agent-workroom's order)."""
    host = args.host or os.environ.get("SKILL_HALL_HOST", "").strip() or cfg.ui_host or LOOPBACK
    if args.port is not None:
        port, given = args.port, "--port"
    elif os.environ.get("SKILL_HALL_PORT", "").strip():
        given = "SKILL_HALL_PORT"
        try:
            port = int(os.environ["SKILL_HALL_PORT"].strip())
        except ValueError:
            print(f"skill-hall ui: {given} is not a port number", file=sys.stderr)
            return None
    elif cfg.ui_port is not None:
        port, given = cfg.ui_port, "ui.port"
    else:
        port, given = UI_PORT, "the default port"
    if not 0 <= port <= 65535:
        print(f"skill-hall ui: {given} {port} is not a port number", file=sys.stderr)
        return None
    return host, port


def _ui_build(cfg: Config, home: Path, run: Path, server: UiServer, host: str, published: bool, n: int) -> dict:
    """Read the skills again, write the page's files into a new folder of the run (export, export-1, ...) and serve
    them; returns the catalog. The folder served before is removed once the new one is in place."""
    catalog = build_catalog(cfg, home)
    measures = None if published else ui_measures(catalog, state_dir(os.environ, home), days=cfg.usage_window)
    if measures is not None:  # Claude Code's listing against its budget, for Needs attention to show
        measures["listing"] = listing_summary(listing_from_state(catalog, home, os.environ, state_dir(os.environ, home),
                                                                 cfg.usage_window))
    settings = None if published else settings_view(
        cfg, home, served_host=host, served_port=server.port,
        password_set=read_password(password_file(cfg.path)) is not None)
    improve = None if published else improve_view(state_dir(os.environ, home), cfg.path)
    if improve is not None:
        improve["state"] = HomeScrubber(home).path(state_dir(os.environ, home))
        for p in improve["proposals"]:  # where an accepted one would go: the copies still at its starting version
            p["targets"] = [HomeScrubber(home).path(f) for f in apply_targets(catalog, p["skill"],
                                                                              p.pop("made_from_sha256"), home)] \
                if p["status"] == "accepted" else []
        if improve["proposers_error"]:
            improve["proposers_error"] = HomeScrubber(home).text(improve["proposers_error"])
    out = run / ("export" if n == 0 else f"export-{n}")
    manifest = write_bundle(catalog, cfg, home, out, publish=published, measures=measures, signin=True,
                            settings=settings, improve=improve)
    before = server.bundle_dir
    server.load(out, manifest)
    if before is not None and before != out and before.parent == run:
        shutil.rmtree(before, ignore_errors=True)
    return catalog


def _ui_jobs(cfg: Config, home: Path, run: Path, server: UiServer, host: str, catalog: dict) -> Jobs:
    """The rescan and eval jobs the page can start (the local view only: a published view starts nothing)."""
    lock = threading.Lock()
    acting = threading.Lock()
    state = {"n": 0, "skills": {s["name"] for s in catalog.get("skills", []) if isinstance(s.get("name"), str)},
             "catalog": catalog}

    def rescan() -> str:
        with lock:
            state["n"] += 1
            umask = os.umask(0o077)
            try:
                fresh = _ui_build(load_config(cfg.path, home), home, run, server,
                                  host, False, state["n"])
            finally:
                os.umask(umask)
            state["skills"] = {s["name"] for s in fresh.get("skills", []) if isinstance(s.get("name"), str)}
            state["catalog"] = fresh
            s = fresh["summary"]
            return f"{s['skills']} skills, check {check_word(s)}"

    def _skill_act(path: str, given: dict) -> dict:
        """Check a skill from a link or an upload (staged, nothing added), or add a checked one (addskill.py). A skill
        that cannot be added is an answer to a check, not a failure; the fetch runs outside the lock."""
        scrub = HomeScrubber(home)
        state_root = state_dir(os.environ, home)
        if path == "/api/skills/check":
            try:
                try:
                    validator = find_skills_ref(None)
                except LibraryError:
                    validator = None
                bundle = addskill.read_given(given)
                found = addskill.check(bundle, load_config(cfg.path, home), home, state_root,
                                       catalogued=set(state["skills"]), validator=validator)
            except addskill.SkillRefused as no:
                return {"problem": scrub.text(str(no))}
            except (OSError, ConfigError) as exc:
                return {"problem": "It could not be checked: " + scrub.text(str(exc))}
            return {"check": found}
        if set(given) - {"id", "to"}:
            raise JobRefused(400, "send only the check's id and the folder to add it to")
        with acting:
            try:
                added = addskill.add(given.get("id"), given.get("to"), load_config(cfg.path, home), home, state_root)
            except addskill.SkillRefused as no:
                raise JobRefused(422, scrub.text(str(no))) from None
            except (OSError, ConfigError) as exc:
                raise JobRefused(409, "nothing was added: " + scrub.text(str(exc))) from None
        return {"added": added, "rescan": True}

    def act(path: str, given: dict) -> dict:
        """Revoke a hub machine's key, apply an accepted proposal, check or add a source (sources.py), or check or add
        a skill (addskill.py); one at a time."""
        if path == "/api/machines/revoke":
            if set(given) - {"name"}:
                raise JobRefused(400, "send only the machine's name")
            name = given.get("name")
            if server.hub is None:
                raise JobRefused(404, "this skill-hall ui is not a hub")
            if not isinstance(name, str) or not MACHINE.match(name):
                raise JobRefused(400, "name: a machine name as skill-hall hub keys list shows it")
            with acting:
                if not server.hub.keys.revoke(name):
                    raise JobRefused(404, f"no machine named {name} has a key")
            return {"revoked": name}
        if path in ("/api/sources/check", "/api/sources/add"):
            if set(given) - {"path", "layout"}:
                raise JobRefused(400, "send only the folder's path and its layout")
            with acting:
                try:
                    if path == "/api/sources/check":  # a folder that cannot be added is an answer, not a failure
                        try:
                            return {"check": check_source(given.get("path"), home, load_config(cfg.path, home))}
                        except SourceRefused as no:
                            return {"problem": HomeScrubber(home).text(str(no))}
                    added = add_source(cfg.path, home, given.get("path"), given.get("layout"))
                except SourceRefused as no:
                    raise JobRefused(422, HomeScrubber(home).text(str(no))) from None
                except (OSError, ConfigError) as exc:
                    raise JobRefused(409, "the configuration is unchanged: " + HomeScrubber(home).text(str(exc))) from None
            return {"added": added, "rescan": True}
        if path in ("/api/skills/check", "/api/skills/add"):
            return _skill_act(path, given)
        if set(given) - {"proposal"}:
            raise JobRefused(400, "send only the proposal's id")
        with acting:
            try:
                skill, folder, record = apply_proposal(state_dir(os.environ, home), state["catalog"],
                                                       given.get("proposal"), home)
            except ImproveError as exc:
                raise JobRefused(409, HomeScrubber(home).text(str(exc))) from None
        return {"applied": skill, "folder": HomeScrubber(home).path(folder), "record": record.stem, "rescan": True}

    return Jobs(home, run / "jobs", rescan, shlex.split(hook_command(home=None)), lambda: set(state["skills"]),
                act=act)


def cmd_ui(args: argparse.Namespace) -> int:
    home = home_dir()
    if args.action == "password":
        if args.what not in (None, "set", "clear", "status"):
            print(f"skill-hall ui password: choose set, clear or status, not {args.what}", file=sys.stderr)
            return 2
        return _ui_password(home, args.what or "set", config_path(args, home))
    if args.action == "service":
        return _ui_service(args, home)
    if args.what:
        print(f"skill-hall ui: `{args.what}` goes after `password`: skill-hall ui password {args.what}",
              file=sys.stderr)
        return 2
    home, scrub, cfg = load(args)
    if cfg is None:
        return 2
    place = _ui_place(args, cfg)
    if place is None:
        return 2
    host, port = place
    try:
        # listen first: a busy port stops the run before anything is written
        server = UiServer(port=port, host=host, password_path=password_file(cfg.path))
    except OSError as exc:
        print(f"skill-hall ui: cannot listen on {host}:{port} ({exc.strerror or exc}); try --port 0 "
              "or another --host", file=sys.stderr)
        return 2
    signal.signal(signal.SIGTERM, raise_interrupt)
    run = None
    try:
        root = user_path(args.cache, home) if args.cache else default_cache_dir(os.environ, home)
        umask = os.umask(0o077)  # the run's files hold the skills' text: readable by this user only
        try:
            run = start_run_folder(root)
            catalog = _ui_build(cfg, home, run, server, host, args.as_published, 0)
        except (BundleError, OSError) as exc:
            reason = exc.strerror if isinstance(exc, OSError) and exc.strerror else str(exc)
            print(f"skill-hall: cannot write to {scrub.path(root)}: {scrub.text(reason)}", file=sys.stderr)
            return 2
        finally:
            os.umask(umask)
        if not args.as_published:
            server.jobs = _ui_jobs(cfg, home, run, server, host, catalog)
            if server.network:
                server.hub = Hub(Keys(keys_file(cfg.path)), state_dir(os.environ, home))
        s = catalog["summary"]
        print(f"skill-hall ui: {s['skills']} skills, check {check_word(s)}")
        print(f"Open {server.url}")
        if server.network:
            own = (f"your own browser on this machine at http://{LOOPBACK}:{server.port}/ needs none"
                   if server.serves_loopback else
                   f"{LOOPBACK} is not served, so your own browser signs in too (--host 0.0.0.0 serves it as well)")
            print(f"Listening on {host}: a browser there signs in with the page password; {own}. This is plain HTTP, "
                  "so the password and the page cross the network unencrypted; beyond a network you trust, reach it "
                  "through your own VPN or an HTTPS proxy.", file=sys.stderr)
            if server.setup_url:
                print("No page password yet: open this link once, in the browser you will use, to choose one\n"
                      "(it works until it is used or skill-hall ui stops; only this terminal shows it):\n"
                      f"  {server.setup_url}")
        elif not os.path.exists("/proc/net/tcp"):
            print("This system does not say which user owns a connection, so every browser signs in: choose a "
                  "page password with `skill-hall ui password set`.", file=sys.stderr)
        print(f"{TRUST_LINE} Ctrl-C stops it.", flush=True)
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
        if run is not None:
            remove_marked_folder(run)
    return 0
