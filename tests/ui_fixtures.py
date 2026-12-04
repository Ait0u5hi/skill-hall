"""A home folder for the web view's tests and the end-to-end run.

It holds every finding kind (a duplicate in Claude Code, a fork with a diff, a parse error, a missing source), one
folder that five agent tools reach through links, a skill whose name, description and body are hostile markup, a
skill named __proto__, a skill whose SKILL.md is a link to a file outside its folder (its description and text are
withheld from the page), and optionally enough small skills to fill two pages of the list.
"""

from __future__ import annotations

import json

HOSTILE_NAME = "<img src=x onerror=alert(1)><script>alert(2)</script>"
HOSTILE_DESCRIPTION = '<a href="javascript:alert(3)">click</a> <b onmouseover="alert(4)">bold</b>'
HOSTILE_BODY = ('<script>alert(5)</script>\n<iframe srcdoc="<script>alert(6)</script>"></iframe>\n'
                "[a link](javascript:alert(7))\n<svg onload=alert(8)></svg>\n")
PROTO_NAME = "__proto__"
WITHHELD_NAME = "pulled"
PRIVATE_TEXT = "PRIVATE-7c1e: text from a file outside the skill's folder"
TEAM = "team/skills"
# Long enough that a select listing it, or a path shown in full, cannot fit a 390 px screen on one line.
FORKS = "forks/a-folder-name-long-enough-that-a-phone-screen-cannot-show-it-whole"
LONG_SOURCE = "projects/another-team-with-a-long-folder-name/and-a-second-long-level/skills"


def build(h, bulk: int = 0) -> dict:
    """Make the tree and its configuration in the Home h; returns the names the tests look for."""
    h.skill(TEAM, "alpha", body="Step one.\nStep two.\nStep three.\n")
    h.skill(TEAM, "beta")
    h.skill(TEAM, "hostile", body=HOSTILE_BODY,
            frontmatter=f"name: {json.dumps(HOSTILE_NAME)}\ndescription: {json.dumps(HOSTILE_DESCRIPTION)}\n")
    h.skill(TEAM, PROTO_NAME, description="A skill named like the prototype of every script object.")
    h.skill(TEAM, "broken", frontmatter="name: broken\ndescription: Triggers: one: two\n")
    private = h.home / "private"
    private.mkdir()
    (private / "pulled.md").write_text(f"---\nname: {WITHHELD_NAME}\ndescription: {json.dumps(PRIVATE_TEXT)}\n---\n\n"
                                       f"{PRIVATE_TEXT}\n", encoding="utf-8")
    (h.home / TEAM / WITHHELD_NAME).mkdir()
    (h.home / TEAM / WITHHELD_NAME / "SKILL.md").symlink_to("../../../private/pulled.md")
    for i in range(bulk):
        h.skill(TEAM, f"bulk-{i:03d}", description=f"Filler skill number {i} for the second page.")
    h.skill("lib/skills/core", "gamma", description="Reached by five agent tools through one folder.")
    h.skill("lib/skills/domain", "delta")

    h.skill(LONG_SOURCE, "epsilon")
    fork = h.copy(h.home / TEAM / "alpha", f"{FORKS}/alpha")
    (fork / "SKILL.md").write_text("---\nname: alpha\ndescription: Helps with alpha work.\n---\n\n"
                                   "Step one.\nStep two, changed.\nStep three.\nStep four.\n", encoding="utf-8")
    h.link(".claude/skills/alpha", fork)
    h.link(".claude/skills/beta", h.home / TEAM / "beta")
    h.link(".claude/skills/gamma", h.home / "lib/skills/core/gamma")
    h.link(".agents/skills/gamma", h.home / ".claude/skills/gamma")
    h.link(".claude/skills/hostile", h.home / TEAM / "hostile")
    h.plugin("kit", "market", {"beta": None})
    h.config({"sources": [f"~/{TEAM}", {"path": "~/lib/skills", "layout": "tiers"}, "~/missing/skills", f"~/{LONG_SOURCE}"]})
    return {"fork": "alpha", "duplicate": "beta", "parse": "broken", "shared": "gamma", "hostile": HOSTILE_NAME,
            "proto": PROTO_NAME, "withheld": WITHHELD_NAME}
