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
import time
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone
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

def picker(p, label: str):
    """One of the kit's pickers: its trigger's name is its label, a space, then the choice shown."""
    return p.get_by_role("button", name=re.compile("^" + re.escape(label) + " ")).first


def pick(p, label: str, option: str) -> None:
    """Choose in one of the kit's pickers."""
    picker(p, label).click()
    p.get_by_role("option", name=re.compile("^" + re.escape(option))).first.click()
    p.wait_for_timeout(150)


def skill_name(w: Watched) -> str:
    """The skill's name in a skill page's title, without the verdict beside it."""
    return (w.page.locator("main h1 [data-name]").first.text_content(timeout=5000) or "").strip()


def tab_link(p, name: str):
    return p.locator('nav[aria-label="Parts of this skill\'s page"]').get_by_role("link", name=name, exact=True)


# The elements a skill's markup could make if it reached the page as HTML. The icons the page draws are svg, so svg
# is not on the list; a skill's svg would come with one of these attributes or not at all.
MADE_JS = """() => document.querySelectorAll('main img, main script, main iframe, main object, main embed, '
  + 'a[href^="javascript"], [onerror], [onload], [onmouseover], main svg [onload]').length"""


def walkthrough(r: Report, browser, base: str, catalog: dict, label: str, names: dict) -> None:
    s = catalog["summary"]
    tools = {t["id"]: t for t in catalog["agent_tools"]}
    total = s["skills"]
    w = Watched(browser, DESKTOP)
    p = w.page
    try:
        w.go(base + "#/")
        r.check(h1(w) == "Overview", f"{label}: the overview opens")
        shown = {k: count(w, k) for k in ("skills", "copies", "duplicates", "forks", "parse", "unreadable")}
        want = {"skills": s["skills"], "copies": s["instances"], "duplicates": s["findings"]["DUPLICATE"],
                "forks": s["findings"]["FORK"], "parse": s["findings"]["PARSE"], "unreadable": s["findings"]["UNREADABLE"]}
        r.check(shown == {k: str(v) for k, v in want.items()}, f"{label}: overview counts equal catalog.json", str(shown))
        step = p.locator('section[aria-labelledby="next-step"]').text_content() or ""
        r.check("Next step" in step and "Claude Code reads 2 copies of beta" in step, f"{label}: the next-step card names the top item", step[:200])
        r.check(not stray_words(w), f"{label}: the overview prints no empty part", str(stray_words(w)))
        att = p.locator("section[aria-labelledby=attention]")
        r.check(p.locator("[data-count-findings]").get_attribute("data-count-findings") == str(len(catalog["findings"])),
                f"{label}: Needs attention takes every finding")
        if att.get_by_role("button", name="Show all").count():
            att.get_by_role("button", name="Show all").click()
        subjects = {f.get("name") or (f.get("paths") or [""])[0] for f in catalog["findings"]}
        rows = att.locator("li[data-kind]")
        r.check(rows.count() == len(subjects), f"{label}: one row per skill, its findings folded together", f"{rows.count()} rows, {len(subjects)} subjects")
        att.locator("li[data-kind=DUPLICATE] > button").first.click()
        fix = att.locator('li[data-kind=DUPLICATE] [data-fix="copy"]').first
        r.check(fix.count() == 1 and (fix.get_attribute("title") or "").startswith("diff -r "),
                f"{label}: a duplicate's row offers the command that compares its copies, to copy", fix.get_attribute("title") or "")
        r.check((p.locator('[data-trust="line"]').text_content() or "").strip() == "Local, read-only",
                f"{label}: the shield shows in the sidebar")
        p.click("#trust")
        pop = p.locator('[data-slot="popover-content"]')
        pop.wait_for(state="visible")
        said = pop.text_content() or ""
        r.check("Runs on this machine; nothing is uploaded." in said and "skill-hall ui" in said and "Scanned" in said,
                f"{label}: the shield's popover says where the page runs and how to rescan", said[:200])
        p.wait_for_function("() => !document.querySelector('[data-password=\"line\"]').textContent.includes('checking')")
        line = p.locator('[data-password="line"]').text_content() or ""
        r.check(line.startswith("no account yet") if label == "ui" else line.startswith("none"),
                f"{label}: the popover says whether anyone signs in", line)
        r.check(pop.locator('[data-copy="button"]').count() == 1, f"{label}: the rescan command has a Copy button")
        p.keyboard.press("Escape")
        p.wait_for_timeout(300)
        r.check(pop.count() == 0 or not pop.is_visible(), f"{label}: Esc closes the shield's popover")
        scanned = p.locator("[data-scanned]")
        r.check("ago" in (scanned.text_content() or "") or "just now" in (scanned.text_content() or ""),
                f"{label}: the scan time reads relative", scanned.text_content() or "")
        r.check(bool(scanned.get_attribute("title")), f"{label}: the exact scan time is in its title")
        p.locator('[data-check="fail"] a').click()
        p.wait_for_function("() => document.activeElement && document.activeElement.id === 'attention'")
        r.check("at=attention" in p.url, f"{label}: a failed check links to Needs attention, which takes focus", p.url)

        w.go(base + "#/skills")
        p.locator("main table").get_by_role("link", name="alpha", exact=True).click()
        p.wait_for_selector("#skill-panel", timeout=10000)
        r.check(skill_name(w) == "alpha", f"{label}: a skill page opens from the list")
        r.check(not stray_words(w), f"{label}: the skill page prints no empty part", str(stray_words(w)))
        tiles = p.locator("[data-tile]").all_text_contents()
        r.check(len(tiles) == (1 if label == "export" else 4) and "Size" in tiles[-1],
                f"{label}: the skill page leads with its tiles", str(tiles))
        r.check((p.locator('[data-state="no-measures"]').count() == 1) == (label == "export"),
                f"{label}: a page without measures says so once")
        tabs = [t.strip() for t in p.locator('nav[aria-label="Parts of this skill\'s page"] a').all_text_contents()]
        r.check(tabs == ["Overview", "Copies", "SKILL.md", "Evals", "Files"]
                and tab_link(p, "Overview").get_attribute("aria-current") == "page",
                f"{label}: the skill page has its five tabs, Overview chosen", str(tabs))
        headings = [t.strip() for t in p.locator("main h2, main h3").all_text_contents()]
        for needed in ("Size", "Measures"):
            r.check(needed in headings, f"{label}: the overview has {needed}", str(headings))
        rows = p.locator("[data-measure]")
        cells = [(rows.nth(i).get_attribute("data-measure"), (rows.nth(i).locator("dd").text_content() or "").strip())
                 for i in range(rows.count())]
        r.check([c[0] for c in cells] == ["Usage", "Files read", "Cost", "Does it help", "Latest new version", "Lint", "Scan"]
                and (label != "export" or all(c[1] == "not measured yet" for c in cells)), f"{label}: the measures panel", str(cells))
        callout = p.locator('[data-callout="fork"]').first
        r.check(callout.count() == 1 and callout.get_by_role("link", name="Compare the copies").count() == 1,
                f"{label}: the fork callout links to the comparison")
        callout.locator("summary").first.click()
        snippet = (callout.locator('[data-snippet="known-fork"]').first.text_content() or "")
        r.check(snippet.startswith("known_forks:\n  - path: ") and callout.locator('[data-copy="button"]').count() == 1,
                f"{label}: Register as a known fork shows the lines to copy", snippet)

        tab_link(p, "SKILL.md").click()
        p.wait_for_selector("[data-line]", timeout=10000)
        r.check(p.url.endswith("#/skill/alpha/text") and skill_name(w) == "alpha", f"{label}: the SKILL.md tab has its own address", p.url)
        r.check(tab_link(p, "SKILL.md").get_attribute("aria-current") == "page", f"{label}: the chosen tab is marked current")
        headings = [t.strip() for t in p.locator("main h2, main h3").all_text_contents()]
        r.check("Front matter" in headings and "SKILL.md" in headings, f"{label}: the SKILL.md tab", str(headings))
        r.check(p.locator('[data-line="fm"]').count() >= 3, f"{label}: front-matter lines are marked")
        focused = p.evaluate("() => document.activeElement && document.activeElement.textContent")
        r.check(focused == "SKILL.md", f"{label}: choosing a tab keeps focus on that tab", str(focused))
        tab_link(p, "Files").click()
        p.wait_for_selector("#skill-panel[data-tab=files]", timeout=5000)
        r.check(any(h.startswith("Files (") for h in p.locator("main h2").all_text_contents()), f"{label}: the Files tab")
        p.go_back()
        p.wait_for_selector("#skill-panel[data-tab=text]", timeout=5000)
        r.check(p.url.endswith("/text"), f"{label}: back returns to the tab before", p.url)

        tab_link(p, "Copies").click()
        p.wait_for_selector("#skill-panel[data-tab=copies]", timeout=5000)
        headings = [t.strip() for t in p.locator("main h2").all_text_contents()]
        r.check(any(h.startswith("Copies (") for h in headings), f"{label}: the Copies tab", str(headings))
        r.check(p.locator("[data-instance]").count() == 2 and p.locator('[data-role="reference"]').count() == 1
                and p.locator('[data-role="differs"]').count() == 1, f"{label}: the copies list marks the reference and the copy that differs")
        p.locator("#skill-panel").get_by_role("link", name=re.compile("^Compare")).first.click()
        p.wait_for_selector("[data-row]", timeout=10000)
        r.check(h1(w) == "Differences in alpha" and "#/skill/alpha/diff/" in p.url, f"{label}: the diff opens by its hash route")
        r.check(p.locator('[data-row="add"]').count() > 0 and p.locator('[data-row="del"]').count() > 0,
                f"{label}: the diff shows added and removed lines")
        p.go_back()
        p.wait_for_selector("#skill-panel[data-tab=copies]", timeout=10000)
        r.check(skill_name(w) == "alpha", f"{label}: back returns to the skill page's tab")

        w.go(base + "#/skills")
        r.check(count(w, "skills-list") == f"{total} of {total} skills shown", f"{label}: the skills list counts every skill")
        shown = p.locator("main table tbody tr").count()
        r.check(shown == min(total, 25), f"{label}: the list shows its first page of skills (25 a page)", str(shown))
        footer = p.locator("main section").filter(has=p.locator("table")).first.text_content() or ""
        r.check(total <= 25 or f"of {total}" in footer, f"{label}: the table's footer counts every skill", footer[-80:])
        p.get_by_placeholder("Filter").fill("gamma")
        r.check(p.locator("main table tbody tr").count() == 1, f"{label}: the filter box narrows the list")
        gamma = next(i for i in catalog["instances"] if i["name"] == "gamma")
        n_tools = len({x["agent_tool"] for x in gamma["reached_by"]})
        loaded = p.locator('main table tbody tr:has([data-skill="gamma"]) [data-loaded]').count()
        r.check(n_tools >= 2 and loaded == n_tools, f"{label}: the row marks each agent tool one folder reaches", f"{n_tools} {loaded}")
        p.get_by_placeholder("Filter").fill("")
        pick(p, "Problem", "Fork")
        r.check(count(w, "skills-list") == f"1 of {total} skills shown", f"{label}: the problem filter", count(w, "skills-list"))
        pick(p, "Problem", "Any")
        pick(p, "Tier", "core")
        r.check(count(w, "skills-list") == f"1 of {total} skills shown", f"{label}: the tier filter")
        r.check("tier=core" in p.url, f"{label}: the filters are kept in the address", p.url)
        pick(p, "Tier", "All tiers")
        pick(p, "Source", "2.")
        r.check(count(w, "skills-list") == f"2 of {total} skills shown", f"{label}: the source filter")
        pick(p, "Source", "All sources")
        p.locator("main table thead").get_by_role("button", name="Skill").click()
        r.check(p.locator('main table th[aria-sort="ascending"]').count() == 1, f"{label}: a column sorts and says so")

        w.go(base + "#/skills")
        p.get_by_placeholder("Filter").fill("script")
        p.get_by_role("link", name=names["hostile"], exact=True).click()
        p.wait_for_selector("#skill-panel", timeout=10000)
        tab_link(p, "SKILL.md").click()
        p.wait_for_selector("[data-line]", timeout=10000)
        r.check(skill_name(w) == names["hostile"], f"{label}: the hostile name shows as text")
        lede = (p.locator("main [data-lede]").first.text_content() or "").strip()
        r.check(lede == ui_fixtures.HOSTILE_DESCRIPTION, f"{label}: the hostile description shows as text", lede)
        body = "\n".join(p.locator("[data-line]").all_text_contents())
        r.check("<script>alert(5)</script>" in body and "srcdoc" in body, f"{label}: the hostile body shows as text")
        made = p.evaluate(MADE_JS)
        r.check(made == 0, f"{label}: no element came from the skill's markup", str(made))

        w.go(base + "#/skill/__proto__")
        r.check(skill_name(w) == "__proto__", f"{label}: a skill named __proto__ opens")

        w.go(base + "#/skill/" + _enc(names["withheld"]))
        r.check(skill_name(w) == names["withheld"], f"{label}: a skill whose SKILL.md links outside its folder opens")
        lede = (p.locator("main [data-lede]").first.text_content() or "").strip()
        r.check(lede.startswith("No description shown:"), f"{label}: its description is shown as withheld", lede)
        r.check(ui_fixtures.PRIVATE_TEXT.split(":")[0] not in p.content(),
                f"{label}: nothing from the linked file reaches the page")

        w.go(base + "#/tools")
        r.check(p.locator("[data-tool]").count() == len(tools), f"{label}: the agent tools view lists every tool")
        r.check(p.get_by_role("heading", name="Not read from disk").count() == len(tools),
                f"{label}: each agent tool says what cannot be read from disk")
        w.go(base + "#/sources")
        r.check(p.locator("main table tbody tr").count() == len(catalog["sources"]), f"{label}: the sources view lists every source")
        r.check(p.locator("main table tbody").get_by_text("not found").count() == 1, f"{label}: the missing source is marked")

        # The agent-tool switch narrows every view, and is remembered.
        claude = [x for x in catalog["skills"] if "claude-code" in x["agent_tools"]]
        w.go(base + "#/")
        pick(p, "Agent tool", "Claude Code")
        r.check(count(w, "skills") == str(len(claude)), f"{label}: the switch narrows the overview")
        w.go(base + "#/skills")
        r.check(count(w, "skills-list") == f"{len(claude)} of {len(claude)} skills shown", f"{label}: the switch narrows the skills")
        w.go(base + "#/skill/alpha")
        r.check(p.get_by_text("Claude Code loads 1 of 2 copies").count() == 1, f"{label}: the switch narrows the skill page")
        w.go(base + "#/skill/alpha/copies")
        p.locator("#skill-panel").get_by_role("link", name=re.compile("^Compare")).first.click()
        p.wait_for_selector("[data-row]", timeout=10000)
        r.check(p.locator('[data-shown="claude-code"]').count() == 1, f"{label}: the switch narrows the diff")
        w.go(base + "#/tools")
        r.check(p.locator("[data-tool]").count() == 1 and p.locator('[data-tool="claude-code"]').count() == 1,
                f"{label}: the switch narrows the agent tools")
        w.go(base + "#/sources")
        r.check(p.get_by_role("columnheader", name="Loaded by Claude Code").count() == 1, f"{label}: the switch narrows the sources")
        p.reload()
        p.wait_for_selector("main h1")
        r.check("Claude Code" in (picker(p, "Agent tool").text_content() or ""),
                f"{label}: the switch is remembered")
        pick(p, "Agent tool", "All agent tools")

        # The theme switch: dark on the html element, remembered across a reload.
        switch = p.get_by_role("switch", name="Dark mode")
        switch.click()
        r.check(p.evaluate("() => document.documentElement.classList.contains('dark')"), f"{label}: the theme switch turns dark on")
        p.reload()
        p.wait_for_selector("main h1")
        r.check(p.evaluate("() => document.documentElement.classList.contains('dark')"), f"{label}: the theme is remembered")
        p.get_by_role("switch", name="Dark mode").click()
        r.check(not p.evaluate("() => document.documentElement.classList.contains('dark')"), f"{label}: the theme switch turns it off")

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
  const area = [...document.querySelectorAll("textarea")].find((t) => t.selectionEnd > t.selectionStart);
  window.__copies.push([cmd, area ? area.value.slice(area.selectionStart, area.selectionEnd) : String(window.getSelection())]);
  return window.__refuseCopy ? false : ok; };"""



def first_run(r: Report, browser, base: str, label: str) -> None:
    w = Watched(browser, DESKTOP)
    p = w.page
    try:
        w.go(base + "#/")
        r.check(h1(w) == "Overview", f"{label}: the overview opens on an empty catalog")
        text = p.locator("main").text_content() or ""
        r.check("No skills found yet" in text, f"{label}: an empty catalog says no skills found yet", text[:200])
        r.check("All clear" not in text and "Nothing needs attention" not in text,
                f"{label}: an empty catalog is not all clear", text[:300])
        check = (p.locator("[data-check]").first.text_content() or "").strip()
        r.check(check == "nothing to check", f"{label}: the check reads nothing to check", check)
        items = [t.strip() for t in p.locator('ul[aria-label="Where the scan looked"] > li').all_text_contents()]
        r.check(len(items) >= 3 and all(t.startswith("~/") for t in items), f"{label}: each folder checked is listed from ~/", str(items))
        r.check(any(t.endswith(" empty") for t in items) and any(t.endswith("not on this machine") for t in items)
                and any(t.endswith("no configuration file yet") for t in items), f"{label}: each folder says what it held", str(items))
        r.check(not stray_words(w), f"{label}: the first-run state prints no empty part", str(stray_words(w)))
        welcome = p.locator('[data-state="welcome"]').text_content() or ""
        r.check("Welcome to Skill Hall" in welcome, f"{label}: an empty page welcomes and says what Skill Hall is", welcome[:200])
        # Get started asks first: a hub, or just this machine (suggested here: the page is this machine's own).
        r.check(p.locator('[data-part="choose-mode"] button[data-mode]').count() == 2
                and p.locator("[data-step]").count() == 0,
                f"{label}: Get started first asks how this Skill Hall is used, with no steps yet")
        p.locator('[data-mode="local"]').click()
        p.wait_for_selector('[data-step="skills"]', timeout=60000)
        order = [p.locator("[data-step]").nth(i).get_attribute("data-step")
                 for i in range(p.locator("[data-step]").count())]
        r.check(order == ["skills", "more", "usage", "machines"],
                f"{label}: just this machine starts from its own folders, then more skills, usage, a hub", str(order))
        steps = {s: p.locator(f'[data-step="{s}"]').get_attribute("data-done") for s in order}
        r.check(set(steps.values()) == {"no"}, f"{label}: no Get started step is ticked on an empty home", str(steps))
        r.check(p.locator('[data-step="skills"] [data-state="no-skills"]').count() == 1
                and p.locator("#first-run").count() == 0,
                f"{label}: the folder scan is the first step itself, not a second panel")
        r.check(p.locator('[data-step="usage"]').get_attribute("data-later") == "yes",
                f"{label}: later steps wait, one step at a time")
        r.check(p.locator('[data-step="skills"] button', has_text="Add a skill").count() == 1
                and p.locator('[data-step="skills"] button', has_text="Add your skills folder").count() == 1,
                f"{label}: the first step opens the existing Add a skill and Add a source dialogs")
        p.locator('[data-step="more"] > button').click()
        listed = p.locator('[data-part="find-skills"] li[data-skill]')
        names = [listed.nth(i).get_attribute("data-skill") for i in range(listed.count())]
        r.check(len(names) == 8 and "skill-creator" in names and all(
            listed.nth(i).get_by_role("button", name=f"Add {n}").count() == 1 for i, n in enumerate(names)),
            f"{label}: the first step lists well-known skills, each with its own Add", str(names))
        # Add on a listed skill opens Add a skill with its link given and checked at once (the check is answered
        # here, so the test needs no network).
        asked: list = []
        def answer(route):
            asked.append(route.request.post_data_json)
            route.fulfill(status=200, content_type="application/json",
                          body=json.dumps({"problem": "Checked in the browser test."}))
        p.route("**/api/skills/check", answer)
        p.get_by_role("button", name="Add pdf").click()
        dialog = p.get_by_role("dialog")
        dialog.wait_for(state="visible")
        problem = dialog.locator('[data-check="problem"]')
        problem.wait_for(state="visible")
        link = dialog.locator("input[type=url]").input_value()
        r.check(link == "https://github.com/anthropics/skills/tree/main/skills/pdf"
                and asked == [{"link": link}], f"{label}: a listed skill's Add gives its link and checks it", f"{link} {asked}")
        p.keyboard.press("Escape")
        dialog.wait_for(state="hidden")
        p.unroute("**/api/skills/check")
        p.locator('[data-step="usage"] > button').click()
        snippet = p.locator('[data-snippet="start-usage"]').text_content() or ""
        r.check(snippet == "skill-hall usage install claude-code", f"{label}: the usage step shows the real command", snippet)
        p.locator('[data-start="hide"]').click()
        r.check(p.locator("#get-started").count() == 0, f"{label}: Hide takes the steps off the overview")
        w.go(base + "#/settings/start")
        w.go(base + "#/")
        r.check(p.locator("#get-started").count() == 0, f"{label}: hidden steps stay hidden in this browser")
        w.go(base + "#/settings/start")
        r.check(p.locator("#get-started").count() == 1 and p.locator('[data-start="show"]').count() == 1,
                f"{label}: Settings, Get started shows the steps and offers them again")
        p.locator('[data-start="show"]').click()
        w.go(base + "#/")
        r.check(p.locator("#get-started").count() == 1, f"{label}: Show brings the steps back to the overview")
        w.go(base + "#/skills")
        text = p.locator("main").text_content() or ""
        r.check(p.locator('[data-state="no-skills"]').count() == 1 and "Try another agent tool" not in text
                and "No skill has a recorded run" not in text,
                f"{label}: the skills page says no skills found, not to try another agent tool", text[:300])
        r.check(p.locator('[data-state="no-skills"] button').count() == 1, f"{label}: the skills page offers to add a folder")
        w.go(base + "#/scorecard")
        text = p.locator("main").text_content() or ""
        r.check(p.locator('[data-state="no-skills"]').count() == 1 and "Every skill has" not in text,
                f"{label}: the scorecard does not say every skill is tested when there is none", text[:300])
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
        r.check(copies == [["copy", snippet]], f"{label}: Copy copies the text the legacy way (the kit's copyText)", str(copies))
        r.check((button.text_content() or "").strip() == "Copied", f"{label}: a copy shows Copied on the button", str(button.text_content()))
        p.wait_for_function("() => document.querySelector('main [data-copy=\"button\"]').textContent.trim() === 'Copy'", timeout=5000)
        r.check(True, f"{label}: the button reads Copy again after 2 s")
        p.evaluate("() => { window.__refuseCopy = true; window.getSelection().removeAllRanges(); }")
        button.click()
        p.wait_for_function("() => window.__copies.length === 2")
        p.wait_for_selector('main [data-copy="hint"]')
        hint = (p.locator('main [data-copy="hint"]').first.text_content() or "").strip()
        r.check(hint == "Selected. Press Ctrl+C (Cmd+C on a Mac).", f"{label}: a refused copy says what to press", hint)
        r.check(p.evaluate("() => String(window.getSelection())") == snippet, f"{label}: a refused copy leaves the text selected")
        r.check(w.errors == [] and w.violations() == [], f"{label}: no error or policy violation", str(w.errors + w.violations()))
    finally:
        w.close()


# ---------- One with/without result: the strip of prompt dots, the numbers behind a disclosure, the trust marks ----------

RESULT_SKILL = "tidy"




def current_nav(p) -> list[str]:
    """The sidebar entries marked current (the kit's sidebar sets data-active on the current one)."""
    return [t.strip() for t in p.locator('[data-sidebar="menu-button"][data-active]').all_text_contents()]


def settings(r: Report, browser, base: str, catalog: dict, label: str, local: bool) -> None:
    """The Settings view: what the configuration file says, section by section; the one control that writes is Add a
    source, checked here up to its check step (which writes nothing). The local view carries the file; an export says
    it was made without it."""
    w = Watched(browser, DESKTOP)
    p = w.page
    try:
        w.go(base + "#/settings")
        r.check(h1(w) == "Settings", f"{label}: the settings view opens")
        r.check(current_nav(p) == ["Settings"], f"{label}: the Settings entry is current", str(current_nav(p)))
        if not local:
            text = p.locator("main").text_content() or ""
            r.check("made without the configuration" in text, f"{label}: an export says it has no configuration", text[:200])
            return
        banner = (p.locator('main [role="note"]').first.text_content() or "").strip()
        r.check(banner.startswith("Add a source writes the file for you."), f"{label}: the settings banner says what the page writes", banner)
        r.check((p.locator('[data-config="path"]').text_content() or "") == "~/.config/skill-hall/config.yaml",
                f"{label}: the file's path is shown from ~")
        rows = p.locator("[data-source]")
        r.check(rows.count() == len(catalog["sources"]), f"{label}: one row per source in the file", str(rows.count()))
        missing = [x["index"] for x in catalog["sources"] if x.get("exists") is False]
        flagged = [int(rows.nth(i).get_attribute("data-source")) for i in range(rows.count())
                   if "not found" in (rows.nth(i).text_content() or "")]
        r.check(missing and flagged == missing, f"{label}: a source not on this machine carries a not found chip",
                f"{flagged} vs {missing}")
        r.check(p.locator("main form, main input:not([type=search]), main textarea, main select").count() == 0,
                f"{label}: the settings view holds no field that would write until Add a source is opened")
        p.locator('main [data-action="add-source"]').click()
        dialog = p.get_by_role("dialog")
        dialog.wait_for(state="visible")
        field = dialog.get_by_label("Skills folder")
        for typed, said in (("~/no-such-folder", "There is no folder at ~/no-such-folder"),
                            (next(x["path"] for x in catalog["sources"] if x.get("exists") is not False), "is already a source")):
            field.fill(typed)
            field.press("Enter")
            problem = dialog.locator('[data-check="problem"]')
            problem.wait_for(state="visible")
            r.check(said in (problem.text_content() or ""), f"{label}: Add a source's check says what is wrong", problem.text_content() or "")
        p.keyboard.press("Escape")
        dialog.wait_for(state="hidden")
        add_skill(r, w, p, base, label)
        w.go(base + "#/settings")
        change = p.locator("main details", has=p.locator("summary", has_text="Remove source 1")).first
        change.locator("summary").click()
        shown = change.locator("pre").first.text_content() or ""
        r.check(shown.startswith("sources:") and catalog["sources"][0]["path"] not in shown.split("\n")[1],
                f"{label}: the remove change is the sources block without that source", shown[:120])
        w.go(base + "#/settings/access")
        r.check(current_nav(p) == ["Settings"], f"{label}: a settings section keeps Settings current")
        r.check(p.locator('[data-password="off"]').count() == 1, f"{label}: page access says no password is set")
        cmds = [t.strip() for t in p.locator('main [data-snippet="config-command"]').all_text_contents()]
        r.check("skill-hall config set ui.host 0.0.0.0" in cmds, f"{label}: page access offers the config command", str(cmds))
        r.check(p.locator("main button", has_text="Save").count() == 0, f"{label}: no button pretends to save")
        w.go(base + "#/settings/machines")
        p.wait_for_selector('[data-machines]:not([data-machines="loading"]), [data-state="not-hub"]')
        said = p.locator('[data-machines], [data-state="not-hub"]').first.text_content() or ""
        r.check(p.locator('[data-machines="0"]').count() == 1 and "No machine has joined yet" in said
                or "no other machine sends to it" in said,
                f"{label}: Machines says no machine sends usage here, and how to add one")
        w.go(base + "#/settings/other")
        r.check(p.locator('[data-state="not-in-file"]').count() == 1, f"{label}: the usage window says when a change is read")
        w.go(base + "#/sources")
        r.check(p.locator('[data-snippet="file-sources"]').count() == 1, f"{label}: the sources view shows what the file says")
        r.check(w.errors == [] and w.violations() == [], f"{label}: no error or policy violation in settings",
                str(w.errors + w.violations()))
    finally:
        w.close()


def add_skill(r: Report, w, p, base: str, label: str) -> None:
    """Add a skill's dialog on Skills: an archive of two skills is refused in words; a SKILL.md is checked and offers
    the skills folders. Nothing is added, so the fixture home stays as it is for the stages after."""
    import io
    import zipfile
    two = io.BytesIO()
    with zipfile.ZipFile(two, "w") as z:
        for n in ("one-e2e", "two-e2e"):
            z.writestr(f"{n}/SKILL.md", f"---\nname: {n}\ndescription: d\n---\nbody\n")
    w.go(base + "#/skills")
    p.locator('main [data-action="add-skill"]').first.click()
    dialog = p.get_by_role("dialog")
    dialog.wait_for(state="visible")
    upload = dialog.locator("input[type=file]")
    upload.set_input_files({"name": "two.zip", "mimeType": "application/zip", "buffer": two.getvalue()})
    dialog.get_by_role("button", name="Check").click()
    problem = dialog.locator('[data-check="problem"]')
    problem.wait_for(state="visible")
    r.check("2 skills" in (problem.text_content() or ""), f"{label}: Add a skill refuses an archive of two skills in words",
            problem.text_content() or "")
    upload.set_input_files({"name": "SKILL.md", "mimeType": "text/markdown",
                            "buffer": b"---\nname: new-e2e\ndescription: A skill added in the browser test.\n---\nbody\n"})
    dialog.get_by_role("button", name="Check").click()
    ok = dialog.locator('[data-check="ok"]')
    ok.wait_for(state="visible")
    text = ok.text_content() or ""
    r.check("new-e2e" in text and "A skill added in the browser test." in text and "Add to" in text,
            f"{label}: Add a skill's check shows the skill and where it can go", text[:200])
    p.keyboard.press("Escape")
    dialog.wait_for(state="hidden")


def accounts(r: Report, browser, p, url: str) -> None:
    """Settings > Accounts, as the signed-in admin: invite an editor, whose link makes an account in another browser,
    change that role, and delete it; a signed-in browser that opens an invite link is told why it was not used."""
    p.goto("about:blank")
    p.goto(url + "#/settings/accounts", wait_until="load")
    p.wait_for_selector('[data-accounts="1"]', timeout=20000)
    r.check(p.locator('[data-me="admin"] [data-my-role="admin"]').count() == 1, "accounts: the page says who is signed in, as what")
    r.check(p.locator('[data-account="admin"]').count() == 1 and p.locator('[data-delete="admin"]').count() == 0,
            "accounts: the admin's own row has no Delete")
    p.select_option("#invite-role", "editor")
    p.click('[data-invite="make"]')
    p.wait_for_selector('[data-link="invite"] pre', timeout=10000)
    link = (p.locator('[data-link="invite"] pre').text_content() or "").strip()
    r.check(re.fullmatch(re.escape(url) + r"#invite=[0-9a-f]{32}", link) is not None, "accounts: the invite link is whole, on this page's address", link)
    other = Watched(browser, DESKTOP)
    try:
        q = other.page
        q.goto(link, wait_until="load")
        q.wait_for_selector("#setup-part:not([hidden])", timeout=10000)
        q.fill("#new-name", "eve")
        q.fill("#chosen", SIGN_IN_WORD + " eve")
        q.fill("#again", SIGN_IN_WORD + " eve")
        q.click("#setup-button")
        q.wait_for_selector("#codes-part:not([hidden])", timeout=10000)
        r.check(q.locator("#codes li").count() == 10, "accounts: the invited person gets ten backup codes")
        with q.expect_navigation(wait_until="load", timeout=20000):
            q.click("#codes-done")
        q.goto(url + "#/settings/accounts", wait_until="load")
        q.wait_for_selector('[data-my-role]', timeout=20000)
        r.check(q.locator('[data-me="eve"] [data-my-role="editor"]').count() == 1 and q.locator('[data-invite="make"]').count() == 0,
                "accounts: an editor sees who they are and no account controls")
        r.check(other.errors == [] and other.violations() == [], "accounts: the invited browser has no error", str(other.errors + other.violations()))
    finally:
        other.close()
    p.goto("about:blank")
    p.goto(url + "#/settings/accounts", wait_until="load")
    p.wait_for_selector('[data-account="eve"][data-role="editor"]', timeout=20000)
    p.select_option('[data-account="eve"] select', "reader")
    p.get_by_role("button", name="Change the role").click()
    p.wait_for_selector('[data-account="eve"][data-role="reader"]', timeout=10000)
    r.check("eve is now a reader." in (p.locator("[data-accounts-said]").text_content() or ""), "accounts: a role change is confirmed, then said")
    p.click('[data-delete="eve"]')
    p.get_by_role("button", name="Delete").click()
    p.wait_for_selector('[data-accounts="1"]', timeout=10000)
    r.check(p.locator('[data-account="eve"]').count() == 0, "accounts: a deleted account leaves the list")
    p.select_option("#invite-role", "reader")
    p.click('[data-invite="make"]')
    p.wait_for_selector('[data-link="invite"] pre', timeout=10000)
    link = (p.locator('[data-link="invite"] pre').text_content() or "").strip()
    p.goto("about:blank")
    p.goto(link, wait_until="load")
    p.wait_for_selector("[data-pending-link=invite]", timeout=20000)
    r.check(p.locator('[data-pending="signout"]').count() == 1, "accounts: a signed-in browser is told the invite link was not used")
    r.check(p.locator("[data-link-local]").count() == 0, "accounts: no local-address warning on a network address")
    with p.expect_navigation(wait_until="load", timeout=20000):
        p.click('[data-pending="signout"]')
    p.wait_for_selector("#setup-part:not([hidden])", timeout=10000)
    r.check(re.search(r"#invite=[0-9a-f]{32}$", p.url) is not None, "accounts: Sign out and use it brings the invite to the sign-in page")


def passkeys(r: Report, browser, skill_hall: str, home: Path, cache: Path) -> None:
    """Passkeys, with Chromium's virtual authenticator: a signed-in admin adds one in Settings > Accounts, signs out,
    and signs in again with it and no name. Passkeys need https or localhost, so the page is served at localhost with
    ui.public_url saying so, and the browser sends X-Forwarded-For, as a browser behind a proxy would: never this
    machine's own browser, so it signs in."""
    import socket
    with socket.socket() as probe:
        probe.bind(("127.0.0.1", 0))
        port = probe.getsockname()[1]
    config = cache / "config.yaml"
    config.parent.mkdir(parents=True, exist_ok=True)
    config.write_text("", encoding="utf-8")
    env = {**clean_env(home), "PYTHONUNBUFFERED": "1"}
    subprocess.run([skill_hall, "config", "set", "ui.public_url", f"http://localhost:{port}", "--config", str(config)],
                   text=True, check=True, env=env, capture_output=True)
    subprocess.run([skill_hall, "ui", "password", "set", "--config", str(config)], input=SIGN_IN_WORD + "\n",
                   text=True, check=True, env=env, capture_output=True)
    proc = subprocess.Popen([skill_hall, "ui", "--port", str(port), "--config", str(config), "--cache", str(cache / "run")],
                            cwd=str(home), env=env, text=True, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
    w = None
    try:
        for _ in range(40):
            if (proc.stdout.readline() or "").startswith("Open "):
                break
        url = f"http://localhost:{port}/"
        w = Watched(browser, DESKTOP)
        w.context.set_extra_http_headers({"X-Forwarded-For": "192.0.2.9"})
        p = w.page
        cdp = w.context.new_cdp_session(p)
        cdp.send("WebAuthn.enable")
        cdp.send("WebAuthn.addVirtualAuthenticator", {"options": {
            "protocol": "ctap2", "transport": "internal", "hasResidentKey": True, "hasUserVerification": True,
            "isUserVerified": True, "automaticPresenceSimulation": True}})
        p.goto(url, wait_until="load")
        p.wait_for_selector("#signin-part:not([hidden])", timeout=10000)
        r.check(p.locator("#passkey-row:not([hidden])").count() == 1, "passkeys: the sign-in page offers a passkey")
        r.check(p.locator("#org-row[hidden]").count() == 1, "org sign-in: off, so the sign-in page has no organization button")
        p.goto("about:blank")
        p.goto(url + "#org-error=403", wait_until="load")
        p.wait_for_function("() => document.getElementById('signin-error').textContent !== ''", timeout=10000)
        said = p.locator("#signin-error").text_content() or ""
        r.check(said.startswith("That sign-in was refused") and p.url == url,
                "org sign-in: a refusal from the login server reads as a sentence, and leaves the address", said)
        p.goto("about:blank")
        p.goto(url, wait_until="load")
        p.wait_for_selector("#signin-part:not([hidden])", timeout=10000)
        p.fill("#name", "admin")
        p.fill("#current", SIGN_IN_WORD)
        with p.expect_navigation(wait_until="load", timeout=20000):
            p.click("#signin button[type=submit]")
        p.goto("about:blank")
        p.goto(url + "#/settings/accounts", wait_until="load")
        p.wait_for_selector('[data-passkeys="0"]', timeout=20000)
        r.check(p.locator('[data-passkeys-on="true"]').count() == 1, "passkeys: Settings > Accounts says passkeys are on")
        p.fill("#passkey-label", "e2e device")
        p.click("[data-passkey-add]")
        p.wait_for_selector('[data-passkeys="1"]', timeout=20000)
        r.check(p.locator('[data-passkey="e2e device"]').count() == 1, "passkeys: an added passkey is listed by its name",
                p.locator("[data-passkeys-said]").text_content() or "")
        with p.expect_navigation(wait_until="load", timeout=20000):
            p.click('[data-signout="accounts"]')
        p.wait_for_selector("#signin-part:not([hidden])", timeout=10000)
        with p.expect_navigation(wait_until="load", timeout=20000):
            p.click("#use-passkey")
        p.wait_for_selector('[data-sidebar="menu-button"]', timeout=20000)
        r.check(p.locator("#signin-part").count() == 0, "passkeys: the passkey signs in, with no name typed")
        r.check(w.errors == [] and w.violations() == [], "passkeys: no error or policy violation", str(w.errors + w.violations()))
    finally:
        if w is not None:
            w.close()
        proc.terminate()
        proc.wait(timeout=20)
        if proc.stdout:
            proc.stdout.close()


def sign_in(r: Report, browser, skill_hall: str, home: Path, cache: Path) -> None:
    """The sign-in page of `ui --host`: a wrong page password reads as a sentence, the right one brings the page, and
    its Settings say the page password is on. 127.0.0.2 is a loopback address other than 127.0.0.1, so a browser there
    signs in as any other machine would."""
    config = home / ".config" / "skill-hall" / "config.yaml"
    subprocess.run([skill_hall, "ui", "password", "set", "--config", str(config)], input=SIGN_IN_WORD + "\n",
                   text=True, check=True, env=clean_env(home), capture_output=True)  # the first account, admin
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
        p.fill("#name", "admin")
        p.fill("#current", "not the right one at all")
        p.click("#signin button")
        p.wait_for_function("() => document.getElementById('signin-error').textContent !== ''", timeout=10000)
        said = p.locator("#signin-error").text_content()
        r.check(said == "That name and password don't match.", "sign-in: a wrong password reads as a sentence", said)
        p.fill("#name", "admin")
        p.fill("#current", SIGN_IN_WORD)
        with p.expect_navigation(wait_until="load", timeout=20000):
            p.click("#signin button")
        p.wait_for_selector('[data-sidebar="menu-button"]', timeout=20000)
        r.check(p.locator("#signin-part").count() == 0, "sign-in: the right password brings the page itself")
        p.goto("about:blank")
        p.goto(url + "#/settings/access", wait_until="load")
        p.wait_for_selector("main [data-password]", timeout=20000)
        r.check(p.locator('main [data-password="on"]').count() == 1, "sign-in: settings say accounts are on")
        r.check(w.violations() == [], "sign-in: no policy violation", str(w.violations()))
        accounts(r, browser, p, url)
        r.check(w.violations() == [], "accounts: no policy violation", str(w.violations()))
    finally:
        if w is not None:
            w.close()
        proc.terminate()
        proc.wait(timeout=20)
        if proc.stdout:
            proc.stdout.close()


SIGN_IN_WORD = "e2e only " + "x" * 12


def _cli(skill_hall: str, home: Path, *args: str, stdin: str = "") -> subprocess.CompletedProcess:
    return subprocess.run([skill_hall, *args], cwd=str(home), env=clean_env(home), input=stdin, text=True,
                          capture_output=True, timeout=120)


def _one_use(skill_hall: str, home: Path, when: str) -> None:
    """One skill-use event in home's state folder, as the usage hook writes it."""
    python = Path(skill_hall).parent / "python"
    subprocess.run([str(python), "-c", "import sys, json; from datetime import datetime, timezone; from pathlib import Path; "
                    "from skill_hall.usage import SCHEMA, append_event, usage_dir; "
                    "ts = sys.argv[2]; append_event(usage_dir(Path(sys.argv[1])), {'schema': SCHEMA, 'ts': ts, "
                    "'skill': 'demo-skill', 'plugin': None, 'invoked_by': 'model', 'tool': 'claude-code', "
                    "'session': '0123456789abcdef'}, datetime.strptime(ts, '%Y-%m-%dT%H:%M:%SZ')"
                    ".replace(tzinfo=timezone.utc))",
                    str(home / ".local" / "state" / "skill-hall"), when], check=True, env=clean_env(home))


def hub_and_apply(r: Report, browser, skill_hall: str, cleanups) -> None:
    """A hub signed in to from another address, end to end: two machines join (the join checks its key) and push;
    Revoke in the page stops one machine's next push and leaves the other's working; and Apply on an accepted
    proposal copies the candidate over the skill, after which the page shows nothing left to apply. The accepting
    eval record is written as `skill-hall eval --candidate` writes it, since a real eval needs a model."""
    hub = Home(cleanups)
    skill = hub.skill(".claude/skills", "demo-skill", body="# demo-skill\n\nDo the thing.\n")
    state = hub.home / ".local" / "state" / "skill-hall"
    config = hub.home / ".config" / "skill-hall" / "config.yaml"
    python = Path(skill_hall).parent / "python"
    subprocess.run([skill_hall, "ui", "password", "set", "--config", str(config)], input=SIGN_IN_WORD + "\n",
                   text=True, check=True, env=clean_env(hub.home), capture_output=True)  # the first account, admin
    keys = {}
    for name in ("laptop-1", "laptop-2"):
        done = _cli(skill_hall, hub.home, "hub", "keys", "add", name)
        found = re.search(r"\b(shk_[0-9a-f]{64})\b", done.stdout)
        r.check(done.returncode == 0 and found is not None, f"hub: keys add {name} prints a key", done.stderr[:300])
        if found is None:
            return
        keys[name] = found.group(1)
    made = hub.root / "made" / "SKILL.md"
    made.parent.mkdir()
    made.write_text((skill / "SKILL.md").read_text(encoding="utf-8") + "A better step.\n", encoding="utf-8")
    done = _cli(skill_hall, hub.home, "improve", "propose", str(skill), "--proposer", "file", "--candidate", str(made))
    proposals = sorted((state / "improve").glob("**/proposal.json"))
    r.check(done.returncode == 0 and len(proposals) == 1, "apply: a proposal is kept", (done.stdout + done.stderr)[:400])
    if len(proposals) != 1:
        return
    candidate = proposals[0].parent / "candidate" / "demo-skill"
    subprocess.run([str(python), "-c", "import sys, json; from pathlib import Path; from skill_hall import improve as i; "
                    "out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True); "
                    "(out / '2026-12-14T00-00-00Z.json').write_text(json.dumps({'kind': 'new-version', "
                    "'skill': 'demo-skill', 'result': {'decision': 'accept'}, 'versions': {"
                    "'current_sha256': i.file_sha256(Path(sys.argv[2]) / 'SKILL.md'), "
                    "'candidate_folder_sha256': i.folder_sha256(Path(sys.argv[3]))}}))",
                    str(state / "eval" / "demo-skill"), str(skill), str(candidate)], check=True, env=clean_env(hub.home))

    env = {**clean_env(hub.home), "PYTHONUNBUFFERED": "1"}
    proc = subprocess.Popen([skill_hall, "ui", "--host", "127.0.0.2", "--port", "0", "--cache", str(hub.root / "cache")],
                            cwd=str(hub.home), env=env, text=True, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
    w = None
    try:
        url = None
        for _ in range(40):
            m = re.match(r"^Open (http://127\.0\.0\.2:\d+/)$", (proc.stdout.readline() or "").strip())
            if m:
                url = m.group(1)
                break
        r.check(url is not None, "hub: ui --host 127.0.0.2 prints its address")
        if not url:
            return
        clients = {}
        for i, name in enumerate(keys, 1):
            c = Home(cleanups)
            clients[name] = c.home
            done = _cli(skill_hall, c.home, "hub", "join", url, stdin=keys[name] + "\n")
            r.check(done.returncode == 0 and f"as {name}" in done.stdout, f"hub: {name} joins and the hub names it",
                    (done.stdout + done.stderr)[:300])
            _one_use(skill_hall, c.home, f"2026-12-14T10:0{i}:00Z")
            done = _cli(skill_hall, c.home, "hub", "push")
            r.check(done.returncode == 0 and "took 1 event" in done.stdout, f"hub: {name} pushes one event",
                    (done.stdout + done.stderr)[:300])

        w = Watched(browser, DESKTOP)
        p = w.page
        p.goto(url, wait_until="load")
        p.wait_for_selector("#signin-part:not([hidden])", timeout=10000)
        p.fill("#name", "admin")
        p.fill("#current", SIGN_IN_WORD)
        with p.expect_navigation(wait_until="load", timeout=20000):
            p.click("#signin button")
        p.wait_for_selector('[data-sidebar="menu-button"]', timeout=20000)
        w.go(url + "#/settings/machines")
        p.wait_for_selector('[data-machines="2"]', timeout=20000)
        rows = {n: (p.locator(f'li[data-machine="{n}"]').text_content() or "") for n in keys}
        r.check(all("1 event" in t for t in rows.values()), "hub: the page lists both machines with one event each",
                str(rows))
        p.locator('li[data-machine="laptop-1"] button', has_text="Revoke").click()
        dialog = p.get_by_role("alertdialog")
        dialog.wait_for(timeout=10000)
        dialog.get_by_role("button", name="Revoke").click()
        p.wait_for_selector('[data-machines="1"]', timeout=20000)
        said = p.locator('[data-machines] p[role="status"]').text_content() or ""
        r.check(said == "Revoked laptop-1." and p.locator('li[data-machine="laptop-1"]').count() == 0,
                "hub: Revoke in the page removes the machine and says so", said)
        for i, name in enumerate(keys, 1):
            _one_use(skill_hall, clients[name], f"2026-12-14T11:0{i}:00Z")
        done = _cli(skill_hall, clients["laptop-1"], "hub", "push")
        r.check(done.returncode == 1 and "401" in done.stderr, "hub: the revoked machine's next push is refused",
                (done.stdout + done.stderr)[:300])
        done = _cli(skill_hall, clients["laptop-2"], "hub", "push")
        r.check(done.returncode == 0 and "took 1 event" in done.stdout, "hub: the other machine still pushes",
                (done.stdout + done.stderr)[:300])
        w.go(url + "#/settings/machines")
        p.wait_for_selector('[data-machines="1"]', timeout=20000)
        left = p.locator('li[data-machine="laptop-2"]').text_content() or ""
        r.check("2 events" in left, "hub: after a reload the page shows the other machine's two events", left)

        w.go(url + "#/improve")
        row = p.locator('li[data-proposal][data-status="accepted"]')
        row.wait_for(timeout=20000)
        r.check(row.locator("[data-apply] button", has_text="Apply").count() == 1,
                "apply: a signed-in page offers Apply on the accepted proposal")
        row.locator("[data-apply] button", has_text="Apply").click()
        dialog = p.get_by_role("alertdialog")
        dialog.wait_for(timeout=10000)
        title = dialog.text_content() or ""
        r.check("Apply this candidate to demo-skill?" in title and "replaced" in title,
                "apply: the confirm names the skill and says the version there is replaced", title[:200])
        with p.expect_navigation(wait_until="load", timeout=60000):
            dialog.get_by_role("button", name="Apply").click()
        p.wait_for_selector("main h1", timeout=20000)
        p.wait_for_selector('li[data-proposal] [data-apply="none"]', timeout=20000)
        r.check(p.locator("[data-apply] button").count() == 0,
                "apply: after the reload the page offers nothing left to apply")
        text = (skill / "SKILL.md").read_text(encoding="utf-8")
        r.check("A better step." in text, "apply: the skill folder now holds the candidate")
        r.check(w.violations() == [] and w.errors == [] and w.dialogs == [], "hub and apply: no policy violation, "
                "console error or browser dialog", str(w.violations() + w.errors + w.dialogs))
    finally:
        if w is not None:
            w.close()
        proc.terminate()
        proc.wait(timeout=20)
        if proc.stdout:
            proc.stdout.close()


def _stand_in_checkers(root: Path) -> Path:
    """A folder with stand-ins for Gitleaks (finds nothing) and the skills-ref validator (passes), for PATH."""
    tools = root / "fake-tools"
    tools.mkdir(exist_ok=True)
    (tools / "gitleaks").write_text("#!/bin/sh\necho '[]'\n", encoding="utf-8")
    (tools / "agentskills").write_text("#!/bin/sh\n[ \"$1\" = --version ] && echo 0.1.1\nexit 0\n", encoding="utf-8")
    for name in ("gitleaks", "agentskills"):
        (tools / name).chmod(0o755)
    return tools


def _copy_from_desk(r: Report, w, url: str, skill_hall: str, client) -> None:
    """The hub copies a skill only desk has: Copy from desk on its page, a tick on Skills for the other, and desk sends
    both with its next background push (a stand-in Gitleaks that finds nothing); the page then shows the first in full,
    copied from desk."""
    p = w.page
    w.go(url + "#/skill/remote-one")
    p.wait_for_selector('[data-action="adopt"][data-machine="desk"]', timeout=20000)
    p.click('[data-action="adopt"][data-machine="desk"]')
    p.wait_for_selector('[data-adopt="waiting"][data-adopt-machine="desk"]', timeout=20000)
    r.check(True, "copy: Copy from desk asks desk, and the page says it waits for the machine")
    w.go(url + "#/skills?machine=desk")
    p.wait_for_selector('input[data-pick="remote-two"]', timeout=20000)
    p.wait_for_selector('[data-picked-asked="remote-one"]', timeout=20000)
    r.check(p.locator('input[data-pick="remote-one"]').count() == 0, "copy: Skills marks the skill already asked for")
    p.check('input[data-pick="remote-two"]')
    p.click('[data-action="adopt-picked"]')
    p.wait_for_selector('[data-picked-asked="remote-two"]', timeout=20000)
    r.check(True, "copy: a ticked skill on Skills is asked for")
    tools = _stand_in_checkers(client.root)
    env = {**clean_env(client.home), "PATH": f"{tools}:{os.environ.get('PATH', '')}"}
    done = subprocess.run([skill_hall, "hub", "push", "--heartbeat"], cwd=str(client.home), env=env, text=True,
                          capture_output=True, timeout=180)
    r.check(done.returncode == 0 and "remote-one: copied" in done.stdout and "remote-two: copied" in done.stdout,
            "copy: desk's push sends both skills and the hub copies them", (done.stdout + done.stderr)[:400])
    # The next push keeps the hub's copies on desk (its join line let it read them): its own copies stay, the same.
    for _ in range(30):  # the hub reads both copies with the rescan after a copy, up to 30 seconds after events
        again = subprocess.run([skill_hall, "hub", "push", "--heartbeat"], cwd=str(client.home), env=env, text=True,
                               capture_output=True, timeout=180)
        if "2 same as hub here" in again.stdout:
            break
        time.sleep(3)
    kept = client.home / ".local" / "share" / "skill-hall" / "hub-skills" / "remote-one" / "SKILL.md"
    r.check(again.returncode == 0 and kept.is_file() and "2 same as hub here" in again.stdout,
            "sync: desk keeps the hub's skills, and its own copies stay, the same as the hub's",
            (again.stdout + again.stderr)[:900])
    linked = client.home / ".agents" / "skills" / "remote-one"
    r.check(linked.is_symlink() and kept.parent.resolve() == linked.resolve(),
            "sync: an agent tool that did not load the skill gets a link to the hub's copy")
    for _ in range(60):
        w.go(url + "#/skill/remote-one")
        p.wait_for_timeout(1000)
        if p.locator('[data-state="machine-only"]').count() == 0 and p.locator("[data-origin-kind]").count():
            break
    r.check(p.locator('[data-state="machine-only"]').count() == 0, "copy: after the rescan the skill shows in full")
    origin = p.locator("[data-origin-kind]").first.text_content() if p.locator("[data-origin-kind]").count() else ""
    r.check("Copiedfromdesk" in (origin or "").replace(" ", ""), "copy: Where it came from names desk", origin or "")
    w.go(url + "#/settings/machines")
    p.wait_for_selector("[data-adopt-asks]", timeout=20000)
    r.check(p.locator('[data-adopt="copied"]').count() == 2, "copy: Settings, Machines lists both asks as copied")


def machines_only_hub(r: Report, browser, skill_hall: str, cleanups) -> None:
    """A hub with no skills of its own: a machine joins with a pairing code made on the page, and its skills show at
    once on Skills (Machines column, machine filter, on machines only), on the skill's page and on the Overview."""
    hub = Home(cleanups)
    config = hub.config({})
    config.write_text("ui:\n  mode: hub\n", encoding="utf-8")
    subprocess.run([skill_hall, "ui", "password", "set", "--config", str(config)], input=SIGN_IN_WORD + "\n",
                   text=True, check=True, env=clean_env(hub.home), capture_output=True)
    tools = _stand_in_checkers(hub.root)  # the hub checks each skill it shares: lint (skills-ref) and Gitleaks
    env = {**clean_env(hub.home), "PYTHONUNBUFFERED": "1", "PATH": f"{tools}:{os.environ.get('PATH', '')}"}
    proc = subprocess.Popen([skill_hall, "ui", "--host", "127.0.0.2", "--port", "0", "--cache", str(hub.root / "cache")],
                            cwd=str(hub.home), env=env, text=True, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
    w = None
    try:
        url = None
        for _ in range(40):
            m = re.match(r"^Open (http://127\.0\.0\.2:\d+/)$", (proc.stdout.readline() or "").strip())
            if m:
                url = m.group(1)
                break
        r.check(url is not None, "machines-only: ui --host 127.0.0.2 prints its address")
        if not url:
            return
        w = Watched(browser, DESKTOP)
        p = w.page
        p.goto(url, wait_until="load")
        p.wait_for_selector("#signin-part:not([hidden])", timeout=10000)
        p.fill("#name", "admin")
        p.fill("#current", SIGN_IN_WORD)
        with p.expect_navigation(wait_until="load", timeout=20000):
            p.click("#signin button")
        p.wait_for_selector('[data-sidebar="menu-button"]', timeout=20000)
        r.check(p.locator('input[name="machine-name"]').input_value() == "",
                "machines-only: the machine name starts empty, with a hint only")
        p.fill('input[name="machine-name"]', "desk")
        p.click('[data-action="make-join-line"]')
        code = None
        for _ in range(40):
            line = p.locator('[data-part="join-machine"] pre, [data-part="join-machine"] code').all_text_contents()
            found = re.search(r"--pair ([0-9A-Z]{4}-[0-9A-Z]{4})", " ".join(line))
            if found:
                code = found.group(1)
                break
            p.wait_for_timeout(250)
        r.check(code is not None, "machines-only: the page makes a join line with a code")
        if code is None:
            return
        client = Home(cleanups)
        client.skill(".claude/skills", "remote-one", description="Only on the desk.")
        client.skill(".claude/skills", "remote-two")
        done = _cli(skill_hall, client.home, "hub", "join", url, "--pair", code)
        r.check(done.returncode == 0 and "its list of 2 skills" in done.stdout,
                "machines-only: join sends the machine's list of skills at once", (done.stdout + done.stderr)[:400])
        p.wait_for_selector('[data-step="machines"][data-done="yes"]', timeout=30000)
        p.wait_for_timeout(32000)  # the hub rescans 30 seconds after a new list
        w.go(url + "#/skills")
        p.wait_for_selector('[data-skill="remote-one"]', timeout=20000)
        r.check(p.locator('[data-machine-only]').count() == 2, "machines-only: Skills lists both, marked on machines only")
        r.check(p.locator('[data-machines-cell]').first.text_content() == "desk", "machines-only: the Machines column names desk")
        w.go(url + "#/skills?machine=desk")
        p.wait_for_selector('[data-skill="remote-two"]', timeout=20000)
        r.check(p.locator('[data-skill="remote-one"]').count() == 1, "machines-only: the machine filter keeps desk's skills")
        w.go(url + "#/skill/remote-one")
        p.wait_for_selector('[data-state="machine-only"]', timeout=20000)
        r.check("desk" in (p.locator('[data-state="machine-only"]').text_content() or ""),
                "machines-only: the skill's page says it is on desk, with no copy here")
        w.go(url + "#/")
        p.wait_for_selector("[data-elsewhere]", timeout=20000)
        r.check(p.locator("[data-elsewhere]").get_attribute("data-elsewhere") == "2",
                "machines-only: the Overview lists the two skills on joined machines")
        w.go(url + "#/settings/machines")
        p.wait_for_selector('li[data-machine="desk"]', timeout=20000)
        r.check("2 skills" in (p.locator('li[data-machine="desk"]').text_content() or ""),
                "machines-only: Settings, Machines shows desk with 2 skills")
        _copy_from_desk(r, w, url, skill_hall, client)
        r.check(not w.errors, "machines-only: no page error", "; ".join(w.errors)[:300])
    finally:
        if w is not None:
            w.close()
        proc.terminate()
        proc.wait(timeout=20)
        if proc.stdout:
            proc.stdout.close()


def populated_hub(r: Report, browser, skill_hall: str, cleanups) -> None:
    """A hub that already has skills on its first visit: the welcome says where they came from (a source's from:
    note, a skill added from a link), each step ticks from real state (skills, a pushed event, a machine), Got it
    hides the welcome in this browser and Settings brings it back, and the Skills list and skill page name the origin."""
    hub = Home(cleanups)
    hub.skill("library/team", "team-one")
    hub.skill("library/team", "team-two")
    hub.skill("notes", "from-link")
    config = hub.config({"sources": [
        {"path": "~/library/team", "from": {"machine": "workstation", "path": "~/src/team", "how": "copied every hour"}},
        "~/notes"]})
    # As a person writes it (block YAML), so the page can add ui.mode to it; the fixture's JSON is a flow mapping.
    config.write_text("sources:\n  - path: ~/library/team\n    from:\n      machine: workstation\n"
                      "      path: ~/src/team\n      how: copied every hour\n  - ~/notes\n", encoding="utf-8")
    state = hub.home / ".local" / "state" / "skill-hall"
    state.mkdir(parents=True, exist_ok=True)
    (state / "added.jsonl").write_text(json.dumps({"at": "2026-12-18T13:40:00Z", "name": "from-link",
                                                   "folder": "~/notes/from-link", "origin": {
                                                       "kind": "github", "repo": "example/skills", "ref": "main",
                                                       "commit": "a" * 40, "path": "from-link",
                                                       "url": "https://github.com/example/skills"}}) + "\n",
                                       encoding="utf-8")
    subprocess.run([skill_hall, "ui", "password", "set", "--config", str(config)], input=SIGN_IN_WORD + "\n",
                   text=True, check=True, env=clean_env(hub.home), capture_output=True)  # the first account, admin
    done = _cli(skill_hall, hub.home, "hub", "keys", "add", "laptop")
    found = re.search(r"\b(shk_[0-9a-f]{64})\b", done.stdout)
    r.check(found is not None, "populated: keys add prints a key", done.stderr[:300])
    if found is None:
        return
    env = {**clean_env(hub.home), "PYTHONUNBUFFERED": "1"}
    proc = subprocess.Popen([skill_hall, "ui", "--host", "127.0.0.2", "--port", "0", "--cache", str(hub.root / "cache")],
                            cwd=str(hub.home), env=env, text=True, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
    w = None
    try:
        url = None
        for _ in range(40):
            m = re.match(r"^Open (http://127\.0\.0\.2:\d+/)$", (proc.stdout.readline() or "").strip())
            if m:
                url = m.group(1)
                break
        r.check(url is not None, "populated: ui --host 127.0.0.2 prints its address")
        if not url:
            return
        client = Home(cleanups)
        done = _cli(skill_hall, client.home, "hub", "join", url, stdin=found.group(1) + "\n")
        r.check(done.returncode == 0, "populated: laptop joins", (done.stdout + done.stderr)[:300])
        _one_use(skill_hall, client.home, (datetime.now(timezone.utc) - timedelta(hours=1)).strftime("%Y-%m-%dT%H:%M:%SZ"))
        done = _cli(skill_hall, client.home, "hub", "push")
        r.check(done.returncode == 0 and "took 1 event" in done.stdout, "populated: laptop pushes one event",
                (done.stdout + done.stderr)[:300])

        w = Watched(browser, DESKTOP)
        p = w.page
        p.goto(url, wait_until="load")
        p.wait_for_selector("#signin-part:not([hidden])", timeout=10000)
        p.fill("#name", "admin")
        p.fill("#current", SIGN_IN_WORD)
        with p.expect_navigation(wait_until="load", timeout=20000):
            p.click("#signin button")
        p.wait_for_selector('[data-sidebar="menu-button"]', timeout=20000)
        w.go(url + "#/")
        welcome = p.locator('[data-state="origin-welcome"]')
        r.check(welcome.count() == 1, "populated: the first visit says where the skills came from")
        text = welcome.text_content() or ""
        r.check("This hub already has 3 skills" in text and "workstation" in text and "copied every hour" in text,
                "populated: the welcome names the machine, how they get here and the count", text[:300])
        rows = {k: (p.locator(f'[data-origin="{k}"] td').last.text_content() or "").strip() for k in ("from", "added")}
        r.check(rows == {"from": "2", "added": "1"}, "populated: two skills from workstation, one added on the page", str(rows))
        w.go(url + "#/settings/start")
        r.check(p.locator('[data-part="choose-mode"] [data-mode="hub"][aria-pressed="false"]').count() == 1,
                "populated: Get started asks the way first, suggesting a hub on a served address")
        p.locator('[data-mode="hub"]').first.click()
        p.wait_for_selector('[data-step="machines"][data-done="yes"]', timeout=60000)
        steps = {s: p.locator(f'[data-step="{s}"]').get_attribute("data-done") for s in ("machines", "skills")}
        r.check(steps == {"machines": "yes", "skills": "yes"},
                "populated: as a hub, the machine and the skills tick from real state", str(steps))
        r.check(p.locator('[data-part="choose-mode"] [data-mode="hub"][aria-pressed="true"]').count() == 1,
                "populated: Settings shows the way chosen, to change it")
        w.go(url + "#/")
        p.locator('[data-welcome="dismiss"]').click()
        r.check(p.locator('[data-state="origin-welcome"]').count() == 0, "populated: Got it hides the welcome")
        w.go(url + "#/skills")
        w.go(url + "#/")
        r.check(p.locator('[data-state="origin-welcome"]').count() == 0, "populated: it stays hidden in this browser")
        w.go(url + "#/settings/start")
        p.locator('[data-welcome="show"]').click()
        w.go(url + "#/")
        r.check(p.locator('[data-state="origin-welcome"]').count() == 1, "populated: Settings shows the welcome again")
        w.go(url + "#/skills")
        froms = {n: (p.locator(f'tr:has([data-skill="{n}"]) [data-from]').text_content() or "")
                 for n in ("team-one", "from-link")}
        r.check(froms == {"team-one": "from workstation", "from-link": "added from github.com/example/skills"},
                "populated: the Skills list names each skill's origin", str(froms))
        w.go(url + "#/skill/team-one")
        card = p.locator("[data-origin-kind]")
        r.check(card.get_attribute("data-origin-kind") == "from" and "~/src/team" in (card.text_content() or ""),
                "populated: the skill page says where it was copied from", (card.text_content() or "")[:200])
        r.check(w.violations() == [] and w.errors == [] and w.dialogs == [], "populated: no policy violation, "
                "console error or browser dialog", str(w.violations() + w.errors + w.dialogs))
    finally:
        if w is not None:
            w.close()
        proc.terminate()
        proc.wait(timeout=20)
        if proc.stdout:
            proc.stdout.close()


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
    # A trigger test (skill-hall triggers): counts and labels only. The Evals list leaves it out (it has no judged
    # comparison); the skill page's Triggers card shows it.
    folder = root / "alpha"
    (folder / "t1.json").write_text(json.dumps({
        "schema": "skill-hall/eval@0", "kind": "triggers", "skill": "alpha", "generated_at": "2026-12-11T10:00:00Z",
        "method": {"k": 2, "judge": None}, "runner": {"model": "agent-model"},
        "sets": {"should_trigger": {"prompts": 8, "attempts": 16, "loaded": 3},
                 "should_not_trigger": {"prompts": 3, "attempts": 6, "loaded": 0}},
        "result": {"trigger_rate": 0.1875, "interval": [0.0659, 0.4301], "false_trigger_rate": 0.0,
                   "false_interval": [0.0, 0.3903], "prompts": 11, "missed": ["T1", "T3", "T4", "T5", "T7", "T8"],
                   "partly_missed": ["T2"], "false_triggers": [], "unobserved_prompts": 0}}), encoding="utf-8")


def tight_listing(home: Path) -> None:
    """A Claude Code listing budget of 100 characters (SLASH_COMMAND_TOOL_CHAR_BUDGET in the settings file's env
    block), so the fixture's few skills overflow it and descriptions are cut."""
    settings = home / ".claude" / "settings.json"
    settings.parent.mkdir(parents=True, exist_ok=True)
    settings.write_text(json.dumps({"env": {"SLASH_COMMAND_TOOL_CHAR_BUDGET": "100"}}), encoding="utf-8")


def listing_and_triggers(r: Report, browser, base: str, label: str) -> None:
    """Claude Code's listing over budget: the Needs attention row and its link, the budget section with the
    by-source rows on Agent tools, a cut skill's warning; the trigger test in a skill's Triggers card, and the
    command to start one where none ran."""
    with urllib.request.urlopen(base + "bundle.json", timeout=30) as resp:
        listing = json.loads(resp.read().decode("utf-8"))["measures"]["listing"]
    dropped = [x["listed_as"] for x in listing["skills"] if x["state"] == "dropped"]
    r.check(not listing["summary"]["fits"] and bool(dropped), f"{label}: the fixture's listing is over budget", str(listing["summary"]))
    w = Watched(browser, DESKTOP)
    p = w.page
    try:
        w.go(base + "#/")
        box = p.locator("[data-listing-issue]")
        r.check(box.get_attribute("data-listing-issue") == str(listing["summary"]["dropped"])
                and "descriptions get cut" in (box.text_content() or ""), f"{label}: Needs attention says how many descriptions get cut",
                (box.text_content() or "")[:300])
        w.go(base + "#/tools?at=listing")
        section = p.locator("#listing")
        r.check(section.get_attribute("data-listing") == "over", f"{label}: the Claude Code card has the listing budget, over")
        r.check(p.locator('[role="meter"]').count() >= 1, f"{label}: the budget is a meter")
        r.check("Only skills stored on this machine are counted" in (section.text_content() or ""),
                f"{label}: the budget says what it does not count")
        r.check(p.locator("[data-by-source]").count() == 1 and "your own skills" in (section.text_content() or ""),
                f"{label}: the listed skills are rolled up by source")
        r.check(p.evaluate("() => { const r = document.getElementById('listing').getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }"),
                f"{label}: #/tools?at=listing scrolls to the budget")
        name = dropped[0].split(":")[-1]
        w.go(base + "#/skill/" + _enc(name))
        r.check(p.locator("[data-listing-warning]").count() == 1, f"{label}: a cut skill's page says its description is cut", name)
        w.go(base + "#/skill/alpha")
        test = p.locator("[data-trigger-test]")
        r.check(test.get_attribute("data-trigger-test") == "0.1875" and "loaded 3 of 16 times" in (test.text_content() or "")
                and "6 of 8 prompts never loaded it" in (test.text_content() or ""),
                f"{label}: alpha's Triggers card shows its trigger test", (test.text_content() or "")[:200])
        r.check(test.locator('[data-track="interval"]').count() == 2, f"{label}: each rate sits on its interval track")
        w.go(base + "#/skill/beta")
        test = p.locator("[data-trigger-test]")
        r.check(test.get_attribute("data-trigger-test") == "none" and "skill-hall triggers beta.triggers.yaml" in (test.text_content() or ""),
                f"{label}: a skill with no trigger test shows how to run one")
        r.check(not w.violations(), f"{label}: no console error or policy violation", "; ".join(w.violations()))
    finally:
        w.close()



def snags_page(r: Report, browser, base: str, label: str, local: bool) -> None:
    """The Snags page lists what agents logged, grouped by skill and newest first, with no stray "null" and no markup
    from a snag's text; the filters narrow it; the skill page shows the count and the newest few. A published site
    has no measures, so it says so instead."""
    w = Watched(browser, DESKTOP)
    p = w.page
    try:
        w.go(base + "#/snags")
        r.check(h1(w) == "Snags", f"{label}: #/snags draws the Snags page", h1(w))
        if not local:
            r.check(p.locator("[data-snag]").count() == 0 and "published site" in (p.locator("main").first.text_content() or ""),
                    f"{label}: a published site shows no snag and says why")
            return
        groups = p.locator("[data-snags]").evaluate_all("(els) => els.map((e) => e.dataset.snags)")
        r.check(groups == ["alpha", "beta"], f"{label}: snags grouped by skill, the newest first", str(groups))
        ids = p.locator('[data-snags="alpha"] [data-snag]').evaluate_all("(els) => els.map((e) => e.dataset.snag)")
        r.check(ids == ["0000000000000001", "0000000000000002", "0000000000000004"],
                f"{label}: each group newest first", str(ids))
        r.check(stray_words(w) == [], f"{label}: no stray null on the Snags page", str(stray_words(w)))
        r.check(p.evaluate(MADE_JS) == 0 and ui_fixtures.HOSTILE_SNAG in (p.locator("main").first.text_content() or ""),
                f"{label}: a snag's markup shows as text")
        left = p.locator('[data-snag="0000000000000002"] [data-field="got"]').text_content() or ""
        r.check("left out" in left, f"{label}: a field left out says so", left)
        command = p.locator('[data-snag="0000000000000001"] [data-snippet="snag-task"]').text_content() or ""
        r.check(command == "skill-hall snag alpha --problem 'Expected: the script to be in the skill'\"'\"'s folder. "
                "Got: no such file: scripts/clean.sh.'", f"{label}: each snag shows its eval-task command", command)
        r.check("from laptop-2" in (p.locator('[data-snag="0000000000000003"]').text_content() or ""),
                f"{label}: a snag a hub was sent names its machine")
        pick(p, "Logged by", "Codex")
        r.check(p.evaluate("() => location.hash") == "#/snags?agent=codex"
                and p.locator("[data-snag]").count() == 1, f"{label}: the agent filter narrows the list",
                p.evaluate("() => location.hash"))
        pick(p, "Skill", "beta")
        r.check(p.locator('[data-state="no-match"]').count() == 1, f"{label}: no match says so")
        p.locator('[data-clear="snags"]').click()
        p.wait_for_timeout(150)
        r.check(p.locator("[data-snag]").count() == 4, f"{label}: Clear filters shows every snag again")
        w.go(base + "#/skill/alpha")
        card = p.locator('section[aria-labelledby="skill-snags"]')
        text = card.text_content() or ""
        r.check(card.locator("[data-snag]").count() == 3 and "3 snags in the last 30 days" in text,
                f"{label}: the skill page shows the count and the newest snags", text[:160])
        w.go(base + "#/skill/gamma")
        r.check("None logged" in (p.locator('section[aria-labelledby="skill-snags"]').text_content() or ""),
                f"{label}: a skill with no snag says how agents log one")
        r.check(w.errors == [] and w.dialogs == [] and w.violations() == [], f"{label}: no error on the snags pages",
                str(w.errors[:3] + w.dialogs[:3]))
    finally:
        w.close()


def evals_and_setup(r: Report, browser, base: str, label: str, skills: list[str]) -> None:
    """The Evals list's filters (harm first, kept in the address) and interval tracks, and the setup form's question
    cards, skill picker and judge list."""
    w = Watched(browser, DESKTOP)
    p = w.page
    try:
        w.go(base + "#/evals")
        show = p.locator('nav[aria-label="Show"]')
        chips = [t.strip() for t in show.locator("[data-filter]").all_text_contents()]
        r.check(chips == ["All 5", "Hurts 1", "Helps 1", "No verdict 1", "New versions 1"],
                f"{label}: the Evals list has its filters, harm first, each with its count", str(chips))
        r.check(count(w, "evals-list") == "5 of 5 results shown", f"{label}: All shows every result", count(w, "evals-list"))
        r.check(p.locator('[aria-label="Eval records"] [data-row] [data-track]').count() == 5, f"{label}: each result has an interval track")
        r.check(p.locator('[aria-label="Eval records"] [data-row] [data-track] .border-dashed').count() == 5, f"{label}: each track has its 50% line")
        show.locator('[data-filter="hurts"]').click()
        p.wait_for_function("() => location.hash === '#/evals?show=hurts'")
        r.check(count(w, "evals-list") == "1 of 5 results shown", f"{label}: Hurts keeps the result that hurts")
        r.check("gamma" in (p.locator('[aria-label="Eval records"]').text_content() or ""), f"{label}: the result that hurts is gamma")
        w.go(base + "#/evals?show=new")
        r.check(p.locator('nav[aria-label="Show"] [data-filter="new"]').get_attribute("aria-current") == "page"
                and count(w, "evals-list") == "1 of 5 results shown", f"{label}: an address with a filter opens filtered")
        w.go(base + "#/evals/new")
        out = p.locator('[data-snippet="evaluate"]')
        r.check(p.locator('[data-question] input[type="radio"]').count() == 2
                and p.locator("#s-q-help").is_checked(), f"{label}: the question is two radio cards, Does it help? chosen")
        r.check(p.locator("#s-heldout").is_hidden(), f"{label}: the new-version fields wait for their question")
        arms = p.locator("[data-arms] input[type=checkbox]")
        r.check(arms.count() == 3 and all(arms.nth(i).is_checked() for i in range(3))
                and p.locator("#s-arm-with").is_disabled() and p.locator("#s-arm-without").is_disabled()
                and p.locator("#s-arm-placebo").is_enabled(),
                f"{label}: the arms are with, without and the placebo, and only the placebo can be left out")
        p.locator("#s-arm-placebo").uncheck()
        r.check("--no-placebo" in (out.text_content() or ""), f"{label}: leaving out the placebo goes into the command")
        p.locator("#s-arm-placebo").check()
        r.check("--no-placebo" not in (out.text_content() or ""), f"{label}: putting it back takes the flag out")
        p.locator("#s-q-candidate").check()
        r.check(p.locator("[data-arms]").is_hidden(), f"{label}: a new version's question has no arms to choose")
        r.check(p.locator("#s-heldout").is_visible() and "--candidate" in (out.text_content() or ""),
                f"{label}: choosing the new-version card shows its fields and builds its command")
        offered = p.evaluate("() => [...document.querySelectorAll('#s-skill-names option')].map(o => o.value)")
        r.check(sorted(offered) == sorted(skills), f"{label}: the skill picker offers the catalog's skills",
                f"{len(offered)} of {len(skills)}")
        r.check(p.locator("#s-skill").get_attribute("list") == "s-skill-names", f"{label}: the skill field uses the list")
        p.fill("#s-skill", "alpha")
        r.check("--skill alpha" in (out.text_content() or ""), f"{label}: a picked skill goes into the command")
        p.fill("#s-skill", "no-such-skill")
        r.check("No skill named no-such-skill" in (p.locator("[data-warnings]").text_content() or ""),
                f"{label}: a skill the catalog lacks is named in a warning")
        r.check(p.locator("#s-judge-pick").input_value() == "calibrated" and p.locator("#s-judge").is_hidden()
                and "--judge-model" not in (out.text_content() or ""),
                f"{label}: the judge list starts on the calibrated judge, which passes no --judge-model",
                out.text_content() or "")
        p.select_option("#s-judge-pick", "other")
        r.check("--judge-model MODEL" in (out.text_content() or ""), f"{label}: another model starts as MODEL to fill in")
        p.fill("#s-judge", "judge-x")
        r.check("--judge-model judge-x" in (out.text_content() or ""), f"{label}: a typed judge model goes in")
        p.select_option("#s-judge-pick", "default")
        r.check(p.locator("#s-judge").is_hidden() and "--judge-model default" in (out.text_content() or ""),
                f"{label}: Claude Code's default judge passes --judge-model default")
        r.check(w.errors == [] and w.violations() == [], f"{label}: no error or policy violation", str(w.errors + w.violations()))
    finally:
        w.close()


NO_MATCH_ROUTE = "#/skills?finding=PARSE&tier=core"


def clear_filters(r: Report, browser, base: str, label: str) -> None:
    w = Watched(browser, DESKTOP)
    p = w.page
    try:
        w.go(base + NO_MATCH_ROUTE)
        button = p.locator('[data-state="no-match"] button')
        r.check((button.text_content() or "") == "Clear search and filters", f"{label}: filters with no match offer Clear")
        button.click()
        p.wait_for_function("() => location.hash === '#/skills'")
        p.wait_for_selector("main table tbody tr")
        shown = count(w, "skills-list")
        r.check(p.locator('[data-state="no-match"]').count() == 0 and re.fullmatch(r"(\d+) of \1 skills shown", shown) is not None,
                f"{label}: Clear shows every skill again", shown)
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
              "result": {"verdict": "helps", "win_rate": 0.65, "interval": [0.52, 0.77], "prompts": 20, "reportable": True,
                         "activation_rate": 0.95}}
    folder = h.home / ".local" / "state" / "skill-hall" / "eval" / RESULT_SKILL
    folder.mkdir(parents=True)
    (folder / "tidy-1.json").write_text(json.dumps(record), encoding="utf-8")
    # A few weeks of runs and their ends, so the Trends page draws its charts.
    events = []
    for days in (1, 3, 9, 10, 16, 29, 45):  # 29, not 30: a run exactly 30 days old leaves the window as the test runs
        ts = (datetime.now(timezone.utc) - timedelta(days=days)).strftime("%Y-%m-%dT%H:%M:%SZ")
        events.append({"schema": "skill-use/0", "ts": ts, "skill": RESULT_SKILL, "invoked_by": "user" if days == 10 else "model",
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
    # Cost events (skill-hall usage collect) name the model for three of the seven runs; the rest have none.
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
        r.check(p.locator("[data-record]").count() == 1, f"{label}: the evals list shows the record")
        moment = p.locator("[data-record] time").last
        when = (moment.text_content() or "").strip()
        r.check(when == "2 days ago", f"{label}: a recent time reads relative", when)
        r.check(re.fullmatch(r"\d{4}-\d{2}-\d{2} \d{2}:\d{2} UTC", moment.get_attribute("title") or "") is not None,
                f"{label}: the exact UTC time is in the title", str(moment.get_attribute("title")))
        w.go(base + f"#/result/{RESULT_SKILL}/{record_id}")
        r.check(h1(w) == f"Does {RESULT_SKILL} help?", f"{label}: the result opens")
        r.check((p.locator('section[aria-labelledby="verdict"]').get_attribute("data-verdict") or "") == "helps",
                f"{label}: the result leads with its verdict")
        dots = p.locator('[data-strip="prompts"] > [data-result]')
        results = [dots.nth(i).get_attribute("data-result") for i in range(dots.count())]
        r.check(results == ["won"] * 12 + ["tied"] * 2 + ["lost"] * 6, f"{label}: one dot a prompt, highest score first", str(results))
        strip = p.locator('[data-strip="prompts"]')
        r.check(strip.get_attribute("role") == "img" and "12 won, 2 tied, 6 lost" in (strip.get_attribute("aria-label") or ""),
                f"{label}: the strip is said in words", str(strip.get_attribute("aria-label")))
        r.check(all((dots.nth(i).get_attribute("title") or "").startswith("P") for i in range(dots.count())),
                f"{label}: each dot names its prompt")
        numbers = p.locator("details[data-numbers]")
        r.check(numbers.count() == 1 and numbers.get_attribute("open") is None
                and (numbers.locator("summary").text_content() or "").strip() == "Show the numbers",
                f"{label}: the per-prompt table sits closed behind Show the numbers")
        r.check(not numbers.locator("table").is_visible(), f"{label}: the table is hidden until opened")
        numbers.locator("summary").click()
        r.check(numbers.locator("table tbody tr").count() == 20, f"{label}: opened, the table lists every prompt")
        marks = p.evaluate("""() => [...document.querySelectorAll('ul[aria-label="Checks behind this result"] > li')].map((li) =>
          [li.dataset.state, getComputedStyle(li.querySelector('[aria-hidden]')).backgroundColor])""")
        states = {m[0] for m in marks}
        neutral = {bg for st, bg in marks if st in ("info", "unchecked")}
        coloured = {bg for st, bg in marks if st in ("ok", "fail")}
        r.check({"info", "ok"} <= states and len(neutral) == 1 and not (neutral & coloured),
                f"{label}: only a pass or a fail is coloured; information rows are neutral", str(marks))
        text = p.locator("main").text_content() or ""
        r.check(re.search(r"\d+ (attempt|prompt)s?\b", text) is not None and "1 attempts" not in text
                and " - win" not in text, f"{label}: counts meet their nouns", text[:300])
        r.check(not stray_words(w), f"{label}: the result prints no empty part", str(stray_words(w)))
        w.go(base + "#/improve")
        names = [x.get_attribute("data-proposer") for x in p.locator("[data-proposer]").all()]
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
        measures = p.locator("[data-measures]").text_content() or ""
        r.check(f"passes skills-ref 0.1.1, for an earlier version: skill-hall lint {RESULT_SKILL} again" in measures,
                f"{label}: a lint result for an earlier version says so", measures[:400])
        r.check("2 runs listed their reads: references/api.md in 2" in measures
                and re.search(r"not recorded for Claude Code \d", measures) is not None,
                f"{label}: a skill's measures list the files its runs read, and the runs that list none", measures[:400])
        r.check("1 finding (bandit): bandit B602 in scripts/run.py:2; not run: gitleaks, semgrep" in measures,
                f"{label}: the scan measure names its finding and the scanners that did not run", measures[:400])
        trig = p.locator("[data-triggers]")
        trig_text = trig.text_content() or ""
        r.check((trig.get_attribute("data-agent"), trig.get_attribute("data-typed")) == ("5", "1")
                and "83% of the runs whose start the agent tool reports (5 of 6)" in trig_text
                and "1 time someone typed" in trig_text
                and "5% of the latest with/without test's attempts never loaded it (it loaded in 57 attempts, 95%)"
                in trig_text, f"{label}: Triggers splits agent-picked from typed runs and shows the test's misses",
                trig_text[:400])
        w.go(base + "#/trends")
        picker = p.locator('nav[aria-label="Model"] a')
        names = [(picker.nth(i).text_content() or "").strip() for i in range(picker.count())]
        r.check(names == ["All models", "agent-model (3)"], f"{label}: Trends offers each recorded model", str(names))
        note = (p.locator('[data-note="model"]').text_content() or "").strip()
        r.check(note.startswith("4 runs of 7 have no model") and "Claude Code without skill-hall usage collect 4" in note,
                f"{label}: Trends says how many runs have no model, and from where", note)
        picker.nth(1).click()
        p.wait_for_function("() => location.hash === '#/trends?model=agent-model'")
        runs = (p.locator('[data-chart="runs"] .wb-num').first.text_content() or "").strip()
        r.check(runs == "3", f"{label}: picking a model counts only its runs", runs)
        r.check("counts every model" in (p.locator('section[aria-labelledby="t-ends"]').text_content() or ""),
                f"{label}: the ends card says it is not split by model")
        r.check(w.errors == [] and w.violations() == [], f"{label}: no error or policy violation", str(w.errors + w.violations()))
    finally:
        w.close()


ROUTES = ["#/", "#/skills", "#/skill/alpha", "#/skill/alpha/copies", "#/skill/alpha/text", "#/skill/alpha/evals",
          "#/skill/alpha/files", "#/skill/gamma", "#/tools", "#/sources", "#/evals", "#/evals/new", "#/scorecard",
          "#/trends", "#/improve", "#/snags", "#/snags?agent=codex", "#/settings", "#/settings/agents",
          "#/settings/access", "#/settings/accounts", "#/settings/other"]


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


SIDE_LINKS = ["Overview", "Skills", "Evals", "Trends", "Improve", "Snags", "Agent tools", "Sources", "Settings"]
# The sidebar: its entries, the one marked current, whether the page scrolls sideways, and whether the dark class is on.
VIEW_JS = """() => ({
  links: [...document.querySelectorAll('[data-sidebar="menu-button"]')].filter((b) => b.offsetParent).map((b) => b.textContent.trim()),
  current: [...document.querySelectorAll('[data-sidebar="menu-button"][data-active]')].filter((b) => b.offsetParent).map((b) => b.textContent.trim()),
  overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  tabbar: (() => { const t = document.getElementById('tabbar'); return t && getComputedStyle(t).display !== 'none'; })(),
  dark: document.documentElement.classList.contains('dark'),
})"""


def views(r: Report, browser, base: str, label: str, routes: list[str] | None = None) -> None:
    """Every view draws with no error, dialog or policy violation and no sideways scroll, wide and at 390 px, light and
    dark. On a desktop the sidebar lists every view and marks the current one; on a phone the tab bar shows and the
    sidebar is a sheet. Choosing a view in the sidebar puts focus on its heading."""
    full = routes is None  # the main fixture: also the sidebar's focus and the phone's sheet
    routes = routes or ROUTES
    for scheme in ("light", "dark"):
        for viewport, size in ((DESKTOP, "desktop"), (PHONE, "390 px")):
            w = Watched(browser, viewport, scheme=scheme)
            p = w.page
            try:
                bad = []
                for route in routes:
                    w.go(base + route)
                    p.wait_for_timeout(150)
                    seen = p.evaluate(VIEW_JS)
                    if seen["overflow"] > 0:
                        bad.append(f"{route} scrolls sideways by {seen['overflow']} px")
                    if seen["dark"] != (scheme == "dark"):
                        bad.append(f"{route} dark class is {seen['dark']}")
                    if viewport is PHONE and not seen["tabbar"]:
                        bad.append(f"{route} has no tab bar")
                    if viewport is DESKTOP and (seen["links"] != SIDE_LINKS or len(seen["current"]) != 1):
                        bad.append(f"{route} sidebar {seen['links']} current {seen['current']}")
                r.check(bad == [], f"{label}: every view draws, {scheme}, {size}", "; ".join(bad[:6]))
                if full and viewport is DESKTOP and scheme == "light":
                    w.go(base + "#/evals")
                    p.locator('[data-sidebar="menu-button"]', has_text="Skills").first.click()
                    p.wait_for_function("() => (document.querySelector('main h1') || {}).textContent === 'Skills'")
                    r.check(p.evaluate("() => document.activeElement && document.activeElement.id") == "view-head"
                            and p.evaluate("() => location.hash") == "#/skills",
                            f"{label}: the sidebar opens a view and its heading takes focus")
                if full and viewport is PHONE and scheme == "light":
                    w.go(base + "#/skills")
                    p.locator("#tabbar").get_by_role("button", name="More").click()
                    p.wait_for_timeout(400)
                    sheet = p.locator('[data-mobile="true"]')
                    r.check(sheet.count() == 1 and sheet.is_visible(), f"{label}: on a phone More opens the sidebar as a sheet")
                    sheet.locator('[data-sidebar="menu-button"]', has_text="Sources").click()
                    p.wait_for_function("() => (document.querySelector('main h1') || {}).textContent === 'Sources'")
                    p.wait_for_timeout(400)
                    r.check(p.locator('[data-mobile="true"]').count() == 0, f"{label}: on a phone the sheet closes on a new view")
                r.check(w.errors == [] and w.dialogs == [] and w.violations() == [],
                        f"{label}: every view draws with no error or violation, {scheme}, {size}",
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


# Every open popover: where it sits, the tab bar's top edge (the bottom of the screen where there is no tab bar) and
# the screen's size.
OPEN_POPS_JS = """() => {
  const bar = document.getElementById('tabbar');
  const shown = bar && getComputedStyle(bar).display !== 'none';
  return {
    open: [...document.querySelectorAll('[data-slot="popover-content"]')].filter((p) => p.offsetParent || p.getClientRects().length).map((p) => {
      const r = p.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
    }),
    // An open sheet covers the tab bar, so a popover inside it may reach the bottom of the screen.
    floor: shown && !document.querySelector('[data-mobile="true"]') ? bar.getBoundingClientRect().top : window.innerHeight,
    width: window.innerWidth,
  };
}"""

LAYER_ROUTES = ROUTES + [NO_MATCH_ROUTE]
LAYER_SIZES = {"390": PHONE, "1280": DESKTOP}
LAYER_SCHEMES = ("light", "dark")


def shot_name(route: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", route.lower()).strip("-") or "overview"


def layers(r: Report, browser, base: str, label: str, shots: Path, size: str, scheme: str) -> None:
    """At one width and colour scheme, a screenshot of every page and of every popover open, saved under
    shots/<size>-<scheme>/ for make shots-diff: no box cuts its content off at the side, and each popover opens alone,
    inside the screen and above the phone's tab bar."""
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
        w.go(base + "#/skills")

        def more() -> None:
            p.locator("#tabbar").get_by_role("button", name="More").click()
            p.wait_for_timeout(400)

        if size == "390":
            opens = [("trust", lambda: (more(), p.locator('[data-mobile="true"] #trust').click())),
                     ("tool", lambda: picker(p, "Agent tool").click())]
        else:
            opens = [("trust", lambda: p.click("#trust")),
                     ("tool", lambda: picker(p, "Agent tool").click())]
        for key, open_it in opens:
            w.go(base + "#/skills")
            open_it()
            p.wait_for_timeout(300)
            seen = p.evaluate(OPEN_POPS_JS)
            r.check(len(seen["open"]) == 1, f"{label}: at {where}, {key} opens alone", str(seen["open"]))
            inside = all(o["left"] >= 0 and o["right"] <= seen["width"] and o["top"] >= 0 and o["bottom"] <= seen["floor"] + 1
                         for o in seen["open"])
            r.check(inside, f"{label}: at {where}, {key} sits inside the screen, above any tab bar", str(seen))
            p.evaluate(STEADY_JS)
            p.screenshot(path=str(out / f"{label}-open-{key}.png"), animations="disabled", caret="hide")
            p.keyboard.press("Escape")
        r.check(w.errors == [] and w.violations() == [], f"{label}: no error in the layers at {where}", str(w.errors[:3]))
    finally:
        w.close()


# The element with focus, unless it sits in the tab bar or the sidebar: whether the phone's tab bar covers it.
FOCUS_COVERED_JS = """() => {
  const a = document.activeElement, bar = document.getElementById('tabbar');
  if (!a || a === document.body || !bar || bar.contains(a) || a.closest('[data-sidebar]')) return null;
  const r = a.getBoundingClientRect(), b = bar.getBoundingClientRect();
  return { top: Math.round(r.top), bar: Math.round(b.top), text: (a.textContent || '').trim().slice(0, 30) };
}"""


def focus_and_tabbar(r: Report, browser, base: str, label: str) -> None:
    """On a phone the tab bar never hides what has focus: moving focus down a long page never lands on an element
    wholly under the bar (WCAG 2.2, 2.4.11)."""
    w = Watched(browser, PHONE)
    p = w.page
    try:
        for route in ("#/skills", "#/skill/alpha"):
            w.go(base + route)
            p.evaluate("() => document.getElementById('view-head').focus()")
            hidden = []
            for _ in range(40):
                p.keyboard.press("Tab")
                seen = p.evaluate(FOCUS_COVERED_JS)
                if seen and seen["top"] >= seen["bar"]:
                    hidden.append(seen)
            r.check(hidden == [], f"{label}: at 390 px focus moving down {route} is never hidden under the tab bar", str(hidden[:3]))
        r.check(w.errors == [] and w.violations() == [], f"{label}: no error in the focus checks", str(w.errors[:3]))
    finally:
        w.close()


def phone_bars(r: Report, browser, base: str, label: str) -> None:
    """At 390 px: a tab bar at the bottom with 48 px targets that marks the page, More holding the other views and
    marked while one of them shows, and a page whose end clears the tab bar."""
    w = Watched(browser, PHONE)
    p = w.page
    try:
        w.go(base + "#/")
        r.check(not p.locator('[data-sidebar="menu-button"]').first.is_visible(), f"{label}: on a phone the sidebar is put away")
        tabs = p.locator("#tabbar > *")
        heights = [tabs.nth(i).bounding_box()["height"] for i in range(tabs.count())]
        r.check(tabs.count() == 5 and min(heights) >= 48, f"{label}: five tabs of at least 48 px", str(heights))
        r.check(p.locator('#tabbar a[aria-current="page"]').text_content() == "Overview", f"{label}: the tab bar marks the page")
        p.locator("#tabbar").get_by_role("button", name="More").click()
        sheet = p.locator('[data-mobile="true"]')
        sheet.wait_for(state="visible")
        sheet.locator('[data-sidebar="menu-button"]', has_text="Sources").click()
        p.wait_for_function("() => (document.querySelector('main h1') || {}).textContent === 'Sources'")
        p.wait_for_timeout(400)
        r.check(h1(w) == "Sources" and p.locator('[data-mobile="true"]').count() == 0, f"{label}: More opens the other views and closes")
        r.check(p.locator("#tabbar button").get_attribute("data-current") == "true", f"{label}: More is marked while one of its views shows")
        tab_top = p.locator("#tabbar").bounding_box()["y"]
        p.evaluate("() => window.scrollTo(0, document.body.scrollHeight)")
        p.wait_for_timeout(200)
        end = p.evaluate("() => Math.max(...[...document.querySelector('[data-view]').children]"
                         ".filter((e) => e.id !== 'tabbar').map((e) => e.getBoundingClientRect().bottom))")
        r.check(end <= tab_top + 1, f"{label}: the end of the page clears the tab bar", f"{end} {tab_top}")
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
    """In an export, or in the folder of each `skill-hall ui` run under a cache folder: the page's script sets a
    string as markup before anything else, which the policy's Trusted Types rule must refuse."""
    if not (folder / "app.js").is_file():
        runs = sorted(folder.glob("run-*/export/"))
        if not runs:
            raise SystemExit(f"no page files to plant in {folder}")
        for run in runs:
            plant_innerhtml(run)
        return
    page = folder / "app.js"
    page.write_text('document.createElement("p").innerHTML = "<b>planted</b>";\n' + page.read_text(encoding="utf-8"),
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
            print("PLANT  the page sets a string as markup, in the export and in the served folder", flush=True)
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
                    stage(r, label, "snags", snags_page, r, browser, base, label, label == "ui")
                    stage(r, label, "390 px", phone_width, r, browser, base, label,
                          ROUTES + ["#/skill/" + _enc(names["hostile"]), NO_MATCH_ROUTE])
                    stage(r, label, "views", views, r, browser, base, label)
                    stage(r, label, "focus and tab bar", focus_and_tabbar, r, browser, base, label)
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
                    result_routes = ["#/", "#/evals", f"#/result/{RESULT_SKILL}/{record_id}", "#/scorecard", "#/trends",
                                     "#/improve", f"#/skill/{RESULT_SKILL}", f"#/skill/{RESULT_SKILL}/evals"]
                    stage(r, "result", "result page", result_page, r, browser, results_ui.url, "result", record_id)
                    stage(r, "result", "390 px", phone_width, r, browser, results_ui.url, "result", result_routes)
                    stage(r, "result", "views", views, r, browser, results_ui.url, "result", result_routes)
                    stage(r, "result", "accessibility", accessibility, r, browser, results_ui.url, "result", axe, result_routes)
                finally:
                    results_ui.stop()
                rated = Home(cleanups)
                ui_fixtures.build(rated)
                eval_records(rated.home)
                tight_listing(rated.home)
                rated_ui = UiProcess(args.skill_hall, rated.home, rated.root / "cache")
                try:
                    with urllib.request.urlopen(rated_ui.url + "catalog.json", timeout=30) as resp:
                        rated_names = [x["name"] for x in json.loads(resp.read().decode("utf-8"))["skills"]]
                    print("----  ui with eval records: the Evals list and the setup form", flush=True)
                    stage(r, "evals", "evals and setup", evals_and_setup, r, browser, rated_ui.url, "evals", rated_names)
                    stage(r, "evals", "listing and triggers", listing_and_triggers, r, browser, rated_ui.url, "evals")
                    stage(r, "evals", "390 px", phone_width, r, browser, rated_ui.url, "evals",
                          ["#/", "#/evals", "#/evals?show=hurts", "#/evals/new", "#/tools?at=listing", "#/skill/alpha"])
                    stage(r, "evals", "accessibility", accessibility, r, browser, rated_ui.url, "evals", axe,
                          ["#/", "#/evals", "#/evals/new", "#/tools?at=listing", "#/skill/alpha"])
                finally:
                    rated_ui.stop()
                if args.plant is None:
                    print("----  ui --host 127.0.0.2: the sign-in page", flush=True)
                    stage(r, "sign-in", "sign in", sign_in, r, browser, args.skill_hall, h.home, h.root / "cache-signin")
                    print("----  ui on localhost behind a proxy: passkeys", flush=True)
                    stage(r, "passkeys", "passkeys", passkeys, r, browser, args.skill_hall, h.home, h.root / "cache-passkeys")
                    print("----  ui --host 127.0.0.2 as a hub: join, push, Revoke and Apply", flush=True)
                    stage(r, "hub", "hub and apply", hub_and_apply, r, browser, args.skill_hall, cleanups)
                    print("----  a hub that already has skills: the first visit", flush=True)
                    stage(r, "populated", "first visit", populated_hub, r, browser, args.skill_hall, cleanups)
                    print("----  a hub with no skills of its own: a machine's skills", flush=True)
                    stage(r, "machines-only", "machine skills", machines_only_hub, r, browser, args.skill_hall, cleanups)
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
                    card = w.page.locator(f'[data-tool="{t["id"]}"]')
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

