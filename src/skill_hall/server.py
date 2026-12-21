"""`skill-hall ui`: serve the bundle read-only, with a strict policy on every answer.

The page sits at / and is reached as agent-workroom's page is (its decisions.md, entry 12; ADR 0008, amended
2026-12-13). A request is this user's own when it comes over loopback from a socket the kernel says this user owns
(/proc/net/tcp; where that table cannot be read, no request is), is addressed to 127.0.0.1:<port> or localhost:<port>,
and carries no forwarding header: it needs no sign-in, and acts as an admin. Any other needs a session cookie of an
account (the shared sign-in gate's local accounts, in src/skill_hall/gate/, each password kept only as an Argon2id
hash), whose role says what it may do: a reader reads, an editor also writes, an admin also manages accounts and the
hub's machines. With no account, any other request is refused (403), except that on an address other than 127.0.0.1
the start prints a one-time setup link (/#setup=<code>, the code never in a request line), and the browser that opens
it makes the first account, an admin. Wrong passwords and codes: 5 a minute or 30 an hour, then nothing is checked for
a while (429). HTTPS is left to whatever the user puts in front.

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

import ipaddress
import json
import os
import re
import socket
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, unquote, urlsplit


from .bundle import header_policy, is_marked_folder, marked_folder, remove_marked_folder
from .gate.accounts import Accounts, Who
from .gate.app_gate import Refused as GateRefused
from .gate.audit import AuditLog
from .hub import EVENTS_BODY_LIMIT, EVENTS_PER_POST, HubError, Pairings
from .jobs import JobRefused

LOOPBACK = "127.0.0.1"
HASH_FILE = "page-password"
COOKIE = "skill_hall_session"
SESSION_SECONDS = 7 * 24 * 3600  # how long a sign-in lasts; every session also ends at the stop or a new password
BODY_LIMIT = 4096  # bytes in a POST body
FORWARDING_HEADERS = ("forwarded", "x-forwarded-for", "x-forwarded-host", "x-real-ip")
# Any of these on a request means something stood between the browser and this server: the first-account window
# (UiServer.first_account_left) stays closed to it.
RELAYED_HEADERS = FORWARDING_HEADERS + ("x-forwarded-proto", "via", "cf-connecting-ip", "true-client-ip",
                                        "x-client-ip", "fastly-client-ip")
# The local network, for the first-account window: the private ranges, link-local, and IPv6's unique-local. Listed,
# not ipaddress's is_private, which also counts documentation, Teredo and other ranges a stranger can come from.
# (The private IPv4 ranges are written as numbers: 10/8, 172.16/12 and 192.168/16.)
LOCAL_NETWORKS = (ipaddress.IPv4Network((0x0A000000, 8)), ipaddress.IPv4Network((0xAC100000, 12)),
                  ipaddress.IPv4Network((0xC0A80000, 16)), ipaddress.ip_network("169.254.0.0/16"),
                  ipaddress.ip_network("fc00::/7"), ipaddress.ip_network("fe80::/10"))
SIGNIN_POSTS = ("/api/signin", "/api/signout", "/api/setup", "/api/accept", "/api/reset", "/api/passkeys/signin-options",
                "/api/passkeys/signin")
# The page's roles, lowest first (the shared gate's SI-21): a reader sees the catalog, an editor also starts jobs and
# makes changes, an admin also manages accounts and the hub's machines.
ROLES = ("reader", "editor", "admin")
PAIR_MAKE = "/api/machines/pair"  # an admin makes a one-time code for a machine to join with (hub.Pairings)
MODE_PATH = "/api/settings/mode"  # Get started's choice: a hub for several machines, or just this machine
ADOPT_ASK = "/api/machines/adopt"  # an admin asks a joined machine for skills this hub has no copy of: adopt.py
SCOPES_PATH = "/api/machines/scopes"  # an admin lets a machine keep a copy of the hub's skills, or stops it: sync.py
ADMIN_PATHS = ("/api/machines/revoke", "/api/machines/rename", PAIR_MAKE, MODE_PATH, ADOPT_ASK, SCOPES_PATH)
ACCOUNT_POSTS = ("/api/accounts/invite", "/api/accounts/role", "/api/accounts/delete", "/api/accounts/reset")
PASSKEY_POSTS = ("/api/passkeys/add-options", "/api/passkeys/add", "/api/passkeys/remove")  # a person's own passkeys
ACCOUNTS_DB, AUDIT_LOG = "accounts.db", "audit.log"  # beside the page password's old file
OWNER = Who("owner", "owner", "person", "admin", "owner")  # this user's own browser on this machine (SI-1)
JOB_PATHS = ("/api/rescan", "/api/evals")  # the jobs the page can start: jobs.py
ACT_PATHS = ("/api/machines/revoke", "/api/machines/rename", PAIR_MAKE, MODE_PATH, ADOPT_ASK, SCOPES_PATH,  # done at once
             "/api/improve/apply",
             "/api/sources/check", "/api/sources/add", "/api/skills/check", "/api/skills/add")
UPLOAD_PATHS = ("/api/skills/check",)  # takes an uploaded file, so a larger body
UPLOAD_LIMIT = 11_000_000  # bytes: an 8 MB file as base64, and its name
WRITE_PATHS = JOB_PATHS + ACT_PATHS
EVENTS_PATH = "/api/events"  # other machines send usage events here with their key: hub.py
PAIR_PATH = "/api/pair"  # a machine trades a pairing code for its own key here, once: hub.py
ADOPT_PATH = "/api/adopt"  # a machine sends a skill this hub asked it for, with its key: adopt.py
LIBRARY_PATHS = ("/api/library", "/api/library/skill")  # a machine reads the hub's skills, with its key: sync.py
ORG_START, ORG_CALLBACK = "/api/oidc/start", "/api/oidc/callback"  # the browser's trip to the organization's server
ORG_LOGOUT = "/api/oidc/backchannel"  # the organization's server ends a person's sessions here (form-encoded)
ORG_COOKIE = "skill_hall_oidc"  # binds a sign-in to the browser that started it: 10 minutes, Lax
SECURE_ORG_COOKIE = "__Host-" + ORG_COOKIE  # over https: no other host of the domain can plant one
POST_PATHS = SIGNIN_POSTS + WRITE_PATHS + ACCOUNT_POSTS + PASSKEY_POSTS + (EVENTS_PATH, PAIR_PATH, ADOPT_PATH, ORG_LOGOUT,
                                                                         *LIBRARY_PATHS)
JOB_PATH = re.compile(r"^/api/jobs/([1-9][0-9]{0,8})$")
WEB = Path(__file__).parent / "web"
SIGNIN_FILES = {"/signin.js": ("signin.js", "text/javascript; charset=utf-8"),
                "/signin.css": ("signin.css", "text/css; charset=utf-8")}
NO_PASSWORD_YET = "no account yet: open the one-time setup link printed where skill-hall ui was started"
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


def open_accounts(password_path: Path, clock=time.time) -> Accounts:
    """The page's accounts (the shared gate's local accounts), kept beside the page password's old file. A page
    password set before accounts is not carried over: it was shared, could be shorter than an account's password
    must be, and had no backup codes, so it would make everyone who knew it an admin. Its file is renamed
    page-password.retired (rename it back, with an older skill-hall, to undo), and the first account is made as for a
    new install: the setup link, or `skill-hall ui password set`."""
    private_folder(password_path.parent)
    accounts = Accounts(password_path.parent / ACCOUNTS_DB, AuditLog(password_path.parent / AUDIT_LOG, clock=clock),
                        roles=ROLES, cookie=COOKIE, clock=clock)
    if password_path.exists() and not accounts.has_accounts():
        try:
            os.replace(password_path, password_path.with_name(password_path.name + ".retired"))
        except FileNotFoundError:  # another start on this folder retired it first
            pass
        else:
            accounts.audit.record("owner", "page-password.retire", None)
    return accounts


class PasskeyAsks:
    """Signed-out passkey sign-in requests: at most PER_MINUTE in any minute, from anyone (so at most 200 pending in
    a request's 5 minutes)."""
    PER_MINUTE = 40

    def __init__(self, per_minute: int | None = None) -> None:
        self.per_minute = per_minute or self.PER_MINUTE
        self.times: list[float] = []
        self.lock = threading.Lock()

    def reserve(self, at: float) -> bool:
        with self.lock:
            self.times = [t for t in self.times if at - t < 60]
            if len(self.times) >= self.per_minute:
                return False
            self.times.append(at)
            return True


def open_org_login(accounts: Accounts, settings: dict | None, public_url: str | None, fetch=None):
    """Sign-in through the organization's login server (the shared gate's oidc, on Authlib and joserfc) when
    ui.org_login is set: (OrgLogin or None, why not; why is None when it is not asked for at all)."""
    if not settings:
        return None, None
    if not public_url:
        return None, "set ui.public_url to the https:// address people open (the login server sends them back there)"
    try:
        from .gate.oidc import OrgLogin, read_secret
    except ImportError:
        return None, 'install the sign-in libraries: pip install "skill-hall[org-login]"'
    try:
        secret = read_secret("SKILL_HALL_OIDC_SECRET")
        extra = {k: settings[k] for k in ("groups_claim", "scope") if k in settings}
        if fetch is not None:
            extra["fetch"] = fetch
        return OrgLogin(accounts, issuer=settings["issuer"], client_id=settings["client_id"], client_secret=secret,
                        redirect_uri=public_url + ORG_CALLBACK, roles=settings["roles"], **extra), None
    except FileNotFoundError as exc:
        return None, f"SKILL_HALL_OIDC_SECRET_FILE names a file that is not there ({exc.filename})"
    except (OSError, ValueError, GateRefused) as exc:
        return None, re.sub(r"\s*\(SI-[0-9, SI-]+\)", "", str(exc))


def open_passkeys(accounts: Accounts, public_url: str | None):
    """Passkey sign-in (the shared gate's passkeys, on the WebAuthn library) when ui.public_url names the address
    people open and the library is installed (`pip install "skill-hall[passkeys]"`): (Passkeys or None, why not)."""
    if not public_url:
        return None, "set ui.public_url to the https:// address people open"
    try:
        from .gate.passkeys import Passkeys
    except ImportError:
        return None, 'install the passkey library: pip install "skill-hall[passkeys]"'
    host = urlsplit(public_url).hostname or ""
    try:
        return Passkeys(accounts, rp_id=host, rp_name="Skill Hall", origins=[public_url]), None
    except ValueError as exc:  # config.public_url refuses what the gate refuses; this keeps a bad edit from a crash
        return None, f"ui.public_url is not one passkeys can use ({exc})"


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
    return socket_owner(table, (str(ip), port), (str(mine), int(here[1]))) == os.getuid()  # windows-footgun: ok - Linux and macOS only (pyproject)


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
    # Connections the kernel holds while every thread is busy. socketserver's 5 drops the rest: a hub that many machines
    # push to at once, or a burst of sign-ins, then sees connections reset before any answer.
    request_queue_size = 128

    def __init__(self, bundle_dir: Path | None = None, manifest: dict[str, dict] | None = None, port: int = 0,
                 host: str = LOOPBACK, password_path: Path | None = None, clock=time.time,
                 public_url: str | None = None, org_login: dict | None = None, org_fetch=None,
                 first_account_minutes: int = 0) -> None:
        """Listens at once (so a busy port fails before any work); serves the files given here or to load().

        password_path is the page password's old file: the accounts are kept beside it, and the old file is retired
        (open_accounts). On any host but 127.0.0.1 with no account yet, setup_code is the one-time code to
        print."""
        self.bundle_dir = bundle_dir
        self.manifest = manifest or {}
        self.host = host
        self.network = host != LOOPBACK
        if password_path is None:
            raise ValueError("the page password's file is needed, even when it holds no password")
        self.retired_password = password_path.exists()  # a page password from before accounts, retired at this start
        self.accounts = open_accounts(password_path, clock)
        self.retired_password = self.retired_password and not password_path.exists()
        self.setup_code = self.accounts.open_setup() if self.network and not self.accounts.has_accounts() else None
        # The window runs on a clock that never steps back (tests give their own); it starts when serving does.
        self.window_clock = time.monotonic if clock is time.time else clock
        self.started = self.window_clock()
        self.first_account_seconds = max(0, int(first_account_minutes)) * 60
        self.passkeys, self.passkeys_off = open_passkeys(self.accounts, public_url)
        self.passkey_asks = PasskeyAsks()
        self.org, self.org_off = open_org_login(self.accounts, org_login, public_url, org_fetch)
        self.org_asks = PasskeyAsks(per_minute=300)  # sign-ins started: under the gate's 4096 pending in 10 minutes
        self.public_url = public_url
        self.peer_kind = peer_kind
        self.jobs = None  # a jobs.Jobs once the command sets one up; without it the write actions answer 503
        self.hub = None  # a hub.Hub when other machines may send events here (any address but 127.0.0.1)
        self.pairings = Pairings(time.monotonic if clock is time.time else clock)
        self.pair_asks = PasskeyAsks(per_minute=60)  # pairing codes tried, from anyone
        self.pair_asks_by: dict[str, PasskeyAsks] = {}  # and from each address: 10 a minute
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
    def lan_url(self) -> str | None:
        """When serving every address, this machine's address on its local network, which other machines can open
        even when its host name does not resolve there; None otherwise or when there is no such address. Connecting a
        UDP socket only picks the route: nothing is sent."""
        if not self.network or self.host not in ("0.0.0.0", "::"):
            return None
        try:
            with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as probe:
                probe.connect(("192.0.2.1", 9))  # TEST-NET-1: never answered, only routed
                address = probe.getsockname()[0]
        except OSError:
            return None
        ip = ipaddress.ip_address(address)
        return None if ip.is_loopback or ip.is_unspecified else f"http://{address}:{self.port}/"

    @property
    def serves_loopback(self) -> bool:
        """Does this server also answer at 127.0.0.1, where this user's own browser needs no sign-in? Only when it
        listens there or on every address; --host with one network address leaves 127.0.0.1 unserved."""
        bound = ipaddress.ip_address(self.server_address[0])
        return bound.is_unspecified or (getattr(bound, "ipv4_mapped", None) or bound) == ipaddress.ip_address(LOOPBACK)

    @property
    def setup_url(self) -> str | None:
        """The one-time setup link, while there is no account. The code rides in the fragment, which a browser
        never sends: it stays out of request lines and proxy logs. It names ui.public_url when that is set."""
        if not self.setup_code:
            return None
        base = self.public_url.rstrip("/") + "/" if self.public_url else self.url
        return f"{base}#setup={self.setup_code}"

    def pair_asks_from(self, address: str) -> PasskeyAsks:
        if len(self.pair_asks_by) > 4096:
            self.pair_asks_by.clear()  # a bound on memory; the shared limit still holds
        return self.pair_asks_by.setdefault(address, PasskeyAsks(per_minute=10))

    def serve_forever(self, poll_interval: float = 0.5) -> None:
        self.started = self.window_clock()  # a slow catalog build before this does not eat the window
        super().serve_forever(poll_interval)

    def own_names(self) -> set[str]:
        """The host names a browser may use for this machine: its own names (and .local), localhost, and
        ui.public_url's host. Any other name in a Host header may be a name an attacker points here (DNS rebinding)."""
        names = {"localhost"}
        for name in (socket.gethostname(), socket.getfqdn()):
            if name:
                names |= {name.lower(), name.lower().split(".")[0], name.lower().split(".")[0] + ".local"}
        if self.public_url:
            names.add((urlsplit(self.public_url).hostname or "").lower())
        return names

    def own_host(self, host_header: str | None) -> bool:
        """Is the Host header an address (an IP literal) or one of own_names()?"""
        host = (host_header or "").strip().lower()
        if host.startswith("["):
            host = host[1:host.find("]")] if "]" in host else ""
        elif host.count(":") == 1:
            host = host.split(":", 1)[0]
        if not host:
            return False
        try:
            ipaddress.ip_address(host.split("%", 1)[0])
            return True
        except ValueError:
            return host.rstrip(".") in self.own_names()

    def first_account_left(self, client: str, relayed: bool, host_header: str | None = None) -> int:
        """Seconds left in which this request's browser may make the first account from the sign-in page with no
        setup link, else 0. Open only while all hold: no account exists and the setup code is still unused; less than
        first_account_seconds since serving began (ui.first_account_minutes); the browser's address is on the local
        network (LOCAL_NETWORKS: not loopback, which is this user's own browser, already let in, or a proxy or tunnel
        on this machine); the request came straight, with no RELAYED_HEADERS, so the address is the browser's own;
        no https:// ui.public_url (that means a proxy in front); and the Host header names this machine, so a web
        page elsewhere cannot reach it under a name of its own (DNS rebinding). An unclaimed server can be claimed by
        whoever reaches it first: the window keeps that to a person on the same network shortly after they started
        it. After it, the printed link."""
        if not self.network or not self.setup_code or self.accounts.has_accounts() or relayed:
            return 0
        if self.public_url and self.public_url.startswith("https://"):
            return 0
        if host_header is not None and not self.own_host(host_header):
            return 0
        left = self.first_account_seconds - (self.window_clock() - self.started)
        if left <= 0 or left > self.first_account_seconds:
            return 0
        try:
            ip = ipaddress.ip_address(client.split("%", 1)[0])
        except ValueError:
            return 0
        ip = getattr(ip, "ipv4_mapped", None) or ip
        return int(left) if any(ip in net for net in LOCAL_NETWORKS) else 0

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
        except (Refused, GateRefused) as no:
            self._json(no.status, {"error": no.reason, **getattr(no, "extra", {})}, close=self.command == "POST")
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

    def _first_account_left(self) -> int:
        return self.server.first_account_left(self.client_address[0], any(h in self.headers for h in RELAYED_HEADERS),
                                              self.headers.get("Host") or "")

    def _without_password(self, peer: str) -> str:
        """Why a request that is not this user's own is refused when there is no account yet (agent-workroom's
        reasons)."""
        if peer == "me" and not self._addressed_here():
            return "skill-hall ui answers only requests addressed to 127.0.0.1"
        if peer == "me":
            return ("a request passed on by a proxy needs an account: run `skill-hall ui password set` on the "
                    "machine")
        if peer == "here":
            return ("this skill-hall ui belongs to another user of this machine, or this system cannot say whose "
                    "browser asks: run `skill-hall ui password set` and sign in")
        return ("this skill-hall ui has no account yet, so it answers only its own user on its own machine: run "
                "`skill-hall ui password set` there, or start it again with --host for a new setup link")

    def _who(self, peer: str) -> Who | None:
        """This user's own browser (an admin, SI-1), or the account signed in with this request's cookie."""
        if peer == "me" and self._addressed_here() and not self._forwarded():
            return OWNER
        return self.server.accounts.who(self.headers.get("Cookie"))

    def _state(self, who: Who | None) -> dict:
        accounts = self.server.accounts
        state = {"password_set": accounts.has_accounts(), "signed_in": who is not None and who is not OWNER,
                 "name": who.name if who and who is not OWNER else None, "role": who.role if who else None,
                 "passkeys": self.server.passkeys is not None, "org_login": self.server.org is not None}
        left = self._first_account_left() if who is None else 0
        if left:
            state["first_account_minutes_left"] = max(1, (left + 59) // 60)
        return state

    def _gated(self, body: bool) -> None:
        accounts = self.server.accounts
        path = self._path()
        if path == EVENTS_PATH:
            self._events(body)  # a machine's key, never a browser's cookie
            return
        if path == PAIR_PATH:
            self._pair(body)  # a one-time code from `hub join --pair`, never a browser
            return
        if path == ADOPT_PATH:
            self._adopt(body)  # a machine's key, never a browser's cookie
            return
        if path in LIBRARY_PATHS:
            self._library(path, body)  # a machine's key with the skills scope, never a browser's cookie
            return
        if path in (ORG_START, ORG_CALLBACK, ORG_LOGOUT):
            self._org(path, body)  # the organization's login server: the browser's trip there and back, its logout
            return
        peer = self.server.peer_kind(self.client_address, self.connection.getsockname())
        who = self._who(peer)
        if who is None:
            if not accounts.has_accounts() and self.server.setup_code is None:
                raise Refused(403, self._without_password(peer))
            self._outside(path, body)
            return
        if self.command == "POST":
            if path in WRITE_PATHS:
                accounts.require(who, "admin" if path in ADMIN_PATHS else "editor")
                self._write(path)
            elif path in ACCOUNT_POSTS:
                self._account_post(path, who)
            elif path in PASSKEY_POSTS:
                self._passkey_post(path, who)
            else:
                self._post(path)
            return
        accounts.require(who, "reader")
        if path == "/api/machines":
            hub = self.server.hub
            listed = hub.keys.listing() if hub else []
            kept = hub.inventories() if hub else {}
            for m in listed:  # how many skills each machine said it has, and when it last said so
                record = kept.get(m["name"]) or {}
                m["skills"] = len(record.get("skills") or []) if record else None
                m["skills_at"] = record.get("at")
            self._json(200, {"machines": listed,
                             "waiting": self.server.pairings.waiting() if hub and who.role == "admin" else [],
                             "adopt": hub.asks.listing() if hub else []},
                       body=body)
        elif path == "/api/jobs" or JOB_PATH.match(path):
            self._job_view(path, body)
        elif path == "/api/signin":
            self._json(200, self._state(who), body=body)
        elif path == "/api/passkeys":
            keys = self._keys()
            self._json(200, {"passkeys": keys.list(who) if who is not OWNER else []}, body=body)
        elif path == "/api/accounts":
            self._json(200, {"accounts": accounts.list(accounts.require_person_admin(who)), "you": who.id}, body=body)
        elif path in SIGNIN_FILES:
            self._signin_file(path, body)
        else:
            self._serve(body)

    def _outside(self, path: str, body: bool) -> None:
        """A request that has not signed in: the sign-in (or setup) page and what it needs, the sign-in, setup,
        invite and reset posts themselves, and nothing else."""
        has = self.server.accounts.has_accounts()
        if self.command == "POST" and (path in WRITE_PATHS or path in ACCOUNT_POSTS or path in PASSKEY_POSTS):
            self._admit()  # read the body whole, so the connection stays in step
            raise Refused(401, "sign in first" if has else NO_PASSWORD_YET)
        if self.command == "POST":
            self._post(path)
        elif path in ("/", "/index.html"):
            self._reply(200, (WEB / "signin.html").read_bytes(), content_type="text/html; charset=utf-8", body=body)
        elif path in SIGNIN_FILES:
            self._signin_file(path, body)
        elif path == "/api/signin":
            self._json(200, self._state(None), body=body)
        elif path.startswith("/api/"):
            self._json(401, {"error": "sign in first" if has else NO_PASSWORD_YET}, body=body)
        else:
            self._reply(401, f"{'sign in first' if has else NO_PASSWORD_YET}\n", body=body)

    def _post(self, path: str) -> None:
        """The sign-in posts: sign out; sign in with a name and a password or a backup code; make the first account
        with the setup link; take an invite; choose a new password with a reset link. Each but sign-out signs this
        browser in; setup, invite and reset also answer the account's backup codes, shown once."""
        given = self._admit()
        accounts = self.server.accounts
        secure = self.headers.get("X-Forwarded-Proto", "").strip().lower() == "https"

        def text(name: str) -> str:
            value = given.get(name)
            if not isinstance(value, str):
                raise Refused(400, f"send {name} as a string")
            return value

        if path == "/api/signout":
            accounts.sign_out(self.headers.get("Cookie"))
            self._json(200, {"signed_in": False}, cookie=accounts.cookie_header("", secure))
            return
        if path == "/api/passkeys/signin-options":
            keys = self._keys()
            # Pending requests share one store of 256 with the adds, the oldest pushed out first: kept under that
            # in any 5 minutes (a request's life), a signed-out stream cannot push out a person's add.
            if not self.server.passkey_asks.reserve(self.server.accounts.clock()):
                raise Refused(429, "too many passkey requests: wait a minute and try again")
            self._json(200, {"options": json.loads(keys.begin_signin())})
            return
        codes = None
        if path == "/api/passkeys/signin":
            session = self._keys().finish_signin(given.get("credential"))
        elif path == "/api/signin":
            if not accounts.has_accounts():
                raise Refused(409, NO_PASSWORD_YET)
            if "backup_code" in given:
                session = accounts.sign_in_backup(text("name"), text("backup_code"))
            else:
                session = accounts.sign_in(text("name"), text("password"))
        elif path == "/api/setup":
            if accounts.has_accounts():
                raise Refused(409, "there is an account already: sign in with it")
            if "code" not in given and self._first_account_left():
                code = self.server.setup_code  # the sign-in page's own first-account form, in its window
            elif "code" not in given:
                raise Refused(403, "the first-account form has closed: open the setup link skill-hall ui printed, "
                                   "or start it again to open the form for a while")
            else:
                code = text("code")
            session, codes = accounts.set_up(code, text("name"), text("password"))
            self.server.setup_code = None
        elif path == "/api/accept":
            session, codes = accounts.accept_invite(text("code"), text("name"), text("password"))
        else:
            session, codes = accounts.use_reset(text("code"), text("password"))
        answer = {"signed_in": True} if codes is None else {"signed_in": True, "backup_codes": codes}
        self._json(200, answer, cookie=accounts.cookie_header(session, secure))

    def _account_post(self, path: str, who: Who) -> None:
        """An admin's changes to accounts: invite (a link for a new person with a role), role, delete, and a reset
        link for someone locked out. The links ride in the fragment: /#invite=<code>, /#reset=<code>."""
        given = self._admit()
        accounts = self.server.accounts
        accounts.require_person_admin(who)

        def text(name: str) -> str:
            value = given.get(name)
            if not isinstance(value, str):
                raise Refused(400, f"send {name} as a string")
            return value

        if path == "/api/accounts/invite":
            self._json(200, {"link": f"/#invite={accounts.invite(who, text('role'))}"})
        elif path == "/api/accounts/reset":
            self._json(200, {"link": f"/#reset={accounts.reset_link(who, text('account'))}"})
        elif path == "/api/accounts/role":
            accounts.set_role(who, text("account"), text("role"))
            self._json(200, {"ok": True})
        else:
            accounts.delete(who, text("account"))
            self._json(200, {"ok": True})

    def _org(self, path: str, body: bool) -> None:
        """The organization's login server (the shared gate's oidc). start sends the browser there with a short
        cookie that binds the sign-in to it; callback checks the answer and signs the browser in; backchannel is the
        server's own POST that ends a person's sessions. The browser's two get a small page that goes on to / (or to
        the sign-in page with the reason) by itself: a redirect would carry on the login server's cross-site trip,
        on which the browser leaves out the session cookie (SameSite=Strict)."""
        org = self.server.org
        if path == ORG_LOGOUT:
            self._org_logout(org)
            return
        secure = (self.server.public_url or "").startswith("https://") or \
            self.headers.get("X-Forwarded-Proto", "").strip().lower() == "https"
        name = SECURE_ORG_COOKIE if secure else ORG_COOKIE
        flags = "; HttpOnly; SameSite=Lax; Path=/" + ("; Secure" if secure else "")
        clear = f"{name}=; Max-Age=0{flags}"
        if self.command != "GET":  # HEAD too: a look must not use up a sign-in
            self._reply(405, "Only GET is answered here.\n", extra=(("Allow", "GET"),), body=body, close=True)
            return
        if org is None:
            self._onward("/#org-error=404", body, (("Set-Cookie", clear),))
            return
        if not self.server.accounts.has_accounts():
            # The first account, an admin, is made on this machine or with its setup link, never by whoever first
            # comes back from the login server.
            self._onward("/#org-error=423", body, (("Set-Cookie", clear),))
            return
        try:
            if path == ORG_START:
                if not self.server.org_asks.reserve(self.server.accounts.clock()):
                    raise Refused(429, "too many sign-ins started: wait a minute and try again")
                url, binding = org.begin()
                self._reply(302, "", body=body, extra=(("Location", url),
                                                       ("Set-Cookie", f"{name}={binding}; Max-Age=600{flags}")))
                return
            query = {k: v[0] for k, v in parse_qs(self.path.partition("?")[2], keep_blank_values=True).items()
                     if k in ("code", "state", "error")}
            session = org.finish(query, self._cookie(name))
        except (Refused, GateRefused) as no:
            self._onward(f"/#org-error={no.status}", body, (("Set-Cookie", clear),))
            return
        self._onward("/", body, (("Set-Cookie", clear),
                                 ("Set-Cookie", self.server.accounts.cookie_header(session, secure))))

    def _onward(self, to: str, body: bool, extra: tuple) -> None:
        """A page that goes on to `to` by itself, from this site, so the session cookie goes with it."""
        page = (f'<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url={to}">'
                f'<title>Signing in - skill-hall</title><p>Signing in... <a href="{to}">Go on</a></p>\n')
        self._reply(200, page, content_type="text/html; charset=utf-8", body=body, extra=extra)

    def _cookie(self, name: str) -> str | None:
        for part in (self.headers.get("Cookie") or "").split(";"):
            key, _, value = part.strip().partition("=")
            if key == name and value:
                return value
        return None

    def _org_logout(self, org) -> None:
        """OpenID Connect Back-Channel Logout: a form POST from the login server with logout_token; never a browser."""
        if self.command != "POST":
            self._reply(405, "Only POST is answered here.\n", extra=(("Allow", "POST"),), close=True)
            return
        if self.headers.get("Transfer-Encoding"):
            raise Refused(411, "send the body with a Content-Length")
        try:
            length = int(self.headers.get("Content-Length", ""))
        except ValueError:
            raise Refused(411, "send the body with a Content-Length") from None
        if not 0 <= length <= BODY_LIMIT:
            raise Refused(413, f"a body here is at most {BODY_LIMIT} bytes")
        data = self.rfile.read(length)
        if org is None:
            raise Refused(404, "sign-in through an organization's login server is off here")
        if self.headers.get("Origin") is not None or self.headers.get("Cookie") is not None:
            raise Refused(403, "a logout comes from the login server, not from a browser")
        if not self.headers.get("Content-Type", "").lower().startswith("application/x-www-form-urlencoded"):
            raise Refused(415, "send logout_token form-encoded")
        tokens = parse_qs(data.decode("ascii", "replace")).get("logout_token") or [""]
        org.backchannel_logout(tokens[0])
        self._reply(200, "", body=True)

    def _keys(self):
        """The passkeys, or 404 with what turns them on."""
        if self.server.passkeys is None:
            raise Refused(404, f"passkeys are off here: {self.server.passkeys_off}")
        return self.server.passkeys

    def _passkey_post(self, path: str, who: Who) -> None:
        """A person's own passkeys: options to add one (a sign-in in the last ten minutes), add it, remove one. An
        admin may remove anyone's (the gate checks)."""
        given = self._admit()
        keys = self._keys()
        if path == "/api/passkeys/add-options":
            self._json(200, {"options": json.loads(keys.begin_register(who))})
        elif path == "/api/passkeys/add":
            label = given.get("label", "passkey")
            if not isinstance(label, str):
                raise Refused(400, "send label as a string")
            self._json(200, {"added": keys.finish_register(who, given.get("credential"), label)})
        else:
            passkey = given.get("id")
            if not isinstance(passkey, str):
                raise Refused(400, "send id as a string")
            keys.remove(who, passkey)
            self._json(200, {"ok": True})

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
        # The origin's scheme is the one the browser used (SI-12): https when a proxy says so, else http.
        scheme = "https" if self.headers.get("X-Forwarded-Proto", "").strip().lower() == "https" else "http"
        if origin is not None and (not host or origin != f"{scheme}://{host}"):
            raise Refused(403, "changes are taken only from this page's own origin")
        if self.headers.get("Sec-Fetch-Site", "same-origin") != "same-origin":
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
        if path == PAIR_MAKE:
            self._pair_make(given)
            return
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

    def _pair_make(self, given: dict) -> None:
        """An admin's page asks for a pairing code for a machine's name: the code, and the seconds it works."""
        if self.server.hub is None:
            raise Refused(404, "this skill-hall ui is not a hub: start it with --host 0.0.0.0")
        try:
            name = str(given.get("name") or "").strip()
            receive = given.get("receive_skills", True)
            if not isinstance(receive, bool):
                raise HubError("receive_skills: true or false")
            code, seconds, made = self.server.pairings.make(name, ("events", "skills") if receive else ("events",))
        except HubError as no:
            raise Refused(400, str(no)) from None
        known = any(m["name"] == name for m in self.server.hub.keys.listing())
        self._json(200, {"code": code, "seconds": seconds, "made": made, "replaces": known})

    def _pair(self, body: bool) -> None:
        """`hub join --pair CODE` on another machine: a code made on this page, once, for a new key for its machine
        name (any key that name had before stops working). POST, no browser Origin or cookie, JSON."""
        hub = self.server.hub
        if hub is None:
            self._json(404, {"error": "this skill-hall ui is not a hub"}, body=body, close=self.command == "POST")
            return
        if self.command != "POST":
            self._reply(405, "Only POST is answered here.\n", extra=(("Allow", "POST"),), body=body, close=True)
            return
        if self.headers.get("Origin") is not None or self.headers.get("Cookie") is not None:
            self._admit()
            raise Refused(403, "a pairing code comes from skill-hall on another machine, not from a browser")
        given = self._admit()
        now = self.server.accounts.clock()
        if not self.server.pair_asks.reserve(now) or not self.server.pair_asks_from(self.client_address[0]).reserve(now):
            raise Refused(429, "too many pairing codes tried just now: wait a minute")
        taken = self.server.pairings.take_with_scopes(str(given.get("code") or ""))
        machine, scopes = taken if taken is not None else (None, ("events",))
        if machine is None:
            raise Refused(403, "that pairing code is wrong, used or older than 10 minutes: make a new one on the "
                               "hub's page")
        key = hub.keys.add(machine, scopes)
        self._json(200, {"machine": machine, "key": key})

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
        try:
            taken, dropped = hub.take(machine, events)
            changed = hub.take_skills(machine, given["skills"]) if "skills" in given else False
        except HubError:
            raise Refused(401, "this machine's key was revoked or renamed: join again with a new join line") from None
        if changed and self.server.jobs is not None:
            self.server.jobs.rescan_soon()
        if taken and self.server.jobs is not None:
            self.server.jobs.rescan_soon()  # the page shows them on its next load, with no restart
        answer = {"machine": machine, "taken": taken, "dropped": dropped}
        asked = hub.asks.pending(machine)
        if asked:  # the skills this hub asks the machine to send it (adopt.py); an older machine leaves this be
            answer["adopt"] = asked
        self._json(200, answer)

    def _library(self, path: str, body: bool) -> None:
        """The hub's own skills for a machine to keep a copy of (sync.py): POST, no browser Origin or cookie, a key
        with the skills scope (a key that only sends usage reads nothing), JSON. /api/library lists each skill and its
        content hash; /api/library/skill sends one as a .zip."""
        hub = self.server.hub
        if hub is None:
            self._json(404, {"error": "this skill-hall ui is not a hub"}, body=body, close=self.command == "POST")
            return
        if self.command != "POST":
            self._reply(405, "Only POST is answered here.\n", extra=(("Allow", "POST"),), body=body, close=True)
            return
        if self.headers.get("Origin") is not None or self.headers.get("Cookie") is not None:
            self._admit()
            raise Refused(403, "the library is for skill-hall on another machine, not for a browser")
        given = self._admit()
        machine = hub.keys.machine_of(self.headers.get("Authorization"), scope="skills")
        if machine is None:
            raise Refused(403 if hub.keys.machine_of(self.headers.get("Authorization")) else 401,
                          "this machine's key may not read the hub's skills: an admin allows it in Settings, Machines")
        jobs = self.server.jobs
        if jobs is None:
            raise Refused(503, "this server reads no library")
        try:
            self._json(200, jobs.act(path, {"name": given.get("name"), "machine": machine}))
        except JobRefused as no:
            raise Refused(no.status, no.reason) from None

    def _adopt(self, body: bool) -> None:
        """A skill this hub asked a machine for (adopt.py): POST, no browser Origin or cookie, the machine's key, JSON
        with the files as a .zip in base64 (or the reason the machine sends none). The machine's name comes from the
        key; the hub takes the files only for an ask that is waiting, at the version asked for."""
        hub = self.server.hub
        if hub is None:
            self._json(404, {"error": "this skill-hall ui is not a hub"}, body=body, close=self.command == "POST")
            return
        if self.command != "POST":
            self._reply(405, "Only POST is answered here.\n", extra=(("Allow", "POST"),), body=body, close=True)
            return
        if self.headers.get("Origin") is not None or self.headers.get("Cookie") is not None:
            self._admit(UPLOAD_LIMIT)
            raise Refused(403, "skills come from skill-hall on another machine, not from a browser")
        given = self._admit(UPLOAD_LIMIT)
        machine = hub.keys.machine_of(self.headers.get("Authorization"))
        if machine is None:
            raise Refused(401, "send this machine's hub key as Authorization: Bearer <key>")
        jobs = self.server.jobs
        if jobs is None:
            raise Refused(503, "this server makes no changes")
        try:
            self._json(200, jobs.act(ADOPT_PATH, {**{k: v for k, v in given.items() if k != "machine"},
                                                  "machine": machine}))
        except JobRefused as no:
            raise Refused(no.status, no.reason) from None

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


def password_file(config_file: Path) -> Path:
    """The page password's file, beside the configuration file in use (agent-workroom keeps it beside its settings)."""
    return config_file.parent / HASH_FILE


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
            os.kill(pid, 0)  # windows-footgun: ok - POSIX only; signal 0 checks the process exists
            if pid != os.getpid():
                continue
        except (ProcessLookupError, OverflowError):
            pass
        except OSError:  # it exists but is another user's: not ours to judge
            continue
        remove_marked_folder(entry)
    return marked_folder(root, f"run-{os.getpid()}-")
