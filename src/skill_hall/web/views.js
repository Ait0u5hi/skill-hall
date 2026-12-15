// The views. Each takes the page context and returns { title, node }. Every string from the catalog or a skill
// reaches the page as a text node through el() (dom.js); links are hash routes made by hashLink.

import { append, el, fill, hashLink, setAttr } from "./dom.js";
import { copyButton, evalView, evalsView, latestRecords, setupView, verdictChip, when as whenEl } from "./evals.js";
import { improveView } from "./improve.js";
import { settingsView } from "./settings.js";
import { scoreTabs, trendsView } from "./trends.js";
import {
  KIND_ORDER, SCORE_FILTERS, SKILL_TABS, SKILL_TAB_LABELS, SORTS, SOURCE_SNIPPET, countOf, counts, diffRows, diffStats, emptyQuery,
  estimateTokens, filesReadText, filterRows, lintText, scanText, findingsFor, formatValue, evalRecords, helpNumbers, helpState, hurtingSkills, labelsText,
  latestHelpRecord, loadedBy, nextStep, offered, own, paginate, rankFindings, recordState, scorecardRows,
  searchedFolders, sharedBy, skillRows, sortRows, sourcesYaml, splitFrontmatter, splitLines, tierCounts, tiersOf, toolName,
  verdictCounts, verdictKind, hurtSentence, knownForkSnippet, skillActions, skillTiles,
} from "./model.js";

const MEASURES = [
  ["Usage", "skill-hall usage: the skill-use events an agent tool's hook writes (ADR 0005)"],
  ["Files read", "the read hook (Claude Code): each file in the skill's own folder a run read, by its path in the folder; "
    + "nothing about files elsewhere"],
  ["Cost", "skill-hall usage collect: the cost an agent tool reports while the skill is active"],
  ["Does it help", "the with/without test: with the skill, without it and with a placebo, judged blind (ADR 0006)"],
  ["Latest new version", "the new-version test (--candidate): the only gate that accepts a skill edit (ADR 0006)"],
  ["Lint", "skill-hall lint: the Agent Skills reference validator (skills-ref), the one skill-hall check runs, on the "
    + "skill's reference copy (ADR 0002)"],
  ["Scan", "skill-hall scan: Gitleaks (secrets), Bandit (Python scripts) and, with a local rules file, Semgrep, run on "
    + "the skill's reference copy on this machine"],
];
const NOT_YET = new Set();
const NO_MEASURES = "This page was made without the local scorecard (a published site leaves it out). "
  + "Run skill-hall ui on this machine to see it.";

const ROLE_WORDS = {
  user: "user skills",
  synced: "synced from claude.ai",
  plugin: "plugin",
  shared: "shared skills folder",
  global: "global skills",
  builtin: "built in, comes with the app",
};
const DEPTH_WORDS = {
  children: "in its own folders",
  grandchildren: "two levels down",
  nested: "at any depth",
};

export function render(ctx) {
  switch (ctx.route.view) {
    case "overview": return overview(ctx);
    case "skills": return skillsView(ctx);
    case "skill": return skillView(ctx);
    case "diff": return diffView(ctx);
    case "tools": return toolsView(ctx);
    case "sources": return sourcesView(ctx);
    case "scorecard": return scorecardView(ctx);
    case "trends": return trendsView(ctx);
    case "evals": return evalsView(ctx);
    case "result": return evalView(ctx);
    case "setup": return setupView(ctx);
    case "settings": return settingsView(ctx);
    case "improve": return improveView(ctx);
    default: return notFound();
  }
}

// ---------- Small pieces ----------

function heading(text) {
  return el("h1", { tabindex: "-1" }, text);
}

// Findings are named in plain words on the page; the catalog's own kind (DUPLICATE, FORK...) stays in the class.
const KIND_WORDS = { DUPLICATE: "Duplicate", FORK: "Fork", PARSE: "Parse error", UNREADABLE: "Unreadable", HURTS: "Hurts" };

function badge(kind) {
  return el("span", { class: ["badge", `k-${String(kind).toLowerCase()}`] }, KIND_WORDS[kind] || kind);
}

function sharedTag(n) {
  return el("span", { class: "badge shared" }, `shared by ${n} agent tools`);
}

// A long list of folders shows its first three; the rest open from "N more".
const PATHS_SHOWN = 3;
function codeList(paths) {
  if (!paths || paths.length === 0) return null;
  const item = (p) => el("li", {}, el("code", {}, p));
  if (paths.length <= PATHS_SHOWN + 1) return el("ul", { class: "paths" }, paths.map(item));
  return [el("ul", { class: "paths" }, paths.slice(0, PATHS_SHOWN).map(item)),
    el("details", { class: "more-paths" }, el("summary", {}, `${paths.length - PATHS_SHOWN} more`),
      el("ul", { class: "paths" }, paths.slice(PATHS_SHOWN).map(item)))];
}

function shownFor(ctx) {
  return ctx.tool ? toolName(ctx.idx, ctx.tool) : "";
}

function table({ caption, columns, rows, rowClass = () => null, tableClass = null }) {
  const head = el("thead", {}, el("tr", {}, columns.map((c) => el("th", { scope: "col", class: c.num ? "num" : null }, c.label))));
  const body = el("tbody", {}, rows.map((row) => el("tr", { class: rowClass(row) }, columns.map((c) =>
    el("td", { class: [c.num ? "num" : null, c.class || null], data: { label: c.label } }, c.cell(row))))));
  return el("div", { class: "table-wrap" },
    el("table", { class: ["stack", tableClass] }, caption ? el("caption", { class: "visually-hidden" }, caption) : null, head, body));
}

function facts(pairs) {
  return el("dl", { class: "facts" }, pairs.filter(Boolean).map(([term, value]) => [el("dt", {}, term), el("dd", {}, value)]));
}

function findingLinks(ctx, f) {
  const links = [];
  if (f.name && ctx.idx.skills.has(f.name)) links.push(hashLink({ view: "skill", name: f.name }, `Open ${f.name}`));
  if (f.kind === "DUPLICATE") links.push(hashLink({ view: "tools" }, "See the agent tools' folders"));
  if (f.kind === "UNREADABLE") links.push(hashLink({ view: "sources" }, "See the sources"));
  if (f.kind === "HURTS") {
    const rec = latestHelpRecord(ctx.bundle, f.name);
    if (rec) links.push(hashLink({ view: "result", name: f.name, id: rec.id }, "Open the result"));
  }
  if (links.length === 0) return null;
  return el("p", { class: "note" }, links.flatMap((link, i) => (i ? [" · ", link] : [link])));
}

function loading(text) {
  return el("p", { class: "note", role: "status" }, text);
}

function notFound() {
  return {
    title: "Not found",
    node: el("div", {}, heading("No such page"), el("p", {}, hashLink({ view: "overview" }, "Go to the cockpit"))),
  };
}

// ---------- Cockpit ----------

function overview(ctx) {
  if (ctx.idx.catalog.skills.length === 0) {
    return { title: "Cockpit", node: el("div", {}, heading("Cockpit"), firstRun(ctx)) };
  }
  const c = counts(ctx.idx, ctx.tool);
  const who = shownFor(ctx);
  const m = ctx.bundle.measures;
  const names = ctx.idx.catalog.skills.filter((s) => !ctx.tool || s.agent_tools.includes(ctx.tool)).map((s) => s.name);
  const count = (label, value, key) => el("div", {}, el("dt", {}, label), el("dd", { data: { count: key } }, String(value)));
  const runs = m ? names.reduce((n, name) => n + ((own(m.skills, name) || {}).runs || 0), 0) : null;
  const v = m ? verdictCounts(m, names) : null;
  // On a phone (style.css, 600 px and under) the cockpit reorders: the next step first, then a strip of three counts,
  // then "Does each skill help?"; the full count grid is left out there.
  const attentionCount = hurtingSkills(ctx.idx, ctx.tool, m).length + findingsFor(ctx.idx, ctx.tool).length;
  const hurt = v ? v.hurts : null;
  const third = v && names.length - v.unmeasured > 0 ? ["Hurts", hurt, "hurts"]
    : m ? [`Runs, ${m.days} d`, runs, "runs"] : ["Copies", c.copies, "copies"];
  const strip = el("dl", { class: "strip", "aria-label": "At a glance" },
    el("div", {}, el("dt", {}, "Skills"), el("dd", { data: { strip: "skills" } }, String(c.skills))),
    el("div", {}, el("dt", {}, hashLink({ view: "overview", at: "attention" }, "Needs attention")),
      el("dd", { data: { strip: "attention" } }, String(attentionCount))),
    el("div", { class: third[2] === "hurts" && third[1] > 0 ? "strip-hurts" : null }, el("dt", {}, third[0]),
      el("dd", { data: { strip: third[2] } }, String(third[1]))));
  const node = el("div", { class: "cockpit" },
    heading("Cockpit"),
    el("p", { class: "lede", data: { shown: ctx.tool || "all" } }, ctx.tool
      ? `What ${who} loads, read from the folders it uses on this machine.`
      : "Every skill copy in the configured sources and in the folders each agent tool reads."),
    strip,
    el("details", { class: "catalog-details" }, el("summary", {}, "Catalog details"), el("dl", { class: "counts" },
      count("Skills", c.skills, "skills"),
      count(ctx.tool ? `Copies ${who} loads` : "Copies (folders)", c.copies, "copies"),
      count("Variants", c.variants, "variants"),
      count("Duplicates", c.duplicates, "duplicates"),
      count("Forks", c.forks, "forks"),
      count("Parse errors", c.parse, "parse"),
      count("Unreadable", c.unreadable, "unreadable"),
      m ? count(`Runs, ${m.days} days`, runs, "runs") : null,
      v ? count("Evaluated", `${names.length - v.unmeasured} of ${names.length}`, "evaluated") : null)),
    nextStepCard(ctx),
    el("div", { class: "grid" }, verdictsCard(ctx, names, v), latestCard(ctx), tiersCard(ctx)),
    attention(ctx));
  return { title: "Cockpit", node };
}

// No skill was found anywhere: not "all clear", but where the scan looked and the line to add to the configuration.
// The folders are the ones the catalog already lists (home written as ~); this view adds nothing to the catalog.
function firstRun(ctx) {
  const { folders, config } = searchedFolders(ctx.idx.catalog);
  const snippet = el("pre", { class: "command", "aria-label": "The lines to add", data: { snippet: "sources" } }, SOURCE_SNIPPET);
  return el("section", { class: "card first-run", "aria-labelledby": "first-run", data: { state: "no-skills" } },
    el("h2", { id: "first-run" }, "No skills found yet"),
    el("p", {}, `skill-hall looked in ${countOf(folders.length, "folder")} and found no SKILL.md. `
      + "Add the folder where your skills live to the configuration, then run the scan again."),
    el("ul", { class: "searched", "aria-label": "Where the scan looked" }, folders.map((f) => el("li", {},
      el("code", {}, f.path), el("span", { class: "note" }, ` ${f.what}`))),
    el("li", { data: { config: "line" } }, el("code", {}, config.path), el("span", { class: "note" }, ` ${config.what}`))),
    el("p", {}, "Add to ", el("code", {}, config.path), ", with your own folder:"),
    snippet,
    copyButton(snippet, "Copy"));
}

function verdictsCard(ctx, names, v) {
  const card = el("section", { class: "card", "aria-labelledby": "helps" }, el("h2", { id: "helps" }, "Does each skill help?"));
  if (!v) {
    card.append(el("p", { class: "note" }, NO_MEASURES));
    return card;
  }
  if (v.unmeasured === names.length) {
    card.append(el("div", { class: "empty", data: { state: "no-tests" } },
      el("p", { class: "empty-title" }, "No skill tested yet"),
      el("p", { class: "note" }, "A with/without test runs each prompt with the skill, without it and with a placebo, "
        + "and a blind judge says which answers are better."),
      el("p", { class: "note" }, hashLink({ view: "setup" }, "Set up the first test"))));
    return card;
  }
  const parts = [["helps", "help"], ["hurts", "hurt"], ["none", "no detectable effect"],
    ["noverdict", "no verdict (not loaded or not reportable)"], ["unmeasured", "not measured"]];
  card.append(
    el("div", { class: "stack-bar", role: "img", "aria-label": parts.map(([k, w]) => `${v[k]} ${w}`).join(", ") },
      parts.filter(([k]) => v[k] > 0).map(([k]) => el("span", { class: [`sb-${k}`, `w-${Math.max(1, Math.round((v[k] / Math.max(1, names.length)) * 20))}`] }))),
    el("ul", { class: "legend" }, parts.map(([k, w]) => el("li", { data: { verdict: k } }, el("strong", {}, String(v[k])), ` ${w}`))));
  const m = ctx.bundle.measures;
  const latest = (m.judge_checks || [])[0];
  const said = labelsText(latest);
  card.append(el("p", { class: "note", data: { judge: latest ? "checked" : "unchecked" } }, said
    ? `The judge (${latest.judge_model || "Claude Code's default model"}) ${said}.`
    : "The judge has not been checked against a person's labels yet: skill-hall judge-check measures it."));
  const ranked = names.map((name) => ({ name, ww: (own(m.skills, name) || {}).with_without }))
    .filter((r) => r.ww && r.ww.reportable && r.ww.verdict !== "not loaded")
    .sort((a, b) => (verdictKind(a.ww.verdict) === "hurts" ? -1 : 0) - (verdictKind(b.ww.verdict) === "hurts" ? -1 : 0)
      || a.name.localeCompare(b.name));
  if (ranked.length) {
    card.append(el("ul", { class: "rows" }, ranked.slice(0, 6).map((r) => el("li", {},
      verdictChip(verdictKind(r.ww.verdict), r.ww.verdict), " ", hashLink({ view: "skill", name: r.name }, r.name),
      el("span", { class: "note" }, ` ${helpNumbers(r.ww)}`)))));
  }
  return card;
}

function latestCard(ctx) {
  const records = evalRecords(ctx.bundle);
  const card = el("section", { class: "card", "aria-labelledby": "latest" }, el("h2", { id: "latest" }, "Latest results"));
  if (!records) card.append(el("p", { class: "note" }, NO_MEASURES));
  else if (records.length === 0) card.append(el("p", { class: "note" }, "No results yet: they show here once an evaluation runs."));
  else card.append(el("ul", { class: "rows" }, latestRecords(ctx, 4)));
  card.append(el("p", { class: "note" }, hashLink({ view: "evals" }, "All evals"), " · ",
    hashLink({ view: "setup" }, "Set up an evaluation")));
  return card;
}

function tiersCard(ctx) {
  const tiers = tierCounts(ctx.idx);
  const card = el("section", { class: "card", "aria-labelledby": "tiers" }, el("h2", { id: "tiers" }, "Tiers"));
  if (tiers.length === 0) {
    card.append(el("p", { class: "note" }, "No source is laid out by tiers (ADR 0012), so no skill has a tier."));
    return card;
  }
  card.append(el("ul", { class: "rows" }, tiers.map(([tier, n]) => el("li", {},
    hashLink({ view: "skills", query: { ...emptyQuery(), tier } }, tier), el("span", { class: "note" }, ` ${countOf(n, "skill")}`)))));
  return card;
}

// Skills in the always-on tier with no with/without result: ADR 0012 asks for one before a skill stays there.
function unprovenAlwaysOn(ctx) {
  const m = ctx.bundle.measures;
  if (!m) return [];
  return skillRows(ctx.idx, ctx.tool).filter((r) => r.tiers.includes("always-on") && !(own(m.skills, r.name) || {}).with_without);
}

function unprovenNote(ctx) {
  const rows = unprovenAlwaysOn(ctx);
  if (rows.length === 0) return null;
  return el("div", { class: "unproven", data: { step: "unproven" } },
    el("p", {}, el("strong", {}, `${countOf(rows.length, "always-on skill")} with no with/without result`),
      ` (about ${rows.reduce((n, r) => n + r.bodyTokens, 0)} body tokens, an estimate). ADR 0012 asks for a result that shows benefit before a skill stays always-on.`),
    el("ul", { class: "rows" }, rows.map((r) => el("li", {}, hashLink({ view: "skill", name: r.name }, r.name),
      el("span", { class: "note" }, ` about ${r.bodyTokens} tokens · `),
      hashLink({ view: "setup", skill: r.name }, "Set up its test")))));
}

function nextStepCard(ctx) {
  const step = nextStep(ctx.idx, ctx.tool, ctx.bundle.measures);
  const card = el("section", { class: ["card", "next", step && step.finding.kind === "HURTS" ? "next-hurts" : null],
    "aria-labelledby": "next-step" }, el("h2", { id: "next-step" }, "Next step"));
  if (!step && ctx.tool && counts(ctx.idx, ctx.tool).skills === 0) {
    append(card, [el("p", { data: { state: "tool-empty" } }, `${shownFor(ctx)} loads no skill on this machine. `,
      hashLink({ view: "tools" }, "See the folders it reads"))]);
    return card;
  }
  if (!step) {
    append(card, [el("p", { class: "all-clear", data: { state: "all-clear" } }, ctx.tool
      ? `All clear for ${shownFor(ctx)}: no duplicate, fork, parse or reading problem.`
      : "All clear: no duplicate, fork, parse or reading problem."), unprovenNote(ctx)]);
    return card;
  }
  // dom.append skips null parts; the DOM's own append would print them as the word "null".
  append(card, [
    el("p", {}, badge(step.finding.kind), " ", el("strong", { data: { step: "title" } }, step.title)),
    el("p", {}, step.action),
    codeList(step.where),
    findingLinks(ctx, step.finding),
    unprovenNote(ctx)]);
  return card;
}

function attention(ctx) {
  const ranked = [...hurtingSkills(ctx.idx, ctx.tool, ctx.bundle.measures), ...rankFindings(findingsFor(ctx.idx, ctx.tool))];
  const section = el("section", { "aria-labelledby": "attention" },
    el("h2", { id: "attention", tabindex: "-1" }, `Needs attention (${ranked.length})`));
  if (ranked.length === 0) {
    section.append(el("p", { class: "all-clear" }, "Nothing needs attention."));
    return section;
  }
  section.append(el("ol", { class: "attention" }, ranked.map((f) => el("li", { data: { kind: f.kind } },
    el("div", {}, badge(f.kind), f.agent_tool ? el("span", { class: "note" }, ` in ${toolName(ctx.idx, f.agent_tool)}`) : null),
    el("p", { class: "what" }, f.message),
    codeList(f.paths),
    findingLinks(ctx, f)))));
  return section;
}

// ---------- Skills ----------

function skillsView(ctx) {
  let query = { ...emptyQuery(), ...(ctx.route.query || {}) };
  const rows = skillRows(ctx.idx, ctx.tool);
  const results = el("div", {});
  const status = el("p", { class: "note", role: "status", "aria-live": "polite", data: { count: "skills-list" } });

  const draw = () => {
    const shown = sortRows(filterRows(rows, query), query.sort);
    const page = paginate(shown, query.page);
    query.page = page.page;
    fill(status, `${page.total} of ${countOf(rows.length, "skill")} shown`);
    fill(results, 
      page.total === 0 ? noMatch(query) : skillCards(ctx, page.items),
      pager(query, page));
  };
  const change = (patch) => {
    query = { ...query, ...patch, page: 1 };
    ctx.replaceRoute({ view: "skills", query });
    draw();
  };

  const sources = ctx.idx.catalog.sources;
  const filters = el("div", { class: "filters", role: "search", "aria-label": "Filter the skills" },
    el("label", { for: "f-q", class: "search" }, "Search",
      el("input", { id: "f-q", type: "search", value: query.q, autocomplete: "off", spellcheck: "false", placeholder: "Name or description",
        on: { input: (e) => change({ q: e.target.value }) } })),
    choose("f-source", "Source", [["", "All sources"], ...sources.map((s) => [String(s.index), `${s.index}. ${s.path}`])],
      query.source, (v) => change({ source: v })),
    choose("f-finding", "Problem", [["", "Any"], ...KIND_ORDER.filter((k) => k !== "UNREADABLE").map((k) => [k, KIND_WORDS[k]]), ["none", "No problem"]],
      query.finding, (v) => change({ finding: v })),
    choose("f-tier", "Tier", [["", "All tiers"], ...tiersOf(rows).map((t) => [t, t])], query.tier, (v) => change({ tier: v })),
    choose("f-sort", "Sort", Object.entries(SORTS), query.sort, (v) => change({ sort: v })),
  );
  draw();
  return {
    title: "Skills",
    node: el("div", {},
      heading("Skills"),
      el("p", { class: "lede", data: { shown: ctx.tool || "all" } }, ctx.tool
        ? `Skills ${shownFor(ctx)} loads. The agent tool is chosen with the switch at the top.`
        : "Every skill on this machine. The switch at the top narrows this list to one agent tool."),
      unmeasuredNote(ctx),
      filters, status, results),
  };
}

// Nothing is measured yet: one line that says so and how to start, in place of an empty number on every card.
function unmeasuredNote(ctx) {
  const has = measured(ctx);
  if (!ctx.bundle.measures || has.runs || has.tests) return null;
  return el("div", { class: "banner info", data: { state: "unmeasured" } },
    el("strong", {}, "No skill has a recorded run or a test yet. "),
    "Runs appear once the usage hook is on (", el("code", {}, "skill-hall usage install claude-code"), "); ",
    "which skills help shows after a with/without test: ", hashLink({ view: "setup" }, "set one up"), ".");
}

// No skill matches: say so, and when a filter is set, offer the way back to every skill.
function noMatch(query) {
  const filtered = Boolean(query.q || query.source || query.finding || query.tier);
  return el("div", { class: "empty", data: { state: "no-match" } },
    el("p", { class: "empty-title" }, query.q ? `No skill matches "${query.q}"` : "No skill matches these filters"),
    el("p", { class: "note" }, filtered ? hashLink({ view: "skills" }, "Clear search and filters")
      : "Try another agent tool with the switch at the top."));
}

function choose(id, label, options, current, onChange) {
  return el("label", { for: id }, label,
    el("select", { id, on: { change: (e) => onChange(e.target.value) } },
      offered(options, current, "none in this list").map(([value, text]) =>
        el("option", { value, selected: value === current }, text))));
}

// One card a skill: its name and verdict first, then what it does, then how much it is used, by which agent tools
// and at what size, in words. Copies, variants and folders are on the skill's own page. The name's link covers the
// whole card.
// Which measures any skill on this machine has: a card shows runs only once some skill has a recorded run, and a
// verdict only once some skill has a with/without result, so an unmeasured catalog is not 55 copies of "0 runs, no test".
function measured(ctx) {
  const m = ctx.bundle.measures;
  if (!m) return { runs: false, tests: false };
  const rows = Object.values(m.skills || {});
  return { runs: rows.some((r) => r && r.runs > 0), tests: rows.some((r) => r && r.with_without) };
}

function skillCards(ctx, items) {
  const m = ctx.bundle.measures;
  const has = measured(ctx);
  return el("ul", { class: "skill-list", "aria-label": "Skills" }, items.map((r) => {
    const row = m ? own(m.skills, r.name) || null : null;
    const help = has.tests ? helpState(row ? row.with_without : null) : null;
    const runs = row && typeof row.runs === "number" ? row.runs : 0;
    const used = !has.runs ? null : runs ? `used ${countOf(runs, "time")} in ${m.days} days` : `not used in ${m.days} days`;
    const tools = r.tools.length ? `in ${r.tools.map((id) => toolName(ctx.idx, id)).join(", ")}` : "no agent tool loads it";
    return el("li", { class: ["skill-card", r.findings.length ? "has-problem" : null], data: { skill: r.name } },
      el("div", { class: "sc-head" },
        hashLink({ view: "skill", name: r.name }, r.name),
        help ? verdictChip(help.kind, help.word) : null),
      r.description ? el("p", { class: "sc-desc" }, r.description) : el("p", { class: "sc-desc none" }, "No description."),
      r.findings.length ? el("div", { class: "sc-tags" }, r.findings.map(badge)) : null,
      el("p", { class: "sc-meta" },
        used ? el("span", { data: { meta: "used" } }, used) : null,
        el("span", { data: { meta: "tools" } }, tools),
        el("span", { data: { meta: "size" } }, `~${tokensText(r.bodyTokens)} tokens`),
        r.copies > 1 ? el("span", { data: { meta: "copies" } }, countOf(r.copies, "copy", "copies")) : null,
        r.tiers.length ? el("span", { class: "tier", data: { meta: "tier" } }, `${r.tiers.join(", ")} tier`) : null));
  }));
}

function tokensText(n) {
  return n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : String(n);
}

function pager(query, page) {
  if (page.pages <= 1) return null;
  const at = (n) => hashLink({ view: "skills", query: { ...query, page: n } }, n < page.page ? "Previous page" : "Next page");
  return el("nav", { class: "pager", "aria-label": "Pages" },
    page.page > 1 ? at(page.page - 1) : el("span", { class: "off" }, "Previous page"),
    el("span", { data: { page: String(page.page) } }, `Page ${page.page} of ${page.pages}`),
    page.page < page.pages ? at(page.page + 1) : el("span", { class: "off" }, "Next page"));
}

// ---------- One skill ----------

// The copy shown on the SKILL.md and Files tabs, per skill, kept while the tabs change (each tab is its own address).
const chosenCopy = new Map();

function skillView(ctx) {
  const { idx } = ctx;
  const skill = idx.skills.get(ctx.route.name);
  if (!skill) {
    return {
      title: "Skill not found",
      node: el("div", {}, heading("No skill by that name"),
        el("p", {}, "This catalog has no skill named ", el("code", {}, ctx.route.name), "."),
        el("p", {}, hashLink({ view: "skills" }, "Go to the skills"))),
    };
  }
  const tab = SKILL_TABS.includes(ctx.route.tab) ? ctx.route.tab : "overview";
  const insts = skill.instances.map((id) => idx.instances.get(id)).filter(Boolean);
  const reference = insts.find((i) => i.variant === skill.reference_variant) || insts[0];
  const actions = skillActions(idx, ctx.tool, ctx.bundle.measures, skill.name);
  const shared = sharedBy(idx, skill);
  const kinds = [...new Set(actions.map((f) => f.kind))];

  const panel = el("div", { id: "skill-panel", role: "tabpanel", "aria-labelledby": `tab-${tab}`, tabindex: "0", data: { tab } });
  let part;
  if (tab === "copies") part = copiesTab(ctx, skill, insts);
  else if (tab === "text") part = copyTab(ctx, skill, insts, reference, textSection);
  else if (tab === "evals") part = [el("h2", {}, "Evals"), skillEvals(ctx, skill.name)];
  else if (tab === "files") part = copyTab(ctx, skill, insts, reference, filesSection);
  else part = overviewTab(ctx, skill, insts, reference, actions.slice(1));
  append(panel, [part]);

  const node = el("div", { class: "skill-page" },
    el("p", { class: "crumb" }, hashLink({ view: "skills" }, "All skills")),
    heading(skill.name),
    longText(el("p", { class: "lede" }, reference && reference.withheld ? `No description shown: ${reference.withheld}.`
      : reference && reference.description ? reference.description : "No description.")),
    kinds.length || shared
      ? el("div", { class: "tags" }, kinds.map((k) => badge(k)), shared ? sharedTag(shared) : null)
      : null,
    tiles(ctx, skill.name, reference),
    actions.length ? actionCallout(ctx, skill, actions[0], insts) : null,
    tabList(skill.name, tab),
    panel);
  return { title: tab === "overview" ? skill.name : `${skill.name}: ${SKILL_TAB_LABELS[tab]}`, node,
    keep: ctx.previous && ctx.previous.view === "skill" && ctx.previous.name === skill.name ? '[role="tab"][aria-selected="true"]' : null };
}

// A long description shows three lines and a button that opens the rest.
const LONG_TEXT = 240;
function longText(p) {
  if ((p.textContent || "").length <= LONG_TEXT) return p;
  p.classList.add("clamped");
  const more = el("button", { type: "button", class: "more-text", "aria-expanded": "false" }, "Show all");
  more.addEventListener("click", () => {
    const open = p.classList.toggle("clamped") === false;
    setAttr(more, "aria-expanded", open ? "true" : "false");
    fill(more, open ? "Show less" : "Show all");
  });
  return [p, more];
}

// Five tabs, each a link to its own address, so a link or the back button lands on the same tab. The arrow keys,
// Home and End move focus along the tabs (one tab stop for the list); Enter opens the one in focus.
function tabList(name, current) {
  const tabs = SKILL_TABS.map((t) => {
    const link = hashLink({ view: "skill", name, tab: t }, SKILL_TAB_LABELS[t]);
    for (const [k, v] of Object.entries({ id: `tab-${t}`, role: "tab", "aria-selected": t === current ? "true" : "false",
      "aria-controls": "skill-panel", tabindex: t === current ? "0" : "-1" })) setAttr(link, k, v);
    return link;
  });
  return el("div", { class: "tabs", role: "tablist", "aria-label": "Parts of this skill's page", on: { keydown: (e) => {
    const at = tabs.indexOf(document.activeElement);
    if (at < 0) return;
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    tabs[(to + tabs.length) % tabs.length].focus();
  } } }, tabs);
}

// Does it help, runs, cost and size, each with its own words under the number. On a published site only Size shows,
// with one note instead of three dashes.
function tiles(ctx, name, reference) {
  const { tiles: list, measured } = skillTiles(ctx.bundle.measures, name, reference);
  const tile = (t) => el("div", { class: ["tile", t.kind ? `tile-${t.kind}` : null], data: { tile: t.key } },
    el("dt", {}, t.label),
    el("dd", {}, t.kind ? [verdictChip(t.kind, t.word), " "] : null, el("span", { class: "big" }, t.value)),
    el("dd", { class: "sub" }, t.key === "help" && t.kind === "untested"
      ? hashLink({ view: "setup", skill: name }, "Set up its with/without test") : t.sub));
  return el("div", { class: "tiles-wrap" },
    el("dl", { class: "tiles" }, list.map(tile)),
    measured ? null : el("p", { class: "note", data: { state: "no-measures" } },
      "Use, cost and test results are measured on the machine that runs skill-hall ui; a published page leaves them out."));
}

// The one thing to do about this skill, as a callout with its action link.
function actionCallout(ctx, skill, f, insts) {
  return el("div", { class: ["callout", f.kind === "HURTS" ? "bad" : "act"], data: { callout: f.kind.toLowerCase() } },
    findingBody(ctx, skill, f, insts));
}

function findingBody(ctx, skill, f, insts) {
  const name = skill.name;
  if (f.kind === "HURTS") {
    const rec = latestHelpRecord(ctx.bundle, name);
    const placebo = verdictKind(f.cell.vs_placebo) === "hurts" ? " It lost against the placebo too." : "";
    return [el("p", {}, el("strong", {}, hurtSentence(f.cell, rec)), placebo),
      el("p", {}, "Take it out of the folders that load it, or improve it and test the new version."),
      el("p", { class: "links" }, rec ? hashLink({ view: "result", name, id: rec.id }, "Open the result") : null,
        rec ? " · " : null, hashLink({ view: "setup", skill: name, candidate: true }, "Test a new version"))];
  }
  if (f.kind === "DUPLICATE") {
    const tool = toolName(ctx.idx, f.agent_tool);
    const ref = insts.find((i) => i.variant === skill.reference_variant);
    const keep = ref && (f.paths || []).includes(ref.path) ? ref.path : null;
    return [el("p", {}, el("strong", {}, `${tool} lists ${name} ${countOf((f.listed_as || f.paths || []).length, "time")}. `),
      keep ? ["Keep the reference copy at ", el("code", {}, keep), " and remove or rename the others, or turn off the plugin that brings one in."]
        : "Decide which copy it should load, then remove or rename the others, or turn off the plugin that brings one in."),
      codeList(f.paths),
      el("p", { class: "links" }, hashLink({ view: "skill", name, tab: "copies" }, "See the copies"))];
  }
  if (f.kind === "FORK") {
    const forks = (f.instances || []).map((id) => ctx.idx.instances.get(id)).filter(Boolean);
    const first = forks[0];
    const diff = first && own(own(ctx.bundle.diffs, name), first.variant);
    return [el("p", {}, el("strong", {}, `${countOf(forks.length || 1, "copy", "copies")} ${forks.length === 1 ? "differs" : "differ"} from the reference. `),
      "Make it match the reference, or register it as a known fork with the reason it differs."),
      el("p", { class: "links" }, diff ? hashLink({ view: "diff", name, variant: first.variant }, "Compare the copies") : null),
      forks.map((inst) => registerFork(inst.path))];
  }
  if (f.kind === "PARSE") {
    return [el("p", {}, el("strong", {}, "The front matter cannot be read. "), f.message),
      codeList(f.paths),
      el("p", { class: "links" }, hashLink({ view: "skill", name, tab: "text" }, "Open SKILL.md"))];
  }
  return [el("p", {}, f.message)];
}

// The page cannot write the configuration: the lines to add are shown with Copy.
function registerFork(path) {
  const snippet = el("pre", { class: "command", "aria-label": "The lines to add to the configuration", data: { snippet: "known-fork" } },
    knownForkSnippet(path));
  return el("details", { class: "register" },
    el("summary", {}, "Register as a known fork"),
    el("p", { class: "note" }, "Add these lines to the configuration file (sources view names it), with the real reason. "
      + "skill-hall picks them up at the next scan."),
    snippet, copyButton(snippet, "Copy"));
}

function overviewTab(ctx, skill, insts, reference, more) {
  return [
    el("p", { data: { shown: ctx.tool || "all" } }, loadLine(ctx, skill, insts)),
    more.length ? [el("h2", {}, "Also to fix"), more.map((f) => el("div", { class: "callout act", data: { callout: f.kind.toLowerCase() } },
      findingBody(ctx, skill, f, insts)))] : null,
    el("h2", {}, "Measures"),
    measures(ctx, skill.name),
    el("h2", {}, "Size"),
    sizeFacts(ctx, reference),
  ];
}

function loadLine(ctx, skill, insts) {
  if (ctx.tool) {
    const who = shownFor(ctx);
    const loaded = insts.filter((i) => loadedBy(i, ctx.tool));
    if (loaded.length === 0) return `${who} does not load this skill.`;
    const names = [...new Set(loaded.flatMap((i) => i.reached_by.filter((r) => r.agent_tool === ctx.tool).map((r) => r.listed_as)))];
    return `${who} loads ${loaded.length} of ${countOf(insts.length, "copy", "copies")}, listed as ${names.join(", ")}.`;
  }
  if (skill.agent_tools.length === 0) return "No agent tool loads this skill; it is listed because it sits in a source.";
  return `Loaded by ${skill.agent_tools.map((id) => toolName(ctx.idx, id)).join(", ")}.`;
}

// Every copy in one table: where it is, who loads it, which source holds it, and whether it differs.
function copiesTab(ctx, skill, insts) {
  const variantOf = new Map(skill.variants.map((v) => [v.variant, v]));
  const registered = new Map(skill.variants.flatMap((v) => v.registered_forks.map((r) => [r.instance, r.reason])));
  const rows = insts.map((inst) => ({ inst, variant: variantOf.get(inst.variant) }));
  return [
    el("h2", {}, `Copies (${insts.length}) and variants (${skill.variants.length})`),
    el("p", { class: "note" }, "The reference is the copy in the first source; the others are compared with it."),
    table({
      caption: "Copies",
      tableClass: "copies-table",
      columns: [
        { label: "Path", cell: ({ inst }) => [el("code", {}, inst.path),
          inst.seen_at.filter((p) => p !== inst.path).length ? el("span", { class: "sub" }, "Also reached at: ", inst.seen_at.filter((p) => p !== inst.path).join(", ")) : null,
          inst.parse_error ? el("span", { class: "sub" }, badge("PARSE"), ` ${inst.parse_error}`) : null] },
        { label: "Loaded by", cell: ({ inst }) => (inst.reached_by.length
          ? inst.reached_by.map((r) => el("span", { class: "sub" }, `${toolName(ctx.idx, r.agent_tool)} as ${r.listed_as}`,
            r.loaded ? "" : " (not loaded: another copy of this name wins)", ctx.tool && r.agent_tool === ctx.tool ? " · shown" : ""))
          : "no agent tool") },
        { label: "Source", cell: ({ inst }) => (inst.sources.length ? inst.sources.map((s) => {
          const source = ctx.idx.sources.get(s.source);
          return el("span", { class: "sub" }, `${s.source}. ${source ? source.path : "source"}`, s.tier ? `, tier ${s.tier}` : "",
            s.in_layout ? "" : ", below where the layout puts skills");
        }) : "an agent tool's folder") },
        { label: "Variant", cell: ({ inst, variant }) => (variant && variant.reference
          ? el("span", { class: "badge reference" }, "reference")
          : registered.has(inst.id) ? el("span", { class: "badge registered", title: registered.get(inst.id) }, "registered fork")
            : el("span", { class: "badge differs" }, "differs")) },
        { label: "Compare", cell: ({ inst, variant }) => {
          if (!variant || variant.reference) return "-";
          const diff = own(own(ctx.bundle.diffs, skill.name), inst.variant);
          return diff ? [hashLink({ view: "diff", name: skill.name, variant: inst.variant }, "Compare"),
            el("span", { class: "sub" }, `${diff.files_changed} ${diff.files_changed === 1 ? "file differs" : "files differ"}${diff.truncated ? ", cut short" : ""}`)] : "-";
        } },
      ],
      rows,
    }),
    registered.size ? el("ul", { class: "note" }, [...registered.values()].map((r) => el("li", {}, `Registered in known_forks: ${r}`))) : null,
  ];
}

// The SKILL.md and Files tabs show one copy, the reference unless another is picked.
function copyTab(ctx, skill, insts, reference, section) {
  const preferred = insts.find((i) => i.id === chosenCopy.get(skill.name))
    || (ctx.tool && insts.find((i) => loadedBy(i, ctx.tool))) || reference;
  const area = el("div", {});
  const show = (inst) => fill(area, ...section(ctx, inst));
  const picker = insts.length > 1
    ? el("p", {}, el("label", { class: "field", for: "copy-pick" }, el("span", {}, "Copy shown"),
      el("select", { id: "copy-pick", on: { change: (e) => {
        const inst = ctx.idx.instances.get(e.target.value) || reference;
        chosenCopy.set(skill.name, inst.id);
        show(inst);
      } } }, insts.map((i) => el("option", { value: i.id, selected: i === preferred }, i.path)))))
    : null;
  show(preferred);
  return [picker, area];
}


function sizeFacts(ctx, inst) {
  if (!inst) return null;
  const text = own(ctx.bundle.texts, inst.id) || {};
  const linked = inst.not_counted; // an export counts nothing behind a link out of the skill's folder
  return el("div", {},
    facts([
      ["SKILL.md", linked ? "not counted: a link out of the skill's folder" : `${countOf(text.lines || 0, "line")}, ${countOf(inst.skill_md_bytes, "byte")}`],
      ["Listing (name and description)", `about ${inst.listing_tokens_estimate} tokens, an estimate`],
      ["Body", linked ? "not counted" : `about ${inst.body_tokens_estimate} tokens, an estimate`],
      ["Whole folder", `${countOf(inst.files, "file")}, ${countOf(inst.bytes, "byte")}, about ${estimateTokens(inst.bytes)} tokens, an estimate`],
    ]),
    el("p", { class: "note" }, `For the reference copy. ${ctx.idx.catalog.estimates}`));
}

function money(x) {
  if (x === null || x === undefined) return "-";
  return "$" + (x >= 0.01 || x === 0 ? x.toFixed(2) : x.toFixed(4));
}

export function helpsText(cell) {
  if (!cell) return "not evaluated";
  let text = `${cell.verdict}: ${helpNumbers(cell)}`;
  if (!cell.reportable) text += " (below the minimum)";
  if (cell.vs_placebo) text += `; against the placebo: ${cell.vs_placebo}`;
  return text;
}

export function versionText(cell) {
  if (!cell) return "none tested";
  const parts = [cell.decision];
  if (cell.try) parts.push(`try ${cell.try}`);
  if (cell.held_out) parts.push(`held-out ${cell.held_out.passed ? "passed" : "failed"} (use ${cell.held_out.use} of ${cell.held_out.budget})`);
  if (cell.judge_check === false) parts.push("judge check failed");
  if (cell.pass_rate_change !== null && cell.pass_rate_change !== undefined) {
    const pts = Math.round(cell.pass_rate_change * 100);
    parts.push(`pass rate ${pts >= 0 ? "+" : ""}${pts} points`);
  }
  if (cell.cost_flag) parts.push("costs more than double");
  return parts.join("; ");
}

function measureValue(name, row, days, skill, idx) {
  if (!row) return "not measured yet";
  switch (name) {
    case "Usage": return row.runs
      ? [`${countOf(row.runs, "run")} in ${countOf(row.sessions, "session")} over ${countOf(days, "day")}; last `,
        whenEl(row.last_used)]
      : `no runs in the last ${countOf(days, "day")}`;
    case "Cost": return row.cost_usd === null || row.cost_usd === undefined ? "not measured"
      : `${money(row.cost_usd)} over ${countOf(days, "day")}, ${money(row.cost_per_run_usd)} a run`;
    case "Files read": return filesReadText(row.files_read, (id) => toolName(idx, id))
      || `no run ended in the last ${countOf(days, "day")}`;
    case "Does it help": return helpsText(row.with_without);
    case "Latest new version": return versionText(row.new_version);
    case "Lint": return lintText(row.lint, skill);
    case "Scan": return scanText(row.scan, skill);
    default: return "not measured yet";
  }
}

function measures(ctx, name) {
  const m = ctx.bundle.measures;
  const row = m ? own(m.skills, name) : null;
  const when = (key) => {
    const cell = row && (key === "Does it help" ? row.with_without : key === "Latest new version" ? row.new_version : null);
    return cell && cell.evaluated_at ? cell.evaluated_at : "";
  };
  return el("div", { class: "measures" },
    m ? null : el("p", { class: "note" }, NO_MEASURES),
    table({
      caption: "Measures",
      columns: [
        { label: "Measure", cell: (r) => r[0] },
        { label: "Value", cell: (r) => [NOT_YET.has(r[0]) || !m ? "not measured yet" : measureValue(r[0], row, m.days, name, ctx.idx),
          when(r[0]) ? el("span", { class: "sub" }, "Last run ", whenEl(when(r[0]))) : null] },
      ],
      rows: MEASURES,
    }),
    el("details", { class: "how" }, el("summary", {}, "Where these numbers come from"),
      el("dl", { class: "facts" }, MEASURES.map(([name, how]) => [el("dt", {}, name), el("dd", {}, how)]))));
}

function skillEvals(ctx, name) {
  const records = evalRecords(ctx.bundle);
  if (!records) return el("p", { class: "note" }, NO_MEASURES);
  const mine = records.filter((r) => r.skill === name);
  return el("div", { class: "skill-evals" },
    mine.length
      ? el("ul", { class: "rows" }, mine.map((r) => {
        const st = recordState(r);
        return el("li", {}, verdictChip(st.kind, st.word), " ",
          hashLink({ view: "result", name, id: r.id }, `${r.kind === "new-version" ? "New version" : "With/without"}, `,
            whenEl(r.generated_at)));
      }))
      : el("p", { class: "note" }, "Nothing about this skill has been evaluated yet."),
    el("p", {}, hashLink({ view: "setup", skill: name }, "Set up a with/without test"), " · ",
      hashLink({ view: "setup", skill: name, candidate: true }, "Test a new version")));
}

// ---------- Scorecard ----------

function scorecardView(ctx) {
  const m = ctx.bundle.measures;
  if (!m) return { title: "Scorecard", node: el("div", {}, heading("Scorecard"), scoreTabs("scorecard"), el("p", {}, NO_MEASURES)) };
  const all = [...ctx.idx.skills.values()].map((s) => ({ ...(own(m.skills, s.name) || {}), name: s.name }));
  const evaluated = all.filter((r) => r.with_without).length;
  const tested = all.filter((r) => r.new_version).length;
  const hurting = scorecardRows(all, "hurts").length;
  let filter = "all";
  const box = el("div", {});
  const buttons = SCORE_FILTERS.map(([key, label]) => el("button", { type: "button", "aria-pressed": key === filter ? "true" : "false",
    data: { filter: key }, on: { click: () => { filter = key; draw(); } } }, label));
  const draw = () => {
    for (const b of buttons) setAttr(b, "aria-pressed", b.dataset.filter === filter ? "true" : "false");
    const rows = scorecardRows(all, filter);
    fill(box, rows.length ? table({
      caption: "Scorecard",
      tableClass: "scorecard",
      // On a phone each row is one line (name, chip, runs) and the whole row opens the skill (style.css).
      rowClass: (r) => (r.help.kind === "hurts" ? "hurt" : null),
      columns: [
        { label: "Skill", class: "name", cell: (r) => hashLink({ view: "skill", name: r.name }, r.name) },
        { label: "Does it help", class: "help", cell: (r) => [verdictChip(r.help.kind, r.help.word),
          r.with_without ? el("span", { class: "note numbers" }, ` ${helpNumbers(r.with_without)}`) : null] },
        { label: "Runs", num: true, class: "runs", cell: (r) => [String(r.runs || 0),
          el("span", { class: "unit" }, (r.runs || 0) === 1 ? " run" : " runs")] },
        { label: "Cost", num: true, class: "cost", cell: (r) => money(r.cost_usd) },
        { label: "Latest new version", class: "version", cell: (r) => versionText(r.new_version) },
      ],
      rows,
    }) : el("p", { class: "note", data: { state: "filtered-empty" } }, filter === "hurts"
      ? "No skill hurts in its latest with/without test." : "Every skill has a with/without test."));
  };
  draw();
  return { title: "Scorecard", node: el("div", {},
    heading("Scorecard"),
    scoreTabs("scorecard"),
    el("p", { class: "lede" }, `Use and cost over the last ${m.days} days, and the latest test results, for `
      + `${countOf(all.length, "skill")}: ${evaluated} evaluated against no skill`
      + `${hurting ? ` (${hurting} ${hurting === 1 ? "hurts" : "hurt"})` : ""}, ${tested} with a new version tested. `
      + "Made ", whenEl(m.generated_at), "."),
    el("div", { class: "filter-group", role: "group", "aria-label": "Show" }, buttons),
    box,
    el("p", { class: "note" }, "A skill that makes answers worse comes first. A value nobody measured shows as - or "
      + "no test, never as zero. Fill them with skill-hall usage, skill-hall usage collect and the with/without and "
      + "new-version tests.")) };
}

function textSection(ctx, inst) {
  const textBox = el("div", {}, loading("Loading the text..."));
  fillText(ctx, inst, textBox);
  const front = Object.entries(inst.frontmatter || {});
  return [
    el("p", { class: "note" }, "Copy at ", el("code", {}, inst.path)),
    el("h3", {}, "Front matter"),
    inst.parse_error && !inst.withheld ? el("p", {}, badge("PARSE"), ` ${inst.parse_error}`) : null,
    inst.withheld ? el("p", { class: "note" }, `Not shown: ${inst.withheld}.`) : front.length
      ? table({ caption: "Front matter", columns: [
        { label: "Key", cell: (kv) => el("code", {}, kv[0]) },
        { label: "Value", cell: (kv) => formatValue(kv[1]) },
      ], rows: front })
      : el("p", { class: "note" }, "No front matter could be read."),
    el("h3", {}, "SKILL.md"),
    textBox,
  ];
}

function filesSection(ctx, inst) {
  const files = own(ctx.bundle.files, inst.id) || { items: [], total: 0, truncated: false, basis: null };
  return [
    el("p", { class: "note" }, "Copy at ", el("code", {}, inst.path)),
    el("h3", {}, `Files (${files.total})`),
    el("p", { class: "note" }, files.basis === "git"
      ? "The files git lists for this folder, which the variant hash covers."
      : "The files found by walking the folder, less the ignore list, which the variant hash covers."),
    files.items.length
      ? table({ caption: "Files", columns: [
        { label: "Path", cell: (f) => el("code", {}, f.path) },
        { label: "Bytes", num: true, cell: (f) => String(f.bytes) },
        { label: "Kind", cell: (f) => (f.link ? "link" : "file") },
      ], rows: files.items })
      : null,
    files.truncated ? el("p", { class: "note" }, `Only the first ${files.items.length} of ${files.total} files are listed.`) : null,
  ];
}

function fillText(ctx, inst, box) {
  const text = own(ctx.bundle.texts, inst.id);
  if (!text || !text.file) {
    fill(box, el("p", { class: "note" }, text && text.withheld ? `Not shown: ${text.withheld}.` : "The text could not be read."));
    return;
  }
  ctx.getText(text.file).then((body) => {
    if (!ctx.current()) return;
    const lines = splitLines(body);
    const front = splitFrontmatter(lines);
    fill(box, 
      el("p", { class: "note" }, `${countOf(lines.length, "line")}; the shaded lines are the front matter.`,
        text.truncated ? ` Cut at ${ctx.bundle.caps.text_bytes} bytes; the file has ${text.bytes}.` : ""),
      el("pre", { class: "lines", "aria-label": "SKILL.md, numbered" },
        lines.map((line, i) => el("span", { class: i <= front.end ? "fm" : null }, line))));
  }).catch((err) => {
    if (ctx.current()) fill(box, el("p", { class: "note" }, `The text could not be loaded: ${err.message}`));
  });
}

// ---------- A diff between a copy and the reference ----------

function diffView(ctx) {
  const { idx, bundle } = ctx;
  const skill = idx.skills.get(ctx.route.name);
  const variant = skill && skill.variants.find((v) => v.variant === ctx.route.variant);
  const entry = variant && own(own(bundle.diffs, skill.name), variant.variant);
  if (!entry) {
    return {
      title: "No differences",
      node: el("div", {}, heading("No differences recorded"),
        el("p", {}, "This catalog has no differences for that copy."),
        skill ? el("p", {}, hashLink({ view: "skill", name: skill.name }, `Back to ${skill.name}`)) : null),
    };
  }
  const box = el("div", {}, loading("Loading the differences..."));
  ctx.getJSON(entry.file).then((d) => {
    if (ctx.current()) fill(box, ...diffBody(ctx, d));
  }).catch((err) => {
    if (ctx.current()) fill(box, el("p", { class: "note" }, `The differences could not be loaded: ${err.message}`));
  });
  return {
    title: `Differences in ${skill.name}`,
    node: el("div", {},
      el("p", { class: "crumb" }, hashLink({ view: "skill", name: skill.name }, `Back to ${skill.name}`)),
      heading(`Differences in ${skill.name}`),
      box),
  };
}

function diffBody(ctx, d) {
  const changed = d.files.filter((f) => f.status !== "same");
  const same = d.files.length - changed.length;
  const out = [
    facts([
      ["Reference", el("code", {}, d.reference.path)],
      ["This copy", el("code", {}, d.copy.path)],
    ]),
  ];
  if (ctx.tool) {
    const ref = ctx.idx.instances.get(d.reference.instance);
    const copy = ctx.idx.instances.get(d.copy.instance);
    const r = ref && loadedBy(ref, ctx.tool);
    const c = copy && loadedBy(copy, ctx.tool);
    const which = r && c ? "both" : r ? "the reference" : c ? "this copy" : "neither copy";
    out.push(el("p", { data: { shown: ctx.tool } }, `${shownFor(ctx)} loads ${which}.`));
  }
  out.push(el("p", {}, `${changed.length} ${changed.length === 1 ? "file differs" : "files differ"}; ${same} ${same === 1 ? "is" : "are"} the same.`,
    d.truncated ? ` The diff is cut at ${ctx.bundle.caps.diff_lines} lines.` : ""));
  for (const f of changed) {
    const stats = diffStats(f);
    out.push(el("div", { class: "file-head" },
      el("h3", {}, f.path),
      el("span", { class: "badge registered" }, f.status),
      f.status === "binary" ? null : el("span", { class: "note" }, `${stats.adds} added, ${stats.dels} removed`)));
    if (f.status === "binary" || (f.lines.length === 0 && f.sizes)) {
      const [a, b] = f.sizes || [null, null];
      out.push(el("p", { class: "note" }, `Binary, or too large or too long to compare line by line; sizes ${a === null ? "absent" : `${a} bytes`} and ${b === null ? "absent" : `${b} bytes`}.`));
    } else {
      out.push(el("pre", { class: "diff", "aria-label": `Changes to ${f.path}` },
        diffRows(f.lines).map((row) => el("span", { class: row.kind }, row.text))));
    }
    if (f.truncated) out.push(el("p", { class: "note" }, "The diff of this file is cut short."));
  }
  return out;
}

// ---------- Agent tools ----------

function toolsView(ctx) {
  const { idx } = ctx;
  const list = ctx.tool ? [idx.tools.get(ctx.tool)].filter(Boolean) : idx.catalog.agent_tools;
  return {
    title: "Agent tools",
    node: el("div", {},
      heading("Agent tools"),
      el("p", { class: "lede", data: { shown: ctx.tool || "all" } },
        "What each agent tool loads from the folders it reads on this machine, and what this version cannot read."),
      list.map((t) => toolCard(ctx, t))),
  };
}

function toolCard(ctx, tool) {
  const dups = ctx.idx.catalog.findings.filter((f) => f.kind === "DUPLICATE" && f.agent_tool === tool.id);
  return el("section", { class: "card", "aria-labelledby": `tool-${tool.id}`, data: { tool: tool.id } },
    el("h2", { id: `tool-${tool.id}` }, tool.name),
    facts([
      ["Skills listed from disk", el("span", { data: { count: "loads" } }, String(tool.loads))],
      ["Listing text", `about ${tool.listing_tokens_estimate} tokens for names and descriptions, an estimate`],
      ["Duplicates", el("span", { data: { count: "tool-duplicates" } }, String(dups.length))],
      ["Two skills of one name", tool.duplicate_rule],
    ]),
    dups.length ? el("ul", {}, dups.map((f) => el("li", {}, hashLink({ view: "skill", name: f.name }, f.name),
      ` listed as ${(f.listed_as || []).join(", ")}`))) : null,
    el("details", { class: "how" }, el("summary", {}, `Folders read (${tool.folders.length})`), table({
      caption: `Folders ${tool.name} reads`,
      columns: [
        { label: "Folder", cell: (f) => el("code", {}, f.path) },
        { label: "Kind", cell: (f) => (f.plugin ? `${ROLE_WORDS[f.role] || f.role} ${f.plugin}` : ROLE_WORDS[f.role] || f.role) },
        { label: "Skills sit", cell: (f) => DEPTH_WORDS[f.depth] || f.depth },
        { label: "Shown as", cell: (f) => (f.prefix ? `${f.prefix}:name` : "name") },
        { label: "On this machine", cell: (f) => (f.exists ? "yes" : "no") },
      ],
      rows: tool.folders,
    })),
    el("h3", {}, "Not read from disk"),
    el("ul", {}, tool.not_read.map((n) => el("li", {}, n))),
    tool.notes.length ? [el("h3", {}, "Notes"), el("ul", {}, tool.notes.map((n) => el("li", {}, n)))] : null,
    el("details", { class: "how" }, el("summary", {}, `Pages followed (${tool.docs.length})`),
      el("ul", {}, tool.docs.map((d) => el("li", {}, el("code", {}, d.url), ` (read ${d.checked}): ${d.says}`)))));
}

// ---------- Sources ----------

function sourcesView(ctx) {
  const { idx } = ctx;
  const who = shownFor(ctx);
  const loadedIn = (index) => {
    const names = new Set();
    for (const inst of idx.catalog.instances) {
      if (inst.sources.some((s) => s.source === index && s.in_layout) && loadedBy(inst, ctx.tool)) names.add(inst.name);
    }
    return names.size;
  };
  const columns = [
    { label: "#", num: true, cell: (s) => String(s.index) },
    { label: "Folder", cell: (s) => [el("code", {}, s.path), s.exists ? null : el("span", { class: "sub" }, badge("UNREADABLE"), " not found")] },
    { label: "Layout", cell: (s) => `${s.kind}, ${s.layout}` },
    { label: "Git", cell: (s) => gitCell(s.git) },
    { label: "Skills", num: true, cell: (s) => String(s.skills) },
  ];
  if (ctx.tool) columns.push({ label: `Loaded by ${who}`, num: true, cell: (s) => String(loadedIn(s.index)) });
  const list = idx.catalog.sources;
  return {
    title: "Sources",
    node: el("div", {},
      heading("Sources"),
      el("p", { class: "lede", data: { shown: ctx.tool || "all" } }, list.length
        ? "The skills folders named in the configuration, in order of precedence: the first one holds the reference copy."
        : "The configuration names no source; only the agent tools' folders were read."),
      el("p", { class: "note" }, `Configuration: ${idx.catalog.config.path}${idx.catalog.config.found ? "" : " (not found)"}`),
      list.length ? table({ caption: "Sources", columns, rows: list }) : null,
      fileSays(ctx)),
  };
}

// What the configuration file says about sources, beside what the scan found; the Settings page has the rest.
function fileSays(ctx) {
  const s = ctx.bundle.settings;
  if (!s) return null;
  const pre = el("pre", { class: "command", "aria-label": "The sources in the file", data: { snippet: "file-sources" } },
    sourcesYaml(s.sources));
  return el("section", { class: "card", "aria-labelledby": "file-says" },
    el("h2", { id: "file-says" }, "What the file says"),
    pre, copyButton(pre, "Copy"),
    el("p", { class: "note" }, hashLink({ view: "settings", section: "sources" }, "Settings: Sources"),
      " shows each line with the change to add or remove it."));
}

function gitCell(git) {
  if (!git) return "not in a git repository";
  const state = git.dirty === true ? "uncommitted changes" : git.dirty === false ? "no uncommitted changes" : "status unknown";
  return [el("code", {}, git.root), el("span", { class: "sub" }, git.head ? `commit ${git.head.slice(0, 12)}, ${state}` : `no commits, ${state}`)];
}
