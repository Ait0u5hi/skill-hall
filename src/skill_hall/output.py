"""Write catalog.json and CATALOG.md. Paths in both are already home-relative (catalog.build_catalog)."""

from __future__ import annotations

import json
import os
import tempfile
from pathlib import Path


def write_outputs(catalog: dict, out_dir: Path) -> list[Path]:
    out_dir.mkdir(parents=True, exist_ok=True)
    written = []
    for name, text in (("catalog.json", json.dumps(catalog, indent=2, ensure_ascii=False, allow_nan=False) + "\n"),
                       ("CATALOG.md", render_markdown(catalog))):
        target = out_dir / name
        fd, tmp = tempfile.mkstemp(prefix=f".{name}.", dir=out_dir)
        try:
            with os.fdopen(fd, "w", encoding="utf-8") as fh:
                fh.write(text)
            os.replace(tmp, target)
        except BaseException:
            if os.path.exists(tmp):
                os.unlink(tmp)
            raise
        written.append(target)
    return written


def _cell(value: object) -> str:
    """Text safe inside a Markdown table cell: no pipes, no line breaks, no raw HTML."""
    text = str(value).replace("\\", "\\\\").replace("|", "\\|").replace("\n", " ").replace("\r", " ")
    return text.replace("<", "&lt;").replace(">", "&gt;").replace("`", "'")


def render_markdown(catalog: dict) -> str:
    s = catalog["summary"]
    f = s["findings"]
    by_id = {i["id"]: i for i in catalog["instances"]}
    lines = [
        "# Skill catalog",
        "",
        f"Generated {catalog['generated_at']} by skill-hall {catalog['tool']['version']} from {_cell(catalog['config']['path'])}"
        f"{'' if catalog['config']['found'] else ' (not found: agent tool folders only)'}. {catalog['estimates']}",
        "",
        "## Summary",
        "",
        f"- Skills: {s['skills']} (copies on disk: {s['instances']}; variants: {s['variants']})",
        f"- Findings: DUPLICATE {f['DUPLICATE']}, FORK {f['FORK']} (registered forks: {s['forks_registered']}), "
        f"PARSE {f['PARSE']}, UNREADABLE {f['UNREADABLE']}",
        f"- Check: {s['check']}",
        "",
        "## Findings",
        "",
    ]
    if not catalog["findings"]:
        lines += ["None.", ""]
    for kind in ("DUPLICATE", "FORK", "PARSE", "UNREADABLE"):
        items = [x for x in catalog["findings"] if x["kind"] == kind]
        if not items:
            continue
        lines += [f"### {kind}", "", "| Skill | Agent tool | Where | What |", "|---|---|---|---|"]
        for x in items:
            where = "<br>".join(_cell(p) for p in x.get("paths", []))
            lines.append(f"| {_cell(x.get('name', ''))} | {_cell(x.get('agent_tool', ''))} | {where} | {_cell(x['message'])} |")
        lines.append("")
    lines += ["## Agent tools", "", "| Agent tool | Folders read | Copies loaded | Listing cost (est. tokens) | Not read |",
              "|---|---|---|---|---|"]
    for t in catalog["agent_tools"]:
        folders = "<br>".join(f"{_cell(x['path'])}{'' if x['exists'] else ' (absent)'}" for x in t["folders"])
        lines.append(f"| {_cell(t['name'])} | {folders} | {t['loads']} | {t['listing_tokens_estimate']} | "
                     f"{'<br>'.join(_cell(n) for n in t['not_read'])} |")
    lines += ["", "## Skills", "", "| Skill | Variants | Copies | Agent tools | Body (est. tokens) |", "|---|---|---|---|---|"]
    for sk in catalog["skills"]:
        bodies = sorted({by_id[i]["body_tokens_estimate"] for i in sk["instances"]})
        body = str(bodies[0]) if len(bodies) == 1 else f"{bodies[0]}-{bodies[-1]}"
        lines.append(f"| {_cell(sk['name'])} | {len(sk['variants'])} | {len(sk['instances'])} | "
                     f"{_cell(', '.join(sk['agent_tools']) or '-')} | {body} |")
    lines += ["", "## Sources", "", "| # | Folder | Layout | Skills | Git |", "|---|---|---|---|---|"]
    for src in catalog["sources"]:
        git = src["git"]
        git_text = "-" if git is None else f"{(git['head'] or 'no commits')[:12]}{' (uncommitted changes)' if git['dirty'] else ''}"
        lines.append(f"| {src['index']} | {_cell(src['path'])}{'' if src['exists'] else ' (missing)'} | {src['layout']} | "
                     f"{src['skills']} | {_cell(git_text)} |")
    lines.append("")
    return "\n".join(lines)


def check_word(summary: dict) -> str:
    """The check as said to a person: with no skill found there is nothing to check, which is not a pass.
    catalog.json keeps pass or fail, and `catalog --check` exits 0 either way."""
    return "nothing to check" if summary["skills"] == 0 else summary["check"]


def summary_lines(catalog: dict, written: list[Path], scrub) -> list[str]:
    s = catalog["summary"]
    f = s["findings"]
    lines = [f"skills {s['skills']} | copies {s['instances']} | variants {s['variants']} | "
             f"DUPLICATE {f['DUPLICATE']} FORK {f['FORK']} PARSE {f['PARSE']} UNREADABLE {f['UNREADABLE']} | "
             f"check {check_word(s)}"]
    if s["skills"] == 0:
        config = catalog["config"]
        lines.append(f"no skills found: add the folder that holds your skills under sources: in {config['path']}"
                     f"{'' if config['found'] else ' (the file does not exist yet)'}")
    for x in catalog["findings"]:
        if x["kind"] in ("DUPLICATE", "FORK"):
            lines.append(f"  {x['kind']}: {x['message']}")
        else:  # PARSE and UNREADABLE fail no check, but a skill the agent tools may not load needs its file named
            where = ", ".join(x.get("paths") or [])
            lines.append(f"  {x['kind']}: {where + ': ' if where else ''}{x['message']}")
    lines += [f"wrote {scrub.path(p)}" for p in written]
    return lines
