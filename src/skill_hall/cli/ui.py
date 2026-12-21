"""`ui`: the web view, its accounts and its user service."""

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

from .. import addskill, adopt, service, sync
from ..bundle import BundleError, remove_marked_folder, settings_view, write_bundle
from ..catalog import build_catalog
from ..config import UI_MODES, Config, ConfigError, load_config
from ..hub import MACHINE, Hub, HubError, Keys, keys_file, read_inventories, with_machine_skills
from ..jobs import JobRefused, Jobs
from ..improve import ImproveError, apply_proposal, apply_targets, improve_view
from ..library import LibraryError, find_skills_ref
from ..listing import listing_from_state, listing_summary
from ..sources import SourceRefused, add_source, check_source
from ..output import check_word
from ..paths import HomeScrubber, default_cache_dir
from ..scorecard import ui_measures
from ..gate.app_gate import Refused as GateRefused
from ..server import LOOPBACK, OWNER, UiServer, open_accounts, password_file, start_run_folder
from ..usage import hook_command, state_dir
from ._common import TRUST_LINE, UI_PORT, config_path, home_dir, load, raise_interrupt, user_path


def _read_new_password(prompt: str) -> str | None:
    try:
        if sys.stdin.isatty():
            typed = getpass.getpass(prompt)
            if getpass.getpass("Again: ") != typed:
                print("skill-hall ui: the two did not match; nothing was changed", file=sys.stderr)
                return None
            return typed
        return sys.stdin.readline().rstrip("\r\n")
    except (EOFError, KeyboardInterrupt):
        print("\nskill-hall ui: stopped; nothing was changed", file=sys.stderr)
        return None


def _print_codes(codes: list[str]) -> None:
    print("Backup codes, each good for one sign-in if the password is lost (shown once; keep them somewhere safe):")
    for code in codes:
        print(f"  {code[:4]}-{code[4:8]}-{code[8:]}")


def _ui_password(home: Path, what: str, config_file: Path, rest: list[str]) -> int:
    """The accounts from the machine that runs skill-hall: whoever runs it here is its owner, so no sign-in."""
    path = password_file(config_file)
    shown = HomeScrubber(home).path(path.parent)
    try:
        accounts = open_accounts(path)
    except (OSError, ValueError) as exc:
        print(f"skill-hall ui: cannot open the accounts in {shown}: {exc}", file=sys.stderr)
        return 2
    if what == "status":
        listed = accounts.list(OWNER)
        if not listed:
            print(f"skill-hall ui: no account yet ({shown}). Make the first with `skill-hall ui password set`, or "
                  "with the setup link of `skill-hall ui --host`")
        for entry in listed:
            print(f"{entry['name']}\t{entry['role']}\t{entry['kind']}")
        return 0
    if what == "clear":
        print("skill-hall ui: there is no single page password any more: each person has an account. Remove one "
              "with `skill-hall ui accounts delete NAME`", file=sys.stderr)
        return 2
    if len(rest) > 1:
        print("skill-hall ui: password set takes at most one account name", file=sys.stderr)
        return 2
    name = rest[0] if rest else "admin"
    found = accounts._one("SELECT id FROM accounts WHERE name = ?", name) if accounts.has_accounts() else None
    if found and accounts.linked(found[0]):
        print(f"skill-hall ui: {name} signs in through your organization's login server, so a password here would "
              "never be used; reset them there. This machine's own browser needs no sign-in.", file=sys.stderr)
        return 2
    typed = _read_new_password(f"New password for {name} on skill-hall ui: ")
    if typed is None:
        return 2
    try:
        if accounts.has_accounts():
            _, codes = accounts.use_reset(accounts.offline_reset(name), typed)
            print(f"skill-hall ui: {name} has a new password; every browser it was signed in on is signed out, and "
                  "its keys and old backup codes no longer work.")
        else:
            _, codes = accounts.set_up(accounts.open_setup(), name, typed)
            print(f"skill-hall ui: made {name}, the first account, an admin. `skill-hall ui --host 0.0.0.0` now asks "
                  "for a name and password.")
    except GateRefused as no:
        print(f"skill-hall ui: {no.reason}; nothing was changed", file=sys.stderr)
        return 2
    _print_codes(codes)
    return 0


def _ui_accounts(home: Path, what: str, config_file: Path, rest: list[str]) -> int:
    path = password_file(config_file)
    try:
        accounts = open_accounts(path)
    except (OSError, ValueError) as exc:
        print(f"skill-hall ui accounts: cannot open the accounts: {exc}", file=sys.stderr)
        return 2
    want = {"list": 0, "invite": 1, "role": 2, "delete": 1}
    if what not in want:
        print(f"skill-hall ui accounts: choose list, invite ROLE, role NAME ROLE or delete NAME, not {what}",
              file=sys.stderr)
        return 2
    if len(rest) != want[what]:
        print(f"skill-hall ui accounts {what}: needs {want[what]} more word(s)", file=sys.stderr)
        return 2
    by_name = {entry["name"]: entry["id"] for entry in accounts.list(OWNER)}
    try:
        if what == "list":
            return _ui_password(home, "status", config_file, [])
        if what == "invite":
            code = accounts.invite(OWNER, rest[0])
            print(f"skill-hall ui accounts: an invite for one {rest[0]}, good for 7 days and once. Open it on the "
                  f"page's address: <address>/#invite={code}")
            return 0
        if rest[0] not in by_name:
            print(f"skill-hall ui accounts: no account named {rest[0]}", file=sys.stderr)
            return 2
        if what == "role":
            accounts.set_role(OWNER, by_name[rest[0]], rest[1])
            print(f"skill-hall ui accounts: {rest[0]} is now {rest[1]}")
        else:
            accounts.delete(OWNER, by_name[rest[0]])
            print(f"skill-hall ui accounts: deleted {rest[0]}; its sessions and keys ended at once")
    except GateRefused as no:
        print(f"skill-hall ui accounts: {no.reason}", file=sys.stderr)
        return 2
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
    if server.network and not published:  # a hub: the skills its joined machines have, with or without a copy here
        with_machine_skills(catalog, read_inventories(state_dir(os.environ, home)))
    measures = None if published else ui_measures(catalog, state_dir(os.environ, home), days=cfg.usage_window)
    if measures is not None:  # Claude Code's listing against its budget, for Needs attention to show
        measures["listing"] = listing_summary(listing_from_state(catalog, home, os.environ, state_dir(os.environ, home),
                                                                 cfg.usage_window))
    settings = None if published else settings_view(
        cfg, home, served_host=host, served_port=server.port,
        password_set=server.accounts.has_accounts())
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


def _with_files(catalog: dict) -> set[str]:
    """The skills with a copy here, which an eval or a proposal can work on: not those only joined machines have."""
    return {s["name"] for s in catalog.get("skills", []) if isinstance(s.get("name"), str) and not s.get("machine_only")}


def _ui_jobs(cfg: Config, home: Path, run: Path, server: UiServer, host: str, catalog: dict) -> Jobs:
    """The rescan and eval jobs the page can start (the local view only: a published view starts nothing)."""
    lock = threading.Lock()
    library_lock = threading.Lock()
    acting = threading.Lock()
    state = {"n": 0, "skills": _with_files(catalog),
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
            state["skills"] = _with_files(fresh)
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

    def _shared():
        """The skills this hub shares with its machines, as `serve` would serve them: one snapshot per scan (every
        machine asks every few minutes). Call with library_lock held."""
        if state.get("library_of") is not state["catalog"]:
            current = load_config(cfg.path, home)
            for problem in sync.check_new(state["catalog"], home, state_dir(os.environ, home)):
                print(f"skill-hall ui: sharing skills with machines: {HomeScrubber(home).text(problem)}", file=sys.stderr,
                      flush=True)
            state["library"] = sync.library(state["catalog"], home, state_dir(os.environ, home),
                                            current.scan_min_severity)
            state["library_of"] = state["catalog"]
        return state["library"]

    def _adopt_act(path: str, given: dict) -> dict:
        """Ask a joined machine for skills this hub has no copy of (an admin, from the page), or take one a machine
        sent (its key, from server.py, which put the key's machine name in given): adopt.py."""
        if server.hub is None:
            raise JobRefused(404, "this skill-hall ui is not a hub")
        scrub = HomeScrubber(home)
        if path == "/api/machines/adopt":
            if set(given) - {"machine", "skills", "all"}:
                raise JobRefused(400, "send the machine's name and the skills (or all: true)")
            machine, skills = given.get("machine"), given.get("skills")
            if not isinstance(machine, str) or not MACHINE.match(machine):
                raise JobRefused(400, "machine: a machine name as Settings, Machines shows it")
            if given.get("all") is True:
                skills = None
            elif not isinstance(skills, list) or not skills or len(skills) > 2000:
                raise JobRefused(400, "skills: a list of the skills' names, or all: true")
            kept = server.hub.inventories().get(machine)
            if machine not in server.hub.keys.read() or kept is None:
                raise JobRefused(404, f"{machine} has not sent this hub a list of its skills")
            ask, skip = adopt.plan(machine, skills, kept, set(state["skills"]))
            asked = [server.hub.asks.ask(machine, a["skill"], a["variant"]) for a in ask]
            return {"machine": machine, "asked": [a["skill"] for a in asked], "skipped": skip}
        with acting:
            try:
                try:
                    validator = find_skills_ref(None)
                except LibraryError:
                    validator = None
                done = adopt.take_upload(server.hub.asks, given["machine"], given, load_config(cfg.path, home), home,
                                         state_dir(os.environ, home), catalogued=set(state["skills"]),
                                         validator=validator)
            except adopt.AdoptError as no:
                raise JobRefused(no.status, no.reason) from None
            except (OSError, ConfigError) as exc:
                raise JobRefused(409, "nothing was added: " + scrub.text(str(exc))) from None
        if done.get("reason"):
            done["reason"] = scrub.text(done["reason"])
        return {**done, "rescan": done["state"] == "copied"}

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
                server.hub.forget(name)
            return {"revoked": name, "rescan": True}
        if path == "/api/machines/rename":
            if set(given) - {"name", "to"}:
                raise JobRefused(400, "send the machine's name and its new name (to)")
            name, to = given.get("name"), given.get("to")
            if server.hub is None:
                raise JobRefused(404, "this skill-hall ui is not a hub")
            if not isinstance(name, str) or not MACHINE.match(name) or not isinstance(to, str):
                raise JobRefused(400, "name: a machine name as skill-hall hub keys list shows it; to: its new name")
            if any(w.get("name") == to for w in (server.pairings.waiting() if getattr(server, "pairings", None) else [])):
                raise JobRefused(409, f"a join line for {to} is waiting: let it run out (10 minutes) or use it, then rename")
            with acting:
                try:
                    renamed = server.hub.rename(name, to)
                except HubError as no:
                    raise JobRefused(409 if "has a key already" in str(no) else
                                     404 if "no machine named" in str(no) else 400, str(no)) from None
            return {"renamed": name, "to": to, "events": renamed, "rescan": True}
        if path == "/api/settings/mode":
            if set(given) - {"mode"} or given.get("mode") not in UI_MODES:
                raise JobRefused(400, "mode: hub or local")
            with acting:
                try:
                    _set_mode(cfg.path, given["mode"], home)
                except (OSError, ConfigError) as exc:
                    raise JobRefused(409, "the configuration is unchanged: " + HomeScrubber(home).text(str(exc))) from None
            return {"mode": given["mode"], "rescan": True}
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
        if path in ("/api/machines/adopt", adopt.UPLOAD_PATH):
            return _adopt_act(path, given)
        if path == sync.LIBRARY_PATH:  # from server.py, for a machine whose key may read skills
            with library_lock:  # one listing per scan: every machine asks every few minutes
                return {"skills": sync.listing(_shared())}
        if path == sync.LIBRARY_SKILL_PATH:
            try:
                with library_lock:
                    snap = _shared()
                return sync.one(snap, given.get("name"))
            except sync.SyncError as no:
                raise JobRefused(404, str(no)) from None
        if path == "/api/machines/scopes":
            if set(given) - {"name", "receive_skills"} or not isinstance(given.get("receive_skills"), bool):
                raise JobRefused(400, "send the machine's name and receive_skills: true or false")
            if server.hub is None:
                raise JobRefused(404, "this skill-hall ui is not a hub")
            name = given.get("name")
            if not isinstance(name, str) or not MACHINE.match(name):
                raise JobRefused(400, "name: a machine name as Settings, Machines shows it")
            with acting:
                try:
                    scopes = server.hub.keys.set_scopes(name, ["events", "skills"] if given["receive_skills"]
                                                        else ["events"])
                except HubError as no:
                    raise JobRefused(404, str(no)) from None
            return {"name": name, "scopes": scopes}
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


def _set_mode(config_file: Path, mode: str, home: Path) -> None:
    """Write `ui: mode:` into the configuration file, the rest kept line for line (settings._config_text), and check
    that the file still loads; on any problem the file is left as it was."""
    from .settings import _config_text
    try:
        text = config_file.read_text(encoding="utf-8")
    except FileNotFoundError:
        text = ""
    changed = _config_text(text, "mode", mode)
    if changed is None:
        raise ConfigError(f"its ui: block is not one the page can edit: add `mode: {mode}` under ui: by hand")
    config_file.parent.mkdir(parents=True, exist_ok=True)
    temp = config_file.with_name(f".{config_file.name}.mode")
    temp.write_text(changed, encoding="utf-8")
    try:
        load_config(temp, home)
    except ConfigError:
        temp.unlink(missing_ok=True)
        raise
    os.replace(temp, config_file)


def cmd_ui(args: argparse.Namespace) -> int:
    home = home_dir()
    if args.action == "password":
        if args.what not in (None, "set", "clear", "status"):
            print(f"skill-hall ui password: choose set, clear or status, not {args.what}", file=sys.stderr)
            return 2
        return _ui_password(home, args.what or "set", config_path(args, home), args.rest)
    if args.action == "accounts":
        return _ui_accounts(home, args.what or "list", config_path(args, home), args.rest)
    if args.rest:
        print(f"skill-hall ui: unexpected words: {' '.join(args.rest)}", file=sys.stderr)
        return 2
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
        server = UiServer(port=port, host=host, password_path=password_file(cfg.path), public_url=cfg.ui_public_url,
                          org_login=cfg.ui_org_login, first_account_minutes=cfg.ui_first_account_minutes)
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
        # lan_url is this machine's own network address: right on a flat network, wrong behind port forwarding (a VM or
        # container answers at its host's address). The page's join lines use the address the browser opened it at.
        print(f"Open {server.url}" + (f"  (from another machine: {cfg.ui_public_url or server.lan_url}, or the address "
                                      "that forwards to this machine)" if server.lan_url else ""))
        if server.network:
            own = (f"your own browser on this machine at http://{LOOPBACK}:{server.port}/ needs none"
                   if server.serves_loopback else
                   f"{LOOPBACK} is not served, so your own browser signs in too (--host 0.0.0.0 serves it as well)")
            print(f"Listening on {host}: a browser there signs in to its account; {own}. This is plain HTTP, "
                  "so the password and the page cross the network unencrypted; beyond a network you trust, reach it "
                  "through your own VPN or an HTTPS proxy.", file=sys.stderr)
            if server.retired_password:
                print("The page password is retired: skill-hall ui now has an account for each person. Make the first, "
                      "an admin, with the setup link below or `skill-hall ui password set`; it invites the others.",
                      file=sys.stderr)
            if server.setup_url:
                print("No account yet: open this link once, in the browser you will use, to make the first one, "
                      "an admin\n(it works for a day, until it is used or a new start prints another; only this "
                      f"terminal shows it):\n  {server.setup_url}")
                if server.lan_url and not cfg.ui_public_url:
                    print(f"  (from another machine: {server.lan_url}#setup={server.setup_code}; behind port "
                          f"forwarding, the forwarded address with #setup={server.setup_code})")
                if server.first_account_seconds and not (cfg.ui_public_url or "").startswith("https://"):
                    print(f"Or, for the next {server.first_account_seconds // 60} minutes, open this page from a "
                          "browser on your local network: it offers to make the first account itself "
                          "(ui.first_account_minutes, 0 turns that off).")
        elif not os.path.exists("/proc/net/tcp"):
            print("This system does not say which user owns a connection, so every browser signs in: make the "
                  "first account with `skill-hall ui password set`.", file=sys.stderr)
        if cfg.ui_public_url and server.passkeys is None:
            print(f"Passkeys are off: {server.passkeys_off}.", file=sys.stderr)
        if server.org_off:
            print(f"Sign-in through the organization's login server is off: {scrub.text(server.org_off)}.",
                  file=sys.stderr)
        print(f"{TRUST_LINE} Ctrl-C stops it.", flush=True)
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
        if run is not None:
            remove_marked_folder(run)
    return 0
