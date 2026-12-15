// The Settings view: what the configuration file says, section by section, after agent-workroom's Settings (sections on
// the left, rows on the right). Every change to the file is shown as the lines to put in it, with Copy, or as the
// `skill-hall config` command where one exists; the page never writes the file. The one change made from here is
// revoking a hub machine's key (Page access), which goes to the server as POST api/machines/revoke.
// bundle.settings (bundle.settings_view) is written for the local view only; a published site has none.

import { confirmButton, getJSON, postJSON } from "./actions.js";
import { el, fill, hashLink, setAttr } from "./dom.js";
import { copyButton } from "./evals.js";
import {
  SETTINGS_SECTIONS, USAGE_WINDOWS, agentYaml, configCommand, countOf, forksYaml, ignoreYaml, sourcesYaml, toolName,
  uiYaml,
} from "./model.js";

const BANNER = "The page reads only. Each change shows the line to put in the file; Skill Hall picks it up on the next scan.";
const NO_SETTINGS = "This page was made without the configuration (a published site leaves it out). "
  + "Run skill-hall ui on this machine to see it.";
// Names for agent tools the file turns off: the catalog lists only the tools it read.
const TOOL_NAMES = { "claude-code": "Claude Code", codex: "Codex", pi: "Pi", zed: "Zed", opencode: "OpenCode", antigravity: "Antigravity" };
const LAYOUT_WORDS = { flat: "flat: <name>/SKILL.md", tiers: "tiers: <tier>/<name>/SKILL.md" };

function snippet(text, label) {
  const pre = el("pre", { class: "command", "aria-label": label }, text);
  return [pre, copyButton(pre, "Copy")];
}

// A change the page cannot make: a fold whose summary names it, holding the lines that make it and a Copy button.
function change(summary, text) {
  return el("details", { class: "change" }, el("summary", {}, summary), snippet(text, summary));
}

function block(title, text, help) {
  return el("div", { class: "setting-extra" },
    el("h3", { class: "settings-sub" }, title),
    help ? el("p", { class: "note" }, help) : null,
    snippet(text, title));
}

function chip(text, kind) {
  return el("span", { class: ["badge", kind] }, text);
}

function gitWords(git) {
  if (!git) return "not in a git repository";
  const state = git.dirty === true ? "uncommitted changes" : git.dirty === false ? "no uncommitted changes" : "status unknown";
  return git.head ? `commit ${git.head.slice(0, 12)}, ${state}` : `no commits, ${state}`;
}

function sourcesSection(ctx, s) {
  const found = ctx.idx.catalog.sources;
  const rows = s.sources.map((entry, i) => ({ ...entry, n: i + 1, scan: found.find((f) => f.index === i + 1) || null }));
  return [
    el("p", { class: "setting-help" }, "The skills folders you maintain, in order of precedence: where two hold a skill "
      + "of the same name, the copy in the earlier one is the reference."),
    rows.length === 0
      ? el("p", { class: "note", data: { state: "no-sources" } }, "The file lists no source; only the agent tools' folders are read.")
      : el("ol", { class: "setting-rows", "aria-label": "Sources" }, rows.map((r) => el("li", { class: "setting", data: { source: String(r.n) } },
        el("div", {},
          el("div", { class: "setting-label" }, el("span", { class: "order" }, `${r.n}.`), el("code", {}, r.path),
            r.scan && r.scan.exists === false ? chip("not found", "k-unreadable") : null),
          el("div", { class: "setting-help" }, `Layout ${LAYOUT_WORDS[r.layout] || r.layout}`
            + (r.scan ? ` · ${countOf(r.scan.skills || 0, "skill")} · ${gitWords(r.scan.git)}` : "")),
          change(`Remove source ${r.n}: copy the change`, sourcesYaml(s.sources, r.n - 1)))))),
    block("In the file", sourcesYaml(s.sources)),
    block("Add a source", sourcesYaml([...s.sources, { path: "~/your/skills", layout: "flat" }]),
      "Replace the last line with your folder; layout: tiers for <tier>/<name>/SKILL.md."),
  ];
}

function ignoreSection(s) {
  return [
    el("p", { class: "setting-help" }, "Patterns left out of every copy's content hash, on top of git's own ignore rules. "
      + "A pattern ending in / is a folder name at any depth."),
    s.ignore.length === 0
      ? el("p", { class: "note", data: { state: "no-ignore" } }, "The file adds no pattern.")
      : el("ul", { class: "setting-rows", "aria-label": "Ignore patterns" }, s.ignore.map((p, i) => el("li", { class: "setting" },
        el("div", {}, el("div", { class: "setting-label" }, el("code", {}, p)),
          change(`Remove ${p}: copy the change`, ignoreYaml(s.ignore, i)))))),
    block("In the file", ignoreYaml(s.ignore)),
    block("Add a pattern", ignoreYaml([...s.ignore, "*.tmp"]), "Replace the last line with your pattern."),
  ];
}

function forksSection(s) {
  return [
    el("p", { class: "setting-help" }, "Copies meant to differ from the reference, registered by location with the reason."),
    s.known_forks.length === 0
      ? el("p", { class: "note", data: { state: "no-forks" } }, "The file registers no fork.")
      : el("ul", { class: "setting-rows", "aria-label": "Known forks" }, s.known_forks.map((f, i) => el("li", { class: "setting" },
        el("div", {}, el("div", { class: "setting-label" }, el("code", {}, f.path)),
          el("div", { class: "setting-help" }, f.reason),
          change("Remove this fork: copy the change", forksYaml(s.known_forks, i)))))),
    block("In the file", forksYaml(s.known_forks)),
    block("Register a fork", forksYaml([...s.known_forks, { path: "~/path/to/the/copy", reason: "why it differs" }]),
      "Replace the last entry with the copy's folder and why it is meant to differ."),
  ];
}

function agentsSection(ctx, s) {
  const ids = Object.keys(s.agents);
  return [
    el("p", { class: "setting-help" }, "Each agent tool is read at its documented folders unless the file turns it off "
      + "or replaces its folders."),
    el("ul", { class: "setting-rows", "aria-label": "Agent tools" }, ids.map((id) => {
      const a = s.agents[id];
      const tool = ctx.idx.tools.get(id);
      const folders = Array.isArray(a.folders)
        ? `Folders from the file: ${a.folders.join(", ") || "none"}`
        : tool ? `Documented folders: ${countOf(tool.folders.length, "folder")}` : "Documented folders";
      return el("li", { class: "setting", data: { agent: id } },
        el("div", {},
          el("div", { class: "setting-label" }, tool ? tool.name : TOOL_NAMES[id] || toolName(ctx.idx, id),
            a.enabled ? chip("on", "check-pass") : chip("off", "check-none")),
          el("div", { class: "setting-help" }, a.enabled ? folders : "Not read: the file turns it off."),
          a.listed ? el("pre", { class: "command", "aria-label": `${id} in the file` }, agentYaml(id, a)) : null,
          change(`${a.enabled ? "Turn it off" : "Turn it on"}: copy the change`, agentYaml(id, { ...a, enabled: !a.enabled }))));
    })),
  ];
}

function accessSection(s) {
  const ui = s.ui || {};
  const pw = ui.password_set === true ? "on" : ui.password_set === false ? "off" : "-";
  const commands = [
    ["Listen on every address", configCommand("ui.host", "0.0.0.0")],
    ["Back to this machine only", configCommand("ui.host", null)],
    ["Another port", configCommand("ui.port", ui.port || 8765)],
  ];
  return [
    el("p", { class: "setting-help" }, "Where skill-hall ui listens. Any address but 127.0.0.1 asks for the page password."),
    el("dl", { class: "facts", data: { access: "facts" } },
      el("dt", {}, "Address in the file"), el("dd", {}, ui.host ? el("code", {}, ui.host) : "not set (127.0.0.1)"),
      el("dt", {}, "Port in the file"), el("dd", {}, ui.port ? String(ui.port) : "not set (8765)"),
      el("dt", {}, "Served now at"), el("dd", {}, ui.served_host ? el("code", {}, `${ui.served_host}:${ui.served_port}`) : "-"),
      el("dt", {}, "Page password"), el("dd", { data: { password: pw } }, pw === "on" ? "on (kept as a hash beside the file)" : pw)),
    block("In the file", uiYaml(ui)),
    el("div", { class: "setting-extra" }, el("h3", { class: "settings-sub" }, "Commands"),
      commands.map(([what, cmd]) => [el("p", { class: "note" }, what), snippet(cmd, what)]),
      el("p", { class: "note" }, pw === "on" ? "Change or remove the page password" : "Choose a page password"),
      snippet(pw === "on" ? "skill-hall ui password set\nskill-hall ui password clear" : "skill-hall ui password set", "Page password")),
  ];
}

// The machines that send their usage here (skill-hall hub), read live from GET api/machines, each with Revoke. A
// revoked machine's next push is refused at once; `skill-hall hub keys add NAME` gives it a new key.
function machinesBlock() {
  const list = el("div", { data: { machines: "loading" } }, el("p", { class: "note" }, "Reading the machines..."));
  const draw = async () => {
    const said = await getJSON("api/machines").catch(() => null);
    const machines = said && Array.isArray(said.machines) ? said.machines : null;
    list.dataset.machines = machines === null ? "unknown" : String(machines.length);
    if (machines === null) return fill(list, el("p", { class: "note" }, "The machines could not be read."));
    if (!machines.length) {
      return fill(list, el("p", { class: "note" }, "No machine sends its usage here: this skill-hall ui is not a hub, "
        + "or no machine has a key yet (skill-hall hub keys add NAME)."));
    }
    return fill(list, el("ul", { class: "machines" }, machines.map((m) => el("li", { data: { machine: m.name } },
      el("div", { class: "machine-head" }, el("strong", {}, m.name),
        el("span", { class: "note" }, `${countOf(m.events || 0, "event")}; last push ${m.last_push || "never"}`)),
      confirmButton("Revoke", `Revoke the key of ${m.name}? Its next push is refused; a new key needs `
        + `skill-hall hub keys add ${m.name}.`, async () => {
        const [status, answer] = await postJSON("api/machines/revoke", { name: m.name });
        if (status !== 200) throw new Error((answer && answer.error) || `The server refused (${status}).`);
        draw();
        return `Revoked ${m.name}.`;
      }, { revoke: m.name })))));
  };
  draw();
  return el("div", { class: "setting-extra" }, el("h3", { class: "settings-sub" }, "Machines that send usage here"),
    el("p", { class: "note" }, "On a hub, each machine pushes its usage with a key of its own. Revoking a key is the one "
      + "change this page makes here."), list);
}

// The usage window: how many days of use the counts on this page cover. A short window calls a skill used once a
// season unused; a long one keeps counting a skill nobody runs any more.
function otherSection(s) {
  const usage = s.usage || {};
  const inUse = usage.in_use || USAGE_WINDOWS[0];
  return [
    el("p", { class: "setting-help" }, "How many days of use the Cockpit, each skill's measures and skill-hall scorecard "
      + "count. A short window calls a skill you use once a season unused; a long one keeps counting a skill nobody runs any more."),
    el("dl", { class: "facts", data: { usage: "facts" } },
      el("dt", {}, "Usage window"), el("dd", { data: { window: String(inUse) } },
        countOf(inUse, "day"), usage.window_days ? " (from the file)" : " (the default)")),
    el("div", { class: "seg", role: "group", "aria-label": "Usage window" }, USAGE_WINDOWS.map((d) =>
      el("span", { class: d === inUse ? "on" : null, "aria-current": d === inUse ? "true" : null }, `${d} days`))),
    el("div", { class: "setting-extra" }, el("h3", { class: "settings-sub" }, "Change it"),
      USAGE_WINDOWS.filter((d) => d !== inUse).map((d) => [el("p", { class: "note" }, `${d} days`),
        snippet(configCommand("usage.window_days", d), `${d} days`)]),
      usage.window_days ? [el("p", { class: "note" }, "Back to the default (30 days)"),
        snippet(configCommand("usage.window_days", null), "Back to the default")] : null),
    el("p", { class: "note", data: { state: "not-in-file" } }, "skill-hall usage hook and skill-hall usage collect record "
      + "use and cost; the checks take no options. The page picks a new window up when skill-hall ui starts again."),
  ];
}

export function settingsView(ctx) {
  const s = ctx.bundle.settings;
  const head = el("h1", { tabindex: "-1" }, "Settings");
  if (!s) return { title: "Settings", node: el("div", {}, head, el("p", {}, NO_SETTINGS)) };
  const current = ctx.route.section;
  const nav = el("nav", { class: "settings-nav", "aria-label": "Settings sections" }, SETTINGS_SECTIONS.map(([key, label]) => {
    const link = hashLink({ view: "settings", section: key }, label);
    if (key === current) setAttr(link, "aria-current", "page");
    return link;
  }));
  const label = (SETTINGS_SECTIONS.find(([key]) => key === current) || SETTINGS_SECTIONS[0])[1];
  const body = {
    sources: () => sourcesSection(ctx, s),
    ignore: () => ignoreSection(s),
    forks: () => forksSection(s),
    agents: () => agentsSection(ctx, s),
    access: () => [accessSection(s), ctx.bundle.signin === true ? machinesBlock() : null],
    other: () => otherSection(s),
  }[current] || (() => sourcesSection(ctx, s));
  return {
    title: `Settings: ${label}`,
    node: el("div", {},
      head,
      el("p", { class: "lede" }, "Configuration file: ", el("code", { data: { config: "path" } }, s.path),
        s.found ? "" : " (no file yet: every key is optional)"),
      el("p", { class: "banner info", role: "note" }, BANNER),
      el("div", { class: "card settings" },
        el("div", { class: "settings-grid" }, nav,
          el("section", { class: "settings-body", "aria-labelledby": "settings-section", data: { section: current } },
            el("h2", { id: "settings-section" }, label), body())))),
  };
}
