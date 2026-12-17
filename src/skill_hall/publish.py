"""`skill-hall publish`: turn a skill library into one plugin marketplace that Claude Code and GitHub Copilot both read.

A company already has a way to put skills in front of everyone: Claude's organization plugins (synced from a GitHub
marketplace repo, available per group), Claude Code's managed settings, and Copilot's plugin marketplaces with team and
enterprise defaults. Publishing writes the library into that shape instead of installing anything itself:

    OUT/.claude-plugin/marketplace.json       the marketplace, as Claude Code reads it
    OUT/.github/plugin/marketplace.json       the same file where Copilot looks first (it also reads the one above)
    OUT/plugins/NAME-TIER/.claude-plugin/plugin.json
    OUT/plugins/NAME-TIER/skills/SKILL/...    each skill's files, without its evals/ folder
    OUT/settings/claude-code-managed.json     extraKnownMarketplaces + enabledPlugins for managed settings
    OUT/settings/copilot.json                 the same two keys for Copilot's organization or MDM settings
    OUT/PUBLISHED.md                          what to set where, per tier
    OUT/publish.json                          what was published: every skill, its tier and a hash of its files

One plugin per tier that holds a skill, so a tier maps to one availability setting. The plugin directory layout is the
one both tools read: a manifest at .claude-plugin/plugin.json (Copilot reads it there as a legacy manifest) and skills
in skills/NAME/SKILL.md. No version is written: Claude Code and Copilot then take the marketplace repo's commit as the
version, so every published change is an update.

OUT is usually a clone of the marketplace repo. Publishing owns only the paths above and rewrites them every time; any
other file there (README, .git, a workflow) is left alone. plugins/ is replaced only when publish.json says an earlier
publish wrote it.
"""

from __future__ import annotations

import hashlib
import json
import os
import re
import shutil
import tempfile
from dataclasses import dataclass, field
from pathlib import Path

from . import __version__
from .files import write_text_atomic
from .library import TIERS, Finding, check_layout, check_policy, front_matter, skills_under

PUBLISH_SCHEMA = "skill-hall/publish@0"
_MARKET_NAME = re.compile(r"^[a-z0-9](?:[a-z0-9-]{0,40}[a-z0-9])?$")
_REPO = re.compile(r"^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})/[A-Za-z0-9._-]{1,100}$")
# Names Claude Code refuses for a marketplace (its marketplace reference), and the prefix it keeps for claude.ai.
RESERVED = {"claude-code-marketplace", "claude-code-plugins", "claude-plugins-official", "anthropic-marketplace",
            "anthropic-plugins", "agent-skills", "anthropic-agent-skills", "life-sciences", "knowledge-work-plugins",
            "claude-for-legal", "claude-for-financial-services", "financial-services-plugins", "first-party-plugins",
            "claude-tag-plugins", "claude-community", "claude-plugins-community", "healthcare",
            "anthropic-plugin-directory", "claude-plugin-directory", "inline", "builtin", "skills-dir", "synced",
            "claude-plugin-test"}
SKIPPED_FOLDERS = {"evals"}  # never shipped: the evals that judge a skill stay in the library
# Never shipped anywhere in a skill, as `skill-hall serve` serves: hidden files and folders (.env, .git, editor
# state), build and package caches, compiled Python. A marketplace repo is read by everyone the admin gives it to.
SKIPPED_ANYWHERE = {"__pycache__", "node_modules", ".venv"}
OWNED = (".claude-plugin/marketplace.json", ".github/plugin/marketplace.json", "settings/claude-code-managed.json",
         "settings/copilot.json", "PUBLISHED.md", "publish.json")

# What each tier means once published: whether the plugin starts on, and the availability to give it in Claude's
# organization plugin settings and Copilot's team settings.
TIER_POLICY = {
    "always-on": {"default_enabled": True, "managed": True, "claude_org": "Required",
                  "copilot": "on by default for the enterprise, and pinned in managed settings"},
    "core": {"default_enabled": True, "managed": True, "claude_org": "Installed by default",
             "copilot": "on by default for every team"},
    "domain": {"default_enabled": False, "managed": False, "claude_org": "Available, installed by default for the "
               "owning team's group", "copilot": "on by default for the owning team"},
    "experimental": {"default_enabled": False, "managed": False, "claude_org": "Available to a pilot group only",
                     "copilot": "available, off by default"},
    "vendor": {"default_enabled": False, "managed": False, "claude_org": "Available",
               "copilot": "available, off by default"},
}
TIER_TEXT = {
    "always-on": "Skills every session needs. Required for everyone.",
    "core": "Reviewed, broadly useful skills. On by default.",
    "domain": "Skills for one team's work. On for that team.",
    "experimental": "Drafts being tried out. Off unless a pilot group turns them on.",
    "vendor": "Skills from outside the company, Apache-2.0, origin recorded. Off by default.",
}


class PublishError(Exception):
    """Publishing cannot go on: a bad name, a library that fails its layout or policy, an output folder not ours."""


class PublishUsageError(PublishError):
    """Asked for wrongly: exit 2."""


@dataclass
class Published:
    out: Path
    plugins: dict[str, list[str]] = field(default_factory=dict)  # plugin name -> skill names
    skipped: list[tuple[str, str]] = field(default_factory=list)  # (skill, reason)
    notes: list[Finding] = field(default_factory=list)


def _skill_files(folder: Path) -> list[Path]:
    """The plain files to ship: no link, nothing hidden, no cache folder or compiled Python, not the evals folder."""
    files = []
    for dirpath, dirnames, filenames in os.walk(folder, followlinks=False):
        here = Path(dirpath)
        if here == folder:
            dirnames[:] = [d for d in dirnames if d not in SKIPPED_FOLDERS]
        dirnames[:] = sorted(d for d in dirnames if not d.startswith(".") and d not in SKIPPED_ANYWHERE
                             and not (here / d).is_symlink())
        for name in sorted(filenames):
            path = here / name
            if name.startswith(".") or name.endswith(".pyc"):
                continue
            if not path.is_symlink() and path.is_file():
                files.append(path)
    return files


def _digest(folder: Path, files: list[Path]) -> str:
    h = hashlib.sha256()
    for path in files:
        h.update(path.relative_to(folder).as_posix().encode() + b"\0")
        h.update(hashlib.sha256(path.read_bytes()).digest())
    return h.hexdigest()


def _json(value: object) -> str:
    return json.dumps(value, indent=2, ensure_ascii=False) + "\n"


def _write(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    write_text_atomic(path, text)


def _description(skill_md: Path) -> str:
    meta = front_matter(skill_md) or {}
    value = meta.get("description")
    return value.strip() if isinstance(value, str) else ""


def _status(skill_md: Path) -> str | None:
    meta = front_matter(skill_md) or {}
    metadata = meta.get("metadata")
    status = metadata.get("status") if isinstance(metadata, dict) else None
    return status if isinstance(status, str) else None


def _check_out(out: Path) -> bool:
    """Whether OUT holds an earlier publish (so plugins/ is ours to replace). Raises when plugins/ is someone else's."""
    if out.exists() and not out.is_dir():
        raise PublishUsageError(f"--out {out} is a file, not a folder")
    # A link anywhere on an owned path (the file, or a folder such as .claude-plugin/ or settings/) would send the
    # write somewhere else.
    for rel in OWNED + ("plugins",):
        parts = Path(rel).parts
        for n in range(1, len(parts) + 1):
            if (out.joinpath(*parts[:n])).is_symlink():
                raise PublishError(f"{out.joinpath(*parts[:n])} is a symlink; publishing writes only real files")
    record = out / "publish.json"
    ours = False
    if record.is_file():
        try:
            ours = json.loads(record.read_text(encoding="utf-8")).get("schema") == PUBLISH_SCHEMA
        except (OSError, ValueError, AttributeError):
            ours = False
    plugins = out / "plugins"
    if plugins.exists() and not ours and any(plugins.iterdir()):
        raise PublishError(f"{plugins} already holds files and no publish.json says skill-hall wrote them; publish "
                           "into an empty folder or a clone of a marketplace repo that skill-hall publishes")
    return ours


def publish(library: Path, out: Path, name: str, owner: str, repo: str | None = None,
            include_deprecated: bool = False) -> Published:
    if not _MARKET_NAME.match(name):
        raise PublishUsageError(f"--name {name!r}: use 2 to 42 lowercase letters, digits and hyphens")
    if name in RESERVED or name.startswith("claudeai-") or ("claude" in name or "anthropic" in name):
        raise PublishUsageError(f"--name {name!r} is reserved or reads as an official Anthropic or Claude marketplace, which Claude Code refuses")
    if not owner.strip() or len(owner) > 100:
        raise PublishUsageError("--owner must name the team or company that maintains the marketplace")
    if repo is not None and not _REPO.match(repo):
        raise PublishUsageError(f"--repo {repo!r}: give the marketplace repo as OWNER/NAME")
    root = library / "skills"
    if not root.is_dir():
        raise PublishUsageError(f"{library} has no skills/ folder; run `skill-hall init` first")
    found = check_layout(root) + check_policy(root)
    fails = [f for f in found if f.level == "FAIL"]
    if fails:
        raise PublishError("the library does not pass `skill-hall check` (layout and policy); fix these first:\n"
                           + "\n".join(f"  {f.code} {f.path}: {f.message}" for f in fails))
    ours = _check_out(out)
    result = Published(out=out, notes=[f for f in found if f.level != "FAIL"])

    by_tier: dict[str, list[tuple[str, Path]]] = {t: [] for t in TIERS}
    for tier, skill, folder in sorted(skills_under(root)):
        if _status(folder / "SKILL.md") == "deprecated" and not include_deprecated:
            result.skipped.append((skill, "deprecated"))
            continue
        by_tier[tier].append((skill, folder))

    out.mkdir(parents=True, exist_ok=True)
    staging = Path(tempfile.mkdtemp(prefix=".skill-hall-publish.", dir=out))  # same file system: the swap is a rename
    try:
        entries = []
        record_skills = []
        for tier in TIERS:
            skills = by_tier[tier]
            if not skills:
                continue
            plugin = f"{name}-{tier}"
            pdir = staging / plugin
            policy = TIER_POLICY[tier]
            manifest = {"name": plugin, "description": f"{TIER_TEXT[tier]} ({len(skills)} skills)",
                        "author": {"name": owner}, "keywords": ["skills", tier]}
            if repo:
                manifest["repository"] = f"https://github.com/{repo}"
            _write(pdir / ".claude-plugin" / "plugin.json", _json(manifest))
            for skill, folder in skills:
                files = _skill_files(folder)
                at = folder
                try:
                    for at in files:
                        target = pdir / "skills" / skill / at.relative_to(folder)
                        target.parent.mkdir(parents=True, exist_ok=True)
                        shutil.copyfile(at, target)
                    at = folder
                    digest = _digest(folder, files)
                except OSError as exc:  # a file this user cannot read, or one removed while publishing
                    where = at.relative_to(folder).as_posix() if at != folder else "its files"
                    raise PublishError(f"{skill}: cannot read {where} ({exc.strerror or exc.__class__.__name__}); "
                                       "fix its permissions and publish again. Nothing was published.") from None
                record_skills.append({"name": skill, "tier": tier, "plugin": plugin, "files": len(files),
                                      "sha256": digest,
                                      "description": _description(folder / "SKILL.md")[:200]})
            result.plugins[plugin] = [s for s, _ in skills]
            entries.append({"name": plugin, "source": f"./plugins/{plugin}", "description": manifest["description"],
                            "category": tier, "tags": ["skills", tier],
                            "defaultEnabled": policy["default_enabled"]})
        if not entries:
            raise PublishError("the library holds no skill to publish")

        marketplace = {"name": name, "owner": {"name": owner},
                       "description": f"Skills from {owner}'s library, one plugin per tier. Published by skill-hall.",
                       "plugins": entries}
        # No component fields in an entry: each plugin's skills/ folder is found by default by both tools.
        source = {"source": "github", "repo": repo} if repo else {"source": "github", "repo": "OWNER/REPO"}
        managed = {"extraKnownMarketplaces": {name: {"source": source}},
                   "enabledPlugins": {f"{e['name']}@{name}": True for e in entries
                                      if TIER_POLICY[e["category"]]["managed"]}}
        record = {"schema": PUBLISH_SCHEMA, "tool": {"name": "skill-hall", "version": __version__},
                  "marketplace": name, "owner": owner, "repo": repo,
                  "plugins": {p: s for p, s in result.plugins.items()}, "skills": record_skills,
                  "skipped": [{"name": s, "reason": r} for s, r in result.skipped]}

        # Swap in: the owned files are written in place; plugins/ is replaced as a whole.
        plugins = out / "plugins"
        old = None
        if plugins.exists():
            if not ours and any(plugins.iterdir()):  # checked above; checked again in case it changed
                raise PublishError(f"{plugins} is not skill-hall's to replace")
            old = staging.with_name(staging.name + ".old")
            os.replace(plugins, old)
        os.replace(staging, plugins)
        staging = old  # removed below
        text = _json(marketplace)
        _write(out / ".claude-plugin" / "marketplace.json", text)
        _write(out / ".github" / "plugin" / "marketplace.json", text)
        _write(out / "settings" / "claude-code-managed.json", _json(managed))
        _write(out / "settings" / "copilot.json", _json(managed))
        _write(out / "PUBLISHED.md", render(record, repo))
        _write(out / "publish.json", _json(record))
    finally:
        if staging is not None and staging.exists():
            shutil.rmtree(staging, ignore_errors=True)
    return result


def render(record: dict, repo: str | None) -> str:
    name = record["marketplace"]
    where = repo or "OWNER/REPO"
    lines = [
        f"# {name}: published skills",
        "",
        f"Written by `skill-hall publish` (skill-hall {record['tool']['version']}) from the skill library. Do not edit "
        "these files by hand: publish again instead.",
        "",
        "## Plugins",
        "",
        "| Plugin | Tier | Skills | Starts on | Claude organization availability | Copilot |",
        "|---|---|---|---|---|---|",
    ]
    for plugin, skills in record["plugins"].items():
        tier = plugin[len(name) + 1:]
        p = TIER_POLICY[tier]
        lines.append(f"| `{plugin}` | {tier} | {len(skills)} | {'yes' if p['default_enabled'] else 'no'} | "
                     f"{p['claude_org']} | {p['copilot']} |")
    lines += [
        "",
        "## Where to set it",
        "",
        f"- **Claude (claude.ai, Cowork, Claude Code), organization admin:** add `{where}` as a GitHub marketplace on "
        "the organization's plugins page, so it syncs on every push, then give each plugin the availability in the "
        "table above (per group where the table names one).",
        "- **Claude Code on managed machines:** merge `settings/claude-code-managed.json` into managed settings. It "
        "registers the marketplace and turns on the always-on and core plugins.",
        f"- **Copilot CLI:** `copilot plugin marketplace add {where}`; organization or MDM policy can pin the same "
        "two keys (`settings/copilot.json`). Team maintainers pick the plugins that are on by default for their team.",
        "- **Microsoft 365 Copilot:** not written yet. Its skills are deployed as app packages in the admin center.",
        "",
        "## Skills",
        "",
        "| Skill | Tier | Files | Content hash |",
        "|---|---|---|---|",
    ]
    for s in record["skills"]:
        lines.append(f"| {s['name']} | {s['tier']} | {s['files']} | `{s['sha256'][:12]}` |")
    if record["skipped"]:
        lines += ["", "Not published: " + ", ".join(f"{s['name']} ({s['reason']})" for s in record["skipped"])]
    lines.append("")
    return "\n".join(lines)
