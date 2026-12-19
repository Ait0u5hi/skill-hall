# skill-hall: the one task surface. `make ci` is what CI runs, and what to run before a change.
SHELL := /bin/bash
.SHELLFLAGS := -eu -o pipefail -c
.DEFAULT_GOAL := ci

# Python 3.11 or newer (ADR 0003): the newest one found on PATH unless PYTHON is set.
PYTHON ?= $(firstword $(foreach p,python3.13 python3.12 python3.11,$(shell command -v $(p) 2>/dev/null)) python3)
VENV := .venv
VPY := $(VENV)/bin/python

.PHONY: ci public venv test selftest test-js smoke dist dist-check e2e shots shots-diff readme-shots ui ui-check audit clean

ci: public test test-js smoke
	@echo "ci: every check passed"

# Text is written for an outside reader: no internal-voice phrases, private names, paths or ids,
# internal documents, or files outside .github/public-text-files.txt, in the tree or in the change's
# commits (scripts/check_public_text.py, the shared check from gh-workflows; scripts/vendored.sha256).
public:
	$(PYTHON) scripts/check_public_text.py .

# The repo-local environment: the hash-pinned requirements as wheels, then this package (editable),
# with nothing fetched for the package itself. Rebuilt when either input changes.
venv: $(VENV)/.ready

$(VENV)/.ready: requirements-ci.txt pyproject.toml
	@$(PYTHON) -c 'import sys; sys.exit(0 if sys.version_info >= (3, 11) else "skill-hall needs Python 3.11 or newer: run make with PYTHON=python3.11 (or newer)")'
	rm -rf $(VENV)
	$(PYTHON) -m venv $(VENV)
	$(VPY) -m pip install --quiet --disable-pip-version-check --require-hashes --only-binary=:all: -r requirements-ci.txt
	$(VPY) -m pip install --quiet --disable-pip-version-check --no-deps --no-build-isolation --no-index -e .
	touch $@

# Every test under tests/ (the decision-record checker's and the package's), in the repo's environment,
# one process per module and several at once (scripts/run_tests.py). TEST_JOBS=1 runs them one by one.
TEST_JOBS ?=
test: venv
	$(VPY) scripts/run_tests.py $(if $(TEST_JOBS),-j $(TEST_JOBS))

selftest: test

# The web view's own logic, under Node's built-in test runner (tested with Node 22). Nothing is installed.
test-js:
	node --test tests/js/*.test.mjs

# The React web view (ui/): React and Vite, pinned in ui/package-lock.json, installed with scripts off, built into
# src/skill_hall/web/ as app.js and app.css. The built files are committed so that the package, an sdist and an
# install from git need no Node; ui-check (in CI) builds again and fails when they differ from the commit.
UI_BUILT := src/skill_hall/web/app.js src/skill_hall/web/app.css

ui:
	cd ui && npm ci --ignore-scripts --no-audit --no-fund && npm run build

ui-check: ui
	test -z "$$(git status --porcelain -- $(UI_BUILT))" || { echo "ui-check: the built files differ from ui/src; run make ui and commit them" >&2; exit 1; }

# The installed command answers.
smoke: venv
	$(VENV)/bin/skill-hall --version
	$(VENV)/bin/skill-hall catalog --help > /dev/null
	$(VENV)/bin/skill-hall ui --help > /dev/null
	$(VENV)/bin/skill-hall serve --help > /dev/null
	$(VENV)/bin/skill-hall ui service print > /dev/null
	$(VENV)/bin/skill-hall site --help > /dev/null
	$(VENV)/bin/skill-hall usage --help > /dev/null
	$(VENV)/bin/skill-hall scorecard --help > /dev/null
	$(VENV)/bin/skill-hall eval --help > /dev/null
	$(VENV)/bin/skill-hall init --help > /dev/null
	$(VENV)/bin/skill-hall check --help > /dev/null
	$(VENV)/bin/skill-hall improve propose --help > /dev/null
	$(VENV)/bin/skill-hall improve apply --help > /dev/null
	$(VENV)/bin/skill-hall hub --help > /dev/null
	$(VENV)/bin/skill-hall harvest --help > /dev/null
	$(VENV)/bin/skill-hall snag --help > /dev/null
	$(VENV)/bin/skill-hall snag --print-skill > /dev/null
	echo '{}' | $(VENV)/bin/skill-hall usage hook claude-code

# The release files: a wheel and an sdist in dist/, built by the hash-pinned flit_core in .venv, with nothing
# fetched. The release workflow (.github/workflows/release.yml) builds them this way and publishes what it built.
dist: venv
	rm -rf dist && mkdir dist
	$(VPY) -c 'from flit_core import buildapi as b; print(b.build_sdist("dist")); print(b.build_wheel("dist"))'

# The built wheel installs on its own and answers, as `pipx install skill-hall` would install it: a fresh
# environment outside the repo, PyYAML from the hash-pinned wheels, then only the file in dist/.
DIST_CHECK := build/dist-check
dist-check: dist
	rm -rf $(DIST_CHECK)
	$(PYTHON) -m venv $(DIST_CHECK)
	$(DIST_CHECK)/bin/python -m pip install --quiet --disable-pip-version-check --require-hashes --only-binary=:all: -r requirements-ci.txt
	$(DIST_CHECK)/bin/python -m pip install --quiet --disable-pip-version-check --no-deps --no-index dist/*.whl
	cd /tmp && $(CURDIR)/$(DIST_CHECK)/bin/skill-hall --version
	cd /tmp && $(CURDIR)/$(DIST_CHECK)/bin/skill-hall catalog --help > /dev/null

# End to end, kept out of `make ci`: Playwright drives Chromium against `skill-hall ui` and against the `site`
# export served with no headers, on a fixture home that holds a hostile skill, with axe-core for accessibility.
# Test-time only and never shipped: Playwright goes into a repo-local environment from requirements-e2e.txt
# (pinned by hash), and axe-core's npm tarball into .cache-e2e/, checked against its SHA-256. Chromium comes from
# Playwright's own browser cache; when it is missing, the run says how to fetch it.
E2E_VENV := .venv-e2e
E2E_CACHE := .cache-e2e
AXE_VERSION := 4.14.0
AXE_SHA256 := 2277b0a3ef47af9b52497faa3e71598e86e0a0e5e6eb295207a5657ede4709af
AXE_TGZ := $(E2E_CACHE)/axe-core-$(AXE_VERSION).tgz
AXE_JS := $(E2E_CACHE)/axe-core-$(AXE_VERSION)/axe.min.js

e2e: venv $(E2E_VENV)/.ready $(AXE_JS)
	$(E2E_VENV)/bin/python tests/e2e/e2e_ui.py --skill-hall $(VENV)/bin/skill-hall --axe $(AXE_JS)

# Screenshots of every page and open menu at 390 and 1280 px, in light and dark, on the fixture home (the layers
# stages of make e2e, alone). make shots-diff takes the same pictures of SHOTS_BASE (default origin/main), unpacked
# with git archive into build/shots/base-src and run from there, and writes a review sheet of what changed to
# build/shots/diff/index.html. SHOTS_STRICT=1 fails on any change: for a change meant to look the same.
SHOTS := build/shots
SHOTS_BASE ?= origin/main
SHOTS_STRICT ?=

shots: venv $(E2E_VENV)/.ready
	rm -rf $(SHOTS)/after
	$(E2E_VENV)/bin/python tests/e2e/e2e_ui.py --skill-hall $(VENV)/bin/skill-hall --shots-only --shots-dir $(SHOTS)/after

# The README's screenshots and the repository's social preview, from a made-up demo home (tests/e2e/readme_shots.py),
# never from this machine's own skills. Before committing them, re-encode each picture (256 colours, as the ones in
# docs/assets are) and run the leak gate: random image bytes can read as an address and be refused.
readme-shots: venv $(E2E_VENV)/.ready
	$(E2E_VENV)/bin/python tests/e2e/readme_shots.py --skill-hall $(CURDIR)/$(VENV)/bin/skill-hall --out docs/assets

shots-diff: shots
	rm -rf $(SHOTS)/base-src $(SHOTS)/before && mkdir -p $(SHOTS)/base-src
	git archive $(SHOTS_BASE) src | tar -x -C $(SHOTS)/base-src
	printf '#!/bin/sh\nPYTHONPATH="%s" exec "%s" -m skill_hall "$$@"\n' "$(CURDIR)/$(SHOTS)/base-src/src" "$(CURDIR)/$(VPY)" > $(SHOTS)/base-skill-hall
	chmod +x $(SHOTS)/base-skill-hall
	$(E2E_VENV)/bin/python tests/e2e/e2e_ui.py --skill-hall $(SHOTS)/base-skill-hall --shots-only --shots-dir $(SHOTS)/before
	$(E2E_VENV)/bin/python tests/e2e/shots_diff.py $(SHOTS)/before $(SHOTS)/after --out $(SHOTS)/diff $(if $(SHOTS_STRICT),--fail-on-change)

$(E2E_VENV)/.ready: requirements-e2e.txt
	rm -rf $(E2E_VENV)
	$(PYTHON) -m venv $(E2E_VENV)
	$(E2E_VENV)/bin/python -m pip install --quiet --disable-pip-version-check --require-hashes --only-binary=:all: -r requirements-e2e.txt
	touch $@

$(AXE_JS):
	mkdir -p $(E2E_CACHE)
	curl -fsSL --max-time 120 -o $(AXE_TGZ).part https://registry.npmjs.org/axe-core/-/axe-core-$(AXE_VERSION).tgz
	echo "$(AXE_SHA256)  $(AXE_TGZ).part" | sha256sum --check --quiet
	mv $(AXE_TGZ).part $(AXE_TGZ)
	rm -rf $(E2E_CACHE)/axe-core-$(AXE_VERSION) && mkdir -p $(E2E_CACHE)/axe-core-$(AXE_VERSION)
	tar -xzf $(AXE_TGZ) -C $(E2E_CACHE)/axe-core-$(AXE_VERSION) --strip-components=1 package/axe.min.js package/LICENSE

# Known vulnerabilities in the pinned dependencies: pip-audit over both requirement files (each pin is
# looked up by name and version; nothing is installed), then npm audit over ui/package-lock.json.
# Needs the network, so it is not part of make ci; the Audit workflow runs it weekly and on dependency
# changes. PIP_AUDIT is any command that runs pip-audit (default: uvx, from uv).
PIP_AUDIT ?= uvx pip-audit==2.10.1

audit:
	$(PIP_AUDIT) --disable-pip --require-hashes -r requirements-ci.txt
	$(PIP_AUDIT) --disable-pip --require-hashes -r requirements-e2e.txt
	cd ui && npm audit --audit-level=low

clean:
	rm -rf $(VENV) $(E2E_VENV) $(E2E_CACHE) build dist ui/node_modules
