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
  if (head === "skill" && rest.length === 2 && rest[0] !== "" && SKILL_TABS.includes(rest[1])) {
    return rest[1] === "overview" ? { view: "skill", name: rest[0] } : { view: "skill", name: rest[0], tab: rest[1] };
  }
  if (head === "skill" && rest.length === 3 && rest[0] !== "" && rest[1] === "diff" && /^[0-9a-f]{64}$/.test(rest[2])) {
    return { view: "diff", name: rest[0], variant: `sha256:${rest[2]}` };
  }
  if (head === "tools" && rest.length === 0) return { view: "tools" };
  if (head === "sources" && rest.length === 0) return { view: "sources" };
  if (head === "scorecard" && rest.length === 0) return { view: "scorecard" };
  if (head === "evals" && rest.length === 0) return { view: "evals" };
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
    case "tools":
      return "#/tools";
    case "sources":
      return "#/sources";
    case "scorecard":
      return "#/scorecard";
    case "evals":
      return "#/evals";
    case "setup": {
      const params = new URLSearchParams();
      if (route.skill) params.set("skill", route.skill);
      if (route.candidate) params.set("candidate", "1");
      const q = params.toString();
      return q ? `#/evals/new?${q}` : "#/evals/new";
    }
    case "result":
      return `#/result/${enc(route.name)}/${enc(route.id)}`;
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

// The one next step, in words, with where it is: a loaded skill that makes answers worse comes first (the worst one),
// then the top-ranked catalog finding. measures is the local scorecard, or null on a published site. null when
// nothing needs attention.
export function nextStep(idx, toolId, measures = null) {
  const hurt = hurtingSkills(idx, toolId, measures)[0];
  if (hurt) {
    const tools = hurt.agent_tools.map((id) => toolName(idx, id)).join(", ");
    return {
      finding: hurt,
      title: `${hurt.name} makes answers worse`,
      action: `${hurt.message}. Take it out of the folders ${tools} ${hurt.agent_tools.length === 1 ? "loads" : "load"}, `
        + "or improve it and test the new version.",
      where: hurt.paths.slice(),
    };
  }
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
      `${prompts} prompts, k = ${k} (needs ${minPrompts} and ${MIN_K})`);
  } else add("unchecked", "Enough data", "not recorded");
  const arms = Object.entries(rec.arms || {});
  const loaded = arms.map(([arm, a]) => `${arm} ${a.activated_attempts ?? "-"} / ${a.attempts ?? "-"}`).join(" · ");
  if (rec.kind === "new-version") {
    const ok = arms.length > 0 && arms.every(([, a]) => (a.activated_attempts || 0) > 0);
    add(ok ? "ok" : "fail", "Both versions loaded the skill", loaded || "not recorded");
  } else {
    const w = (rec.arms || {}).with;
    add(w && (w.activated_attempts || 0) > 0 ? "ok" : "fail", "Skill loaded", loaded || "not recorded");
  }
  const jc = rec.judge_check;
  if (jc && jc.passed !== null && jc.passed !== undefined) {
    add(jc.passed ? "ok" : "fail", "Judge canaries", `preferred ${jc.canary_wins ?? "-"} of ${jc.pairs ?? "-"}`);
  } else add("unchecked", "Judge canaries", "not recorded");
  if (main && typeof main.swap_agreement === "number") {
    add("info", "Swap agreement", `${Math.round(main.swap_agreement * 100)}% of pairs judged the same in both orders`);
  } else add("unchecked", "Swap agreement", "not recorded");
  const leaks = sum(arms.map(([, a]) => a.spec_leaks));
  add(leaks === null ? "unchecked" : leaks === 0 ? "ok" : "fail", "Spec leaks", leaks === null ? "not recorded" : `${leaks} attempts`);
  const infra = sum(arms.map(([, a]) => a.infra_errors));
  const attempts = sum(arms.map(([, a]) => a.attempts));
  const worst = Math.max(0, ...arms.map(([, a]) => share(a.infra_errors, a.attempts) || 0));
  add(infra === null ? "unchecked" : worst <= MAX_INFRA_SHARE ? "ok" : "fail", "Infrastructure errors",
    infra === null ? "not recorded" : `${infra} of ${attempts} attempts (limit ${Math.round(MAX_INFRA_SHARE * 100)}% of an arm)`);
  if (main && main.sign_flip_p) {
    const p = Math.min(main.sign_flip_p[0], main.sign_flip_p[1]);
    add("info", "Sign-flip test", `one-sided p = ${p < 0.001 ? "below 0.001" : p.toFixed(3)}`);
  } else add("unchecked", "Sign-flip test", "not recorded");
  if (main && typeof main.length_controlled === "number") {
    add("info", "Length-controlled win rate", `${Math.round(main.length_controlled * 100)}%`);
  } else add("unchecked", "Length-controlled win rate", "not recorded");
  const noAnswer = sum(arms.map(([, a]) => a.no_answer));
  add("info", "No answer, counted as lost", noAnswer === null ? "not recorded" : `${noAnswer} attempts`);
  add(rec.method.sandbox ? "info" : "unchecked", "Sandbox", rec.method.sandbox === "container"
    ? "container: the agent saw a staged copy of the task files"
    : rec.method.sandbox === "host" ? "host: the user's whole file system, with caliper's cheat check alone" : "not recorded");
  add("unchecked", "Judge against a person's labels", "not built yet");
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

export function pctText(x) {
  return typeof x === "number" ? `${Math.round(x * 100)}%` : "-";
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
  return { rows, tally: Object.fromEntries(tally) };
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
  if (c) add("info", "Judge gain", `${pctText(c.win_rate)}, ${rangeText(c.interval)}: ${c.verdict || "-"}`);
  const cost = rec.cost || {};
  const ratio = (x) => (typeof x === "number" ? `${x.toFixed(2)}x` : "-");
  add(cost.flag ? "fail" : "info", "Cost against the version in use", `tokens ${ratio(cost.tokens_ratio)}, time ${ratio(cost.wall_ratio)} (flagged above 2x)`);
  const held = rec.held_out || {};
  add(held.ran ? (held.passed ? "ok" : "fail") : "info", "Held-out spec", held.ran
    ? `${held.passed ? "passed" : "failed"}, use ${held.use} of ${held.budget}`
    : `not run${typeof rec.try === "number" ? `; try ${rec.try} of ${rec.method.max_dev_tries ?? 3} on this spec` : ""}`);
  if (rec.candidate_folder) add("info", "Candidate folder", `sha256 ${rec.candidate_folder}...`);
  return checks;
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
  if (f.judge) words.push("--judge-model", f.judge);
  if (f.candidate) {
    words.push("--candidate", f.candidateMd || "SKILL.md");
    if (f.heldOut) words.push("--held-out", f.heldOut);
  } else if (f.noPlacebo) words.push("--no-placebo");
  if (f.container) words.push("--container", f.container);
  return words.map((w, i) => (i < lead.length ? w : shellWord(w))).join(" ");
}

// What the setup form warns about before a run: settings whose result could not be reported.
export function setupWarnings(form) {
  const out = [];
  const k = Number.parseInt(form.k, 10);
  if (!Number.isFinite(k) || k < MIN_K) out.push(`k under ${MIN_K}: the result will not be reportable (ADR 0006).`);
  if (!form.judge) out.push("No judge model named: give one other than the agent's, so the judge does not grade its own model.");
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

// The numbers behind the chip on one line: "40% win · 29 to 51% · 20 prompts". A value no run recorded is "-".
export function helpNumbers(cell) {
  if (!cell) return "";
  const n = typeof cell.prompts === "number" ? countOf(cell.prompts, "prompt") : "- prompts";
  return `${pctText(cell.win_rate)} win · ${rangeText(cell.interval)} · ${n}`;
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
// lowest win rate first, each shaped like a catalog finding of kind HURTS so the cockpit can list it with the rest.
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
export function checkWord(summary) {
  return summary && summary.skills === 0 ? "nothing to check" : summary.check;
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
    for (const f of t.folders || []) add(f.path, f.exists ? "empty" : "not on this machine");
  }
  const cfg = catalog.config || {};
  const config = {
    path: cfg.path,
    what: !cfg.found ? "no configuration file yet" : catalog.sources.length === 0 ? "no sources listed" : `${countOf(catalog.sources.length, "source")} listed`,
  };
  return { folders, config };
}

// ---------- Copy, with a fallback ----------

// Copies text, and says how: "copied" through the clipboard API, else "copied" through the legacy path (select the
// text and copy the selection), else "selected" (the text is left selected for the person to copy). The clipboard API
// exists only in a secure context (https or localhost): over plain http on a LAN address it is undefined.
export async function copyText(text, { clipboard, legacy }) {
  if (clipboard && typeof clipboard.writeText === "function") {
    try {
      await clipboard.writeText(text);
      return "copied";
    } catch {
      // refused: fall through to the legacy path
    }
  }
  let ok = false;
  try {
    ok = Boolean(legacy());
  } catch {
    ok = false;
  }
  return ok ? "copied" : "selected";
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
