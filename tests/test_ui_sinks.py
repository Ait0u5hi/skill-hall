"""No shipped script can turn text into markup or code (ADR 0008, criterion 1).

Every .js file under src/skill_hall/web is searched for HTML and code sinks, for on* handlers set as attributes or
properties, and for href or src set anywhere except the one marked block in dom.js, which builds "#/..." links from
encoded names. setAttribute is allowed only in dom.js, whose el() takes names from a fixed list (the node tests check
that list) and from which el() refuses any element off its list. A name set by a computed key (node[k] = v), and
document.createElement, are allowed only in dom.js. Object.assign, Object.defineProperty and Reflect are banned
everywhere, since each sets a property whose name the search cannot see. Comments are searched too, so a sink cannot
hide behind a misleading comment marker.

The search reads text, not the program, so it is a lint for the plain shapes of a sink, not a proof that none is
there: a regular-expression list cannot be complete. The guards that hold at run time are el()'s fixed lists of
elements and attributes, and the policy's Trusted Types rule, which the end-to-end run checks in a browser.
"""

from __future__ import annotations

import re
import shutil
import tempfile
import unittest
from pathlib import Path

WEB = Path(__file__).resolve().parents[1] / "src" / "skill_hall" / "web"
UI_SRC = Path(__file__).resolve().parents[1] / "ui" / "src"
# Built by Vite from ui/src (make ui): React's own code holds sinks it uses only for dangerouslySetInnerHTML, so the
# search covers the source in ui/src instead, with the React rules below, and Trusted Types guards the built file at
# run time (the end-to-end run checks it).
BUILT = {"next.js"}
ALLOW_START = "// sink-allow-start"
ALLOW_END = "// sink-allow-end"

# Any assignment operator: =, +=, ||=, ??= and the rest, but not ==, === or =>.
ASSIGN = r"\s*(?:\*\*|<<|>>>?|&&|\|\||\?\?|[-+*/%&|^])?=(?![=>])"
URL_PROPERTIES = ("href|src|srcset|action|formAction|data|ping|host|hostname|pathname|protocol|search|hash|port|"
                  "username|password")

BANNED = [
    (r"\binnerHTML\b", "innerHTML"),
    (r"\bouterHTML\b", "outerHTML"),
    (r"\binsertAdjacentHTML\b", "insertAdjacentHTML"),
    (r"\bdocument\s*\.\s*write(ln)?\b", "document.write"),
    (r"\beval\b", "eval, called or passed"),
    (r"\bnew\s+Function\b", "new Function"),
    (r"\bFunction\s*\(", "Function("),
    (r"\bsrcdoc\b", "srcdoc"),
    (r"\bsetHTML(Unsafe)?\s*\(", "setHTML or setHTMLUnsafe"),
    (r"\bparseHTMLUnsafe\b", "parseHTMLUnsafe"),
    (r"\bObject\s*\.\s*(assign|define(Property|Properties))\b", "Object.assign or Object.defineProperty"),
    (r"\bReflect\s*\.", "Reflect"),
    (r"\b(createAttribute(NS)?|setAttributeNode(NS)?|getAttributeNode(NS)?)\b|\.\s*attributes\b", "an attribute node"),
    # execCommand("copy") is the copy fallback where the clipboard API is missing (plain http on a LAN address): it
    # copies the current selection and takes no text. Every other command, and a computed one, stays banned.
    (r"\bexecCommand\b(?!\s*\(\s*[\"'`]copy[\"'`]\s*\))", "document.execCommand, other than execCommand(\"copy\")"),
    (r"\]\s*\(", "a call through a computed member"),
    (r"\.\s*(on[a-z]+|style|" + URL_PROPERTIES + r")\b\s*[\]},]",
     "a handler, style or URL property inside brackets or braces, as a destructuring target is written"),
    (r"\bnavigation\s*\.", "a navigation through the Navigation API"),
    (r"\blocation" + ASSIGN, "a navigation through location ="),
    (r"\bcreateContextualFragment\b", "createContextualFragment"),
    (r"\bparseFromString\b", "DOMParser.parseFromString"),
    (r"\bset(Timeout|Interval)\s*\(\s*(?!\(|function\b|async\b|[\w$]+\s*=>)",
     "setTimeout or setInterval given anything but an inline function"),
    (r"\bcreateElement(NS)?\s*\([^)]*[\"'`](script|iframe|object|embed|frame|base|meta|link|form)[\"'`]",
     "an element that loads or runs content"),
    (r"\bcreatePolicy\b", "a Trusted Types policy"),
    (r"\bimport\s*\(", "a dynamic import"),
    (r"\b(window\s*\.\s*)?open\s*\(", "window.open"),
    (r"\blocation\s*\.\s*(assign|replace)\s*\(", "location.assign or replace"),
    (r"\blocation\s*\.\s*href" + ASSIGN, "location.href ="),
    (r"\.\s*on[a-z]+\b" + ASSIGN, "an on* handler set as a property"),
    (r"\[\s*[\"'`]on[a-z]+[\"'`]\s*\]" + ASSIGN, "an on* handler set by name"),
    (r"setAttribute(NS)?\s*\(\s*[\"'`]on", "an on* attribute"),
    (r"\.\s*(" + URL_PROPERTIES + r")\b" + ASSIGN, "href, src or another URL property set"),
    (r"\[\s*[\"'`](" + URL_PROPERTIES + r")[\"'`]\s*\]" + ASSIGN, "a URL property set by name"),
    (r"setAttribute(NS)?\s*\(\s*[\"'`](href|src|srcset|action|formaction|xlink:href|style)[\"'`]",
     "a URL or style attribute"),
    (r"\.\s*style\s*\.\s*cssText\b|\.\s*style\b" + ASSIGN, "inline style"),
    (r"\bel\s*\(\s*[\"'`](script|style|iframe|object|embed|base|meta|link|form|frame|img|svg|math|template)\b",
     "an el() call for an element that runs, loads or styles content"),
]
# Our React source sets no markup and no URL from a string: no dangerouslySetInnerHTML, and no ref used to reach a
# DOM node's markup, URL or style.
REACT_BANNED = [
    (r"\bdangerouslySetInnerHTML\b", "dangerouslySetInnerHTML"),
    (r"\.\s*current\s*\.\s*(innerHTML|outerHTML|" + URL_PROPERTIES + r"|style)\b", "a ref used to set markup, a URL or style"),
    (r"\bcreatePortal\b", "createPortal"),
]
# Vendored, never edited here: shadcn's primitives (ui/src/components/ui) and the shared React kit
# (ui/src/components/workbench, pinned by KIT-SOURCE). The text rules misread three shapes in them; each is allowed
# by file, rule and the exact line, so any other change to those lines, or any new hit, still fails.
VENDORED_FALSE_HITS = {
    # A style prop spread into a CSS-variable object for the sidebar's width: React sets it through the CSSOM.
    ("sidebar.tsx", "a handler, style or URL property inside brackets or braces, as a destructuring target is written"):
        {"...style,"},
    # The approvals inbox reads an approval's own `action` text into a toast message; no URL is set.
    ("approvals.tsx", "a handler, style or URL property inside brackets or braces, as a destructuring target is written"):
        {'notify(yes ? "approval.approve" : "approval.decline", yes ? `Approved: ${a.action}` : `Declined: ${a.action}`, {',
         '{a.action}{a.target && <span className="font-mono text-sm font-normal text-muted-foreground"> · {a.target}</span>}'},
    # work-views names its own function open(run); window.open is never called.
    ("work-views.tsx", "window.open"): None,
}
VENDORED = ("components/ui/", "components/workbench/")
COMPUTED = re.compile(r"[\w$)\]]\[[^\]]*\]\s*[-+*/%&|^?]{0,3}=(?![=>])")  # node[k] = v, node[k] += v


def find_sinks(folder: Path) -> list[str]:
    """Every banned use in the .js files of folder (not the built ones), as 'file:line: what'."""
    return find_sinks_in(sorted(p for p in folder.glob("*.js") if p.name not in BUILT))


def vendored_false_hit(path: Path, line: str, what: str) -> bool:
    """Whether a hit in a vendored file is one of the known misreadings above."""
    if not any(part in path.as_posix() for part in VENDORED):
        return False
    key = (path.name, what)
    if key not in VENDORED_FALSE_HITS:
        return False
    lines = VENDORED_FALSE_HITS[key]
    if lines is None:  # work-views: its own open(run), never window.open
        return "window" not in line and re.search(r"\bopen\s*\(", line) is not None
    return line.strip() in lines


def find_react_sinks(folder: Path) -> list[str]:
    """Every banned use in the .ts and .tsx files under folder: the rules above, and the React ones."""
    files = sorted(p for p in folder.rglob("*") if p.suffix in (".ts", ".tsx"))
    found = find_sinks_in(files, allow=vendored_false_hit)
    for path in files:
        for i, line in enumerate(path.read_text(encoding="utf-8").splitlines()):
            for pattern, what in REACT_BANNED:
                if re.search(pattern, line):
                    found.append(f"{path.name}:{i + 1}: {what}")
    return found


def find_sinks_in(paths: list[Path], allow=None) -> list[str]:
    found: list[str] = []
    for path in paths:
        lines = path.read_text(encoding="utf-8").splitlines()
        starts = [i for i, line in enumerate(lines) if line.strip().startswith(ALLOW_START)]
        ends = [i for i, line in enumerate(lines) if line.strip().startswith(ALLOW_END)]
        allowed: set[int] = set()
        if path.name == "dom.js":
            if len(starts) != 1 or len(ends) != 1 or ends[0] < starts[0]:
                found.append(f"{path.name}: expected exactly one marked href block")
            else:
                block = lines[starts[0]:ends[0] + 1]
                setters = [line for line in block if re.search(r"\.\s*href\s*=(?!=)", line)]
                if len(setters) != 1 or "target" not in setters[0]:
                    found.append(f"{path.name}: the marked block must set href once, from the checked target")
                if not any("formatRoute" in line for line in block) or not any("#\\/" in line for line in block):
                    found.append(f"{path.name}: the marked block must build the target with formatRoute and check '#/'")
                allowed = {i for i in range(starts[0], ends[0] + 1) if re.search(r"\.\s*href\s*=(?!=)", lines[i])}
        elif starts or ends:
            found.append(f"{path.name}: only dom.js may hold a marked block")
        for i, line in enumerate(lines):
            for pattern, what in BANNED:
                if re.search(pattern, line) and i not in allowed and not (allow and allow(path, line, what)):
                    found.append(f"{path.name}:{i + 1}: {what}")
            if path.name != "dom.js" and re.search(r"\bsetAttribute(NS)?\s*\(", line):
                found.append(f"{path.name}:{i + 1}: setAttribute outside dom.js")
            if path.name != "dom.js" and COMPUTED.search(line):
                found.append(f"{path.name}:{i + 1}: a property set by a computed name outside dom.js")
            if path.name != "dom.js" and re.search(r"\bcreateElement(NS)?\s*\(", line):
                found.append(f"{path.name}:{i + 1}: createElement outside dom.js")
    return found


class Sinks(unittest.TestCase):
    def test_the_shipped_scripts_hold_no_sink(self):
        self.assertTrue(list(WEB.glob("*.js")), "no scripts found")
        self.assertEqual(find_sinks(WEB), [])

    def test_the_react_source_holds_no_sink(self):
        self.assertTrue(list(UI_SRC.rglob("*.tsx")), "no React source found")
        self.assertEqual(find_react_sinks(UI_SRC), [])

    def test_a_react_component_planted_with_a_sink_is_caught(self):
        with tempfile.TemporaryDirectory() as tmp:
            planted = Path(tmp) / "src"
            shutil.copytree(UI_SRC, planted)
            (planted / "planted.tsx").write_text(
                "export const A = (p: {t: string}) => <p dangerouslySetInnerHTML={{ __html: p.t }} />;\n"
                "export function B(r: {current: HTMLAnchorElement}, t: string) { r.current.href = t; }\n",
                encoding="utf-8")
            found = " ".join(find_react_sinks(planted))
            self.assertIn("dangerouslySetInnerHTML", found)
            self.assertIn("a ref used to set markup", found)

    def test_a_sink_planted_in_the_vendored_kit_is_caught(self):
        with tempfile.TemporaryDirectory() as tmp:
            planted = Path(tmp) / "src"
            shutil.copytree(UI_SRC, planted)
            views = planted / "components" / "workbench" / "work-views.tsx"
            views.write_text(views.read_text(encoding="utf-8") + "\nexport function W(t: string) { window.open(t); }\n",
                             encoding="utf-8")
            sidebar = planted / "components" / "ui" / "sidebar.tsx"
            sidebar.write_text(sidebar.read_text(encoding="utf-8") + "\nexport function S(a: HTMLAnchorElement, t: string) { a.href = t; }\n",
                               encoding="utf-8")
            found = " ".join(find_react_sinks(planted))
            self.assertIn("work-views.tsx", found)
            self.assertIn("sidebar.tsx", found)

    def test_a_renderer_planted_to_use_innerhtml_is_caught(self):
        with tempfile.TemporaryDirectory() as tmp:
            planted = Path(tmp) / "web"
            shutil.copytree(WEB, planted)
            views = planted / "views.js"
            text = views.read_text(encoding="utf-8")
            target = 'el("p", { class: "what" }, f.message)'
            self.assertIn(target, text)
            text = text.replace(target, '(() => { const p = el("p", { class: "what" }); p.innerHTML = f.message; return p; })()')
            views.write_text(text, encoding="utf-8")
            self.assertIn("views.js", " ".join(find_sinks(planted)))
            self.assertTrue(any("innerHTML" in f for f in find_sinks(planted)))

    def test_each_other_banned_shape_is_caught(self):
        shapes = [
            'node.outerHTML = text;', 'node.insertAdjacentHTML("beforeend", text);', "document.write(text);",
            "eval(text);", "new Function(text)();", 'frame.srcdoc = text;', 'a.href = text;', 'img.src = text;',
            'node.onclick = run;', 'node["onclick"] = run;', 'node.setAttribute("onclick", run);',
            'node.setAttribute("href", text);', 'setTimeout("run()", 1);', 'document.createElement("script");',
            'node.style.cssText = text;', 'window.open(text);', 'location.href = text;', 'node.setAttribute("id", x);',
            'node.setHTMLUnsafe(text);', 'node.setHTML(text);', 'Document.parseHTMLUnsafe(text);',
            'Object.assign(a, { href: text });', 'Object.assign(node, { innerHTML: text });', 'window.location = text;',
            'document.location = text;', 'location = text;', 'setTimeout(run, 1);', 'setInterval(text, 1);',
            'node[x] = text;', 'el("script", {}, text);', 'el("style", {}, text);', 'el(`iframe`, {});',
            'const k = "href"; Object.assign(a, { [k]: text });', 'Reflect.set(a, "href", text);', 'a.href += text;',
            'a.pathname = text;', 'a.host = text;', 'a.search = text;', 'a.hash = text;', 'a.ping = text;',
            '(0, eval)(text);', 'window.eval(text);', 'document.createElement(x);', 'document.createElementNS(x, x);',
            'node.setAttributeNode(document.createAttribute("onclick"));', 'navigation.navigate(text);',
            'Object.defineProperty(a, "href", { value: text });', 'a.onclick ||= run;', 'node.style ??= text;',
            'location += text;', 'a.srcset = text;',
            'a.getAttributeNode("href").value = text;', 'a.attributes.href.value = text;', '[a.href] = [text];',
            '({ x: a.href } = { x: text });', "window['ev' + 'al'](text);", 'document.execCommand("insertHTML", false, text);',
            'document.execCommand(text);', 'document.execCommand("copy" + text);', 'document.execCommand("copy", false, text);',
        ]
        with tempfile.TemporaryDirectory() as tmp:
            folder = Path(tmp)
            for n, shape in enumerate(shapes):
                (folder / f"case{n:02d}.js").write_text(f"export function f(node, a, img, frame, text, run, x) {{\n  {shape}\n}}\n")
            flagged = {line.split(":", 1)[0] for line in find_sinks(folder)}
            self.assertEqual(flagged, {f"case{n:02d}.js" for n in range(len(shapes))})


if __name__ == "__main__":
    unittest.main()
