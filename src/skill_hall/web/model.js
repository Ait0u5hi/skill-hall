// Pure functions over catalog.json and bundle.json: routes, the agent-tool filter, findings and their ranking,
// skill rows, filters, sorting, pages, the front-matter split and the diff model. Nothing here touches the DOM,
// so tests/js/model.test.mjs runs it under node --test.

export const KIND_ORDER = ["DUPLICATE", "FORK", "PARSE", "UNREADABLE"];
export const PAGE_SIZE = 200;
export const SORTS = {
  name: "Name",
  findings: "Findings first",
  copies: "Most copies",
  size: "Largest body",
  tools: "Most agent tools",
};
const FINDING_FILTERS = new Set([...KIND_ORDER, "none"]);

// An object's own value for key, never one inherited from Object.prototype (a skill may be named "__proto__").
export function own(obj, key) {
  return obj !== null && typeof obj === "object" && Object.hasOwn(obj, key) ? obj[key] : undefined;
}

function cmp(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

// The tabs of a skill's page, in order; each has its own address (#/skill/<name>/<tab>, overview at #/skill/<name>).
export const SKILL_TABS = ["overview", "copies", "text", "evals", "files"];
export const SKILL_TAB_LABELS = { overview: "Overview", copies: "Copies", text: "SKILL.md", evals: "Evals", files: "Files" };

// ---------- Routes: #/, #/skills?..., #/skill/<name>, #/skill/<name>/diff/<hex>, #/tools, #/sources ----------

export function emptyQuery() {
  return { q: "", source: "", finding: "", tier: "", machine: "", sort: "name", page: 1 };
}

function readQuery(params) {
  const query = emptyQuery();
  query.q = params.get("q") || "";
  const source = params.get("source") || "";
  query.source = /^[1-9][0-9]{0,5}$/.test(source) ? source : "";
  const finding = params.get("finding") || "";
  query.finding = FINDING_FILTERS.has(finding) ? finding : "";
  query.tier = params.get("tier") || "";
  const machine = params.get("machine") || "";
  query.machine = /^[a-z0-9][a-z0-9.-]{0,62}$/.test(machine) ? machine : "";
  const sort = params.get("sort") || "name";
  query.sort = Object.hasOwn(SORTS, sort) ? sort : "name";
  const page = Number.parseInt(params.get("page") || "1", 10);
  query.page = Number.isFinite(page) && page >= 1 ? page : 1;
  return query;
}

export function queryString(query) {
  const q = { ...emptyQuery(), ...(query || {}) };
  const params = new URLSearchParams();
  if (q.q) params.set("q", q.q);
  if (q.source) params.set("source", String(q.source));
  if (q.finding) params.set("finding", q.finding);
  if (q.tier) params.set("tier", q.tier);
  if (q.machine) params.set("machine", q.machine);
  if (q.sort && q.sort !== "name") params.set("sort", q.sort);
  if (q.page && Number(q.page) > 1) params.set("page", String(q.page));
  return params.toString();
}

export function parseRoute(hash) {
  let raw = String(hash || "");
  if (raw.startsWith("#")) raw = raw.slice(1);
  let query = "";
  const mark = raw.indexOf("?");
  if (mark >= 0) {
    query = raw.slice(mark + 1);
    raw = raw.slice(0, mark);
  }
  if (raw.startsWith("/")) raw = raw.slice(1);
  if (raw.endsWith("/")) raw = raw.slice(0, -1);
  let parts;
  try {
    parts = raw === "" ? [] : raw.split("/").map(decodeURIComponent);
  } catch {
    return { view: "notfound" };
  }
  if (parts.length === 0) {
    // #/?at=attention: the overview, scrolled to Needs attention (the top bar's failed check links there).
    return new URLSearchParams(query).get("at") === "attention" ? { view: "overview", at: "attention" } : { view: "overview" };
  }
  const [head, ...rest] = parts;
  if (head === "skills" && rest.length === 0) return { view: "skills", query: readQuery(new URLSearchParams(query)) };
  if (head === "skill" && rest.length === 1 && rest[0] !== "") return { view: "skill", name: rest[0] };
  if (head === "skill" && rest.length === 2 && rest[0] !== "" && SKILL_TABS.includes(rest[1])) {
    return rest[1] === "overview" ? { view: "skill", name: rest[0] } : { view: "skill", name: rest[0], tab: rest[1] };
  }
  if (head === "skill" && rest.length === 3 && rest[0] !== "" && rest[1] === "diff" && /^[0-9a-f]{64}$/.test(rest[2])) {
    return { view: "diff", name: rest[0], variant: `sha256:${rest[2]}` };
  }
  if (head === "tools" && rest.length === 0) {
    // #/tools?at=listing: Agent tools, scrolled to Claude Code's listing budget (Needs attention links there).
    return new URLSearchParams(query).get("at") === "listing" ? { view: "tools", at: "listing" } : { view: "tools" };
  }
  if (head === "sources" && rest.length === 0) return { view: "sources" };
  if (head === "scorecard" && rest.length === 0) return { view: "scorecard" };
  if (head === "trends" && rest.length === 0) {
    const params = new URLSearchParams(query);
    const weeks = Number.parseInt(params.get("weeks") || "", 10);
    const model = params.get("model");
    const out = { view: "trends", weeks: TREND_RANGES.some(([n]) => n === weeks) ? weeks : TREND_DEFAULT };
    if (model !== null && MODEL_NAME.test(model)) out.model = model;
    return out;
  }
  if (head === "improve" && rest.length === 0) return { view: "improve" };
  if (head === "snags" && rest.length === 0) {
    const params = new URLSearchParams(query);
    const out = { view: "snags" };
    const skill = params.get("skill");
    const agent = params.get("agent");
    if (skill) out.skill = skill;
    if (agent && SNAG_AGENT.test(agent)) out.agent = agent;
    return out;
  }
  if (head === "evals" && rest.length === 0) {
    const show = new URLSearchParams(query).get("show") || "all";
    return { view: "evals", show: EVAL_FILTER_KEYS.has(show) ? show : "all" };
  }
  if (head === "settings" && rest.length === 0) return { view: "settings", section: SETTINGS_SECTIONS[0][0] };
  if (head === "settings" && rest.length === 1 && SETTINGS_SECTIONS.some(([key]) => key === rest[0])) {
    return { view: "settings", section: rest[0] };
  }
  if (head === "evals" && rest.length === 1 && rest[0] === "new") {
    const params = new URLSearchParams(query);
    return { view: "setup", skill: params.get("skill") || "", candidate: params.get("candidate") === "1" };
  }
  if (head === "result" && rest.length === 2 && rest[0] !== "" && /^[0-9A-Za-z._-]{1,64}$/.test(rest[1])) {
    return { view: "result", name: rest[0], id: rest[1] };
  }
  return { view: "notfound" };
}

export function formatRoute(route) {
  const enc = encodeURIComponent;
  switch (route && route.view) {
    case "skills": {
      const q = queryString(route.query);
      return q ? `#/skills?${q}` : "#/skills";
    }
    case "skill":
      return route.tab && route.tab !== "overview" && SKILL_TABS.includes(route.tab)
        ? `#/skill/${enc(route.name)}/${route.tab}` : `#/skill/${enc(route.name)}`;
    case "diff":
      return `#/skill/${enc(route.name)}/diff/${enc(String(route.variant).replace(/^sha256:/, ""))}`;
    case "improve":
      return "#/improve";
    case "snags": {
      const params = new URLSearchParams();
      if (typeof route.skill === "string" && route.skill) params.set("skill", route.skill);
      if (typeof route.agent === "string" && SNAG_AGENT.test(route.agent)) params.set("agent", route.agent);
      const q = params.toString();
      return q ? `#/snags?${q}` : "#/snags";
    }
    case "tools":
      return route.at === "listing" ? "#/tools?at=listing" : "#/tools";
    case "sources":
      return "#/sources";
    case "scorecard":
      return "#/scorecard";
    case "trends":
    {
      const params = new URLSearchParams();
      if (route.weeks && route.weeks !== TREND_DEFAULT && TREND_RANGES.some(([n]) => n === route.weeks)) {
        params.set("weeks", String(route.weeks));
      }
      if (typeof route.model === "string" && MODEL_NAME.test(route.model)) params.set("model", route.model);
      const q = params.toString();
      return q ? `#/trends?${q}` : "#/trends";
    }
    case "evals":
      return route.show && route.show !== "all" && EVAL_FILTER_KEYS.has(route.show)
        ? `#/evals?show=${route.show}` : "#/evals";
    case "settings":
      return route.section && route.section !== SETTINGS_SECTIONS[0][0] ? `#/settings/${enc(route.section)}` : "#/settings";
    case "setup": {
      const params = new URLSearchParams();
      if (route.skill) params.set("skill", route.skill);
      if (route.candidate) params.set("candidate", "1");
      const q = params.toString();
      return q ? `#/evals/new?${q}` : "#/evals/new";
    }
    case "result":
      return `#/result/${enc(route.name)}/${enc(route.id)}`;
    case "overview":
      return route.at === "attention" ? "#/?at=attention" : "#/";
    default:
      return "#/";
  }
}

// ---------- The catalog, indexed ----------

export function indexCatalog(catalog) {
  return {
    catalog,
    instances: new Map(catalog.instances.map((i) => [i.id, i])),
    skills: new Map(catalog.skills.map((s) => [s.name, s])),
    tools: new Map(catalog.agent_tools.map((t) => [t.id, t])),
    sources: new Map(catalog.sources.map((s) => [s.index, s])),
  };
}

export function toolName(idx, toolId) {
  const tool = idx.tools.get(toolId);
  return tool ? tool.name : toolId;
}

export function toolLoadsSkill(skill, toolId) {
  return !toolId || skill.agent_tools.includes(toolId);
}

export function reachedBy(inst, toolId) {
  return (inst.reached_by || []).some((r) => r.agent_tool === toolId);
}

export function loadedBy(inst, toolId) {
  return (inst.reached_by || []).some((r) => r.agent_tool === toolId && r.loaded);
}

// The agent tools that reach one folder, through any of the paths that lead to it.
export function toolsReaching(inst) {
  return [...new Set((inst.reached_by || []).map((r) => r.agent_tool))];
}

// The findings that concern one agent tool: its own duplicates, forks of skills it loads, parse problems in copies
// it reaches. UNREADABLE findings are about the scan itself and are kept under every agent tool.
export function findingsFor(idx, toolId) {
  const all = idx.catalog.findings;
  if (!toolId) return all.slice();
  return all.filter((f) => {
    if (f.kind === "DUPLICATE") return f.agent_tool === toolId;
    if (f.kind === "FORK") {
      const skill = idx.skills.get(f.name);
      return Boolean(skill) && skill.agent_tools.includes(toolId);
    }
    if (f.kind === "PARSE") {
      return (f.instances || []).some((id) => {
        const inst = idx.instances.get(id);
        return Boolean(inst) && reachedBy(inst, toolId);
      });
    }
    return true;
  });
}

function kindRank(kind) {
  const i = KIND_ORDER.indexOf(kind);
  return i < 0 ? KIND_ORDER.length : i;
}

// DUPLICATE, then FORK, then PARSE, then UNREADABLE; the catalog's own order within a kind (the sort is stable).
export function rankFindings(findings) {
  return findings.slice().sort((a, b) => kindRank(a.kind) - kindRank(b.kind));
}

export function counts(idx, toolId) {
  const skills = idx.catalog.skills.filter((s) => toolLoadsSkill(s, toolId));
  const byKind = new Map(KIND_ORDER.map((k) => [k, 0]));
  for (const f of findingsFor(idx, toolId)) if (byKind.has(f.kind)) byKind.set(f.kind, byKind.get(f.kind) + 1);
  const copies = toolId
    ? idx.catalog.instances.filter((i) => loadedBy(i, toolId)).length
    : idx.catalog.summary.instances;
  return {
    skills: skills.length,
    copies,
    variants: skills.reduce((n, s) => n + s.variants.length, 0),
    duplicates: byKind.get("DUPLICATE"),
    forks: byKind.get("FORK"),
    parse: byKind.get("PARSE"),
    unreadable: byKind.get("UNREADABLE"),
  };
}

// The options of a filter, plus the chosen value when the list does not hold it (a bookmarked address, or a tier no
// skill of the chosen agent tool has), so the control shows what is filtering the rows.
export function offered(options, current, note) {
  if (!current || options.some(([value]) => value === current)) return options;
  return [...options, [current, `${current} (${note})`]];
}

// "1 file", "2 files": a count with its noun; many defaults to one + "s". The one helper for every count the page
// writes next to a noun, so no sentence reads "1 attempts" or "2 copy".
export function countOf(n, one, many = `${one}s`) {
  return `${n} ${n === 1 ? one : many}`;
}

// One finding in words: a headline that says what is wrong, what to do about it, and where. The next step and the
// Needs attention list both read it, so the two never say the same thing differently.
export function findingAdvice(idx, f) {
  const where = (f.paths || []).slice();
  if (f.kind === "HURTS") {
    const tools = f.agent_tools.map((id) => toolName(idx, id)).join(", ");
    return {
      finding: f,
      title: `${f.name} makes answers worse`,
      action: `${f.message}. Take it out of the folders ${tools} ${f.agent_tools.length === 1 ? "loads" : "load"}, `
        + "or improve it and test the new version.",
      where,
    };
  }
  if (f.kind === "DUPLICATE") {
    const tool = toolName(idx, f.agent_tool);
    return {
      finding: f,
      title: `${tool} reads ${countOf(where.length, "copy", "copies")} of ${f.name}`,
      action: `Decide which copy ${tool} should load, then remove or rename the others, or turn off the plugin that brings one in.`,
      where,
    };
  }
  if (f.kind === "FORK") {
    return {
      finding: f,
      title: `${f.name} has a copy that differs from its reference`,
      action: "Make the copy match the reference, or register it as a known fork (known_forks in the configuration) with the reason it differs.",
      where,
    };
  }
  if (f.kind === "PARSE") {
    return {
      finding: f,
      title: `The front matter of ${f.name} cannot be read`,
      action: `Fix the file: ${f.message}`,
      where,
    };
  }
  if (f.kind === "UNREADABLE" && /does not exist/.test(f.message || "")) {
    return {
      finding: f,
      title: "A configured source folder does not exist",
      action: "Remove it from the configuration, or restore the folder, then scan again.",
      where,
    };
  }
  return {
    finding: f,
    title: "Part of the configuration could not be read",
    action: `${f.message}. Check the path in the configuration.`,
    where,
  };
}

// A path as a POSIX shell word: a home-relative path keeps its ~ outside the quotes so the shell still expands it.
// null for anything that is not a real path (a published site writes <external-N> labels instead).
export function shellPath(p) {
  if (typeof p !== "string") return null;
  const q = (x) => `'${x.replace(/'/g, `'\\''`)}'`;
  if (p === "~") return "~";
  if (p.startsWith("~/")) return `~/${q(p.slice(2))}`;
  if (p.startsWith("/")) return q(p);
  return null;
}

// The command or configuration lines that act on a finding, for a Copy button: skill-hall only reads, so the page
// hands over the fix and the next scan shows whether it worked. { label, text }, or null when there is nothing safe to
// copy (the paths are labels, or the fix is a decision only a person can make).
export function fixCommand(f) {
  const paths = (f.paths || []).map(shellPath);
  if (!paths.length || paths.some((p) => p === null)) return null;
  if (f.kind === "HURTS") {
    // Set the loaded copies aside, outside every folder an agent tool reads; mv back to undo.
    const lines = ["mkdir -p ~/skills-set-aside"];
    paths.forEach((p, i) => lines.push(`mv ${p} ~/skills-set-aside/${shellPath(`~/${f.name}${paths.length > 1 ? `-${i + 1}` : ""}`).slice(2)}`));
    return { label: "Copy the fix", text: lines.join("\n") };
  }
  if (f.kind === "DUPLICATE") {
    // Which copy stays is a choice: compare them first.
    const [first, ...rest] = paths;
    return { label: "Copy a compare command", text: rest.map((p) => `diff -r ${first} ${p}`).join("\n") };
  }
  if (f.kind === "FORK") {
    const lines = ["known_forks:"];
    for (const p of f.paths) lines.push(`  - path: ${JSON.stringify(p)}`, "    reason: \"why this copy differs\"");
    return { label: "Copy the known_forks lines", text: lines.join("\n") };
  }
  if (f.kind === "PARSE") return { label: "Copy an open command", text: `\${EDITOR:-vi} ${paths[0]}/SKILL.md` };
  return null;
}

// The one next step, in words, with where it is: a loaded skill that makes answers worse comes first (the worst one),
// then the top-ranked catalog finding. measures is the local scorecard, or null on a published site. null when
// nothing needs attention.
export function nextStep(idx, toolId, measures = null) {
  const top = hurtingSkills(idx, toolId, measures)[0] || rankFindings(findingsFor(idx, toolId))[0];
  return top ? findingAdvice(idx, top) : null;
}

// ---------- Skill rows for the list ----------

function referenceInstance(idx, skill) {
  const insts = skill.instances.map((id) => idx.instances.get(id)).filter(Boolean);
  return insts.find((i) => i.variant === skill.reference_variant) || insts[0] || null;
}

export function sharedBy(idx, skill) {
  let most = 0;
  for (const id of skill.instances) {
    const inst = idx.instances.get(id);
    if (inst) most = Math.max(most, toolsReaching(inst).length);
  }
  return most >= 2 ? most : 0;
}

export function skillRows(idx, toolId) {
  const kindsByName = new Map();
  for (const f of findingsFor(idx, toolId)) {
    if (!f.name) continue;
    const kinds = kindsByName.get(f.name) || [];
    if (!kinds.includes(f.kind)) kinds.push(f.kind);
    kindsByName.set(f.name, kinds);
  }
  return idx.catalog.skills
    .filter((s) => toolLoadsSkill(s, toolId))
    .map((s) => {
      const insts = s.instances.map((id) => idx.instances.get(id)).filter(Boolean);
      const ref = referenceInstance(idx, s);
      const placed = insts.flatMap((i) => (i.sources || []).filter((x) => x.in_layout));
      return {
        name: s.name,
        description: ref ? ref.description : s.description || "",
        // On a hub: the joined machines that have it, and whether only they do (no copy here to read or test).
        machines: Array.isArray(s.machines) ? s.machines.slice() : [],
        machineOnly: s.machine_only === true,
        findings: (kindsByName.get(s.name) || []).sort((a, b) => kindRank(a) - kindRank(b)),
        shared: sharedBy(idx, s),
        tools: s.agent_tools.slice(),
        copies: s.instances.length,
        variants: s.variants.length,
        sources: [...new Set(placed.map((x) => x.source))].sort((a, b) => a - b),
        tiers: [...new Set(placed.map((x) => x.tier).filter((t) => typeof t === "string" && t))].sort(),
        bodyTokens: ref ? ref.body_tokens_estimate : 0,
      };
    });
}

export function machinesOf(rows) {
  return [...new Set(rows.flatMap((r) => r.machines || []))].sort();
}

// The skills with a copy on this page's machine: the ones a test, a proposal or a diff can read.
export function skillsWithFiles(idx) {
  return idx.catalog.skills.filter((s) => s.machine_only !== true);
}

export function tiersOf(rows) {
  return [...new Set(rows.flatMap((r) => r.tiers))].sort();
}

export function filterRows(rows, query) {
  const q = { ...emptyQuery(), ...(query || {}) };
  const needle = q.q.trim().toLowerCase();
  const source = q.source ? Number(q.source) : 0;
  return rows.filter(
    (r) =>
      (!needle || r.name.toLowerCase().includes(needle) || (r.description || "").toLowerCase().includes(needle)) &&
      (!source || r.sources.includes(source)) &&
      (!q.tier || r.tiers.includes(q.tier)) &&
      (!q.machine || (r.machines || []).includes(q.machine)) &&
      (!q.finding || (q.finding === "none" ? r.findings.length === 0 : r.findings.includes(q.finding))),
  );
}

export function sortRows(rows, key) {
  const byName = (a, b) => cmp(a.name, b.name);
  const orders = {
    name: byName,
    findings: (a, b) =>
      b.findings.length - a.findings.length ||
      (a.findings.length ? kindRank(a.findings[0]) - kindRank(b.findings[0]) : 0) ||
      byName(a, b),
    copies: (a, b) => b.copies - a.copies || byName(a, b),
    size: (a, b) => b.bodyTokens - a.bodyTokens || byName(a, b),
    tools: (a, b) => b.tools.length - a.tools.length || byName(a, b),
  };
  return rows.slice().sort(orders[Object.hasOwn(orders, key) ? key : "name"]);
}

export function paginate(rows, page, size = PAGE_SIZE) {
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const current = Math.min(Math.max(1, Number(page) || 1), pages);
  return { items: rows.slice((current - 1) * size, current * size), page: current, pages, total: rows.length };
}

// ---------- SKILL.md text ----------

export function splitLines(text) {
  const lines = String(text).split("\n");
  if (lines.length > 0 && lines[lines.length - 1] === "") lines.pop();
  return lines.map((l) => (l.endsWith("\r") ? l.slice(0, -1) : l));
}

// The front matter's extent, read as the catalog reads it: a first line of "---" and the next "---" line.
// Returns { end, body } where lines 0..end are the front matter (end is -1 when there is none) and body counts
// the lines after it.
export function splitFrontmatter(lines) {
  if (lines.length === 0 || lines[0].trim() !== "---") return { end: -1, body: lines.length };
  for (let i = 1; i < lines.length; i += 1) {
    if (lines[i].trim() === "---") return { end: i, body: lines.length - i - 1 };
  }
  return { end: -1, body: lines.length };
}

export function estimateTokens(bytes) {
  return Math.ceil(Math.max(0, Number(bytes) || 0) / 4);
}

export function formatValue(value) {
  if (typeof value === "string") return value;
  if (Array.isArray(value) && value.every((v) => typeof v === "string")) return value.join(", ");
  return JSON.stringify(value);
}

// ---------- Diffs ----------

export function diffRows(lines) {
  return (lines || []).map((text, i) => {
    let kind = "ctx";
    if (i < 2 && (text.startsWith("--- ") || text.startsWith("+++ "))) kind = "meta";
    else if (text.startsWith("@@")) kind = "hunk";
    else if (text.startsWith("+")) kind = "add";
    else if (text.startsWith("-")) kind = "del";
    else if (text.startsWith("\\")) kind = "meta";
    return { kind, text };
  });
}

export function diffStats(file) {
  let adds = 0;
  let dels = 0;
  for (const row of diffRows(file.lines)) {
    if (row.kind === "add") adds += 1;
    else if (row.kind === "del") dels += 1;
  }
  return { adds, dels };
}

// ---------- Bundle files the page may fetch ----------

export function bundlePath(path) {
  return typeof path === "string" && /^(texts\/[0-9a-f]{64}\.txt|diffs\/[0-9a-f]{32}\.json)$/.test(path) ? path : null;
}

export function formatTime(iso) {
  const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/.exec(String(iso || ""));
  return m ? `${m[1]} ${m[2]} UTC` : String(iso || "");
}

// "just now", "5 min ago", "2 h ago", "yesterday", "3 days ago"; past a week, the date itself. now and iso are compared
// as instants, so the words hold in any time zone. "" when iso is not a time.
export function relativeTime(iso, now = Date.now()) {
  const t = Date.parse(String(iso || ""));
  if (!Number.isFinite(t)) return "";
  const s = Math.round((Number(now) - t) / 1000);
  if (s < 0) return formatTime(iso);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  const days = Math.floor(s / 86400);
  if (days === 1) return "yesterday";
  if (days < 7) return `${days} days ago`;
  return formatTime(iso);
}

// How a joined machine is doing, from when the hub last heard from it (its background job checks in every 5 minutes):
// live within two rounds and a little, silent for up to a day, then stale; never when it never checked in.
export const LIVE_SECONDS = 12 * 60;
export function machineLiveness(machine, now = Date.now()) {
  // The later of the two: a push with events moves last_push, an empty check-in moves last_seen.
  const times = machine ? [machine.last_seen, machine.last_push].map((v) => Date.parse(String(v || ""))).filter(Number.isFinite) : [];
  if (!times.length) return { state: "never", label: "never checked in" };
  const t = Math.max(...times);
  const seen = new Date(t).toISOString();
  const s = (Number(now) - t) / 1000;
  const ago = relativeTime(seen, now);
  if (s <= LIVE_SECONDS) return { state: "live", label: `live, seen ${ago}` };
  if (s <= 86400) return { state: "silent", label: `silent, seen ${ago}` };
  return { state: "stale", label: `stale, seen ${ago}` };
}

// The address a page is served on is this machine only when its host name is a loopback name or address.
export function isLoopbackHost(hostname) {
  const h = String(hostname || "").toLowerCase().replace(/^\[|\]$/g, "");
  return h === "localhost" || h === "::1" || /^127(\.\d{1,3}){3}$/.test(h);
}

// Plain http on an address other than this machine's: the page and its password cross the network unencrypted.
export function exposedOverHttp(loc) {
  return Boolean(loc) && loc.protocol === "http:" && !isLoopbackHost(loc.hostname);
}

// The agent-tool picker's sub-line for one tool: its skill count, and "usage recorded" only when the local scorecard
// counted use events from that tool. measures is null on a published site, which then says nothing about usage.
export function toolSubline(idx, toolId, measures) {
  const n = idx.catalog.skills.filter((s) => toolLoadsSkill(s, toolId)).length;
  const runs = measures && measures.sources && measures.sources.by_tool ? own(measures.sources.by_tool, toolId) : undefined;
  return typeof runs === "number" && runs > 0 ? `${countOf(n, "skill")} · usage recorded` : countOf(n, "skill");
}

// A moment for people: relative when it is recent ("just now", "5 minutes ago", "today, 1:00 AM", "yesterday,
// 1:00 AM", "2 days ago"), else the date, in the reader's time zone; exact is the full UTC time for a title. now, the
// locale and the time zone are arguments so the tests pin them; the page passes the browser's own.
export function whenText(iso, now = new Date(), { locale = undefined, timeZone = undefined } = {}) {
  const exact = formatTime(iso);
  const at = new Date(String(iso || ""));
  if (!iso || Number.isNaN(at.getTime())) return { text: exact || "-", exact };
  const opts = timeZone ? { timeZone } : {};
  const clock = new Intl.DateTimeFormat(locale, { ...opts, hour: "numeric", minute: "2-digit" }).format(at);
  const ymd = (d) => {
    const parts = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { ...opts, year: "numeric", month: "2-digit", day: "2-digit" })
      .formatToParts(d).map((p) => [p.type, p.value]));
    return Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day));
  };
  const seconds = (now.getTime() - at.getTime()) / 1000;
  const days = Math.round((ymd(now) - ymd(at)) / 86400000);
  let text;
  if (seconds < -60) text = new Intl.DateTimeFormat(locale, { ...opts, dateStyle: "medium", timeStyle: "short" }).format(at);
  else if (seconds < 60) text = "just now";
  else if (seconds < 3600) text = `${countOf(Math.floor(seconds / 60), "minute")} ago`;
  else if (days === 0) text = `today, ${clock}`;
  else if (days === 1) text = `yesterday, ${clock}`;
  else if (days < 7) text = `${countOf(days, "day")} ago`;
  else text = new Intl.DateTimeFormat(locale, { ...opts, dateStyle: "medium" }).format(at);
  return { text, exact };
}

// ---------- Eval records (the local view only: bundle.measures.evals, made by evaluate.ui_record) ----------

export const MIN_PROMPTS = 20; // ADR 0006
export const MIN_K = 3; // ADR 0006
export const MAX_INFRA_SHARE = 0.1; // evaluate.MAX_INFRA_SHARE

// The verdict's family, for its colour and its word: blue helps, orange hurts, grey no detectable effect, and the
// states that give no verdict at all.
export function verdictKind(verdict) {
  if (verdict === "helps" || verdict === "better") return "helps";
  if (verdict === "hurts" || verdict === "worse") return "hurts";
  if (verdict === "no detectable effect") return "none";
  return "noverdict";
}

export function decisionKind(decision) {
  const d = String(decision || "");
  if (d === "accept") return "helps";
  if (d.startsWith("reject")) return "hurts";
  return "noverdict";
}

export function evalRecords(bundle) {
  const m = bundle && bundle.measures;
  return m && Array.isArray(m.evals) ? m.evals : null;
}

export function findRecord(bundle, name, id) {
  return (evalRecords(bundle) || []).find((r) => r.skill === name && r.id === id) || null;
}

// The filter chips of the Evals list, and the records each one keeps. Helps, Hurts and No verdict are with/without
// results by their state; New versions is every new-version test. A with/without result of no detectable effect shows
// under All only.
export const EVAL_FILTERS = [["all", "All"], ["helps", "Helps"], ["hurts", "Hurts"], ["noverdict", "No verdict"],
  ["new", "New versions"]];
const EVAL_FILTER_KEYS = new Set(EVAL_FILTERS.map(([key]) => key));

export function filterRecords(records, show) {
  const list = records || [];
  if (show === "new") return list.filter((r) => r.kind === "new-version");
  if (show === "helps" || show === "hurts" || show === "noverdict") {
    return list.filter((r) => r.kind !== "new-version" && recordState(r).kind === show);
  }
  return list.slice();
}

// The headline of a with/without record: its verdict, or why there is none.
export function recordState(rec) {
  if (rec.kind === "new-version") {
    const d = rec.result.decision || "";
    return { kind: decisionKind(d), word: d.split(":")[0] || "no decision", why: d.includes(":") ? d.slice(d.indexOf(":") + 1).trim() : "" };
  }
  const v = rec.result.verdict;
  if (v === "not loaded") return { kind: "noverdict", word: "not loaded", why: "the agent never loaded the skill, so both arms ran the same agent" };
  if (rec.result.reportable === false) {
    return { kind: "noverdict", word: "not reportable", why: (rec.result.not_reportable_because || []).join("; ") };
  }
  return { kind: verdictKind(v), word: v || "no verdict", why: "" };
}

// How many catalogued skills each verdict covers, from the latest with/without result of each.
export function verdictCounts(measures, names) {
  const out = new Map([["helps", 0], ["hurts", 0], ["none", 0], ["noverdict", 0], ["unmeasured", 0]]);
  for (const name of names) {
    const cell = measures ? own(measures.skills, name) : null;
    const ww = cell ? cell.with_without : null;
    const kind = !ww ? "unmeasured" : ww.verdict === "not loaded" || !ww.reportable ? "noverdict" : verdictKind(ww.verdict);
    out.set(kind, out.get(kind) + 1);
  }
  return Object.fromEntries(out);
}

function sum(values) {
  let total = null;
  for (const v of values) if (typeof v === "number") total = (total || 0) + v;
  return total;
}

function share(n, d) {
  return typeof n === "number" && typeof d === "number" && d > 0 ? n / d : null;
}

// A judge check against a person's labels, in words: how often the judge picked what the person picked, with its 95%
// interval, and how often it picked the other answer outright. Null when there is no check.
export function labelsText(c) {
  if (!c || typeof c.pairs !== "number" || typeof c.agree !== "number" || !c.pairs) return null;
  const pct = (x) => `${Math.round(x * 100)}%`;
  const who = c.labeler === "model" ? `${c.labeler_model || "a model"} (a model, not a person)` : "a person";
  let text = `agreed with ${who} on ${c.agree} of ${countOf(c.pairs, "pair")}`;
  if (typeof c.rate === "number") text += ` (${pct(c.rate)}`
    + (Array.isArray(c.interval) ? `, 95% interval ${pct(c.interval[0])} to ${pct(c.interval[1])})` : ")");
  if (typeof c.opposite === "number" && typeof c.both_picked === "number") {
    text += `; picked the other answer on ${c.opposite} of ${c.both_picked} where both picked one`;
  }
  if (!c.enough) text += "; too few pairs to lean on";
  return text;
}

// Each check behind a result, in words: ok, fail, info (said, not judged) or unchecked (not built or not recorded).
export function trustChecks(rec) {
  const checks = [];
  const add = (state, label, detail) => checks.push({ state, label, detail });
  const main = rec.kind === "new-version" ? rec.comparisons.candidate_vs_current : rec.comparisons.vs_without;
  const k = rec.method.k;
  const prompts = main ? main.prompts : null;
  const minPrompts = rec.method.min_prompts || MIN_PROMPTS;
  if (typeof prompts === "number" && typeof k === "number") {
    add(prompts >= minPrompts && k >= MIN_K ? "ok" : "fail", "Enough data",
      `${countOf(prompts, "prompt")}, k = ${k} (needs ${minPrompts} and ${MIN_K})`);
  } else add("unchecked", "Enough data", "not recorded");
  const arms = Object.entries(rec.arms || {});
  const loaded = arms.map(([arm, a]) => {
    const tries = typeof a.attempts === "number";
    if (typeof a.activated_attempts === "number" && tries) return `${arm} ${a.activated_attempts} of ${countOf(a.attempts, "attempt")}`;
    return tries ? `${arm}: ${countOf(a.attempts, "attempt")}, loads not recorded` : `${arm} not recorded`;
  }).join(" · ");
  if (rec.kind === "new-version") {
    const ok = arms.length > 0 && arms.every(([, a]) => (a.activated_attempts || 0) > 0);
    add(ok ? "ok" : "fail", "Both versions loaded the skill", loaded || "not recorded");
  } else {
    const w = (rec.arms || {}).with;
    add(w && (w.activated_attempts || 0) > 0 ? "ok" : "fail", "Skill loaded", loaded || "not recorded");
  }
  const jc = rec.judge_check;
  if (jc && jc.passed !== null && jc.passed !== undefined) {
    add(jc.passed ? "ok" : "fail", "Judge canaries", typeof jc.canary_wins === "number" && typeof jc.pairs === "number"
      ? `preferred ${jc.canary_wins} of ${countOf(jc.pairs, "canary pair")}` : "passed or failed, counts not recorded");
  } else add("unchecked", "Judge canaries", "not recorded");
  if (main && typeof main.swap_agreement === "number") {
    add("info", "Swap agreement", `${Math.round(main.swap_agreement * 100)}% of pairs judged the same in both orders`);
  } else add("unchecked", "Swap agreement", "not recorded");
  const leaks = sum(arms.map(([, a]) => a.spec_leaks));
  add(leaks === null ? "unchecked" : leaks === 0 ? "ok" : "fail", "Spec leaks", leaks === null ? "not recorded" : countOf(leaks, "attempt"));
  const infra = sum(arms.map(([, a]) => a.infra_errors));
  const attempts = sum(arms.map(([, a]) => a.attempts));
  const worst = Math.max(0, ...arms.map(([, a]) => share(a.infra_errors, a.attempts) || 0));
  add(infra === null ? "unchecked" : worst <= MAX_INFRA_SHARE ? "ok" : "fail", "Infrastructure errors",
    infra === null ? "not recorded" : `${infra} of ${countOf(attempts, "attempt")} (limit ${Math.round(MAX_INFRA_SHARE * 100)}% of an arm)`);
  if (main && main.sign_flip_p) {
    const p = Math.min(main.sign_flip_p[0], main.sign_flip_p[1]);
    add("info", "Sign-flip test", `one-sided p = ${p < 0.001 ? "below 0.001" : p.toFixed(3)}`);
  } else add("unchecked", "Sign-flip test", "not recorded");
  if (main && typeof main.length_controlled === "number") {
    add("info", "Length-controlled win rate", `${Math.round(main.length_controlled * 100)}%`);
  } else add("unchecked", "Length-controlled win rate", "not recorded");
  const noAnswer = sum(arms.map(([, a]) => a.no_answer));
  add("info", "No answer, counted as lost", noAnswer === null ? "not recorded" : countOf(noAnswer, "attempt"));
  add(rec.method.sandbox ? "info" : "unchecked", "Sandbox", rec.method.sandbox === "container"
    ? "container: the agent saw a staged copy of the task files"
    : rec.method.sandbox === "host" ? "host: the user's whole file system, with caliper's cheat check alone" : "not recorded");
  add(rec.method.home ? (rec.method.home === "scratch" ? "ok" : "fail") : "unchecked", "Home",
    rec.method.home === "scratch" ? "scratch: none of the user's settings, memory or history reached the run"
      : rec.method.home === "user" ? "the user's own: their settings and history could reach the agent and grader"
        : "not recorded");
  const jl = labelsText(rec.judge_labels);
  add(!rec.judge_labels ? "unchecked" : rec.judge_labels.enough ? "info" : "fail", "Judge against labels",
    jl || "this judge (model and prompt) has not been checked: skill-hall judge-check");
  if (main && main.verdict_note) add("info", "Verdict withdrawn", main.verdict_note);
  return checks;
}

// The interval plot's rows: each comparison's win rate and 95% interval, and the noise band (with against with).
export function intervalRows(rec) {
  const rows = [];
  const label = { vs_without: "vs without", vs_placebo: "vs placebo", candidate_vs_current: "candidate vs in use" };
  for (const [key, c] of Object.entries(rec.comparisons || {})) {
    if (!c) continue;
    rows.push({ key, label: label[key] || key, rate: c.win_rate, interval: c.interval, verdict: c.verdict });
  }
  const noise = rec.noise && rec.noise.interval ? rec.noise : null;
  return { rows, noise: noise ? { rate: noise.win_rate, interval: noise.interval } : null };
}

// Where an interval and its point fall on a track of n cells (each 100/n points wide): the first and last cell of
// the interval and the cell of the point; -1 for a value no run recorded, so nothing is drawn for it.
export function trackCells(interval, rate, n = 50) {
  const cell = (x) => Math.min(n - 1, Math.max(0, Math.floor(x * n)));
  const ok = Array.isArray(interval) && interval.length === 2 && interval.every((x) => typeof x === "number");
  return { lo: ok ? cell(interval[0]) : -1, hi: ok ? cell(interval[1]) : -1, at: typeof rate === "number" ? cell(rate) : -1 };
}

export function pctText(x) {
  return typeof x === "number" ? `${Math.round(x * 100)}%` : "-";
}

// How a skill's runs started, for its Triggers card: the agent picked it (the hook saw the agent's own skill call), a
// person typed its command, or the agent tool does not say (Gemini CLI loads both ways through one call). Typed runs
// are the misses real use can see: the agent did not reach for the skill first. Real use cannot see a miss nobody
// noticed, so the latest with/without test's load rate is the other half: its prompts call for the skill without
// naming it, so each attempt that never loaded it is a missed trigger.
export function triggerSplit(row) {
  const runs = row && typeof row.runs === "number" ? row.runs : 0;
  const by = (row && row.invoked_by) || {};
  const agent = typeof by.model === "number" ? by.model : 0;
  const typed = typeof by.user === "number" ? by.user : 0;
  const unknown = Math.max(0, runs - agent - typed);
  const known = agent + typed;
  const ww = row && row.with_without;
  const rate = ww && typeof ww.activation_rate === "number" ? ww.activation_rate : null;
  return {
    runs, agent, typed, unknown,
    autoShare: known ? agent / known : null,
    test: rate === null ? null : { rate, missedShare: 1 - rate, loaded: ww.activated_attempts, at: ww.evaluated_at },
  };
}

export function rangeText(pair) {
  return pair ? `${Math.round(pair[0] * 100)} to ${Math.round(pair[1] * 100)}%` : "-";
}

// Each prompt's blind score for one comparison: won (above 50%), lost (below) or tied.
export function promptRows(comparison) {
  const rows = ((comparison && comparison.per_prompt) || []).map((p) => ({
    label: p.label,
    score: p.score,
    result: typeof p.score !== "number" ? "-" : p.score > 0.5 ? "won" : p.score < 0.5 ? "lost" : "tied",
  }));
  rows.sort((a, b) => Number(a.label.slice(1)) - Number(b.label.slice(1)));
  const tally = new Map([["won", 0], ["lost", 0], ["tied", 0]]);
  for (const r of rows) if (tally.has(r.result)) tally.set(r.result, tally.get(r.result) + 1);
  // The strip of dots: the highest score first, a prompt with no score last; ties keep the prompt order.
  const score = (r) => (typeof r.score === "number" ? r.score : -1);
  const byScore = rows.slice().sort((a, b) => score(b) - score(a));
  return { rows, byScore, tally: Object.fromEntries(tally) };
}

// The new-version gate's own checks, beyond those every result has.
export function gateChecks(rec) {
  const checks = [];
  const add = (state, label, detail) => checks.push({ state, label, detail });
  const regs = rec.regressions || [];
  add(regs.length ? "fail" : "ok", "Protected regressions", regs.length ? `${regs.length}: ${regs.join(", ")}` : "none");
  const pr = rec.pass_rate || {};
  if (typeof pr.change === "number") {
    const pts = (x) => `${x >= 0 ? "+" : ""}${Math.round(x * 100)}`;
    const low = pr.interval ? `, lower bound ${pts(pr.interval[0])}` : "";
    add(pr.status === "not worse" ? "ok" : "fail", "Pass rate change",
      `${pts(pr.change)} points${low} (needs a lower bound above -${Math.round((pr.margin ?? 0.1) * 100)}): ${pr.status}`);
  } else add("unchecked", "Pass rate change", "caliper graded too few tasks (give tasks expect:)");
  const c = rec.comparisons.candidate_vs_current;
  if (c) add("info", "Judge gain", helpNumbers(c) + (c.verdict ? `: ${c.verdict}` : ": no verdict recorded"));
  const cost = rec.cost || {};
  const ratio = (x) => (typeof x === "number" ? `${x.toFixed(2)}x` : "-");
  add(cost.flag ? "fail" : "info", "Cost against the version in use", `tokens ${ratio(cost.tokens_ratio)}, time ${ratio(cost.wall_ratio)} (flagged above 2x)`);
  const held = rec.held_out || {};
  add(held.ran ? (held.passed ? "ok" : "fail") : "info", "Held-out spec", held.ran
    ? `${held.passed ? "passed" : "failed"}, use ${held.use} of ${held.budget}`
    : `not run${typeof rec.try === "number" ? `; ${tryText(rec.try, rec.method.max_dev_tries ?? 3)}` : ""}`);
  if (rec.candidate_folder) add("info", "Candidate folder", `sha256 ${rec.candidate_folder}...`);
  return checks;
}

// The try count on one spec, against its limit of development tries: past the limit, only held-out prompts can
// confirm the result.
export function tryText(n, limit) {
  return n > limit ? `try ${n}, past the limit of ${limit}: confirm on held-out prompts` : `try ${n} of ${limit} on this spec`;
}

// A word for a shell: left as it is when it holds only safe characters, else in single quotes.
export function shellWord(word) {
  const w = String(word);
  return /^[A-Za-z0-9_./:=@%+,-]+$/.test(w) ? w : `'${w.replace(/'/g, "'\\''")}'`;
}

// The evaluator's command a setup form describes, after the command words the bundle names (bundle.commands). The
// page only builds it; a person runs it.
export function evalCommand(form, command) {
  const f = form || {};
  const lead = Array.isArray(command) && command.length ? command : ["skill-hall", "COMMAND"];
  const words = [...lead, f.spec || "SPEC"];
  if (f.skill) words.push("--skill", f.skill);
  const k = Number.parseInt(f.k, 10);
  if (Number.isFinite(k) && k !== 3) words.push("--k", String(k));
  const judge = judgeOf(f);
  if (judge) words.push("--judge-model", judge);
  if (f.candidate) {
    words.push("--candidate", f.candidateMd || "SKILL.md");
    if (f.heldOut) words.push("--held-out", f.heldOut);
  } else if (f.noPlacebo) words.push("--no-placebo");
  if (f.container) words.push("--container", f.container);
  return words.map((w, i) => (i < lead.length ? w : shellWord(w))).join(" ");
}

// A skill's Lint measure in words: the reference validator's verdict on the skill's reference copy, or the command
// that gives one. A result for another version of the skill says so rather than pass for the version now. A warning (a
// front-matter field the spec does not name) does not keep a skill from passing; the first is shown.
export function lintText(cell, name) {
  const run = `skill-hall lint ${name || "SKILL"}`;
  if (!cell) return `not run yet: ${run}`;
  const warned = cell.warnings ? `, with ${countOf(cell.warnings, "warning")}${cell.first_warning ? `: ${cell.first_warning.replace(/^-\s*/, "")}` : ""}` : "";
  const said = cell.passed ? `passes ${cell.validator}${warned}`
    : `${countOf(cell.problems, "problem")} (${cell.validator})${cell.first ? `: ${cell.first}` : ""}`;
  return cell.current ? said : `${said}, for an earlier version: ${run} again`;
}

// The files a skill's runs read in its own folder, in words: how many runs listed their reads and the most-read
// files with the runs that read each, then the agent tools whose runs carry no list (skill-hall's hooks for them do not
// record reads), named by name(id). null when no run of the skill ended in the window.
export function filesReadText(fr, name = (id) => id) {
  if (!fr) return null;
  const missing = Object.entries(fr.not_recorded || {}).filter(([, n]) => n > 0)
    .map(([id, n]) => `${name(id)} ${n}`).join(", ");
  const gap = missing ? `not recorded for ${missing}` : "";
  if (!fr.runs) return gap ? `${gap[0].toUpperCase()}${gap.slice(1)}: skill-hall records reads from Claude Code only` : null;
  const files = (fr.files || []).map(([path, n]) => `${path} in ${n}`);
  const more = fr.files_total > files.length ? `, and ${countOf(fr.files_total - files.length, "more file")}` : "";
  const read = files.length ? `: ${files.join(", ")}${more}` : ": no file in the skill's folder";
  return `${countOf(fr.runs, "run")} listed ${fr.runs === 1 ? "its" : "their"} reads${read}${gap ? `; ${gap}` : ""}`;
}

// A skill's Scan measure in words: the findings of the scanners that ran on its reference copy, the scanners that did
// not run, and the command when there is no result; a result for another version of the skill says so.
export function scanText(cell, name) {
  const run = `skill-hall scan ${name || "SKILL"}`;
  if (!cell) return `not run yet: ${run}`;
  const by = (cell.ran || []).join(", ") || "no scanner";
  const said = cell.findings
    ? `${countOf(cell.findings, "finding")} (${by})${cell.first ? `: ${cell.first}` : ""}`
    : `nothing found by ${by}`;
  const missing = (cell.not_run || []).length ? `; not run: ${cell.not_run.join(", ")}` : "";
  return cell.current ? `${said}${missing}` : `${said}${missing}, for an earlier version: ${run} again`;
}

// The model the evaluator judges with when no --judge-model is given (evaluate.DEFAULT_JUDGE_MODEL).
export const DEFAULT_JUDGE_MODEL = "claude-opus-5-5";

// The judge choices of the setup form. "calibrated" (the one chosen first) passes no --judge-model, so the judge runs
// on DEFAULT_JUDGE_MODEL, the model it was calibrated on; "other" asks for a model id typed beside it; sonnet, opus and
// haiku are Claude Code's model aliases, which the evaluator passes to `claude --model`; "default" passes
// `--judge-model default`, so the judge runs on Claude Code's default model, which may be the agent's own.
export const JUDGE_CHOICES = [
  ["calibrated", `${DEFAULT_JUDGE_MODEL} (calibrated, recommended)`],
  ["other", "Another model (name it)"],
  ["sonnet", "sonnet (Claude Code alias)"],
  ["opus", "opus (Claude Code alias)"],
  ["haiku", "haiku (Claude Code alias)"],
  ["default", "Claude Code's default model"],
];
export const JUDGE_PLACEHOLDER = "MODEL";

// The --judge-model value a form gives: none for "calibrated" (the evaluator's own default), the typed model id for
// "other" (MODEL until one is typed, so the command never looks complete when it is not), the alias, or "default"
// for Claude Code's default model. A form with no judgePick (older callers) gives its judge as it is.
export function judgeOf(form) {
  const f = form || {};
  if (f.judgePick === undefined) return f.judge || "";
  if (f.judgePick === "calibrated") return "";
  if (f.judgePick === "other") return f.judge || JUDGE_PLACEHOLDER;
  return JUDGE_CHOICES.some(([key]) => key === f.judgePick) ? f.judgePick : "";
}

// What the setup form warns about before a run: settings whose result could not be reported. known, when given, is
// the catalog's skill names: a skill not among them is named in a warning (the form still builds the command).
export function setupWarnings(form, known = null) {
  const out = [];
  const k = Number.parseInt(form.k, 10);
  if (!Number.isFinite(k) || k < MIN_K) out.push(`k under ${MIN_K}: the result will not be reportable.`);
  if (form.judgePick === "other" && !form.judge) {
    out.push(`Name the judge model: ${JUDGE_PLACEHOLDER} in the command is a placeholder for a model other than the agent's.`);
  } else if (judgeOf(form) === "default") {
    out.push("Claude Code's default model may be the agent's own, and the judge was calibrated on another: pick the calibrated judge unless you mean to test this one.");
  }
  if (form.skill && Array.isArray(known) && !known.includes(form.skill)) {
    out.push(`No skill named ${form.skill} in this catalog: check the name, or the spec's own skill list.`);
  }
  if (!form.container) out.push("No container: the agent can reach your whole home folder, and only caliper's cheat check guards the spec.");
  if (!form.spec) out.push("No spec named: write the path of the caliper spec file.");
  return out;
}

// Skills per tier, from where each copy sits in a source laid out by tiers.
export function tierCounts(idx) {
  const counts = new Map();
  for (const skill of idx.catalog.skills) {
    const tiers = new Set();
    for (const id of skill.instances) {
      const inst = idx.instances.get(id);
      for (const s of (inst && inst.sources) || []) if (s.in_layout && typeof s.tier === "string" && s.tier) tiers.add(s.tier);
    }
    for (const t of tiers) counts.set(t, (counts.get(t) || 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => cmp(a[0], b[0]));
}

// ---------- Leading with the verdict ----------

export const HELP_WORDS = { helps: "helps", hurts: "hurts", none: "no effect", noverdict: "no verdict", untested: "no test" };

// A skill's with/without cell (bundle.measures.skills[name].with_without) as one chip: helps, hurts, no effect, no
// verdict (the agent never loaded it, or the run is not reportable) or no test (never evaluated). Only a reportable
// result helps or hurts.
export function helpState(cell) {
  if (!cell) return { kind: "untested", word: HELP_WORDS.untested };
  if (cell.verdict === "not loaded" || cell.reportable !== true) return { kind: "noverdict", word: HELP_WORDS.noverdict };
  const kind = verdictKind(cell.verdict);
  return { kind, word: HELP_WORDS[kind] };
}

// The numbers behind the chip on one line: "40% win · 29 to 51% · 20 prompts". A value no run recorded is left out
// and said in words ("no win rate"), never written as a bare "-" inside the sentence; nothing at all reads
// "no numbers recorded".
export function helpNumbers(cell) {
  if (!cell) return "";
  const rate = typeof cell.win_rate === "number";
  const span = Array.isArray(cell.interval) && cell.interval.length === 2;
  const n = typeof cell.prompts === "number";
  if (!rate && !span && !n) return "no numbers recorded";
  return [rate ? `${pctText(cell.win_rate)} win` : "no win rate", span ? rangeText(cell.interval) : null,
    n ? countOf(cell.prompts, "prompt") : "prompts not recorded"].filter(Boolean).join(" · ");
}

export const SCORE_FILTERS = [["all", "All"], ["hurts", "Hurts"], ["untested", "No test"]];

// The scorecard's rows, each with its chip: a skill that hurts first (the lowest win rate first), then by runs, cost
// and name. filter is one of SCORE_FILTERS.
export function scorecardRows(rows, filter = "all") {
  const hurts = (r) => (r.help.kind === "hurts" ? 1 : 0);
  const rate = (r) => (r.with_without && typeof r.with_without.win_rate === "number" ? r.with_without.win_rate : 1);
  return rows.map((r) => ({ ...r, help: helpState(r.with_without) }))
    .filter((r) => (filter === "hurts" ? r.help.kind === "hurts" : filter === "untested" ? r.help.kind === "untested" : true))
    .sort((a, b) => hurts(b) - hurts(a) || (hurts(a) ? rate(a) - rate(b) : 0)
      || (b.runs || 0) - (a.runs || 0) || (b.cost_usd || 0) - (a.cost_usd || 0) || cmp(a.name, b.name));
}

// Skills an agent tool loads (the one chosen, or any) whose with/without result says they make answers worse, the
// lowest win rate first, each shaped like a catalog finding of kind HURTS so the overview can list it with the rest.
export function hurtingSkills(idx, toolId, measures) {
  if (!measures) return [];
  const out = [];
  for (const skill of idx.catalog.skills) {
    const tools = toolId ? skill.agent_tools.filter((t) => t === toolId) : skill.agent_tools.slice();
    if (tools.length === 0) continue;
    const cell = (own(measures.skills, skill.name) || {}).with_without;
    if (helpState(cell).kind !== "hurts") continue;
    const paths = skill.instances.map((id) => idx.instances.get(id))
      .filter((inst) => inst && tools.some((t) => loadedBy(inst, t))).map((inst) => inst.path);
    const placebo = verdictKind(cell.vs_placebo) === "hurts" ? ", and against the placebo too" : "";
    out.push({
      kind: "HURTS", name: skill.name, agent_tools: tools, paths, cell,
      message: `Answers were worse with ${skill.name} in its with/without test (${helpNumbers(cell)})${placebo}`,
    });
  }
  const rate = (f) => (typeof f.cell.win_rate === "number" ? f.cell.win_rate : 1);
  return out.sort((a, b) => rate(a) - rate(b) || cmp(a.name, b.name));
}

// The latest with/without record of a skill, newest first as the bundle lists them; null when none.
export function latestHelpRecord(bundle, name) {
  const records = evalRecords(bundle) || [];
  return records.find((r) => r.skill === name && r.kind !== "new-version") || null;
}

// ---------- An empty catalog ----------

// The check word for people: with no skill found there is nothing to check, which is not a pass.
// The top bar's check in words: the catalog's pass or fail is said as what it means.
export function checkWord(summary) {
  if (summary && summary.skills === 0) return "nothing to check";
  return summary.check === "pass" ? "all clear" : summary.check === "fail" ? "needs attention" : summary.check;
}

export const SOURCE_SNIPPET = "sources:\n  - ~/team-skills/skills";

// Where the scan looked, for the first-run state: each source and each agent tool's folder (once each, home
// written as ~ by the catalog) with what was found there, and the configuration file.
export function searchedFolders(catalog) {
  const seen = new Set();
  const folders = [];
  const add = (path, what) => {
    if (seen.has(path)) return;
    seen.add(path);
    folders.push({ path, what });
  };
  for (const s of catalog.sources) {
    add(s.path, s.exists === false ? "not on this machine" : s.skills ? countOf(s.skills, "skill") : "empty");
  }
  for (const t of catalog.agent_tools) {
    for (const f of t.folders || []) {
      const what = f.exists ? "empty" : "not on this machine";
      add(f.path, f.role === "synced" ? `${what} (where Claude Code keeps skills from a claude.ai account)` : what);
    }
  }
  const cfg = catalog.config || {};
  const config = {
    path: cfg.path,
    what: !cfg.found ? "no configuration file yet" : catalog.sources.length === 0 ? "no sources listed" : `${countOf(catalog.sources.length, "source")} listed`,
  };
  return { folders, config };
}

// ---------- Settings: what the configuration file says (bundle.settings, the local view only) ----------

export const SETTINGS_SECTIONS = [
  ["sources", "Sources"], ["ignore", "Ignore list"], ["forks", "Known forks"], ["agents", "Agent tool folders"],
  ["machines", "Machines"], ["access", "Page access"], ["accounts", "Accounts"], ["other", "Usage and checks"],
  ["start", "Get started"],
];

// The roles an account may have, least first, with what each may do (server.py ROLES).
export const ROLES = [
  ["reader", "Reader", "reads the page"],
  ["editor", "Editor", "also rescans, runs evaluations and adds skills and sources"],
  ["admin", "Admin", "also manages accounts and the hub's machines"],
];

// An invite or reset link in the address (#invite=CODE, #reset=CODE), which the sign-in page takes. The page itself
// only shows it to a browser that is already signed in, so it can say to sign out first.
export function accountLink(hash) {
  const m = /^#(invite|reset)=([0-9a-f]{32})$/.exec(String(hash || ""));
  return m ? { kind: m[1], code: m[2] } : null;
}

// Whether the page is open at an address only this machine reaches (a link made there works nowhere else).
export function loopbackHost(hostname) {
  const h = String(hostname || "").toLowerCase().replace(/^\[|\]$/g, "");
  return h === "localhost" || h === "::1" || /^127\./.test(h);
}

// The whole address of an invite or reset link the server answered as /#invite=CODE: this page's origin and path.
export function linkAddress(location, link) {
  const path = String(location.pathname || "/").replace(/[^/]*$/, "");
  return `${location.origin}${path}${String(link).replace(/^\//, "")}`;
}

// A YAML scalar: plain when it holds only characters that read back as the same string, else double-quoted (a JSON
// string is a valid YAML double-quoted scalar).
export function yamlScalar(value) {
  const v = String(value);
  const plain = /^[A-Za-z0-9_~./@+-][A-Za-z0-9_~./@+ -]*$/.test(v) && !/ $/.test(v)
    && !/^(true|false|yes|no|y|n|on|off|null|~)$/i.test(v)
    && !/^[-+]?(\d[\d_]*\.?[\d_]*|\.\d+)(e[-+]?\d+)?$/i.test(v) // a number, which YAML reads as one
    && !/^(0[xob]|[-+]?\.(inf|nan)$|\d{4}-\d\d-\d\d)/i.test(v);
  return plain ? v : JSON.stringify(v);
}

function yamlList(key, items) {
  if (items.length === 0) return `${key}: []`;
  return [`${key}:`, ...items].join("\n");
}

export function sourceItem(source) {
  return source.layout && source.layout !== "flat"
    ? `  - path: ${yamlScalar(source.path)}\n    layout: ${yamlScalar(source.layout)}`
    : `  - ${yamlScalar(source.path)}`;
}

// The sources: block as the file has it, or with one entry left out (the change that removes it).
export function sourcesYaml(sources, without = -1) {
  return yamlList("sources", (sources || []).filter((_, i) => i !== without).map(sourceItem));
}

export function ignoreYaml(patterns, without = -1) {
  return yamlList("ignore", (patterns || []).filter((_, i) => i !== without).map((p) => `  - ${yamlScalar(p)}`));
}

export function forksYaml(forks, without = -1) {
  return yamlList("known_forks", (forks || []).filter((_, i) => i !== without)
    .map((f) => `  - path: ${yamlScalar(f.path)}\n    reason: ${yamlScalar(f.reason)}`));
}

// One agent tool's entry under agents:, as it would read with enabled (and the folders, when the file replaces them).
export function agentYaml(id, entry) {
  const lines = ["agents:", `  ${id}:`];
  if (entry.enabled === false) lines.push("    enabled: false");
  if (Array.isArray(entry.folders)) {
    lines.push(entry.folders.length ? "    folders:" : "    folders: []", ...entry.folders.map((f) => `      - ${yamlScalar(f)}`));
  }
  return lines.length === 2 ? `agents:\n  ${id}: {}` : lines.join("\n");
}

export function uiYaml(ui) {
  const host = ui && ui.host ? `\n  host: ${yamlScalar(ui.host)}` : "";
  const port = ui && ui.port !== null && ui.port !== undefined ? `\n  port: ${String(ui.port)}` : "";
  return host || port ? `ui:${host}${port}` : "ui: {}";
}

// The `skill-hall config` command for a key the command line can set.
export const CONFIG_CLI_KEYS = new Set(["ui.host", "ui.port", "ui.public_url", "usage.window_days", "hub.send_snags", "hub.send_skills", "hub.send_skill_files", "hub.receive_skills"]);

// The windows usage.window_days accepts: how many days of use the Overview, the skills' measures and the scorecard count.
export const USAGE_WINDOWS = [30, 60, 90, 180];

export function configCommand(key, value) {
  if (!CONFIG_CLI_KEYS.has(key)) return null;
  return value === null || value === undefined || value === ""
    ? `skill-hall config unset ${key}` : `skill-hall config set ${key} ${shellWord(value)}`;
}

// ---------- One skill's page ----------

// The four numbers at the top of a skill's page. measures is the local scorecard, or null on a published site (which
// then shows Size alone, with one note that use, cost and results are measured on the machine itself). A value no
// run recorded is "-", never 0: runs are "-" when no usage event was read at all.
export function skillTiles(measures, name, reference) {
  const size = reference
    ? { key: "size", label: "Size", value: reference.not_counted ? "-" : `~${reference.body_tokens_estimate} tokens`,
      sub: reference.not_counted ? "not counted: a link out of the skill's folder" : `body, an estimate; ${countOf(reference.files, "file")}` }
    : { key: "size", label: "Size", value: "-", sub: "no copy to measure" };
  if (!measures) return { tiles: [size], measured: false };
  const row = own(measures.skills, name) || null;
  const help = helpState(row ? row.with_without : null);
  const ww = row ? row.with_without : null;
  const usage = measures.sources && typeof measures.sources.usage_events === "number" ? measures.sources.usage_events : null;
  const runs = row && typeof row.runs === "number" && usage !== 0 ? row.runs : null;
  const cost = row && typeof row.cost_usd === "number" ? row.cost_usd : null;
  return {
    measured: true,
    tiles: [
      { key: "help", label: "Does it help?", kind: help.kind, word: help.word,
        value: ww ? pctText(ww.win_rate) : "-", sub: ww ? `${rangeText(ww.interval)} · ${typeof ww.prompts === "number" ? countOf(ww.prompts, "prompt") : "- prompts"}` : "no with/without test yet" },
      { key: "runs", label: `Runs, ${measures.days} days`, value: runs === null ? "-" : String(runs),
        sub: runs === null ? "no usage recorded" : row.last_used ? `last ${formatTime(row.last_used)}` : "not used" },
      { key: "cost", label: "Cost", value: moneyText(cost),
        sub: cost === null ? "not measured" : `${moneyText(row.cost_per_run_usd)} a run, ${measures.days} days` },
      size,
    ],
  };
}

export function moneyText(x) {
  if (typeof x !== "number") return "-";
  return "$" + (x >= 0.01 || x === 0 ? x.toFixed(2) : x.toFixed(4));
}

// The sentence for a skill that makes answers worse: from the per-prompt tally of its latest with/without record when
// there is one ("in 13 of 20 prompts"), else from the win rate of its scorecard cell.
export function hurtSentence(cell, record) {
  const rows = record ? promptRows(record.comparisons && record.comparisons.vs_without) : null;
  if (rows && rows.rows.length) {
    return `Answers were worse with this skill in ${rows.tally.lost} of ${countOf(rows.rows.length, "prompt")}: `
      + `the blind judge preferred the answer without it (${helpNumbers(cell)}).`;
  }
  return `Answers were worse with this skill: the blind judge preferred the answer without it (${helpNumbers(cell)}).`;
}

// Everything to act on for one skill, the worst first: a loaded skill that hurts, then its catalog findings ranked.
export function skillActions(idx, toolId, measures, name) {
  return [...hurtingSkills(idx, toolId, measures).filter((f) => f.name === name),
    ...rankFindings(findingsFor(idx, toolId).filter((f) => f.name === name))];
}

// The lines to add to the configuration to register one copy as a known fork; the page cannot write the file.
export function knownForkSnippet(path) {
  const p = /^[~/A-Za-z0-9._@+-][A-Za-z0-9._@+/~-]*$/.test(String(path)) ? String(path) : JSON.stringify(String(path));
  return `known_forks:\n  - path: ${p}\n    reason: why this copy is meant to differ`;
}

// ---------- Trends: weekly series from bundle.measures.trends (scorecard.build_trends) ----------

// The ranges the Trends page offers, in weeks; the data holds the longest. Rising and fading always compare the last
// four weeks with the four before.
export const TREND_RANGES = [[4, "4 weeks"], [12, "12 weeks"], [26, "26 weeks"]];
export const TREND_DEFAULT = 12;
// A model's name as skill-hall collect keeps it (collect.py _MODEL_CHARS, at most 100 characters).
export const MODEL_NAME = /^[A-Za-z0-9.\-_:@/[\]]{1,100}$/;

// The trends as seen for one model: its own run series in place of the all-models ones, or null when the data holds
// no run of that model. Only runs whose session has a cost event naming a model are split by model.
export function trendsForModel(trends, model) {
  const by = ((trends || {}).models || {}).by_model || {};
  const one = model ? own(by, model) : null;
  if (!one) return null;
  return { ...trends, runs: one.runs || {}, other_runs: one.other_runs || [] };
}

// What the model picker says about runs it cannot place: the agent tools whose runs carry no model, most first.
export function modelGaps(trends) {
  const models = (trends || {}).models || {};
  const known = Object.values(models.by_model || {}).reduce((a, v) => a + (v.total || 0), 0);
  const missing = Object.entries(models.no_model || {}).filter(([, n]) => n > 0)
    .sort((a, b) => b[1] - a[1] || cmp(a[0], b[0]));
  return { known, unknown: missing.reduce((a, [, n]) => a + n, 0), tools: missing };
}
export const TREND_KINDS = [["helps", "helps"], ["none", "no detectable effect"], ["hurts", "hurts"],
  ["noverdict", "no verdict"], ["untested", "not tested"]];

function lastN(values, n) {
  return Array.isArray(values) ? values.slice(-n) : [];
}

// "2026-W07" as "W07"; the week still under way gets " so far".
export function weekLabel(week, partial) {
  const short = String(week || "").replace(/^\d{4}-/, "");
  return week === partial ? `${short} so far` : short;
}

// The skills a trend chart counts: every catalogued skill, or those the chosen agent tool loads.
export function trendNames(idx, toolId) {
  return new Set([...idx.skills.values()].filter((s) => toolLoadsSkill(s, toolId)).map((s) => s.name));
}

// Each week's runs, split by the latest with/without verdict of the skill that ran (helpState's kinds). The verdict is
// the one the skill has now, applied to every week: a skill tested last week counts as tested in March too.
export function runsByVerdict(trends, measures, names, n) {
  const keys = ["helps", "none", "hurts", "noverdict", "untested", "total"];
  let rows = lastN(trends.weeks, n).map((w) => ({ week: w.week, start: w.start, helps: 0, none: 0, hurts: 0, noverdict: 0, untested: 0, total: 0 }));
  for (const [name, runs] of Object.entries(trends.runs || {})) {
    if (!names.has(name)) continue;
    const cell = measures ? own(measures.skills, name) : null;
    const kind = helpState(cell ? cell.with_without : null).kind;
    const counts = lastN(runs, n);
    rows = rows.map((row, i) => {
      const count = typeof counts[i] === "number" ? counts[i] : 0;
      return { ...row, [kind]: row[kind] + count, total: row.total + count };
    });
  }
  const totals = Object.fromEntries(keys.map((k) => [k, rows.reduce((a, r) => a + r[k], 0)]));
  return { rows, totals };
}

// Runs of the same skills in the n weeks before the range, or null when the data does not reach back that far.
export function runsBefore(trends, names, n) {
  const all = (trends.weeks || []).length;
  if (all < 2 * n) return null;
  let total = 0;
  for (const [name, runs] of Object.entries(trends.runs || {})) {
    if (!names.has(name)) continue;
    for (const count of runs.slice(all - 2 * n, all - n)) total += typeof count === "number" ? count : 0;
  }
  return total;
}

// How many of `units` steps of a column each value takes, the column's whole height standing for max: the total is
// rounded once and shared out by largest remainder, so the parts add up to the drawn total, and a value above zero
// gets a step when the column has one to give.
export function columnUnits(values, max, units = 40) {
  const total = values.reduce((a, v) => a + (v > 0 ? v : 0), 0);
  if (!(max > 0) || total === 0) return values.map(() => 0);
  const height = Math.max(1, Math.min(units, Math.round((total / max) * units)));
  const exact = values.map((v) => (v > 0 ? (v / total) * height : 0));
  let out = exact.map(Math.floor);
  let left = height - out.reduce((a, v) => a + v, 0);
  const order = exact.map((x, i) => [x - Math.floor(x), i]).sort((a, b) => b[0] - a[0]);
  const bump = (at, by) => { out = out.map((v, j) => (j === at ? v + by : v)); };
  for (const [, i] of order) {
    if (left <= 0) break;
    if (values[i] > 0) { bump(i, 1); left -= 1; }
  }
  // A part above zero with no step takes one from the largest, while that one keeps at least one.
  values.forEach((v, i) => {
    if (v > 0 && out[i] === 0) {
      const big = out.indexOf(Math.max(...out));
      if (out[big] > 1) { bump(big, -1); bump(i, 1); }
    }
  });
  return out;
}

// A heat-map cell's shade: 0 none, then 1, 2 to 4, 5 to 9, 10 to 19 and 20 or more runs a week.
export const HEAT_STEPS = [[0, "none"], [1, "1"], [2, "2 to 4"], [5, "5 to 9"], [10, "10 to 19"], [20, "20 or more"]];
export function heatLevel(count) {
  let level = 0;
  HEAT_STEPS.forEach(([from], i) => { if (count >= from) level = i; });
  return count > 0 ? level : 0;
}

// One row per skill that ran in the range, most runs first: its weekly runs in the range, its total, and the last four
// weeks against the four before (over the whole data, whatever the range).
export function skillTrendRows(trends, names, n) {
  const rows = [];
  for (const [name, runs] of Object.entries(trends.runs || {})) {
    if (!names.has(name)) continue;
    const shown = lastN(runs, n);
    const total = shown.reduce((a, v) => a + v, 0);
    const recent = lastN(runs, 4).reduce((a, v) => a + v, 0);
    const before = runs.length >= 8 ? runs.slice(-8, -4).reduce((a, v) => a + v, 0) : null;
    let quiet = 0;
    for (let i = runs.length - 1; i >= 0 && runs[i] === 0; i -= 1) quiet += 1;
    rows.push({ name, runs: shown, total, recent, before, quiet: quiet === runs.length ? null : quiet });
  }
  return rows.filter((r) => r.total > 0 || r.recent > 0 || r.before > 0)
    .sort((a, b) => b.total - a.total || cmp(a.name, b.name));
}

// The change of the last four weeks against the four before, as a whole percentage; null with nothing to compare.
export function changePct(row) {
  if (row.before === null || row.before === 0) return null;
  return Math.round(((row.recent - row.before) / row.before) * 100);
}

// Rising: the most growth first, among skills that ran in both spans or are new; fading: the most decline first,
// with skills that stopped (no run in the last four weeks) said as such.
export function risingFading(rows, limit = 4) {
  const rising = rows.filter((r) => r.recent > 0 && (r.before === 0 || (changePct(r) ?? 0) > 0))
    .sort((a, b) => (b.before === 0 ? Infinity : changePct(b)) - (a.before === 0 ? Infinity : changePct(a)) || b.recent - a.recent)
    .slice(0, limit);
  const fading = rows.filter((r) => r.before > 0 && r.recent < r.before)
    .sort((a, b) => changePct(a) - changePct(b) || b.before - a.before)
    .slice(0, limit);
  return { rising, fading };
}

export function durationText(ms) {
  if (typeof ms !== "number") return "-";
  if (ms < 10_000) return `${(ms / 1000).toFixed(1)} s`;
  if (ms < 120_000) return `${Math.round(ms / 1000)} s`;
  return `${Math.round(ms / 60_000)} min`;
}

// ---------- Snags: an agent's own note that a skill let it down (snags.py) ----------

// An agent tool's id as the snag filter takes it, or "unknown" for snags that name none.
const SNAG_AGENT = /^[a-z0-9][a-z0-9-]{0,40}$/;
export const SNAG_UNKNOWN_AGENT = "unknown";

export function snagList(measures) {
  return measures && Array.isArray(measures.snags) ? measures.snags.filter((s) => s && typeof s.skill === "string") : [];
}

function snagAgent(snag) {
  return typeof snag.tool === "string" && snag.tool ? snag.tool : SNAG_UNKNOWN_AGENT;
}

// The snags a filter keeps: one skill, one agent tool ("unknown" for none), or all; newest first as given.
export function filterSnags(snags, { skill = "", agent = "" } = {}) {
  return snags.filter((s) => (!skill || s.skill === skill) && (!agent || snagAgent(s) === agent));
}

// The skills and agent tools the snags name, each with its count, most first.
export function snagFacets(snags) {
  const tally = (key) => {
    const counts = new Map();
    for (const s of snags) counts.set(key(s), (counts.get(key(s)) || 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || cmp(a[0], b[0]));
  };
  return { skills: tally((s) => s.skill), agents: tally(snagAgent) };
}

// The snags grouped by skill: the skill with the newest snag first, each group newest first.
export function groupSnags(snags) {
  const groups = new Map();
  for (const s of snags) {
    if (!groups.has(s.skill)) groups.set(s.skill, []);
    groups.get(s.skill).push(s);
  }
  const newest = (list) => list.reduce((a, s) => (String(s.ts) > a ? String(s.ts) : a), "");
  return [...groups.entries()]
    .map(([skill, list]) => ({ skill, snags: [...list].sort((a, b) => cmp(String(b.ts), String(a.ts))) }))
    .sort((a, b) => cmp(newest(b.snags), newest(a.snags)) || cmp(a.skill, b.skill));
}

// ---------- First run: the Get started steps and where each skill came from ----------
//
// Every step ticks from what is on disk or what the hub says, never from what was clicked: the catalog (skills),
// bundle.settings.start (usage_recorded: a usage event was ever written here; joined_hub: this machine joined one),
// the hub's machines (read live; null when this page is not a hub) and the measures (runs in the usage window).

export const START_STEPS = [
  ["skills", "Add your skills"], ["usage", "Record which skills run"], ["machines", "Connect your other machines"],
  ["see", "See your skills come in"],
];
// Once Get started's first question is answered (settings.ui.mode), each way has its own steps, in the order to do
// them: a hub connects machines first; just this machine starts from its own folders. [id, title, optional]
export const MODE_STEPS = {
  hub: [["machines", "Connect your first machine", false], ["skills", "Add skills to share", false],
    ["see", "See which skills run", false]],
  local: [["skills", "Find the skills on this machine", false], ["more", "Find more skills", true],
    ["usage", "Record which skills run", false], ["machines", "Send to a hub", true]],
};

// The way Get started guides: what the configuration says, else null (the page asks).
export function startMode(settings) {
  const role = settings && settings.ui && settings.ui.mode;
  return role === "hub" || role === "local" ? role : null;
}

// Is this page served where other machines can reach it (skill-hall ui --host), and so a hub that machines can join?
// Read from the address it was started on; a published copy has no settings and is not.
export function servedOnNetwork(bundle) {
  const host = bundle && bundle.settings && bundle.settings.ui && bundle.settings.ui.served_host;
  return typeof host === "string" && !["127.0.0.1", "localhost", "::1"].includes(host);
}

// What the page suggests before it is asked: a hub when other machines can reach it, else just this machine.
export function suggestedMode(bundle) {
  return servedOnNetwork(bundle) ? "hub" : "local";
}

export function totalRuns(measures) {
  const skills = (measures && measures.skills) || {};
  return Object.values(skills).reduce((n, s) => n + (s && typeof s.runs === "number" ? s.runs : 0), 0);
}

export function startSteps(catalog, settings, machines, measures, skipped = []) {
  const start = (settings && settings.start) || {};
  const skills = catalog.skills.filter((s) => s.machine_only !== true).length; // a copy here, not a machine's only
  // On a hub, the machines that sent a list of their skills: they bring skills the hub need not hold itself.
  const bringing = (machines || []).filter((x) => x && typeof x.skills === "number" && x.skills > 0);
  const pushed = (machines || []).filter((x) => x && (x.last_push || x.events > 0));
  // A machine that joined checks in at once, before it has usage to send: it counts as connected.
  const joined = (machines || []).filter((x) => x && (x.last_seen || x.last_push || x.events > 0));
  const runs = totalRuns(measures);
  const done = {
    skills: skills > 0,
    usage: start.usage_recorded === true || runs > 0 || pushed.length > 0,
    machines: joined.length > 0 || start.joined_hub === true,
    see: skills > 0 && runs > 0,
  };
  const detail = {
    skills: skills > 0 ? `${countOf(skills, "skill")} found${catalog.sources.length ? ` in ${countOf(catalog.sources.length, "source")}` : ""}.` : "",
    usage: done.usage ? (runs > 0 ? `${countOf(runs, "run")} recorded in the usage window.` : "Usage has been recorded.") : "",
    machines: pushed.length ? `${pushed.map((x) => x.name).join(", ")} ${pushed.length === 1 ? "sends" : "send"} usage here.`
      : joined.length ? `${joined.map((x) => x.name).join(", ")} joined.`
      : start.joined_hub ? "This machine sends its usage to a hub." : "",
    see: done.see ? `${countOf(skills, "skill")}, ${countOf(runs, "run")} so far.` : "",
  };
  const role = startMode(settings);
  if (role) {
    const added = ((settings && settings.added) || []).length;
    done.more = added > 0;
    detail.more = added ? `${countOf(added, "skill")} added on this page.` : "";
    if (role === "hub") {
      const elsewhere = ((measures && measures.on_machines) || []).reduce((n, r) => n + (r && r.runs ? r.runs : 0), 0);
      done.see = runs > 0 || elsewhere > 0;
      detail.see = done.see ? `${countOf(runs + elsewhere, "run")} so far.` : "";
      if (bringing.length) {
        done.skills = true;
        const brought = bringing.map((x) => `${x.name} brings ${countOf(x.skills, "skill")}`).join(", ");
        detail.skills = skills > 0 ? `${countOf(skills, "skill")} kept here; ${brought}.` : `${brought}.`;
      }
    }
    return withSkips(MODE_STEPS[role].map(([id, title, optional]) => ({ id, title, done: done[id], optional, detail: detail[id] })), skipped);
  }
  return withSkips(START_STEPS.map(([id, title]) => ({ id, title, done: done[id], optional: id === "machines", detail: detail[id] })), skipped);
}

// Steps a person chose to skip (in this browser): marked skipped, never done; a step that is done is not skipped.
function withSkips(steps, skipped) {
  const set = new Set(Array.isArray(skipped) ? skipped : []);
  return steps.map((s) => ({ ...s, skipped: !s.done && set.has(s.id) }));
}

// The required steps all done: the guide folds away (an optional step never holds it open).
export function startFinished(steps) {
  return steps.filter((s) => !s.optional).every((s) => s.done || s.skipped);
}

// The step to do next: the first required step not done, else the first optional one, else null.
export function startNext(steps) {
  const todo = (s) => !s.done && !s.skipped;
  return steps.find((s) => !s.optional && todo(s)) || steps.find(todo) || null;
}

// What another machine runs to join this hub: this page's own origin (what the browser used to reach it); join asks
// for the key that `skill-hall hub keys add NAME` printed here, then push keeps sending.
// The one line that joins a machine with a pairing code (hub join --pair), on Linux, macOS or WSL, with no sudo and
// whatever Python the system has: it gets uv into ~/.local/bin when the machine has none (Astral's installer, by curl
// or wget), lets uv install skill-hall with a Python 3.12 of its own (a system Python can be too old: Ubuntu 22.04
// has 3.10), from the repository's archive (no git needed), then joins. Each step runs only when the one before
// worked; a failure ends with one line saying so. Null when the origin or the code is not one this page made.
const UV_INSTALLER = "https://astral.sh/uv/install.sh";
export const SKILL_HALL_ARCHIVE = "https://github.com/Ait0u5hi/skill-hall/archive/refs/heads/main.tar.gz";
// The name a machine joins under, as the hub keeps it: trimmed and lower case, or "" until it is a valid one
// (lowercase letters, digits, dots and hyphens, at most 63, starting with a letter or digit).
export function machineName(raw) {
  const name = String(raw || "").trim().toLowerCase();
  return /^[a-z0-9][a-z0-9.-]{0,62}$/.test(name) ? name : "";
}

export function joinLine(origin, code) {
  if (typeof origin !== "string" || !/^https?:\/\/[A-Za-z0-9.:[\]-]+$/.test(origin)) return null;
  if (typeof code !== "string" || !/^[0-9A-Z]{4}-[0-9A-Z]{4}$/.test(code)) return null;
  return `export PATH="$HOME/.local/bin:$PATH"; `
    + `{ command -v uv >/dev/null || { curl -LsSf ${UV_INSTALLER} 2>/dev/null || wget -qO- ${UV_INSTALLER}; } | sh; } `
    + `&& uv tool install --force --python 3.12 "skill-hall @ ${SKILL_HALL_ARCHIVE}" `
    + `&& "$(uv tool dir --bin)/skill-hall" hub join ${origin} --pair ${code} --usage `
    + `|| echo "skill-hall: joining did not finish; the lines above say why" >&2`;
}

export function joinCommand(origin) {
  const url = typeof origin === "string" && /^https?:\/\/[^\s"'`$\\]+$/.test(origin) ? origin : "http://HUB:8765";
  return `skill-hall hub join ${url} --usage`;
}

// Where one skill's reference copy came from, read from what the configuration and added.jsonl say:
// kind "from" (a source with a from: note), "added" (added from a link or a file on this page), "source" (a source
// folder with no note), "tool" (only in an agent tool's own folder), or null when the skill has no copy.
export function skillOrigin(idx, settings, skill) {
  const ref = referenceInstance(idx, skill);
  if (!ref) return null;
  const s = settings || {};
  const added = (s.added || []).filter((a) => a.folder === ref.path).pop();
  const placed = (ref.sources || []).find((x) => x.in_layout) || (ref.sources || [])[0];
  const source = placed ? idx.sources.get(placed.source) : null;
  const configured = placed ? (s.sources || [])[placed.source - 1] : null;
  const note = configured && configured.from && typeof configured.from === "object" ? configured.from : null;
  const base = { path: ref.path, source: source ? source.path : null, sourceIndex: placed ? placed.source : null };
  if (added) return { ...base, kind: "added", at: added.at || null, origin: added.origin || null };
  if (note) return { ...base, kind: "from", machine: note.machine || null, there: note.path || null, how: note.how || null };
  if (source) return { ...base, kind: "source" };
  return { ...base, kind: "tool", tools: toolsReaching(ref) };
}

// One short line for a skill's origin, for the Skills list.
export function originText(o) {
  if (!o) return "";
  if (o.kind === "added") {
    const g = o.origin || {};
    return g.kind === "machine" && g.machine ? `copied from ${g.machine}` : g.kind === "github" && g.repo ? `added from github.com/${g.repo}` : g.file ? `added from ${g.file}` : "added on this page";
  }
  if (o.kind === "from") return o.machine ? `from ${o.machine}` : o.there ? `from ${o.there}` : `from ${o.how}`;
  if (o.kind === "source") return "a source folder here";
  return "an agent tool's folder here";
}

// The skills grouped by where they came from, for the welcome on a page that already has skills: one group per
// machine named in from: notes, then the skills added on this page, then source folders here, then agent tool folders.
export function originGroups(idx, settings) {
  const groups = new Map();
  const order = { from: 0, added: 1, source: 2, tool: 3 };
  for (const skill of idx.catalog.skills) {
    const o = skillOrigin(idx, settings, skill);
    if (!o) continue;
    const key = o.kind === "from" ? `from:${o.machine || o.there || o.how}` : o.kind;
    const g = groups.get(key) || { key, kind: o.kind, machine: o.kind === "from" ? (o.machine || null) : null,
      folders: [], hows: [], skills: 0 };
    g.skills += 1;
    const folder = o.kind === "from" ? (o.there || o.source) : o.kind === "tool" ? null : o.source;
    if (folder && !g.folders.includes(folder)) g.folders.push(folder);
    if (o.kind === "from" && o.how && !g.hows.includes(o.how)) g.hows.push(o.how);
    groups.set(key, g);
  }
  return [...groups.values()].sort((a, b) => order[a.kind] - order[b.kind] || b.skills - a.skills || a.key.localeCompare(b.key));
}


// ---------- Claude Code's skill listing (measures.listing: `skill-hall listing`) and trigger tests ----------

// The listing estimate the page carries, or null (a published page, or an older skill-hall that wrote none).
export function listingOf(measures) {
  const l = measures && measures.listing;
  return l && l.summary && typeof l.summary.budget_chars === "number" ? l : null;
}

// The Needs attention item: only while the estimate is over budget, and only when some description is cut.
export function listingIssue(measures) {
  const l = listingOf(measures);
  if (!l || l.summary.fits || !l.summary.dropped) return null;
  const s = l.summary;
  return {
    kind: "LISTING", listed: s.listed, dropped: s.dropped, wanted: s.chars_wanted, budget: s.budget_chars,
    title: `Claude Code's skill list is over its budget: about ${s.dropped} of ${s.listed} descriptions get cut`,
    message: `The list that tells the model which skills exist is about ${s.chars_wanted.toLocaleString("en-US")} ` +
      `characters against a budget of ${s.budget_chars.toLocaleString("en-US")}. Claude Code drops the descriptions ` +
      "of the skills used least; the names stay, but the model no longer sees when to use them.",
  };
}

// The budget in words, as the listing says where it came from.
export function budgetText(budget) {
  if (!budget) return "";
  const chars = `${budget.chars.toLocaleString("en-US")} characters`;
  if (budget.source === "SLASH_COMMAND_TOOL_CHAR_BUDGET") return `${chars} (SLASH_COMMAND_TOOL_CHAR_BUDGET)`;
  const share = typeof budget.fraction === "number" ? `${Math.round(budget.fraction * 1000) / 10}%` : "1%";
  return `${chars} (${share} of a ${Number(budget.context_tokens).toLocaleString("en-US")}-token window)`;
}

const SOURCE_WORDS = { user: "your own skills", synced: "synced from claude.ai", plugin: "plugin", mcp: "MCP server" };

// One row per source for the table: a plugin by its name, the others by what they are; never-used stays null
// (shown as -) until the usage hooks have recorded for the whole window.
export function sourceRows(listing) {
  return ((listing && listing.by_source) || []).map((r) => ({
    id: `${r.kind}:${r.plugin || r.source}`,
    label: r.kind === "plugin" ? `${r.source} (plugin)` : SOURCE_WORDS[r.kind] || r.source,
    kind: r.kind, listed: r.listed, used: r.used,
    neverUsed: typeof r.never_used === "number" ? r.never_used : null,
    chars: r.chars, dropped: r.dropped || 0, fix: r.fix,
  }));
}

// The skills whose "when to use" words start late, latest first.
export function lateTriggers(listing) {
  return ((listing && listing.skills) || []).filter((x) => x.trigger_at !== null && x.trigger_at !== undefined && (x.warnings || []).some((w) => /when to use/.test(w)))
    .sort((a, b) => b.trigger_at - a.trigger_at || String(a.listed_as).localeCompare(String(b.listed_as)));
}

// What the listing says about one skill, by its catalog name (a plugin's skill is listed as plugin:name): late
// trigger, cut description, or dropped. Null when nothing is wrong with it.
export function listingFor(listing, name) {
  const rows = ((listing && listing.skills) || []).filter((x) => x.listed_as === name || String(x.listed_as).split(":").pop() === name);
  const row = rows.find((x) => x.listed_as === name) || rows[0];
  if (!row) return null;
  const late = typeof row.trigger_at === "number" && (row.warnings || []).some((w) => /when to use/.test(w));
  const capped = (row.warnings || []).some((w) => /the listing keeps/.test(w));
  const dropped = row.state === "dropped";
  return late || capped || dropped ? { listedAs: row.listed_as, late, triggerAt: row.trigger_at, capped, dropped, runs: row.runs } : null;
}

// A skill's latest trigger test (measures.skills[name].triggers), or null.
export function triggerTest(row) {
  const t = row && row.triggers;
  if (!t || typeof t.trigger_rate !== "number") return null;
  const pair = (p) => (Array.isArray(p) && p.length === 2 && p.every((x) => typeof x === "number") ? p : null);
  return {
    rate: t.trigger_rate, interval: pair(t.interval), loaded: t.loaded, attempts: t.attempts, prompts: t.prompts,
    falseRate: typeof t.false_trigger_rate === "number" ? t.false_trigger_rate : null, falseInterval: pair(t.false_interval),
    negatives: t.negatives || 0, missed: (t.missed || []).length, falseTriggers: (t.false_triggers || []).length,
    k: t.k, at: t.evaluated_at,
  };
}
