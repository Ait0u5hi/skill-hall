// node --test: the first run's pure logic: the Get started steps tick from real state, and each skill's origin.

import { test } from "node:test";
import assert from "node:assert/strict";

import * as m from "../../src/skill_hall/web/model.js";

function catalog(withSkills = true) {
  const inst = (id, path, name, sources, reached = []) => ({ id, path, name, variant: `v-${id}`, sources, reached_by: reached });
  const instances = withSkills ? [
    inst("i1", "~/library/team/core/alpha", "alpha", [{ source: 1, tier: "core", in_layout: true }]),
    inst("i2", "~/library/team/core/beta", "beta", [{ source: 1, tier: "core", in_layout: true }]),
    inst("i3", "~/notes/pdf-tables", "pdf-tables", [{ source: 2, tier: null, in_layout: true }]),
    inst("i4", "~/notes/house", "house", [{ source: 2, tier: null, in_layout: true }]),
    inst("i5", "~/.claude/skills/solo", "solo", [], [{ agent_tool: "claude-code", loaded: true }]),
  ] : [];
  return {
    sources: [{ index: 1, path: "~/library/team" }, { index: 2, path: "~/notes" }],
    agent_tools: [{ id: "claude-code", name: "Claude Code" }],
    instances,
    skills: instances.map((i) => ({ name: i.name, instances: [i.id], reference_variant: i.variant, agent_tools: [] })),
    findings: [],
  };
}

const SETTINGS = {
  sources: [{ path: "~/library/team", from: { machine: "workstation", path: "~/src/team", how: "copied every hour" } },
    { path: "~/notes", from: null }],
  start: { usage_recorded: false, joined_hub: false },
  added: [{ at: "2026-12-18T13:40:00Z", name: "pdf-tables", folder: "~/notes/pdf-tables",
    origin: { kind: "github", repo: "acme/skills", commit: "a".repeat(40) } }],
};

const done = (steps) => Object.fromEntries(steps.map((s) => [s.id, s.done]));

test("a fresh home ticks nothing and the first step is next", () => {
  const steps = m.startSteps(catalog(false), { start: { usage_recorded: false, joined_hub: false } }, null, null);
  assert.deepEqual(done(steps), { skills: false, usage: false, machines: false, see: false });
  assert.equal(m.startFinished(steps), false);
  assert.equal(m.startNext(steps).id, "skills");
  assert.equal(steps.find((s) => s.id === "machines").optional, true);
});

test("each step ticks from its own fact", () => {
  const c = catalog();
  let steps = m.startSteps(c, SETTINGS, [], null);
  assert.deepEqual(done(steps), { skills: true, usage: false, machines: false, see: false });
  assert.match(steps[0].detail, /^5 skills found in 2 sources\.$/);
  steps = m.startSteps(c, { ...SETTINGS, start: { usage_recorded: true } }, [], null);
  assert.deepEqual(done(steps), { skills: true, usage: true, machines: false, see: false }, "a hook wrote, no run in the window");
  steps = m.startSteps(c, SETTINGS, [], { skills: { alpha: { runs: 3 }, beta: { runs: 0 } } });
  assert.deepEqual(done(steps), { skills: true, usage: true, machines: false, see: true });
  assert.equal(m.startFinished(steps), true, "the optional step does not hold the guide open");
  assert.equal(m.startNext(steps).id, "machines");
});

test("a machine counts once it has pushed; a key alone does not", () => {
  const c = catalog();
  assert.equal(done(m.startSteps(c, SETTINGS, [{ name: "laptop", last_push: null, events: 0 }], null)).machines, false);
  const steps = m.startSteps(c, SETTINGS, [{ name: "laptop", last_push: "2026-12-18T14:00:00Z", events: 12 }], null);
  assert.equal(done(steps).machines, true);
  assert.equal(done(steps).usage, true, "pushed events are recorded usage");
  assert.equal(steps.find((s) => s.id === "machines").detail, "laptop sends usage here.");
  assert.equal(done(m.startSteps(c, { ...SETTINGS, start: { joined_hub: true } }, null, null)).machines, true);
});

test("a machine that joined counts as connected before it sends usage", () => {
  const steps = m.startSteps(catalog(), SETTINGS, [{ name: "desk", last_push: null, last_seen: "2026-12-19T22:00:00Z", events: 0 }], null);
  assert.equal(done(steps).machines, true);
  assert.equal(done(steps).usage, false, "joining is not usage");
  assert.equal(steps.find((s) => s.id === "machines").detail, "desk joined.");
});

test("the join line gets uv without sudo, installs with its own Python, and joins only after that worked", () => {
  const line = m.joinLine("http://hub.example:8765", "7F3K-9QXM");
  assert.doesNotMatch(line, /sudo|apt|brew|pipx/);
  assert.match(line, /command -v uv >\/dev\/null \|\| \{ curl -LsSf https:\/\/astral\.sh\/uv\/install\.sh/);
  assert.match(line, /uv tool install --force --python 3\.12 "skill-hall @ https:\/\/github\.com\/Ait0u5hi\/skill-hall\/archive\/refs\/heads\/main\.tar\.gz"/);
  assert.match(line, /&& "\$\(uv tool dir --bin\)\/skill-hall" hub join http:\/\/hub\.example:8765 --pair 7F3K-9QXM --usage \|\| echo /);
  for (const [origin, code] of [["javascript:alert(1)", "7F3K-9QXM"], ["http://x/$(rm)", "7F3K-9QXM"],
    ["http://hub.example", "7f3k-9qxm"], ["http://hub.example", "7F3K-9QXM; rm -rf ~"], [null, null]]) {
    assert.equal(m.joinLine(origin, code), null, `${origin} ${code}`);
  }
});

test("each skill's origin names the real record it came from", () => {
  const c = catalog();
  const idx = m.indexCatalog(c);
  const of = (name) => m.skillOrigin(idx, SETTINGS, idx.skills.get(name));
  assert.deepEqual(of("alpha"), { path: "~/library/team/core/alpha", source: "~/library/team", sourceIndex: 1,
    kind: "from", machine: "workstation", there: "~/src/team", how: "copied every hour" });
  assert.equal(of("pdf-tables").kind, "added");
  assert.equal(m.originText(of("pdf-tables")), "added from github.com/acme/skills");
  assert.equal(of("house").kind, "source");
  assert.equal(of("solo").kind, "tool");
  assert.deepEqual(of("solo").tools, ["claude-code"]);
  assert.equal(m.originText(of("alpha")), "from workstation");
  assert.equal(m.skillOrigin(idx, null, idx.skills.get("alpha")).kind, "source", "no settings: no note to read");
  assert.equal(m.originText({ kind: "added", origin: { kind: "machine", machine: "desk", folder: "pdf", variant: "ab" } }),
    "copied from desk", "a skill a hub copied from a joined machine");
});

test("origin groups put machines first and count skills", () => {
  const idx = m.indexCatalog(catalog());
  const groups = m.originGroups(idx, SETTINGS);
  assert.deepEqual(groups.map((g) => [g.kind, g.machine, g.skills]),
    [["from", "workstation", 2], ["added", null, 1], ["source", null, 1], ["tool", null, 1]]);
  assert.deepEqual(groups[0].folders, ["~/src/team"]);
  assert.deepEqual(groups[0].hows, ["copied every hour"]);
});

test("the join command uses this page's origin, or a placeholder for anything odd", () => {
  assert.equal(m.joinCommand("http://hub.example:8765"), "skill-hall hub join http://hub.example:8765 --usage");
  for (const bad of ["javascript:alert(1)", "http://x/$(rm)", "", null]) {
    assert.match(m.joinCommand(bad), /^skill-hall hub join http:\/\/HUB:8765 --usage$/);
  }
});

test("Get started is a settings section", () => {
  assert.deepEqual(m.parseRoute("#/settings/start"), { view: "settings", section: "start" });
});

test("once the way is chosen, a hub connects machines first and this machine starts from its folders", () => {
  const hub = m.startSteps(catalog(false), { ...SETTINGS, ui: { mode: "hub" } }, [], null);
  assert.deepEqual(hub.map((s) => s.id), ["machines", "skills", "see"]);
  assert.equal(m.startNext(hub).id, "machines");
  assert.equal(hub.find((s) => s.id === "machines").optional, false, "on a hub, a machine is the point");
  const local = m.startSteps(catalog(false), { ...SETTINGS, ui: { mode: "local" }, added: [] }, null, null);
  assert.deepEqual(local.map((s) => s.id), ["skills", "more", "usage", "machines"]);
  assert.deepEqual(local.filter((s) => s.optional).map((s) => s.id), ["more", "machines"]);
  const added = m.startSteps(catalog(), { ...SETTINGS, ui: { mode: "local" }, added: [{ name: "pdf" }] }, null, null);
  assert.equal(added.find((s) => s.id === "more").done, true);
  assert.equal(m.startMode({ ui: { mode: "elsewhere" } }), null);
  assert.equal(m.startMode(null), null);
  const at = (host) => ({ signin: true, settings: { ui: { served_host: host } } });
  assert.equal(m.suggestedMode(at("0.0.0.0")), "hub");
  assert.equal(m.suggestedMode(at("192.0.2.10")), "hub");
  assert.equal(m.suggestedMode(at("127.0.0.1")), "local", "every ui run signs in; only the address says hub");
  assert.equal(m.suggestedMode({}), "local");
});

test("a joined machine is live while it checks in, then silent, then stale", () => {
  const now = Date.parse("2026-12-20T12:00:00Z");
  const at = (min) => new Date(now - min * 60000).toISOString().replace(/\.\d+Z$/, "Z");
  assert.equal(m.machineLiveness({ last_seen: at(4) }, now).state, "live");
  assert.equal(m.machineLiveness({ last_seen: at(4) }, now).label, "live, seen 4 min ago");
  assert.equal(m.machineLiveness({ last_seen: at(30) }, now).state, "silent");
  assert.equal(m.machineLiveness({ last_seen: at(60 * 30) }, now).state, "stale");
  assert.equal(m.machineLiveness({ last_push: at(2) }, now).state, "live", "an older hub reports only last_push");
  assert.equal(m.machineLiveness({ last_seen: at(60 * 30), last_push: at(3) }, now).state, "live",
    "a push with events counts as hearing from it");
  assert.equal(m.machineLiveness({}, now).state, "never");
  assert.equal(m.machineLiveness(null, now).state, "never");
});

test("the machine name is the one typed, trimmed and lower case, or empty until valid", () => {
  assert.equal(m.machineName("  Build-Box "), "build-box");
  assert.equal(m.machineName(""), "");
  for (const bad of ["-x", "has space", "a/b", "x".repeat(64), null, undefined]) assert.equal(m.machineName(bad), "", String(bad));
});

test("a skipped step counts toward the guide but is never done, and a done step is never skipped", () => {
  const hubSettings = { ui: { mode: "hub" }, start: {} };
  let steps = m.startSteps(catalog(false), hubSettings, [], null, ["machines"]);
  const by = (id) => steps.find((s) => s.id === id);
  assert.equal(by("machines").skipped, true);
  assert.equal(by("machines").done, false);
  assert.equal(m.startNext(steps).id, "skills", "the next step passes over a skipped one");
  steps = m.startSteps(catalog(false), hubSettings, [{ name: "desk", last_seen: "2026-12-20T10:00:00Z", events: 0 }],
    null, ["machines"]);
  assert.equal(by("machines").skipped, false, "joined after all: done, not skipped");
  steps = m.startSteps(catalog(false), hubSettings, [], null, ["machines", "skills", "see"]);
  assert.equal(m.startFinished(steps), true, "every required step skipped folds the guide");
});

test("on a hub, machines that bring skills tick Add skills and say how many", () => {
  const steps = m.startSteps(catalog(false), { ui: { mode: "hub" }, start: {} },
    [{ name: "desk", last_seen: "2026-12-20T10:00:00Z", events: 2, skills: 34 }],
    { skills: {}, on_machines: [{ name: "pdf", runs: 2 }] });
  const skills = steps.find((s) => s.id === "skills");
  assert.equal(skills.done, true);
  assert.equal(skills.detail, "desk brings 34 skills.");
  assert.equal(steps.find((s) => s.id === "see").done, true, "runs of skills the hub lacks count as seen");
});

test("on a hub, skills only joined machines have are rows with their machines, filterable, and not testable", () => {
  const c = catalog(true);
  c.skills = [...c.skills.map((s) => ({ ...s, variants: [], machines: ["desk"], machine_only: false })),
    { name: "remote", instances: [], reference_variant: null, variants: [], agent_tools: ["claude-code"],
      machines: ["desk", "laptop"], machine_only: true, description: "Only out there" }];
  const idx = m.indexCatalog(c);
  const rows = m.skillRows(idx, "");
  const remote = rows.find((r) => r.name === "remote");
  assert.deepEqual([remote.machineOnly, remote.machines, remote.description], [true, ["desk", "laptop"], "Only out there"]);
  assert.deepEqual(m.machinesOf(rows), ["desk", "laptop"]);
  assert.deepEqual(m.filterRows(rows, { machine: "laptop" }).map((r) => r.name), ["remote"]);
  assert.ok(!m.skillsWithFiles(idx).some((s) => s.name === "remote"), "a test needs the skill's files");
  const steps = m.startSteps(c, { ui: { mode: "local" }, start: {} }, [], null);
  assert.match(steps.find((s) => s.id === "skills").detail, /^5 skills found/, "only the copies here count as found");
});
