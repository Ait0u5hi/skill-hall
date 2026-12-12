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

// ---------- Routes: #/, #/skills?..., #/skill/<name>, #/skill/<name>/diff/<hex>, #/tools, #/sources ----------

export function emptyQuery() {
  return { q: "", source: "", finding: "", tier: "", sort: "name", page: 1 };
}

function readQuery(params) {
  const query = emptyQuery();
  query.q = params.get("q") || "";
  const source = params.get("source") || "";
  query.source = /^[1-9][0-9]{0,5}$/.test(source) ? source : "";
  const finding = params.get("finding") || "";
  query.finding = FINDING_FILTERS.has(finding) ? finding : "";
  query.tier = params.get("tier") || "";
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
  if (parts.length === 0) return { view: "overview" };
  const [head, ...rest] = parts;
  if (head === "skills" && rest.length === 0) return { view: "skills", query: readQuery(new URLSearchParams(query)) };
  if (head === "skill" && rest.length === 1 && rest[0] !== "") return { view: "skill", name: rest[0] };
  if (head === "skill" && rest.length === 3 && rest[0] !== "" && rest[1] === "diff" && /^[0-9a-f]{64}$/.test(rest[2])) {
    return { view: "diff", name: rest[0], variant: `sha256:${rest[2]}` };
  }
  if (head === "tools" && rest.length === 0) return { view: "tools" };
  if (head === "sources" && rest.length === 0) return { view: "sources" };
  if (head === "scorecard" && rest.length === 0) return { view: "scorecard" };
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
      return `#/skill/${enc(route.name)}`;
    case "diff":
      return `#/skill/${enc(route.name)}/diff/${enc(String(route.variant).replace(/^sha256:/, ""))}`;
    case "tools":
      return "#/tools";
    case "sources":
      return "#/sources";
    case "scorecard":
      return "#/scorecard";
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

function timesWord(n) {
  return n === 2 ? "twice" : `${n} times`;
}

// The options of a filter, plus the chosen value when the list does not hold it (a bookmarked address, or a tier no
// skill of the chosen agent tool has), so the control shows what is filtering the rows.
export function offered(options, current, note) {
  if (!current || options.some(([value]) => value === current)) return options;
  return [...options, [current, `${current} (${note})`]];
}

// "1 file", "2 files": a count with its noun; many defaults to one + "s".
export function countOf(n, one, many = `${one}s`) {
  return `${n} ${n === 1 ? one : many}`;
}

// The one next step: the top-ranked finding, in words, with where it is. null when nothing needs attention.
export function nextStep(idx, toolId) {
  const top = rankFindings(findingsFor(idx, toolId))[0];
  if (!top) return null;
  const where = (top.paths || []).slice();
  if (top.kind === "DUPLICATE") {
    const tool = toolName(idx, top.agent_tool);
    return {
      finding: top,
      title: `${tool} lists ${top.name} ${timesWord((top.listed_as || where).length)}`,
      action: `Decide which copy ${tool} should load, then remove or rename the others, or turn off the plugin that brings one in.`,
      where,
    };
  }
  if (top.kind === "FORK") {
    return {
      finding: top,
      title: `${top.name} has a copy that differs from its reference`,
      action: "Make the copy match the reference, or add its location to known_forks with the reason it differs.",
      where,
    };
  }
  if (top.kind === "PARSE") {
    return {
      finding: top,
      title: `The front matter of ${top.name} cannot be read`,
      action: `Fix the file: ${top.message}`,
      where,
    };
  }
  return {
    finding: top,
    title: "Part of the configuration could not be read",
    action: `${top.message}. Check the path in the configuration.`,
    where,
  };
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
        description: ref ? ref.description : "",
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
