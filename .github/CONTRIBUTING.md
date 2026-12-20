# Contributing to skill-hall

Thanks for contributing. This repo follows the shared
[Ait0u5hi contribution standard](https://github.com/Ait0u5hi/gh-workflows/blob/main/docs/CONTRIBUTION-STANDARD.md):
Conventional Commits, one concern per PR, SHA-pinned Actions, cross-platform Python, contributor attribution, and the
verification bar. **Read that first.** What follows is only what differs here.

## What this repo is

skill-hall measures agent skills on one machine or for a team: a catalog of every skill an agent tool loads, usage and
cost per skill, and blind with/without tests. It does not install or distribute skills as files, and it never records
prompt text. An idea that measures, compares or safely shares skills belongs here; a skill installer or a hosted
service does not.

## Setup

```bash
git clone https://github.com/Ait0u5hi/skill-hall && cd skill-hall
make venv                      # repo-local .venv with the hash-pinned requirements; .venv/bin/skill-hall runs it
```

## Build and test

```bash
make ci                        # must be green before you open a PR
```

### What the checks do

From a clone, `make venv` builds a repo-local `.venv` with the hash-pinned requirements and this
package, and `.venv/bin/skill-hall` runs it. `make ci` builds the same `.venv` (Python 3.11 or newer; PyYAML and argon2-cffi are
the run-time dependencies, installed as hash-pinned wheels), checks that the text reads for an outside reader
(`scripts/check_public_text.py`, a copy of the shared check in
[gh-workflows](https://github.com/Ait0u5hi/gh-workflows), pinned by hash in `scripts/vendored.sha256`), runs every test and runs the installed command. The tests run
the command as a program in a temporary home folder, never the real one. GitHub Actions runs the
same `make ci` on every pull request, then `make dist-check`, which builds the wheel and installs
it on its own. Releases are published from a version tag ([docs/releasing.md](https://github.com/Ait0u5hi/skill-hall/blob/main/docs/releasing.md)). `make ci` also runs Node's test runner over the web page's
logic (tested with Node 22).

`make e2e`, kept apart from `make ci`, drives Chromium with Playwright against `skill-hall ui` and
against a static export, with axe-core for accessibility; both tools are test-time only and pinned
by hash ([docs/ui.md](https://github.com/Ait0u5hi/skill-hall/blob/main/docs/ui.md#tests)).

`make audit`, also kept apart because it needs the network, runs pip-audit over both requirement
files and npm audit over `ui/package-lock.json`. The Audit workflow runs it every Monday and on any
pull request that changes a dependency file. Dependencies move by hand, after review: Dependabot
only proposes GitHub Actions updates (`.github/dependabot.yml`).

This repository is public from its first commit, so every push is checked first. To run the same
checks on your pushes, opt in to the versioned pre-push hook, which runs the public-text check and a
leak gate over the commits being pushed. Skip this if your git already has a global hooks folder
(`git config --global core.hooksPath` prints one): the first line would turn it off in this clone.

```
git config core.hooksPath .githooks
git config leakgate.path /path/to/leak-gate.sh
git config publictext.names none
```

The public-text check also refuses names from a maintainer's private list, which stays outside the
repository. Without a list, `none` says so; CI reads the list from the secret `PRIVATE_NAMES`.

## Reporting a security issue

Do not open a public issue: see [SECURITY.md](https://github.com/Ait0u5hi/skill-hall/blob/main/.github/SECURITY.md).

## Code of conduct

By participating you agree to the [Code of Conduct](https://github.com/Ait0u5hi/skill-hall/blob/main/.github/CODE_OF_CONDUCT.md).

Licensed under the Apache License 2.0 (see [LICENSE](https://github.com/Ait0u5hi/skill-hall/blob/main/LICENSE) and [NOTICE](https://github.com/Ait0u5hi/skill-hall/blob/main/NOTICE)).
