"""No shipped script can turn text into markup or code (ADR 0008, criterion 1).

The page is the React view, built from ui/src into app.js. Its source (ui/src, our own and the vendored kit) is
searched, with the React rules below; the built file is not, since React's own code holds sinks it uses only for
dangerouslySetInnerHTML, which our source never uses. Every hand-written .js file under src/skill_hall/web (model.js,
signin.js) is searched for HTML and code sinks, for on* handlers set as attributes or properties, for href or src set
anywhere, for setAttribute, a name set by a computed key (node[k] = v) and document.createElement. Object.assign,
Object.defineProperty and Reflect are banned everywhere, since each sets a property whose name the search cannot see.
Comments are searched too, so a sink cannot hide behind a misleading comment marker.

The search reads text, not the program, so it is a lint for the plain shapes of a sink, not a proof that none is
there: a regular-expression list cannot be complete. The guard that holds at run time is the policy's Trusted Types
rule, which the end-to-end run checks in a browser.
"""

from __future__ import annotations

import re
import shutil
import tempfile
import unittest
from pathlib import Path

WEB = Path(__file__).resolve().parents[1] / "src" / "skill_hall" / "web"
UI_SRC = Path(__file__).resolve().parents[1] / "ui" / "src"
# Built by Vite from ui/src (make ui): the search covers the source in ui/src instead (see above).
BUILT = {"app.js"}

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
    # Two kit parts Skill Hall does not render (the kit installs whole). A typed empty array (`out: T[] = []`) reads
    # as node[k] = v; the chart measures colours on a canvas and a probe span, never script or markup; the run trace
    # links a step to its own href, and Skill Hall passes it no steps.
    ("chart.tsx", "a property set by a computed name"): {"const out: number[] = [];"},
    ("chart.tsx", "createElement"): {'const c = document.createElement("canvas");', 'const probe = document.createElement("span");'},
    ("run-trace.tsx", "a property set by a computed name"): {"const out: Step[] = [];"},
    ("run-trace.tsx", "a handler, style or URL property inside brackets or braces, as a destructuring target is written"):
        {'<a href={step.href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}'},
    # Kit parts Skill Hall does not render (wb-attention, the chat pane, the code block, the heatmap's default bins):
    # typed empty or literal arrays read as node[k] = v; an attention row links to the caller's own href and its
    # action is a button object, never a URL; an approval's action is text. The shadcn code block spreads a style
    # prop into its own counter style, as the sidebar does.
    ("attention.tsx", "a property set by a computed name"): {'const ORDER: Urgency[] = ["blocking", "needs-you", "fyi"];', "const out: Entry[] = [];"},
    ("attention.tsx", "a handler, style or URL property inside brackets or braces, as a destructuring target is written"):
        {'<a href={lead.href} className="inline-flex min-h-6 min-w-0 items-center underline-offset-4 [overflow-wrap:anywhere] hover:underline" onClick={() => logAction("attention.open", { id: lead.id })}>{lead.title}</a>',
         '{lead.action && <ActionButton action={lead.action} id={lead.id} primary={e.urgency === "blocking"} />}'},
    ("chat-pane.tsx", "a handler, style or URL property inside brackets or braces, as a destructuring target is written"):
        {'<div className="font-medium">{ask.action}{ask.target && <span className="font-mono text-xs text-muted-foreground"> · {ask.target}</span>}</div>'},
    ("code-block.tsx", "a property set by a computed name"): {"const out: DiffLine[] = [];"},
    ("code-block.tsx", "a handler, style or URL property inside brackets or braces, as a destructuring target is written"):
        {"style={{ counterReset: `line ${startLine - 1}`, ...style }}"},
    ("heatmap.tsx", "a property set by a computed name"): {"export const COUNT_BINS: HeatBin[] = ["},
    # wb-range, wb-tracker: typed literal arrays (the day ranges, the beat order) read as node[k] = v. wb-sections, the
    # marketing sections Skill Hall does not render: a section's call to action links to the caller's own href.
    ("range.tsx", "a property set by a computed name"): {"export const DAY_RANGES: RangeOption[] = ["},
    ("tracker.tsx", "a property set by a computed name"): {'const ORDER: BeatState[] = ["ok", "degraded", "down", "none"];'},
    ("sections.tsx", "a handler, style or URL property inside brackets or braces, as a destructuring target is written"):
        {"? <a href={action.href} onClick={run} className={cn(buttonVariants({ variant, size }), cls)}>{inner}</a>"},
    # wb-copy, the copy fallback where the Clipboard API is missing (plain http on a LAN address): a hidden, read-only
    # textarea holding the text, selected for execCommand("copy"), then removed. No markup is parsed.
    ("copy.ts", "createElement"): {'const area = document.createElement("textarea");'},
    ("copy.ts", "setAttribute"): {'area.setAttribute("readonly", "");', 'area.setAttribute("aria-hidden", "true");'},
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
        for i, line in enumerate(lines):
            for pattern, what in BANNED:
                if re.search(pattern, line) and not (allow and allow(path, line, what)):
                    found.append(f"{path.name}:{i + 1}: {what}")
            if re.search(r"\bsetAttribute(NS)?\s*\(", line) and not (allow and allow(path, line, "setAttribute")):
                found.append(f"{path.name}:{i + 1}: setAttribute")
            if COMPUTED.search(line) and not (allow and allow(path, line, "a property set by a computed name")):
                found.append(f"{path.name}:{i + 1}: a property set by a computed name")
            if re.search(r"\bcreateElement(NS)?\s*\(", line) and not (allow and allow(path, line, "createElement")):
                found.append(f"{path.name}:{i + 1}: createElement")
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

    def test_a_script_planted_to_use_innerhtml_is_caught(self):
        with tempfile.TemporaryDirectory() as tmp:
            planted = Path(tmp) / "web"
            shutil.copytree(WEB, planted)
            signin = planted / "signin.js"
            signin.write_text(signin.read_text(encoding="utf-8") + '\ndocument.getElementById("signin-error").innerHTML = said;\n',
                              encoding="utf-8")
            self.assertTrue(any(f.startswith("signin.js") and "innerHTML" in f for f in find_sinks(planted)))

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
