# Contributing to skill-hall

From a clone, `make venv` builds a repo-local `.venv` with the hash-pinned requirements and this
package, and `.venv/bin/skill-hall` runs it. `make ci` builds the same `.venv` (Python 3.11 or newer; PyYAML and argon2-cffi are
the run-time dependencies, installed as hash-pinned wheels), checks that the text reads for an outside reader
(`scripts/check_public_text.py`, a copy of the shared check in
[gh-workflows](https://github.com/Ait0u5hi/gh-workflows), pinned by hash in `scripts/vendored.sha256`), runs every test and runs the installed command. The tests run
the command as a program in a temporary home folder, never the real one. GitHub Actions runs the
same `make ci` on every pull request, then `make dist-check`, which builds the wheel and installs
it on its own. Releases are published from a version tag ([docs/releasing.md](../docs/releasing.md)). `make ci` also runs Node's test runner over the web page's
logic (tested with Node 22).

`make e2e`, kept apart from `make ci`, drives Chromium with Playwright against `skill-hall ui` and
against a static export, with axe-core for accessibility; both tools are test-time only and pinned
by hash ([docs/ui.md](../docs/ui.md#tests)).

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

To report a security problem, see [SECURITY.md](SECURITY.md). Licensed under the Apache License
2.0 (see [LICENSE](../LICENSE) and [NOTICE](../NOTICE)).
