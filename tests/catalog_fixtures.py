"""A throwaway home folder for running `skill-hall catalog` as a program.

The home folder's name carries a unique token, so a test can search every output file for it. Git commands drop
every GIT_* variable from the environment, and the home folder's own (empty) git configuration is the only one read.
"""

from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys
import tempfile
import uuid
from pathlib import Path

AT = "@"  # joined at run time, so no address-shaped text sits in the test files


def clean_env(home: Path) -> dict[str, str]:
    env = {k: v for k, v in os.environ.items() if not k.startswith("GIT_") and not k.startswith("XDG_")}
    env["HOME"] = str(home)
    env["PYTHONDONTWRITEBYTECODE"] = "1"
    env["SKILL_HALL_SCHEDULER"] = "none"  # `hub join` in a test never sets up a real timer on the machine running it
    return env


class Home:
    def __init__(self, test, linked_home: bool = False) -> None:
        self.root = Path(tempfile.mkdtemp(prefix="skill-hall-test-"))
        test.addCleanup(shutil.rmtree, self.root, True)
        self.token = "tok" + uuid.uuid4().hex[:10]
        self.home = self.root / f"home-{self.token}"
        if linked_home:  # HOME is a link to the real folder, so resolved paths name the real one
            self.real_home = self.root / f"real-{self.token}"
            self.real_home.mkdir()
            os.symlink(self.real_home, self.home)
        else:
            self.home.mkdir()
            self.real_home = self.home
        self.out = self.root / "out"

    # Building the tree.
    def skill(self, folder: str, name: str, body: str = "Do the one thing this skill is for.\n",
              description: str | None = None, frontmatter: str | None = None, files: dict | None = None) -> Path:
        d = self.home / folder / name
        d.mkdir(parents=True, exist_ok=True)
        if frontmatter is None:
            frontmatter = f"name: {name}\ndescription: {description or 'Helps with ' + name + ' work.'}\n"
        (d / "SKILL.md").write_text(f"---\n{frontmatter}---\n\n{body}", encoding="utf-8")
        for rel, content in (files or {}).items():
            p = d / rel
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_bytes(content if isinstance(content, bytes) else content.encode("utf-8"))
        return d

    def link(self, link: str, target) -> Path:
        path = self.home / link
        path.parent.mkdir(parents=True, exist_ok=True)
        os.symlink(target, path)
        return path

    def copy(self, src: Path, dest: str) -> Path:
        target = self.home / dest
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copytree(src, target, symlinks=True)
        return target

    def config(self, data: dict) -> Path:
        path = self.home / ".config" / "skill-hall" / "config.yaml"
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(json.dumps(data, indent=2), encoding="utf-8")  # JSON is valid YAML
        return path

    def plugin(self, plugin: str, marketplace: str, skills: dict[str, Path | None]) -> Path:
        """An enabled, user-scope Claude Code plugin; each skill is a copy of the given folder, or a new one."""
        key = f"{plugin}{AT}{marketplace}"
        install = self.home / ".claude" / "plugins" / "cache" / marketplace / plugin / "1.0.0"
        for name, src in skills.items():
            if src is None:
                self.skill(str((install / "skills").relative_to(self.home)), name)
            else:
                shutil.copytree(src, install / "skills" / name, symlinks=True)
        settings_path = self.home / ".claude" / "settings.json"
        settings = json.loads(settings_path.read_text()) if settings_path.is_file() else {}
        settings.setdefault("enabledPlugins", {})[key] = True
        settings_path.parent.mkdir(parents=True, exist_ok=True)
        settings_path.write_text(json.dumps(settings))
        installed_path = self.home / ".claude" / "plugins" / "installed_plugins.json"
        installed = json.loads(installed_path.read_text()) if installed_path.is_file() else {"version": 2, "plugins": {}}
        installed["plugins"][key] = [{"scope": "user", "installPath": str(install), "version": "1.0.0"}]
        installed_path.write_text(json.dumps(installed))
        return install

    def git(self, repo: Path, *args: str) -> str:
        cmd = ["git", "-c", "user.name=fixture", "-c", f"user.email=fixture{AT}example.invalid", "-c", "commit.gpgsign=false",
               "-c", "init.defaultBranch=main", "-C", str(repo), *args]
        done = subprocess.run(cmd, env=clean_env(self.home), capture_output=True, text=True, timeout=60)
        if done.returncode != 0:
            raise AssertionError(f"git {' '.join(args)} failed: {done.stderr}")
        return done.stdout.strip()

    # Running the command.
    def run(self, *args: str, env: dict | None = None, timeout: int = 300) -> subprocess.CompletedProcess:
        return subprocess.run([sys.executable, "-m", "skill_hall", *args], env={**clean_env(self.home), **(env or {})},
                              cwd=self.home, capture_output=True, text=True, timeout=timeout)

    def catalog(self, *extra: str, env: dict | None = None, timeout: int = 300):
        """(completed process, catalog.json as a dict or None when the command wrote none)."""
        path = self.out / "catalog.json"
        path.unlink(missing_ok=True)  # so a run that writes nothing cannot pass on an earlier run's file
        done = self.run("catalog", "--out", str(self.out), *extra, env=env, timeout=timeout)
        data = json.loads(path.read_text(encoding="utf-8")) if path.is_file() else None
        return done, data


def findings(data: dict | None, kind: str) -> list[dict]:
    return [f for f in (data or {}).get("findings", []) if f["kind"] == kind]


def instance_at(data: dict, rel: str) -> dict | None:
    return next((i for i in data["instances"] if i["path"] == "~/" + rel), None)
