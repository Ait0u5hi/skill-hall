"""`skill-hall usage`: the Claude Code hook (ADR 0005), its privacy canaries, and the local cost receiver.

The hook runs as a program in a throwaway home folder, as Claude Code would run it. The canary tests plant a unique
token in every value the hook must never keep and count it in everything the hook wrote: the count must be zero.
"""

from __future__ import annotations

import gzip
import hashlib
import json
import subprocess
import sys
import threading
import unittest
import urllib.error
import urllib.request
import uuid
from datetime import datetime, timezone
from pathlib import Path

from catalog_fixtures import Home, clean_env

from skill_hall.collect import Collector, cost_events

EVENT_KEYS = {"schema", "ts", "skill", "skill_sha256", "invoked_by", "tool", "session", "project", "command_source"}


def state_files(home: Path) -> list[Path]:
    root = home / ".local" / "state" / "skill-hall"
    return [p for p in root.rglob("*") if p.is_file()] if root.is_dir() else []


def events(home: Path, kind: str = "usage") -> list[dict]:
    folder = home / ".local" / "state" / "skill-hall" / kind
    out = []
    for path in sorted(folder.glob("*.jsonl")) if folder.is_dir() else []:
        out += [json.loads(line) for line in path.read_text(encoding="utf-8").splitlines()]
    return out


class Hook(unittest.TestCase):
    def setUp(self) -> None:
        self.h = Home(self)
        self.canary = "canary" + uuid.uuid4().hex[:12]

    def hook(self, data, *args: str, raw: str | None = None):
        text = raw if raw is not None else json.dumps(data)
        done = subprocess.run([sys.executable, "-m", "skill_hall", "usage", "hook", *(args or ("claude-code",))],
                              input=text, env=clean_env(self.h.home), cwd=self.h.home, capture_output=True, text=True,
                              timeout=30)
        self.assertEqual(done.returncode, 0, done.stderr)
        self.assertEqual(done.stdout, "", "a hook's stdout becomes context the agent sees")
        self.assertEqual(done.stderr, "")
        return done

    def project(self) -> Path:
        repo = self.h.home / f"work-{self.canary}" / "repo"
        (repo / ".git").mkdir(parents=True)
        (repo / "sub").mkdir()
        return repo

    def common(self, cwd: Path) -> dict:
        return {"session_id": f"session-{self.canary}", "prompt_id": self.canary, "cwd": str(cwd),
                "transcript_path": f"/x/{self.canary}.jsonl", "scratchpad_dir": f"/tmp/{self.canary}",
                "permission_mode": "default", "effort": {"level": "high"}}

    def assert_no_canary(self) -> None:
        files = state_files(self.h.home)
        self.assertTrue(files)
        for path in files:
            self.assertEqual(path.read_bytes().count(self.canary.encode()), 0, f"{path.name} holds the canary")
            self.assertNotIn(str(self.h.home).encode(), path.read_bytes())

    def test_model_invocation_keeps_only_the_allowed_fields(self):
        repo = self.project()
        self.hook({**self.common(repo / "sub"), "hook_event_name": "PreToolUse", "tool_name": "Skill",
                   "tool_input": {"skill": "alpha", "args": f"please {self.canary}"}, "tool_use_id": self.canary,
                   "future_field": self.canary})
        [event] = events(self.h.home)
        self.assertLessEqual(set(event), EVENT_KEYS)
        self.assertEqual(event["schema"], "skill-use/0")
        self.assertEqual(event["skill"], "alpha")
        self.assertEqual(event["invoked_by"], "model")
        self.assertEqual(event["tool"], "claude-code")
        self.assertRegex(event["session"], r"^[0-9a-f]{16}$")
        self.assertRegex(event["project"], r"^[0-9a-f]{16}$")
        self.assertRegex(event["ts"], r"^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$")
        self.assert_no_canary()

    def test_typed_command_keeps_no_prompt_or_arguments(self):
        repo = self.project()
        self.hook({**self.common(repo), "hook_event_name": "UserPromptExpansion", "expansion_type": "slash_command",
                   "command_name": "my-plugin:beta", "command_args": f"--token {self.canary}",
                   "command_source": "plugin", "prompt": f"/my-plugin:beta --token {self.canary}"})
        [event] = events(self.h.home)
        self.assertEqual(event["skill"], "my-plugin:beta")
        self.assertEqual(event["invoked_by"], "user")
        self.assertEqual(event["command_source"], "plugin")
        self.assert_no_canary()

    def test_same_session_and_project_hash_alike_and_differ_from_others(self):
        repo = self.project()
        for sub, session in ((repo, "a"), (repo / "sub", "a"), (repo, "b")):
            self.hook({**self.common(sub), "session_id": session, "hook_event_name": "PreToolUse",
                       "tool_name": "Skill", "tool_input": {"skill": "alpha"}})
        a1, a2, b = events(self.h.home)
        self.assertEqual(a1["session"], a2["session"])
        self.assertNotEqual(a1["session"], b["session"])
        self.assertEqual(a1["project"], a2["project"])
        self.assertEqual(a1["project"], b["project"])
        self.assertNotEqual(a1["session"], hashlib.sha256(b"a").hexdigest()[:16], "the hash must be keyed")

    def test_skill_md_hash_for_a_user_skill(self):
        skill = self.h.skill(".claude/skills", "alpha")
        self.hook({**self.common(self.h.home), "hook_event_name": "PreToolUse", "tool_name": "Skill",
                   "tool_input": {"skill": "alpha"}})
        [event] = events(self.h.home)
        self.assertEqual(event["skill_sha256"], hashlib.sha256((skill / "SKILL.md").read_bytes()).hexdigest())
        self.assertNotIn("project", event)  # the home folder is not a repository

    def test_other_events_are_ignored(self):
        base = self.common(self.h.home)
        for data in ({**base, "hook_event_name": "PreToolUse", "tool_name": "Bash", "tool_input": {"command": "ls"}},
                     {**base, "hook_event_name": "UserPromptExpansion", "expansion_type": "mcp_prompt",
                      "command_name": "srv:prompt"},
                     {**base, "hook_event_name": "PreToolUse", "tool_name": "Skill",
                      "tool_input": {"skill": f"../../{self.canary}/x"}},
                     {**base, "hook_event_name": "Stop"}):
            self.hook(data)
        self.assertEqual(events(self.h.home), [])

    def test_bad_input_never_fails_and_is_counted(self):
        self.hook(None, raw="not json")
        self.hook(None, raw="[1, 2]")
        self.hook({"hook_event_name": "PreToolUse"}, "no-such-tool")
        self.hook({"hook_event_name": "PreToolUse"}, "claude-code", "--surprise")
        counts = json.loads((self.h.home / ".local/state/skill-hall/usage-errors.json").read_text())
        self.assertEqual(counts["bad-input"], 2)
        self.assertEqual(counts["unknown-tool"], 1)

    def test_unwritable_state_folder_still_exits_0(self):
        state = self.h.home / ".local" / "state"
        state.mkdir(parents=True)
        (state / "skill-hall").write_text("a file where the folder should be")
        self.hook({**self.common(self.h.home), "hook_event_name": "PreToolUse", "tool_name": "Skill",
                   "tool_input": {"skill": "alpha"}})

    def test_install_prints_a_hooks_block_and_changes_nothing(self):
        done = self.h.run("usage", "install", "claude-code")
        self.assertEqual(done.returncode, 0, done.stderr)
        block = json.loads(done.stdout[done.stdout.index("{"):done.stdout.rindex("}") + 1])
        self.assertEqual(block["hooks"]["PreToolUse"][0]["matcher"], "Skill")
        self.assertIn("UserPromptExpansion", block["hooks"])
        self.assertFalse((self.h.home / ".claude").exists())
        self.assertEqual(self.h.run("usage", "install", "zed").returncode, 2)
        self.assertEqual(self.h.run("usage").returncode, 2)


def otlp(records: list[dict], resource: dict | None = None) -> dict:
    def attrs(d: dict) -> list[dict]:
        out = []
        for k, v in d.items():
            if isinstance(v, bool):
                out.append({"key": k, "value": {"boolValue": v}})
            elif isinstance(v, int):
                out.append({"key": k, "value": {"intValue": str(v)}})
            elif isinstance(v, float):
                out.append({"key": k, "value": {"doubleValue": v}})
            else:
                out.append({"key": k, "value": {"stringValue": v}})
        return out
    return {"resourceLogs": [{"resource": {"attributes": attrs(resource or {"service.name": "claude-code"})},
                              "scopeLogs": [{"logRecords": [
                                  {"timeUnixNano": "1796000000000000000", "body": {"stringValue": r.pop("_body")},
                                   "attributes": attrs(r)} for r in records]}]}]}


class Receiver(unittest.TestCase):
    canary = "canary" + uuid.uuid4().hex[:12]

    def payload(self) -> dict:
        c = self.canary
        return otlp([
            {"_body": "claude_code.api_request", "event.name": "api_request", "event.timestamp": "2026-12-07T10:00:00Z",
             "session.id": f"s-{c}", "user.email": f"{c}-mail", "model": "claude-opus-5-5", "cost_usd": 0.5,
             "cost_usd_micros": 512345, "input_tokens": 100, "output_tokens": 20, "cache_read_tokens": 1000,
             "cache_creation_tokens": 5, "duration_ms": 1500, "skill.name": "alpha", "request_id": c,
             "query_source": c, "prompt.id": c},
            {"_body": "claude_code.api_request", "event.name": "api_request", "session.id": f"s-{c}",
             "cost_usd": 0.25, "skill.name": "third-party"},
            {"_body": "claude_code.api_request", "event.name": "api_request", "cost_usd": 0.1},
            {"_body": "claude_code.api_error", "event.name": "api_error", "error": f"failed {c}", "status_code": 529,
             "skill.name": "alpha"},
            {"_body": "claude_code.user_prompt", "event.name": "user_prompt", "prompt": f"secret {c}"},
            {"_body": "claude_code.tool_result", "event.name": "tool_result", "tool_name": "Bash",
             "tool_parameters": json.dumps({"full_command": f"echo {c}"})},
            {"_body": "claude_code.api_request", "event.name": "api_request", "skill.name": f"../{c}",
             "model": f"<script>{c}", "cost_usd": "nope"},
        ])

    def test_only_allowed_values_of_api_events_are_kept(self):
        now = datetime(2026, 12, 7, tzinfo=timezone.utc)
        out = [e for _, e in cost_events(self.payload(), b"k" * 32, now)]
        self.assertEqual(len(out), 5)
        first, redacted, none, error, hostile = out
        self.assertEqual(first["skill"], "alpha")
        self.assertEqual(first["cost_usd"], 0.512345)  # the integer micros win over the float
        self.assertEqual((first["input_tokens"], first["output_tokens"], first["cache_read_tokens"],
                          first["duration_ms"]), (100, 20, 1000, 1500))
        self.assertEqual(first["ts"], "2026-12-07T10:00:00Z")
        self.assertEqual(redacted["skill"], "third-party")
        self.assertIsNone(none["skill"])
        self.assertEqual((error["outcome"], error["status_code"], error["cost_usd"]), ("error", 529, None))
        self.assertIsNone(hostile["skill"])
        self.assertIsNone(hostile["model"])
        self.assertIsNone(hostile["cost_usd"])
        self.assertNotIn(self.canary, json.dumps(out))

    def test_over_http_on_loopback(self):
        h = Home(self)
        state = h.home / "state"
        server = Collector(state, port=0)
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        self.addCleanup(server.server_close)
        self.addCleanup(server.shutdown)
        base = f"http://127.0.0.1:{server.port}"

        def post(path: str, body: bytes, ctype: str = "application/json", **headers) -> int:
            req = urllib.request.Request(base + path, data=body, method="POST",
                                         headers={"Content-Type": ctype, **headers})
            try:
                with urllib.request.urlopen(req, timeout=10) as resp:
                    return resp.status
            except urllib.error.HTTPError as exc:
                return exc.code

        body = json.dumps(self.payload()).encode()
        self.assertEqual(post("/v1/logs", body), 200)
        self.assertEqual(post("/v1/logs", gzip.compress(body), **{"Content-Encoding": "gzip"}), 200)
        self.assertEqual(post("/v1/logs", b"\x0a\x00", "application/x-protobuf"), 415)
        self.assertEqual(post("/v1/logs", b"{not json"), 400)
        self.assertEqual(post("/v1/metrics", b"{}"), 200)
        self.assertEqual(post("/elsewhere", b"{}"), 404)
        self.assertEqual(post("/v1/logs", body, Host="attacker.example"), 400)
        written = [json.loads(line) for p in (state / "cost").glob("*.jsonl")
                   for line in p.read_text().splitlines()]
        self.assertEqual(len(written), 10)
        self.assertEqual(server.written, 10)
        for path in state.rglob("*"):
            if path.is_file():
                self.assertNotIn(self.canary.encode(), path.read_bytes())

    def test_collect_refuses_a_bad_port(self):
        h = Home(self)
        self.assertEqual(h.run("usage", "collect", "--port", "70000").returncode, 2)


if __name__ == "__main__":
    unittest.main()
