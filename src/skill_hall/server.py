"""`skill-hall ui`: serve the bundle read-only, with a strict policy on every answer.

The page sits at / and is reached as agent-workroom's page is (its decisions.md, entry 12; ADR 0008, amended
2026-12-13). A request is this user's own when it comes over loopback from a socket the kernel says this user owns
(/proc/net/tcp; where that table cannot be read, no request is), is addressed to 127.0.0.1:<port> or localhost:<port>,
and carries no forwarding header: it needs no sign-in. Any other needs a session cookie made under the page password
set now, kept only as an Argon2id hash and read from its file at each request, so `skill-hall ui password set` or
`clear` ends every session at once. With no password set, any other request is refused (403), except that on an
address other than 127.0.0.1 the start prints a one-time setup link (/#setup=<code>, the code never in a request line),
and the browser that opens it chooses the password. Wrong passwords and setup codes: 5 a minute or 30 an hour, then
nothing is checked for a while (429). HTTPS and single sign-on are left to whatever the user puts in front.

Every request is checked in this order: the method is GET or HEAD, or POST to one of the three sign-in endpoints or
the write actions, /api/rescan, /api/evals, /api/machines/revoke, /api/improve/apply,
/api/sources/check, /api/sources/add, /api/skills/check and /api/skills/add (else 405); the sign-in above; the path names a file in the bundle's manifest, compared as a whole string after
percent-decoding (else 404, so /../, %2e%2e and absolute paths never reach the disk). A listed file that cannot be read
gets 404 too, with the same headers. POST bodies are JSON, at most BODY_LIMIT bytes (UPLOAD_LIMIT for /api/skills/check, which takes a file), from the page's own origin (agent-workroom's check: the JSON content
type, which a form on another site cannot send without asking first, an Origin of this address and a Sec-Fetch-Site of
same-origin when the browser sends them, and the SameSite=Strict cookie). The write actions are taken only from a
request that may read the page: this user's own, or signed in; GET /api/jobs and /api/jobs/<id> follow them.

Each run serves from a folder of its own under the cache folder (`run-<process id>-<random>`), made readable by this
user only, and removes it when it stops; a run folder whose process has ended is removed by the next run.
"""

from __future__ import annotations

import hashlib
import hmac
import ipaddress
import json
import os
import re
import secrets
import socket
import sys
import threading
import time
from collections import deque
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote

from argon2 import PasswordHasher, Type
from argon2.exceptions import Argon2Error, InvalidHashError

from .bundle import header_policy, is_marked_folder, marked_folder, remove_marked_folder
from .hub import EVENTS_BODY_LIMIT, EVENTS_PER_POST
from .jobs import JobRefused

LOOPBACK = "127.0.0.1"
PASSWORD_MIN = 12
# Argon2id with the defaults of the Rust argon2 crate 0.6.0, as agent-workroom hashes its page password: 19 MiB, two
# passes, one lane, a 32-byte hash and a 16-byte salt, kept as a PHC string ($argon2id$v=19$m=19456,t=2,p=1$...).
HASHER = PasswordHasher(time_cost=2, memory_cost=19456, parallelism=1, hash_len=32, salt_len=16, type=Type.ID)
STORED = re.compile(r"^\$argon2id\$v=19\$m=(\d+),t=(\d+),p=(\d+)\$[A-Za-z0-9+/]+\$[A-Za-z0-9+/]+$")
HASH_FILE = "page-password"
TRIES_PER_MINUTE, TRIES_PER_HOUR = 5, 30  # wrong passwords or setup codes before nothing is checked for a while
COOKIE = "skill_hall_session"
SESSION_SECONDS = 7 * 24 * 3600  # how long a sign-in lasts; every session also ends at the stop or a new password
BODY_LIMIT = 4096  # bytes in a POST body
FORWARDING_HEADERS = ("forwarded", "x-forwarded-for", "x-forwarded-host", "x-real-ip")
SIGNIN_POSTS = ("/api/signin", "/api/signout", "/api/setup")
JOB_PATHS = ("/api/rescan", "/api/evals")  # the jobs the page can start: jobs.py
ACT_PATHS = ("/api/machines/revoke", "/api/improve/apply",  # the quick changes it can ask for, done at once
             "/api/sources/check", "/api/sources/add", "/api/skills/check", "/api/skills/add")
UPLOAD_PATHS = ("/api/skills/check",)  # takes an uploaded file, so a larger body
UPLOAD_LIMIT = 11_000_000  # bytes: an 8 MB file as base64, and its name
WRITE_PATHS = JOB_PATHS + ACT_PATHS
EVENTS_PATH = "/api/events"  # other machines send usage events here with their key: hub.py
POST_PATHS = SIGNIN_POSTS + WRITE_PATHS + (EVENTS_PATH,)
JOB_PATH = re.compile(r"^/api/jobs/([1-9][0-9]{0,8})$")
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

    def __init__(self, status: int, reason: str, extra: dict | None = None) -> None:
        super().__init__(reason)
        self.status = status
        self.reason = reason
        self.extra = extra or {}  # more fields for the JSON answer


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
        # Held through each password check, so guesses sent at once are counted one after another (each sees the
        # wrong ones before it) and only one Argon2 hash, with its 19 MiB, is worked out at a time.
        self.check_lock = threading.Lock()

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
        with self.check_lock:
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


def peer_kind(peer: tuple, here: tuple, table_path: str = "/proc/net/tcp") -> str:
    """Who is at the other end, as agent-workroom sorts it: "away" (another machine), "me" (a socket of this user's
    on this machine) or "here" (something on this machine not shown to be this user: another account, or a system
    whose table of sockets cannot be read)."""
    try:
        ip = ipaddress.ip_address(peer[0])
    except (ValueError, IndexError, TypeError):
        return "here"
    ip = getattr(ip, "ipv4_mapped", None) or ip
    if not ip.is_loopback:
        return "away"
    return "me" if same_user_peer(peer, here, table_path) else "here"


class UiServer(ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = True

    def __init__(self, bundle_dir: Path | None = None, manifest: dict[str, dict] | None = None, port: int = 0,
                 host: str = LOOPBACK, password_path: Path | None = None, clock=time.time) -> None:
        """Listens at once (so a busy port fails before any work); serves the files given here or to load().

        password_path is the file that holds (or will hold) the page password's hash. On any host but 127.0.0.1 with
        no password in it yet, setup_code is the one-time code to print."""
        self.bundle_dir = bundle_dir
        self.manifest = manifest or {}
        self.host = host
        self.network = host != LOOPBACK
        if password_path is None:
            raise ValueError("the page password's file is needed, even when it holds no password")
        self.gate = Gate(password_path, clock)
        self.setup_code = self.gate.open_setup() if self.network and self.gate.stored() is None else None
        self.peer_kind = peer_kind
        self.jobs = None  # a jobs.Jobs once the command sets one up; without it the write actions answer 503
        self.hub = None  # a hub.Hub when other machines may send events here (any address but 127.0.0.1)
        if ":" in host:
            self.address_family = socket.AF_INET6
        super().__init__((host, port), Handler)
        self.port = self.server_address[1]

    def load(self, bundle_dir: Path, manifest: dict[str, dict]) -> None:
        self.bundle_dir = bundle_dir
        self.manifest = manifest

    @property
    def url(self) -> str:
        if not self.network:
            return f"http://{LOOPBACK}:{self.port}/"
        name = socket.gethostname() if self.host in ("0.0.0.0", "::") else self.host
        return f"http://{f'[{name}]' if ':' in name else name}:{self.port}/"

    @property
    def serves_loopback(self) -> bool:
        """Does this server also answer at 127.0.0.1, where this user's own browser needs no sign-in? Only when it
        listens there or on every address; --host with one network address leaves 127.0.0.1 unserved."""
        bound = ipaddress.ip_address(self.server_address[0])
        return bound.is_unspecified or (getattr(bound, "ipv4_mapped", None) or bound) == ipaddress.ip_address(LOOPBACK)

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
    timeout = 60  # seconds a connection may sit idle or half-sent before it is closed, so idle ones do not pile up
    sys_version = ""
    protocol_version = "HTTP/1.1"
    replied = False  # whether this request has its answer already (_reply)

    def log_message(self, format: str, *args) -> None:  # noqa: A002 - the base class's name
        return  # print nothing per request

    def do_GET(self) -> None:
        self._handle(body=True)

    def do_HEAD(self) -> None:
        self._handle(body=False)

    def do_POST(self) -> None:
        self._handle(body=True)

    def _refuse_method(self) -> None:
        allow = "GET, HEAD, POST" if self._path() in POST_PATHS else "GET, HEAD"
        self._reply(405, f"Only {allow} are answered here.\n", extra=(("Allow", allow),), close=True)

    do_PUT = do_DELETE = do_PATCH = do_OPTIONS = do_TRACE = do_CONNECT = _refuse_method

    def send_error(self, code: int, message: str | None = None, explain: str | None = None) -> None:
        """Errors the base class raises itself (a malformed request line, an unknown method) get our headers too."""
        self._reply(code, f"{message or 'Error'}\n", close=True)

    def _path(self) -> str:
        return self.path.split("?", 1)[0].split("#", 1)[0]

    def _handle(self, body: bool) -> None:
        if self.command == "POST" and self._path() not in POST_PATHS:
            self._refuse_method()
            return
        self.replied = False
        try:
            self._gated(body)
        except Refused as no:
            self._json(no.status, {"error": no.reason, **no.extra}, close=self.command == "POST")
        except Exception as exc:  # noqa: BLE001 - a failure of this server's own still gets an answer
            # Without this the connection closed with no answer at all, which a browser shows as a network failure.
            # Only the kind is printed: a message can hold a path, and nothing of a request is kept.
            print(f"skill-hall ui: a request failed ({type(exc).__name__})", file=sys.stderr, flush=True)
            if not self.replied:
                self._json(500, {"error": "skill-hall ui failed on this request; try again, and see its output if it "
                                          "fails again"}, close=True)
            else:
                self.close_connection = True

    # ---------- The sign-in ----------

    def _addressed_here(self) -> bool:
        return self.headers.get("Host", "").lower() in (f"{LOOPBACK}:{self.server.port}",
                                                        f"localhost:{self.server.port}")

    def _forwarded(self) -> bool:
        return any(h in self.headers for h in FORWARDING_HEADERS)

    def _without_password(self, peer: str) -> str:
        """Why a request that is not this user's own is refused when there is no page password (agent-workroom's
        reasons)."""
        if peer == "me" and not self._addressed_here():
            return "skill-hall ui answers only requests addressed to 127.0.0.1"
        if peer == "me":
            return ("a request passed on by a proxy needs a page password: run `skill-hall ui password set` on the "
                    "machine")
        if peer == "here":
            return ("this skill-hall ui belongs to another user of this machine, or this system cannot say whose "
                    "browser asks: run `skill-hall ui password set` and sign in")
        return ("this skill-hall ui has no page password, so it answers only its own user on its own machine: run "
                "`skill-hall ui password set` there, or start it again with --host for a new setup link")

    def _gated(self, body: bool) -> None:
        gate = self.server.gate
        path = self._path()
        if path == EVENTS_PATH:
            self._events(body)  # a machine's key, never a browser's cookie
            return
        peer = self.server.peer_kind(self.client_address, self.connection.getsockname())
        own = peer == "me" and self._addressed_here() and not self._forwarded()
        stored = gate.stored()
        signed = stored is not None and gate.signed_in(self.headers.get("Cookie"), stored)
        if not (own or signed):
            if stored is None:
                if not gate.in_setup():
                    raise Refused(403, self._without_password(peer))
                self._outside(path, body, stored=None)
            else:
                self._outside(path, body, stored=stored)
            return
        if self.command == "POST":
            if path in WRITE_PATHS:
                self._write(path)
            else:
                self._post(path, stored)
            return
        if path == "/api/machines":
            self._json(200, {"machines": self.server.hub.keys.listing() if self.server.hub else []}, body=body)
        elif path == "/api/jobs" or JOB_PATH.match(path):
            self._job_view(path, body)
        elif path == "/api/signin":
            self._json(200, {"password_set": stored is not None, "signed_in": signed}, body=body)
        elif path in SIGNIN_FILES:
            self._signin_file(path, body)
        else:
            self._serve(body)

    def _outside(self, path: str, body: bool, stored: str | None) -> None:
        """A request that needs the password and has not signed in: the sign-in (or setup) page and what it needs,
        the sign-in or setup itself, and nothing else."""
        if self.command == "POST" and path in WRITE_PATHS:
            self._admit()  # read the body whole, so the connection stays in step
            raise Refused(401, "sign in first" if stored else NO_PASSWORD_YET)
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

    def _admit(self, limit: int = BODY_LIMIT) -> dict:
        """A POST is taken only as a small JSON object from the page's own origin (a page on another site cannot post
        here); its body is read whole, so the connection stays in step."""
        if self.headers.get("Transfer-Encoding"):
            raise Refused(411, "send the body with a Content-Length")
        try:
            length = int(self.headers.get("Content-Length", ""))
        except ValueError:
            raise Refused(411, "send the body with a Content-Length") from None
        if not 0 <= length <= limit:
            raise Refused(413, f"a body here is at most {limit} bytes")
        data = self.rfile.read(length)
        if not self.headers.get("Content-Type", "").lower().startswith("application/json"):
            raise Refused(415, "send JSON (content-type: application/json)")
        origin = self.headers.get("Origin")
        host = self.headers.get("Host", "")
        if origin is not None and (not host or origin not in (f"http://{host}", f"https://{host}")):
            raise Refused(403, "changes are taken only from this page's own origin")
        if self.headers.get("Sec-Fetch-Site", "same-origin") not in ("same-origin", "none"):
            raise Refused(403, "changes are taken only from this page's own origin")
        try:
            given = json.loads(data.decode("utf-8")) if data else {}
        except (UnicodeDecodeError, ValueError):
            raise Refused(400, "the body is not JSON") from None
        if not isinstance(given, dict):
            raise Refused(400, "the body is not a JSON object")
        return given

    # ---------- The write actions (jobs.py) ----------

    def _write(self, path: str) -> None:
        """Start a rescan or an eval, or make one of the quick changes (revoke a hub machine, apply an accepted
        proposal), for a request that is this user's own or signed in. A published view (--as-published) has no
        jobs, so it changes nothing (503)."""
        given = self._admit(UPLOAD_LIMIT if path in UPLOAD_PATHS else BODY_LIMIT)
        jobs = self.server.jobs
        if jobs is None:
            raise Refused(503, "this server runs no jobs")
        try:
            if path in ACT_PATHS:
                self._json(200, jobs.act(path, given))
                return
            job = jobs.start_rescan() if path == "/api/rescan" else jobs.start_eval(given)
        except JobRefused as no:
            raise Refused(no.status, no.reason, {"job": no.job} if no.job is not None else None) from None
        self._json(202, {"job": jobs.get(job.id)})

    def _events(self, body: bool) -> None:
        """Usage events from another machine (hub.py): POST, no browser Origin, the machine's key, JSON."""
        hub = self.server.hub
        if hub is None:
            self._json(404, {"error": "this skill-hall ui is not a hub: start it with --host and add a key with "
                                      "`skill-hall hub keys add NAME`"}, body=body, close=self.command == "POST")
            return
        if self.command != "POST":
            self._reply(405, "Only POST is answered here.\n", extra=(("Allow", "POST"),), body=body, close=True)
            return
        if self.headers.get("Origin") is not None or self.headers.get("Cookie") is not None:
            self._admit(EVENTS_BODY_LIMIT)  # read the body whole first
            raise Refused(403, "events come from skill-hall on another machine, not from a browser")
        given = self._admit(EVENTS_BODY_LIMIT)
        machine = hub.keys.machine_of(self.headers.get("Authorization"))
        if machine is None:
            raise Refused(401, "send this machine's hub key as Authorization: Bearer <key>")
        events = given.get("events")
        if not isinstance(events, list) or len(events) > EVENTS_PER_POST:
            raise Refused(400, f"send {{\"events\": [...]}} with at most {EVENTS_PER_POST} events")
        taken, dropped = hub.take(machine, events)
        self._json(200, {"machine": machine, "taken": taken, "dropped": dropped})

    def _job_view(self, path: str, body: bool) -> None:
        jobs = self.server.jobs
        if path == "/api/jobs":
            self._json(200, {"jobs": jobs.list() if jobs else []}, body=body)
            return
        found = jobs.get(int(JOB_PATH.match(path).group(1))) if jobs else None
        if found is None:
            self._json(404, {"error": "no such job"}, body=body)
        else:
            self._json(200, found, body=body)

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
        name = unquote(path[1:]) or "index.html"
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
        self.replied = True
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


def hash_password(typed: str) -> str:
    """An Argon2id hash of typed with a fresh salt, as one PHC string (agent-workroom's format and settings)."""
    return HASHER.hash(typed)


def password_problem(chosen: str) -> str | None:
    """Why a new page password cannot be used, or None: at least PASSWORD_MIN characters, on one line."""
    if len(chosen) < PASSWORD_MIN:
        return f"a page password needs at least {PASSWORD_MIN} characters"
    if any(ord(c) < 32 or ord(c) == 127 for c in chosen):
        return "a page password is one line of printable characters"
    return None


def check_password(stored: str, typed: str) -> bool:
    """Does typed match the stored hash? A hash that cannot be read, or that asks for more than 256 MiB, matches
    nothing."""
    m = STORED.match(stored.strip())
    if not m:
        return False
    memory, passes, lanes = (int(m.group(i)) for i in (1, 2, 3))
    if not (8 <= memory <= 256 * 1024 and 1 <= passes <= 16 and 1 <= lanes <= 16):
        return False
    try:
        return HASHER.verify(stored.strip(), typed)
    except (Argon2Error, InvalidHashError, ValueError):
        return False


def password_file(config_file: Path) -> Path:
    """The page password's file, beside the configuration file in use (agent-workroom keeps it beside its settings)."""
    return config_file.parent / HASH_FILE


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
