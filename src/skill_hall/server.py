"""`skill-hall ui`: serve the bundle read-only, with a strict policy on every answer.

Two modes. On 127.0.0.1 (the default) the page sits under a per-run token: /s/<token>/. On any other address (--host)
the server will not start without a password, set beforehand with `skill-hall ui password` and stored only as a scrypt
hash; every request then needs it (HTTP Basic, any user name) and the page sits at /. HTTPS and single sign-on are left
to whatever the user puts in front (a VPN or a proxy), as most self-hosted tools do.

Standard library only. Every request is checked in this order: the Host header names the address and port the server
listens on, or a name given with --allow-host (anything else, such as a DNS-rebinding name, gets 400; on another
address with no --allow-host any name passes, since the password guards it); the method is GET or HEAD (else 405); the
password, on another address (else 401, and 429 for a while after 10 wrong ones from one client); the path starts with
/s/<token>/ on 127.0.0.1 (else 401); the rest of the path names a file in the bundle's manifest, compared as a whole
string after percent-decoding (else 404, so /../, %2e%2e and absolute paths never reach the disk). A listed file that
cannot be read gets 404 too, with the same headers.

Each run serves from a folder of its own under the cache folder (`run-<process id>-<random>`), made readable by this
user only, and removes it when it stops; a run folder whose process has ended is removed by the next run.
"""

from __future__ import annotations

import base64
import binascii
import hashlib
import hmac
import os
import re
import secrets
import socket
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote

from .bundle import header_policy, is_marked_folder, marked_folder, remove_marked_folder

LOOPBACK = "127.0.0.1"
PASSWORD_MIN = 12
SCRYPT_N, SCRYPT_R, SCRYPT_P = 2 ** 14, 8, 1
STORED = re.compile(r"^scrypt\$(\d+)\$(\d+)\$(\d+)\$([A-Za-z0-9+/=]+)\$([A-Za-z0-9+/=]+)$")
FAILURES_ALLOWED, FAILURE_WINDOW = 10, 300.0  # wrong passwords from one client, and the seconds they count for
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
                 token: str | None = None, host: str = LOOPBACK, password_hash: str | None = None,
                 allow_hosts: tuple[str, ...] = ()) -> None:
        """Listens at once (so a busy port fails before any work); serves the files given here or to load().

        Any host but 127.0.0.1 needs password_hash (from hash_password); without one this raises ValueError."""
        self.bundle_dir = bundle_dir
        self.manifest = manifest or {}
        self.host = host
        self.network = host != LOOPBACK
        if self.network and not (password_hash and STORED.match(password_hash)):
            raise ValueError("a password is needed to listen on any address but 127.0.0.1")
        self.password_hash = password_hash
        self.token = None if self.network else (token or secrets.token_urlsafe(32))
        self.accepted: set[bytes] = set()  # digests of Authorization headers already checked, to skip scrypt
        self.failures: dict[str, list[float]] = {}
        self.lock = threading.Lock()
        if ":" in host:
            self.address_family = socket.AF_INET6
        super().__init__((host, port), Handler)
        self.port = self.server_address[1]
        names = {n.lower() for n in allow_hosts}
        if self.network and not names:
            self.hosts = None  # any name: the password guards it
        else:
            self.hosts = {f"{LOOPBACK}:{self.port}", f"localhost:{self.port}"} | names \
                | {f"{n}:{self.port}" for n in names}

    def load(self, bundle_dir: Path, manifest: dict[str, dict]) -> None:
        self.bundle_dir = bundle_dir
        self.manifest = manifest

    @property
    def url(self) -> str:
        if not self.network:
            return f"http://{LOOPBACK}:{self.port}/s/{self.token}/"
        name = socket.gethostname() if self.host in ("0.0.0.0", "::") else self.host
        return f"http://{f'[{name}]' if ':' in name else name}:{self.port}/"

    def password_ok(self, header: str) -> bool:
        key = hashlib.sha256(header.encode("latin-1", "replace")).digest()
        with self.lock:
            if key in self.accepted:
                return True
        scheme, _, encoded = header.partition(" ")
        if scheme.lower() != "basic":
            return False
        try:
            _, _, password = base64.b64decode(encoded.strip(), validate=True).decode("utf-8").partition(":")
        except (binascii.Error, UnicodeDecodeError):
            return False
        if not check_password(self.password_hash or "", password):
            return False
        with self.lock:
            self.accepted.add(key)
        return True

    def blocked(self, client: str, failed: bool = False) -> bool:
        """True while client has had FAILURES_ALLOWED wrong passwords in the last FAILURE_WINDOW seconds."""
        now = time.monotonic()
        with self.lock:
            recent = [t for t in self.failures.get(client, ()) if now - t < FAILURE_WINDOW]
            if failed:
                recent.append(now)
            if recent:
                self.failures[client] = recent
            else:
                self.failures.pop(client, None)
            return len(recent) >= FAILURES_ALLOWED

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
        hosts = self.server.hosts
        if hosts is not None and self.headers.get("Host", "").lower() not in hosts:
            self._reply(400, "This address is not the one the server listens on.\n", body=body)
            return
        if self.server.network and not self._signed_in(body):
            return
        path = self.path.split("?", 1)[0].split("#", 1)[0]
        prefix = f"/s/{self.server.token}/" if self.server.token else "/"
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

    def _signed_in(self, body: bool) -> bool:
        client = self.client_address[0]
        if self.server.blocked(client):
            self._reply(429, "Too many wrong passwords; try again in a few minutes.\n", body=body,
                        extra=(("Retry-After", str(int(FAILURE_WINDOW))),))
            return False
        header = self.headers.get("Authorization")
        if header and self.server.password_ok(header):
            return True
        if header:
            self.server.blocked(client, failed=True)
        self._reply(401, "Sign in with the password set by `skill-hall ui password` (any user name).\n", body=body,
                    extra=(("WWW-Authenticate", 'Basic realm="skill-hall", charset="UTF-8"'),))
        return False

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


def hash_password(password: str) -> str:
    """A scrypt hash of password with a fresh salt, as one line: scrypt$N$r$p$salt$key (base64)."""
    salt = secrets.token_bytes(16)
    key = hashlib.scrypt(password.encode("utf-8"), salt=salt, n=SCRYPT_N, r=SCRYPT_R, p=SCRYPT_P, dklen=32)
    return f"scrypt${SCRYPT_N}${SCRYPT_R}${SCRYPT_P}${base64.b64encode(salt).decode()}${base64.b64encode(key).decode()}"


def check_password(stored: str, password: str) -> bool:
    m = STORED.match(stored.strip())
    if not m:
        return False
    n, r, p = (int(m.group(i)) for i in (1, 2, 3))
    if not (2 <= n <= 2 ** 20 and n & (n - 1) == 0 and 1 <= r <= 32 and 1 <= p <= 16):
        return False
    try:
        salt, key = base64.b64decode(m.group(4), validate=True), base64.b64decode(m.group(5), validate=True)
        got = hashlib.scrypt(password.encode("utf-8"), salt=salt, n=n, r=r, p=p, dklen=len(key),
                             maxmem=256 * 1024 * 1024)
    except (binascii.Error, ValueError):
        return False
    return hmac.compare_digest(got, key)


def password_file(config_dir: Path) -> Path:
    return config_dir / "ui-password"


def read_password(path: Path) -> str | None:
    """The stored hash, or None when there is no password file or it does not hold one hash."""
    try:
        text = path.read_text(encoding="ascii").strip()
    except (OSError, UnicodeDecodeError):
        return None
    return text if STORED.match(text) else None


def write_password(path: Path, password: str) -> None:
    """Store a hash of password at path, readable by this user only; the folder is made 0700 if missing."""
    private_folder(path.parent)
    temp = path.with_name(f".{path.name}-{secrets.token_hex(4)}")
    fd = os.open(temp, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
    try:
        with os.fdopen(fd, "w", encoding="ascii") as f:
            f.write(hash_password(password) + "\n")
        os.replace(temp, path)
    except BaseException:
        temp.unlink(missing_ok=True)
        raise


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
