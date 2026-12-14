# Fixture skills

Test fixtures for `skill-hall check`: one skill per tier, laid out as in a library made by `skill-hall init`
(`<tier>/<name>/SKILL.md`, eval files in `<tier>/<name>/evals/`). The tests in `tests/test_library.py` copy them and
plant one fault at a time.

They give an agent no instructions; never install them.
