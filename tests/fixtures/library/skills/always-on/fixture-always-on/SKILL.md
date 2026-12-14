---
name: fixture-always-on
description: Test fixture for this repository's own checks, showing an always-on skill with eval rows. It gives an agent no instructions, so never install it.
license: Apache-2.0
metadata:
  version: "0.1.0"
  author: fixture
  status: stable
  tags: fixture, ci
---

# fixture-always-on

A test fixture for `make ci`. It gives the layout check, the reference validator and the
frozen-evaluator rule a skill to read. It is not a real skill.
