"""`skill-hall ui`: serve the bundle on 127.0.0.1 only, under a per-run token, with a strict policy on every answer.

Standard library only. Every request is checked in this order: the Host header names the address and port the server
listens on (anything else, such as a DNS-rebinding name, gets 400); the method is GET or HEAD (else 405); the path
starts with /s/<token>/ (else 401); the rest of the path names a file in the bundle's manifest, compared as a whole
string after percent-decoding (else 404, so /../, %2e%2e and absolute paths never reach the disk). A listed file that
cannot be read gets 404 too, with the same headers.

Each run serves from a folder of its own under the cache folder (`run-<process id>-<random>`), made readable by this
user only, and removes it when it stops; a run folder whose process has ended is removed by the next run.
"""

from __future__ import annotations

import hmac
import os
import re
import secrets
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote

from .bundle import header_policy, is_marked_folder, marked_folder, remove_marked_folder

LOOPBACK = "127.0.0.1"
RUN_FOLDER = re.compile(r"^run-([1-9][0-9]*)-[a-z0-9_]{8}$")  # run-<process id>-<mkdtemp's 8 characters>
CONTENT_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json",
    ".txt": "text/plain; charset=utf-8",
    ".svg": "image/svg+xml",
}
SECURITY_HEADERS = (
    ("Content-Security-Policy", header_policy()),
    ("X-Content-Type-Options", "nosniff"),
    ("Referrer-Policy", "no-referrer"),
    ("Cross-Origin-Resource-Policy", "same-origin"),
    ("Cache-Control", "no-store"),
)


class UiServer(ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = True

    def __init__(self, bundle_dir: Path | None = None, manifest: dict[str, dict] | None = None, port: int = 0,
                 token: str | None = None) -> None:
        """Listens at once (so a busy port fails before any work); serves the files given here or to load()."""
        self.bundle_dir = bundle_dir
        self.manifest = manifest or {}
        self.token = token or secrets.token_urlsafe(32)
        super().__init__((LOOPBACK, port), Handler)
        self.port = self.server_address[1]
        self.hosts = {f"{LOOPBACK}:{self.port}", f"localhost:{self.port}"}

    def load(self, bundle_dir: Path, manifest: dict[str, dict]) -> None:
        self.bundle_dir = bundle_dir
        self.manifest = manifest

    @property
    def url(self) -> str:
        return f"http://{LOOPBACK}:{self.port}/s/{self.token}/"

    def start(self) -> threading.Thread:
        """Serve on a background thread (for tests); the command itself calls serve_forever."""
        thread = threading.Thread(target=self.serve_forever, daemon=True)
        thread.start()
        return thread


class Handler(BaseHTTPRequestHandler):
    server: UiServer
    server_version = "skill-hall"
    sys_version = ""
    protocol_version = "HTTP/1.1"

    def log_message(self, format: str, *args) -> None:  # noqa: A002 - the base class's name
        return  # request lines carry the token; print nothing

    def do_GET(self) -> None:
        self._serve(body=True)

    def do_HEAD(self) -> None:
        self._serve(body=False)

    def _refuse_method(self) -> None:
        self._reply(405, "Only GET and HEAD are answered.\n", extra=(("Allow", "GET, HEAD"),))

    do_POST = do_PUT = do_DELETE = do_PATCH = do_OPTIONS = do_TRACE = do_CONNECT = _refuse_method

    def send_error(self, code: int, message: str | None = None, explain: str | None = None) -> None:
        """Errors the base class raises itself (a malformed request line, an unknown method) get our headers too."""
        self._reply(code, f"{message or 'Error'}\n", close=True)

    def _serve(self, body: bool) -> None:
        if self.headers.get("Host", "") not in self.server.hosts:
            self._reply(400, "This address is not the one the server listens on.\n", body=body)
            return
        path = self.path.split("?", 1)[0].split("#", 1)[0]
        prefix = f"/s/{self.server.token}/"
        # Compared as bytes: the request line is read as Latin-1, and compare_digest refuses non-ASCII text.
        given = path.encode("latin-1", "replace")[:len(prefix)]
        if not hmac.compare_digest(given, prefix.encode("ascii")):
            self._reply(401, "Open the address skill-hall ui printed; it carries this run's token.\n", body=body)
            return
        name = unquote(path[len(prefix):]) or "index.html"
        if name not in self.server.manifest or self.server.bundle_dir is None:
            self._reply(404, "Not found.\n", body=body)
            return
        try:
            data = (self.server.bundle_dir / name).read_bytes()
        except OSError:
            self._reply(404, "Not found.\n", body=body)
            return
        content_type = CONTENT_TYPES.get(Path(name).suffix, "application/octet-stream")
        self._reply(200, data, content_type=content_type, body=body)

    def _reply(self, code: int, payload, content_type: str = "text/plain; charset=utf-8", body: bool = True,
               extra: tuple = (), close: bool = False) -> None:
        if self.request_version == "HTTP/0.9":
            # A malformed or HTTP/0.9 request would get a bare body with no status line and no headers.
            self.request_version = "HTTP/1.0"
            close = True
        data = payload.encode("utf-8") if isinstance(payload, str) else payload
        self.send_response(code)
        for key, value in SECURITY_HEADERS + tuple(extra):
            self.send_header(key, value)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(data)))
        if close:
            self.send_header("Connection", "close")
            self.close_connection = True
        self.end_headers()
        if body and self.command != "HEAD":
            self.wfile.write(data)


def private_folder(path: Path) -> None:
    """Make path and each missing folder above it with mode 0700, as the XDG Base Directory specification asks of a
    folder it must create; a folder that already exists keeps its mode."""
    missing = []
    while not os.path.lexists(path):
        missing.append(path)
        path = path.parent
    for folder in reversed(missing):
        try:
            folder.mkdir(mode=0o700)
        except FileExistsError:
            continue
        os.chmod(folder, 0o700)  # mkdir's mode passes through the umask


def start_run_folder(root: Path) -> Path:
    """This run's own folder under root, mode 0700 and marked as this tool's, after removing the folders of runs whose
    process has ended. Only a folder with the run form of name that holds the mark file (or nothing) is removed: a
    folder of the user's named like a run folder is left alone."""
    private_folder(root)
    for entry in root.iterdir():
        m = RUN_FOLDER.match(entry.name)
        if not m or not is_marked_folder(entry, RUN_FOLDER):
            continue
        pid = int(m.group(1))
        try:
            os.kill(pid, 0)  # signal 0 checks that the process exists and sends nothing
            if pid != os.getpid():
                continue
        except (ProcessLookupError, OverflowError):
            pass
        except OSError:  # it exists but is another user's: not ours to judge
            continue
        remove_marked_folder(entry)
    return marked_folder(root, f"run-{os.getpid()}-")
