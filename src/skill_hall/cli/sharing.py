"""`serve` and `hub`: skills served to other machines, and usage sent from them."""

from __future__ import annotations

import argparse
import getpass
import os
import signal
import ssl
import subprocess
import sys
import time
from pathlib import Path

from .. import adopt, sync
from ..catalog import build_catalog
from ..config import ConfigError, load_config
from .. import sender as sender_job
from ..agent_hooks import HooksError, add_claude_code, claude_code_path
from ..hub import (HubError, Keys, claim, inventory, join, joined, joined_record, keys_file, last_push, leave,
                   note_machine, note_push, push, push_or_check)
from ..service import command_parts, lingering
from ..serve import ServeError, SkillServer, snapshot
from ..skillscan import DEFAULT_MIN_SEVERITY
from ..paths import HomeScrubber
from ..usage import TOOLS, hook_command, state_dir
from ._common import config_path, home_dir, load, raise_interrupt, user_path


def cmd_serve(args: argparse.Namespace) -> int:
    home, scrub, cfg = load(args)
    if cfg is None:
        return 2
    if bool(args.tls_cert) != bool(args.tls_key):
        print("skill-hall serve: give both --tls-cert and --tls-key", file=sys.stderr)
        return 2
    state = state_dir(os.environ, home)
    if args.from_hub:
        snap = _hub_snapshot(cfg, home, state, scrub)
        if snap is None:
            return 2
    elif not cfg.sources:
        print("skill-hall serve: no sources configured; add a skills folder with `skill-hall source add PATH`",
              file=sys.stderr)
        return 2
    else:
        snap = snapshot(build_catalog(cfg, home), home, None if args.unchecked else state,
                        cfg.scan_min_severity or DEFAULT_MIN_SEVERITY)
    tls = (user_path(args.tls_cert, home), user_path(args.tls_key, home)) if args.tls_cert else None
    if args.unchecked and not args.from_hub:
        print("skill-hall serve: --unchecked: serving skills whether or not lint and scan passed them", file=sys.stderr)
    for note in snap.notes:
        print(f"skill-hall serve: {scrub.text(note)}", file=sys.stderr)
    keys = Keys(keys_file(cfg.path))
    try:
        server = SkillServer(snap, keys, state, args.host, args.port, tls, own_loads=args.from_hub)
    except (ServeError, OSError, ssl.SSLError) as exc:
        print(f"skill-hall serve: {scrub.text(str(exc))}", file=sys.stderr)
        return 2
    readers = [m["name"] for m in keys.listing() if "skills" in m["scopes"]]
    print(f"skill-hall serve: {len(snap.skills)} skill{'' if len(snap.skills) == 1 else 's'} at {server.url()}; "
          + (f"keys that may read them: {', '.join(readers)}" if readers else
             "no key may read them yet: `skill-hall hub keys add NAME --scope skills`"), flush=True)
    signal.signal(signal.SIGTERM, raise_interrupt)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
    return 0


def _hub_snapshot(cfg, home: Path, state: Path, scrub: HomeScrubber):
    """The copy of the hub's skills this machine keeps, as `serve --from-hub` serves it: each skill exactly as the hub
    sent it (its content hash is the one hub-sync.json records), so one changed here since is left out; the hub
    checked it when it took it (adopt.py, Add a skill), and this machine checked the hash."""
    from dataclasses import replace
    from ..serve import skill_files
    folder = sync.hub_skills_dir(os.environ, home)
    record = sync.read_record(state)
    if not record.get("skills"):
        print("skill-hall serve --from-hub: this machine keeps no copy of a hub's skills yet: join a hub whose admin "
              "lets it read skills, and the background push brings them", file=sys.stderr)
        return None
    snap = snapshot(build_catalog(replace(cfg, sources=[sync.hub_source(cfg, folder).sources[-1]]), home), home, None)
    for name in list(snap.skills):
        want = (record["skills"].get(name) or {}).get("hash")
        if not want or sync.content_hash(skill_files(folder / name)[0]) != want:
            del snap.skills[name]
            snap.notes.append(f"{name}: left out; it is not as the hub sent it (changed here, or not from the hub)")
    print(f"skill-hall serve --from-hub: the hub's skills, from {record.get('hub') or 'the hub'}", file=sys.stderr)
    return snap


def cmd_hub(args: argparse.Namespace) -> int:
    home = home_dir()
    scrub = HomeScrubber(home)
    if args.hub_command is None:
        print("skill-hall hub: choose keys, join, push, status, use-hub-copy or leave (see skill-hall hub --help)",
              file=sys.stderr)
        return 2
    config_file = config_path(args, home)
    if args.hub_command == "use-hub-copy":
        return _use_hub_copy(config_file, home, scrub, args.name)
    if args.hub_command == "keys":
        keys = Keys(keys_file(config_file))
        if args.op == "list":
            listed = keys.listing()
            if not listed:
                print("skill-hall hub: no machine has a key yet; add one with `skill-hall hub keys add NAME`")
            for m in listed:
                print(f"{m['name']}  {'+'.join(m['scopes'])}  {m['events']} event{'' if m['events'] == 1 else 's'}  "
                      f"last sent {m['last_push'] or 'never'}  key made {m['created']}")
            return 0
        if not args.name:
            print(f"skill-hall hub keys {args.op}: name the machine", file=sys.stderr)
            return 2
        if args.op == "revoke":
            if not keys.revoke(args.name):
                print(f"skill-hall hub: no key for {args.name}", file=sys.stderr)
                return 2
            print(f"skill-hall hub: {args.name}'s key stops working now; what it sent stays")
            return 0
        try:
            key = keys.add(args.name, args.scope)
        except (HubError, OSError) as exc:
            print(f"skill-hall hub: {scrub.text(str(exc))}", file=sys.stderr)
            return 2
        if args.scope == "skills":
            print(f"Key for {args.name} to read skills (shown once; only its hash is kept in {scrub.path(keys.path)}):\n"
                  f"  {key}\nOn {args.name}, add `skill-hall serve`'s address as an MCP server with the header "
                  "`Authorization: Bearer <key>`, read from an environment variable rather than written in a file.")
            return 0
        print(f"Key for {args.name} (shown once; only its hash is kept in {scrub.path(keys.path)}):\n  {key}\n"
              f"On {args.name}, run `skill-hall hub join <this hub's address>` and paste it, then "
              "`skill-hall hub push`. The hub takes events at /api/events whenever `skill-hall ui --host` runs.")
        return 0
    if args.hub_command == "join":
        try:
            if args.pair:
                _, key = claim(args.url, args.pair)
            elif sys.stdin.isatty():
                key = getpass.getpass("This machine's hub key: ")
            else:
                key = sys.stdin.readline().strip()
            try:
                machine = join(config_file, args.url, key, verify=not args.no_check)
            except (HubError, OSError):
                if args.pair:  # the code is spent and any key the name had is replaced: keep this one visible
                    print("skill-hall hub join: the hub gave this machine a key, but joining did not finish. Its key "
                          f"(keep it private; pipe it to `skill-hall hub join {args.url}` to try again):\n  {key}",
                          file=sys.stderr)
                raise
        except (EOFError, KeyboardInterrupt):
            print("\nskill-hall hub: stopped; nothing was changed", file=sys.stderr)
            return 2
        except (HubError, OSError) as exc:
            print(f"skill-hall hub join: {scrub.text(str(exc))}", file=sys.stderr)
            return 2
        known = f" as {machine}" if machine else " without checking it"
        print(f"skill-hall hub: joined {args.url}{known}")
        ok = _turn_on_usage(home, scrub) if args.usage else True
        if machine:  # checked with the hub: send what is here now, so the hub shows this machine's skills at once
            _first_push(config_file, home, scrub)
        if args.no_service:
            print("Send this machine's usage with `skill-hall hub push` (or `skill-hall hub push --every 300` to keep "
                  "sending)")
        else:
            ok = _start_sender(config_file, home, scrub) and ok
        return 0 if ok else 1
    if args.hub_command == "status":
        return _hub_status(config_file, home, scrub)
    if args.hub_command == "leave":
        try:
            problems = sender_job.uninstall(home, os.environ, sender_job.installed(home, os.environ))
        except (OSError, subprocess.SubprocessError) as exc:
            problems = [str(exc)]
        if problems:  # keep the address and key while the job may still run, so a second leave can stop it
            print("skill-hall hub leave: could not stop sending, so the hub's address and key are kept; "
                  + scrub.text("; ".join(problems)), file=sys.stderr)
            return 2
        try:
            removed = leave(config_file)
        except OSError as exc:
            print(f"skill-hall hub leave: {scrub.text(str(exc))}", file=sys.stderr)
            return 2
        print("skill-hall hub: " + ("left the hub and stopped sending" if removed
                                    else "this machine had not joined a hub; nothing to stop"))
        print("What it sent stays on the hub until a person there revokes this machine (Settings, Machines). Usage "
              "is still recorded here: to stop that too, remove the skill-hall hooks from the agent tool's settings "
              "(`skill-hall usage install claude-code` shows the block).")
        return 0
    if args.every is not None and args.every < 60:
        print("skill-hall hub push: --every is 60 seconds or more", file=sys.stderr)
        return 2
    state = state_dir(os.environ, home)
    signal.signal(signal.SIGTERM, raise_interrupt)
    try:
        while True:
            try:
                url, key = joined(config_file, dict(os.environ))
                try:  # read each time, so `skill-hall config set hub.send_snags` counts from the next push
                    send_snags = load_config(config_file, home).hub_send_snags is True
                except ConfigError:
                    send_snags = False
                asked: list = []
                catalog = None
                if args.heartbeat:  # the background job: this machine's skills too, so the hub's list stays current
                    catalog, skills = _skills_here(config_file, home)
                    heard_as: dict = {}
                    taken, dropped = push_or_check(state, url, key, snags=send_snags, skills=skills, asked=asked,
                                                   heard_as=heard_as)
                    if heard_as.get("machine") and not os.environ.get("SKILL_HALL_HUB_URL"):
                        note_machine(config_file, heard_as["machine"])
                else:
                    taken, dropped = push(state, url, key, snags=send_snags)
                note_push(state, taken)
                print(f"skill-hall hub push: the hub took {taken} event{'' if taken == 1 else 's'}"
                      + (f" and dropped {dropped} it could not read" if dropped else ""), flush=True)
                if asked:
                    _answer_asks(config_file, home, scrub, catalog, asked, url, key)
                if args.heartbeat:
                    _receive(config_file, home, scrub, state, url, key)
            except (HubError, OSError, ValueError) as exc:
                print(f"skill-hall hub push: {scrub.text(str(exc))}", file=sys.stderr, flush=True)
                note_push(state, 0, scrub.text(str(exc)))
                if args.every is None:
                    return 1
            if args.every is None:
                return 0
            time.sleep(args.every)
    except KeyboardInterrupt:
        return 0


def _turn_on_usage(home: Path, scrub: HomeScrubber) -> bool:
    """--usage: write Claude Code's hooks when Claude Code is here; say how for the other tools."""
    path = claude_code_path(home, dict(os.environ))
    try:
        done, backup = add_claude_code(path, hook_command(home=home))
    except (HooksError, OSError) as exc:
        print(f"Usage recording: not turned on for Claude Code: {scrub.text(str(exc))}", file=sys.stderr)
        done, backup = "failed", None
    if done == "added":
        kept = f" (the file as it was is kept as {scrub.path(backup)})" if backup else ""
        print(f"Usage recording: on for Claude Code, in {scrub.path(path)}{kept}; it counts from new sessions")
    elif done == "present":
        print(f"Usage recording: already on for Claude Code ({scrub.path(path)})")
    elif done == "absent":
        print("Usage recording: Claude Code is not set up here, so nothing was written")
    others = ", ".join(t for t in TOOLS if t != "claude-code")
    print(f"For another agent tool ({others}): `skill-hall usage install TOOL` prints what to add")
    return done != "failed"


def _start_sender(config_file: Path, home: Path, scrub: HomeScrubber) -> bool:
    """Set up the job that sends every few minutes, or say what to run where there is no scheduler skill-hall knows."""
    how = sender_job.kind()
    command = command_parts(hook_command(home=None))
    every = sender_job.EVERY_SECONDS
    if how == "none":
        print(f"Keep this machine sending with `skill-hall hub push --every {every}` (no systemd or launchd here "
              "for skill-hall to set up)")
        return True
    env = {k: v for k, v in os.environ.items() if k == "XDG_STATE_HOME" and v.strip()}
    try:
        problems = sender_job.install(command, home, config_file.absolute(), os.environ, how, extra_env=env)
    except (OSError, subprocess.SubprocessError, ValueError) as exc:
        problems = [str(exc)]
    if problems:
        try:  # leave no half-set-up job behind
            sender_job.uninstall(home, os.environ, sender_job.installed(home, os.environ))
        except (OSError, subprocess.SubprocessError):
            pass
        print("Joined, but sending in the background did not start: " + scrub.text("; ".join(problems))
              + f". Run `skill-hall hub push --every {every}` instead", file=sys.stderr)
        return False
    print(f"Sending: this machine's usage goes to the hub every {every // 60} minutes from now on, and at each "
          "start-up (see `skill-hall hub status`; `skill-hall hub leave` stops it)")
    if how == "systemd":
        if lingering(getpass.getuser()) is False:
            print("It sends while you are signed in. To send from start-up without signing in, run once: "
                  "loginctl enable-linger")
    return True


def _hub_status(config_file: Path, home: Path, scrub: HomeScrubber) -> int:
    record = joined_record(config_file)
    url = os.environ.get("SKILL_HALL_HUB_URL", "").strip() or record.get("url")
    if not url:
        print("skill-hall hub: this machine has not joined a hub (`skill-hall hub join URL --pair CODE`)")
        return 1
    print(f"Hub: {url}")
    print(f"Machine: {record.get('machine') or 'not checked with the hub'}")
    try:
        how = sender_job.installed(home, os.environ)
        running = sender_job.status(home, os.environ, how) if how != "none" else (
            "not set up" if sender_job.kind() != "none" else "no scheduler here")
    except (OSError, subprocess.SubprocessError) as exc:
        running = f"could not ask ({scrub.text(str(exc))})"
    print(f"Sending in the background: {running}")
    last = last_push(state_dir(os.environ, home))
    if not last:
        print("Last push: none yet")
    elif last.get("ok"):
        print(f"Last push: {last.get('at')}, the hub took {last.get('taken', 0)}")
    else:
        print(f"Last push: {last.get('at')}, failed: {scrub.text(str(last.get('error', '')))}")
    return 0


def _skills_here(config_file: Path, home: Path) -> tuple[dict | None, list[dict] | None]:
    """A fresh scan of this machine, and its skills as the hub keeps them; (None, None) when the scan fails, and no
    list when the configuration says hub.send_skills: false (nothing is sent)."""
    try:
        cfg = load_config(config_file, home)
        if cfg.hub_send_skills is False:
            return None, None
        catalog = build_catalog(cfg, home)
        return catalog, inventory(catalog)
    except (ConfigError, OSError, ValueError):
        return None, None


def _use_hub_copy(config_file: Path, home: Path, scrub: HomeScrubber, name: str) -> int:
    try:
        cfg = load_config(config_file, home)
    except ConfigError as exc:
        print(f"skill-hall hub use-hub-copy: {scrub.text(str(exc))}", file=sys.stderr)
        return 2
    state = state_dir(os.environ, home)
    backup = state / "hub-swapped" / time.strftime("%Y%m%dT%H%M%S")
    try:
        done = sync.use_hub_copy(cfg, home, state, sync.hub_skills_dir(os.environ, home), name, backup)
    except (sync.SyncError, OSError) as exc:
        print(f"skill-hall hub use-hub-copy: {scrub.text(str(exc))}", file=sys.stderr)
        return 2
    if not done:
        print(f"skill-hall hub use-hub-copy: no agent tool's folder here holds {name}; the push links the hub's copy "
              "into them")
    for path, what in done:
        print(f"{scrub.path(Path(path))}: {scrub.text(what)}")
    return 0


def _library_post(url: str, path: str, key: str, body: bytes) -> tuple[int, object]:
    import json
    import urllib.error
    import urllib.request
    from ..hub import _OPENER
    request = urllib.request.Request(url + path.lstrip("/"), data=body, method="POST", headers={
        "Content-Type": "application/json", "Authorization": f"Bearer {key}", "User-Agent": "skill-hall"})
    try:
        with _OPENER.open(request, timeout=120) as reply:
            data = reply.read(sync.REPLY_MAX + 1)
            if len(data) > sync.REPLY_MAX:
                raise ValueError(f"the hub's answer is over {sync.REPLY_MAX // 1_000_000} MB")
            return reply.status, json.loads(data or b"{}")
    except urllib.error.HTTPError as exc:
        try:
            return exc.code, json.loads(exc.read(64 * 1024) or b"{}")
        except ValueError:
            return exc.code, {}


def _receive(config_file: Path, home: Path, scrub: HomeScrubber, state: Path, url: str, key: str) -> None:
    """Keep a copy of the hub's skills and link them into the agent tools (sync.py), unless hub.receive_skills is
    false. One line of what changed; a failure is said and tried again next push."""
    try:
        cfg = load_config(config_file, home)
    except ConfigError:
        return
    if cfg.hub_receive_skills is False:
        return
    folder = sync.hub_skills_dir(os.environ, home)
    try:
        got = sync.pull(state, folder, url, key, _library_post)
        if got.off:
            if not (state / "hub-sync-off").exists():  # said once, not every five minutes
                print(f"skill-hall hub push: not keeping the hub's skills: {scrub.text(got.off)}", flush=True)
                (state / "hub-sync-off").write_text(got.off[:300] + "\n", encoding="utf-8")
            return
        (state / "hub-sync-off").unlink(missing_ok=True)
        linked = sync.reach(cfg, home, state, folder)
    except (sync.SyncError, OSError, ValueError) as exc:
        print(f"skill-hall hub push: keeping the hub's skills stopped: {scrub.text(str(exc))}; the next push tries "
              "again", file=sys.stderr, flush=True)
        return
    total = got.kept + len(got.fetched)
    parts = [f"{total} of the hub's skills kept here" + (f", {len(got.fetched)} new or changed" if got.fetched else "")]
    if got.removed:
        parts.append(f"{len(got.removed)} gone from the hub removed")
    if linked.made:
        parts.append(f"{len(linked.made)} link{'' if len(linked.made) == 1 else 's'} made")
    if linked.same:
        parts.append(f"{len(linked.same)} same as hub here")
    if linked.differs:
        parts.append(f"{len(linked.differs)} differ from the hub here ({', '.join(linked.differs[:5])}"
                     + (" and more" if len(linked.differs) > 5 else "") + ")")
    print("skill-hall hub push: " + "; ".join(parts), flush=True)
    for name, why in got.refused:
        print(f"skill-hall hub push: {name}: not kept ({scrub.text(why)})", file=sys.stderr, flush=True)


def _answer_asks(config_file: Path, home: Path, scrub: HomeScrubber, catalog, asked: list, url: str, key: str) -> None:
    """Send the hub the skills it asked for (adopt.py), or say why not; one line each in the push's output."""
    try:
        cfg = load_config(config_file, home)
    except ConfigError as exc:
        print(f"skill-hall hub push: the hub asked for skills, but the configuration does not load: "
              f"{scrub.text(str(exc))}", file=sys.stderr, flush=True)
        return
    send_files = cfg.hub_send_skill_files is not False
    if catalog is None and send_files:
        try:
            catalog = build_catalog(cfg, home)
        except (OSError, ValueError) as exc:
            print(f"skill-hall hub push: the hub asked for skills, but the scan failed: {scrub.text(str(exc))}",
                  file=sys.stderr, flush=True)
            return
    try:
        done = adopt.answer(catalog or {}, asked, send_files, cfg.scan_min_severity, url, key)
    except (OSError, ValueError) as exc:
        print(f"skill-hall hub push: sending the asked-for skills stopped: {scrub.text(str(exc))}; the next push "
              "tries again", file=sys.stderr, flush=True)
        return
    for row in done:
        said = f"skill-hall hub push: {row['skill']}: {row['state']}"
        if row.get("reason"):
            said += f" ({scrub.text(str(row['reason']))})"
        print(said, file=sys.stderr if row["state"] in ("refused", "failed") else sys.stdout, flush=True)


def _first_push(config_file: Path, home: Path, scrub: HomeScrubber) -> None:
    """Right after joining: this machine's skills and the usage it recorded before, in one go."""
    state = state_dir(os.environ, home)
    _, skills = _skills_here(config_file, home)
    try:
        url, key = joined(config_file, dict(os.environ))
        try:
            send_snags = load_config(config_file, home).hub_send_snags is True
        except ConfigError:
            send_snags = False
        taken, _ = push_or_check(state, url, key, snags=send_snags, skills=skills)
        note_push(state, taken)
    except (HubError, OSError, ValueError) as exc:
        print(f"First send: did not go ({scrub.text(str(exc))}); the background job sends it", file=sys.stderr)
        return
    listed = "no list of skills (the scan failed, or hub.send_skills is false)" if skills is None else (
        f"its list of {len(skills)} skill{'' if len(skills) == 1 else 's'}")
    print(f"First send: {taken} usage event{'' if taken == 1 else 's'} recorded here before, and {listed}")
