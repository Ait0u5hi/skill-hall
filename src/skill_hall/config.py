"""The user configuration (ADR 0001): sources, known forks, agent-tool folder overrides, ignore patterns, and where
`skill-hall ui` listens (ui: host, port).

Default location: $XDG_CONFIG_HOME/skill-hall/config.yaml (~/.config/skill-hall/config.yaml). A missing default
file is an empty configuration; a missing file named with --config, or any invalid content, is a usage error.
"""

from __future__ import annotations

import re

from dataclasses import dataclass, field
from pathlib import Path

import yaml

from .paths import HomeScrubber, encodable, expand_user_path

AGENT_TOOL_IDS = ("claude-code", "codex", "pi", "zed", "opencode", "antigravity", "copilot")
LAYOUTS = ("flat", "tiers")
TOP_KEYS = ("sources", "known_forks", "agents", "ignore", "ui", "usage", "hub", "scan")
UI_KEYS = ("host", "port", "public_url", "org_login", "first_account_minutes", "mode")
UI_MODES = ("hub", "local")  # `ui: mode:`: what Get started guides: a hub for several machines, or just this machine
ORG_LOGIN_KEYS = ("issuer", "client_id", "roles", "groups_claim", "scope")
ROLES = ("reader", "editor", "admin")
USAGE_KEYS = ("window_days",)
HUB_KEYS = ("send_snags", "send_skills", "send_skill_files", "receive_skills")
SCAN_KEYS = ("min_severity",)
SCAN_SEVERITIES = ("low", "medium", "high")  # skillscan.SEVERITIES
# How far back use is counted (the Overview, the skills' measures and `scorecard`): one of these, 30 by default.
USAGE_WINDOWS = (30, 60, 90, 180)
DEFAULT_USAGE_WINDOW = 30


class ConfigError(Exception):
    """The configuration cannot be used; the command exits 2."""


class _UniqueKeyLoader(yaml.SafeLoader):
    """yaml.safe_load, except that a mapping naming one key twice is an error instead of the last one winning."""

    def construct_mapping(self, node, deep=False):
        seen = set()
        merges = 0
        for key_node, _ in node.value:
            if key_node.tag == "tag:yaml.org,2002:merge":
                merges += 1
                if merges > 1:
                    raise yaml.constructor.ConstructorError(
                        None, None, "the key '<<' is given twice; to merge several mappings, give a list: <<: [*a, *b]",
                        key_node.start_mark)
                continue  # `<<: *name` merges another mapping in; a key given beside it overrides it, as YAML says
            key = self.construct_object(key_node, deep=deep)
            try:
                if key in seen:
                    raise yaml.constructor.ConstructorError(None, None, f"the key {key!r} is given twice",
                                                            key_node.start_mark)
                seen.add(key)
            except TypeError:  # an unhashable key; the base class reports it
                pass
        return super().construct_mapping(node, deep)


@dataclass(frozen=True)
class Source:
    """A skills folder (not a repository root). flat: <name>/SKILL.md; tiers: <tier>/<name>/SKILL.md."""

    path: Path
    layout: str = "flat"
    private: bool = False  # its skills are left out of everything published (`site`, `ui --as-published`)
    # Which agent tools `skill-hall link` makes this source's skills reach, as (tier, tool ids) pairs: tier None means
    # every tier, and ("all",) every agent tool. Empty: link leaves the source alone.
    reach: tuple = ()
    # Where the folder's skills come from when they are not made here, as the person who set it up wrote it: the
    # machine, the folder there and how they get here ({"machine": ..., "path": ..., "how": ...}, each optional).
    # Shown on the local page only, never published; the scan does not check it.
    origin: tuple = ()


FROM_KEYS = ("machine", "path", "how")


def _from(value, where: str) -> tuple:
    """from: {machine, path, how}, each a short line of text; at least one."""
    if value is None:
        return ()
    if not isinstance(value, dict) or not value:
        raise ConfigError(f"{where}: a mapping with any of {', '.join(FROM_KEYS)}")
    _no_extra(value, FROM_KEYS, where)
    out = []
    for key in FROM_KEYS:
        if key not in value:
            continue
        text = value[key]
        if not isinstance(text, str) or not text.strip() or len(text) > 200 or any(c in text for c in "\r\n\t"):
            raise ConfigError(f"{where}.{key}: one line of text, up to 200 characters")
        out.append((key, text.strip()))
    return tuple(out)


@dataclass(frozen=True)
class KnownFork:
    """An intended copy that differs from the reference, registered by location so later edits stay registered."""

    path: Path
    reason: str


@dataclass(frozen=True)
class AgentOverride:
    enabled: bool = True
    folders: tuple[Path, ...] | None = None  # None keeps the agent tool's documented folders


@dataclass
class Config:
    path: Path
    found: bool
    sources: list[Source] = field(default_factory=list)
    known_forks: list[KnownFork] = field(default_factory=list)
    agents: dict[str, AgentOverride] = field(default_factory=dict)
    ignore: list[str] = field(default_factory=list)
    ui_host: str | None = None  # `ui: host:`, the address `skill-hall ui` listens on
    ui_public_url: str | None = None  # `ui: public_url:`, the https:// address people open (passkeys need it)
    ui_org_login: dict | None = None  # `ui: org_login:`, the organization's OpenID Connect login server
    ui_port: int | None = None  # `ui: port:`
    # `ui: first_account_minutes:`: how long after a start the sign-in page itself offers to make the first account to
    # a browser on the local network (server.first_account_open); 0 leaves only the printed setup link.
    ui_first_account_minutes: int = 15
    ui_mode: str | None = None  # `ui: mode:` hub or local, chosen on the page's Get started; None until then
    usage_window_days: int | None = None  # `usage: window_days:`, one of USAGE_WINDOWS
    hub_send_snags: bool | None = None  # `hub: send_snags:`, whether `hub push` sends snags (off unless true)
    hub_send_skills: bool | None = None  # `hub: send_skills:`, whether pushes send the list of skills (on unless false)
    hub_send_skill_files: bool | None = None  # `hub: send_skill_files:`, whether the hub may ask for a skill's files (on unless false)
    hub_receive_skills: bool | None = None  # `hub: receive_skills:`, whether pushes keep a copy of the hub's skills (on unless false)
    scan_min_severity: str | None = None  # `scan: min_severity:`, what `scan` lists and fails on (medium unless set)

    @property
    def usage_window(self) -> int:
        """The days use is counted over: the file's window, else the default."""
        return self.usage_window_days if self.usage_window_days is not None else DEFAULT_USAGE_WINDOW


_TOOL_ID = re.compile(r"^[a-z][a-z0-9-]{0,39}$")


def _tools(value, where: str) -> tuple[str, ...]:
    if value == "all":
        return ("all",)
    if isinstance(value, str):
        value = [value]
    if not isinstance(value, list) or not value or not all(isinstance(v, str) and _TOOL_ID.match(v) for v in value):
        raise ConfigError(f"{where}: all, or a list of agent tool ids such as claude-code, codex, copilot")
    return tuple(dict.fromkeys(value))


def _reach(value, layout: str, where: str) -> tuple:
    """reach: all | [tool ids] for every skill of the source; with layout tiers, also {tier: all | [tool ids]}."""
    if value is None:
        return ()
    if isinstance(value, dict):
        if layout != "tiers":
            raise ConfigError(f"{where}: a mapping by tier needs layout: tiers")
        out = {}
        for tier, tools in value.items():
            if not isinstance(tier, str) or not tier:
                raise ConfigError(f"{where}: each key is a tier folder name")
            out[tier] = _tools(tools, f"{where}.{tier}")
        return tuple(out.items())
    return ((None, _tools(value, where)),)


def load_config(path: Path, home: Path, explicit: bool = False) -> Config:
    shown = HomeScrubber(home).path(path)
    if not path.is_file():
        if explicit:
            raise ConfigError(f"config file not found: {shown}")
        return Config(path=path, found=False)
    try:
        text = path.read_text(encoding="utf-8")
    except (OSError, UnicodeDecodeError) as exc:
        raise ConfigError(f"cannot read {shown}: {exc.__class__.__name__}") from None
    try:
        data = yaml.load(text, Loader=_UniqueKeyLoader)  # noqa: S506 - a SafeLoader subclass
    except yaml.YAMLError as exc:
        raise ConfigError(f"{shown} is not valid YAML: {_yaml_problem(exc)}") from None
    except Exception as exc:  # YAML that Python cannot build, such as an impossible date
        raise ConfigError(f"{shown} cannot be read: {exc.__class__.__name__}") from None
    if data is None:
        data = {}
    if not isinstance(data, dict):
        raise ConfigError(f"{shown}: the top level must be a mapping")
    unknown = sorted(str(k) for k in data if k not in TOP_KEYS)
    if unknown:
        raise ConfigError(f"{shown}: unknown key(s) {', '.join(unknown)}; known: {', '.join(TOP_KEYS)}")

    cfg = Config(path=path, found=True)
    for i, item in enumerate(_list(data, "sources")):
        where = f"sources[{i}]"
        if isinstance(item, str):
            cfg.sources.append(Source(_path(item, home, where)))
            continue
        if not isinstance(item, dict):
            raise ConfigError(f"{where}: a path, or a mapping with 'path' and optional 'layout' and 'private'")
        _no_extra(item, ("path", "layout", "private", "reach", "from"), where)
        layout = item.get("layout", "flat")
        if layout not in LAYOUTS:
            raise ConfigError(f"{where}.layout: {layout!r} is not one of {', '.join(LAYOUTS)}")
        private = item.get("private", False)
        if not isinstance(private, bool):
            raise ConfigError(f"{where}.private: true or false")
        cfg.sources.append(Source(_path(item.get("path"), home, where + ".path"), layout, private,
                                  _reach(item.get("reach"), layout, where + ".reach"),
                                  _from(item.get("from"), where + ".from")))
    seen_sources: set[Path] = set()
    for i, src in enumerate(cfg.sources):
        if src.path in seen_sources:
            raise ConfigError(f"sources[{i}]: {HomeScrubber(home).path(src.path)} is listed twice")
        seen_sources.add(src.path)

    for i, item in enumerate(_list(data, "known_forks")):
        where = f"known_forks[{i}]"
        if not isinstance(item, dict):
            raise ConfigError(f"{where}: a mapping with 'path' and 'reason'")
        _no_extra(item, ("path", "reason"), where)
        reason = item.get("reason")
        if not isinstance(reason, str) or not reason.strip():
            raise ConfigError(f"{where}.reason: say why this copy is meant to differ")
        cfg.known_forks.append(KnownFork(_path(item.get("path"), home, where + ".path"), reason.strip()))

    agents = data.get("agents")
    if agents is None:
        agents = {}
    if not isinstance(agents, dict):
        raise ConfigError("agents: a mapping from agent tool id to its settings")
    for tool, item in agents.items():
        where = f"agents.{tool}"
        if tool not in AGENT_TOOL_IDS:
            raise ConfigError(f"{where}: unknown agent tool; known: {', '.join(AGENT_TOOL_IDS)}")
        if item is None:
            item = {}
        if not isinstance(item, dict):
            raise ConfigError(f"{where}: a mapping with 'enabled' and/or 'folders'")
        _no_extra(item, ("enabled", "folders"), where)
        enabled = item.get("enabled", True)
        if not isinstance(enabled, bool):
            raise ConfigError(f"{where}.enabled: true or false")
        folders = None
        if "folders" in item:
            raw = item["folders"]
            if not isinstance(raw, list):
                raise ConfigError(f"{where}.folders: a list of paths")
            folders = tuple(_path(p, home, f"{where}.folders[{j}]") for j, p in enumerate(raw))
        cfg.agents[tool] = AgentOverride(enabled, folders)

    for i, pattern in enumerate(_list(data, "ignore")):
        if not isinstance(pattern, str) or not pattern.strip():
            raise ConfigError(f"ignore[{i}]: a non-empty glob pattern")
        cfg.ignore.append(pattern.strip())

    ui = data.get("ui")
    if ui is None:
        ui = {}
    if not isinstance(ui, dict):
        raise ConfigError("ui: a mapping with 'host', 'port', 'public_url', 'org_login', 'first_account_minutes' and/or "
                          "'mode'")
    _no_extra(ui, UI_KEYS, "ui")
    if "host" in ui:
        if not isinstance(ui["host"], str) or not ui["host"].strip():
            raise ConfigError("ui.host: an address, such as 127.0.0.1 or 0.0.0.0")
        cfg.ui_host = ui["host"].strip()
    if "public_url" in ui:
        cfg.ui_public_url = public_url(ui["public_url"])
    if "org_login" in ui:
        cfg.ui_org_login = org_login(ui["org_login"])
    if "mode" in ui:
        if ui["mode"] not in UI_MODES:
            raise ConfigError("ui.mode: hub (several machines send here) or local (just this machine)")
        cfg.ui_mode = ui["mode"]
    if "first_account_minutes" in ui:
        minutes = ui["first_account_minutes"]
        if isinstance(minutes, bool) or not isinstance(minutes, int) or not 0 <= minutes <= 1440:
            raise ConfigError("ui.first_account_minutes: whole minutes from 0 (off) to 1440")
        cfg.ui_first_account_minutes = minutes
    if "port" in ui:
        port = ui["port"]
        if isinstance(port, bool) or not isinstance(port, int) or not 0 <= port <= 65535:
            raise ConfigError("ui.port: a port number from 0 to 65535")
        cfg.ui_port = port

    usage = data.get("usage")
    if usage is None:
        usage = {}
    if not isinstance(usage, dict):
        raise ConfigError("usage: a mapping with 'window_days'")
    _no_extra(usage, USAGE_KEYS, "usage")
    if "window_days" in usage:
        days = usage["window_days"]
        if isinstance(days, bool) or days not in USAGE_WINDOWS:
            raise ConfigError(f"usage.window_days: one of {', '.join(str(d) for d in USAGE_WINDOWS)}")
        cfg.usage_window_days = days

    hub = data.get("hub")
    if hub is None:
        hub = {}
    if not isinstance(hub, dict):
        raise ConfigError("hub: a mapping with 'send_snags', 'send_skills', 'send_skill_files' and/or 'receive_skills'")
    _no_extra(hub, HUB_KEYS, "hub")
    if "send_snags" in hub:
        if not isinstance(hub["send_snags"], bool):
            raise ConfigError("hub.send_snags: true or false")
        cfg.hub_send_snags = hub["send_snags"]
    if "send_skills" in hub:
        if not isinstance(hub["send_skills"], bool):
            raise ConfigError("hub.send_skills: true or false")
        cfg.hub_send_skills = hub["send_skills"]
    if "send_skill_files" in hub:
        if not isinstance(hub["send_skill_files"], bool):
            raise ConfigError("hub.send_skill_files: true or false")
        cfg.hub_send_skill_files = hub["send_skill_files"]
    if "receive_skills" in hub:
        if not isinstance(hub["receive_skills"], bool):
            raise ConfigError("hub.receive_skills: true or false")
        cfg.hub_receive_skills = hub["receive_skills"]

    scan = data.get("scan")
    if scan is None:
        scan = {}
    if not isinstance(scan, dict):
        raise ConfigError("scan: a mapping with 'min_severity'")
    _no_extra(scan, SCAN_KEYS, "scan")
    if "min_severity" in scan:
        if scan["min_severity"] not in SCAN_SEVERITIES:
            raise ConfigError(f"scan.min_severity: one of {', '.join(SCAN_SEVERITIES)}")
        cfg.scan_min_severity = scan["min_severity"]
    return cfg


def _list(data: dict, key: str) -> list:
    value = data.get(key)
    if value is None:
        return []
    if not isinstance(value, list):
        raise ConfigError(f"{key}: a list")
    return value


def org_login(value: object) -> dict:
    """ui.org_login: the organization's login server (OpenID Connect): issuer (https://), client_id, and roles, which
    group of the token's groups claim gets which role. groups_claim and scope are optional. The client secret is never
    in the file: SKILL_HALL_OIDC_SECRET, or a file named by SKILL_HALL_OIDC_SECRET_FILE."""
    if not isinstance(value, dict):
        raise ConfigError("ui.org_login: a mapping with issuer, client_id and roles")
    _no_extra(value, ORG_LOGIN_KEYS, "ui.org_login")
    issuer = value.get("issuer")
    if not isinstance(issuer, str) or not re.fullmatch(r"https://[^\s/?#@]+(/[^\s?#]*)?", issuer.strip()):
        raise ConfigError("ui.org_login.issuer: the login server's https:// address, as its "
                          "/.well-known/openid-configuration names it")
    client = value.get("client_id")
    if not isinstance(client, str) or not client.strip():
        raise ConfigError("ui.org_login.client_id: the id the login server gave skill-hall")
    roles = value.get("roles")
    if (not isinstance(roles, dict) or not roles
            or not all(isinstance(g, str) and g.strip() and r in ROLES for g, r in roles.items())):
        raise ConfigError("ui.org_login.roles: each group the login server sends, with its role here: "
                          "reader, editor or admin")
    if len({g.strip() for g in roles}) != len(roles):
        raise ConfigError("ui.org_login.roles: each group once")
    out = {"issuer": issuer.strip(), "client_id": client.strip(), "roles": {g.strip(): r for g, r in roles.items()}}
    for key in ("groups_claim", "scope"):
        if key in value:
            if not isinstance(value[key], str) or not value[key].strip():
                raise ConfigError(f"ui.org_login.{key}: a non-empty string")
            out[key] = value[key].strip()
    if "scope" in out and "openid" not in out["scope"].split():
        raise ConfigError("ui.org_login.scope: it holds openid, or the login server sends no ID token")
    return out


def public_url(value: object) -> str:
    """ui.public_url: the address people open the page at, as the browser shows it: https://host[:port], or
    http://localhost[:port] to try passkeys on this machine. A passkey belongs to the host name, so the host is a
    domain name (written as the browser writes it: lower case, IDNA for other scripts), never an IP address, and the
    default port is left out as the browser leaves it out. No path, query or fragment."""
    import ipaddress
    from urllib.parse import urlsplit
    refused = ConfigError("ui.public_url: the https:// address people open, such as https://skills.example.com "
                          "(or http://localhost:8765 on this machine); a domain name, not an IP address")
    text = value.strip().rstrip("/") if isinstance(value, str) else ""
    if not text or any(c.isspace() or not c.isprintable() or c in "%\\" for c in text):
        raise refused
    try:
        parts = urlsplit(text)
        port = parts.port
    except ValueError:
        raise refused from None
    if (parts.scheme not in ("https", "http") or not parts.hostname or parts.path or parts.query or parts.fragment
            or parts.username is not None or parts.password is not None or "[" in parts.netloc):
        raise refused
    if any(c in parts.hostname for c in "\u00df\u03c2\u200c\u200d"):  # spelled one way by Python's IDNA 2003, another by browsers
        raise refused
    try:
        host = parts.hostname.encode("idna").decode("ascii").lower()
    except UnicodeError:
        raise refused from None
    try:
        is_address = bool(ipaddress.ip_address(host))
    except ValueError:
        is_address = False
    if is_address:  # WebAuthn takes a domain name only
        raise refused
    labels = host.split(".")
    if re.fullmatch(r"[0-9]+|0x[0-9a-f]*", labels[-1]):  # a browser reads 2130706433 or 0x7f.1 as an IP address
        raise refused
    if not all(re.fullmatch(r"[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?", label) for label in labels) or len(host) > 253:
        raise refused
    if parts.scheme == "http" and host != "localhost":
        raise refused
    if port == {"https": 443, "http": 80}[parts.scheme]:
        port = None
    return f"{parts.scheme}://{host}" + (f":{port}" if port else "")


def _no_extra(item: dict, allowed: tuple[str, ...], where: str) -> None:
    extra = sorted(str(k) for k in item if k not in allowed)
    if extra:
        raise ConfigError(f"{where}: unknown key(s) {', '.join(extra)}; known: {', '.join(allowed)}")


def _path(raw: object, home: Path, where: str) -> Path:
    if not isinstance(raw, str) or not raw.strip():
        raise ConfigError(f"{where}: a non-empty path")
    if not encodable(raw):
        raise ConfigError(f"{where}: holds a character no path can hold (NUL, or half of a UTF-16 pair such as \\ud800)")
    path = expand_user_path(raw, home)
    if path is None:
        raise ConfigError(f"{where}: {raw!r} must be absolute or start with ~/")
    return path


def _yaml_problem(exc: yaml.YAMLError) -> str:
    mark = getattr(exc, "problem_mark", None)
    problem = getattr(exc, "problem", None) or exc.__class__.__name__
    if mark is not None:
        return f"{problem} at line {mark.line + 1}, column {mark.column + 1}"
    return str(problem)
