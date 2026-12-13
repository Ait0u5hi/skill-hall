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
COMPUTED = re.compile(r"[\w$)\]]\[[^\]]*\]\s*[-+*/%&|^?]{0,3}=(?![=>])")  # node[k] = v, node[k] += v


def find_sinks(folder: Path) -> list[str]:
    """Every banned use in the .js files of folder, as 'file:line: what'."""
    found: list[str] = []
    for path in sorted(folder.glob("*.js")):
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
                if re.search(pattern, line) and i not in allowed:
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
