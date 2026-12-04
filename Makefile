# skill-hall: the one task surface. `make ci` is what CI runs, and what to run before a change.
SHELL := /bin/bash
.SHELLFLAGS := -eu -o pipefail -c
.DEFAULT_GOAL := ci
PYTHON ?= python3

.PHONY: ci adrs public selftest

ci: adrs public selftest
	@echo "ci: every check passed"

# Every decision record has its required sections, judges at least two options against every
# criterion, and gives no convenience reason (scripts/check_adrs.py).
adrs:
	$(PYTHON) scripts/check_adrs.py docs/adr

# Text is written for an outside reader: no internal-voice phrases, private-library ids, work-card
# ids or files outside the public allowlist, in the tree or in the change's commit messages
# (scripts/check_public_text.py).
public:
	$(PYTHON) scripts/check_public_text.py .

selftest:
	$(PYTHON) -m unittest discover -s tests -p 'test_*.py' -v
