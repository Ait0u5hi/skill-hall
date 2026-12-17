"""`skill-hall usage hook` for Codex, Gemini CLI, Antigravity, OpenCode and GitHub Copilot: each adapter's starts and ends, its stdout,
and the privacy canary (a unique token planted in every value the hook must never keep, counted in what it wrote).
"""

from __future__ import annotations

import json
import shutil
import subprocess
import sys
import unittest
import uuid
from pathlib import Path

from catalog_fixtures import Home, clean_env

from skill_hall.adapters import (antigravity_hooks, codex_hooks, copilot_hooks, gemini_settings, install_text,
                                 opencode_plugin, skill_read_in)

EVENT_KEYS = {"schema", "ts", "skill", "skill_sha256", "invoked_by", "tool", "session", "project"}


class Adapters(unittest.TestCase):
    def setUp(self) -> None:
        self.h = Home(self)
        self.c = "canary" + uuid.uuid4().hex[:12]
        self.repo = self.h.home / f"work-{self.c}" / "repo"
        (self.repo / ".git").mkdir(parents=True)

    def hook(self, tool: str, data: dict) -> str:
        done = subprocess.run([sys.executable, "-m", "skill_hall", "usage", "hook", tool], input=json.dumps(data),
                              env=clean_env(self.h.home), cwd=self.h.home, capture_output=True, text=True, timeout=30)
        self.assertEqual(done.returncode, 0, done.stderr)
        self.assertEqual(done.stderr, "")
        return done.stdout

    def events(self) -> list[dict]:
        folder = self.h.home / ".local" / "state" / "skill-hall" / "usage"
        out: list[dict] = []
        for path in sorted(folder.glob("*.jsonl")) if folder.is_dir() else []:
            out += [json.loads(line) for line in path.read_text(encoding="utf-8").splitlines()]
        return out

    def assert_no_canary(self) -> None:
        root = self.h.home / ".local" / "state" / "skill-hall"
        for path in root.rglob("*"):
            if path.is_file():
                self.assertEqual(path.read_bytes().count(self.c.encode()), 0, f"{path.name} holds the canary")

    def ends(self) -> list[dict]:
        return [e for e in self.events() if e["schema"] == "skill-end/0"]

    def starts(self) -> list[dict]:
        return [e for e in self.events() if e["schema"] == "skill-use/0"]

    # Codex.

    def codex(self, event: str, **extra) -> str:
        return self.hook("codex", {"hook_event_name": event, "session_id": f"s-{self.c}", "turn_id": f"t-{self.c}",
                                   "cwd": str(self.repo), "transcript_path": f"/x/{self.c}", "model": self.c,
                                   **extra})

    def test_codex_dollar_mention_then_shell_read_is_one_user_start(self) -> None:
        self.h.skill(".agents/skills", "plan-x")
        out = self.codex("UserPromptSubmit", prompt=f"use $plan-x and $HOME and $nope {self.c}")
        self.assertEqual(out, "", "Codex adds UserPromptSubmit stdout to the model's context")
        self.codex("PreToolUse", tool_name="Bash", tool_input={"command": f"cat ~/.agents/skills/plan-x/SKILL.md # {self.c}"})
        self.codex("Stop")
        starts, ends = self.starts(), self.ends()
        self.assertEqual([(s["skill"], s["invoked_by"], s["tool"]) for s in starts], [("plan-x", "user", "codex")])
        self.assertIsNotNone(starts[0]["skill_sha256"])
        self.assertEqual(set(starts[0]) - EVENT_KEYS, set())
        self.assertEqual([(e["skill"], e["outcome"], e["tool"]) for e in ends], [("plan-x", "done", "codex")])
        self.assert_no_canary()

    def test_codex_model_read_from_project_skills(self) -> None:
        skill = self.repo / ".agents" / "skills" / "local-y"
        skill.mkdir(parents=True)
        (skill / "SKILL.md").write_text("---\nname: local-y\n---\nx\n", encoding="utf-8")
        self.codex("PreToolUse", tool_name="Bash", tool_input={"command": ["sed", "-n", "1,80p", ".agents/skills/local-y/SKILL.md"]})
        self.codex("Interrupt")
        self.assertEqual([(s["skill"], s["invoked_by"]) for s in self.starts()], [("local-y", "model")])
        self.assertEqual([e["outcome"] for e in self.ends()], ["interrupted"])
        self.assert_no_canary()

    def test_codex_reading_its_own_system_skill_is_a_start(self) -> None:
        self.h.skill(".codex/skills/.system", "imagegen")
        self.codex("PreToolUse", tool_name="Bash", tool_input={"command": f"cat ~/.codex/skills/.system/imagegen/SKILL.md # {self.c}"})
        self.assertEqual([(s["skill"], s["invoked_by"]) for s in self.starts()], [("imagegen", "model")])
        self.assertIsNotNone(self.starts()[0]["skill_sha256"])
        self.assert_no_canary()

    def test_codex_skill_md_outside_skill_folders_is_not_a_start(self) -> None:
        stray = self.repo / "drafts" / "not-a-skill"
        stray.mkdir(parents=True)
        (stray / "SKILL.md").write_text("x", encoding="utf-8")
        self.codex("PreToolUse", tool_name="Bash", tool_input={"command": "cat drafts/not-a-skill/SKILL.md"})
        self.assertEqual(self.events(), [])

    # Gemini CLI.

    def test_gemini_activate_skill_failure_and_turn_end(self) -> None:
        self.h.skill(".gemini/skills", "gem-z")
        common = {"session_id": f"s-{self.c}", "cwd": str(self.repo), "transcript_path": self.c, "timestamp": "x"}
        self.assertEqual(self.hook("gemini-cli", {**common, "hook_event_name": "BeforeTool", "tool_name": "activate_skill",
                                                  "tool_input": {"name": "gem-z"}}), "{}\n")
        self.hook("gemini-cli", {**common, "hook_event_name": "AfterTool", "tool_name": "run_shell_command",
                                 "tool_input": {"command": self.c}, "tool_response": {"error": self.c}})
        self.hook("gemini-cli", {**common, "hook_event_name": "AfterTool", "tool_name": f"mcp_{self.c}_x",
                                 "tool_response": {"error": {"message": self.c}}})
        self.hook("gemini-cli", {**common, "hook_event_name": "AfterAgent", "prompt": self.c, "prompt_response": self.c})
        (start,), (end,) = self.starts(), self.ends()
        self.assertEqual((start["skill"], start["invoked_by"], start["tool"]), ("gem-z", None, "gemini-cli"))
        self.assertEqual((end["outcome"], end["tool_failures"], end["failed_tools"]), ("done", 2, {"mcp": 1, "other": 1}))
        self.assert_no_canary()

    # Antigravity: the payload shape measured from agy 1.5.30 (read_file with Path; Stop with terminationReason).

    def agy(self, event: str, **extra) -> str:
        return self.hook("antigravity", {"hookEventName": event, "conversationId": f"c-{self.c}", "cwd": str(self.repo),
                                         "workspacePaths": [str(self.repo)], "lastUserInput": self.c,
                                         "transcriptPath": self.c, "modelName": "auto", **extra})

    def test_antigravity_read_then_stop(self) -> None:
        md = self.h.skill(".gemini/config/skills", "agy-s") / "SKILL.md"
        call = {"id": self.c, "name": "read_file", "args": {"Path": str(md)}}
        self.assertEqual(self.agy("PostToolUse", toolCall=call, stepIdx=3, error=""), "{}\n")
        self.agy("PostToolUse", toolCall=call, stepIdx=4, error="")  # read twice: one start
        self.assertEqual(self.agy("Stop", terminationReason="USER_CANCELED", error="", fullyIdle=True), "{}\n")
        self.assertEqual([(s["skill"], s["invoked_by"], s["tool"]) for s in self.starts()],
                         [("agy-s", "model", "antigravity")])
        self.assertEqual([e["outcome"] for e in self.ends()], ["interrupted"])
        self.assert_no_canary()

    def test_antigravity_bad_input_still_answers_json(self) -> None:
        done = subprocess.run([sys.executable, "-m", "skill_hall", "usage", "hook", "antigravity"], input="not json",
                              env=clean_env(self.h.home), capture_output=True, text=True, timeout=30)
        self.assertEqual((done.returncode, done.stdout), (0, "{}\n"), "a hook Antigravity cannot read denies the call")

    # OpenCode.

    def test_opencode_skill_and_idle(self) -> None:
        self.h.skill(".config/opencode/skills", "oc-k")
        common = {"session": f"s-{self.c}", "cwd": str(self.repo)}
        self.assertEqual(self.hook("opencode", {**common, "hook": "skill", "skill": "oc-k"}), "")
        self.hook("opencode", {**common, "hook": "idle"})
        self.assertEqual([(s["skill"], s["tool"]) for s in self.starts()], [("oc-k", "opencode")])
        self.assertEqual([e["outcome"] for e in self.ends()], ["done"])
        self.assert_no_canary()

    # GitHub Copilot: the input shapes measured from Copilot CLI 1.0.117-1.0.121 (camelCase events).

    def copilot(self, **fields) -> str:
        return self.hook("copilot", {"sessionId": f"s-{self.c}", "timestamp": 1797343466292, "cwd": str(self.repo),
                                     **fields})

    def test_copilot_skill_tool_failure_and_agent_stop(self) -> None:
        self.h.skill(".copilot/skills", "cp-k")
        out = self.copilot(toolName="skill", toolArgs={"skill": "cp-k"},
                           toolResult={"textResultForLlm": self.c, "resultType": "success", "sessionLog": self.c})
        self.assertEqual(out, "", "a postToolUse hook's stdout can reach the model")
        self.copilot(toolName="skill", toolArgs={"skill": "cp-k"}, toolResult={"resultType": "success"})  # once
        self.copilot(toolName="view", toolArgs={"path": f"/x/{self.c}"}, error=f"Path does not exist {self.c}")
        self.copilot(toolName=f"github-mcp-server-{self.c}", toolArgs={}, error=self.c)
        self.copilot(toolName=f"tool_{self.c}", toolArgs={}, error=self.c)
        self.copilot(transcriptPath=f"/x/{self.c}", stopReason="end_turn", stop_hook_active=False)
        (start,), (end,) = self.starts(), self.ends()
        self.assertEqual((start["skill"], start["invoked_by"], start["tool"]), ("cp-k", "model", "copilot"))
        self.assertIsNotNone(start["skill_sha256"])
        self.assertEqual(set(start) - EVENT_KEYS, set())
        self.assertEqual((end["outcome"], end["tool"], end["failed_tools"]),
                         ("done", "copilot", {"Read": 1, "mcp": 1, "other": 1}))
        self.assert_no_canary()

    def test_copilot_loads_of_a_served_skill_are_named_server_and_skill(self) -> None:
        """A skill from an MCP server (skill-hall serve) is named <server>:<name>, either way the skill tool takes it
        (measured with Copilot CLI 1.0.128), so the scorecard pairs it with the server's record; and a local skill of
        the same name is not hashed in its place."""
        self.h.skill(".copilot/skills", "cp-m")
        self.copilot(toolName="skill", toolArgs={"server": "team", "uri": "skill://cp-m/SKILL.md"},
                     toolResult={"resultType": "success"})
        self.copilot(transcriptPath=f"/x/{self.c}", stopReason="end_turn")
        self.copilot(toolName="skill", toolArgs={"skill": "mcp:team:cp-m"}, toolResult={"resultType": "success"})
        self.copilot(toolName="skill", toolArgs={"server": "team", "uri": "skill://cp-m/refs/a.md"},
                     toolResult={"resultType": "success"})  # not a SKILL.md: not a load
        starts = self.starts()
        self.assertEqual([(s["skill"], s["skill_sha256"]) for s in starts], [("team:cp-m", None)] * 2)
        self.assert_no_canary()

    def test_copilot_slash_command_for_a_skill_is_a_user_start(self) -> None:
        self.h.skill(".agents/skills", "cp-u")
        self.copilot(prompt="/model gpt")  # a built-in command: no skill of that name
        self.copilot(prompt=f"/cp-u {self.c}")
        self.copilot(toolName="skill", toolArgs='{"skill": "cp-u"}', toolResult={"resultType": "success"})
        self.copilot(reason="error", error={"message": self.c})
        self.assertEqual([(s["skill"], s["invoked_by"]) for s in self.starts()], [("cp-u", "user")])
        (end,) = self.ends()
        self.assertEqual((end["outcome"], end["api_error"]), ("api-error", "unknown"))
        self.assert_no_canary()

    def test_copilot_subagent_stop_and_session_start_end_nothing(self) -> None:
        self.h.skill(".copilot/skills", "cp-s")
        self.copilot(source="new", initialPrompt=f"/cp-s {self.c}")
        self.assertEqual(self.starts(), [])
        self.copilot(toolName="skill", toolArgs={"skill": "cp-s"}, toolResult={"resultType": "success"})
        self.copilot(stopReason="end_turn", agentId="a1", transcriptPath=self.c)
        self.assertEqual(self.ends(), [])
        self.copilot(reason="user_exit")
        self.assertEqual([e["outcome"] for e in self.ends()], ["session-ended"])
        self.assert_no_canary()

    def test_a_bad_skill_name_writes_nothing(self) -> None:
        self.hook("opencode", {"hook": "skill", "skill": f"../{self.c}", "session": "s"})
        self.hook("gemini-cli", {"hook_event_name": "BeforeTool", "tool_name": "activate_skill",
                                 "tool_input": {"name": f"a b {self.c}"}, "session_id": "s"})
        self.assertEqual(self.events(), [])
        self.assert_no_canary()


class InstallBlocks(unittest.TestCase):
    def test_blocks_name_the_tool(self) -> None:
        self.assertIn("usage hook codex", json.dumps(codex_hooks("/x/skill-hall")))
        self.assertEqual(gemini_settings("/x/skill-hall")["hooks"]["BeforeTool"][0]["matcher"], "activate_skill")

    def test_codex_install_says_hooks_need_trust(self) -> None:
        self.assertIn("/hooks", install_text("codex", [Path("/x/skill-hall")], "/x/skill-hall", Path("/srv/u")))

    def test_antigravity_command_needs_no_shell(self) -> None:
        home = Path("/srv/u")
        block = antigravity_hooks([home / ".local" / "bin" / "skill-hall"], home)
        command = block["skill-hall"]["Stop"][0]["command"]
        self.assertEqual(command, "~/.local/bin/skill-hall usage hook antigravity")
        self.assertNotIn("$", command)

    @unittest.skipUnless(shutil.which("node"), "node is not installed")
    def test_opencode_plugin_parses(self) -> None:
        home = Path("/srv/u")
        text = opencode_plugin([home / "venv" / "bin" / "python", "-m", "skill_hall"], home)
        self.assertNotIn("/srv/u", text)
        with Home(self).root.joinpath("p.mjs").open("w", encoding="utf-8") as fh:
            fh.write(text)
            path = fh.name
        done = subprocess.run(["node", "--check", path], capture_output=True, text=True, timeout=30)
        self.assertEqual(done.returncode, 0, done.stderr)

    def test_copilot_file_runs_in_bash_after_the_fact(self) -> None:
        block = copilot_hooks('"$HOME"/.local/bin/skill-hall')
        self.assertEqual(block["version"], 1)
        self.assertEqual(set(block["hooks"]), {"userPromptSubmitted", "postToolUse", "postToolUseFailure", "agentStop",
                                               "sessionEnd"})
        self.assertEqual(block["hooks"]["postToolUse"][0]["matcher"], "skill")
        for (hook,) in block["hooks"].values():
            self.assertEqual(hook["bash"], '"$HOME"/.local/bin/skill-hall usage hook copilot')
        self.assertIn("~/.copilot/hooks/", install_text("copilot", [], "skill-hall", Path("/srv/u")))

    def test_skill_read_in_needs_a_skill_folder(self) -> None:
        self.assertIsNone(skill_read_in("cat /nowhere/x/SKILL.md", [Path("/nowhere/skills")], "/"))


if __name__ == "__main__":
    unittest.main()
