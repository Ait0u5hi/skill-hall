# skill-hall: the one task surface. `make ci` is what CI runs, and what to run before a change.
SHELL := /bin/bash
.SHELLFLAGS := -eu -o pipefail -c
.DEFAULT_GOAL := ci

# Python 3.11 or newer (ADR 0003): the newest one found on PATH unless PYTHON is set.
PYTHON ?= $(firstword $(foreach p,python3.13 python3.12 python3.11,$(shell command -v $(p) 2>/dev/null)) python3)
VENV := .venv
VPY := $(VENV)/bin/python

.PHONY: ci adrs public venv test selftest smoke clean

ci: adrs public test smoke
	@echo "ci: every check passed"

# Every decision record has its required sections, judges at least two options against every
# criterion, and gives no convenience reason (scripts/check_adrs.py).
adrs:
	$(PYTHON) scripts/check_adrs.py docs/adr

# Text is written for an outside reader: no internal-voice phrases, private-library ids, work-card
# ids or files outside the public allowlist, in the tree or in the change's commits
# (scripts/check_public_text.py).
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

# Every test under tests/ (the decision-record checker's and the package's), in the repo's environment.
test: venv
	$(VPY) -m unittest discover -s tests -p 'test_*.py' -v

selftest: test

# The installed command answers.
smoke: venv
	$(VENV)/bin/skill-hall --version
	$(VENV)/bin/skill-hall catalog --help > /dev/null

clean:
	rm -rf $(VENV) build dist
