// The page: loads catalog.json and bundle.json from its own folder, builds the top bar (brand, navigation, the agent-tool
// picker, the scan and check chips, the "Local, read-only" shield and the theme control, each detail in a popover) and,
// on a phone, the bottom tab bar, then draws the view the hash names. Remembered choices (theme, agent tool) live in
// localStorage, read and written inside try/catch so a page without storage works.

import { el, fill, hashLink, setAttr } from "./dom.js";
import { copyButton } from "./evals.js";
import {
  bundlePath, checkWord, exposedOverHttp, formatRoute, formatTime, indexCatalog, parseRoute, relativeTime, toolSubline,
} from "./model.js";
import { render as renderView } from "./views.js";

const TRUST = "Runs on this machine; nothing is uploaded.";
const READ_ONLY = "Read-only: the page never runs a command or changes a file.";
const BUNDLE_SCHEMA = "skill-hall/ui-bundle@0";
const CATALOG_SCHEMA = "skill-hall/catalog@0";
const THEMES = [["", "System"], ["light", "Light"], ["dark", "Dark"]];
const KEYS = { theme: "skill-hall.theme", tool: "skill-hall.agent-tool" };
const NAV = [["overview", "Cockpit"], ["skills", "Skills"], ["evals", "Evals"], ["scorecard", "Scorecard"],
  ["tools", "Agent tools"], ["sources", "Sources"]];
const TABS = ["overview", "skills", "evals", "scorecard"]; // the phone's tab bar; the rest sit under More
const NAV_OF = { overview: "overview", skills: "skills", skill: "skills", diff: "skills", scorecard: "scorecard", trends: "scorecard", tools: "tools",
  sources: "sources", evals: "evals", result: "evals", setup: "evals", settings: "settings", improve: "evals" };

const state = { route: null, idx: null, bundle: null, tool: "", theme: "", renderId: 0, cache: new Map(), navLinks: [], focusSearch: false };
const main = document.getElementById("main");
const top = document.getElementById("top");

function remembered(key) {
  try {
    return window.localStorage.getItem(key) || "";
  } catch {
    return "";
  }
}

function remember(key, value) {
  try {
    if (value) window.localStorage.setItem(key, value);
    else window.localStorage.removeItem(key);
  } catch {
    // Storage is refused (a private window, blocked site data): the choice lasts for this page only.
  }
}

async function fetchFile(path, read) {
  const response = await fetch(path, { cache: "no-store", credentials: "same-origin", redirect: "error" });
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  return read(response);
}

function cached(path, read) {
  const safe = bundlePath(path);
  if (!safe) return Promise.reject(new Error("not a file of this bundle"));
  if (!state.cache.has(safe)) state.cache.set(safe, fetchFile(safe, read));
  return state.cache.get(safe);
}

const getText = (path) => cached(path, (r) => r.text());
const getJSON = (path) => cached(path, (r) => r.json());

// A button in the More menu opens its own popover in place of the menu, so two layers never stack on a phone.
function swapPop(id) {
  const more = document.getElementById("more-pop");
  const target = document.getElementById(id);
  if (more && more.matches(":popover-open")) more.hidePopover();
  if (target && !target.matches(":popover-open")) target.showPopover();
}

// ---------- Theme: System / Light / Dark, in a popover behind the theme icon ----------

const themeChoices = THEMES.map(([value, label]) => el("button", { type: "button", "aria-pressed": "false",
  data: { themeChoice: value || "system" }, on: { click: () => setTheme(value) } }, label));
const themeButton = el("button", { type: "button", id: "theme", class: "icon-button i-theme", popovertarget: "theme-pop",
  "aria-haspopup": "dialog", "aria-label": "Theme", title: "Theme" });
const themePop = el("div", { id: "theme-pop", class: "pop", popover: "auto", role: "dialog", "aria-label": "Theme" },
  el("p", { class: "pop-title" }, "Theme"),
  el("div", { class: "seg", role: "group", "aria-label": "Theme" }, themeChoices),
  el("p", { class: "note" }, "System follows this device's setting. The choice is kept in this browser."));

function setTheme(theme) {
  state.theme = THEMES.some(([value]) => value === theme) ? theme : "";
  if (state.theme) document.documentElement.dataset.theme = state.theme;
  else delete document.documentElement.dataset.theme;
  for (const b of themeChoices) {
    const on = b.dataset.themeChoice === (state.theme || "system");
    setAttr(b, "aria-pressed", on ? "true" : "false");
    b.classList.toggle("on", on);
  }
  setAttr(themeButton, "title", `Theme: ${state.theme || "system"}`);
  remember(KEYS.theme, state.theme);
}

// ---------- The shield: where the page runs, whether it asks for a password, how to rescan ----------

function exactTime(iso) {
  const t = Date.parse(String(iso || ""));
  if (!Number.isFinite(t)) return String(iso || "");
  return `${new Date(t).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })} (${formatTime(iso)})`;
}

function trustPop(catalog, passwordLine) {
  const exposed = exposedOverHttp(window.location);
  const command = el("pre", { class: "command", "aria-label": "The command that rescans" }, "skill-hall ui");
  return el("div", { id: "trust-pop", class: "pop", popover: "auto", role: "dialog", "aria-label": "Local, read-only" },
    el("p", { class: "pop-title" }, "Local, read-only"),
    el("p", {}, TRUST, " ", READ_ONLY),
    exposed ? el("p", { class: "callout warn", data: { exposed: "http" } }, "This page is served over plain HTTP on a "
      + "network address: the page and its password cross the network unencrypted. Put HTTPS in front of it, or serve it "
      + "on 127.0.0.1 only.") : null,
    el("dl", { class: "facts" },
      el("dt", {}, "Scanned"), el("dd", {}, `${relativeTime(catalog.generated_at) || "-"}, ${exactTime(catalog.generated_at)}`),
      el("dt", {}, "Address"), el("dd", {}, el("code", {}, window.location.host || "a file on this machine")),
      el("dt", {}, "Page password"), el("dd", { data: { password: "line" } }, passwordLine)),
    el("p", { class: "note" }, "Rescan: restart skill-hall ui."),
    command,
    copyButton(command, "Copy"));
}

// What the page knows about its password: a published copy has none; `skill-hall ui` answers GET api/signin with
// whether one is set and whether this browser signed in (never the password or its hash).
async function passwordState() {
  if (!state.bundle || state.bundle.signin !== true) return { line: "none: a static copy of the page", signedIn: false };
  try {
    const answer = await fetch("api/signin", { cache: "no-store", credentials: "same-origin", redirect: "error" });
    const said = answer.ok ? await answer.json() : null;
    if (!said) return { line: "unknown", signedIn: false };
    const line = said.password_set
      ? (said.signed_in ? "on; this browser is signed in" : "on; not needed from this machine's own browser")
      : "off: only this machine's own browser can open the page";
    return { line, signedIn: said.signed_in === true };
  } catch {
    return { line: "unknown", signedIn: false };
  }
}

// ---------- Sign-out (only behind the page password of `skill-hall ui --host`) ----------

function signOutButton() {
  const button = el("button", { type: "button", class: "sign-out", on: { click: async () => {
    button.disabled = true;
    try {
      await fetch("api/signout", { method: "POST", headers: { "content-type": "application/json" }, body: "{}",
        cache: "no-store", credentials: "same-origin", redirect: "error" });
    } finally {
      window.location.reload();
    }
  } } }, "Sign out");
  return button;
}

// ---------- Top bar, and the phone's tab bar ----------

const pageTitle = el("span", { class: "page-title", "aria-hidden": "true" });

function toolPicker(catalog) {
  const option = (value, name, sub) => el("option", { value, selected: value === state.tool },
    el("span", { class: "opt-name" }, name), el("span", { class: "opt-paren" }, " ("),
    el("span", { class: "opt-sub" }, sub), el("span", { class: "opt-paren" }, ")"));
  const m = state.bundle.measures || null;
  return el("select", { id: "agent-tool", "aria-label": "Agent tool", on: { change: (e) => {
    state.tool = e.target.value;
    remember(KEYS.tool, state.tool);
    draw(false);
  } } },
  // Read only where the select is styled (appearance: base-select): the button shows the chosen tool's name alone.
  el("button", { type: "button", class: "picked" }, el("selectedcontent", {})),
  option("", "All agent tools", `${catalog.summary.skills} ${catalog.summary.skills === 1 ? "skill" : "skills"}`),
  catalog.agent_tools.map((t) => option(t.id, t.name, toolSubline(state.idx, t.id, m))));
}

function checkChip(s, marked = true) {
  const kind = s.skills === 0 ? "none" : s.check === "pass" ? "pass" : "fail";
  const badge = el("span", { class: ["badge", `check-${kind}`], data: marked ? { check: s.skills === 0 ? "none" : s.check } : null },
    checkWord(s));
  if (kind !== "fail") return el("span", { class: "check" }, badge);
  const link = hashLink({ view: "overview", at: "attention" }, badge);
  setAttr(link, "title", "Open Needs attention");
  link.classList.add("check");
  return link;
}

function navLink(view, label, cls) {
  const link = hashLink({ view }, label);
  link.dataset.view = view;
  if (cls) link.classList.add(cls);
  state.navLinks.push(link);
  return link;
}

// Settings sits beside the theme as an icon, as agent-workroom keeps it apart from the views, so the bar stays one row.
function settingsLink() {
  const link = navLink("settings", el("span", { class: "visually-hidden" }, "Settings"), "icon-button");
  link.classList.add("i-settings", "settings-link");
  setAttr(link, "title", "Settings");
  return link;
}

async function buildTop(catalog) {
  state.navLinks = [];
  const s = catalog.summary;
  const scanned = el("span", { class: "scanned", title: exactTime(catalog.generated_at) },
    `Scanned ${relativeTime(catalog.generated_at) || formatTime(catalog.generated_at)}`);
  const exposed = exposedOverHttp(window.location);
  const shield = el("button", { type: "button", id: "trust", class: ["chip", "shield", exposed ? "warn" : null],
    popovertarget: "trust-pop", "aria-haspopup": "dialog", data: { trust: "line" } }, "Local, read-only");
  const search = hashLink({ view: "skills" });
  search.classList.add("icon-button", "i-search", "phone-only");
  setAttr(search, "aria-label", "Search the skills");
  search.addEventListener("click", () => {
    state.focusSearch = true;
    const input = document.getElementById("f-q");
    if (input && parseRoute(window.location.hash).view === "skills") {
      state.focusSearch = false;
      input.focus();
    }
  });
  const controls = el("div", { class: "controls" }, el("span", { class: "status" }, scanned, checkChip(s)),
    toolPicker(catalog), search, shield, settingsLink(), themeButton);
  const morePop = el("div", { id: "more-pop", class: ["pop", "more-pop"], popover: "auto", role: "dialog", "aria-label": "More" },
    el("p", { class: "pop-title" }, "More"),
    el("ul", { class: "more-list" },
      el("li", {}, navLink("tools", "Agent tools")),
      el("li", {}, navLink("sources", "Sources")),
      el("li", {}, navLink("settings", "Settings")),
      el("li", {}, el("button", { type: "button", class: ["shield", exposed ? "warn" : null], "aria-haspopup": "dialog",
        on: { click: () => swapPop("trust-pop") } }, "Local, read-only")),
      el("li", {}, el("button", { type: "button", "aria-haspopup": "dialog", on: { click: () => swapPop("theme-pop") } }, "Theme"))),
    el("p", { class: "note" }, scanned.cloneNode(true), " · ", checkChip(s, false)));
  const topNav = el("nav", { "aria-label": "Views", class: "top-nav" },
    el("ul", { class: "nav" }, NAV.map(([view, label]) => el("li", {}, navLink(view, label)))));
  const tabbar = el("nav", { id: "tabbar", "aria-label": "Sections" },
    TABS.map((view) => navLink(view, NAV.find(([v]) => v === view)[1], "tab")),
    el("button", { type: "button", class: "tab", id: "more", popovertarget: "more-pop", "aria-haspopup": "dialog" }, "More"));
  const pass = { line: "checking...", signedIn: false };
  const passBox = trustPop(catalog, pass.line);
  fill(top,
    el("div", { class: "bar" },
      el("span", { class: "brand" }, "skill-hall"),
      pageTitle,
      topNav,
      controls),
    passBox, themePop, morePop, tabbar);
  setTheme(state.theme);
  const said = await passwordState();
  const line = passBox.querySelector('[data-password="line"]');
  if (line) fill(line, said.line);
  if (said.signedIn) {
    // In the shield's popover, so the top bar stays one row.
    passBox.append(el("p", { class: "sign-out-row" }, signOutButton()));
    morePop.querySelector(".more-list").append(el("li", {}, signOutButton()));
  }
}

// ---------- Drawing a view ----------

function draw(focus) {
  const id = ++state.renderId;
  const route = parseRoute(window.location.hash);
  const previous = state.route;
  const ctx = {
    idx: state.idx,
    bundle: state.bundle,
    tool: state.tool,
    route,
    previous,
    getText,
    getJSON,
    current: () => id === state.renderId,
    replaceRoute: (next) => window.history.replaceState(null, "", formatRoute(next)),
  };
  let view;
  try {
    view = renderView(ctx);
  } catch (err) {
    view = { title: "Error", node: el("div", {}, el("h1", { tabindex: "-1" }, "This view could not be drawn"),
      el("p", {}, String((err && err.message) || err))) };
  }
  fill(main, view.node);
  document.title = `${view.title} - skill-hall`;
  fill(pageTitle, view.title);
  const section = NAV_OF[route.view] || "";
  for (const link of state.navLinks) setAttr(link, "aria-current", link.dataset.view === section ? "page" : null);
  state.route = route;
  const more = document.getElementById("more");
  if (more) more.classList.toggle("current", section === "tools" || section === "sources" || section === "settings");
  for (const pop of top.querySelectorAll(".pop")) if (pop.matches(":popover-open")) pop.hidePopover();
  const search = state.focusSearch && route.view === "skills" ? document.getElementById("f-q") : null;
  state.focusSearch = false;
  const at = route.at === "attention" ? document.getElementById("attention") : null;
  // A view may ask to keep the place (a skill page moving between its tabs): focus goes to the element it names and
  // the page does not scroll. Otherwise a new view starts at the top with focus on its heading.
  const kept = focus && view.keep ? main.querySelector(view.keep) : null;
  if (search) {
    window.scrollTo(0, 0);
    search.focus();
  } else if (at) {
    at.scrollIntoView({ block: "start" });
    at.focus({ preventScroll: true });
  } else if (kept) {
    kept.focus({ preventScroll: true });
  } else if (focus) {
    window.scrollTo(0, 0);
    const h1 = main.querySelector("h1");
    if (h1) h1.focus({ preventScroll: true });
  }
}

async function start() {
  setTheme(remembered(KEYS.theme));
  fill(top, el("div", { class: "bar" }, el("span", { class: "brand" }, "skill-hall"),
    el("div", { class: "controls" }, themeButton)), themePop);
  try {
    const [catalog, bundle] = await Promise.all([
      fetchFile("catalog.json", (r) => r.json()),
      fetchFile("bundle.json", (r) => r.json()),
    ]);
    if (!bundle || bundle.schema !== BUNDLE_SCHEMA) throw new Error(`bundle.json is not ${BUNDLE_SCHEMA}`);
    if (!catalog || catalog.schema !== CATALOG_SCHEMA) throw new Error(`catalog.json is not ${CATALOG_SCHEMA}`);
    state.idx = indexCatalog(catalog);
    state.bundle = bundle;
    const tool = remembered(KEYS.tool);
    state.tool = state.idx.tools.has(tool) ? tool : "";
    buildTop(catalog);
    draw(Boolean(parseRoute(window.location.hash).at));
    window.addEventListener("hashchange", () => draw(true));
  } catch (err) {
    fill(main, 
      el("h1", { tabindex: "-1" }, "The catalog could not be loaded"),
      el("p", {}, String((err && err.message) || err)),
      el("p", { class: "note" }, "Open this page through skill-hall ui or a web server: a browser does not let a page opened "
        + "from a file read the files beside it."));
  }
}

start();
