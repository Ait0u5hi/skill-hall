---
name: fixture-vendor
description: Test fixture for this repository's own checks, showing a vendor skill kept as received, with its origin recorded. It gives an agent no instructions, so never install it.
license: Apache-2.0
metadata:
  version: "0.1.0"
  author: fixture
  status: stable
  tags: fixture, ci
  origin: https://example.invalid/skills/fixture-vendor
  origin-revision: 0000000000000000000000000000000000000000
---

# fixture-vendor

A test fixture for `make ci`. It gives the layout check, the reference validator and the
frozen-evaluator rule a skill to read. It is not a real skill.
