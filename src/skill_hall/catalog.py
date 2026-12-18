"""Build the catalog: every skill folder from the sources and the agent tools' folders, grouped by name.

An instance is one folder on disk (by real path). A skill is one name. A variant is one content hash. Findings are
computed here, once, so `catalog --check` and anything that reads catalog.json agree.
"""

from __future__ import annotations

import math
import os
import re
from dataclasses import dataclass, field
from datetime import datetime, timezone
from pathlib import Path

from . import __version__
from .agents import FolderSpec, agent_tools
from .config import Config
from .paths import HomeScrubber
from .scan import Found, SkillDoc, Variant, Walk, git_info, read_skill_md, variant_of, walk_for_skills

SCHEMA = "skill-hall/catalog@0"
KINDS = ("DUPLICATE", "FORK", "PARSE", "UNREADABLE")


TOO_LARGE = "file over 50 MB; recorded by size, not hashed"


def tokens(n_bytes: int) -> int:
    """The token estimate used throughout: bytes divided by 4, rounded up."""
    return math.ceil(n_bytes / 4)


@dataclass
class Instance:
    real: Path
    seen: set[Path] = field(default_factory=set)
    sources: list[dict] = field(default_factory=list)  # {"source": n, "tier": str|None, "in_layout": bool}
    reach: list[dict] = field(default_factory=list)  # {"agent_tool", "listed_as", "via", "loaded"}
    doc: SkillDoc | None = None
    variant: Variant | None = None
    id: str = ""

    @property
    def name(self) -> str:
        return (self.doc.name if self.doc and self.doc.name else None) or self.real.name

    @property
    def counted(self) -> bool:
        """A skill an agent tool loads, or one sitting where its source's layout puts skills."""
        return any(s["in_layout"] for s in self.sources) or any(r["loaded"] for r in self.reach)


def _depth_ok(spec: FolderSpec, found: Found) -> bool:
    if spec.depth == "children":
        return found.depth == 1
    if spec.depth == "grandchildren":
        return found.depth == 2
    return True


class Catalog(dict):
    """The catalog as it is written, all text, and beside it what an export is made from: as_found, the folder each
    instance id was read from, and the top folders of the sources' repositories. The text is for showing: it cannot
    always be turned back into a path (a name that is not UTF-8).

    as_found is the same catalog with its free texts (descriptions, reasons, messages) as their files hold them, the
    home path included: an export must look for the folders it labels before that path is rewritten. Never write it."""

    def __init__(self, data: dict, as_found: dict, folders: dict[str, Path], git_roots: list[Path]) -> None:
        super().__init__(data)
        self.as_found = as_found
        self.folders = folders
        self.git_roots = git_roots


def build_catalog(cfg: Config, home: Path, now: datetime | None = None) -> Catalog:
    now = now or datetime.now(timezone.utc)
    scrub = HomeScrubber(home)
    walks: dict[Path, Walk] = {}

    def walk(root: Path) -> Walk:
        if root not in walks:
            walks[root] = walk_for_skills(root)
        return walks[root]

    instances: dict[Path, Instance] = {}

    def instance(found: Found) -> Instance:
        inst = instances.setdefault(found.real, Instance(real=found.real))
        inst.seen.add(found.path)
        return inst

    unreadable: list[tuple[Path, str]] = []

    # Sources, in order of precedence. Their repositories are the only places git runs (scan.py says why).
    sources_out = []
    git_roots: list[Path] = []
    for n, src in enumerate(cfg.sources, start=1):
        w = walk(src.path)
        if not w.exists:
            unreadable.append((src.path, "source folder does not exist"))
        layout_depth = 2 if src.layout == "tiers" else 1
        in_layout_reals: set[Path] = set()
        for found in w.found:
            inst = instance(found)
            in_layout = found.depth == layout_depth
            tier = found.path.relative_to(src.path).parts[0] if src.layout == "tiers" and in_layout else None
            entry = {"source": n, "tier": tier, "in_layout": in_layout}
            if entry not in inst.sources:
                inst.sources.append(entry)
            if in_layout:
                in_layout_reals.add(found.real)
        count = len(in_layout_reals)
        info = git_info(src.path) if w.exists else None
        if info is not None and info["root"] not in git_roots:
            git_roots.append(info["root"])
        sources_out.append({
            "index": n, "path": src.path, "kind": "folder", "layout": src.layout, "private": src.private,
            "exists": w.exists,
            "git": None if info is None else {"root": info["root"], "head": info["head"], "dirty": info["dirty"]},
            "skills": count,
        })

    # Agent tools: every folder each one reads, and which copies it loads.
    tools = agent_tools(home, cfg.agents)
    tool_entries: dict[str, list[tuple[FolderSpec, Instance, int]]] = {}
    folders_out: dict[str, list[dict]] = {}
    for tool in tools:
        entries = []
        folders_out[tool.id] = []
        for order, spec in enumerate(tool.folders):
            w = walk(spec.path)
            folders_out[tool.id].append({"path": spec.path, "role": spec.role, "depth": spec.depth, "prefix": spec.prefix,
                                         "plugin": spec.plugin, "exists": w.exists})
            for found in w.found:
                inst = instance(found)  # every SKILL.md below a folder is catalogued, loaded or not
                if _depth_ok(spec, found):
                    entries.append((spec, inst, order))
        tool_entries[tool.id] = entries

    for w in walks.values():
        unreadable.extend((p.path, p.reason) for p in w.problems)

    # Read every instance once.
    for inst in instances.values():
        inst.doc = read_skill_md(inst.real / "SKILL.md", inst.real.name)
        inst.variant = variant_of(inst.real, cfg.ignore, _git_root_for(inst.real, git_roots))
        if inst.doc.unreadable:
            unreadable.append((inst.real / "SKILL.md", inst.doc.unreadable))
        for big in inst.variant.large_files:
            unreadable.append((big, TOO_LARGE))

    ordered = sorted(instances.values(), key=lambda i: str(i.real))
    for n, inst in enumerate(ordered, start=1):
        inst.id = f"i{n}"

    known = [(kf, os.path.realpath(kf.path)) for kf in cfg.known_forks]

    def registered(inst: Instance) -> str | None:
        for kf, real in known:
            if real == str(inst.real) or kf.path in inst.seen:
                return kf.reason
        return None

    # Reach, and DUPLICATE per agent tool (distinct copies only: one folder reached twice through links is one copy).
    findings: list[dict] = []
    overrides: dict[str, list[dict]] = {}
    tools_out = []
    for tool in tools:
        by_name: dict[str, list[tuple[FolderSpec, Instance, int]]] = {}
        for spec, inst, order in tool_entries[tool.id]:
            by_name.setdefault(inst.name, []).append((spec, inst, order))
        loaded_pairs = set()
        for name, group in sorted(by_name.items()):
            distinct: dict[Path, tuple[FolderSpec, Instance, int]] = {}
            orders: dict[Path, list[int]] = {}
            for spec, inst, order in group:
                distinct.setdefault(inst.real, (spec, inst, order))
                orders.setdefault(inst.real, []).append(order)
            kept_reals = set(distinct)
            if tool.winner == "first" and len(distinct) > 1:
                kept_reals = {min(distinct, key=lambda r: (min(orders[r]), str(r)))}
            elif tool.winner == "last" and len(distinct) > 1:
                kept_reals = {max(distinct, key=lambda r: (max(orders[r]), str(r)))}
            for spec, inst, order in group:
                listed = _listed_as(spec, inst.name)
                loaded = inst.real in kept_reals
                inst.reach.append({"agent_tool": tool.id, "listed_as": listed, "via": spec.path, "loaded": loaded})
                if loaded:
                    loaded_pairs.add((listed, inst.real))
            if len(distinct) > 1:
                copies = sorted(distinct.values(), key=lambda e: (e[2], str(e[1].real)))
                listed_as = sorted({_listed_as(s, i.name) for s, i, _ in copies})
                # An override someone meant: the tool loads one copy, and every copy but one is in known_forks. The
                # agent sees one skill, so nothing is wrong; it is listed under the tool, not as a finding. A tool that
                # lists each copy shows the agent two skills, so registering a copy there quiets only FORK.
                unregistered = [i for _, i, _ in copies if registered(i) is None]
                if tool.winner in ("first", "last") and len(unregistered) <= 1:
                    overrides.setdefault(tool.id, []).append({
                        "name": name, "instances": [i.id for _, i, _ in copies],
                        "reasons": sorted({r for _, i, _ in copies if (r := registered(i)) is not None}),
                    })
                    continue
                shown = "" if listed_as == [name] else f" ({', '.join(listed_as)})"
                findings.append({
                    "kind": "DUPLICATE", "agent_tool": tool.id, "name": name, "listed_as": listed_as,
                    "instances": [i.id for _, i, _ in copies], "paths": [i.real for _, i, _ in copies],
                    "rule": tool.duplicate_rule,
                    "message": f"{tool.name} reads {len(copies)} different copies named {name}{shown}. "
                               f"{tool.duplicate_rule}",
                })
        listing_tokens_estimate = sum(tokens(instances[real].doc.listing_bytes) for _, real in loaded_pairs)
        tools_out.append({
            "id": tool.id, "name": tool.name, "docs": tool.docs, "folders": folders_out[tool.id],
            "duplicate_rule": tool.duplicate_rule, "loads": len(loaded_pairs),
            "registered_overrides": overrides.get(tool.id, []),
            "listing_tokens_estimate": listing_tokens_estimate,
            "not_read": tool.not_read, "notes": tool.notes,
        })

    # Skills and FORK.
    skills_out = []
    by_skill: dict[str, list[Instance]] = {}
    for inst in ordered:
        if inst.counted:
            by_skill.setdefault(inst.name, []).append(inst)
    forks_registered = 0
    for name, group in sorted(by_skill.items()):
        variants: dict[str, list[Instance]] = {}
        for inst in group:
            variants.setdefault(inst.variant.digest, []).append(inst)
        ref = _reference_variant(group)
        variants_out = []
        unregistered = []
        for digest, members in sorted(variants.items(), key=lambda kv: (kv[0] != ref, kv[0])):
            reg = []
            for inst in members:
                if digest == ref:
                    continue
                reason = registered(inst)
                if reason is None:
                    unregistered.append(inst)
                else:
                    reg.append({"instance": inst.id, "reason": reason})
            forks_registered += len(reg)
            variants_out.append({"variant": digest, "reference": digest == ref, "instances": [i.id for i in members],
                                 "registered_forks": reg})
        tools_loading = sorted({r["agent_tool"] for i in group for r in i.reach if r["loaded"]})
        skills_out.append({"name": name, "instances": [i.id for i in group], "reference_variant": ref,
                           "variants": variants_out, "agent_tools": tools_loading})
        if unregistered:
            findings.append({
                "kind": "FORK", "name": name, "reference_variant": ref,
                "instances": [i.id for i in unregistered], "paths": [i.real for i in unregistered],
                "message": f"{name} has {len(variants)} variants; "
                           + ("1 copy differs from the reference and is not in known_forks." if len(unregistered) == 1 else
                              f"{len(unregistered)} copies differ from the reference and are not in known_forks."),
            })

    # PARSE and UNREADABLE.
    for inst in ordered:
        if inst.doc.error:
            findings.append({"kind": "PARSE", "name": inst.name, "instances": [inst.id], "paths": [inst.real / "SKILL.md"],
                             "message": inst.doc.error})
    seen_unreadable = set()
    for path, reason in sorted(unreadable, key=lambda pr: (str(pr[0]), pr[1])):
        if (path, reason) in seen_unreadable:
            continue
        seen_unreadable.add((path, reason))
        findings.append({"kind": "UNREADABLE", "paths": [path], "message": reason})

    findings.sort(key=lambda f: (KINDS.index(f["kind"]), f.get("agent_tool") or "", f.get("name") or "",
                                 str(f["paths"][0]) if f.get("paths") else ""))
    counts = {k: sum(1 for f in findings if f["kind"] == k) for k in KINDS}
    check_failures = counts["DUPLICATE"] + counts["FORK"]

    catalog = {
        "schema": SCHEMA,
        "generated_at": now.strftime("%Y-%m-%dT%H:%M:%SZ"),
        "tool": {"name": "skill-hall", "version": __version__},
        "estimates": "Token figures are estimates: bytes divided by 4, rounded up.",
        "config": {"path": cfg.path, "found": cfg.found},
        "sources": sources_out,
        "agent_tools": tools_out,
        "instances": [_instance_out(i) for i in ordered],
        "skills": skills_out,
        "findings": findings,
        "summary": {
            "skills": len(skills_out), "instances": len(ordered),
            "variants": sum(len(s["variants"]) for s in skills_out),
            "findings": counts, "forks_registered": forks_registered,
            "check": "fail" if check_failures else "pass",
        },
    }
    return Catalog(_paths_to_text(catalog, scrub.path, scrub.text), _paths_to_text(catalog, scrub.path, str),
                   {i.id: i.real for i in ordered}, git_roots)


def _git_root_for(real: Path, roots: list[Path]) -> Path | None:
    """The deepest root, among the sources' repositories, that holds this folder; None outside all of them."""
    holding = [r for r in roots if r == real or r in real.parents]
    return max(holding, key=lambda r: len(r.parts)) if holding else None


def _listed_as(spec: FolderSpec, name: str) -> str:
    return f"{spec.prefix}:{name}" if spec.prefix else name


def _reference_variant(group: list[Instance]) -> str:
    """The variant in the first source (config order) that holds this name where its layout puts skills; else the
    variant loaded by the most agent tools, ties broken by path."""
    in_sources = [(s["source"], str(i.real), i) for i in group for s in i.sources if s["in_layout"]]
    if in_sources:
        return min(in_sources, key=lambda t: (t[0], t[1]))[2].variant.digest
    def weight(inst: Instance):
        return (-len({r["agent_tool"] for r in inst.reach if r["loaded"]}), str(inst.real))
    return min(group, key=weight).variant.digest


def _instance_out(inst: Instance) -> dict:
    doc = inst.doc
    return {
        "id": inst.id,
        "path": inst.real,
        "name": inst.name,
        "name_source": "frontmatter" if doc.name else "folder",
        "description": doc.description,
        "frontmatter": doc.frontmatter,
        "variant": inst.variant.digest,
        "hash_basis": inst.variant.basis,
        "files": inst.variant.files,
        "bytes": inst.variant.bytes,
        "skill_md_bytes": doc.skill_md_bytes,
        "listing_tokens_estimate": tokens(doc.listing_bytes),
        "body_tokens_estimate": tokens(doc.body_bytes),
        "seen_at": sorted(inst.seen, key=str),
        "sources": inst.sources,
        "reached_by": sorted(inst.reach, key=lambda r: (r["agent_tool"], str(r["via"]))),
        "counted": inst.counted,
        "parse_error": doc.error,
    }


_OTHER_HALVES = re.compile("[\ud800-\udc7f\udd00-\udfff]")  # surrogateescape covers U+DC80 to U+DCFF

def _clean(text: str) -> str:
    """Text that encodes as UTF-8. Bytes in a file name that are not UTF-8 (read as U+DC80 to U+DCFF) show as U+FFFD,
    and so does any other half of a UTF-16 pair, such as one a YAML or JSON escape builds in the configuration."""
    whole = _OTHER_HALVES.sub("\ufffd", text)
    return whole.encode("utf-8", "surrogateescape").decode("utf-8", "replace")


def _paths_to_text(value, path, text):
    """Every Path becomes text through `path`, every string goes through `text`, and both are made encodable."""
    if isinstance(value, Path):
        return _clean(path(value))
    if isinstance(value, str):
        return _clean(text(value))
    if isinstance(value, dict):
        return {_clean(text(str(k))): _paths_to_text(v, path, text) for k, v in value.items()}
    if isinstance(value, (list, tuple, set)):
        return [_paths_to_text(v, path, text) for v in value]
    return value
