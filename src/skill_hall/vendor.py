"""`skill-hall usage pull`: per-skill usage counted by the agent vendors themselves, kept as daily totals.

Two sources:

- claude: the Claude Enterprise Analytics API, `GET /v1/organizations/analytics/skills?date=DAY`, with an API key
  that has the read:analytics scope. Per skill: invocations, distinct users, sessions and conversations it was used in.
- copilot: the GitHub Copilot usage metrics API, `GET /orgs/ORG/copilot/metrics/reports/organization-1-day?day=DAY`,
  which answers with signed links to NDJSON files; each record's `totals_by_skill` lists up to 25 skills by
  interaction count, the rest folded into a trailing "other" entry.

Only organization totals are asked for: never per-person rows (no `group_by[]=user_id`, no users-1-day report). One
file per source and day, `vendor/SOURCE/DAY.json` in the state folder, replaced when the day is pulled again, holding
skill names and counts and nothing else. The key or token is read from the environment for the one run and never
written. It is sent only to the vendor's API host; a Copilot download link is fetched without it (the link is signed),
and redirects never carry it.
"""

from __future__ import annotations

import json
import os
import re
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request
from dataclasses import dataclass
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Callable, Iterable, Iterator, Mapping

from . import __version__

VENDOR_SCHEMA = "vendor-usage/0"
SOURCES = ("claude", "copilot")
CLAUDE_API = "https://api.anthropic.com/v1/organizations/analytics/skills"
CLAUDE_VERSION = "2026-10-21"  # the anthropic-version the Analytics API reference shows
CLAUDE_KEY_ENV = "ANTHROPIC_ANALYTICS_KEY"
CLAUDE_FIRST_DAY = date(2026, 1, 1)  # the API has nothing before this day
GITHUB_API = "https://api.github.com"
GITHUB_VERSION = "2026-03-10"
GITHUB_TOKEN_ENVS = ("GITHUB_TOKEN", "GH_TOKEN")
MAX_DAYS = 90
MAX_PAGES = 50  # 50 pages of 1000 skills: far more than any organization has; a longer chain is a broken cursor
MAX_BODY = 64 * 1024 * 1024
_NAME = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._:\-]{0,127}$")  # what usage.py accepts as a skill name
_ORG = re.compile(r"^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$")
OTHER = ("other", "custom")  # Copilot's buckets for names it does not report

Fetch = Callable[[str, Mapping[str, str]], tuple[int, bytes]]


class VendorError(Exception):
    """A pull that cannot go on: no key, a refused key, an answer that is not what the API documents."""


class VendorUsageError(VendorError):
    """A pull asked for wrongly: an unknown source, days out of range, a missing or malformed --org."""


class _NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):  # noqa: D401 - urllib's signature
        return None  # a redirect is an error here: it would take the request somewhere this module did not choose


DOWNLOAD_REDIRECTS = 3


def http_fetch(url: str, headers: Mapping[str, str]) -> tuple[int, bytes]:
    """GET over HTTPS; the status and at most MAX_BODY bytes. A request that carries headers of its own (a key) follows
    no redirect; one with none (a signed download link) follows up to DOWNLOAD_REDIRECTS, each to https only, still
    with no key."""
    for _ in range(DOWNLOAD_REDIRECTS + 1):
        status, body, location = _get(url, headers)
        if status not in (301, 302, 303, 307, 308) or headers or not location:
            return status, body
        url = urllib.parse.urljoin(url, location)
    return status, body


def _get(url: str, headers: Mapping[str, str]) -> tuple[int, bytes, str | None]:
    if urllib.parse.urlsplit(url).scheme != "https":
        raise VendorError(f"refusing a link that is not https: {urllib.parse.urlsplit(url).netloc or url[:40]}")
    req = urllib.request.Request(url, headers={"User-Agent": f"skill-hall/{__version__}", **headers}, method="GET")
    opener = urllib.request.build_opener(_NoRedirect)
    try:
        with opener.open(req, timeout=60) as resp:
            body = resp.read(MAX_BODY + 1)
            if len(body) > MAX_BODY:
                raise VendorError(f"an answer from {urllib.parse.urlsplit(url).netloc} is larger than {MAX_BODY} bytes")
            return resp.status, body, None
    except urllib.error.HTTPError as exc:
        return exc.code, exc.read(4096) if exc.fp else b"", exc.headers.get("Location") if exc.headers else None
    except (urllib.error.URLError, TimeoutError, OSError) as exc:
        reason = getattr(exc, "reason", exc)
        raise VendorError(f"cannot reach {urllib.parse.urlsplit(url).netloc}: {reason}") from None


def vendor_dir(state: Path) -> Path:
    return state / "vendor"


def _count(value: object) -> int | None:
    return value if isinstance(value, int) and not isinstance(value, bool) and value >= 0 else None


def _add(a: int | None, b: int | None) -> int | None:
    return b if a is None else a if b is None else a + b


def _days(days: int, today: date, lag: int) -> list[date]:
    """The `days` whole UTC days that end `lag` days before today, oldest first."""
    last = today - timedelta(days=lag)
    return [last - timedelta(days=n) for n in range(days - 1, -1, -1)]


def _json(status: int, body: bytes, what: str) -> dict:
    try:
        data = json.loads(body.decode("utf-8"))
    except (UnicodeDecodeError, ValueError):
        raise VendorError(f"{what}: the answer (HTTP {status}) is not JSON") from None
    if not isinstance(data, dict):
        raise VendorError(f"{what}: the answer is not a JSON object")
    return data


def _refused(status: int, what: str, hint: str) -> VendorError:
    if status in (401, 403):
        return VendorError(f"{what}: HTTP {status}, the key was refused. {hint}")
    if status == 404:
        return VendorError(f"{what}: HTTP 404. {hint}")
    return VendorError(f"{what}: HTTP {status}")


# Claude

CLAUDE_HINT = (f"Use an API key with the read:analytics scope (Claude Enterprise), in {CLAUDE_KEY_ENV}.")


RETRIES = 3
RETRY_WAIT_S = 20  # the Analytics API allows about 60 requests a minute; a 429 or 503 waits this long, then tries again


def _retrying(fetch: Fetch, url: str, headers: Mapping[str, str], sleep: Callable[[float], None]) -> tuple[int, bytes]:
    for attempt in range(RETRIES + 1):
        status, body = fetch(url, headers)
        if status not in (429, 503) or attempt == RETRIES:
            return status, body
        sleep(RETRY_WAIT_S)
    return status, body


def pull_claude_day(day: date, key: str, fetch: Fetch = http_fetch,
                    sleep: Callable[[float], None] = time.sleep) -> dict:
    """One day of the organization's per-skill totals: every page, organization-wide, never per person."""
    skills: dict[str, dict] = {}
    dropped = 0
    page = None
    for _ in range(MAX_PAGES):
        query = [("date", day.isoformat()), ("limit", "1000"), ("order_by", "skill_name")]
        if page:
            query.append(("page", page))
        # The API reference shows a bearer token and the admin docs an x-api-key header: send the key in both,
        # to the one host, which reads whichever it takes.
        status, body = _retrying(fetch, f"{CLAUDE_API}?{urllib.parse.urlencode(query)}",
                                 {"x-api-key": key, "Authorization": f"Bearer {key}",
                                  "anthropic-version": CLAUDE_VERSION, "Accept": "application/json"}, sleep)
        if status != 200:
            raise _refused(status, f"claude {day}", CLAUDE_HINT)
        data = _json(status, body, f"claude {day}")
        rows = data.get("data")
        if not isinstance(rows, list):
            raise VendorError(f"claude {day}: the answer has no data list")
        for row in rows:
            if not isinstance(row, dict):
                continue
            name = row.get("skill_name")
            if not isinstance(name, str) or not _NAME.match(name):
                dropped += _count(row.get("invocation_count")) or 0
                continue
            sessions = None
            for block in ("claude_code_metrics", "cowork_metrics"):
                m = row.get(block)
                if isinstance(m, dict):
                    sessions = _add(sessions, _count(m.get("distinct_session_skill_used_count")))
            chat = row.get("chat_metrics")
            conversations = _count(chat.get("distinct_conversation_skill_used_count")) if isinstance(chat, dict) \
                else None
            cell = skills.setdefault(name, {"invocations": None, "users": None, "sessions": None,
                                            "conversations": None})
            cell["invocations"] = _add(cell["invocations"], _count(row.get("invocation_count")))
            cell["users"] = _add(cell["users"], _count(row.get("distinct_user_count")))
            cell["sessions"] = _add(cell["sessions"], sessions)
            cell["conversations"] = _add(cell["conversations"], conversations)
        page = data.get("next_page")
        if not page:
            break
        if not isinstance(page, str):
            raise VendorError(f"claude {day}: next_page is not a string")
    else:
        raise VendorError(f"claude {day}: more than {MAX_PAGES} pages")
    return {"skills": skills, "other": dropped, "complete": True}


# Copilot

COPILOT_HINT = ("Use a token that can read the organization's Copilot metrics (a classic token with read:org, or a "
                "fine-grained one with Organization Copilot metrics: read), in GITHUB_TOKEN or GH_TOKEN, and check "
                "that the Copilot usage metrics policy is on.")


def _ndjson(body: bytes) -> Iterator[dict]:
    for line in body.decode("utf-8", errors="replace").splitlines():
        line = line.strip()
        if not line:
            continue
        try:
            rec = json.loads(line)
        except ValueError:
            continue
        if isinstance(rec, dict):
            yield rec


def pull_copilot_day(org: str, day: date, token: str, fetch: Fetch = http_fetch) -> dict | None:
    """One day of the organization report's `totals_by_skill`; None when GitHub has no report for the day yet."""
    what = f"copilot {org} {day}"
    status, body = fetch(f"{GITHUB_API}/orgs/{org}/copilot/metrics/reports/organization-1-day?day={day.isoformat()}",
                         {"Authorization": f"Bearer {token}", "Accept": "application/vnd.github+json",
                          "X-GitHub-Api-Version": GITHUB_VERSION})
    if status == 204:
        return None
    if status != 200:
        raise _refused(status, what, COPILOT_HINT)
    links = _json(status, body, what).get("download_links")
    if not isinstance(links, list) or not all(isinstance(u, str) for u in links):
        raise VendorError(f"{what}: the answer has no download_links list")
    skills: dict[str, dict] = {}
    other = 0
    for link in links:
        status, body = fetch(link, {})  # signed link: no token
        if status != 200:
            raise VendorError(f"{what}: a report file answered HTTP {status}")
        for rec in _ndjson(body):
            totals = rec.get("totals_by_skill")
            if not isinstance(totals, list):
                continue
            for entry in totals:
                if not isinstance(entry, dict):
                    continue
                n = _count(entry.get("interaction_count")) or 0
                name = entry.get("skill")
                if not isinstance(name, str) or name in OTHER or not _NAME.match(name):
                    other += n
                    continue
                cell = skills.setdefault(name, {"interactions": 0})
                cell["interactions"] += n
    # Only the top 25 names come back, so a skill missing from the list is not known to be unused.
    return {"skills": skills, "other": other, "complete": False}


# Files

def write_day(state: Path, source: str, day: date, result: dict, now: datetime) -> Path:
    folder = vendor_dir(state) / source
    folder.mkdir(parents=True, exist_ok=True)
    record = {"schema": VENDOR_SCHEMA, "source": source, "day": day.isoformat(),
              "pulled_at": now.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
              "complete": result["complete"], "other": result["other"],
              "skills": dict(sorted(result["skills"].items()))}
    target = folder / f"{day.isoformat()}.json"
    fd, tmp = tempfile.mkstemp(prefix=f".{target.name}.", dir=folder)
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as fh:
            fh.write(json.dumps(record, indent=1, ensure_ascii=True) + "\n")
        os.chmod(tmp, 0o600)
        os.replace(tmp, target)
    except BaseException:
        if os.path.exists(tmp):
            os.unlink(tmp)
        raise
    return target


_DAY_FILE = re.compile(r"^\d{4}-\d{2}-\d{2}\.json$")


def read_vendor(state: Path) -> Iterator[dict]:
    """Every well-formed day file, any source."""
    for source in SOURCES:
        folder = vendor_dir(state) / source
        if not folder.is_dir():
            continue
        for path in sorted(folder.iterdir()):
            if not _DAY_FILE.match(path.name):
                continue
            try:
                rec = json.loads(path.read_text(encoding="utf-8"))
            except (OSError, ValueError):
                continue
            if (isinstance(rec, dict) and rec.get("schema") == VENDOR_SCHEMA and rec.get("source") == source
                    and rec.get("day") == path.stem and isinstance(rec.get("skills"), dict)):
                yield rec


@dataclass
class PullResult:
    written: list[Path]
    missing: list[date]  # days the vendor had no report for yet


def pull(source: str, state: Path, env: Mapping[str, str], days: int, org: str | None = None,
         today: date | None = None, fetch: Fetch = http_fetch, now: datetime | None = None,
         sleep: Callable[[float], None] = time.sleep) -> PullResult:
    if source not in SOURCES:
        raise VendorUsageError(f"no source {source!r}; sources: {', '.join(SOURCES)}")
    if not 1 <= days <= MAX_DAYS:
        raise VendorUsageError(f"--days must be 1 to {MAX_DAYS}")
    now = now or datetime.now(timezone.utc)
    today = today or now.date()
    written: list[Path] = []
    missing: list[date] = []
    if source == "claude":
        key = env.get(CLAUDE_KEY_ENV, "").strip()
        if not key:
            raise VendorError(f"{CLAUDE_KEY_ENV} is not set. {CLAUDE_HINT}")
        for day in _days(days, today, lag=1):
            if day < CLAUDE_FIRST_DAY:
                continue
            written.append(write_day(state, source, day, pull_claude_day(day, key, fetch, sleep), now))
        return PullResult(written, missing)
    if not org or not _ORG.match(org):
        raise VendorUsageError("copilot needs --org ORG, the GitHub organization's login")
    token = next((env[k].strip() for k in GITHUB_TOKEN_ENVS if env.get(k, "").strip()), "")
    if not token:
        raise VendorError(f"neither GITHUB_TOKEN nor GH_TOKEN is set. {COPILOT_HINT}")
    for day in _days(days, today, lag=1):
        result = pull_copilot_day(org, day, token, fetch)
        if result is None:
            missing.append(day)
            continue
        written.append(write_day(state, source, day, result, now))
    return PullResult(written, missing)


# The scorecard's join

def vendor_cells(records: Iterable[dict], known: set[str], since: date, until: date,
                 match: Callable[[object, set[str]], str | None]) -> tuple[dict[str, dict], dict]:
    """Per catalogued skill, each source's totals over the days in [since, until]; and, per source, what was read.

    Claude lists every skill used that day, so a catalogued skill missing from a pulled day counts as 0. Copilot lists
    only its top 25, so a missing skill stays unmeasured (None) rather than 0. Daily distinct users cannot be added
    across days; the cell keeps the busiest day's count instead."""
    per: dict[str, dict] = {}
    seen: dict[str, dict] = {}
    lo, hi = since.isoformat(), until.isoformat()
    for rec in records:
        day = rec.get("day")
        source = rec.get("source")
        if source not in SOURCES or not isinstance(day, str) or not lo <= day <= hi:
            continue
        info = seen.setdefault(source, {"days": 0, "first_day": day, "last_day": day, "complete": True,
                                        "uncatalogued": 0, "other": 0})
        info["days"] += 1
        info["first_day"] = min(info["first_day"], day)
        info["last_day"] = max(info["last_day"], day)
        info["complete"] = info["complete"] and rec.get("complete") is True
        info["other"] += _count(rec.get("other")) or 0
        for raw, counts in rec["skills"].items():
            if not isinstance(counts, dict):
                continue
            name = match(raw, known)
            amount = _count(counts.get("invocations" if source == "claude" else "interactions")) or 0
            if name is None:
                info["uncatalogued"] += amount
                continue
            cell = per.setdefault(name, {}).setdefault(source, _blank(source))
            cell["days_used"] += 1
            if source == "claude":
                for key in ("invocations", "sessions", "conversations"):
                    cell[key] = _add(cell[key], _count(counts.get(key)))
                users = _count(counts.get("users"))
                if users is not None:
                    cell["peak_daily_users"] = max(cell["peak_daily_users"] or 0, users)
            else:
                cell["interactions"] += amount
    if seen.get("claude", {}).get("complete"):
        for name in known:
            per.setdefault(name, {}).setdefault("claude", _blank("claude"))
    return per, seen


def _blank(source: str) -> dict:
    if source == "claude":
        return {"invocations": 0, "peak_daily_users": 0, "sessions": 0, "conversations": 0, "days_used": 0}
    return {"interactions": 0, "days_used": 0}
