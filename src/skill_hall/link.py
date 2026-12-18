"""`skill-hall link`: make each source's skills reach the agent tools its `reach` names, on this machine.

A skill added to a source should load in every agent tool someone uses, not only in the one whose folder it was
linked into by hand. For each source with `reach`, link finds the agent tools that do not load a skill yet and plans
one link per folder: the skill's reference copy (its copy in the first source), linked by its folder name into the
personal folder those tools read. When several tools read one folder (Codex, Pi, Zed, Copilot and OpenCode all read
~/.agents/skills), one link serves them all, and the folder that serves the most is chosen first.

Nothing is written without --apply, and a path that already exists is never replaced: it is reported. Only links
are made, so the source stays the one place a skill is edited, and removing a link undoes it.
"""

from __future__ import annotations

import os
from dataclasses import dataclass, field
from pathlib import Path

from .agents import AgentTool
from .config import Config

# Folder roles a person's own skills go in. A plugin's, a synced and a built-in folder belong to something else.
WRITABLE = ("user", "global", "shared")


@dataclass
class Link:
    skill: str
    path: Path  # the link to make
    target: Path  # the skill's reference copy
    tools: list[str] = field(default_factory=list)  # the agent tool ids it makes the skill reach


@dataclass
class Plan:
    links: list[Link] = field(default_factory=list)
    skipped: list[tuple[str, str]] = field(default_factory=list)  # (skill, why)


def wanted_tools(reach: tuple, tier: str | None, all_ids: list[str]) -> list[str]:
    """The agent tool ids a source's reach names for a skill in this tier, in the catalog's tool order."""
    named: tuple[str, ...] = ()
    for key, tools in reach:
        if key is None or key == tier:
            named = tools
            if key == tier:
                break
    if "all" in named:
        return list(all_ids)
    return [t for t in all_ids if t in named]


def _writable(tool: AgentTool) -> list[Path]:
    return [f.path for f in tool.folders if f.role in WRITABLE]


def plan_links(cfg: Config, catalog, tools: list[AgentTool]) -> Plan:
    """What `link` would do, from a built catalog (catalog.build_catalog) and the agent tools it was built with."""
    plan = Plan()
    if not any(src.reach for src in cfg.sources):
        return plan
    instances = {i["id"]: i for i in catalog["instances"]}
    all_ids = [t.id for t in tools]
    by_id = {t.id: t for t in tools}
    planned: dict[Path, set[str]] = {}
    for skill in catalog["skills"]:
        found = sorted((ref["source"], ref.get("tier") or "", iid)
                       for iid in skill["instances"] for ref in instances[iid].get("sources") or [])
        if not found:
            continue
        number, tier, iid = found[0]
        source = cfg.sources[number - 1]
        wanted = wanted_tools(source.reach, tier or None, all_ids)
        if not wanted:
            continue
        name = skill["name"]
        if instances[iid].get("parse_error"):
            plan.skipped.append((name, "its SKILL.md front matter does not parse"))
            continue
        target = catalog.folders[iid]
        loaded = set(skill["agent_tools"])
        need = [t for t in wanted if t not in loaded]
        while need:
            first = by_id[need[0]]
            folders = _writable(first)
            if not folders:
                plan.skipped.append((name, f"{first.name} has no personal skills folder to link into"))
                need.pop(0)
                continue
            if any(target.name in planned.get(f, set()) for f in folders):
                need.pop(0)
                continue

            def serves(folder: Path) -> list[str]:
                return [t for t in need if folder in _writable(by_id[t])]

            best = max(folders, key=lambda f: (len(serves(f)), -folders.index(f)))
            served = serves(best)
            dest = best / target.name
            if dest.exists() or dest.is_symlink():
                plan.skipped.append((name, f"{dest} is already taken by something else"))
            else:
                planned.setdefault(best, set()).add(target.name)
                plan.links.append(Link(name, dest, target, served))
            need = [t for t in need if t not in served]
    return plan


def apply(plan: Plan) -> list[Link]:
    """Make each planned link that is still free; return the ones made."""
    made = []
    for link in plan.links:
        if link.path.exists() or link.path.is_symlink():
            continue
        link.path.parent.mkdir(parents=True, exist_ok=True)
        os.symlink(link.target, link.path, target_is_directory=True)
        made.append(link)
    return made
