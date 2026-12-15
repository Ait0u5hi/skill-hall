#!/usr/bin/env python3
"""make e2e: the web view in Chromium, against `skill-hall ui` and against the `site` export served with no headers.

The fixture home (tests/ui_fixtures.py) holds every finding kind, a folder five agent tools share, a hostile skill
and a skill named __proto__. Each run fails on a dialog, a console error, an uncaught page error, a
securitypolicyviolation event, horizontal scroll at 390 px, a serious or critical axe-core finding in light or dark,
a popover over another or outside the screen at 390 or 1280 px,
or a view or control the card names that is missing. On the export, a page-side eval('1') and a string assigned to
innerHTML must both throw: only the page's meta policy protects it there.

  e2e_ui.py --skill-hall PATH --axe PATH                    the run make e2e makes
  ... --plant no-meta                                      delete the meta policy from the export: must fail
  ... --plant innerhtml                                    one renderer uses innerHTML: must fail
  ... --real [--config PATH] --shots DIR                   the operator's own catalog: counts and screenshots
  ... --shots-only [--shots-dir DIR]                       only the screenshots of every page and open menu
"""

from __future__ import annotations

import argparse
import functools
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import threading
import urllib.parse
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

TESTS = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(TESTS))

import ui_fixtures  # noqa: E402
from catalog_fixtures import Home, clean_env  # noqa: E402

from playwright.sync_api import Error as PlaywrightError  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

# Each policy violation is handed to the test as it happens, so one seen before a reload or a new load still counts.
INIT = """
document.addEventListener("securitypolicyviolation", (e) => {
  window.__reportViolation(e.violatedDirective + " " + (e.blockedURI || ""));
});
"""
# The policy probes run as the page's own code: a same-origin module added to a test-only copy of the export.
# Code that Playwright evaluates is not held to the page's eval rule (an eval through page.evaluate ran under a
# policy without 'unsafe-eval' on 2026-12-02), so a probe sent that way could never fail.
PROBE_JS = """let evalResult;
let htmlResult;
try { eval("1"); evalResult = "ran"; } catch (e) { evalResult = "threw " + e.name; }
try { document.createElement("div").innerHTML = "<b>x</b>"; htmlResult = "ran"; } catch (e) { htmlResult = "threw " + e.name; }
document.documentElement.dataset.evalProbe = evalResult;
document.documentElement.dataset.htmlProbe = htmlResult;
"""
DESKTOP = {"width": 1280, "height": 900}
PHONE = {"width": 390, "height": 844}


class Report:
    def __init__(self) -> None:
        self.failed: list[str] = []

    def check(self, ok: bool, what: str, detail: str = "") -> bool:
        print(f"{'PASS' if ok else 'FAIL'}  {what}{(': ' + detail) if detail and not ok else ''}", flush=True)
        if not ok:
            self.failed.append(what)
        return ok


class Cleanups:
    def __init__(self) -> None:
        self.calls = []

    def addCleanup(self, function, *args, **kwargs) -> None:
        self.calls.append((function, args, kwargs))

    def run(self) -> None:
        for function, args, kwargs in reversed(self.calls):
            function(*args, **kwargs)


class StaticServer:
    """A plain static server: it sends no Content-Security-Policy or other security header."""

    def __init__(self, folder: Path) -> None:
        class Quiet(SimpleHTTPRequestHandler):
            def log_message(self, *args) -> None:
                return

        self.httpd = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(folder)))
        threading.Thread(target=self.httpd.serve_forever, daemon=True).start()
        self.url = f"http://127.0.0.1:{self.httpd.server_address[1]}/index.html"

    def stop(self) -> None:
        self.httpd.shutdown()
        self.httpd.server_close()


class UiProcess:
    def __init__(self, skill_hall: str, home: Path, cache: Path, config: str | None = None,
                 as_published: bool = False) -> None:
        args = [skill_hall, "ui", "--port", "0", "--cache", str(cache)] + (["--config", config] if config else []) \
            + (["--as-published"] if as_published else [])
        env = {**(clean_env(home) if home else os.environ), "PYTHONUNBUFFERED": "1"}
        self.proc = subprocess.Popen(args, cwd=str(home or Path.cwd()), env=env, text=True,
                                     stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        self.url = None
        for _ in range(40):
            line = self.proc.stdout.readline()
            if not line:
                break
            m = re.match(r"^Open (http://127\.0\.0\.1:\d+/)$", line.strip())
            if m:
                self.url = m.group(1)
                break
        if not self.url:
            self.stop()
            raise SystemExit(f"skill-hall ui printed no address: {self.proc.stderr.read()[:2000]}")

    def stop(self) -> None:
        if self.proc.poll() is None:
            self.proc.terminate()
            self.proc.wait(timeout=20)
        for stream in (self.proc.stdout, self.proc.stderr):
            if stream:
                stream.close()


class Watched:
    """A page whose dialogs, console errors, page errors and policy violations are recorded."""

    def __init__(self, browser, viewport: dict, scheme: str = "light", scale: int = 1, bypass_csp: bool = False) -> None:
        self.context = browser.new_context(viewport=viewport, color_scheme=scheme, device_scale_factor=scale,
                                           bypass_csp=bypass_csp)
        self.seen_violations: list[str] = []
        self.context.expose_binding("__reportViolation", lambda source, text: self.seen_violations.append(str(text)))
        self.context.add_init_script(INIT)
        self.page = self.context.new_page()
        self.errors: list[str] = []
        self.dialogs: list[str] = []
        self.page.on("console", lambda m: self.errors.append(f"console: {m.text}") if m.type == "error" else None)
        self.page.on("pageerror", lambda e: self.errors.append(f"page error: {e}"))

        def dialog(d) -> None:
            self.dialogs.append(f"{d.type}: {d.message}")
            d.dismiss()

        self.page.on("dialog", dialog)

    def go(self, url: str) -> None:
        """A fresh load of url, so no view drawn before can answer for this one."""
        self.page.goto("about:blank")
        self.page.goto(url, wait_until="load")
        self.page.wait_for_selector("main h1", timeout=10000)

    def violations(self) -> list[str]:
        """Every violation on any page this context loaded, not only the one shown now."""
        return list(self.seen_violations)

    def close(self) -> None:
        self.context.close()


def h1(w: Watched) -> str:
    return (w.page.locator("main h1").first.text_content(timeout=5000) or "").strip()


# Text nodes that are only "null" or "undefined": a missing part printed instead of left out.
STRAY_WORDS_JS = """() => { const out = []; const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const t = n.nodeValue.trim(); if (t === "null" || t === "undefined") out.push(n.parentElement.tagName + ": " + t); }
  return out; }"""


def stray_words(w: Watched) -> list:
    return w.page.evaluate(STRAY_WORDS_JS)


def count(w: Watched, key: str) -> str:
    return (w.page.locator(f'[data-count="{key}"]').first.text_content(timeout=5000) or "").strip()


def no_scroll(w: Watched) -> tuple[bool, str]:
    width = w.page.evaluate("() => [document.documentElement.scrollWidth, window.innerWidth]")
    return width[0] <= width[1], f"scrollWidth {width[0]} > {width[1]}"


# ---------- The walkthrough on the fixture ----------

def walkthrough(r: Report, browser, base: str, catalog: dict, label: str, names: dict) -> None:
    s = catalog["summary"]
    tools = {t["id"]: t for t in catalog["agent_tools"]}
    w = Watched(browser, DESKTOP)
    p = w.page
    try:
        w.go(base + "#/")
        r.check(h1(w) == "Cockpit", f"{label}: the cockpit opens")
        shown = {k: count(w, k) for k in ("skills", "copies", "duplicates", "forks", "parse", "unreadable")}
        want = {"skills": s["skills"], "copies": s["instances"], "duplicates": s["findings"]["DUPLICATE"],
                "forks": s["findings"]["FORK"], "parse": s["findings"]["PARSE"], "unreadable": s["findings"]["UNREADABLE"]}
        r.check(shown == {k: str(v) for k, v in want.items()}, f"{label}: overview counts equal catalog.json", str(shown))
        step = p.locator("section.next").first.text_content() or ""
        r.check("Next step" in step and "Claude Code reads 2 copies of beta" in step, f"{label}: the next-step card names the top item", step[:200])
        r.check(not stray_words(w), f"{label}: the cockpit prints no empty part", str(stray_words(w)))
        r.check(p.locator("ol.attention > li").count() == len(catalog["findings"]), f"{label}: every finding is listed")
        r.check((p.locator('[data-trust="line"]').text_content() or "").strip() == "Local, read-only",
                f"{label}: the shield shows in the top bar")
        p.click("#trust")
        pop = p.locator("#trust-pop")
        pop.wait_for(state="visible")
        said = pop.text_content() or ""
        r.check("Runs on this machine; nothing is uploaded." in said and "skill-hall ui" in said and "Scanned" in said,
                f"{label}: the shield's popover says where the page runs and how to rescan", said[:200])
        p.wait_for_function("() => !document.querySelector('[data-password=\"line\"]').textContent.includes('checking')")
        line = p.locator('[data-password="line"]').text_content() or ""
        r.check(line.startswith("off") if label == "ui" else line.startswith("none"),
                f"{label}: the popover says whether a page password is on", line)
        r.check(pop.locator('[data-copy="button"]').count() == 1, f"{label}: the rescan command has a Copy button")
        p.keyboard.press("Escape")
        r.check(not pop.is_visible(), f"{label}: Esc closes the shield's popover")
        bar = p.locator("#top .bar").bounding_box()
        r.check(bool(bar) and bar["height"] <= 48, f"{label}: the top bar is one row at 1280 px", str(bar))
        r.check("ago" in (p.locator("#top .controls .scanned").text_content() or "") or "just now" in (p.locator("#top .controls .scanned").text_content() or ""),
                f"{label}: the scan time reads relative", p.locator("#top .controls .scanned").text_content() or "")
        r.check(bool(p.locator("#top .controls .scanned").get_attribute("title")), f"{label}: the exact scan time is in its title")
        p.locator("#top .controls a.check").click()
        p.wait_for_function("() => document.activeElement && document.activeElement.id === 'attention'")
        r.check("at=attention" in p.url, f"{label}: a failed check links to Needs attention, which takes focus", p.url)
        w.go(base + "#/")

        p.get_by_role("link", name="Open alpha").first.click()
        p.wait_for_selector("#skill-panel", timeout=10000)
        r.check(h1(w) == "alpha", f"{label}: a skill page opens from the list")
        r.check(not stray_words(w), f"{label}: the skill page prints no empty part", str(stray_words(w)))
        tiles = p.locator(".tiles .tile").all_text_contents()
        r.check(len(tiles) == (1 if label == "export" else 4) and "Size" in tiles[-1],
                f"{label}: the skill page leads with its tiles", str(tiles))
        r.check((p.locator('[data-state="no-measures"]').count() == 1) == (label == "export"),
                f"{label}: a page without measures says so once")
        tabs = [t.strip() for t in p.get_by_role("tab").all_text_contents()]
        r.check(tabs == ["Overview", "Copies", "SKILL.md", "Evals", "Files"]
                and p.get_by_role("tab", name="Overview").get_attribute("aria-selected") == "true",
                f"{label}: the skill page has its five tabs, Overview chosen", str(tabs))
        headings = [t.strip() for t in p.locator("main h2, main h3").all_text_contents()]
        for needed in ("Size", "Measures"):
            r.check(needed in headings, f"{label}: the overview has {needed}", str(headings))
        measures = p.locator(".measures tbody tr")
        cells = [measures.nth(i).locator("td").all_text_contents() for i in range(measures.count())]
        r.check([c[0] for c in cells] == ["Usage", "Files read", "Cost", "Does it help", "Latest new version", "Lint", "Scan"]
                and (label != "export" or all(c[1] == "not measured yet" for c in cells)), f"{label}: the measures panel", str(cells))
        callout = p.locator('[data-callout="fork"]').first
        r.check(callout.count() == 1 and callout.get_by_role("link", name="Compare the copies").count() == 1,
                f"{label}: the fork callout links to the comparison")
        callout.locator("summary").first.click()
        snippet = (callout.locator('[data-snippet="known-fork"]').first.text_content() or "")
        r.check(snippet.startswith("known_forks:\n  - path: ") and callout.locator('[data-copy="button"]').count() == 1,
                f"{label}: Register as a known fork shows the lines to copy", snippet)

        p.get_by_role("tab", name="SKILL.md").click()
        p.wait_for_selector("pre.lines > span", timeout=10000)
        r.check(p.url.endswith("#/skill/alpha/text") and h1(w) == "alpha", f"{label}: the SKILL.md tab has its own address", p.url)
        r.check(p.get_by_role("tab", name="SKILL.md").get_attribute("aria-selected") == "true",
                f"{label}: the chosen tab is marked selected")
        headings = [t.strip() for t in p.locator("main h2, main h3").all_text_contents()]
        r.check("Front matter" in headings and "SKILL.md" in headings, f"{label}: the SKILL.md tab", str(headings))
        r.check(p.locator("pre.lines > span.fm").count() >= 3, f"{label}: front-matter lines are marked")
        focused = p.evaluate("() => document.activeElement && document.activeElement.getAttribute('role')")
        r.check(focused == "tab", f"{label}: moving between tabs keeps focus on the tabs", str(focused))
        p.keyboard.press("ArrowRight")
        r.check(p.evaluate("() => document.activeElement.textContent") == "Evals", f"{label}: the arrow key moves along the tabs")
        p.keyboard.press("End")
        r.check(p.evaluate("() => document.activeElement.textContent") == "Files", f"{label}: End goes to the last tab")
        p.keyboard.press("Enter")
        p.wait_for_selector("#skill-panel[data-tab=files]", timeout=5000)
        r.check(any(h.startswith("Files (") for h in p.locator("main h3").all_text_contents()), f"{label}: the Files tab")
        p.go_back()
        p.wait_for_selector("#skill-panel[data-tab=text]", timeout=5000)
        r.check(p.url.endswith("/text"), f"{label}: back returns to the tab before", p.url)

        p.get_by_role("tab", name="Copies").click()
        p.wait_for_selector("#skill-panel[data-tab=copies]", timeout=5000)
        headings = [t.strip() for t in p.locator("main h2").all_text_contents()]
        r.check(any(h.startswith("Copies (") for h in headings), f"{label}: the Copies tab", str(headings))
        r.check(p.locator("table.copies-table tbody tr").count() == 2 and p.locator("span.badge.reference").count() == 1
                and p.locator("span.badge.differs").count() == 1, f"{label}: the copies table marks the reference and the copy that differs")
        p.locator("table.copies-table").get_by_role("link", name="Compare").first.click()
        p.wait_for_selector("pre.diff > span", timeout=10000)
        r.check(h1(w) == "Differences in alpha" and "#/skill/alpha/diff/" in p.url, f"{label}: the diff opens by its hash route")
        r.check(p.locator("pre.diff span.add").count() > 0 and p.locator("pre.diff span.del").count() > 0,
                f"{label}: the diff shows added and removed lines")
        p.go_back()
        p.wait_for_selector("#skill-panel[data-tab=copies]", timeout=10000)
        r.check(h1(w) == "alpha", f"{label}: back returns to the skill page's tab")

        w.go(base + "#/skills")
        total = s["skills"]
        r.check(count(w, "skills-list") == f"{total} of {total} skills shown", f"{label}: the skills list counts every skill")
        r.check(p.locator(".pager").count() == 1 and "Page 1 of 2" in p.locator(".pager").text_content(),
                f"{label}: the list comes in pages of 200")
        p.get_by_role("link", name="Next page").click()
        p.wait_for_selector('[data-page="2"]', timeout=5000)
        r.check("Page 2 of 2" in p.locator(".pager").text_content(), f"{label}: the second page opens")
        r.check(p.locator(".skill-list > li").count() == total - 200, f"{label}: the second page holds the rest")
        w.go(base + "#/skills")
        p.fill("#f-q", "gamma")
        r.check(count(w, "skills-list") == f"1 of {total} skills shown", f"{label}: search narrows the list")
        gamma = next(i for i in catalog["instances"] if i["name"] == "gamma")
        n_tools = len({x["agent_tool"] for x in gamma["reached_by"]})
        tools_line = (p.locator('.skill-card[data-skill="gamma"] [data-meta="tools"]').text_content() or "")
        r.check(n_tools >= 2 and tools_line.startswith("in ") and len(tools_line[3:].split(", ")) == n_tools,
                f"{label}: the card names each agent tool one folder reaches", f"{n_tools} {tools_line}")
        p.fill("#f-q", "")
        p.select_option("#f-finding", "FORK")
        r.check(count(w, "skills-list") == f"1 of {total} skills shown", f"{label}: the finding filter")
        p.select_option("#f-finding", "")
        p.select_option("#f-tier", "core")
        r.check(count(w, "skills-list") == f"1 of {total} skills shown", f"{label}: the tier filter")
        p.select_option("#f-tier", "")
        p.select_option("#f-source", "2")
        r.check(count(w, "skills-list") == f"2 of {total} skills shown", f"{label}: the source filter")
        p.select_option("#f-source", "")
        p.select_option("#f-sort", "copies")
        first = p.locator(".skill-list > li").first.locator("a").first.text_content()
        r.check(first == "alpha", f"{label}: sorting by copies", str(first))
        r.check("sort=copies" in p.url, f"{label}: the filters are kept in the address")

        w.go(base + "#/skills")
        p.fill("#f-q", "script")
        p.get_by_role("link", name=names["hostile"], exact=True).click()
        p.wait_for_selector("#skill-panel", timeout=10000)
        p.get_by_role("tab", name="SKILL.md").click()
        p.wait_for_selector("pre.lines > span", timeout=10000)
        r.check(h1(w) == names["hostile"], f"{label}: the hostile name shows as text")
        lede = (p.locator("main p.lede").first.text_content() or "").strip()
        r.check(lede == ui_fixtures.HOSTILE_DESCRIPTION, f"{label}: the hostile description shows as text", lede)
        body = "\n".join(p.locator("pre.lines > span").all_text_contents())
        r.check("<script>alert(5)</script>" in body and "srcdoc" in body, f"{label}: the hostile body shows as text")
        made = p.evaluate("() => document.querySelectorAll('main img, main script, main iframe, main svg, main object, "
                          "main embed, a[href^=\"javascript\"], [onerror], [onload], [onmouseover]').length")
        r.check(made == 0, f"{label}: no element came from the skill's markup", str(made))

        w.go(base + "#/skill/__proto__")
        r.check(h1(w) == "__proto__", f"{label}: a skill named __proto__ opens")

        w.go(base + "#/skill/" + _enc(names["withheld"]))
        r.check(h1(w) == names["withheld"], f"{label}: a skill whose SKILL.md links outside its folder opens")
        lede = (p.locator("main p.lede").first.text_content() or "").strip()
        r.check(lede.startswith("No description shown:"), f"{label}: its description is shown as withheld", lede)
        r.check(ui_fixtures.PRIVATE_TEXT.split(":")[0] not in p.content(),
                f"{label}: nothing from the linked file reaches the page")

        w.go(base + "#/tools")
        r.check(p.locator("section[data-tool]").count() == len(tools), f"{label}: the agent tools view lists every tool")
        r.check(p.get_by_role("heading", name="Not read from disk").count() == len(tools),
                f"{label}: each agent tool says what cannot be read from disk")
        w.go(base + "#/sources")
        r.check(p.locator("table tbody tr").count() == len(catalog["sources"]), f"{label}: the sources view lists every source")
        r.check(p.locator("table tbody").get_by_text("UNREADABLE").count() == 1, f"{label}: the missing source is marked")

        # The agent-tool switch narrows every view.
        claude = [x for x in catalog["skills"] if "claude-code" in x["agent_tools"]]
        w.go(base + "#/")
        p.select_option("#agent-tool", "claude-code")
        r.check(count(w, "skills") == str(len(claude)), f"{label}: the switch narrows the overview")
        w.go(base + "#/skills")
        r.check(count(w, "skills-list") == f"{len(claude)} of {len(claude)} skills shown", f"{label}: the switch narrows the skills")
        w.go(base + "#/skill/alpha")
        r.check(p.get_by_text("Claude Code loads 1 of 2 copies").count() == 1, f"{label}: the switch narrows the skill page")
        w.go(base + "#/skill/alpha/copies")
        p.locator("table.copies-table").get_by_role("link", name="Compare").first.click()
        p.wait_for_selector("pre.diff > span", timeout=10000)
        r.check(p.locator('[data-shown="claude-code"]').count() == 1, f"{label}: the switch narrows the diff")
        w.go(base + "#/tools")
        r.check(p.locator("section[data-tool]").count() == 1 and p.locator('section[data-tool="claude-code"]').count() == 1,
                f"{label}: the switch narrows the agent tools")
        w.go(base + "#/sources")
        r.check(p.get_by_role("columnheader", name="Loaded by Claude Code").count() == 1, f"{label}: the switch narrows the sources")
        p.reload()
        p.wait_for_selector("main h1")
        r.check(p.locator("#agent-tool").input_value() == "claude-code", f"{label}: the switch is remembered")
        p.select_option("#agent-tool", "")

        # The theme control: System, Light, Dark in a popover behind the theme icon, remembered.
        themes = []
        for choice in ("light", "dark", "system"):
            p.click("#theme")
            p.click(f'[data-theme-choice="{choice}"]')
            themes.append(p.evaluate("() => document.documentElement.dataset.theme || ''"))
            pressed = p.locator('[data-theme-choice][aria-pressed="true"]').get_attribute("data-theme-choice")
            r.check(pressed == choice, f"{label}: the theme control marks {choice} as chosen", str(pressed))
            p.keyboard.press("Escape")
        r.check(themes == ["light", "dark", ""], f"{label}: the theme control sets each theme", str(themes))
        p.click("#theme")
        p.click('[data-theme-choice="light"]')
        p.reload()
        p.wait_for_selector("main h1")
        r.check(p.evaluate("() => document.documentElement.dataset.theme") == "light", f"{label}: the theme is remembered")
        p.click("#theme")
        p.click('[data-theme-choice="system"]')
        p.keyboard.press("Escape")

        w.go(base + "#/skills")
        p.mouse.wheel(0, 4000)
        p.wait_for_timeout(200)
        box = p.locator('[data-trust="line"]').bounding_box()
        r.check(bool(box) and 0 <= box["y"] < DESKTOP["height"], f"{label}: the status and trust lines stay in view", str(box))

        r.check(w.dialogs == [], f"{label}: no dialog", str(w.dialogs))
        r.check(w.errors == [], f"{label}: no console or page error", str(w.errors[:5]))
        r.check(w.violations() == [], f"{label}: no policy violation", str(w.violations()[:5]))
    finally:
        w.close()


# ---------- An empty catalog, and Copy without the clipboard API ----------

# Plain http on a LAN address is not a secure context, so the browser offers no navigator.clipboard. This takes it
# away on the loopback address too, and records each document.execCommand call with the selection it copied.
NO_CLIPBOARD = """Object.defineProperty(Navigator.prototype, "clipboard", { get: () => undefined, configurable: true });
window.__copies = []; window.__refuseCopy = false;
const realExec = Document.prototype.execCommand;
Document.prototype.execCommand = function (cmd, ...rest) {
  const ok = realExec.call(this, cmd, ...rest);
  window.__copies.push([cmd, String(window.getSelection())]);
  return window.__refuseCopy ? false : ok; };"""


def first_run(r: Report, browser, base: str, label: str) -> None:
    w = Watched(browser, DESKTOP)
    p = w.page
    try:
        w.go(base + "#/")
        r.check(h1(w) == "Cockpit", f"{label}: the cockpit opens on an empty catalog")
        text = p.locator("main").text_content() or ""
        r.check("No skills found yet" in text, f"{label}: an empty catalog says no skills found yet", text[:200])
        r.check("All clear" not in text and "Nothing needs attention" not in text,
                f"{label}: an empty catalog is not all clear", text[:300])
        check = (p.locator("[data-check]").first.text_content() or "").strip()
        r.check(check == "nothing to check", f"{label}: the check reads nothing to check", check)
        items = [t.strip() for t in p.locator("ul.searched > li").all_text_contents()]
        r.check(len(items) >= 3 and all(t.startswith("~/") for t in items), f"{label}: each folder checked is listed from ~/", str(items))
        r.check(any(t.endswith(" empty") for t in items) and any(t.endswith("not on this machine") for t in items)
                and any(t.endswith("no configuration file yet") for t in items), f"{label}: each folder says what it held", str(items))
        r.check(not stray_words(w), f"{label}: the first-run state prints no empty part", str(stray_words(w)))
        r.check(w.errors == [] and w.violations() == [], f"{label}: no error or policy violation", str(w.errors + w.violations()))
    finally:
        w.close()


def copy_without_clipboard(r: Report, browser, base: str, label: str) -> None:
    w = Watched(browser, DESKTOP)
    w.context.add_init_script(NO_CLIPBOARD)
    p = w.page
    try:
        w.go(base + "#/")
        r.check(p.evaluate("() => navigator.clipboard === undefined"), f"{label}: the page has no clipboard API, as over a LAN address")
        snippet = (p.locator('[data-snippet="sources"]').text_content() or "")
        button = p.locator('main [data-copy="button"]').first
        button.click()
        p.wait_for_function("() => window.__copies.length === 1")
        copies = p.evaluate("() => window.__copies")
        r.check(copies == [["copy", snippet]], f"{label}: Copy selects the text and copies it the legacy way", str(copies))
        r.check(button.text_content() == "Copied", f"{label}: a copy shows Copied on the button", str(button.text_content()))
        p.wait_for_function("() => document.querySelector('main [data-copy=\"button\"]').textContent === 'Copy'", timeout=5000)
        r.check(True, f"{label}: the button reads Copy again after 2 s")
        p.evaluate("() => { window.__refuseCopy = true; window.getSelection().removeAllRanges(); }")
        button.click()
        p.wait_for_function("() => window.__copies.length === 2")
        hint = (p.locator('main [data-copy="hint"]').first.text_content() or "").strip()
        r.check(hint == "Selected. Press Ctrl+C (Cmd+C on a Mac).", f"{label}: a refused copy says what to press", hint)
        r.check(p.evaluate("() => String(window.getSelection())") == snippet, f"{label}: a refused copy leaves the text selected")
        r.check(w.errors == [] and w.violations() == [], f"{label}: no error or policy violation", str(w.errors + w.violations()))
    finally:
        w.close()


# ---------- One with/without result: the strip of prompt dots, the numbers behind a disclosure, the trust marks ----------

RESULT_SKILL = "tidy"




def settings(r: Report, browser, base: str, catalog: dict, label: str, local: bool) -> None:
    """The Settings view: what the configuration file says, section by section, with no control that writes. The local
    view carries the file; an export says it was made without it."""
    w = Watched(browser, DESKTOP)
    p = w.page
    try:
        w.go(base + "#/settings")
        r.check(h1(w) == "Settings", f"{label}: the settings view opens")
        r.check(p.locator('#top [data-view="settings"][aria-current="page"]').first.text_content() == "Settings",
                f"{label}: the Settings nav item is current")
        if not local:
            text = p.locator("main").text_content() or ""
            r.check("made without the configuration" in text, f"{label}: an export says it has no configuration", text[:200])
            return
        banner = (p.locator(".banner").first.text_content() or "").strip()
        r.check(banner.startswith("The page reads only."), f"{label}: the settings banner says the page only reads", banner)
        r.check((p.locator('[data-config="path"]').text_content() or "") == "~/.config/skill-hall/config.yaml",
                f"{label}: the file's path is shown from ~")
        rows = p.locator("[data-source]")
        r.check(rows.count() == len(catalog["sources"]), f"{label}: one row per source in the file", str(rows.count()))
        missing = [x["index"] for x in catalog["sources"] if x.get("exists") is False]
        flagged = [int(rows.nth(i).get_attribute("data-source")) for i in range(rows.count())
                   if rows.nth(i).locator(".k-unreadable").count()]
        r.check(missing and flagged == missing, f"{label}: a source not on this machine carries a not found chip",
                f"{flagged} vs {missing}")
        r.check(p.locator("main form, main input:not([type=search]), main textarea").count() == 0,
                f"{label}: the settings view holds no field that would write")
        p.locator("details.change > summary").first.click()
        shown = p.locator("details.change[open] pre").first.text_content() or ""
        r.check(shown.startswith("sources:") and catalog["sources"][0]["path"] not in shown.split("\n")[1],
                f"{label}: the remove change is the sources block without that source", shown[:120])
        w.go(base + "#/settings/access")
        r.check(p.locator('[data-password="off"]').count() == 1, f"{label}: page access says no password is set")
        cmds = [t.strip() for t in p.locator("main pre.command").all_text_contents()]
        r.check("skill-hall config set ui.host 0.0.0.0" in cmds, f"{label}: page access offers the config command", str(cmds))
        r.check(p.locator("button:not([data-copy])", has_text="Save").count() == 0,
                f"{label}: no button pretends to save")
        p.wait_for_selector('[data-machines]:not([data-machines="loading"])')
        r.check(p.locator('[data-machines="0"]').count() == 1
                and "this skill-hall ui is not a hub" in (p.locator('[data-machines]').text_content() or ""),
                f"{label}: page access says no machine sends usage here, and why")
        w.go(base + "#/settings/other")
        r.check(p.locator('[data-state="not-in-file"]').count() == 1, f"{label}: usage and checks say they are not in the file")
        w.go(base + "#/sources")
        r.check(p.locator('[data-snippet="file-sources"]').count() == 1, f"{label}: the sources view shows what the file says")
        r.check(w.errors == [] and w.violations() == [], f"{label}: no error or policy violation in settings",
                str(w.errors + w.violations()))
    finally:
        w.close()


def sign_in(r: Report, browser, skill_hall: str, home: Path, cache: Path) -> None:
    """The sign-in page of `ui --host`: a wrong page password reads as a sentence, the right one brings the page, and
    its Settings say the page password is on. 127.0.0.2 is a loopback address other than 127.0.0.1, so a browser there
    signs in as any other machine would."""
    python = Path(skill_hall).parent / "python"
    config = home / ".config" / "skill-hall" / "config.yaml"
    subprocess.run([str(python), "-c", "import sys; from pathlib import Path; from skill_hall import server as s; "
                    "s.write_password(s.password_file(Path(sys.argv[1])), sys.argv[2])", str(config), SIGN_IN_WORD],
                   check=True, env=clean_env(home))
    env = {**clean_env(home), "PYTHONUNBUFFERED": "1"}
    proc = subprocess.Popen([skill_hall, "ui", "--host", "127.0.0.2", "--port", "0", "--cache", str(cache)], cwd=str(home),
                            env=env, text=True, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
    w = None
    try:
        url = None
        for _ in range(40):
            m = re.match(r"^Open (http://127\.0\.0\.2:\d+/)$", (proc.stdout.readline() or "").strip())
            if m:
                url = m.group(1)
                break
        r.check(url is not None, "sign-in: ui --host 127.0.0.2 prints its address")
        if not url:
            return
        w = Watched(browser, DESKTOP)
        p = w.page
        p.goto(url, wait_until="load")
        p.wait_for_selector("#signin-part:not([hidden])", timeout=10000)
        r.check(p.locator("h1.brand .logo").count() == 1, "sign-in: the page shows the app's mark")
        p.fill("#current", "not the right one at all")
        p.click("#signin button")
        p.wait_for_function("() => document.getElementById('signin-error').textContent !== ''", timeout=10000)
        said = p.locator("#signin-error").text_content()
        r.check(said == "That isn't the page password.", "sign-in: a wrong password reads as a sentence", said)
        p.fill("#current", SIGN_IN_WORD)
        with p.expect_navigation(wait_until="load", timeout=20000):
            p.click("#signin button")
        p.wait_for_selector("#top .nav", timeout=20000)
        r.check(p.locator("#signin-part").count() == 0, "sign-in: the right password brings the page itself")
        p.goto("about:blank")
        p.goto(url + "#/settings/access", wait_until="load")
        p.wait_for_selector("main [data-password]", timeout=20000)
        r.check(p.locator('main [data-password="on"]').count() == 1, "sign-in: settings say the page password is on")
        r.check(w.violations() == [], "sign-in: no policy violation", str(w.violations()))
    finally:
        if w is not None:
            w.close()
        proc.terminate()
        proc.wait(timeout=20)
        if proc.stdout:
            proc.stdout.close()


SIGN_IN_WORD = "e2e only " + "x" * 12


def eval_records(home: Path) -> None:
    """Made-up eval records in the home's state folder: helps, hurts, not loaded, no effect, and an accepted new
    version, so the Evals list has something under each filter chip."""
    root = home / ".local" / "state" / "skill-hall" / "eval"

    def write(skill: str, stem: str, when: str, result: dict, kind: str = "with-without") -> None:
        folder = root / skill
        folder.mkdir(parents=True, exist_ok=True)
        rec = {"schema": "skill-hall/eval@0", "kind": kind, "skill": skill, "generated_at": when,
               "method": {"k": 3, "min_prompts": 20, "sandbox": "container"}, "runner": {"model": "agent-model"},
               "arms": {}, "comparisons": {}, "result": result}
        (folder / f"{stem}.json").write_text(json.dumps(rec), encoding="utf-8")

    def ww(verdict: str, rate: float, lo: float, hi: float, reportable: bool = True) -> dict:
        return {"verdict": verdict, "win_rate": rate, "interval": [lo, hi], "prompts": 20, "reportable": reportable}

    write("alpha", "a1", "2026-12-10T10:00:00Z", ww("helps", 0.74, 0.63, 0.85))
    write("gamma", "g1", "2026-12-09T10:00:00Z", ww("hurts", 0.40, 0.29, 0.49))
    write("beta", "b1", "2026-12-08T10:00:00Z", ww("not loaded", 0.5, 0.4, 0.6, reportable=False))
    write("delta", "d1", "2026-12-07T10:00:00Z", ww("no detectable effect", 0.54, 0.41, 0.67))
    write("alpha", "a2", "2026-12-06T10:00:00Z", {"decision": "accept", "win_rate": 0.6, "interval": [0.52, 0.68],
                                                  "prompts": 20, "reportable": True}, kind="new-version")


def evals_and_setup(r: Report, browser, base: str, label: str, skills: list[str]) -> None:
    """The Evals list's filter chips (kept in the hash) and interval tracks, and the setup form's question cards,
    skill picker and judge list."""
    w = Watched(browser, DESKTOP)
    p = w.page
    try:
        w.go(base + "#/evals")
        chips = [t.strip() for t in p.locator('[data-filter]').all_text_contents()]
        r.check(chips == ["All 5", "Helps 1", "Hurts 1", "No verdict 1", "New versions 1"],
                f"{label}: the Evals list has its filter chips, each with its count", str(chips))
        r.check(count(w, "evals-list") == "5 of 5 results shown", f"{label}: All shows every result", count(w, "evals-list"))
        r.check(p.locator('.mini-track[data-track="interval"]').count() == 5, f"{label}: each result has an interval track")
        r.check(p.locator(".mini-track .half").count() == 5, f"{label}: each track has its 50% line")
        p.click('[data-filter="hurts"]')
        r.check(p.evaluate("() => location.hash") == "#/evals?show=hurts", f"{label}: a chip is kept in the address")
        r.check(count(w, "evals-list") == "1 of 5 results shown", f"{label}: Hurts keeps the result that hurts")
        r.check("gamma" in (p.locator("main table").text_content() or ""), f"{label}: the result that hurts is gamma")
        w.go(base + "#/evals?show=new")
        r.check(p.locator('[data-filter="new"]').get_attribute("aria-pressed") == "true"
                and count(w, "evals-list") == "1 of 5 results shown", f"{label}: an address with a chip opens filtered")
        w.go(base + "#/evals/new")
        out = p.locator('[data-command="evaluate"]')
        r.check(p.locator('fieldset.radio-cards input[type="radio"]').count() == 2
                and p.locator("#s-q-help").is_checked(), f"{label}: the question is two radio cards, Does it help? chosen")
        r.check(p.locator("#s-heldout").is_hidden(), f"{label}: the new-version fields wait for their question")
        arms = p.locator("fieldset.arms input[type=checkbox]")
        r.check(arms.count() == 3 and all(arms.nth(i).is_checked() for i in range(3))
                and p.locator("#s-arm-with").is_disabled() and p.locator("#s-arm-without").is_disabled()
                and p.locator("#s-arm-placebo").is_enabled(),
                f"{label}: the arms are with, without and the placebo, and only the placebo can be left out")
        p.locator("#s-arm-placebo").uncheck()
        r.check("--no-placebo" in (out.text_content() or ""), f"{label}: leaving out the placebo goes into the command")
        p.locator("#s-arm-placebo").check()
        r.check("--no-placebo" not in (out.text_content() or ""), f"{label}: putting it back takes the flag out")
        p.locator("#s-q-candidate").check()
        r.check(p.locator("fieldset.arms").is_hidden(), f"{label}: a new version's question has no arms to choose")
        r.check(p.locator("#s-heldout").is_visible() and "--candidate" in (out.text_content() or ""),
                f"{label}: choosing the new-version card shows its fields and builds its command")
        offered = p.evaluate("() => [...document.querySelectorAll('#s-skill-names option')].map(o => o.value)")
        r.check(sorted(offered) == sorted(skills), f"{label}: the skill picker offers the catalog's skills",
                f"{len(offered)} of {len(skills)}")
        r.check(p.locator("#s-skill").get_attribute("list") == "s-skill-names", f"{label}: the skill field uses the list")
        p.fill("#s-skill", "alpha")
        r.check("--skill alpha" in (out.text_content() or ""), f"{label}: a picked skill goes into the command")
        p.fill("#s-skill", "no-such-skill")
        r.check("No skill named no-such-skill" in (p.locator("ul.warnings").text_content() or ""),
                f"{label}: a skill the catalog lacks is named in a warning")
        r.check(p.locator("#s-judge-pick").input_value() == "other" and "--judge-model MODEL" in (out.text_content() or ""),
                f"{label}: the judge list starts on another model, with MODEL to fill in", out.text_content() or "")
        p.fill("#s-judge", "judge-x")
        r.check("--judge-model judge-x" in (out.text_content() or ""), f"{label}: a typed judge model goes in")
        p.select_option("#s-judge-pick", "default")
        r.check(p.locator("#s-judge").is_hidden() and "--judge-model" not in (out.text_content() or ""),
                f"{label}: the default judge passes no --judge-model")
        r.check(w.errors == [] and w.violations() == [], f"{label}: no error or policy violation", str(w.errors + w.violations()))
    finally:
        w.close()


def clear_filters(r: Report, browser, base: str, label: str) -> None:
    w = Watched(browser, DESKTOP)
    p = w.page
    try:
        w.go(base + "#/skills?q=zzz-no-such-skill")
        link = p.locator('[data-state="no-match"] a')
        r.check(link.text_content() == "Clear search and filters", f"{label}: a search with no match offers Clear filters")
        link.click()
        p.wait_for_function("() => location.hash === '#/skills'")
        p.wait_for_selector('[data-count="skills-list"]')
        r.check(p.locator("#f-q").input_value() == "" and p.locator('[data-state="no-match"]').count() == 0,
                f"{label}: Clear filters shows every skill again")
        r.check(w.errors == [] and w.violations() == [], f"{label}: no error in Clear filters", str(w.errors))
    finally:
        w.close()


def eval_home(h) -> str:
    """A home with one skill and one recorded with/without result for it: 20 prompts (12 won, 2 tied, 6 lost), made
    two days ago. Returns the record's id as the page names it (its file name without .json)."""
    h.skill(ui_fixtures.TEAM, RESULT_SKILL)
    h.link(f".claude/skills/{RESULT_SKILL}", h.home / ui_fixtures.TEAM / RESULT_SKILL)
    h.config({"sources": [f"~/{ui_fixtures.TEAM}"]})
    from datetime import datetime, timedelta, timezone
    made = (datetime.now(timezone.utc) - timedelta(days=2)).strftime("%Y-%m-%dT%H:%M:%SZ")
    scores = [1.0] * 12 + [0.5] * 2 + [0.0] * 6
    per = {f"task-{i:02d}": v for i, v in enumerate(scores)}
    arm = {"attempts": 60, "activated_attempts": 57, "wall_seconds": 900.0, "activation_rate": 0.95, "success_rate": 0.8,
           "tool_calls": 300, "tokens": {"input": 90000, "output": 12000}}
    comparison = {"verdict": "helps", "win_rate": 0.65, "interval": [0.52, 0.77], "prompts": 20, "per_prompt": per,
                  "swap_agreement": 0.9}
    record = {"schema": "skill-hall/eval@0", "kind": "with-without", "skill": RESULT_SKILL, "generated_at": made,
              "method": {"k": 3, "min_prompts": 20, "sandbox": "container", "judge": {"model": "judge-model"}},
              "runner": {"version": "0.4.0", "backend": "claude-code", "model": "agent-model"},
              "arms": {"with": arm, "without": {**arm, "activated_attempts": 0}},
              "comparisons": {"vs_without": comparison}, "noise": {"win_rate": 0.5, "interval": [0.44, 0.56]},
              "judge_check": {"pairs": 6, "canary_wins": 0, "passed": True},
              "result": {"verdict": "helps", "win_rate": 0.65, "interval": [0.52, 0.77], "prompts": 20, "reportable": True}}
    folder = h.home / ".local" / "state" / "skill-hall" / "eval" / RESULT_SKILL
    folder.mkdir(parents=True)
    (folder / "tidy-1.json").write_text(json.dumps(record), encoding="utf-8")
    # A few weeks of runs and their ends, so the Trends page draws its charts.
    events = []
    for days in (1, 3, 9, 10, 16, 30, 45):
        ts = (datetime.now(timezone.utc) - timedelta(days=days)).strftime("%Y-%m-%dT%H:%M:%SZ")
        events.append({"schema": "skill-use/0", "ts": ts, "skill": RESULT_SKILL, "invoked_by": "model",
                       "tool": "claude-code", "session": f"s{days}"})
        events.append({"schema": "skill-end/0", "ts": ts, "skill": RESULT_SKILL, "started": ts, "invoked_by": "model",
                       "tool": "claude-code", "session": f"s{days}", "outcome": "done", "duration_ms": 4000 + days * 100,
                       "tool_failures": 1 if days == 9 else 0, "failed_tools": {"Bash": 1} if days == 9 else {},
                       **({"files_read": ["references/api.md"]} if days in (1, 3) else {})})
    # One kept proposal, not judged yet, and a proposer of one's own whose command names a path of this home.
    kept = h.home / ".local" / "state" / "skill-hall" / "improve" / RESULT_SKILL / "2026-12-01T00-00-00Z"
    kept.mkdir(parents=True)
    (kept / "proposal.json").write_text(json.dumps({
        "schema": "skill-hall/proposal@0", "generated_at": "2026-12-01T00:00:00Z", "skill": RESULT_SKILL,
        "proposer": {"name": "my-loop", "kind": "command"},
        "versions": {"current_sha256": "b" * 64, "candidate_folder_sha256": "a" * 64},
        "proposer_claim": {"accepted": True}}), encoding="utf-8")
    proposers = h.home / ".config" / "skill-hall" / "proposers.yaml"
    proposers.parent.mkdir(parents=True, exist_ok=True)
    proposers.write_text(f"proposers:\n  my-loop: {{command: [python3, {h.home}/loop/run.py]}}\n", encoding="utf-8")
    # A lint result kept for a version of the skill that is no longer the reference one.
    lint = h.home / ".local" / "state" / "skill-hall" / "lint"
    lint.mkdir(parents=True)
    (lint / f"{RESULT_SKILL}.json").write_text(json.dumps({
        "schema": "skill-hall/lint@0", "generated_at": "2026-12-01T00:00:00Z", "skill": RESULT_SKILL,
        "variant": "sha256:" + "0" * 64, "validator": {"name": "skills-ref", "version": "0.1.1"}, "passed": True,
        "problems": [], "problems_total": 0}), encoding="utf-8")
    # A scan result: one finding from Bandit, and Gitleaks and Semgrep not run.
    scanned = h.home / ".local" / "state" / "skill-hall" / "scan"
    scanned.mkdir(parents=True)
    (scanned / f"{RESULT_SKILL}.json").write_text(json.dumps({
        "schema": "skill-hall/skill-scan@0", "generated_at": "2026-12-01T00:00:00Z", "skill": RESULT_SKILL,
        "variant": "sha256:" + "0" * 64, "tools": {"bandit": {"ran": True, "version": "1.9.4", "findings": 1},
                                                  "gitleaks": {"ran": False, "why": "not installed"},
                                                  "semgrep": {"ran": False, "why": "optional"}},
        "findings": [{"tool": "bandit", "rule": "B602", "severity": "high", "file": "scripts/run.py", "line": 2,
                      "text": "shell=True"}], "findings_total": 1, "notes": []}), encoding="utf-8")
    usage = h.home / ".local" / "state" / "skill-hall" / "usage"
    usage.mkdir(parents=True)
    (usage / "events.jsonl").write_text("".join(json.dumps(e) + "\n" for e in events), encoding="utf-8")
    # Cost events (skill-hall collect) name the model for three of the seven runs; the rest have none.
    costs = [{"schema": "skill-cost/0", "ts": e["ts"], "skill": RESULT_SKILL, "tool": "claude-code",
              "model": "agent-model", "outcome": "ok", "session": e["session"]}
             for e in events if e["schema"] == "skill-use/0" and e["session"] in ("s1", "s3", "s9")]
    cost = h.home / ".local" / "state" / "skill-hall" / "cost"
    cost.mkdir(parents=True)
    (cost / "events.jsonl").write_text("".join(json.dumps(e) + "\n" for e in costs), encoding="utf-8")
    return "tidy-1"


def result_page(r: Report, browser, base: str, label: str, record_id: str) -> None:
    w = Watched(browser, DESKTOP)
    p = w.page
    try:
        w.go(base + "#/evals")
        r.check(p.locator("table tbody tr").count() == 1, f"{label}: the evals list shows the record")
        moment = p.locator("main time.when").first
        when = (moment.text_content() or "").strip()
        r.check(when == "2 days ago", f"{label}: a recent time reads relative", when)
        r.check(re.fullmatch(r"\d{4}-\d{2}-\d{2} \d{2}:\d{2} UTC", moment.get_attribute("title") or "") is not None,
                f"{label}: the exact UTC time is in the title", str(moment.get_attribute("title")))
        w.go(base + f"#/result/{RESULT_SKILL}/{record_id}")
        r.check(h1(w) == f"Does {RESULT_SKILL} help?", f"{label}: the result opens")
        dots = p.locator('[data-strip="prompts"] > .dot')
        classes = [dots.nth(i).get_attribute("class") for i in range(dots.count())]
        r.check(classes == ["dot d-won"] * 12 + ["dot d-tied"] * 2 + ["dot d-lost"] * 6,
                f"{label}: one dot a prompt, highest score first", str(classes))
        strip = p.locator('[data-strip="prompts"]')
        r.check(strip.get_attribute("role") == "img" and "12 won, 2 tied, 6 lost" in (strip.get_attribute("aria-label") or ""),
                f"{label}: the strip is said in words", str(strip.get_attribute("aria-label")))
        r.check(all((dots.nth(i).get_attribute("title") or "").startswith("P") for i in range(dots.count())),
                f"{label}: each dot names its prompt")
        numbers = p.locator("details.numbers")
        r.check(numbers.count() == 1 and numbers.get_attribute("open") is None
                and (numbers.locator("summary").text_content() or "").strip() == "Show the numbers",
                f"{label}: the per-prompt table sits closed behind Show the numbers")
        r.check(not numbers.locator("table").is_visible(), f"{label}: the table is hidden until opened")
        numbers.locator("summary").click()
        r.check(numbers.locator("table tbody tr").count() == 20, f"{label}: opened, the table lists every prompt")
        marks = {(m.get_attribute("class") or "").split()[-1]: (m.text_content() or "").strip()
                 for m in p.locator("ul.checks .mark").all()}
        r.check(marks.get("m-info") == "i" and marks.get("m-ok") == "✓", f"{label}: information rows carry a neutral i", str(marks))
        colours = p.evaluate("""() => [...document.querySelectorAll('ul.checks .mark')].map((m) =>
          [m.className.split(' ').pop(), getComputedStyle(m).backgroundColor])""")
        panel = p.evaluate("() => getComputedStyle(document.querySelector('.card')).backgroundColor")
        r.check(all(bg == panel for cls, bg in colours if cls in ("m-info", "m-unchecked")),
                f"{label}: only a pass or a fail is coloured", str(colours))
        text = p.locator("main").text_content() or ""
        r.check(re.search(r"\d+ (attempt|prompt)s?\b", text) is not None and "1 attempts" not in text
                and " - win" not in text, f"{label}: counts meet their nouns", text[:300])
        r.check(not stray_words(w), f"{label}: the result prints no empty part", str(stray_words(w)))
        w.go(base + "#/improve")
        names = [x.strip() for x in p.locator('[data-card="proposers"] .proposer-head strong').all_text_contents()]
        r.check(names == ["file", "skillopt", "command", "my-loop"], f"{label}: Improve lists the proposers, yours last",
                str(names))
        r.check("loop/run.py" not in (p.locator("main").text_content() or ""),
                f"{label}: a proposer's command line stays off the page")
        row = p.locator(f'[data-proposal="{RESULT_SKILL}/2026-12-01T00-00-00Z"]')
        row_text = row.text_content() or ""
        r.check(row.get_attribute("data-status") == "not-evaluated" and "not evaluated" in row_text
                and "claimed a result (not a verdict)" in row_text,
                f"{label}: a proposal no eval has judged says so, and its proposer's claim is not a verdict", row_text)
        r.check(f"--candidate ~/.local/state/skill-hall/improve/{RESULT_SKILL}/2026-12-01T00-00-00Z/candidate/"
                f"{RESULT_SKILL}/SKILL.md" in row_text, f"{label}: the next step is the eval of exactly its candidate")
        r.check(row.locator("button", has_text="Apply").count() == 0, f"{label}: a proposal no eval accepted has no Apply")
        w.go(base + f"#/skill/{RESULT_SKILL}")
        measures = p.locator(".measures").text_content() or ""
        r.check(f"passes skills-ref 0.1.1, for an earlier version: skill-hall lint {RESULT_SKILL} again" in measures,
                f"{label}: a lint result for an earlier version says so", measures[:400])
        r.check("2 runs listed their reads: references/api.md in 2" in measures
                and re.search(r"not recorded for Claude Code \d", measures) is not None,
                f"{label}: a skill's measures list the files its runs read, and the runs that list none", measures[:400])
        r.check("1 finding (bandit): bandit B602 in scripts/run.py:2; not run: gitleaks, semgrep" in measures,
                f"{label}: the scan measure names its finding and the scanners that did not run", measures[:400])
        w.go(base + "#/trends")
        picker = p.locator('.model-pick [role="group"] a')
        names = [(picker.nth(i).text_content() or "").strip() for i in range(picker.count())]
        r.check(names == ["All models", "agent-model (3)"], f"{label}: Trends offers each recorded model", str(names))
        note = (p.locator('[data-note="model"]').text_content() or "").strip()
        r.check(note.startswith("4 runs of 7 have no model") and "Claude Code without skill-hall collect 4" in note,
                f"{label}: Trends says how many runs have no model, and from where", note)
        picker.nth(1).click()
        p.wait_for_function("() => location.hash === '#/trends?model=agent-model'")
        runs = (p.locator('[data-chart="runs"] .stats dd').first.text_content() or "").strip()
        r.check(runs == "3", f"{label}: picking a model counts only its runs", runs)
        r.check("counts every model" in (p.locator('[data-chart="ends"]').text_content() or ""),
                f"{label}: the ends card says it is not split by model")
        r.check(w.errors == [] and w.violations() == [], f"{label}: no error or policy violation", str(w.errors + w.violations()))
    finally:
        w.close()


ROUTES = ["#/", "#/skills", "#/skill/alpha", "#/skill/alpha/copies", "#/skill/alpha/text", "#/skill/gamma", "#/tools", "#/sources", "#/evals", "#/evals/new", "#/improve", "#/settings", "#/settings/agents",
          "#/settings/access"]


def phone_width(r: Report, browser, base: str, label: str, routes: list[str]) -> None:
    w = Watched(browser, PHONE)
    try:
        for route in routes:
            w.go(base + route)
            w.page.wait_for_timeout(250)
            ok, detail = no_scroll(w)
            r.check(ok, f"{label}: no horizontal scroll at 390 px on {route}", detail)
        r.check(w.errors == [] and w.dialogs == [] and w.violations() == [], f"{label}: no error at 390 px",
                str(w.errors[:3] + w.dialogs[:3]))
    finally:
        w.close()


SIDE_LINKS = ["Cockpit", "Skills", "Evals", "Trends", "Improve", "Agent tools", "Sources", "Settings"]
REACT_ROUTES = ["#/", "#/skills", "#/skill/alpha", "#/skill/alpha/copies", "#/skill/alpha/text", "#/skill/alpha/evals",
                "#/skill/alpha/files", "#/evals", "#/evals/new", "#/scorecard", "#/trends", "#/improve", "#/tools",
                "#/sources", "#/settings", "#/settings/access", "#/settings/other"]
# The React view's sidebar: its links (the kit's sidebar buttons), the one marked current, whether the page scrolls
# sideways, and whether the dark class is on.
REACT_JS = """() => ({
  links: [...document.querySelectorAll('[data-sidebar="menu-button"]')].filter((b) => b.offsetParent).map((b) => b.textContent.trim()),
  current: [...document.querySelectorAll('[data-sidebar="menu-button"][data-active]')].filter((b) => b.offsetParent).map((b) => b.textContent.trim()),
  overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  tabbar: (() => { const t = document.getElementById('tabbar'); return t && getComputedStyle(t).display !== 'none'; })(),
  dark: document.documentElement.classList.contains('dark'),
  h1: (document.querySelector('main h1') || {}).textContent || '',
})"""


def react_view(r: Report, browser, base: str, label: str, routes: list[str] | None = None) -> None:
    """The React view (next.html, built from ui/ on the shared React kit) draws every view under the same policy,
    with no error, dialog or policy violation and no sideways scroll, wide and at 390 px, light and dark. On a desktop
    the sidebar lists every view and marks the current one; on a phone the tab bar shows and the sidebar is a sheet.
    Moving to a view puts focus on its heading, and a skill's name reaches the page as text."""
    root = base.rsplit("/", 1)[0] + "/"  # the export's base ends in index.html
    full = routes is None  # the main fixture: also the sidebar's focus and the hostile skill
    routes = routes or REACT_ROUTES
    for scheme in ("light", "dark"):
        for viewport, size in ((DESKTOP, "desktop"), (PHONE, "390 px")):
            w = Watched(browser, viewport, scheme=scheme)
            p = w.page
            try:
                bad = []
                for route in routes:
                    w.go(root + "next.html" + route)
                    p.wait_for_selector("main h1")
                    p.wait_for_timeout(150)
                    seen = p.evaluate(REACT_JS)
                    if seen["overflow"] > 0:
                        bad.append(f"{route} scrolls sideways by {seen['overflow']} px")
                    if seen["dark"] != (scheme == "dark"):
                        bad.append(f"{route} dark class is {seen['dark']}")
                    if viewport is PHONE and not seen["tabbar"]:
                        bad.append(f"{route} has no tab bar")
                    if viewport is DESKTOP and (seen["links"] != SIDE_LINKS or len(seen["current"]) != 1):
                        bad.append(f"{route} sidebar {seen['links']} current {seen['current']}")
                r.check(bad == [], f"{label}: the React view draws every view, {scheme}, {size}", "; ".join(bad[:6]))
                if full and viewport is DESKTOP and scheme == "light":
                    w.go(root + "next.html#/evals")
                    p.wait_for_selector("main h1")
                    p.locator('[data-sidebar="menu-button"]', has_text="Skills").first.click()
                    p.wait_for_function("() => (document.querySelector('main h1') || {}).textContent === 'Skills'")
                    r.check(p.evaluate("() => document.activeElement && document.activeElement.id") == "view-head"
                            and p.evaluate("() => location.hash") == "#/skills",
                            f"{label}: in the React view the sidebar opens a view and its heading takes focus")
                    w.go(root + "next.html#/skill/" + urllib.parse.quote(ui_fixtures.HOSTILE_NAME, safe=""))
                    p.wait_for_selector("main h1")
                    r.check(ui_fixtures.HOSTILE_NAME in (p.locator("main h1").text_content() or "")
                            and p.locator("main img, main script").count() == 0,
                            f"{label}: in the React view a hostile skill name shows as text")
                if full and viewport is PHONE and scheme == "light":
                    w.go(root + "next.html#/skills")
                    p.wait_for_selector("#tabbar")
                    p.locator("#tabbar").get_by_role("button", name="More").click()
                    p.wait_for_timeout(400)
                    sheet = p.locator('[data-mobile="true"]')
                    r.check(sheet.count() == 1 and sheet.is_visible(), f"{label}: on a phone More opens the sidebar as a sheet")
                    sheet.locator('[data-sidebar="menu-button"]', has_text="Sources").click()
                    p.wait_for_function("() => (document.querySelector('main h1') || {}).textContent === 'Sources'")
                    p.wait_for_timeout(400)
                    r.check(p.locator('[data-mobile="true"]').count() == 0, f"{label}: on a phone the sheet closes on a new view")
                r.check(w.errors == [] and w.dialogs == [] and w.violations() == [],
                        f"{label}: the React view draws with no error or violation, {scheme}, {size}",
                        str(w.errors[:3] + w.violations()[:3]))
            finally:
                w.close()


# A box that cuts its own content off at the side: a row of tabs or links running past the edge, which no page-level
# scroll check sees. Text blocks meant to scroll (SKILL.md lines, diffs, commands) are left out.
CLIPPED_JS = """() => [...document.querySelectorAll('main *')].filter((e) => {
  if (e.closest('pre, code, .lines, .diff, .command')) return false;
  const s = getComputedStyle(e);
  if (s.display === 'none' || s.visibility === 'hidden' || e.clientWidth <= 1) return false;
  if (s.textOverflow === 'ellipsis') return false;  // cut on purpose, with an ellipsis
  const clips = ['auto', 'scroll', 'hidden', 'clip'].includes(s.overflowX);
  return clips && e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0;
}).slice(0, 5).map((e) => e.tagName + '.' + e.className + ' ' + e.scrollWidth + '>' + e.clientWidth)"""

# Every open popover: where it sits, the tab bar's top edge (the bottom of the screen where there is no tab bar) and
# the screen's size.
OPEN_POPS_JS = """() => {
  const bar = document.getElementById('tabbar');
  const shown = bar && getComputedStyle(bar).display !== 'none';
  return {
    open: [...document.querySelectorAll('.pop')].filter((p) => p.matches(':popover-open')).map((p) => {
      const r = p.getBoundingClientRect(); return { id: p.id, left: r.left, right: r.right, top: r.top, bottom: r.bottom };
    }),
    floor: shown ? bar.getBoundingClientRect().top : window.innerHeight,
    width: window.innerWidth,
  };
}"""

# Text that differs from one run to the next on the same code (the port, the scan's time) is set to one fixed form
# just before a layers screenshot, so make shots-diff shows only what a change did.
STEADY_JS = r"""() => {
  const rules = [
    [/127\.0\.0\.1:\d+/g, '127.0.0.1:8765'],
    [/\b(?:just now|\d+ (?:min|h|days) ago|yesterday)\b/g, 'just now'],
    [/\b[A-Z][a-z]{2} \d{1,2}, \d{4}, \d{1,2}:\d{2}(?::\d{2})? ?[AP]M\b/g, 'Jan 1, 2026, 12:00 PM'],
    [/\b\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?: ?UTC|Z)?/g, '2026-01-01 12:00 UTC'],
  ];
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    let t = n.nodeValue;
    for (const [re, to] of rules) t = t.replace(re, to);
    if (t !== n.nodeValue) n.nodeValue = t;
  }
}"""

LAYER_ROUTES = ROUTES + ["#/scorecard", "#/trends", "#/skills?q=zzz-no-such-skill"]
LAYER_SIZES = {"390": PHONE, "1280": DESKTOP}
LAYER_SCHEMES = ("light", "dark")


def shot_name(route: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", route.lower()).strip("-") or "cockpit"


def layers(r: Report, browser, base: str, label: str, shots: Path, size: str, scheme: str) -> None:
    """At one width and colour scheme, a screenshot of every page and of every menu and popover open, saved under
    shots/<size>-<scheme>/ for make shots-diff: no box cuts its content off at the side, and each popover opens alone,
    inside the screen and above the phone's tab bar, never on top of another."""
    where = f"{size} px {scheme}"
    out = shots / f"{size}-{scheme}"
    out.mkdir(parents=True, exist_ok=True)
    w = Watched(browser, LAYER_SIZES[size], scheme)
    p = w.page
    try:
        for route in LAYER_ROUTES:
            w.go(base + route)
            p.wait_for_timeout(250)
            clipped = p.evaluate(CLIPPED_JS)
            r.check(clipped == [], f"{label}: nothing is cut off at the side at {where} on {route}", str(clipped))
            p.evaluate(STEADY_JS)
            p.screenshot(path=str(out / f"{label}-{shot_name(route)}.png"), full_page=True, animations="disabled", caret="hide")
        w.go(base + "#/settings")
        if size == "390":
            opens = [("more", lambda: p.click("#more")),
                     ("trust", lambda: (p.click("#more"), p.locator("#more-pop .shield").click())),
                     ("theme", lambda: (p.click("#more"), p.locator("#more-pop").get_by_role("button", name="Theme").click()))]
        else:
            opens = [("trust", lambda: p.click("#trust")),
                     ("theme", lambda: p.click("#theme"))]
        for key, open_it in opens:
            p.keyboard.press("Escape")
            p.wait_for_timeout(100)
            open_it()
            p.wait_for_timeout(250)
            seen = p.evaluate(OPEN_POPS_JS)
            r.check(len(seen["open"]) == 1, f"{label}: at {where}, {key} opens alone", str(seen["open"]))
            inside = all(o["left"] >= 0 and o["right"] <= seen["width"] and o["top"] >= 0 and o["bottom"] <= seen["floor"] + 1
                         for o in seen["open"])
            r.check(inside, f"{label}: at {where}, {key} sits inside the screen, above any tab bar", str(seen))
            p.evaluate(STEADY_JS)
            p.screenshot(path=str(out / f"{label}-open-{key}.png"), animations="disabled", caret="hide")
        r.check(w.errors == [] and w.violations() == [], f"{label}: no error in the layers at {where}", str(w.errors[:3]))
    finally:
        w.close()


FOCUS_HIDDEN_JS = """() => {
  const a = document.activeElement, top = document.getElementById('top');
  if (!a || a === document.body || top.contains(a)) return null;
  const r = a.getBoundingClientRect(), h = top.getBoundingClientRect();
  return { bottom: Math.round(r.bottom), header: Math.round(h.bottom), text: (a.textContent || '').trim().slice(0, 30) };
}"""


def header_and_focus(r: Report, browser, base: str, label: str) -> None:
    """The top bar never hides what it should not: moving focus back up a long page never lands on an element
    wholly under the bar (WCAG 2.2, 2.4.11), at desktop and 390 px; and on a phone the bar does not stay over
    more than 15% of the screen once the page is scrolled."""
    for viewport, size in ((DESKTOP, "desktop"), (PHONE, "390 px")):
        w = Watched(browser, viewport)
        try:
            w.go(base + "#/skills")
            p = w.page
            p.wait_for_selector('[data-page="1"]')
            p.evaluate("() => { const all = document.querySelectorAll('main a[href], main button, main select, main input');"
                       " all[all.length - 1].focus(); }")
            hidden = []
            for _ in range(40):
                p.keyboard.press("Shift+Tab")
                seen = p.evaluate(FOCUS_HIDDEN_JS)
                if seen and seen["bottom"] <= seen["header"]:
                    hidden.append(seen)
            r.check(hidden == [], f"{label}: focus moving up the page is never hidden under the top bar, {size}",
                    str(hidden[:3]))
            if viewport is PHONE:
                w.go(base + "#/skill/alpha")
                p.mouse.wheel(0, 2500)
                p.wait_for_timeout(200)
                box = p.locator("#top").bounding_box() or {"y": 0, "height": 0}
                covered = max(0.0, min(box["y"] + box["height"], PHONE["height"]) - max(box["y"], 0.0))
                r.check(covered <= 0.15 * PHONE["height"], f"{label}: at 390 px the top bar covers at most 15% of the "
                        "screen once the page is scrolled", f"{covered:.0f} px of {PHONE['height']}")
            r.check(w.errors == [] and w.violations() == [], f"{label}: no error in the top-bar checks, {size}",
                    str(w.errors[:3]))
        finally:
            w.close()


def phone_bars(r: Report, browser, base: str, label: str) -> None:
    """At 390 px: a one-line top bar (page title, the tool picker, search), a tab bar at the bottom with 48 px targets,
    More holding the other views, the cockpit led by its next step, and one-line scorecard rows that open the skill."""
    w = Watched(browser, PHONE)
    p = w.page
    try:
        w.go(base + "#/")
        bar = p.locator("#top .bar").bounding_box()
        r.check(bool(bar) and bar["height"] <= 48, f"{label}: the phone's top bar is one line", str(bar))
        r.check((p.locator("#top .page-title").text_content() or "") == "Cockpit", f"{label}: the top bar names the page")
        r.check(not p.locator("#top .top-nav").is_visible() and not p.locator("#top .controls .shield").is_visible(),
                f"{label}: the desktop navigation and shield leave the phone's top bar")
        tabs = p.locator("#tabbar .tab")
        heights = [tabs.nth(i).bounding_box()["height"] for i in range(tabs.count())]
        r.check(tabs.count() == 5 and min(heights) >= 48, f"{label}: five tabs of at least 48 px", str(heights))
        r.check(p.locator('#tabbar a[aria-current="page"]').text_content() == "Cockpit", f"{label}: the tab bar marks the page")
        order = p.evaluate("""() => ['section.next', 'dl.strip', 'section[aria-labelledby=helps]', 'dl.counts']
          .map((s) => { const e = document.querySelector('main ' + s); return e ? Math.round(e.getBoundingClientRect().top) : null; })""")
        r.check(order[0] is not None and order[1] is not None and order[0] < order[1],
                f"{label}: on a phone the next step comes before the counts", str(order))
        r.check(p.locator("main dl.counts").is_visible() is False and p.locator("main dl.strip").is_visible(),
                f"{label}: on a phone three counts replace the grid")
        p.click("#more")
        p.locator("#more-pop").wait_for(state="visible")
        p.locator("#more-pop").get_by_role("link", name="Sources").click()
        p.wait_for_function("() => (document.querySelector('main h1') || {}).textContent === 'Sources'")
        r.check(h1(w) == "Sources" and not p.locator("#more-pop").is_visible(), f"{label}: More opens the other views and closes")
        r.check("current" in (p.locator("#more").get_attribute("class") or ""), f"{label}: More is marked while one of its views shows")
        p.locator("#top .i-search").click()
        p.wait_for_function("() => document.activeElement && document.activeElement.id === 'f-q'")
        r.check(h1(w) == "Skills", f"{label}: search opens the skills with the search box focused")
        tab_top = p.locator("#tabbar").bounding_box()["y"]
        p.evaluate("() => window.scrollTo(0, document.body.scrollHeight)")
        p.wait_for_timeout(200)
        last = p.locator("main > *").last.bounding_box()
        r.check(last["y"] + last["height"] <= tab_top + 1, f"{label}: the end of the page clears the tab bar", f"{last} {tab_top}")
        r.check(w.errors == [] and w.violations() == [], f"{label}: no error in the phone bars", str(w.errors[:3]))
    finally:
        w.close()


def accessibility(r: Report, browser, base: str, label: str, axe: str, routes: list[str]) -> None:
    for scheme in ("light", "dark"):
        for viewport, size in ((DESKTOP, "desktop"), (PHONE, "390 px")):
            w = Watched(browser, viewport, scheme=scheme, bypass_csp=True)
            try:
                bad = []
                for route in routes:
                    w.go(base + route)
                    w.page.wait_for_timeout(300)
                    w.page.add_script_tag(content=axe)
                    result = w.page.evaluate("async () => (await axe.run(document, {resultTypes: ['violations']})).violations"
                                             ".filter(v => v.impact === 'serious' || v.impact === 'critical')"
                                             ".map(v => v.id + ' (' + v.nodes.length + ')')")
                    bad += [f"{route} {v}" for v in result]
                r.check(bad == [], f"{label}: axe finds nothing serious or critical, {scheme}, {size}", "; ".join(bad[:8]))
            finally:
                w.close()


def probe_copy(site: Path, root: Path) -> Path:
    """A copy of the export whose page also loads probe.js; the copy's meta policy is the export's, unchanged."""
    copy = root / "site-probe"
    shutil.copytree(site, copy)
    (copy / "probe.js").write_text(PROBE_JS, encoding="utf-8")
    page = copy / "index.html"
    text = page.read_text(encoding="utf-8")
    page.write_text(text.replace("</head>", '<script type="module" src="probe.js"></script>\n</head>', 1), encoding="utf-8")
    return copy


def policy_probes(r: Report, browser, folder: Path, label: str) -> None:
    server = StaticServer(folder)
    w = Watched(browser, DESKTOP)
    try:
        w.page.goto(server.url, wait_until="load")
        w.page.wait_for_function("() => document.documentElement.dataset.htmlProbe !== undefined", timeout=10000)
        got = w.page.evaluate("() => [document.documentElement.dataset.evalProbe, document.documentElement.dataset.htmlProbe]")
        r.check(got[0] == "threw EvalError", f"{label}: a page-side eval('1') throws", got[0])
        r.check(got[1] == "threw TypeError", f"{label}: a page-side string assigned to innerHTML throws", got[1])
    finally:
        w.close()
        server.stop()


def stage(r: Report, label: str, name: str, function, *args) -> None:
    """Run one stage; a Playwright error (a timeout, a missing element) is a failed check, and the run goes on."""
    try:
        function(*args)
    except PlaywrightError as exc:
        r.check(False, f"{label}: the {name} stage stopped", str(exc).splitlines()[0][:200])


def plant_innerhtml(folder: Path) -> None:
    """In an export, or in the folder of each `skill-hall ui` run under a cache folder."""
    if not (folder / "views.js").is_file():
        runs = sorted(folder.glob("run-*/export/"))
        if not runs:
            raise SystemExit(f"no page files to plant in {folder}")
        for run in runs:
            plant_innerhtml(run)
        return
    views = folder / "views.js"
    text = views.read_text(encoding="utf-8")
    target = 'el("p", { class: "what" }, f.message)'
    if target not in text:
        raise SystemExit("the renderer to plant was not found")
    views.write_text(text.replace(target, '(() => { const p = el("p", { class: "what" }); p.innerHTML = f.message; return p; })()'),
                     encoding="utf-8")


def fixture_run(args, r: Report) -> None:
    axe = Path(args.axe).read_text(encoding="utf-8") if args.axe else ""
    cleanups = Cleanups()
    try:
        h = Home(cleanups)
        names = ui_fixtures.build(h, bulk=205)
        site = h.root / "site"
        done = subprocess.run([args.skill_hall, "site", "--out", str(site)], cwd=h.home, env=clean_env(h.home),
                              capture_output=True, text=True, timeout=300)
        if done.returncode != 0:
            raise SystemExit(f"skill-hall site failed: {done.stderr}")
        catalog = json.loads((site / "catalog.json").read_text(encoding="utf-8"))
        hostile = next(x for x in catalog["skills"] if x["name"] == ui_fixtures.HOSTILE_NAME)
        r.check(bool(hostile), "the fixture holds the hostile skill")
        cache = h.root / "cache"
        ui = UiProcess(args.skill_hall, h.home, cache)
        if args.plant == "no-meta":
            page = site / "index.html"
            page.write_text(re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>\n?', "", page.read_text(encoding="utf-8")),
                            encoding="utf-8")
            print("PLANT  the meta policy is deleted from the export", flush=True)
        if args.plant == "innerhtml":
            plant_innerhtml(site)
            plant_innerhtml(cache)
            print("PLANT  one renderer uses innerHTML, in the export and in the served folder", flush=True)
        static = StaticServer(site)
        try:
            with sync_playwright() as pw:
                browser = pw.chromium.launch()
                targets = [("ui", ui.url), ("export", static.url)]
                if args.plant == "no-meta":
                    targets = [("export", static.url)]
                if args.shots_only:
                    for size in LAYER_SIZES:
                        for scheme in LAYER_SCHEMES:
                            stage(r, "ui", f"layers at {size} px {scheme}", layers, r, browser, ui.url, "ui", args.shots_dir,
                                  size, scheme)
                    browser.close()
                    return
                for label, base in targets:
                    print(f"----  {label}: {base.rstrip('/')}", flush=True)
                    stage(r, label, "walkthrough", walkthrough, r, browser, base, catalog, label, names)
                    stage(r, label, "settings", settings, r, browser, base, catalog, label, label == "ui")
                    stage(r, label, "390 px", phone_width, r, browser, base, label,
                          ROUTES + ["#/skill/" + _enc(names["hostile"])])
                    stage(r, label, "top bar", header_and_focus, r, browser, base, label)
                    stage(r, label, "react view", react_view, r, browser, base, label)
                    stage(r, label, "react accessibility", accessibility, r, browser, base.rsplit("/", 1)[0] + "/next.html", label, axe,
                          ["#/", "#/skills", "#/skill/alpha", "#/evals/new", "#/settings"])
                    stage(r, label, "clear filters", clear_filters, r, browser, base, label)
                    stage(r, label, "phone bars", phone_bars, r, browser, base, label)
                    for size in LAYER_SIZES:
                        for scheme in LAYER_SCHEMES:
                            stage(r, label, f"layers at {size} px {scheme}", layers, r, browser, base, label, args.shots_dir,
                                  size, scheme)
                    stage(r, label, "accessibility", accessibility, r, browser, base, label, axe,
                          ROUTES + ["#/skill/alpha/diff/" + _diff_hex(catalog, "alpha")])
                empty = Home(cleanups)
                (empty.home / ".claude" / "skills").mkdir(parents=True)
                empty_ui = UiProcess(args.skill_hall, empty.home, empty.root / "cache")
                try:
                    print("----  ui on an empty home: the first-run state", flush=True)
                    stage(r, "empty", "first run", first_run, r, browser, empty_ui.url, "empty")
                    stage(r, "empty", "copy", copy_without_clipboard, r, browser, empty_ui.url, "empty")
                    stage(r, "empty", "accessibility", accessibility, r, browser, empty_ui.url, "empty", axe, ["#/", "#/trends"])
                finally:
                    empty_ui.stop()
                results = Home(cleanups)
                record_id = eval_home(results)
                results_ui = UiProcess(args.skill_hall, results.home, results.root / "cache")
                try:
                    print("----  ui with one recorded result", flush=True)
                    stage(r, "result", "result page", result_page, r, browser, results_ui.url, "result", record_id)
                    stage(r, "result", "390 px", phone_width, r, browser, results_ui.url, "result",
                          ["#/evals", f"#/result/{RESULT_SKILL}/{record_id}", "#/scorecard", "#/trends", "#/improve",
                           f"#/skill/{RESULT_SKILL}"])
                    stage(r, "result", "accessibility", accessibility, r, browser, results_ui.url, "result", axe,
                          ["#/evals", f"#/result/{RESULT_SKILL}/{record_id}", "#/trends"])
                    stage(r, "result", "react view", react_view, r, browser, results_ui.url + "index.html", "result",
                          ["#/", "#/evals", f"#/result/{RESULT_SKILL}/{record_id}", "#/scorecard", "#/trends",
                           f"#/skill/{RESULT_SKILL}", f"#/skill/{RESULT_SKILL}/evals"])
                    stage(r, "result", "react accessibility", accessibility, r, browser, results_ui.url + "next.html", "result",
                          axe, ["#/", f"#/result/{RESULT_SKILL}/{record_id}", "#/trends", f"#/skill/{RESULT_SKILL}"])
                finally:
                    results_ui.stop()
                rated = Home(cleanups)
                ui_fixtures.build(rated)
                eval_records(rated.home)
                rated_ui = UiProcess(args.skill_hall, rated.home, rated.root / "cache")
                try:
                    with urllib.request.urlopen(rated_ui.url + "catalog.json", timeout=30) as resp:
                        rated_names = [x["name"] for x in json.loads(resp.read().decode("utf-8"))["skills"]]
                    print("----  ui with eval records: the Evals list and the setup form", flush=True)
                    stage(r, "evals", "evals and setup", evals_and_setup, r, browser, rated_ui.url, "evals", rated_names)
                    stage(r, "evals", "390 px", phone_width, r, browser, rated_ui.url, "evals",
                          ["#/evals", "#/evals?show=hurts", "#/evals/new"])
                    stage(r, "evals", "accessibility", accessibility, r, browser, rated_ui.url, "evals", axe,
                          ["#/evals", "#/evals/new"])
                finally:
                    rated_ui.stop()
                if args.plant is None:
                    print("----  ui --host 127.0.0.2: the sign-in page", flush=True)
                    stage(r, "sign-in", "sign in", sign_in, r, browser, args.skill_hall, h.home, h.root / "cache-signin")
                print("----  export, served with no headers: the page's own policy", flush=True)
                stage(r, "export", "policy probe", policy_probes, r, browser, probe_copy(site, h.root), "export")
                browser.close()
        finally:
            static.stop()
            ui.stop()
    finally:
        cleanups.run()


def _enc(name: str) -> str:
    from urllib.parse import quote
    return quote(name, safe="")


def _diff_hex(catalog: dict, name: str) -> str:
    skill = next(x for x in catalog["skills"] if x["name"] == name)
    other = next(v for v in skill["variants"] if not v["reference"])
    return other["variant"].removeprefix("sha256:")


# ---------- The operator's own catalog: counts and screenshots ----------

def real_run(args, r: Report) -> None:
    shots = Path(args.shots)
    shots.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="skill-hall-ui-") as tmp:
        # The screenshots may be shared: they show what `site` would publish, not this machine's paths.
        ui = UiProcess(args.skill_hall, None, Path(tmp) / "cache", args.config, as_published=True)
        try:
            with urllib.request.urlopen(ui.url + "catalog.json", timeout=30) as resp:  # the file the page reads
                catalog = json.loads(resp.read().decode("utf-8"))
            s = catalog["summary"]
            with sync_playwright() as pw:
                browser = pw.chromium.launch()
                w = Watched(browser, DESKTOP)
                w.go(ui.url + "#/")
                shown = {k: count(w, k) for k in ("skills", "copies", "duplicates", "forks", "parse", "unreadable")}
                want = {"skills": s["skills"], "copies": s["instances"], "duplicates": s["findings"]["DUPLICATE"],
                        "forks": s["findings"]["FORK"], "parse": s["findings"]["PARSE"],
                        "unreadable": s["findings"]["UNREADABLE"]}
                r.check(shown == {k: str(v) for k, v in want.items()}, "real: overview counts equal catalog.json", f"{shown} vs {want}")
                print(f"INFO  overview shows {shown}", flush=True)
                w.go(ui.url + "#/skills")
                r.check(count(w, "skills-list") == f"{s['skills']} of {s['skills']} skills shown", "real: the skills list counts every skill")
                w.go(ui.url + "#/tools")
                for t in catalog["agent_tools"]:
                    card = w.page.locator(f'section[data-tool="{t["id"]}"]')
                    dups = sum(1 for f in catalog["findings"] if f["kind"] == "DUPLICATE" and f.get("agent_tool") == t["id"])
                    loads = card.locator('[data-count="loads"]').text_content()
                    tool_dups = card.locator('[data-count="tool-duplicates"]').text_content()
                    r.check((loads, tool_dups) == (str(t["loads"]), str(dups)), f"real: {t['name']} counts equal catalog.json",
                            f"{loads}/{tool_dups} vs {t['loads']}/{dups}")
                forks = [f["name"] for f in catalog["findings"] if f["kind"] == "FORK"]
                skill_route = "#/skill/" + _enc(forks[0] if forks else catalog["skills"][0]["name"])
                r.check(w.errors == [] and w.dialogs == [] and w.violations() == [], "real: no error", str(w.errors[:3]))
                w.close()
                for scheme in ("light", "dark"):
                    for viewport, size in ((DESKTOP, "desktop"), (PHONE, "390")):
                        shot = Watched(browser, viewport, scheme=scheme, scale=2)
                        for route, name in (("#/", "overview"), ("#/skills", "skills"), (skill_route, "skill"),
                                            ("#/tools", "tools"), ("#/sources", "sources")):
                            shot.go(ui.url + route)
                            shot.page.wait_for_timeout(500)
                            shot.page.screenshot(path=str(shots / f"{name}-{size}-{scheme}.png"), full_page=size == "390")
                            ok, detail = no_scroll(shot)
                            r.check(ok, f"real: no horizontal scroll, {name} {size} {scheme}", detail)
                        r.check(shot.errors == [] and shot.dialogs == [] and shot.violations() == [],
                                f"real: no error, {size} {scheme}", str(shot.errors[:3]))
                        shot.close()
                browser.close()
        finally:
            ui.stop()
    print(f"INFO  screenshots in {shots}", flush=True)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--skill-hall", required=True, help="the skill-hall command to test")
    parser.add_argument("--axe", help="axe.min.js (make e2e fetches a pinned copy)")
    parser.add_argument("--plant", choices=("no-meta", "innerhtml"), help="run with a planted fault; the run must fail")
    parser.add_argument("--real", action="store_true", help="the operator's own catalog instead of the fixture")
    parser.add_argument("--config", help="with --real: the configuration file")
    parser.add_argument("--shots", help="with --real: where to save screenshots")
    parser.add_argument("--shots-dir", type=Path, default=Path("build") / "e2e-shots",
                        help="where the layers stages save their screenshots, one folder per width and scheme")
    parser.add_argument("--shots-only", action="store_true",
                        help="only the layers stages, on `skill-hall ui`: the screenshots make shots-diff compares")
    args = parser.parse_args()
    args.skill_hall = os.path.abspath(args.skill_hall)
    r = Report()
    try:
        if args.real:
            if not args.shots:
                parser.error("--real needs --shots")
            real_run(args, r)
        else:
            if not args.axe and not args.shots_only:
                parser.error("--axe is required")
            fixture_run(args, r)
    except PlaywrightError as exc:
        if "Executable doesn't exist" in str(exc):
            print("Chromium for this Playwright version is not installed. Fetch it with:\n"
                  "  .venv-e2e/bin/python -m playwright install chromium", file=sys.stderr)
            return 2
        raise
    print(f"\n{'e2e: every check passed' if not r.failed else f'e2e: {len(r.failed)} check(s) failed'}", flush=True)
    return 0 if not r.failed else 1


if __name__ == "__main__":
    sys.exit(main())
