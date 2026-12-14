#!/usr/bin/env python3
"""make e2e: the web view in Chromium, against `skill-hall ui` and against the `site` export served with no headers.

The fixture home (tests/ui_fixtures.py) holds every finding kind, a folder five agent tools share, a hostile skill
and a skill named __proto__. Each run fails on a dialog, a console error, an uncaught page error, a
securitypolicyviolation event, horizontal scroll at 390 px, a serious or critical axe-core finding in light or dark,
or a view or control the card names that is missing. On the export, a page-side eval('1') and a string assigned to
innerHTML must both throw: only the page's meta policy protects it there.

  e2e_ui.py --skill-hall PATH --axe PATH                    the run make e2e makes
  ... --plant no-meta                                      delete the meta policy from the export: must fail
  ... --plant innerhtml                                    one renderer uses innerHTML: must fail
  ... --real [--config PATH] --shots DIR                   the operator's own catalog: counts and screenshots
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
        r.check("Next step" in step and "Claude Code lists beta twice" in step, f"{label}: the next-step card names the top item", step[:200])
        r.check(not stray_words(w), f"{label}: the cockpit prints no empty part", str(stray_words(w)))
        r.check(p.locator("ol.attention > li").count() == len(catalog["findings"]), f"{label}: every finding is listed")
        r.check("Runs on this machine; nothing is uploaded." in (p.locator('[data-trust="line"]').text_content() or ""),
                f"{label}: the trust line shows")

        p.get_by_role("link", name="Open alpha").first.click()
        p.wait_for_selector("pre.lines > span", timeout=10000)
        r.check(h1(w) == "alpha", f"{label}: a skill page opens from the list")
        r.check(not stray_words(w), f"{label}: the skill page prints no empty part", str(stray_words(w)))
        headings = [t.strip() for t in p.locator("main h2, main h3").all_text_contents()]
        for needed in ("Size", "Measures", "One copy in full", "Front matter", "SKILL.md"):
            r.check(needed in headings, f"{label}: the skill page has {needed}", str(headings))
        r.check(any(h.startswith("Copies (") for h in headings) and any(h.startswith("Files (") for h in headings),
                f"{label}: the skill page has copies and files")
        measures = p.locator(".measures tbody tr")
        cells = [measures.nth(i).locator("td").all_text_contents() for i in range(measures.count())]
        r.check([c[0] for c in cells] == ["Usage", "Cost", "Does it help", "Latest new version", "Lint", "Scan"]
                and (label != "export" or all(c[1] == "not measured yet" for c in cells)), f"{label}: the measures panel", str(cells))
        r.check(p.locator("span.badge.reference").count() == 1, f"{label}: the reference variant is marked")
        r.check(p.locator("pre.lines > span.fm").count() >= 3, f"{label}: front-matter lines are marked")

        p.get_by_role("link", name="Compare with the reference").first.click()
        p.wait_for_selector("pre.diff > span", timeout=10000)
        r.check(h1(w) == "Differences in alpha" and "#/skill/alpha/diff/" in p.url, f"{label}: the diff opens by its hash route")
        r.check(p.locator("pre.diff span.add").count() > 0 and p.locator("pre.diff span.del").count() > 0,
                f"{label}: the diff shows added and removed lines")
        p.go_back()
        p.wait_for_selector("pre.lines > span", timeout=10000)
        r.check(h1(w) == "alpha", f"{label}: back returns to the skill page")

        w.go(base + "#/skills")
        total = s["skills"]
        r.check(count(w, "skills-list") == f"{total} of {total} skills shown", f"{label}: the skills list counts every skill")
        r.check(p.locator(".pager").count() == 1 and "Page 1 of 2" in p.locator(".pager").text_content(),
                f"{label}: the list comes in pages of 200")
        p.get_by_role("link", name="Next page").click()
        p.wait_for_selector('[data-page="2"]', timeout=5000)
        r.check("Page 2 of 2" in p.locator(".pager").text_content(), f"{label}: the second page opens")
        r.check(p.locator("table tbody tr").count() == total - 200, f"{label}: the second page holds the rest")
        w.go(base + "#/skills")
        p.fill("#f-q", "gamma")
        r.check(count(w, "skills-list") == f"1 of {total} skills shown", f"{label}: search narrows the list")
        gamma = next(i for i in catalog["instances"] if i["name"] == "gamma")
        n_tools = len({x["agent_tool"] for x in gamma["reached_by"]})
        r.check(p.get_by_text(f"shared by {n_tools} agent tools").count() == 1 and n_tools >= 2,
                f"{label}: the shared tag counts the agent tools one folder reaches", str(n_tools))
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
        first = p.locator("table tbody tr").first.locator("td").first.locator("a").first.text_content()
        r.check(first == "alpha", f"{label}: sorting by copies", str(first))
        r.check("sort=copies" in p.url, f"{label}: the filters are kept in the address")

        w.go(base + "#/skills")
        p.fill("#f-q", "script")
        p.get_by_role("link", name=names["hostile"], exact=True).click()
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
        p.get_by_role("link", name="Compare with the reference").first.click()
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

        # The theme button: system, light, dark, remembered.
        themes = []
        for _ in range(3):
            p.click("#theme")
            themes.append(p.evaluate("() => document.documentElement.dataset.theme || ''"))
        r.check(themes == ["light", "dark", ""], f"{label}: the theme button cycles", str(themes))
        p.click("#theme")
        p.reload()
        p.wait_for_selector("main h1")
        r.check(p.evaluate("() => document.documentElement.dataset.theme") == "light", f"{label}: the theme is remembered")
        p.click("#theme")
        p.click("#theme")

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
        button = p.locator('[data-copy="button"]').first
        button.click()
        p.wait_for_function("() => window.__copies.length === 1")
        copies = p.evaluate("() => window.__copies")
        r.check(copies == [["copy", snippet]], f"{label}: Copy selects the text and copies it the legacy way", str(copies))
        r.check(button.text_content() == "Copied", f"{label}: a copy shows Copied on the button", str(button.text_content()))
        p.wait_for_function("() => document.querySelector('[data-copy=\"button\"]').textContent === 'Copy'", timeout=5000)
        r.check(True, f"{label}: the button reads Copy again after 2 s")
        p.evaluate("() => { window.__refuseCopy = true; window.getSelection().removeAllRanges(); }")
        button.click()
        p.wait_for_function("() => window.__copies.length === 2")
        hint = (p.locator('[data-copy="hint"]').first.text_content() or "").strip()
        r.check(hint == "Selected. Press Ctrl+C (Cmd+C on a Mac).", f"{label}: a refused copy says what to press", hint)
        r.check(p.evaluate("() => String(window.getSelection())") == snippet, f"{label}: a refused copy leaves the text selected")
        r.check(w.errors == [] and w.violations() == [], f"{label}: no error or policy violation", str(w.errors + w.violations()))
    finally:
        w.close()


ROUTES = ["#/", "#/skills", "#/skill/alpha", "#/skill/gamma", "#/tools", "#/sources", "#/evals", "#/evals/new",
          "#/settings", "#/settings/agents", "#/settings/access"]


def settings(r: Report, browser, base: str, catalog: dict, label: str, local: bool) -> None:
    """The Settings view: what the configuration file says, section by section, with no control that writes. The local
    view carries the file; an export says it was made without it."""
    w = Watched(browser, DESKTOP)
    p = w.page
    try:
        w.go(base + "#/settings")
        r.check(h1(w) == "Settings", f"{label}: the settings view opens")
        r.check(p.locator('.nav a[aria-current="page"]').first.text_content() == "Settings",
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
        p.wait_for_selector('[data-password]', timeout=20000)
        r.check(p.locator('[data-password="on"]').count() == 1, "sign-in: settings say the page password is on")
        r.check(w.violations() == [], "sign-in: no policy violation", str(w.violations()))
    finally:
        if w is not None:
            w.close()
        proc.terminate()
        proc.wait(timeout=20)
        if proc.stdout:
            proc.stdout.close()


SIGN_IN_WORD = "e2e only " + "x" * 12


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
    axe = Path(args.axe).read_text(encoding="utf-8")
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
                for label, base in targets:
                    print(f"----  {label}: {base.rstrip('/')}", flush=True)
                    stage(r, label, "walkthrough", walkthrough, r, browser, base, catalog, label, names)
                    stage(r, label, "settings", settings, r, browser, base, catalog, label, label == "ui")
                    stage(r, label, "390 px", phone_width, r, browser, base, label,
                          ROUTES + ["#/skill/" + _enc(names["hostile"])])
                    stage(r, label, "top bar", header_and_focus, r, browser, base, label)
                    stage(r, label, "accessibility", accessibility, r, browser, base, label, axe,
                          ROUTES + ["#/skill/alpha/diff/" + _diff_hex(catalog, "alpha")])
                empty = Home(cleanups)
                (empty.home / ".claude" / "skills").mkdir(parents=True)
                empty_ui = UiProcess(args.skill_hall, empty.home, empty.root / "cache")
                try:
                    print("----  ui on an empty home: the first-run state", flush=True)
                    stage(r, "empty", "first run", first_run, r, browser, empty_ui.url, "empty")
                    stage(r, "empty", "copy", copy_without_clipboard, r, browser, empty_ui.url, "empty")
                    stage(r, "empty", "accessibility", accessibility, r, browser, empty_ui.url, "empty", axe, ["#/"])
                finally:
                    empty_ui.stop()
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
    args = parser.parse_args()
    args.skill_hall = os.path.abspath(args.skill_hall)
    r = Report()
    try:
        if args.real:
            if not args.shots:
                parser.error("--real needs --shots")
            real_run(args, r)
        else:
            if not args.axe:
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
