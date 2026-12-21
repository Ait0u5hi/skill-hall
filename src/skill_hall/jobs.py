"""The work the web view can start: a rescan of the catalog, and an eval of one skill (ADR 0008's write actions).

A job runs on a thread of the server's own. The page starts one with a POST (server.py says who may) and follows it
with GET /api/jobs. Only these two kinds exist, and an eval's command line is built here from a few checked values:
the page never names a program, a flag or a path that is not an existing `.eval.yaml` file under the home folder. One
eval runs at a time, and so does one rescan. The last JOBS_KEPT jobs are remembered, in memory only.

An eval runs `skill-hall eval` as a child process with its output in a log file in the run's private folder; the page
sees the last lines of it, with the home folder written as ~. Stopping `skill-hall ui` (or its service) stops the
eval with it.
"""

from __future__ import annotations

import os
import re
import subprocess
import threading
import time
from dataclasses import dataclass, field
from pathlib import Path
from typing import Callable

from .paths import HomeScrubber

JOBS_KEPT = 20
LOG_TAIL_LINES = 40
K_RANGE = (3, 20)
# The arms an eval may run: with and without always, the placebo unless left out (`skill-hall eval --no-placebo`).
ARMS = ("with", "without", "placebo")
ARMS_NEEDED = ("with", "without")
_MODEL = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._:@/\[\]\-]{0,99}$")
_SKILL = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._:\-]{0,127}$")
SPEC_SUFFIX = ".eval.yaml"


class JobRefused(Exception):
    """A start the runner turns down: an HTTP status and the reason the page shows."""

    def __init__(self, status: int, reason: str, job: int | None = None) -> None:
        super().__init__(reason)
        self.status = status
        self.reason = reason
        self.job = job  # the running job's id, on a 409


@dataclass
class Job:
    id: int
    kind: str  # "rescan" or "eval"
    state: str = "queued"  # queued, running, done, failed
    started: float | None = None
    ended: float | None = None
    summary: str = ""
    detail: dict = field(default_factory=dict)
    log: Path | None = None

    def view(self, scrub: HomeScrubber, tail: bool = False) -> dict:
        out = {"id": self.id, "kind": self.kind, "state": self.state, "started": _iso(self.started),
               "ended": _iso(self.ended), "summary": scrub.text(self.summary), "detail": self.detail}
        if self.kind == "eval":
            out["spec"], out["skill"] = self.detail.get("spec"), self.detail.get("skill")
        if tail:
            out["log_tail"] = _tail(self.log, scrub)
        return out


def _iso(at: float | None) -> str | None:
    return None if at is None else time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime(at))


def _tail(path: Path | None, scrub: HomeScrubber) -> list[str]:
    if path is None:
        return []
    try:
        with path.open("rb") as f:
            f.seek(0, os.SEEK_END)
            f.seek(max(0, f.tell() - 64 * 1024))
            lines = f.read().decode("utf-8", "replace").splitlines()
    except OSError:
        return []
    return [scrub.text(line) for line in lines[-LOG_TAIL_LINES:]]


def eval_argv(command: list[str], given: dict, home: Path, skills: set[str]) -> tuple[list[str], dict]:
    """The `skill-hall eval` command line for a request from the page, and the checked values to show; JobRefused (400)
    names the first value that is not acceptable. command is how to reach this install."""
    unknown = set(given) - {"spec", "skill", "k", "model", "judge_model", "arms"}
    if unknown:
        raise JobRefused(400, f"not a field of an eval: {', '.join(sorted(unknown))}")
    raw = given.get("spec")
    if not isinstance(raw, str) or not raw.strip() or "\x00" in raw:
        raise JobRefused(400, "spec: give the path of a caliper spec file (.eval.yaml)")
    raw = raw.strip()
    path = Path(home / raw[2:] if raw.startswith("~/") else raw)
    if not path.is_absolute():
        raise JobRefused(400, "spec: give a full path, or one that starts with ~/")
    try:
        spec = path.resolve(strict=True)
    except (OSError, RuntimeError):
        raise JobRefused(400, "spec: there is no file there") from None
    if not spec.name.endswith(SPEC_SUFFIX) or not spec.is_file():
        raise JobRefused(400, f"spec: the file must be a caliper spec whose name ends in {SPEC_SUFFIX}")
    try:
        spec.relative_to(home.resolve())
    except ValueError:
        raise JobRefused(400, "spec: the file must be under your home folder") from None
    argv = list(command) + ["eval"]
    shown: dict = {"spec": HomeScrubber(home).path(spec)}
    skill = given.get("skill")
    if skill not in (None, ""):
        if not isinstance(skill, str) or not _SKILL.match(skill) or skill not in skills:
            raise JobRefused(400, "skill: not a skill in the catalog")
        argv += ["--skill", skill]
        shown["skill"] = skill
    k = given.get("k", K_RANGE[0])
    if isinstance(k, str) and k.isdigit():
        k = int(k)
    if not isinstance(k, int) or isinstance(k, bool) or not K_RANGE[0] <= k <= K_RANGE[1]:
        raise JobRefused(400, f"k: a whole number from {K_RANGE[0]} to {K_RANGE[1]}")
    argv += ["--k", str(k)]
    shown["k"] = k
    for name, flag in (("model", "--model"), ("judge_model", "--judge-model")):
        value = given.get(name)
        if value in (None, ""):
            continue
        if not isinstance(value, str) or not _MODEL.match(value):
            raise JobRefused(400, f"{name}: letters, digits and . _ : @ / - only, at most 100")
        argv += [flag, value]
        shown[name] = value
    arms = given.get("arms", list(ARMS))
    if not isinstance(arms, list) or not all(isinstance(a, str) for a in arms) or len(set(arms)) != len(arms) \
            or set(arms) - set(ARMS) or not set(ARMS_NEEDED) <= set(arms):
        raise JobRefused(400, "arms: a list of with, without and placebo, without repeats; with and without are "
                              "always run")
    if "placebo" not in arms:
        argv += ["--no-placebo"]
    shown["arms"] = [a for a in ARMS if a in arms]
    argv += ["--", str(spec)]
    return argv, shown


RESCAN_DELAY = 30.0  # seconds a hub waits after a machine's events before rescanning, so a burst costs one rescan


class Jobs:
    """Starts and remembers jobs. rescan is a function that rebuilds the page's files and returns a one-line
    summary; run_eval_process starts the eval's child process (a stand-in in tests)."""

    def __init__(self, home: Path, log_dir: Path, rescan: Callable[[], str], command: list[str],
                 skills: Callable[[], set[str]], clock=time.time,
                 popen: Callable[..., subprocess.Popen] = subprocess.Popen,
                 act: Callable[[str, dict], dict] | None = None) -> None:
        self.home = home
        self.act_fn = act
        self.scrub = HomeScrubber(home)
        self.log_dir = log_dir
        self.rescan_fn = rescan
        self.command = command
        self.skills = skills
        self.clock = clock
        self.popen = popen
        self.lock = threading.Lock()
        self.jobs: list[Job] = []
        self.next_id = 1
        self.soon: threading.Timer | None = None  # the rescan rescan_soon has waiting

    def _new(self, kind: str, detail: dict) -> Job:
        busy = [j for j in self.jobs if j.kind == kind and j.state in ("queued", "running")]
        if busy:
            what = "an eval" if kind == "eval" else "a rescan"
            raise JobRefused(409, f"{what} is running already (job {busy[0].id}): wait for it to end", busy[0].id)
        job = Job(self.next_id, kind, detail=detail)
        self.next_id += 1
        self.jobs.append(job)
        del self.jobs[:-JOBS_KEPT]
        return job

    def start_rescan(self) -> Job:
        with self.lock:
            job = self._new("rescan", {})
        threading.Thread(target=self._run_rescan, args=(job,), daemon=True).start()
        return job

    def rescan_soon(self, delay: float = RESCAN_DELAY) -> None:
        """Rescan in delay seconds, once however often it is asked in between: a hub calls this when a machine's
        events arrive, so the page shows them on its next load without a restart. A rescan already running is waited
        for, so events that came in during it are read too."""
        with self.lock:
            if self.soon is not None:
                return
            self.soon = threading.Timer(delay, self._rescan_now, args=(delay,))
            self.soon.daemon = True
            self.soon.start()

    def _rescan_now(self, delay: float) -> None:
        with self.lock:
            self.soon = None
        try:
            self.start_rescan()
        except JobRefused:
            self.rescan_soon(delay)

    def start_eval(self, given: dict) -> Job:
        argv, shown = eval_argv(self.command, given, self.home, self.skills())
        with self.lock:
            job = self._new("eval", shown)
        job.log = self.log_dir / f"eval-{job.id}.log"
        threading.Thread(target=self._run_eval, args=(job, argv), daemon=True).start()
        return job

    def _run_rescan(self, job: Job) -> None:
        job.state, job.started = "running", self.clock()
        try:
            job.summary = self.rescan_fn()
            job.state = "done"
        except Exception as exc:  # noqa: BLE001 - any failure is the job's, shown on the page
            job.summary, job.state = f"the rescan failed: {exc}", "failed"
        job.ended = self.clock()

    def _run_eval(self, job: Job, argv: list[str]) -> None:
        job.state, job.started = "running", self.clock()
        try:
            self.log_dir.mkdir(parents=True, exist_ok=True)
            fd = os.open(job.log, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
            with os.fdopen(fd, "wb") as log:
                child = self.popen(argv, stdin=subprocess.DEVNULL, stdout=log, stderr=subprocess.STDOUT,
                                   cwd=str(self.home), start_new_session=False, close_fds=True)
                code = child.wait()
        except OSError as exc:
            job.summary, job.state, job.ended = f"the eval could not start: {exc.strerror or exc}", "failed", \
                self.clock()
            return
        lines = _tail(job.log, self.scrub)
        last = next((line for line in reversed(lines) if line.strip()), "")
        job.state = "done" if code == 0 else "failed"
        job.summary = last if code == 0 else f"exit {code}: {last}"
        job.ended = self.clock()
        try:
            self.rescan_fn()  # the page then shows the new record
        except Exception:  # noqa: BLE001 - the eval's own result stands
            pass

    def act(self, path: str, given: dict) -> dict:
        """One of the page's quick changes, done at once (not a job): revoke a hub machine, or apply an accepted
        proposal. act_fn (from the caller) does it and returns what to answer; JobRefused names why not."""
        if self.act_fn is None:
            raise JobRefused(503, "this server makes no changes")
        answer = self.act_fn(path, given)
        if answer.pop("rescan", False):  # the page's files must show the change
            try:
                answer["job"] = self.get(self.start_rescan().id)
            except JobRefused as busy:
                answer["job"] = self.get(busy.job) if busy.job is not None else None
                self.rescan_soon(2)  # once the running one ends, so the change is read without anyone asking
                answer["note"] = "a rescan was already running: another follows it, to show the change"
        return answer

    def list(self) -> list[dict]:
        with self.lock:
            return [j.view(self.scrub) for j in reversed(self.jobs)]

    def get(self, job_id: int) -> dict | None:
        with self.lock:
            found = next((j for j in self.jobs if j.id == job_id), None)
        return None if found is None else found.view(self.scrub, tail=True)
