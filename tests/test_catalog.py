"""`skill-hall catalog`, run as a program in a throwaway home folder (never the real one).

Each test builds a small tree of skill folders, runs the command and reads the catalog.json it writes. On a tree
without the package these tests fail on their assertions (the command exits non-zero and writes nothing).
"""

from __future__ import annotations

import math
import re
import time
import unittest

from catalog_fixtures import Home, findings, instance_at


def tokens(n: int) -> int:
    return math.ceil(n / 4)


class Base(unittest.TestCase):
    def setUp(self) -> None:
        self.h = Home(self)

    def ran(self, done, code: int = 0) -> None:
        self.assertEqual(done.returncode, code, f"exit {done.returncode}\nstdout:\n{done.stdout}\nstderr:\n{done.stderr}")

    def catalog(self, *extra: str, code: int = 0) -> dict:
        """Run the catalog, check its exit code, and return catalog.json, which every run (pass or fail) must write."""
        self.done, data = self.h.catalog(*extra)
        self.ran(self.done, code)
        self.assertIsNotNone(data, "catalog.json was not written")
        return data

    def shared_layout(self) -> None:
        """A source folder with alpha and beta; ~/.claude/skills/alpha links to the source, and ~/.agents/skills/alpha
        links to ~/.claude/skills/alpha (two hops), as an install script lays them out."""
        h = self.h
        self.alpha = h.skill("src/skills", "alpha")
        self.beta = h.skill("src/skills", "beta")
        h.link(".claude/skills/alpha", self.alpha)
        h.link(".agents/skills/alpha", h.home / ".claude" / "skills" / "alpha")
        h.config({"sources": ["~/src/skills"]})


class CommandLine(Base):
    def test_version_and_catalog_help(self):
        done = self.h.run("--version")
        self.ran(done)
        self.assertRegex(done.stdout, r"^skill-hall \d")
        self.ran(self.h.run("catalog", "--help"))

    def test_usage_errors_exit_2(self):
        self.ran(self.h.run("catalog", "--no-such-flag"), 2)
        self.ran(self.h.run(), 2)
        self.ran(self.h.run("catalog", "--config", str(self.h.home / "missing.yaml")), 2)
        self.h.config({"sources": [], "surprise": 1})
        done = self.h.run("catalog", "--out", str(self.h.out))
        self.ran(done, 2)
        self.assertIn("surprise", done.stderr)
        self.h.config({"sources": ["relative/path"]})
        self.ran(self.h.run("catalog", "--out", str(self.h.out)), 2)
        self.h.config({"known_forks": [{"path": "~/x"}]})
        self.ran(self.h.run("catalog", "--out", str(self.h.out)), 2)
        self.h.config({})
        blocker = self.h.root / "a-file"
        blocker.write_text("not a folder\n")
        done = self.h.run("catalog", "--out", str(blocker / "out"))
        self.ran(done, 2)
        self.assertIn("cannot write", done.stderr)

    def test_no_configuration_still_reads_agent_folders(self):
        self.h.skill(".claude/skills", "solo")
        data = self.catalog("--check")
        self.assertFalse(data["config"]["found"])
        self.assertEqual([s["name"] for s in data["skills"]], ["solo"])
        self.assertIn("| check pass", self.done.stdout)
        self.assertNotIn("no skills found", self.done.stdout)

    def test_no_skill_found_is_nothing_to_check_not_a_pass(self):
        data = self.catalog("--check")
        self.assertEqual(data["summary"]["skills"], 0)
        self.assertEqual(data["summary"]["check"], "pass", "catalog.json keeps pass or fail")
        self.assertIn("| check nothing to check", self.done.stdout)
        self.assertNotIn("check pass", self.done.stdout)
        self.assertIn("no skills found: add the folder that holds your skills under sources: in "
                      "~/.config/skill-hall/config.yaml (the file does not exist yet)", self.done.stdout)
        self.assertNotIn(str(self.h.home), self.done.stdout)


class PlantedFaults(Base):
    def test_changed_copy_in_shared_folder_is_a_fork_and_check_exits_1(self):
        self.shared_layout()
        copy = self.h.copy(self.beta, ".agents/skills/beta")
        (copy / "SKILL.md").write_text((copy / "SKILL.md").read_text() + "\nOne more line in this copy.\n")
        data = self.catalog("--check", code=1)
        self.assertEqual([f["name"] for f in findings(data, "FORK")], ["beta"])
        self.assertEqual(findings(data, "FORK")[0]["paths"], ["~/.agents/skills/beta"])
        self.assertEqual(findings(data, "FORK")[0]["message"],
                         "beta has 2 variants; 1 copy differs from the reference and is not in known_forks.")
        self.assertEqual(findings(data, "DUPLICATE"), [])

    def test_plugin_repeating_a_user_skill_name_is_a_duplicate(self):
        self.shared_layout()
        self.h.plugin("kit", "fixtures", {"alpha": self.alpha})  # same content: a duplicate, not a fork
        data = self.catalog("--check", code=1)
        dups = [f for f in findings(data, "DUPLICATE") if f["agent_tool"] == "claude-code"]
        self.assertEqual(len(dups), 1, data["findings"])
        self.assertEqual(dups[0]["name"], "alpha")
        self.assertEqual(dups[0]["listed_as"], ["alpha", "kit:alpha"])
        self.assertEqual(findings(data, "FORK"), [])

    def test_synced_copy_repeating_a_user_skill_name_is_a_duplicate(self):
        self.shared_layout()
        self.h.copy(self.alpha, ".claude/skills/synced/sync-one/alpha")
        data = self.catalog("--check", code=1)
        dups = [f for f in findings(data, "DUPLICATE") if f["agent_tool"] == "claude-code"]
        self.assertEqual(len(dups), 1, data["findings"])
        self.assertEqual(dups[0]["listed_as"], ["alpha", "anthropic-skills:alpha"])
        self.assertIn("lists each copy", dups[0]["rule"])

    def test_known_fork_location_stays_registered_after_another_edit(self):
        self.shared_layout()
        copy = self.h.copy(self.beta, ".agents/skills/beta")
        (copy / "SKILL.md").write_text((copy / "SKILL.md").read_text() + "\nKept apart on purpose.\n")
        self.h.config({"sources": ["~/src/skills"],
                       "known_forks": [{"path": "~/.agents/skills/beta", "reason": "generated for another team"}]})
        data = self.catalog("--check")
        self.assertEqual(findings(data, "FORK"), [])
        beta = next(s for s in data["skills"] if s["name"] == "beta")
        registered = [r for v in beta["variants"] for r in v["registered_forks"]]
        self.assertEqual([r["reason"] for r in registered], ["generated for another team"])
        (copy / "SKILL.md").write_text((copy / "SKILL.md").read_text() + "\nAnd one more edit.\n")
        data = self.catalog("--check")
        self.assertEqual(findings(data, "FORK"), [])

    def test_compiled_file_in_one_of_two_identical_copies_is_not_a_fork(self):
        self.shared_layout()
        copy = self.h.copy(self.beta, ".agents/skills/beta")
        (copy / "__pycache__").mkdir()
        (copy / "__pycache__" / "helper.cpython-311.pyc").write_bytes(b"\x00compiled")
        data = self.catalog("--check")
        self.assertEqual(findings(data, "FORK"), [])
        self.assertEqual(instance_at(data, "src/skills/beta")["variant"], instance_at(data, ".agents/skills/beta")["variant"])


class Links(Base):
    def test_two_hop_link_chain_is_one_instance_reached_by_both_agent_tools(self):
        self.shared_layout()
        data = self.catalog("--check")
        alphas = [i for i in data["instances"] if i["name"] == "alpha"]
        self.assertEqual(len(alphas), 1)
        alpha = alphas[0]
        self.assertEqual(alpha["path"], "~/src/skills/alpha")
        self.assertEqual(set(alpha["seen_at"]), {"~/src/skills/alpha", "~/.claude/skills/alpha", "~/.agents/skills/alpha"})
        loaded_by = {r["agent_tool"] for r in alpha["reached_by"] if r["loaded"]}
        self.assertTrue({"claude-code", "codex"} <= loaded_by, loaded_by)
        self.assertEqual(findings(data, "DUPLICATE"), [])

    def test_link_loop_is_unreadable_and_the_run_ends(self):
        self.shared_layout()
        self.h.link(".agents/skills/loop-a", self.h.home / ".agents" / "skills" / "loop-b")
        self.h.link(".agents/skills/loop-b", self.h.home / ".agents" / "skills" / "loop-a")
        self.h.link(".agents/skills/up", self.h.home / ".agents")
        started = time.monotonic()
        data = self.catalog()
        self.assertLess(time.monotonic() - started, 120)
        loops = [f for f in findings(data, "UNREADABLE") if "link loop" in f["message"]]
        paths = {p for f in loops for p in f["paths"]}
        self.assertTrue({"~/.agents/skills/loop-a", "~/.agents/skills/loop-b"} & paths, loops)
        self.assertIn("~/.agents/skills/up/skills", paths, loops)


class Parsing(Base):
    def test_front_matter_that_is_not_yaml_is_a_parse_finding(self):
        self.h.skill(".claude/skills", "broken", frontmatter="name: broken\ndescription: Use when: the user asks\n")
        data = self.catalog("--check")
        parse = findings(data, "PARSE")
        self.assertEqual(len(parse), 1)
        self.assertIn("not valid YAML", parse[0]["message"])
        self.assertEqual(parse[0]["paths"], ["~/.claude/skills/broken/SKILL.md"])
        self.assertEqual(instance_at(data, ".claude/skills/broken")["name_source"], "folder")

    def test_non_utf8_bytes_are_a_parse_finding(self):
        d = self.h.skill(".claude/skills", "latin")
        (d / "SKILL.md").write_bytes(b"---\nname: latin\ndescription: caf\xe9 notes\n---\nbody\n")
        data = self.catalog()
        self.assertIn("not valid UTF-8", findings(data, "PARSE")[0]["message"])

    def test_missing_front_matter_is_a_parse_finding(self):
        d = self.h.skill(".claude/skills", "bare")
        (d / "SKILL.md").write_text("Just text, no front matter.\n")
        data = self.catalog()
        self.assertIn("no front matter", findings(data, "PARSE")[0]["message"])

    def test_file_over_50_mb_is_recorded_not_hashed(self):
        d = self.h.skill(".claude/skills", "heavy")
        with open(d / "model.bin", "wb") as fh:
            fh.truncate(51 * 1024 * 1024)  # sparse: nothing is written, and the catalog must not read it
        started = time.monotonic()
        data = self.catalog()
        self.assertLess(time.monotonic() - started, 60)
        big = [f for f in findings(data, "UNREADABLE") if "over 50 MB" in f["message"]]
        self.assertEqual([f["paths"] for f in big], [["~/.claude/skills/heavy/model.bin"]])


class Sources(Base):
    def test_git_source_records_head_and_uncommitted_changes(self):
        repo = self.h.home / "repo"
        self.h.skill("repo/skills", "alpha")
        self.h.git(repo, "init", "-q")
        self.h.git(repo, "add", "-A")
        self.h.git(repo, "commit", "-q", "-m", "one skill")
        head = self.h.git(repo, "rev-parse", "HEAD")
        self.h.config({"sources": ["~/repo/skills"]})
        data = self.catalog()
        src = data["sources"][0]
        self.assertEqual(src["git"], {"root": "~/repo", "head": head, "dirty": False})
        self.assertEqual(instance_at(data, "repo/skills/alpha")["hash_basis"], "git")
        (repo / "skills" / "alpha" / "notes.md").write_text("new\n")
        data = self.catalog()
        self.assertTrue(data["sources"][0]["git"]["dirty"])

    def test_compiled_files_git_ignores_do_not_make_a_fork(self):
        repo = self.h.home / "repo"
        alpha = self.h.skill("repo/skills", "alpha")
        (repo / ".gitignore").write_text("__pycache__/\n")
        self.h.git(repo, "init", "-q")
        self.h.git(repo, "add", "-A")
        self.h.git(repo, "commit", "-q", "-m", "one skill")
        self.h.copy(alpha, ".agents/skills/alpha")
        (alpha / "__pycache__").mkdir()
        (alpha / "__pycache__" / "x.pyc").write_bytes(b"\x00")
        self.h.config({"sources": ["~/repo/skills"]})
        data = self.catalog("--check")
        self.assertEqual(findings(data, "FORK"), [])

    def test_tiers_layout_records_each_skills_tier(self):
        self.h.skill("lib/skills/core", "alpha")
        self.h.skill("lib/skills/domain", "beta")
        self.h.config({"sources": [{"path": "~/lib/skills", "layout": "tiers"}]})
        data = self.catalog()
        tiers = {i["name"]: i["sources"][0]["tier"] for i in data["instances"]}
        self.assertEqual(tiers, {"alpha": "core", "beta": "domain"})
        self.assertEqual(data["sources"][0]["skills"], 2)

    def test_reference_variant_is_the_first_sources_copy(self):
        a = self.h.skill("a/skills", "alpha", body="Version from a.\n")
        b = self.h.skill("b/skills", "alpha", body="Version from b.\n")
        self.h.config({"sources": ["~/a/skills", "~/b/skills"]})
        data = self.catalog("--check", code=1)
        fork = findings(data, "FORK")[0]
        self.assertEqual(fork["paths"], ["~/b/skills/alpha"])
        self.assertEqual(fork["reference_variant"], instance_at(data, "a/skills/alpha")["variant"])
        self.h.config({"sources": ["~/b/skills", "~/a/skills"]})
        data = self.catalog("--check", code=1)
        self.assertEqual(findings(data, "FORK")[0]["paths"], ["~/a/skills/alpha"])
        self.assertTrue(a.is_dir() and b.is_dir())

    def test_missing_source_is_unreadable(self):
        self.h.config({"sources": ["~/nowhere/skills"]})
        data = self.catalog()
        self.assertIn("source folder does not exist", [f["message"] for f in findings(data, "UNREADABLE")])
        self.assertFalse(data["sources"][0]["exists"])

    def test_skill_inside_another_skill_is_catalogued_but_not_counted(self):
        self.h.skill("src/skills", "alpha", files={"tests/fixture/SKILL.md": "---\nname: fixture\ndescription: x\n---\n"})
        self.h.config({"sources": ["~/src/skills"]})
        data = self.catalog()
        nested = instance_at(data, "src/skills/alpha/tests/fixture")
        self.assertIsNotNone(nested)
        self.assertFalse(nested["counted"])
        self.assertEqual([s["name"] for s in data["skills"]], ["alpha"])


class SizesAndAdapters(Base):
    def test_token_estimates_for_each_skill_and_agent_tool(self):
        body = "x" * 401 + "\n"
        description = "Counts characters for the estimate."
        self.h.skill(".claude/skills", "sizer", body=body, description=description)
        data = self.catalog()
        inst = instance_at(data, ".claude/skills/sizer")
        self.assertEqual(inst["listing_tokens_estimate"], tokens(len("sizer") + len(description)))
        self.assertEqual(inst["body_tokens_estimate"], tokens(len(("\n" + body).encode())))
        claude = next(t for t in data["agent_tools"] if t["id"] == "claude-code")
        self.assertEqual(claude["listing_tokens_estimate"], inst["listing_tokens_estimate"])
        self.assertIn("bytes divided by 4", data["estimates"])

    def test_every_agent_tool_cites_a_page_and_the_date_it_was_checked(self):
        data = self.catalog()
        ids = [t["id"] for t in data["agent_tools"]]
        self.assertEqual(ids, ["claude-code", "codex", "pi", "zed", "opencode", "antigravity", "copilot"])
        for tool in data["agent_tools"]:
            self.assertTrue(tool["docs"], tool["id"])
            for doc in tool["docs"]:
                self.assertTrue(doc["url"].startswith("https://"), doc)
                self.assertRegex(doc["checked"], r"^\d{4}-\d{2}-\d{2}$")
        claude = data["agent_tools"][0]
        self.assertTrue(any("not files on disk" in n for n in claude["not_read"]), claude["not_read"])

    def test_antigravity_reads_its_built_in_skills_and_a_global_skill_overrides_one(self):
        self.h.skill(".gemini/antigravity/builtin/skills", "guide")
        self.h.skill(".gemini/antigravity/builtin/skills", "board")
        self.h.skill(".gemini/config/skills", "board", body="My own board skill.\n")
        data = self.catalog()
        agy = next(t for t in data["agent_tools"] if t["id"] == "antigravity")
        self.assertEqual([f["role"] for f in agy["folders"]], ["global", "builtin"])
        self.assertEqual(agy["loads"], 2)
        loaded = {r["via"]: r["loaded"] for r in instance_at(data, ".gemini/antigravity/builtin/skills/board")["reached_by"]}
        self.assertEqual(list(loaded.values()), [False])
        self.assertTrue(all(r["loaded"] for r in instance_at(data, ".gemini/config/skills/board")["reached_by"]))
        dup = [f for f in data["findings"] if f["kind"] == "DUPLICATE" and f.get("agent_tool") == "antigravity"]
        self.assertEqual([f["name"] for f in dup], ["board"])

    def test_a_registered_override_in_a_tool_that_loads_one_copy_is_not_a_duplicate(self):
        self.h.skill(".gemini/antigravity/builtin/skills", "board")
        self.h.skill(".gemini/config/skills", "board", body="My own board skill.\n")
        self.h.skill(".claude/skills", "twin")
        self.h.skill(".claude/skills/synced/sync-one", "twin", body="Another twin.\n")
        self.h.config({"known_forks": [{"path": "~/.gemini/config/skills/board", "reason": "overrides the built-in on purpose"},
                                       {"path": "~/.claude/skills/synced/sync-one/twin", "reason": "kept on purpose"}]})
        data = self.catalog()
        dups = {(f["agent_tool"], f["name"]) for f in data["findings"] if f["kind"] == "DUPLICATE"}
        self.assertNotIn(("antigravity", "board"), dups)
        # Claude Code lists both copies, so the agent still sees two: registering one does not quiet that.
        self.assertIn(("claude-code", "twin"), dups)
        agy = next(t for t in data["agent_tools"] if t["id"] == "antigravity")
        self.assertEqual([(o["name"], o["reasons"]) for o in agy["registered_overrides"]],
                         [("board", ["overrides the built-in on purpose"])])

    def test_agent_tool_can_be_switched_off_or_pointed_elsewhere(self):
        self.h.skill("elsewhere/skills", "moved")
        self.h.config({"agents": {"antigravity": {"enabled": False}, "codex": {"folders": ["~/elsewhere/skills"]}}})
        data = self.catalog()
        self.assertNotIn("antigravity", [t["id"] for t in data["agent_tools"]])
        codex = next(t for t in data["agent_tools"] if t["id"] == "codex")
        self.assertEqual([f["path"] for f in codex["folders"]], ["~/elsewhere/skills"])
        self.assertEqual(codex["loads"], 1)


class Output(Base):
    def test_no_output_file_contains_the_home_path(self):
        self.shared_layout()
        self.h.skill(".claude/skills", "pathy", description=f"Reads notes under {self.h.home}/notes and {self.h.home}.")
        self.h.copy(self.alpha, ".claude/skills/synced/sync-one/alpha")
        self.h.plugin("kit", "fixtures", {"beta": None})
        self.h.skill(".claude/skills", "broken", frontmatter="name: broken\ndescription: a: b\n")
        self.h.link(".agents/skills/loop-a", self.h.home / ".agents" / "skills" / "loop-b")
        self.h.link(".agents/skills/loop-b", self.h.home / ".agents" / "skills" / "loop-a")
        self.h.config({"sources": ["~/src/skills", "~/missing/skills"]})
        self.h.out = self.h.home / "state-out"  # an output folder inside the home folder, too
        data = self.catalog()
        written = sorted(p for p in self.h.out.rglob("*") if p.is_file())
        self.assertEqual([p.name for p in written], ["CATALOG.md", "catalog.json"])
        for path in written:
            text = path.read_text(encoding="utf-8")
            self.assertNotIn(self.h.token, text, path.name)
            self.assertNotIn(str(self.h.home), text, path.name)
        self.assertNotIn(self.h.token, self.done.stdout)
        pathy = instance_at(data, ".claude/skills/pathy")
        self.assertIn("~/notes", pathy["description"])

    def test_catalog_md_lists_findings_and_escapes_table_text(self):
        self.shared_layout()
        self.h.plugin("kit", "fixtures", {"alpha": self.alpha})
        self.h.skill(".claude/skills", "pipe", frontmatter='name: "pi|pe <b>bold</b>"\ndescription: x\n')
        self.catalog()
        md = (self.h.out / "CATALOG.md").read_text()
        self.assertIn("### DUPLICATE", md)
        self.assertIn("kit:alpha", md)
        self.assertIn("| pi\\|pe &lt;b&gt;bold&lt;/b&gt; |", md)  # the skill name, as one escaped table cell
        self.assertNotIn("<b>", md)
        self.assertTrue(re.search(r"\| claude-code \|", md), md)

    def test_home_path_ending_a_sentence_is_rewritten_and_a_sibling_folder_is_not(self):
        sibling = f"{self.h.home}2/notes"
        self.h.skill(".claude/skills", "prose", description=f"Notes live in {self.h.home}. Old ones in {sibling}.")
        data = self.catalog()
        self.assertEqual(instance_at(data, ".claude/skills/prose")["description"],
                         f"Notes live in ~. Old ones in {sibling}.")


if __name__ == "__main__":
    unittest.main()
