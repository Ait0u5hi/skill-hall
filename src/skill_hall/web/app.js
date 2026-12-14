// The page: loads catalog.json and bundle.json from its own folder, builds the top bar (navigation, the agent-tool
// switch, the theme button, the status and trust lines) and draws the view the hash names. Remembered choices
// (theme, agent tool) live in localStorage, read and written inside try/catch so a page without storage works.

import { el, fill, hashLink, setAttr } from "./dom.js";
import { bundlePath, checkWord, countOf, formatRoute, formatTime, indexCatalog, parseRoute } from "./model.js";
import { render as renderView } from "./views.js";

const TRUST = "Runs on this machine; nothing is uploaded.";
const BUNDLE_SCHEMA = "skill-hall/ui-bundle@0";
const CATALOG_SCHEMA = "skill-hall/catalog@0";
const THEMES = ["", "light", "dark"];
const KEYS = { theme: "skill-hall.theme", tool: "skill-hall.agent-tool" };
const NAV = [["overview", "Cockpit"], ["skills", "Skills"], ["evals", "Evals"], ["scorecard", "Scorecard"],
  ["tools", "Agent tools"], ["sources", "Sources"]];
const NAV_OF = { overview: "overview", skills: "skills", skill: "skills", diff: "skills", scorecard: "scorecard", tools: "tools",
  sources: "sources", evals: "evals", result: "evals", setup: "evals" };

const state = { route: null, idx: null, bundle: null, tool: "", theme: "", renderId: 0, cache: new Map(), navLinks: [] };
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

// ---------- Theme ----------

const themeButton = el("button", { type: "button", id: "theme", on: { click: () => {
  setTheme(THEMES[(THEMES.indexOf(state.theme) + 1) % THEMES.length]);
} } });

function setTheme(theme) {
  state.theme = THEMES.includes(theme) ? theme : "";
  if (state.theme) document.documentElement.dataset.theme = state.theme;
  else delete document.documentElement.dataset.theme;
  fill(themeButton, `Theme: ${state.theme || "system"}`);
  remember(KEYS.theme, state.theme);
}

// ---------- Sign-out (only behind the page password of `skill-hall ui --host`) ----------

async function offerSignOut(controls) {
  if (!state.bundle || state.bundle.signin !== true) return;
  try {
    const answer = await fetch("api/signin", { cache: "no-store", credentials: "same-origin", redirect: "error" });
    const said = answer.ok ? await answer.json() : null;
    if (!said || said.signed_in !== true) return; // your own browser on the machine needs no sign-in, and has none
  } catch {
    return;
  }
  const button = el("button", { type: "button", id: "sign-out", on: { click: async () => {
    button.disabled = true;
    try {
      await fetch("api/signout", { method: "POST", headers: { "content-type": "application/json" }, body: "{}",
        cache: "no-store", credentials: "same-origin", redirect: "error" });
    } finally {
      window.location.reload();
    }
  } } }, "Sign out");
  controls.append(button);
}

// ---------- Top bar ----------

function buildTop(catalog) {
  state.navLinks = NAV.map(([view, label]) => {
    const link = hashLink({ view }, label);
    link.dataset.view = view;
    return link;
  });
  const toolSelect = el("select", { id: "agent-tool", on: { change: (e) => {
    state.tool = e.target.value;
    remember(KEYS.tool, state.tool);
    draw(false);
  } } },
  el("option", { value: "", selected: !state.tool }, "All agent tools"),
  catalog.agent_tools.map((t) => el("option", { value: t.id, selected: t.id === state.tool }, t.name)));
  const s = catalog.summary;
  const controls = el("div", { class: "controls" },
    el("label", { class: "field", for: "agent-tool" }, el("span", {}, "Agent tool"), toolSelect),
    themeButton);
  offerSignOut(controls);
  fill(top,
    el("div", { class: "bar" },
      el("span", { class: "brand" }, "skill-hall"),
      el("nav", { "aria-label": "Views" }, el("ul", { class: "nav" }, state.navLinks.map((a) => el("li", {}, a)))),
      controls),
    el("div", { class: "status" },
      el("span", {}, `Scanned ${formatTime(catalog.generated_at)}`),
      el("span", {}, `${countOf(s.skills, "skill")}, ${countOf(s.instances, "copy", "copies")}`),
      el("span", {}, "Check: ", el("span", { class: ["badge", s.skills === 0 ? "check-none" : s.check === "pass" ? "check-pass" : "check-fail"],
        data: { check: s.skills === 0 ? "none" : s.check } }, checkWord(s))),
      el("span", { data: { trust: "line" } }, TRUST),
      el("span", {}, "Read-only: the page never runs a command or changes a file.")));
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
  const section = NAV_OF[route.view] || "";
  for (const link of state.navLinks) setAttr(link, "aria-current", link.dataset.view === section ? "page" : null);
  state.route = route;
  // A view may ask to keep the place (a skill page moving between its tabs): focus goes to the element it names and
  // the page does not scroll. Otherwise a new view starts at the top with focus on its heading.
  const kept = focus && view.keep ? main.querySelector(view.keep) : null;
  if (kept) kept.focus({ preventScroll: true });
  else if (focus) {
    window.scrollTo(0, 0);
    const h1 = main.querySelector("h1");
    if (h1) h1.focus({ preventScroll: true });
  }
}

async function start() {
  setTheme(remembered(KEYS.theme));
  fill(top, el("div", { class: "bar" }, el("span", { class: "brand" }, "skill-hall"),
    el("div", { class: "controls" }, themeButton)),
  el("div", { class: "status" }, el("span", { data: { trust: "line" } }, TRUST)));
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
    draw(false);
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
