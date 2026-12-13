"""`skill-hall ui`: serve the bundle read-only, with a strict policy on every answer.

Two modes. On 127.0.0.1 (the default) the page sits under a per-run token: /s/<token>/. On any other address (--host)
the page sits at / behind a page password, kept only as a scrypt hash (ADR 0008, amended 2026-12-13). With none set
yet, the start prints a one-time setup link (/#setup=<code>, the code never in a request line) and the browser that
opens it chooses the password. A browser that is not this user's own on this machine gets a sign-in page, and a session
cookie once it signs in. HTTPS and single sign-on are left to whatever the user puts in front (a VPN or a proxy).

Standard library only. Every request is checked in this order: the Host header names the address and port the server
listens on, or a name given with --allow-host (anything else, such as a DNS-rebinding name, gets 400; on another
address with no --allow-host any name passes, since the password guards it); the method is GET or HEAD, or POST to
one of the three sign-in endpoints on another address (else 405); then, on another address, the sign-in (below); the
path starts with /s/<token>/ on 127.0.0.1 (else 401); the rest of the path names a file in the bundle's manifest,
compared as a whole string after percent-decoding (else 404, so /../, %2e%2e and absolute paths never reach the disk).
A listed file that cannot be read gets 404 too, with the same headers.

The sign-in on another address. A request is this user's own when it comes over loopback from a socket the kernel says
this user owns (/proc/net/tcp; on a system without it, no request is), is addressed to 127.0.0.1:<port> or
localhost:<port>, and carries no forwarding header: it needs no sign-in. Any other needs a session cookie made under
the password set now (read from its file at each request, so `skill-hall ui password set` or `clear` ends every
session at once). Wrong passwords and setup codes: 5 a minute or 30 an hour, then nothing is checked for a while (429).
POST bodies are JSON, at most BODY_LIMIT bytes, from the page's own origin.

Each run serves from a folder of its own under the cache folder (`run-<process id>-<random>`), made readable by this
user only, and removes it when it stops; a run folder whose process has ended is removed by the next run.
"""

from __future__ import annotations

import base64
import binascii
import hashlib
import hmac
import ipaddress
import json
import os
import re
import secrets
import socket
import threading
import time
from collections import deque
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote

from .bundle import header_policy, is_marked_folder, marked_folder, remove_marked_folder

LOOPBACK = "127.0.0.1"
PASSWORD_MIN = 12
SCRYPT_N, SCRYPT_R, SCRYPT_P = 2 ** 14, 8, 1
STORED = re.compile(r"^scrypt\$(\d+)\$(\d+)\$(\d+)\$([A-Za-z0-9+/=]+)\$([A-Za-z0-9+/=]+)$")
TRIES_PER_MINUTE, TRIES_PER_HOUR = 5, 30  # wrong passwords or setup codes before nothing is checked for a while
COOKIE = "skill_hall_session"
SESSION_SECONDS = 7 * 24 * 3600  # how long a sign-in lasts; every session also ends at the stop or a new password
BODY_LIMIT = 4096  # bytes in a POST body
FORWARDING_HEADERS = ("forwarded", "x-forwarded-for", "x-forwarded-host", "x-real-ip")
POST_PATHS = ("/api/signin", "/api/signout", "/api/setup")
WEB = Path(__file__).parent / "web"
SIGNIN_FILES = {"/signin.js": ("signin.js", "text/javascript; charset=utf-8"),
                "/signin.css": ("signin.css", "text/css; charset=utf-8")}
NO_PASSWORD_YET = "no page password yet: open the one-time setup link printed where skill-hall ui was started"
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


class Refused(Exception):
    """A request the gate turns down: an HTTP status and the reason shown to the browser."""

    def __init__(self, status: int, reason: str) -> None:
        super().__init__(reason)
        self.status = status
        self.reason = reason


def _digest(text: str) -> bytes:
    return hashlib.sha256(text.encode("utf-8", "replace")).digest()


def cookie_of(header: str | None) -> str | None:
    """The session cookie's value in a Cookie header, if there is one."""
    for pair in (header or "").split(";"):
        name, sep, value = pair.strip().partition("=")
        if sep and name == COOKIE:
            return value
    return None


class Gate:
    """The page password's side of the server, as in agent-workroom (decisions.md, entry 12): who has signed in, the
    recent wrong guesses, and the one-time setup code. Sessions are random tokens kept in memory only, each made under
    the hash that was set then; the password file is read at each check, so a new password or none ends them all."""

    def __init__(self, password_path: Path, clock=time.time) -> None:
        self.path = password_path
        self.clock = clock
        self.sessions: dict[bytes, tuple[float, bytes]] = {}  # digest of the token -> (expires, digest of the hash)
        self.wrong: deque[float] = deque()
        self.setup: bytes | None = None  # digest of the setup code while one waits to be used
        self.lock = threading.Lock()
        self.setup_lock = threading.Lock()  # held through a whole setup, so two browsers cannot both choose

    def stored(self) -> str | None:
        return read_password(self.path)

    def open_setup(self) -> str:
        """Make the one-time setup code, in place of any earlier one; it is shown in the terminal alone."""
        code = secrets.token_hex(16)
        with self.lock:
            self.setup = _digest(code)
        return code

    def in_setup(self) -> bool:
        with self.lock:
            return self.setup is not None

    def too_many(self, at: float) -> bool:
        with self.lock:
            while self.wrong and self.wrong[0] <= at - 3600:
                self.wrong.popleft()
            last_minute = sum(1 for t in self.wrong if t > at - 60)
            return last_minute >= TRIES_PER_MINUTE or len(self.wrong) >= TRIES_PER_HOUR

    def guessed_wrong(self, at: float) -> None:
        with self.lock:
            self.wrong.append(at)

    def new_session(self, stored: str, at: float) -> str:
        session = secrets.token_hex(32)
        with self.lock:
            self.sessions = {k: v for k, v in self.sessions.items() if v[0] > at}
            self.sessions[_digest(session)] = (at + SESSION_SECONDS, _digest(stored))
        return session

    def signed_in(self, cookie_header: str | None, stored: str) -> bool:
        session = cookie_of(cookie_header)
        if not session:
            return False
        with self.lock:
            found = self.sessions.get(_digest(session))
        return found is not None and found[0] > self.clock() and hmac.compare_digest(found[1], _digest(stored))

    def sign_in(self, given: str, stored: str) -> str:
        at = self.clock()
        if self.too_many(at):
            raise Refused(429, "too many wrong passwords: wait a minute and try again")
        if not check_password(stored, given):
            self.guessed_wrong(at)
            raise Refused(401, "that is not the page password")
        return self.new_session(stored, at)

    def set_up(self, code: str, chosen: str) -> str:
        """Choose the first password with the setup code: the right code, unused, and an acceptable password keep a
        hash of it, use the code up and sign this browser in. Returns the session for the cookie."""
        with self.setup_lock:
            at = self.clock()
            if self.stored() is not None:
                raise Refused(409, "a page password is already set: sign in with it")
            with self.lock:
                expected = self.setup
            if expected is None:
                raise Refused(403, "the setup link was used already, or there is none: start skill-hall ui again "
                                   "for a new one")
            if self.too_many(at):
                raise Refused(429, "too many wrong tries: wait a minute and try again")
            if not hmac.compare_digest(_digest(code), expected):
                self.guessed_wrong(at)
                raise Refused(403, "that is not this start's setup link: use the one printed in the terminal")
            problem = password_problem(chosen)
            if problem:
                raise Refused(400, problem)
            try:
                write_password(self.path, chosen)
            except OSError as exc:
                raise Refused(500, f"the new page password could not be kept: {exc.strerror or exc}") from None
            stored = self.stored()
            if stored is None:
                raise Refused(500, "the new page password could not be read back")
            with self.lock:
                self.setup = None
            return self.new_session(stored, at)

    def sign_out(self, cookie_header: str | None) -> None:
        session = cookie_of(cookie_header)
        if session:
            with self.lock:
                self.sessions.pop(_digest(session), None)


def session_cookie(session: str, secure: bool) -> str:
    """The Set-Cookie value for a new session, or for ending one (session empty). Secure when a proxy in front says the
    browser reached it over HTTPS (X-Forwarded-Proto), as agent-workroom does."""
    age = SESSION_SECONDS if session else 0
    return f"{COOKIE}={session}; Path=/; HttpOnly; SameSite=Strict; Max-Age={age}" + ("; Secure" if secure else "")


def socket_owner(table: str, local: tuple[str, int], remote: tuple[str, int]) -> int | None:
    """The user id that owns the IPv4 socket with this local and remote address in a /proc/net/tcp table."""
    def place(address: tuple[str, int]) -> str:
        packed = ipaddress.IPv4Address(address[0]).packed
        return f"{int.from_bytes(packed, 'little'):08X}:{address[1]:04X}"

    want = (place(local), place(remote))
    for line in table.splitlines()[1:]:
        fields = line.split()
        if len(fields) > 7 and (fields[1].upper(), fields[2].upper()) == want:
            try:
                return int(fields[7])
            except ValueError:
                return None
    return None


def same_user_peer(peer: tuple, here: tuple, table_path: str = "/proc/net/tcp") -> bool:
    """Is the other end of this connection a socket of this user's on this machine? Only for IPv4 loopback, and only
    where the kernel's table of sockets can be read: 127.0.0.1 is reachable by every account here, so the address
    alone does not say whose browser asks."""
    try:
        ip, port = ipaddress.ip_address(peer[0]), int(peer[1])
        mine = ipaddress.ip_address(here[0])
    except (ValueError, IndexError, TypeError):
        return False
    ip = getattr(ip, "ipv4_mapped", None) or ip
    mine = getattr(mine, "ipv4_mapped", None) or mine
    if not (isinstance(ip, ipaddress.IPv4Address) and ip.is_loopback and isinstance(mine, ipaddress.IPv4Address)):
        return False
    try:
        with open(table_path, encoding="ascii") as f:
            table = f.read()
    except (OSError, UnicodeDecodeError):
        return False
    return socket_owner(table, (str(ip), port), (str(mine), int(here[1]))) == os.getuid()


class UiServer(ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = True

    def __init__(self, bundle_dir: Path | None = None, manifest: dict[str, dict] | None = None, port: int = 0,
                 token: str | None = None, host: str = LOOPBACK, password_path: Path | None = None,
                 allow_hosts: tuple[str, ...] = (), clock=time.time) -> None:
        """Listens at once (so a busy port fails before any work); serves the files given here or to load().

        Any host but 127.0.0.1 needs password_path, the file that holds (or will hold) the page password's hash;
        without one this raises ValueError. With no password in it yet, setup_code is the one-time code to print."""
        self.bundle_dir = bundle_dir
        self.manifest = manifest or {}
        self.host = host
        self.network = host != LOOPBACK
        if self.network and password_path is None:
            raise ValueError("a page password file is needed to listen on any address but 127.0.0.1")
        self.gate = Gate(password_path, clock) if password_path is not None and self.network else None
        self.setup_code = self.gate.open_setup() if self.gate and self.gate.stored() is None else None
        self.token = None if self.network else (token or secrets.token_urlsafe(32))
        self.own_check = same_user_peer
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

    @property
    def setup_url(self) -> str | None:
        """The one-time setup link, while no page password is set. The code rides in the fragment, which a browser
        never sends: it stays out of request lines and proxy logs."""
        return f"{self.url}#setup={self.setup_code}" if self.setup_code else None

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
        self._handle(body=True)

    def do_HEAD(self) -> None:
        self._handle(body=False)

    def do_POST(self) -> None:
        self._handle(body=True)

    def _refuse_method(self) -> None:
        allow = "GET, HEAD, POST" if self.server.network and self._path() in POST_PATHS else "GET, HEAD"
        self._reply(405, f"Only {allow} are answered here.\n", extra=(("Allow", allow),), close=True)

    do_PUT = do_DELETE = do_PATCH = do_OPTIONS = do_TRACE = do_CONNECT = _refuse_method

    def send_error(self, code: int, message: str | None = None, explain: str | None = None) -> None:
        """Errors the base class raises itself (a malformed request line, an unknown method) get our headers too."""
        self._reply(code, f"{message or 'Error'}\n", close=True)

    def _path(self) -> str:
        return self.path.split("?", 1)[0].split("#", 1)[0]

    def _handle(self, body: bool) -> None:
        hosts = self.server.hosts
        if hosts is not None and self.headers.get("Host", "").lower() not in hosts:
            self._reply(400, "This address is not the one the server listens on.\n", body=body,
                        close=self.command == "POST")
            return
        if self.command == "POST" and not (self.server.network and self._path() in POST_PATHS):
            self._refuse_method()
            return
        if not self.server.network:
            self._serve(body)
            return
        try:
            self._network(body)
        except Refused as no:
            self._json(no.status, {"error": no.reason}, close=self.command == "POST")

    # ---------- Another address: the sign-in ----------

    def _own(self) -> bool:
        """This user's own browser on this machine, asking 127.0.0.1 or localhost directly (agent-workroom's rule)."""
        if any(h in self.headers for h in FORWARDING_HEADERS):
            return False
        if self.headers.get("Host", "").lower() not in (f"{LOOPBACK}:{self.server.port}",
                                                        f"localhost:{self.server.port}"):
            return False
        return self.server.own_check(self.client_address, self.connection.getsockname())

    def _network(self, body: bool) -> None:
        gate = self.server.gate
        assert gate is not None
        path = self._path()
        stored = gate.stored()
        signed = stored is not None and gate.signed_in(self.headers.get("Cookie"), stored)
        if not (signed or self._own()):
            if stored is None:
                if not gate.in_setup():
                    raise Refused(403, "this page has no page password, so it answers only its own user on this "
                                       "machine: run `skill-hall ui password set` there, or start skill-hall ui "
                                       "again for a new setup link")
                self._outside(path, body, stored=None)
            else:
                self._outside(path, body, stored=stored)
            return
        if self.command == "POST":
            self._post(path, stored)
            return
        if path == "/api/signin":
            self._json(200, {"password_set": stored is not None, "signed_in": signed}, body=body)
        elif path in SIGNIN_FILES:
            self._signin_file(path, body)
        else:
            self._serve(body)

    def _outside(self, path: str, body: bool, stored: str | None) -> None:
        """A request that needs the password and has not signed in: the sign-in (or setup) page and what it needs,
        the sign-in or setup itself, and nothing else."""
        if self.command == "POST":
            self._post(path, stored)
        elif path in ("/", "/index.html"):
            self._reply(200, (WEB / "signin.html").read_bytes(), content_type="text/html; charset=utf-8", body=body)
        elif path in SIGNIN_FILES:
            self._signin_file(path, body)
        elif path == "/api/signin":
            self._json(200, {"password_set": stored is not None, "signed_in": False}, body=body)
        elif path.startswith("/api/"):
            self._json(401, {"error": "sign in first" if stored else NO_PASSWORD_YET}, body=body)
        else:
            self._reply(401, f"{'sign in first' if stored else NO_PASSWORD_YET}\n", body=body)

    def _post(self, path: str, stored: str | None) -> None:
        given = self._admit()
        gate = self.server.gate
        assert gate is not None
        secure = self.headers.get("X-Forwarded-Proto", "").strip().lower() == "https"
        if path == "/api/signout":
            gate.sign_out(self.headers.get("Cookie"))
            self._json(200, {"signed_in": False}, cookie=session_cookie("", secure))
            return
        typed = given.get("password")
        if not isinstance(typed, str):
            raise Refused(400, "send the page password as a string")
        if path == "/api/signin":
            if stored is None:
                raise Refused(409, NO_PASSWORD_YET)
            session = gate.sign_in(typed, stored)
        else:
            code = given.get("code")
            session = gate.set_up(code if isinstance(code, str) else "", typed)
        self._json(200, {"signed_in": True}, cookie=session_cookie(session, secure))

    def _admit(self) -> dict:
        """A POST is taken only as a small JSON object from the page's own origin (a page on another site cannot post
        here); its body is read whole, so the connection stays in step."""
        if self.headers.get("Transfer-Encoding"):
            raise Refused(411, "send the body with a Content-Length")
        try:
            length = int(self.headers.get("Content-Length", ""))
        except ValueError:
            raise Refused(411, "send the body with a Content-Length") from None
        if not 0 <= length <= BODY_LIMIT:
            raise Refused(413, f"a body here is at most {BODY_LIMIT} bytes")
        data = self.rfile.read(length)
        if not self.headers.get("Content-Type", "").lower().startswith("application/json"):
            raise Refused(415, "send JSON (content-type: application/json)")
        origin = self.headers.get("Origin")
        host = self.headers.get("Host", "")
        if origin is not None and (not host or origin not in (f"http://{host}", f"https://{host}")):
            raise Refused(403, "sign-in is taken only from this page's own origin")
        if self.headers.get("Sec-Fetch-Site", "same-origin") not in ("same-origin", "none"):
            raise Refused(403, "sign-in is taken only from this page's own origin")
        try:
            given = json.loads(data.decode("utf-8")) if data else {}
        except (UnicodeDecodeError, ValueError):
            raise Refused(400, "the body is not JSON") from None
        if not isinstance(given, dict):
            raise Refused(400, "the body is not a JSON object")
        return given

    def _signin_file(self, path: str, body: bool) -> None:
        name, content_type = SIGNIN_FILES[path]
        self._reply(200, (WEB / name).read_bytes(), content_type=content_type, body=body)

    def _json(self, code: int, value: dict, body: bool = True, cookie: str | None = None, close: bool = False) -> None:
        extra = (("Set-Cookie", cookie),) if cookie else ()
        self._reply(code, json.dumps(value) + "\n", content_type="application/json; charset=utf-8", body=body,
                    extra=extra, close=close)

    # ---------- The bundle ----------

    def _serve(self, body: bool) -> None:
        path = self._path()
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


def password_problem(chosen: str) -> str | None:
    """Why a new page password cannot be used, or None: at least PASSWORD_MIN characters, on one line."""
    if len(chosen) < PASSWORD_MIN:
        return f"a page password needs at least {PASSWORD_MIN} characters"
    if any(ord(c) < 32 or ord(c) == 127 for c in chosen):
        return "a page password is one line of printable characters"
    return None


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
