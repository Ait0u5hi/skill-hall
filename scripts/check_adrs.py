#!/usr/bin/env python3
"""Check every decision record (docs/adr/NNNN-title.md) for the shape the project requires.

Each record needs these second-level (`## `) sections, in any order, each once: Status, Context,
Criteria, Options, Decision, What would change this. A heading matches in any letter case, with
emphasis, a leading number, a trailing colon, closing hashes or a parenthesis ("## Decision
(proposed)"). A section that holds only a placeholder (TBD, To be decided, TODO..., Pending, None,
n/a, a dash, question marks) or an HTML comment counts as empty. Headings inside HTML comments (an
unclosed one runs to the end of the file) or fenced blocks (``` or ~~~) are not headings.

On top of their presence:
  - Criteria is a numbered list. Every line in it that starts with a number and a full stop is a
    criterion, whatever the number, so lazy "1. 1. 1." numbering works and a wrapped line that
    starts with a number must be rewrapped.
  - Options holds at least one table that judges the options against the criteria: its rows are
    numbered. Every such table is held to the rules, so a decoy cannot hide the real one: its
    header names at least two distinct options next to the criterion column, every criterion has
    exactly one row whose first cell starts with its number, no row names a number Criteria does
    not reach, and no cell is empty or a placeholder. Tables inside fenced blocks are ignored.
  - Decision, and any section whose name says rationale, reason or why, gives no convenience
    reason: none of CONVENIENCE, and nothing NOT_INSTALLED matches ("not installed", "isn't
    installed", "not yet installed", "never installed", ...). Text is matched after links, HTML
    tags and entities, zero-width characters, emphasis, hyphens, line breaks and spacing are
    folded. A record that must name such a reason names it in Context.
  - Every document file (.md, .mdx, .markdown, .txt, .rst) in the folder or below it is either a
    record named NNNN-title.md, in lowercase, directly in the folder, or README.md or template.md;
    anything else would be skipped, so it fails.

What it cannot judge: whether the criteria were fixed before the options were scored, whether a
numbered list under Criteria really holds criteria, whether an option or a row label is a real
alternative or criterion, and convenience put in other words ("we already use it"). Review judges
those. Setext headings (underlined) are not read; use `## `.

One line per finding, "FAIL <code> <file>: <message>":
  ADR-NONE         the folder holds no decision record
  ADR-NAME         a document file is not a record named NNNN-title.md directly in the folder, or
                   two records share a number
  ADR-SECTION      a required section is missing or empty
  ADR-DUPLICATE    a required section appears more than once
  ADR-CRITERIA     Criteria has no numbered item
  ADR-OPTIONS      Options has no table with numbered rows, or a header names fewer than two
                   distinct options
  ADR-JUDGED       a criterion has no row or more than one, a row names no criterion or one past
                   the list, or a cell is empty or a placeholder
  ADR-CONVENIENCE  Decision (or a rationale section) gives a convenience reason

Usage: check_adrs.py [ADR_DIR]   (default docs/adr)
Exit 0 when every record passes, 1 on any finding, 2 on a usage error. Standard library only.
"""
from __future__ import annotations

import html
import re
import sys
from pathlib import Path

REQUIRED = ("Status", "Context", "Criteria", "Options", "Decision", "What would change this")
CONVENIENCE = ("no build step", "already in node_modules", "isnt installed")
NOT_INSTALLED = re.compile(r"(?:\bnot|n't|\bnever)(?: \w+){0,2} installed\b")
PLACEHOLDERS = {"tbd", "tba", "todo", "to do", "to be decided", "to be determined", "pending",
                "none", "n/a", "na", "wip"}
PLACEHOLDER_FIRST = {"tbd", "tba", "todo", "pending", "wip"}
NAME = re.compile(r"\d{4}-[a-z0-9]+(?:-[a-z0-9]+)*\.md")
DOCUMENT_SUFFIXES = {".md", ".mdx", ".markdown", ".txt", ".rst"}
NOT_RECORDS = {"readme.md", "template.md"}
REASON_SECTIONS = ("decision", "rationale", "reason", "why")
BACKTICK_FENCE = re.compile(r" {0,3}(`{3,})[^`]*")
TILDE_FENCE = re.compile(r" {0,3}(~{3,}).*")
SEPARATOR = re.compile(r"\s*\|?\s*:?-+:?\s*(?:\|\s*:?-+:?\s*)+\|?\s*")
ZERO_WIDTH = dict.fromkeys(map(ord, "​‌‍⁠﻿"))


def strip_comments(text: str) -> str:
    """HTML comments removed; an unclosed one runs to the end, as a renderer shows it."""
    return re.sub(r"<!--.*?(?:-->|\Z)", "", text, flags=re.S)


def fenced(lines: list[str]) -> list[bool]:
    """For each line, whether it belongs to a fenced block (``` or ~~~, the fences included)."""
    mask = []
    fence: tuple[str, int] | None = None
    for line in lines:
        if fence:
            mask.append(True)
            if re.fullmatch(rf" {{0,3}}{re.escape(fence[0])}{{{fence[1]},}}\s*", line):
                fence = None
            continue
        opened = BACKTICK_FENCE.fullmatch(line) or TILDE_FENCE.fullmatch(line)
        if opened:
            fence = (opened.group(1)[0], len(opened.group(1)))
        mask.append(bool(opened))
    return mask


def folded(text: str) -> str:
    """Lower-case plain text: comments, links, tags, entities, marks and spacing folded away."""
    text = strip_comments(text).replace("\\\n", " ")
    text = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", text)
    text = re.sub(r"<[^>]+>", " ", text)
    text = html.unescape(text).translate(ZERO_WIDTH).replace(" ", " ").replace("’", "'")
    text = re.sub(r"[*_`~]", "", text)
    text = re.sub(r"(?<=\w)-(?=\w)", " ", text)
    return re.sub(r"\s+", " ", text).strip().lower()


def is_placeholder(text: str) -> bool:
    plain = folded(text).strip(" .:;,!?-–—…'\"()[]")
    if not plain or plain in PLACEHOLDERS:
        return True
    return re.split(r"[\s:.,;!?]+", plain, maxsplit=1)[0] in PLACEHOLDER_FIRST


def heading_name(line: str) -> str | None:
    """The folded name of a second-level ATX heading, or None."""
    match = re.match(r"^ {0,3}##[ \t]+(.+?)[ \t]*$", line)
    if not match:
        return None
    name = folded(re.sub(r"[ \t]+#+$", "", match.group(1)))
    name = re.sub(r"^\d+[.)]\s*", "", name)
    return re.sub(r"\s*\([^)]*\)$", "", name).strip().rstrip(":").strip()


def sections(text: str) -> tuple[dict[str, str], list[str]]:
    """Body of each second-level section by folded name, and the names that appear twice."""
    found: dict[str, list[str]] = {}
    repeated: list[str] = []
    current = None
    lines = strip_comments(text).splitlines()
    for line, in_fence in zip(lines, fenced(lines)):
        name = None if in_fence else heading_name(line)
        if name is not None:
            if name in found:
                repeated.append(name)
            found.setdefault(name, [])
            current = name
            continue
        if current is not None:
            found[current].append(line)
    return {name: "\n".join(lines).strip() for name, lines in found.items()}, repeated


def criteria_count(body: str) -> int:
    """Every line that starts with a number and a full stop is a criterion, whatever the number."""
    return len(re.findall(r"^ {0,3}\d+\.\s", body, flags=re.M))


def split_row(line: str) -> list[str]:
    line = line.strip().replace("\\|", "\0")
    if line.startswith("|"):
        line = line[1:]
    if line.endswith("|"):
        line = line[:-1]
    return [cell.replace("\0", "|").strip() for cell in line.split("|")]


def tables(body: str) -> list[list[list[str]]]:
    """Every table in body outside fenced blocks, as rows of cells, header first, no separator."""
    raw = body.splitlines()
    lines = [line for line, in_fence in zip(raw, fenced(raw)) if not in_fence]
    found = []
    i = 0
    while i < len(lines) - 1:
        if "|" in lines[i] and SEPARATOR.fullmatch(lines[i + 1]):
            rows = [split_row(lines[i])]
            j = i + 2
            while j < len(lines) and lines[j].strip() and "|" in lines[j]:
                rows.append(split_row(lines[j]))
                j += 1
            found.append(rows)
            i = j
        else:
            i += 1
    return found


def row_number(cell: str) -> int | None:
    match = re.match(r"\s*[*_`]*\s*(\d+)\b", cell)
    return int(match.group(1)) if match else None


def check_options(options: str, n_criteria: int) -> list[tuple[str, str]]:
    judging = [t for t in tables(options) if len(t[0]) >= 3 and any(r and row_number(r[0]) for r in t[1:])]
    if not judging:
        return [(
            "ADR-OPTIONS",
            "Options needs a table that judges at least two options against the criteria, one row "
            "per criterion starting with its number ('1. ...')",
        )]
    findings: list[tuple[str, str]] = []
    for table in judging:  # every numbered table is held to the rules, so a decoy cannot hide one
        findings += check_table(table, n_criteria)
    return findings


def check_table(table: list[list[str]], n_criteria: int) -> list[tuple[str, str]]:
    findings: list[tuple[str, str]] = []
    header, body = table[0], table[1:]
    names = [folded(cell) for cell in header[1:]]
    if any(is_placeholder(cell) for cell in header[1:]):
        findings.append(("ADR-OPTIONS", "the options table leaves an option unnamed"))
    for name in sorted({n for n in names if names.count(n) > 1}):
        findings.append(("ADR-OPTIONS", f"the options table names option '{name}' more than once"))
    seen: dict[int, int] = {}
    for row in body:
        number = row_number(row[0]) if row else None
        label = row[0] if row else ""
        if number is None:
            findings.append(("ADR-JUDGED", f"row '{label}' names no criterion number"))
            continue
        if n_criteria and not 1 <= number <= n_criteria:
            findings.append(("ADR-JUDGED", f"row '{label}' judges criterion {number}, which Criteria does not reach"))
        seen[number] = seen.get(number, 0) + 1
        cells = row + [""] * (len(header) - len(row))
        if any(is_placeholder(cell) for cell in cells[1 : len(header)]):
            findings.append(("ADR-JUDGED", f"row '{label}' leaves a cell empty or holding a placeholder"))
    for number in range(1, n_criteria + 1):
        if seen.get(number, 0) == 0:
            findings.append(("ADR-JUDGED", f"criterion {number} has no row in the options table"))
        elif seen[number] > 1:
            findings.append(("ADR-JUDGED", f"criterion {number} has {seen[number]} rows in the options table"))
    return findings


def check_file(path: Path) -> list[tuple[str, str]]:
    found, repeated = sections(path.read_text(encoding="utf-8"))
    findings: list[tuple[str, str]] = []
    for name in REQUIRED:
        key = name.lower()
        if key not in found or is_placeholder(found[key]):
            findings.append(("ADR-SECTION", f"section '## {name}' is missing or empty"))
        if key in repeated:
            findings.append(("ADR-DUPLICATE", f"section '## {name}' appears more than once"))

    criteria = found.get("criteria", "")
    n_criteria = criteria_count(criteria)
    if criteria and not is_placeholder(criteria) and n_criteria == 0:
        findings.append(("ADR-CRITERIA", "Criteria has no numbered list (1., 2., ...)"))

    options = found.get("options", "")
    if options and not is_placeholder(options):
        findings += check_options(options, n_criteria)

    for name, body in found.items():
        if not any(word in name for word in REASON_SECTIONS):
            continue
        text = folded(body)
        hits = [phrase for phrase in CONVENIENCE if folded(phrase) in text]
        hits += [match.group(0) for match in NOT_INSTALLED.finditer(text)]
        for hit in hits:
            findings.append(("ADR-CONVENIENCE", f"'{name}' gives a convenience reason: '{hit}'"))
    return findings


def main(argv: list[str]) -> int:
    if len(argv) > 1 or (argv and argv[0].startswith("-")):
        print("usage: check_adrs.py [ADR_DIR]", file=sys.stderr)
        return 2
    folder = Path(argv[0] if argv else "docs/adr")
    documents = sorted(
        p for p in (folder.rglob("*") if folder.is_dir() else [])
        if p.is_file() and p.suffix.lower() in DOCUMENT_SUFFIXES
    )
    failed = False
    records = []
    for path in documents:
        if path.parent != folder:
            print(f"FAIL ADR-NAME {path}: keep decision records directly in {folder}; this one is not checked")
            failed = True
        elif path.name.lower() in NOT_RECORDS:
            continue
        elif NAME.fullmatch(path.name):
            records.append(path)
        else:
            print(f"FAIL ADR-NAME {path}: name a decision record NNNN-title.md in lowercase; this one is not checked")
            failed = True
    numbers: dict[str, list[Path]] = {}
    for path in records:
        numbers.setdefault(path.name[:4], []).append(path)
    for number, paths in sorted(numbers.items()):
        if len(paths) > 1:
            print(f"FAIL ADR-NAME {folder}: number {number} is used by {', '.join(p.name for p in paths)}")
            failed = True
    if not records:
        print(f"FAIL ADR-NONE {folder}: no decision record (NNNN-title.md) found")
        return 1
    for path in records:
        findings = check_file(path)
        for code, message in findings:
            print(f"FAIL {code} {path}: {message}")
        failed = failed or bool(findings)
        if not findings:
            print(f"PASS {path}")
    print(f"{'FAIL' if failed else 'PASS'} adr-check: {len(records)} record(s)")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
