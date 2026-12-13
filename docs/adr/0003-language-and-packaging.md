# ADR 0003: Write the CLI in Python 3.11+, standard library first, packaged for `uv tool` and `pipx`

## Status

Proposed 2026-12-01. Accepted when the maintainer merges the change that adds it. Amended
2026-12-13: argon2-cffi is a second run-time dependency, for the web view's page password (see
"Amendment 2026-12-13" below).

## Context

The tool is one command line (`catalog`, `usage`, `scorecard`, `eval`, plus thin calls to the
adopted installer and scanner) and a set of small hook adapters that agent tools run on every
skill call. It must run on arm64 Linux and on macOS (where most users of agent
tools work), and it calls several existing tools.

The languages of the tools it works with (GitHub API, read 2026-12-01): skills-ref, NVIDIA
SkillSpector, Microsoft APM and caliper are Python; Vercel's skills CLI is TypeScript; agnix is
Rust. On the first arm64 Linux machine it was built for (2026-12-01): Python 3.10 (system) and
3.11, Node 22.22.3, and existing helper tools in Python with the standard library and PyYAML.

The project's rule for component choices (2026-12-01): named criteria fixed before scoring, at
least two real alternatives, and what would change the choice; what happens to be installed is
never a reason.

## Criteria

1. **Safety.** Few third-party packages at run time, each pinned; a hook adapter that cannot
   hang or crash an agent session.
2. **arm64 Linux and macOS.** Runs the same on both without per-platform work.
3. **Ecosystem maturity.** Libraries for YAML, JSON, SQLite, git and OpenTelemetry export.
4. **Distribution to users.** How another team installs and updates it.
5. **Upkeep churn.** How often the toolchain and dependencies force changes on us.
6. **Reuse of the adopted tools.** Calling them, and sharing code with existing tooling.
7. **Neutral across agent tools.** Nothing in the language ties the tool to one agent tool.
8. **Privacy.** Nothing in the toolchain sends data anywhere by default.
9. **How well agents write it.** The language the agents that maintain this code write well
   and are checked in every day.

## Options

- **A. Python 3.11+**, standard library first, a console script packaged with `pyproject.toml`.
- **B. TypeScript on Node**, run with `npx`, like Vercel's skills CLI.
- **C. Go**, one static binary per platform.
- **D. Rust**, one static binary per platform, like agnix.

| Criterion | A. Python 3.11+ | B. TypeScript on Node | C. Go | D. Rust |
|---|---|---|---|---|
| 1. Safety | Meets: standard library plus PyYAML at run time, hash-pinned; OpenTelemetry only as an optional extra | Partly: an npm dependency tree, pinned by a lockfile | Meets: few modules, checksummed by `go.sum` | Meets: few crates, pinned by `Cargo.lock` |
| 2. arm64 Linux and macOS | Meets: CPython on both; in use on arm64 Linux today | Meets: Node on both | Meets: cross-compiled binaries | Meets: cross-compiled binaries |
| 3. Ecosystem maturity | Meets: json and sqlite3 in the standard library; PyYAML; the OpenTelemetry Python SDK | Meets | Meets | Meets |
| 4. Distribution | Partly: `uv tool install` or `pipx` from PyPI or git; the user needs a Python | Partly: `npx`; the user needs Node | Meets: one file to download | Meets: one file to download |
| 5. Upkeep churn | Meets: the standard library modules we use are stable across 3.11 to 3.13 | Partly: a compile and bundle toolchain plus Node major versions to track | Meets | Partly: a slower compile loop for small changes |
| 6. Reuse | Meets: skills-ref's validator can run in process, and the other adopted tools are called as programs or read through their output files, as from any language | Partly: the same calls as a subprocess; the in-process validator is lost | Partly: as TypeScript | Partly: as TypeScript |
| 7. Neutral | Meets | Meets | Meets | Meets |
| 8. Privacy | Meets: nothing in CPython sends usage data | Meets for Node itself; whether the CLI sends usage data is our choice (Vercel's skills CLI, the nearest model, "collects anonymous usage data" unless `DISABLE_TELEMETRY=1` or `DO_NOT_TRACK=1` is set, per its README) | Meets: Go's toolchain keeps telemetry on the local computer by default; uploading is opt-in (go.dev/doc/telemetry) | Meets |
| 9. Agents write it | Meets: the agents that maintain this code are checked in Python every day | Meets | Partly: rarely written here | Partly: rarely written here |

## Decision

Option A: Python 3.11 or newer.

- Against Go, the closest option, it is two criteria to one. Python keeps the reference validator
  in process (6) and is the language the maintaining agents are checked in every day (9); Go is
  easier to distribute, one file instead of a Python install (4). Criterion 9 is close to
  familiarity; without it the two are level, one criterion each. Calling the other adopted tools
  works the same from any language, since they run as programs or through their output files, so
  that is not a reason for Python.
- Safety: the standard library first; PyYAML is the one run-time dependency, pinned by hash
  (since 2026-12-13, with argon2-cffi beside it: amendment below).
  OpenTelemetry export is an optional extra (`skill-hall[otel]`).
- 3.11 is the floor because skills-ref 0.1.1 requires it. Tools that need a newer Python (for
  example SkillSpector's prebuilt wheels on 3.12 and 3.13) run as subprocesses in their own
  environments.
- Packaging: `pyproject.toml` with a `skill-hall` console script, installable with `uv tool
  install` or `pipx` from a git URL now, and from PyPI once a release is published.
- Hook adapters are separate small entry points that read the hook input from stdin, write one
  event and exit within a fixed timeout, failing open (ADR 0005).

## Amendment 2026-12-13: argon2-cffi for the page password

`skill-hall ui` keeps a page password as a hash (ADR 0008, amended 2026-12-13). The maintainer chose
to standardize the page's sign-in on agent-workroom's, which keeps an Argon2id hash (the Rust argon2
crate 0.6.0 with its default settings), so that one password file format and one set of rules serve
both tools. Python's standard library has no Argon2: `hashlib` offers scrypt and PBKDF2 only.
Options weighed:

- **Keep scrypt from `hashlib`.** No dependency, but a second format beside agent-workroom's, which
  is what the maintainer asked to end. OWASP's password storage guidance names Argon2id first and
  scrypt as the alternative where Argon2id is not available.
- **argon2-cffi (chosen).** The Argon2 binding the Python Packaging Authority's own projects and
  Django use; MIT; it writes and checks the same PHC string the Rust crate does
  (`$argon2id$v=19$m=19456,t=2,p=1$...`), so a hash made by either tool checks in the other. It
  brings argon2-cffi-bindings (the C reference implementation, built as wheels), cffi and
  pycparser.
- **A pure-Python Argon2.** None is maintained, and pure Python is too slow for the memory-hard
  settings.

Rules that follow:

- `requirements-ci.txt` pins argon2-cffi 25.1.0, argon2-cffi-bindings 25.1.0, cffi 2.1.1 and
  pycparser 3.12 by hash, wheels only, for CPython 3.11-3.13 on Linux x86_64 and aarch64 and
  macOS x86_64 and arm64, as PyYAML is pinned. argon2-cffi-bindings 25.1.0 is the newest with a
  macOS x86_64 wheel (26.2.0 ships arm64 only).
- `pyproject.toml` asks for `argon2-cffi>=25.1.0`.
- Only `skill_hall.server` imports it, and only to hash and check the page password.

Sources read 2026-12-13: PyPI JSON for argon2-cffi 25.1.0, argon2-cffi-bindings 25.1.0 and 26.2.0,
cffi 2.1.1 and pycparser 3.12 (files and requires_dist); the argon2 crate 0.6.0 `src/params.rs`
(DEFAULT_M_COST 19 * 1024, DEFAULT_T_COST 2, DEFAULT_P_COST 1, DEFAULT_OUTPUT_LEN 32);
agent-workroom `crates/workroom/src/password.rs` at e6fa77d; the OWASP Password Storage Cheat Sheet.

## What would change this

- Users without Python ask for the tool: ship a single binary (a frozen Python build first; a Go
  rewrite of the hook adapters if that is not enough).
- The adopted installer turns out to be Vercel's and the tool needs its internals in process:
  revisit B for that part only.
- A hook adapter's start-up time shows up in agent sessions (measured, not assumed): move the
  adapters to a compiled language and keep the rest in Python.

## Sources

- Repository languages and licences, GitHub API, 2026-12-01: agentskills/agentskills,
  NVIDIA/SkillSpector, microsoft/apm, edonadei/caliper (Python); vercel-labs/skills (TypeScript);
  agent-sh/agnix (Rust).
- skills-ref 0.1.1 on PyPI: `requires_python >=3.11`.
- Go telemetry: https://go.dev/doc/telemetry
