"""The skill-hall command line. Exit codes: 0 done, 1 `catalog --check` found a problem, 2 a usage error."""

from __future__ import annotations

import argparse
import os
import signal
import sys
from pathlib import Path

from . import __version__
from .bundle import BundleError, build_bundle, remove_marked_folder, write_bundle
from .catalog import build_catalog
from .config import Config, ConfigError, load_config
from .output import summary_lines, write_outputs
from .paths import HomeScrubber, default_cache_dir, default_config_path, default_state_dir, expand_user_path
from .server import LOOPBACK, UiServer, start_run_folder

TRUST_LINE = "Runs on this machine; nothing is uploaded."


def _parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="skill-hall",
        description="The measurement layer for a team's agent skills.",
    )
    parser.add_argument("--version", action="version", version=f"skill-hall {__version__}")
    sub = parser.add_subparsers(dest="command", metavar="COMMAND")
    config_help = "configuration file (default: $XDG_CONFIG_HOME/skill-hall/config.yaml)"

    cat = sub.add_parser(
        "catalog",
        help="list every skill across the configured sources and the agent tools' folders",
        description="Read the sources in the configuration and the folders each agent tool loads skills from; write "
                    "catalog.json and CATALOG.md. Reads only: nothing is installed, changed or sent anywhere.",
    )
    cat.add_argument("--config", metavar="PATH", help=config_help)
    cat.add_argument("--out", metavar="DIR", help="output folder (default: $XDG_STATE_HOME/skill-hall/)")
    cat.add_argument("--check", action="store_true",
                     help="exit 1 when there is an unregistered FORK or any DUPLICATE")

    ui = sub.add_parser(
        "ui",
        help="serve a web view of the catalog on 127.0.0.1",
        description="Build the catalog and serve a read-only web view of it on 127.0.0.1 only, under an address "
                    "with a fresh random token. To see it from another computer, forward the port over SSH. "
                    + TRUST_LINE,
    )
    ui.add_argument("--config", metavar="PATH", help=config_help)
    ui.add_argument("--bind", default=LOOPBACK, help="the address to listen on; only 127.0.0.1 is accepted")
    ui.add_argument("--port", type=int, default=8765, help="the port (default 8765; 0 picks a free one)")
    ui.add_argument("--cache", metavar="DIR", help="a folder for the page's files: each run writes its own folder "
                                                   "there, readable by this user only, and removes it when it stops "
                                                   "(default: $XDG_CACHE_HOME/skill-hall/ui/)")
    ui.add_argument("--as-published", action="store_true",
                    help="show exactly what `site` would publish: folders outside the home folder as <external-N> "
                         "labels (use it before taking screenshots to share)")

    site = sub.add_parser(
        "site",
        help="write the web view as static files any web host can serve",
        description="Build the catalog and write the web view's files to DIR: an index.html with its own content "
                    "policy, the page's modules and the data. Pages use hash addresses, so any static host serves "
                    "them. The folder must be empty or hold an earlier export.",
    )
    site.add_argument("--config", metavar="PATH", help=config_help)
    site.add_argument("--out", metavar="DIR", required=True, help="the folder to write")
    return parser


def main(argv: list[str] | None = None) -> int:
    parser = _parser()
    args = parser.parse_args(argv)
    if args.command is None:
        parser.print_help(sys.stderr)
        return 2
    return {"catalog": _catalog, "ui": _ui, "site": _site}[args.command](args)


def _home() -> Path:
    return Path(os.environ.get("HOME") or os.path.expanduser("~"))


def _user_path(raw: str, home: Path) -> Path:
    path = expand_user_path(raw, home)
    return path if path is not None else Path(raw).resolve()


def _load(args: argparse.Namespace) -> tuple[Path, HomeScrubber, Config | None]:
    home = _home()
    scrub = HomeScrubber(home)
    cfg_path = _user_path(args.config, home) if args.config else default_config_path(os.environ, home)
    try:
        return home, scrub, load_config(cfg_path, home, explicit=bool(args.config))
    except ConfigError as exc:
        print(f"skill-hall: {scrub.text(str(exc))}", file=sys.stderr)
        return home, scrub, None


def _catalog(args: argparse.Namespace) -> int:
    home, scrub, cfg = _load(args)
    if cfg is None:
        return 2
    catalog = build_catalog(cfg, home)
    out_dir = _user_path(args.out, home) if args.out else default_state_dir(os.environ, home)
    try:
        written = write_outputs(catalog, out_dir)
    except OSError as exc:
        print(f"skill-hall: cannot write to {scrub.path(out_dir)}: {exc.strerror or exc}", file=sys.stderr)
        return 2
    for line in summary_lines(catalog, written, scrub):
        print(line)
    if args.check and catalog["summary"]["check"] == "fail":
        return 1
    return 0


def _stop(signum, frame) -> None:  # noqa: ARG001 - the signal module's signature
    raise KeyboardInterrupt


def _ui(args: argparse.Namespace) -> int:
    if args.bind != LOOPBACK:
        port = args.port or 8765
        print(f"skill-hall ui: listens on {LOOPBACK} only, never on {args.bind}. To see the page from another computer, "
              f"forward the port over SSH from that computer:\n  ssh -L {port}:{LOOPBACK}:{port} <this machine>\n"
              f"then open there the address this command prints.", file=sys.stderr)
        return 2
    if not 0 <= args.port <= 65535:
        print(f"skill-hall ui: --port {args.port} is not a port number", file=sys.stderr)
        return 2
    try:
        server = UiServer(port=args.port)  # listen first: a busy port stops the run before anything is written
    except OSError as exc:
        print(f"skill-hall ui: cannot listen on {LOOPBACK}:{args.port} ({exc.strerror or exc}); try --port 0",
              file=sys.stderr)
        return 2
    signal.signal(signal.SIGTERM, _stop)
    run = None
    try:
        home, scrub, cfg = _load(args)
        if cfg is None:
            return 2
        catalog = build_catalog(cfg, home)
        root = _user_path(args.cache, home) if args.cache else default_cache_dir(os.environ, home)
        umask = os.umask(0o077)  # the run's files hold the skills' text: readable by this user only
        try:
            run = start_run_folder(root)
            manifest = write_bundle(catalog, cfg, home, run / "export", publish=args.as_published)
        except (BundleError, OSError) as exc:
            reason = exc.strerror if isinstance(exc, OSError) and exc.strerror else str(exc)
            print(f"skill-hall: cannot write to {scrub.path(root)}: {scrub.text(reason)}", file=sys.stderr)
            return 2
        finally:
            os.umask(umask)
        server.load(run / "export", manifest)
        s = catalog["summary"]
        print(f"skill-hall ui: {s['skills']} skills, check {s['check']}")
        print(f"Open {server.url}")
        print(f"{TRUST_LINE} Ctrl-C stops it.", flush=True)
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
        if run is not None:
            remove_marked_folder(run)
    return 0


def _site(args: argparse.Namespace) -> int:
    signal.signal(signal.SIGTERM, _stop)
    home, scrub, cfg = _load(args)
    if cfg is None:
        return 2
    target = _user_path(args.out, home)
    try:
        catalog = build_catalog(cfg, home)
        notes: list[str] = []
        manifest = build_bundle(catalog, cfg, home, target, notes=notes)
    except KeyboardInterrupt:  # only before the files move: once they have, the run is done (build_bundle)
        print(f"skill-hall site: stopped; {scrub.path(target)} is as it was", file=sys.stderr)
        return 130
    except BundleError as exc:
        print(f"skill-hall: {scrub.text(str(exc))}", file=sys.stderr)
        return 2
    except OSError as exc:
        print(f"skill-hall: cannot write to {scrub.path(target)}: {exc.strerror or exc}", file=sys.stderr)
        return 2
    for note in notes:
        print(f"skill-hall site: {note}", file=sys.stderr)
    print(f"skill-hall site: wrote {len(manifest)} files to {scrub.path(target)}. Serve the folder with any web "
          f"server and open index.html; the page uses hash addresses (#/skill/<name>).")
    return 0
