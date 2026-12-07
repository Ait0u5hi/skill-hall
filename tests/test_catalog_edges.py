"""Edge cases from the adversarial review of the catalog (2026-12-02), each run as a program in a throwaway home.

Each test pins one finding: a wrong result, a crash, a side effect on a repository, or a claim no other test
could fail on.
"""

from __future__ import annotations

import json
import os
import subprocess
import time
import unittest

from catalog_fixtures import AT, Home, findings, instance_at


class Base(unittest.TestCase):
    def setUp(self) -> None:
        self.h = Home(self)

    def catalog(self, *extra: str, code: int = 0, env: dict | None = None, h: Home | None = None) -> dict:
        h = h or self.h
        done, data = h.catalog(*extra, env=env)
        self.assertEqual(done.returncode, code, f"exit {done.returncode}\nstdout:\n{done.stdout}\nstderr:\n{done.stderr}")
        self.assertIsNotNone(data, "catalog.json was not written")
        return data

    def git_repo(self, rel: str, *skills: str, gitignore: str | None = None):
        repo = self.h.home / rel
        made = [self.h.skill(f"{rel}/skills", name) for name in skills]
        if gitignore is not None:
            (repo / ".gitignore").write_text(gitignore)
        self.h.git(repo, "init", "-q")
        self.h.git(repo, "add", "-A")
        self.h.git(repo, "commit", "-q", "-m", "skills")
        return repo, made

    def hook(self):
        """A program that records each run; set as a repository's core.fsmonitor it runs whenever git asks it."""
        marker = self.h.root / "hook-ran"
        hook = self.h.root / "hook.sh"
        hook.write_text(f"#!/bin/sh\necho ran >> '{marker}'\nexit 1\n")
        hook.chmod(0o755)
        return hook, marker


class Hashing(Base):
    def test_compiled_file_in_a_git_copy_is_not_a_fork_without_a_gitignore(self):
        _, (alpha,) = self.git_repo("repo", "alpha")
        self.h.copy(alpha, ".agents/skills/alpha")
        (alpha / "__pycache__").mkdir()
        (alpha / "__pycache__" / "h.cpython-311.pyc").write_bytes(b"\x00compiled")
        self.h.config({"sources": ["~/repo/skills"]})
        self.assertEqual(findings(self.catalog("--check"), "FORK"), [])

    def test_skill_md_that_links_to_a_file_is_hashed_by_its_content(self):
        target = self.h.home / "lib" / "alpha.md"
        target.parent.mkdir()
        target.write_text("---\nname: alpha\ndescription: Linked.\n---\nBody.\n")
        folder = self.h.home / ".claude" / "skills" / "alpha"
        folder.mkdir(parents=True)
        os.symlink(target, folder / "SKILL.md")
        first = instance_at(self.catalog(), ".claude/skills/alpha")
        self.assertEqual((first["files"], first["bytes"]), (1, target.stat().st_size))
        target.write_text(target.read_text() + "More.\n")
        second = instance_at(self.catalog(), ".claude/skills/alpha")
        self.assertNotEqual(first["variant"], second["variant"])
        copy = self.h.home / ".agents" / "skills" / "alpha"
        copy.mkdir(parents=True)
        (copy / "SKILL.md").write_bytes(target.read_bytes())  # same bytes, as a plain file
        self.assertEqual(findings(self.catalog(), "FORK"), [])  # (OpenCode reads both copies: a DUPLICATE, not a FORK)

    def test_repository_nested_inside_a_git_skill_is_hashed(self):
        _, (alpha,) = self.git_repo("repo", "alpha")
        vendor = alpha / "vendor"
        vendor.mkdir()
        (vendor / "lib.py").write_text("x = 1\n")
        self.h.git(vendor, "init", "-q")
        self.h.config({"sources": ["~/repo/skills"]})
        first = instance_at(self.catalog(), "repo/skills/alpha")
        (vendor / "lib.py").write_text("x = 2\n")
        second = instance_at(self.catalog(), "repo/skills/alpha")
        self.assertNotEqual(first["variant"], second["variant"])
        self.assertEqual(second["files"], 2)

    def test_file_over_50_mb_is_hashed_by_size_only(self):
        for i, folder in enumerate((".claude/skills", ".agents/skills")):
            d = self.h.skill(folder, "heavy")
            with open(d / "model.bin", "wb") as fh:
                fh.truncate(51 * 1024 * 1024)
                if i:
                    fh.seek(-1, os.SEEK_END)
                    fh.write(b"\x01")  # same size, different bytes
        data = self.catalog()
        self.assertEqual(instance_at(data, ".claude/skills/heavy")["variant"],
                         instance_at(data, ".agents/skills/heavy")["variant"])

    def test_ignore_patterns_from_the_configuration_apply(self):
        alpha = self.h.skill(".claude/skills", "alpha")
        copy = self.h.copy(alpha, ".agents/skills/alpha")
        (copy / "notes.log").write_text("local notes\n")
        self.assertEqual(len(findings(self.catalog(), "FORK")), 1)
        self.h.config({"ignore": ["*.log"]})
        self.assertEqual(findings(self.catalog(), "FORK"), [])


class Git(Base):
    def test_git_variables_in_the_environment_are_ignored(self):
        repo, _ = self.git_repo("repo", "alpha")
        other, _ = self.git_repo("other", "beta")
        head = self.h.git(repo, "rev-parse", "HEAD")
        self.h.config({"sources": ["~/repo/skills"]})
        data = self.catalog(env={"GIT_DIR": str(other / ".git"), "GIT_WORK_TREE": str(other)})
        self.assertEqual(data["sources"][0]["git"]["head"], head)

    def test_the_git_index_is_not_rewritten(self):
        repo, (alpha,) = self.git_repo("repo", "alpha")
        index = repo / ".git" / "index"
        before, mtime = index.read_bytes(), index.stat().st_mtime_ns
        later = time.time() + 5
        os.utime(alpha / "SKILL.md", (later, later))  # a stat change that git status would write into the index
        self.h.config({"sources": ["~/repo/skills"]})
        self.catalog()
        self.assertEqual((index.read_bytes(), index.stat().st_mtime_ns), (before, mtime))

    def test_no_hook_runs_from_a_skill_folders_own_repository(self):
        hook, marker = self.hook()
        outside = self.h.skill(".agents/skills", "alpha")  # an agent folder: not a configured source
        self.h.git(outside, "init", "-q")
        self.h.git(outside, "config", "core.fsmonitor", str(hook))
        repo, _ = self.git_repo("repo", "beta")
        inside = self.h.skill("repo/skills", "vendored")  # its own repository, inside a source's repository
        self.h.git(inside, "init", "-q")
        self.h.git(inside, "config", "core.fsmonitor", str(hook))
        self.h.git(repo, "config", "core.fsmonitor", str(hook))  # even the source's own hook stays off
        self.h.config({"sources": ["~/repo/skills"]})
        data = self.catalog()
        self.assertFalse(marker.exists(), "git ran a hook while the catalog was read")
        self.assertEqual(instance_at(data, ".agents/skills/alpha")["hash_basis"], "ignore-list")
        self.assertEqual(instance_at(data, "repo/skills/beta")["hash_basis"], "git")


class Walking(Base):
    def test_link_fan_out_without_a_loop_ends(self):
        levels = [self.h.home / "fan" / f"l{i}" for i in range(12)]
        for d in levels:
            d.mkdir(parents=True)
        for i in range(11):
            for k in range(5):
                os.symlink(levels[i + 1], levels[i] / f"to{k}")
        self.h.skill("fan/l3", "reachable")
        self.h.link(".agents/skills/fan", levels[0])
        try:
            done, data = self.h.catalog(timeout=60)
        except subprocess.TimeoutExpired:
            self.fail("the walk did not end within 60 s")
        self.assertEqual(done.returncode, 0, done.stderr)
        self.assertIn("reachable", [i["name"] for i in data["instances"]])

    def test_a_folder_reached_without_links_is_recorded_at_its_real_path(self):
        # A link listed before the real folder (same depth), and a link that reaches a deeper folder sooner.
        self.h.skill("lib/core", "alpha")
        self.h.link("lib/aaa", self.h.home / "lib" / "core")
        self.h.skill("src/group/inner", "beta")
        self.h.link("src/aaa", self.h.home / "src" / "group" / "inner")
        self.h.config({"sources": [{"path": "~/lib", "layout": "tiers"}, "~/src"]})
        data = self.catalog()
        alpha = instance_at(data, "lib/core/alpha")
        self.assertIn("~/lib/core/alpha", alpha["seen_at"])
        self.assertEqual([s["tier"] for s in alpha["sources"]], ["core"])
        self.assertIn("~/src/group/inner/beta", instance_at(data, "src/group/inner/beta")["seen_at"])

    def test_a_link_that_reaches_a_deeper_folder_at_layout_depth_counts_its_skill(self):
        self.h.skill("lib/_store/deep/tier", "alpha")
        self.h.link("lib/tier", self.h.home / "lib" / "_store" / "deep" / "tier")
        self.h.config({"sources": [{"path": "~/lib", "layout": "tiers"}]})
        data = self.catalog()
        self.assertEqual([s["name"] for s in data["skills"]], ["alpha"])
        alpha = instance_at(data, "lib/_store/deep/tier/alpha")
        self.assertTrue(alpha["counted"])
        self.assertEqual(sorted(alpha["seen_at"]), ["~/lib/_store/deep/tier/alpha", "~/lib/tier/alpha"])
        self.assertIn({"source": 1, "tier": "tier", "in_layout": True}, alpha["sources"])

    def test_a_folder_link_that_leaves_a_skills_folder_is_not_walked(self):
        self.h.skill("src", "alpha")
        self.h.skill("src/alpha/parts", "inner")
        self.h.skill("elsewhere/group", "marker")
        for name, target in (("side", "../../elsewhere"), ("parts/up", "../../.."), ("top", "/"), ("ref.md", "/")):
            os.symlink(target, self.h.home / "src" / "alpha" / name)
        self.h.config({"sources": ["~/src"]})
        try:
            done, data = self.h.catalog(timeout=60)
            site = self.h.run("site", "--out", str(self.h.root / "site"), timeout=60)
        except subprocess.TimeoutExpired:
            self.fail("the walk did not end within 60 s")
        self.assertEqual(site.returncode, 0, site.stderr)
        self.assertEqual(done.returncode, 0, done.stderr)
        self.assertEqual(sorted(i["path"] for i in data["instances"]), ["~/src/alpha", "~/src/alpha/parts/inner"])
        self.assertEqual(findings(data, "UNREADABLE"), [])

    def test_links_inside_a_skill_to_its_own_folders_and_to_another_skill_are_followed(self):
        self.h.skill("src", "alpha")
        self.h.skill("src/alpha/parts/group", "inner")
        self.h.skill("elsewhere", "beta")
        os.symlink("../elsewhere/beta", self.h.home / "src" / "beta")
        os.symlink("parts/group", self.h.home / "src" / "alpha" / "own")
        os.symlink("../../elsewhere/beta", self.h.home / "src" / "alpha" / "other")
        self.h.config({"sources": ["~/src"]})
        data = self.catalog()
        self.assertIn("~/src/alpha/own/inner", instance_at(data, "src/alpha/parts/group/inner")["seen_at"])
        self.assertEqual(sorted(instance_at(data, "elsewhere/beta")["seen_at"]), ["~/src/alpha/other", "~/src/beta"])

    def test_a_link_beside_the_skills_of_a_source_is_still_followed(self):
        self.h.skill("src", "alpha")
        self.h.skill("elsewhere/group", "beta")
        self.h.link("src/more", self.h.home / "elsewhere")
        self.h.config({"sources": ["~/src"]})
        self.assertIn("~/src/more/group/beta", instance_at(self.catalog(), "elsewhere/group/beta")["seen_at"])


class Configuration(Base):
    def test_values_of_the_wrong_type_are_usage_errors(self):
        bad_values = ({"sources": {}}, {"sources": 0}, {"known_forks": False}, {"agents": []},
                      {"agents": {"codex": {"folders": 0}}}, {"agents": {"codex": {"folders": None}}},
                      {"ignore": "*.log"}, {"sources": ["~/a", "~/a"]})
        for bad in bad_values:
            with self.subTest(bad=bad):
                self.h.config(bad)
                done = self.h.run("catalog", "--out", str(self.h.out))
                self.assertEqual(done.returncode, 2, (done.stdout, done.stderr))

    def test_a_key_given_twice_is_a_usage_error(self):
        path = self.h.config({})
        path.write_text("sources:\n  - ~/a\nsources:\n  - ~/b\n")
        done = self.h.run("catalog", "--out", str(self.h.out))
        self.assertEqual(done.returncode, 2, done.stderr)
        self.assertIn("twice", done.stderr)

    def test_yaml_merge_keys_are_accepted_and_an_override_is_not_a_repeat(self):
        path = self.h.config({})
        path.write_text("agents:\n  codex: &off {enabled: false}\n  pi:\n    <<: *off\n    enabled: false\n")
        done = self.h.run("catalog", "--out", str(self.h.out))
        self.assertEqual(done.returncode, 0, done.stderr)
        tools = [t["id"] for t in json.loads((self.h.out / "catalog.json").read_text(encoding="utf-8"))["agent_tools"]]
        self.assertNotIn("codex", tools)
        self.assertNotIn("pi", tools)

    def test_two_merge_keys_in_one_mapping_are_a_usage_error(self):
        path = self.h.config({})
        path.write_text("agents:\n  codex: &off {enabled: false}\n  pi: {<<: *off, <<: *off}\n")
        done = self.h.run("catalog", "--out", str(self.h.out))
        self.assertEqual(done.returncode, 2, done.stderr)
        self.assertIn("twice", done.stderr)

    def test_paths_holding_a_character_no_path_can_hold_are_usage_errors(self):
        bad_values = ({"sources": ["~/a\ud800"]},
                      {"known_forks": [{"path": "~/k\ud800", "reason": "r"}]},
                      {"agents": {"codex": {"folders": ["~/f\udfff"]}}},
                      {"sources": ["~/a\u0000b"]},
                      {"known_forks": [{"path": "~/k\u0000", "reason": "r"}]})
        for bad in bad_values:
            with self.subTest(bad=json.dumps(bad)):
                self.h.config(bad)
                done = self.h.run("catalog", "--out", str(self.h.out))
                self.assertEqual(done.returncode, 2, (done.stdout, done.stderr))
                self.assertIn("no path can hold", done.stderr)

    def test_configuration_text_holding_half_a_character_does_not_crash(self):
        self.h.skill("src", "alpha")
        self.h.skill("other", "alpha", body="Changed on purpose.\n")
        self.h.link(".claude/skills/alpha", self.h.home / "other" / "alpha")
        self.h.config({"sources": ["~/src"], "known_forks": [{"path": "~/other/alpha", "reason": "kept \ud800 apart"}]})
        data = self.catalog()
        reasons = [r["reason"] for s in data["skills"] for v in s["variants"] for r in v["registered_forks"]]
        self.assertEqual(reasons, ["kept \ufffd apart"])

    def test_error_messages_carry_no_home_path(self):
        done = self.h.run("catalog", "--config", str(self.h.home / "nowhere.yaml"))
        self.assertEqual(done.returncode, 2)
        self.assertIn("~/nowhere.yaml", done.stderr)
        self.assertNotIn(self.h.token, done.stderr)


class Plugins(Base):
    def test_a_plugin_install_path_holding_half_a_character_is_skipped_with_a_note(self):
        self.h.plugin("odd", "market", {"tidy": None})
        installed_path = self.h.home / ".claude" / "plugins" / "installed_plugins.json"
        installed = json.loads(installed_path.read_text())
        for entries in installed["plugins"].values():
            for entry in entries:
                entry["installPath"] += "\ud800"
        installed_path.write_text(json.dumps(installed))
        data = self.catalog()
        claude = next(t for t in data["agent_tools"] if t["id"] == "claude-code")
        self.assertTrue(any("not valid text" in n for n in claude["notes"]), claude["notes"])

    def test_a_plugin_install_path_holding_nul_is_skipped_with_a_note(self):
        self.h.plugin("odd", "market", {"tidy": None})
        installed_path = self.h.home / ".claude" / "plugins" / "installed_plugins.json"
        installed = json.loads(installed_path.read_text())
        for entries in installed["plugins"].values():
            for entry in entries:
                entry["installPath"] += "\u0000"
        installed_path.write_text(json.dumps(installed))
        data = self.catalog()
        claude = next(t for t in data["agent_tools"] if t["id"] == "claude-code")
        self.assertTrue(any("not valid text" in n for n in claude["notes"]), claude["notes"])

    def test_disabled_and_project_scope_plugins_are_not_read(self):
        alpha = self.h.skill(".claude/skills", "alpha")
        self.h.plugin("off", "mk", {"alpha": alpha})
        self.h.plugin("proj", "mk", {"alpha": alpha})
        settings_path = self.h.home / ".claude" / "settings.json"
        settings = json.loads(settings_path.read_text())
        settings["enabledPlugins"][f"off{AT}mk"] = False
        settings_path.write_text(json.dumps(settings))
        installed_path = self.h.home / ".claude" / "plugins" / "installed_plugins.json"
        installed = json.loads(installed_path.read_text())
        installed["plugins"][f"proj{AT}mk"][0]["scope"] = "project"
        installed_path.write_text(json.dumps(installed))
        data = self.catalog("--check")
        claude = next(t for t in data["agent_tools"] if t["id"] == "claude-code")
        self.assertEqual([f["plugin"] for f in claude["folders"] if f["role"] == "plugin"], [])


class Winners(Base):
    def test_pi_keeps_the_first_copy_and_opencode_the_last(self):
        self.h.skill(".agents/skills/a-group", "alpha", body="First.\n")
        self.h.skill(".agents/skills/b-group", "alpha", body="Second.\n")
        self.h.skill(".claude/skills", "beta")
        self.h.skill(".config/opencode/skills", "beta", body="Later.\n")
        data = self.catalog()

        def loaded(rel: str, tool: str) -> list[bool]:
            return [r["loaded"] for r in instance_at(data, rel)["reached_by"] if r["agent_tool"] == tool]

        self.assertEqual(loaded(".agents/skills/a-group/alpha", "pi"), [True])
        self.assertEqual(loaded(".agents/skills/b-group/alpha", "pi"), [False])
        self.assertEqual(loaded(".claude/skills/beta", "opencode"), [False])
        self.assertEqual(loaded(".config/opencode/skills/beta", "opencode"), [True])


class Privacy(Base):
    def test_a_home_reached_through_a_link_never_appears_in_output(self):
        h = Home(self, linked_home=True)
        alpha = h.skill("src/skills", "alpha", description=f"See {h.real_home}/notes and {h.home}/notes.")
        h.link(".claude/skills/alpha", alpha)
        h.config({"sources": ["~/src/skills"]})
        data = self.catalog(h=h)
        self.assertEqual(instance_at(data, "src/skills/alpha")["description"], "See ~/notes and ~/notes.")
        for path in sorted(p for p in h.out.rglob("*") if p.is_file()):
            self.assertNotIn(h.token, path.read_text(encoding="utf-8"), path.name)


class FrontMatter(Base):
    def test_values_python_cannot_build_are_parse_findings(self):
        cases = {"baddate": "updated: 2026-02-30\n", "bigint": "x: " + "9" * 5000 + "\n",
                 "deep": "x: " + "[" * 3000 + "\n"}
        for name, extra in cases.items():
            self.h.skill(".claude/skills", name, frontmatter=f"name: {name}\ndescription: d\n{extra}")
        data = self.catalog()
        self.assertEqual(sorted(f["name"] for f in findings(data, "PARSE")), sorted(cases))

    def test_non_finite_numbers_keep_catalog_json_strict(self):
        self.h.skill(".claude/skills", "nums", frontmatter="name: nums\ndescription: d\nscore: .nan\nhigh: .inf\nlow: -.inf\n")
        self.catalog()

        def refuse(constant):
            raise ValueError(f"not JSON: {constant}")

        data = json.loads((self.h.out / "catalog.json").read_text(encoding="utf-8"), parse_constant=refuse)
        fm = instance_at(data, ".claude/skills/nums")["frontmatter"]
        self.assertEqual((fm["score"], fm["high"], fm["low"]), ("nan", "inf", "-inf"))

    def test_folder_name_that_is_not_utf8_is_catalogued(self):
        parent = os.fsencode(self.h.home / ".claude" / "skills")
        os.makedirs(parent, exist_ok=True)
        folder = os.path.join(parent, b"caf\xe9")
        os.mkdir(folder)
        with open(os.path.join(folder, b"SKILL.md"), "w", encoding="utf-8") as fh:
            fh.write("---\ndescription: d\n---\n")
        data = self.catalog()
        self.assertEqual([i["name"] for i in data["instances"]], ["caf�"])

    def test_name_or_description_that_is_not_text_is_a_parse_finding(self):
        self.h.skill(".claude/skills", "numname", frontmatter="name: 123\ndescription: d\n")
        self.h.skill(".claude/skills", "listdesc", frontmatter="name: listdesc\ndescription: [a, b]\n")
        data = self.catalog()
        self.assertEqual(sorted(f["name"] for f in findings(data, "PARSE")), ["listdesc", "numname"])


    def test_half_a_character_in_front_matter_is_a_parse_finding_not_a_crash(self):
        # YAML's \ud800 escape builds half of a UTF-16 pair, which no UTF-8 file can hold.
        self.h.skill(".claude/skills", "halfdesc", frontmatter='name: halfdesc\ndescription: "bad \\ud800 char"\n')
        self.h.skill(".claude/skills", "halfother",
                     frontmatter='name: halfother\ndescription: d\nx: "\\udfff"\n"\\ud801": 1\n')
        data = self.catalog()
        self.assertEqual(sorted(f["name"] for f in findings(data, "PARSE")), ["halfdesc", "halfother"])
        self.assertEqual(instance_at(data, ".claude/skills/halfdesc")["description"], "bad \ufffd char")
        self.assertEqual(instance_at(data, ".claude/skills/halfother")["frontmatter"],
                         {"name": "halfother", "description": "d", "x": "\ufffd", "\ufffd": 1})


if __name__ == "__main__":
    unittest.main()
