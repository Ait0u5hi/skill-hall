"""`serve` and `hub`: skills served to other machines, and usage sent from them."""

from __future__ import annotations

import argparse
import getpass
import os
import signal
import ssl
import sys
import time

from ..catalog import build_catalog
from ..config import ConfigError, load_config
from ..hub import HubError, Keys, claim, join, joined, keys_file, push
from ..serve import ServeError, SkillServer, snapshot
from ..skillscan import DEFAULT_MIN_SEVERITY
from ..paths import HomeScrubber
from ..usage import state_dir
from ._common import config_path, home_dir, load, raise_interrupt, user_path


def cmd_serve(args: argparse.Namespace) -> int:
    home, scrub, cfg = load(args)
    if cfg is None:
        return 2
    if bool(args.tls_cert) != bool(args.tls_key):
        print("skill-hall serve: give both --tls-cert and --tls-key", file=sys.stderr)
        return 2
    if not cfg.sources:
        print("skill-hall serve: no sources configured; add a skills folder with `skill-hall source add PATH`",
              file=sys.stderr)
        return 2
    tls = (user_path(args.tls_cert, home), user_path(args.tls_key, home)) if args.tls_cert else None
    state = state_dir(os.environ, home)
    snap = snapshot(build_catalog(cfg, home), home, None if args.unchecked else state,
                    cfg.scan_min_severity or DEFAULT_MIN_SEVERITY)
    if args.unchecked:
        print("skill-hall serve: --unchecked: serving skills whether or not lint and scan passed them", file=sys.stderr)
    for note in snap.notes:
        print(f"skill-hall serve: {scrub.text(note)}", file=sys.stderr)
    keys = Keys(keys_file(cfg.path))
    try:
        server = SkillServer(snap, keys, state, args.host, args.port, tls)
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


def cmd_hub(args: argparse.Namespace) -> int:
    home = home_dir()
    scrub = HomeScrubber(home)
    if args.hub_command is None:
        print("skill-hall hub: choose keys, join or push (see skill-hall hub --help)", file=sys.stderr)
        return 2
    config_file = config_path(args, home)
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
        print(f"skill-hall hub: joined {args.url}{known}; send this machine's usage with `skill-hall hub push`")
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
                taken, dropped = push(state, url, key, snags=send_snags)
                print(f"skill-hall hub push: the hub took {taken} event{'' if taken == 1 else 's'}"
                      + (f" and dropped {dropped} it could not read" if dropped else ""), flush=True)
            except (HubError, OSError, ValueError) as exc:
                print(f"skill-hall hub push: {scrub.text(str(exc))}", file=sys.stderr, flush=True)
                if args.every is None:
                    return 1
            if args.every is None:
                return 0
            time.sleep(args.every)
    except KeyboardInterrupt:
        return 0
