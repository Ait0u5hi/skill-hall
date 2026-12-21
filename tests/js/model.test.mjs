// node --test: the web view's pure logic (routes, the agent-tool filter, findings, rows, filters, sorting, pages,
// the front-matter split, the diff model).

import { test } from "node:test";
import assert from "node:assert/strict";

import * as m from "../../src/skill_hall/web/model.js";

const HEX = "a".repeat(64);

function catalog() {
  const reach = (tool, name, loaded = true) => ({ agent_tool: tool, listed_as: name, via: "~/x", loaded });
  const inst = (id, path, name, variant, extra = {}) => ({
    id, path, name, variant, description: `About ${name}.`, frontmatter: { name }, seen_at: [path], sources: [],
    reached_by: [], counted: true, parse_error: null, body_tokens_estimate: 10, listing_tokens_estimate: 5, ...extra,
  });
  const instances = [
    inst("i1", "~/team/alpha", "alpha", "sha256:1", { sources: [{ source: 1, tier: null, in_layout: true }], reached_by: [reach("claude-code", "alpha")] }),
    inst("i2", "~/forks/alpha", "alpha", "sha256:2", { reached_by: [reach("codex", "alpha")], body_tokens_estimate: 40 }),
    inst("i3", "~/team/beta", "beta", "sha256:3", { sources: [{ source: 1, tier: null, in_layout: true }], reached_by: [reach("claude-code", "beta")] }),
    inst("i4", "~/plugins/kit/beta", "beta", "sha256:3", { reached_by: [reach("claude-code", "kit:beta")] }),
    inst("i5", "~/lib/core/gamma", "gamma", "sha256:5", {
      sources: [{ source: 2, tier: "core", in_layout: true }],
      reached_by: [reach("claude-code", "gamma"), reach("codex", "gamma"), reach("pi", "gamma", false)],
      description: "Shared by THREE tools.",
    }),
    inst("i6", "~/team/broken", "broken", "sha256:6", { sources: [{ source: 1, tier: null, in_layout: true }], parse_error: "bad" }),
    inst("i7", "~/team/__proto__", "__proto__", "sha256:7", { sources: [{ source: 1, tier: null, in_layout: true }], reached_by: [reach("codex", "__proto__")] }),
  ];
  const skill = (name, ids, variants, tools) => ({
    name, instances: ids, reference_variant: variants[0],
    variants: variants.map((v, n) => ({ variant: v, reference: n === 0, instances: ids.filter((id) => instances.find((i) => i.id === id).variant === v), registered_forks: [] })),
    agent_tools: tools,
  });
  return {
    schema: "skill-hall/catalog@0",
    generated_at: "2026-12-02T08:29:16Z",
    sources: [{ index: 1, path: "~/team" }, { index: 2, path: "~/lib" }],
    agent_tools: [{ id: "claude-code", name: "Claude Code" }, { id: "codex", name: "Codex" }, { id: "pi", name: "Pi" }],
    instances,
    skills: [
      skill("__proto__", ["i7"], ["sha256:7"], ["codex"]),
      skill("alpha", ["i1", "i2"], ["sha256:1", "sha256:2"], ["claude-code", "codex"]),
      skill("beta", ["i3", "i4"], ["sha256:3"], ["claude-code"]),
      skill("broken", ["i6"], ["sha256:6"], []),
      skill("gamma", ["i5"], ["sha256:5"], ["claude-code", "codex"]),
    ],
    findings: [
      { kind: "UNREADABLE", paths: ["~/missing"], message: "source folder does not exist" },
      { kind: "PARSE", name: "broken", instances: ["i6"], paths: ["~/team/broken/SKILL.md"], message: "front matter is not valid YAML" },
      { kind: "FORK", name: "alpha", instances: ["i2"], paths: ["~/forks/alpha"], message: "alpha has 2 variants" },
      { kind: "DUPLICATE", agent_tool: "claude-code", name: "beta", listed_as: ["beta", "kit:beta"], instances: ["i3", "i4"], paths: ["~/team/beta", "~/plugins/kit/beta"], message: "two betas" },
    ],
    summary: { skills: 5, instances: 7, variants: 6, findings: { DUPLICATE: 1, FORK: 1, PARSE: 1, UNREADABLE: 1 }, check: "fail" },
  };
}

// ---------- Routes ----------

test("a name survives formatRoute and parseRoute whatever it holds", () => {
  const names = ["plan-hardening", "a b", "a/b", "a?b#c&d=e", "%", "100%25", "<script>alert(1)</script>",
    "__proto__", "constructor", "ü-ñ-日本", "'quoted'", "..", ".", "x\ny", "+plus+", "back\\slash"];
  for (const name of names) {
    const hash = m.formatRoute({ view: "skill", name });
    assert.match(hash, /^#\/skill\/[^\s"<>\\#?]*$/, hash);
    assert.deepEqual(m.parseRoute(hash), { view: "skill", name });
    const diff = m.formatRoute({ view: "diff", name, variant: `sha256:${HEX}` });
    assert.deepEqual(m.parseRoute(diff), { view: "diff", name, variant: `sha256:${HEX}` });
  }
});

test("parseRoute names each view and refuses anything else", () => {
  for (const hash of ["", "#", "#/", "#//"]) assert.equal(m.parseRoute(hash).view, "overview", hash);
  assert.equal(m.parseRoute("#/tools").view, "tools");
  assert.equal(m.parseRoute("#/sources").view, "sources");
  assert.deepEqual(m.parseRoute("#/skills"), { view: "skills", query: m.emptyQuery() });
  for (const hash of ["#/skill/", "#/skill", "#/skill/%E0%A4%A", "#/skill/x/diff/abc", `#/skill/x/diff/${HEX.toUpperCase()}`,
    "#/skill/x/y", "#/nothing", "#/tools/x", "#/skills/x", "#/skill//diff/" + HEX]) {
    assert.equal(m.parseRoute(hash).view, "notfound", hash);
  }
});

test("the skills query is read strictly and written in one order, defaults left out", () => {
  const route = m.parseRoute("#/skills?tier=core&q=Plan+x&finding=FORK&page=3&sort=size&source=2");
  assert.deepEqual(route.query, { q: "Plan x", source: "2", finding: "FORK", tier: "core", machine: "", sort: "size", page: 3 });
  assert.equal(m.parseRoute("#/skills?machine=build-box").query.machine, "build-box");
  assert.equal(m.parseRoute("#/skills?machine=Bad%2Fname").query.machine, "", "a name the hub could not have");
  assert.equal(m.formatRoute({ view: "skills", query: { machine: "desk" } }), "#/skills?machine=desk");
  assert.equal(m.formatRoute(route), "#/skills?q=Plan+x&source=2&finding=FORK&tier=core&sort=size&page=3");
  const odd = m.parseRoute("#/skills?finding=BAD&page=-3&sort=evil&source=abc").query;
  assert.deepEqual(odd, m.emptyQuery());
  assert.equal(m.parseRoute("#/skills?page=0").query.page, 1);
  assert.equal(m.parseRoute("#/skills?finding=none").query.finding, "none");
  assert.equal(m.formatRoute({ view: "skills", query: m.emptyQuery() }), "#/skills");
  assert.equal(m.formatRoute({ view: "skills", query: { q: "<b>&\"" } }), "#/skills?q=%3Cb%3E%26%22");
});

// ---------- Findings and the agent-tool filter ----------

test("findingsFor keeps what concerns the chosen agent tool, and every finding for all of them", () => {
  const idx = m.indexCatalog(catalog());
  assert.equal(m.findingsFor(idx, "").length, 4);
  assert.deepEqual(m.findingsFor(idx, "claude-code").map((f) => f.kind).sort(), ["DUPLICATE", "FORK", "UNREADABLE"]);
  assert.deepEqual(m.findingsFor(idx, "codex").map((f) => f.kind).sort(), ["FORK", "UNREADABLE"]);
  assert.deepEqual(m.findingsFor(idx, "pi").map((f) => f.kind), ["UNREADABLE"]);
});

test("rankFindings puts DUPLICATE, then FORK, then PARSE, then UNREADABLE", () => {
  const idx = m.indexCatalog(catalog());
  assert.deepEqual(m.rankFindings(idx.catalog.findings).map((f) => f.kind), ["DUPLICATE", "FORK", "PARSE", "UNREADABLE"]);
});

test("counts follow the agent tool, and equal the summary for all of them", () => {
  const idx = m.indexCatalog(catalog());
  assert.deepEqual(m.counts(idx, ""), { skills: 5, copies: 7, variants: 6, duplicates: 1, forks: 1, parse: 1, unreadable: 1 });
  assert.deepEqual(m.counts(idx, "claude-code"), { skills: 3, copies: 4, variants: 4, duplicates: 1, forks: 1, parse: 0, unreadable: 1 });
  assert.deepEqual(m.counts(idx, "pi"), { skills: 0, copies: 0, variants: 0, duplicates: 0, forks: 0, parse: 0, unreadable: 1 });
});

test("the next step names the top-ranked finding, and there is none when all is clear", () => {
  const idx = m.indexCatalog(catalog());
  const step = m.nextStep(idx, "");
  assert.equal(step.finding.kind, "DUPLICATE");
  assert.equal(step.title, "Claude Code reads 2 copies of beta");
  assert.deepEqual(step.where, ["~/team/beta", "~/plugins/kit/beta"]);
  assert.equal(m.nextStep(idx, "codex").finding.kind, "FORK");
  const clear = catalog();
  clear.findings = [];
  assert.equal(m.nextStep(m.indexCatalog(clear), ""), null);
});

test("every finding has a headline and a fix in words, and the next step reads the same advice", () => {
  const idx = m.indexCatalog(catalog());
  const titles = Object.fromEntries(idx.catalog.findings.map((f) => [f.kind, m.findingAdvice(idx, f).title]));
  assert.deepEqual(titles, {
    DUPLICATE: "Claude Code reads 2 copies of beta",
    UNREADABLE: "A configured source folder does not exist",
    PARSE: "The front matter of broken cannot be read",
    FORK: "alpha has a copy that differs from its reference",
  });
  for (const f of idx.catalog.findings) assert.ok(m.findingAdvice(idx, f).action.length > 20, f.kind);
  const other = m.findingAdvice(idx, { kind: "UNREADABLE", paths: ["~/x.toml"], message: "not valid TOML" });
  assert.equal(other.title, "Part of the configuration could not be read");
  assert.deepEqual(m.nextStep(idx, "").title, m.findingAdvice(idx, m.rankFindings(idx.catalog.findings)[0]).title);
});

// ---------- Rows, filters, sorting, pages ----------

test("skill rows carry findings, the shared tag, tiers and sources", () => {
  const idx = m.indexCatalog(catalog());
  const rows = Object.fromEntries(m.skillRows(idx, "").map((r) => [r.name, r]));
  assert.deepEqual(rows.beta.findings, ["DUPLICATE"]);
  assert.deepEqual(rows.alpha.findings, ["FORK"]);
  assert.equal(rows.gamma.shared, 3, "one folder reached by three agent tools");
  assert.equal(rows.beta.shared, 0, "two folders of one name are a duplicate, not a shared folder");
  assert.deepEqual(rows.gamma.tiers, ["core"]);
  assert.deepEqual(rows.alpha.sources, [1]);
  assert.equal(rows.alpha.description, "About alpha.");
  assert.equal(rows.__proto__.name, "__proto__");
  assert.deepEqual(m.skillRows(idx, "codex").map((r) => r.name).sort(), ["__proto__", "alpha", "gamma"]);
});

test("filters match names and descriptions without case, and narrow by source, tier and finding", () => {
  const rows = m.skillRows(m.indexCatalog(catalog()), "");
  const names = (q) => m.filterRows(rows, q).map((r) => r.name).sort();
  assert.deepEqual(names({ q: "ALPHA" }), ["alpha"]);
  assert.deepEqual(names({ q: "three tools" }), ["gamma"]);
  assert.deepEqual(names({ source: "2" }), ["gamma"]);
  assert.deepEqual(names({ tier: "core" }), ["gamma"]);
  assert.deepEqual(names({ finding: "FORK" }), ["alpha"]);
  assert.deepEqual(names({ finding: "none" }), ["__proto__", "gamma"]);
  assert.deepEqual(names({ q: "  " }), ["__proto__", "alpha", "beta", "broken", "gamma"]);
  assert.deepEqual(names({ q: "zzz" }), []);
});

test("a row with no description text, as in a skill whose description is withheld, never stops a search", () => {
  const rows = m.skillRows(m.indexCatalog(catalog()), "").map((r) => (r.name === "beta" ? { ...r, description: null } : r));
  assert.deepEqual(m.filterRows(rows, { q: "three tools" }).map((r) => r.name), ["gamma"]);
  assert.deepEqual(m.filterRows(rows, { q: "BETA" }).map((r) => r.name), ["beta"]);
});

test("each sort orders as named, with the name breaking ties", () => {
  const rows = m.skillRows(m.indexCatalog(catalog()), "");
  const order = (key) => m.sortRows(rows, key).map((r) => r.name);
  assert.deepEqual(order("name"), ["__proto__", "alpha", "beta", "broken", "gamma"]);
  assert.deepEqual(order("findings"), ["beta", "alpha", "broken", "__proto__", "gamma"]);
  assert.deepEqual(order("copies"), ["alpha", "beta", "__proto__", "broken", "gamma"]);
  assert.deepEqual(order("tools"), ["alpha", "gamma", "__proto__", "beta", "broken"]);
  assert.deepEqual(order("not-a-sort"), order("name"));
  assert.notEqual(m.sortRows(rows, "name"), rows, "a new array");
});

test("pages hold 200 rows, and a page past the end shows the last one", () => {
  const rows = Array.from({ length: 450 }, (_, i) => ({ name: String(i) }));
  assert.deepEqual([m.paginate(rows, 1).items.length, m.paginate(rows, 1).pages], [200, 3]);
  assert.equal(m.paginate(rows, 3).items.length, 50);
  assert.equal(m.paginate(rows, 9).page, 3);
  assert.equal(m.paginate(rows, 0).page, 1);
  assert.deepEqual(m.paginate([], 1), { items: [], page: 1, pages: 1, total: 0 });
});

// ---------- Text and diffs ----------

test("the front matter is split as the catalog reads it", () => {
  assert.deepEqual(m.splitFrontmatter(m.splitLines("---\nname: a\n---\nbody\nmore\n")), { end: 2, body: 2 });
  assert.deepEqual(m.splitFrontmatter(m.splitLines("---\r\nname: a\r\n--- \r\nbody\r\n")), { end: 2, body: 1 });
  assert.deepEqual(m.splitFrontmatter(m.splitLines("no front matter\n")), { end: -1, body: 1 });
  assert.deepEqual(m.splitFrontmatter(m.splitLines("---\nname: a\nnever closed\n")), { end: -1, body: 3 });
  assert.deepEqual(m.splitFrontmatter([]), { end: -1, body: 0 });
  assert.deepEqual(m.splitLines("a\n\nb"), ["a", "", "b"]);
});

test("diff rows are classed by their first character, headers only at the top", () => {
  const rows = m.diffRows(["--- reference/SKILL.md", "+++ copy/SKILL.md", "@@ -1,2 +1,2 @@", " same", "-old",
    "+new", "--- a removed line that starts with dashes", "+++ an added one with pluses", "\\ No newline at end of file"]);
  assert.deepEqual(rows.map((r) => r.kind), ["meta", "meta", "hunk", "ctx", "del", "add", "del", "add", "meta"]);
  assert.deepEqual(m.diffStats({ lines: rows.map((r) => r.text) }), { adds: 2, dels: 2 });
  assert.deepEqual(m.diffRows(undefined), []);
});

// ---------- Guards ----------

test("only the bundle's own text and diff files may be fetched", () => {
  assert.equal(m.bundlePath(`texts/${HEX}.txt`), `texts/${HEX}.txt`);
  assert.equal(m.bundlePath(`diffs/${"b".repeat(32)}.json`), `diffs/${"b".repeat(32)}.json`);
  for (const bad of ["../catalog.json", `texts/../${HEX}.txt`, `/texts/${HEX}.txt`, "https://example.invalid/x.txt",
    `texts/${HEX}.txt?x`, "catalog.json", null, 42]) {
    assert.equal(m.bundlePath(bad), null, String(bad));
  }
});

test("own() never returns what an object inherits", () => {
  assert.equal(m.own({}, "__proto__"), undefined);
  assert.equal(m.own({}, "constructor"), undefined);
  assert.equal(m.own(JSON.parse('{"__proto__": {"x": 1}}'), "__proto__").x, 1);
  assert.equal(m.own(null, "a"), undefined);
});

test("small formatters", () => {
  assert.equal(m.estimateTokens(10), 3);
  assert.equal(m.estimateTokens(0), 0);
  assert.equal(m.estimateTokens(-5), 0);
  assert.equal(m.formatValue(["a", "b"]), "a, b");
  assert.equal(m.formatValue({ a: 1 }), '{"a":1}');
  assert.equal(m.formatValue(3), "3");
  assert.equal(m.formatTime("2026-12-02T08:29:16Z"), "2026-12-02 08:29 UTC");
});

test("countOf pairs a count with the right form of its noun", () => {
  assert.equal(m.countOf(1, "attempt"), "1 attempt");
  assert.equal(m.countOf(2, "attempt"), "2 attempts");
  assert.equal(m.countOf(1, "file"), "1 file");
  assert.equal(m.countOf(0, "file"), "0 files");
  assert.equal(m.countOf(2, "copy", "copies"), "2 copies");
  assert.equal(m.countOf(1, "copy", "copies"), "1 copy");
});

test("whenText is relative when recent, in the reader's zone, with the exact UTC time kept", () => {
  const now = new Date("2026-12-14T15:00:00Z");
  const opt = { locale: "en-US", timeZone: "America/Chicago" }; // 09:00 on Dec 14 there
  const w = (iso) => m.whenText(iso, now, opt).text;
  assert.equal(w("2026-12-14T14:59:30Z"), "just now");
  assert.equal(w("2026-12-14T14:55:00Z"), "5 minutes ago");
  assert.equal(w("2026-12-14T14:59:00Z"), "1 minute ago");
  assert.equal(w("2026-12-14T07:00:00Z"), "today, 1:00 AM");
  assert.equal(w("2026-12-13T07:00:00Z"), "yesterday, 1:00 AM");
  assert.equal(w("2026-12-14T05:00:00Z"), "yesterday, 11:00 PM", "the day boundary is the reader's, not UTC's");
  assert.equal(w("2026-12-12T07:00:00Z"), "2 days ago");
  assert.equal(w("2026-11-02T08:29:16Z"), "Nov 2, 2026");
  assert.equal(m.whenText("2026-12-02T08:29:16Z", now, opt).exact, "2026-12-02 08:29 UTC");
  assert.equal(w(""), "-");
  assert.equal(w("not a time"), "not a time");
});

test("offered keeps a chosen value the list no longer holds, so the control shows what filters the rows", () => {
  const options = [["", "All tiers"], ["core", "core"]];
  assert.deepEqual(m.offered(options, "core", "x"), options);
  assert.deepEqual(m.offered(options, "", "x"), options);
  assert.deepEqual(m.offered(options, "domain", "not here"), [...options, ["domain", "domain (not here)"]]);
});

// ---------- Eval records ----------

function withWithout(extra = {}) {
  const arm = (activated, attempts = 60) => ({ attempts, usable: attempts, success_rate: 0.5, wall_seconds: 600, tool_calls: 120,
    tool_errors: null, activation_rate: activated / attempts, activated_attempts: activated, infra_errors: 0, no_answer: 1,
    spec_leaks: 0, tokens: 60000 });
  const comp = (rate, lo, hi, verdict) => ({ verdict, verdict_note: null, prompts: 20, pairs: 120, win_rate: rate,
    interval: [lo, hi], sign_flip_p: [0.002, 0.998], length_controlled: rate - 0.02, wins: 80, losses: 30, ties: 10,
    swap_agreement: 0.9, judge_errors: 0, per_prompt: [{ label: "P2", score: 0.25 }, { label: "P10", score: 0.5 }, { label: "P1", score: 0.75 }] });
  return {
    id: "2026-12-12T10-00-00Z", kind: "with-without", skill: "tidy", generated_at: "2026-12-12T10:00:00Z",
    method: { k: 3, min_prompts: 20, sandbox: "container", judge_model: "sonnet", max_dev_tries: null },
    runner: { version: "0.26.0", backend: "claude-code", model: null },
    arms: { with: arm(58), without: arm(0), placebo: arm(57) },
    comparisons: { vs_without: comp(0.71, 0.62, 0.79, "helps"), vs_placebo: comp(0.66, 0.57, 0.75, "helps") },
    noise: comp(0.5, 0.44, 0.56, "no detectable effect"),
    judge_check: { pairs: 12, canary_wins: 0, passed: true },
    result: { verdict: "helps", decision: null, reportable: true, not_reportable_because: [], win_rate: 0.71,
      interval: [0.62, 0.79], prompts: 20, vs_placebo: "helps" },
    ...extra,
  };
}

test("eval routes round-trip, and an id must look like a record's file name", () => {
  for (const route of [{ view: "evals", show: "all" }, { view: "evals", show: "hurts" }, { view: "evals", show: "new" },
    { view: "result", name: "a b/c", id: "2026-12-12T10-00-00Z" },
    { view: "setup", skill: "tidy", candidate: true }, { view: "setup", skill: "", candidate: false }]) {
    assert.deepEqual(m.parseRoute(m.formatRoute(route)), route);
  }
  assert.equal(m.parseRoute("#/result/tidy/..%2F..%2Fetc").view, "notfound");
  assert.equal(m.parseRoute("#/result/tidy").view, "notfound");
  // The Evals filter rides in the hash; All leaves it out, and an unknown value reads as All.
  assert.equal(m.formatRoute({ view: "evals" }), "#/evals");
  assert.equal(m.formatRoute({ view: "evals", show: "all" }), "#/evals");
  assert.equal(m.formatRoute({ view: "evals", show: "noverdict" }), "#/evals?show=noverdict");
  assert.equal(m.formatRoute({ view: "evals", show: "<x>" }), "#/evals");
  assert.deepEqual(m.parseRoute("#/evals?show=__proto__"), { view: "evals", show: "all" });
  assert.deepEqual(m.parseRoute("#/evals"), { view: "evals", show: "all" });
});

test("the Evals filter chips keep the records of their kind", () => {
  const nv = (decision) => ({ kind: "new-version", result: { decision } });
  const recs = [withWithout(), withWithout({ result: { ...withWithout().result, verdict: "hurts" } }),
    withWithout({ result: { ...withWithout().result, verdict: "not loaded", reportable: false } }),
    withWithout({ result: { ...withWithout().result, reportable: false, not_reportable_because: ["k under 3"] } }),
    withWithout({ result: { ...withWithout().result, verdict: "no detectable effect" } }),
    nv("accept"), nv("reject: worse")];
  const sizes = Object.fromEntries(m.EVAL_FILTERS.map(([key]) => [key, m.filterRecords(recs, key).length]));
  assert.deepEqual(sizes, { all: 7, helps: 1, hurts: 1, noverdict: 2, new: 2 });
  // A rejected new version is not a with/without result that hurts.
  assert.ok(m.filterRecords(recs, "hurts").every((r) => r.kind !== "new-version"));
  assert.deepEqual(m.filterRecords(null, "all"), []);
});

test("the interval track puts the interval and the point on its cells; nothing for a value not recorded", () => {
  assert.deepEqual(m.trackCells([0.29, 0.51], 0.4, 50), { lo: 14, hi: 25, at: 20 });
  assert.deepEqual(m.trackCells([0, 1], 1, 50), { lo: 0, hi: 49, at: 49 });
  assert.deepEqual(m.trackCells(null, null, 50), { lo: -1, hi: -1, at: -1 });
  assert.deepEqual(m.trackCells([0.2, null], 0.3, 50), { lo: -1, hi: -1, at: 15 });
});

test("a record's state: the verdict, or why there is none", () => {
  assert.deepEqual(m.recordState(withWithout()), { kind: "helps", word: "helps", why: "" });
  const nl = withWithout({ result: { ...withWithout().result, verdict: "not loaded", reportable: false } });
  assert.equal(m.recordState(nl).word, "not loaded");
  const nr = withWithout({ result: { ...withWithout().result, reportable: false, not_reportable_because: ["12 prompts", "k=2"] } });
  assert.deepEqual(m.recordState(nr), { kind: "noverdict", word: "not reportable", why: "12 prompts; k=2" });
  const nv = { ...withWithout(), kind: "new-version", result: { decision: "reject: a task the version in use passes now fails" } };
  assert.deepEqual(m.recordState(nv), { kind: "hurts", word: "reject", why: "a task the version in use passes now fails" });
  assert.equal(m.decisionKind("accept"), "helps");
  assert.equal(m.decisionKind("inconclusive: no detectable gain"), "noverdict");
});

test("verdict counts cover every skill, and a skill with no result is not measured, never a zero", () => {
  const measures = { skills: {
    a: { with_without: { verdict: "helps", reportable: true } },
    b: { with_without: { verdict: "hurts", reportable: true } },
    c: { with_without: { verdict: "helps", reportable: false } },
    d: { with_without: { verdict: "not loaded", reportable: false } },
    e: { with_without: null },
  } };
  assert.deepEqual(m.verdictCounts(measures, ["a", "b", "c", "d", "e", "f"]),
    { helps: 1, hurts: 1, none: 0, noverdict: 2, unmeasured: 2 });
  assert.deepEqual(m.verdictCounts({ skills: {} }, ["__proto__"]).unmeasured, 1);
});

test("trust checks say what passed, what failed and what nobody checked", () => {
  const checks = m.trustChecks(withWithout());
  const by = Object.fromEntries(checks.map((c) => [c.label, c]));
  assert.equal(by["Enough data"].state, "ok");
  assert.equal(by["Skill loaded"].state, "ok");
  assert.match(by["Skill loaded"].detail, /with 58 of 60 attempts/);
  assert.equal(by["Judge canaries"].state, "ok");
  assert.equal(by["Spec leaks"].state, "ok");
  assert.equal(by["Infrastructure errors"].state, "ok");
  assert.equal(by["Judge against labels"].state, "unchecked");
  assert.equal(by.Sandbox.state, "info");

  const bad = withWithout({ method: { k: 2, min_prompts: 20, sandbox: null }, judge_check: { pairs: 12, canary_wins: 1, passed: false } });
  bad.arms.with = { ...bad.arms.with, activated_attempts: 0, spec_leaks: 2, infra_errors: 9 };
  const b = Object.fromEntries(m.trustChecks(bad).map((c) => [c.label, c]));
  for (const label of ["Enough data", "Skill loaded", "Judge canaries", "Spec leaks", "Infrastructure errors"]) {
    assert.equal(b[label].state, "fail", label);
  }
  assert.equal(b.Sandbox.state, "unchecked");

  const empty = withWithout({ arms: {}, judge_check: null, comparisons: {} });
  const e = Object.fromEntries(m.trustChecks(empty).map((c) => [c.label, c]));
  assert.equal(e["Enough data"].state, "unchecked");
  assert.equal(e["Spec leaks"].state, "unchecked");
  assert.equal(e["Infrastructure errors"].detail, "not recorded");
  const half = withWithout({ arms: { with: { attempts: 60 } } });
  const hb = Object.fromEntries(m.trustChecks(half).map((c) => [c.label, c]));
  assert.equal(hb["Skill loaded"].detail, "with: 60 attempts, loads not recorded");
});

test("the judge's agreement with a person's labels is shown when a check of the same judge exists", () => {
  const plain = Object.fromEntries(m.trustChecks(withWithout()).map((c) => [c.label, c]));
  assert.match(plain["Judge against labels"].detail, /has not been checked/);
  assert.equal(plain.Home.state, "unchecked", "older records say nothing of the home");
  const check = { pairs: 20, agree: 15, rate: 0.75, interval: [0.53, 0.89], opposite: 1, both_picked: 12, enough: true };
  const rec = withWithout({ judge_labels: check });
  rec.method.home = "scratch";
  const by = Object.fromEntries(m.trustChecks(rec).map((c) => [c.label, c]));
  assert.equal(by["Judge against labels"].state, "info");
  assert.equal(by["Judge against labels"].detail,
    "agreed with a person on 15 of 20 pairs (75%, 95% interval 53% to 89%); picked the other answer on 1 of 12 where both picked one");
  assert.equal(by.Home.state, "ok");
  const small = Object.fromEntries(m.trustChecks(withWithout({ judge_labels: { ...check, pairs: 8, agree: 6, enough: false } }))
    .map((c) => [c.label, c]));
  assert.equal(small["Judge against labels"].state, "fail");
  assert.match(small["Judge against labels"].detail, /too few pairs to lean on/);
  assert.match(m.labelsText({ ...check, labeler: "model", labeler_model: "claude-fable-5-2" }),
    /^agreed with claude-fable-5-2 \(a model, not a person\) on 15 of 20 pairs/);
  assert.equal(m.labelsText(null), null);
  assert.equal(m.labelsText({ pairs: 0, agree: 0 }), null);
});

test("per-prompt rows sort by number and tally won, lost and tied", () => {
  const { rows, tally } = m.promptRows(withWithout().comparisons.vs_without);
  assert.deepEqual(rows.map((r) => r.label), ["P1", "P2", "P10"]);
  assert.deepEqual(tally, { won: 1, lost: 1, tied: 1 });
  const scores = m.promptRows(withWithout().comparisons.vs_without).byScore.map((r) => r.score);
  assert.deepEqual(scores, [...scores].sort((a, b) => b - a), "the dot strip runs from the highest score down");
  const unscored = m.promptRows({ per_prompt: [{ label: "P1", score: null }, { label: "P2", score: 0.2 }, { label: "P3", score: 0.9 }] });
  assert.deepEqual(unscored.byScore.map((r) => r.label), ["P3", "P2", "P1"], "a prompt with no score goes last");
  assert.deepEqual(m.promptRows(null), { rows: [], byScore: [], tally: { won: 0, lost: 0, tied: 0 } });
});

test("the interval rows carry the noise band; percentages never invent a value", () => {
  const { rows, noise } = m.intervalRows(withWithout());
  assert.deepEqual(rows.map((r) => r.label), ["vs without", "vs placebo"]);
  assert.deepEqual(noise.interval, [0.44, 0.56]);
  assert.equal(m.pctText(null), "-");
  assert.equal(m.rangeText(null), "-");
  assert.equal(m.rangeText([0.62, 0.79]), "62 to 79%");
});

test("the gate's checks: a protected regression, the pass rate, the held-out spec", () => {
  const rec = { ...withWithout(), kind: "new-version", try: 2, regressions: ["P2"],
    comparisons: { candidate_vs_current: { verdict: "no detectable effect", win_rate: 0.52, interval: [0.41, 0.63] } },
    pass_rate: { tasks: 20, change: -0.08, interval: [-0.21, 0.05], margin: 0.1, status: "may be worse" },
    cost: { tokens_ratio: 1.3, wall_ratio: 1.1, flag: false }, held_out: { ran: false }, candidate_folder: "9f3c000e21",
    method: { k: 3, min_prompts: 20, sandbox: "container", max_dev_tries: 3 } };
  const by = Object.fromEntries(m.gateChecks(rec).map((c) => [c.label, c]));
  assert.equal(by["Protected regressions"].state, "fail");
  assert.match(by["Protected regressions"].detail, /P2/);
  assert.equal(by["Pass rate change"].state, "fail");
  assert.match(by["Pass rate change"].detail, /-8 points, lower bound -21/);
  assert.match(by["Held-out spec"].detail, /try 2 of 3 on this spec/);
  const past = Object.fromEntries(m.gateChecks({ ...rec, try: 4 }).map((c) => [c.label, c]));
  assert.match(past["Held-out spec"].detail, /try 4, past the limit of 3: confirm on held-out prompts/);
  assert.doesNotMatch(past["Held-out spec"].detail, /4 of 3/);
  assert.equal(by["Cost against the version in use"].state, "info");
  const unknown = m.gateChecks({ ...rec, regressions: [], pass_rate: { status: "unknown", change: null } });
  assert.equal(unknown.find((c) => c.label === "Pass rate change").state, "unchecked");
});

test("the setup form builds a quoted command and warns about settings that cannot report", () => {
  const RUN = ["skill-hall", "run-it"];
  assert.equal(m.evalCommand({}), "skill-hall COMMAND SPEC");
  assert.equal(m.evalCommand({}, RUN), "skill-hall run-it SPEC");
  assert.equal(m.evalCommand({ spec: "specs/tidy.yaml", k: "3", judge: "sonnet", container: "img" }, RUN),
    "skill-hall run-it specs/tidy.yaml --judge-model sonnet --container img");
  assert.equal(m.evalCommand({ spec: "my spec's.yaml", k: "5", noPlacebo: true }, RUN),
    "skill-hall run-it 'my spec'\\''s.yaml' --k 5 --no-placebo");
  assert.equal(m.evalCommand({ spec: "s.yaml", candidate: true, candidateMd: "new/SKILL.md", heldOut: "h.yaml", noPlacebo: true }, RUN),
    "skill-hall run-it s.yaml --candidate new/SKILL.md --held-out h.yaml");
  assert.equal(m.shellWord("$(rm -rf ~)"), "'$(rm -rf ~)'");
  const warn = m.setupWarnings({ k: "2", judge: "", container: "", spec: "" });
  assert.equal(warn.length, 3, "no judge named means the calibrated default, which needs no warning");
  assert.deepEqual(m.setupWarnings({ k: "3", judge: "sonnet", container: "img", spec: "s.yaml" }), []);
});

test("the judge list: the calibrated judge passes none, another model asks for its name, an alias passes through", () => {
  const RUN = ["skill-hall", "eval"];
  const base = { spec: "s.yaml", k: "3", container: "img" };
  assert.equal(m.JUDGE_CHOICES[0][0], "calibrated", "the calibrated judge comes first");
  assert.match(m.JUDGE_CHOICES[0][1], new RegExp(m.DEFAULT_JUDGE_MODEL));
  assert.equal(m.evalCommand({ ...base, judgePick: "calibrated" }, RUN), "skill-hall eval s.yaml --container img");
  assert.deepEqual(m.setupWarnings({ ...base, judgePick: "calibrated" }), []);
  assert.equal(m.evalCommand({ ...base, judgePick: "other", judge: "" }, RUN), "skill-hall eval s.yaml --judge-model MODEL --container img");
  assert.equal(m.evalCommand({ ...base, judgePick: "other", judge: "my-model" }, RUN), "skill-hall eval s.yaml --judge-model my-model --container img");
  assert.equal(m.evalCommand({ ...base, judgePick: "opus", judge: "ignored" }, RUN), "skill-hall eval s.yaml --judge-model opus --container img");
  assert.equal(m.evalCommand({ ...base, judgePick: "default" }, RUN), "skill-hall eval s.yaml --judge-model default --container img");
  assert.equal(m.evalCommand({ ...base, judgePick: "nonsense" }, RUN), "skill-hall eval s.yaml --container img");
  assert.match(m.setupWarnings({ ...base, judgePick: "other", judge: "" })[0], /^Name the judge model: MODEL/);
  assert.deepEqual(m.setupWarnings({ ...base, judgePick: "other", judge: "x" }), []);
  assert.deepEqual(m.setupWarnings({ ...base, judgePick: "haiku" }), []);
  assert.match(m.setupWarnings({ ...base, judgePick: "default" })[0], /^Claude Code's default model may be the agent's own/);
});

test("the setup form names a skill the catalog does not hold, and stays quiet for one it does", () => {
  const base = { spec: "s.yaml", k: "3", judge: "sonnet", container: "img" };
  assert.deepEqual(m.setupWarnings({ ...base, skill: "tidy" }, ["tidy", "lint"]), []);
  assert.match(m.setupWarnings({ ...base, skill: "tdy" }, ["tidy"])[0], /^No skill named tdy in this catalog/);
  assert.deepEqual(m.setupWarnings({ ...base, skill: "tdy" }), [], "no catalog given: no check");
});

test("tier counts read where copies sit in a tiered source", () => {
  const idx = m.indexCatalog(catalog());
  assert.deepEqual(m.tierCounts(idx), [["core", 1]]);
});

// ---------- Leading with the verdict ----------

function measures(cells) {
  return { days: 30, skills: Object.fromEntries(Object.entries(cells).map(([name, ww]) => [name, { runs: 1, with_without: ww }])) };
}
const HURTS = { verdict: "hurts", win_rate: 0.4, interval: [0.29, 0.51], prompts: 20, reportable: true, vs_placebo: "hurts" };
const HELPS = { verdict: "helps", win_rate: 0.74, interval: [0.63, 0.85], prompts: 24, reportable: true };

test("a with/without cell becomes one chip: helps, hurts, no effect, no verdict or no test", () => {
  assert.deepEqual(m.helpState(undefined), { kind: "untested", word: "no test" });
  assert.deepEqual(m.helpState(HELPS), { kind: "helps", word: "helps" });
  assert.deepEqual(m.helpState(HURTS), { kind: "hurts", word: "hurts" });
  assert.deepEqual(m.helpState({ ...HELPS, verdict: "no detectable effect" }), { kind: "none", word: "no effect" });
  assert.deepEqual(m.helpState({ ...HURTS, reportable: false }), { kind: "noverdict", word: "no verdict" });
  assert.deepEqual(m.helpState({ ...HELPS, verdict: "not loaded" }), { kind: "noverdict", word: "no verdict" });
  assert.equal(m.helpNumbers(HURTS), "40% win · 29 to 51% · 20 prompts");
  assert.equal(m.helpNumbers({ verdict: "not loaded", reportable: false }), "no numbers recorded");
  assert.equal(m.helpNumbers({ verdict: "not loaded", reportable: false, prompts: 12 }), "no win rate · 12 prompts");
  assert.equal(m.helpNumbers({ win_rate: 0.5, prompts: 1 }), "50% win · 1 prompt");
  assert.doesNotMatch(m.helpNumbers({ prompts: 12 }), /(^|\s)-(\s|,|$)/, "no bare dash inside the words");
  assert.equal(m.helpNumbers(null), "");
});

test("the scorecard puts a skill that hurts first, and filters to hurts or to no test", () => {
  const rows = [
    { name: "busy", runs: 50, cost_usd: 5, with_without: HELPS },
    { name: "bad", runs: 2, cost_usd: 0.1, with_without: HURTS },
    { name: "worse", runs: 1, cost_usd: null, with_without: { ...HURTS, win_rate: 0.2 } },
    { name: "fresh", runs: 9 },
  ];
  assert.deepEqual(m.scorecardRows(rows).map((r) => r.name), ["worse", "bad", "busy", "fresh"]);
  assert.deepEqual(m.scorecardRows(rows, "hurts").map((r) => r.name), ["worse", "bad"]);
  assert.deepEqual(m.scorecardRows(rows, "untested").map((r) => r.name), ["fresh"]);
  assert.equal(m.scorecardRows(rows).find((r) => r.name === "fresh").help.word, "no test");
});

test("the next step puts a loaded skill that hurts above a duplicate, and only for the tools that load it", () => {
  const idx = m.indexCatalog(catalog());
  const meas = measures({ gamma: HURTS, alpha: HELPS, broken: HURTS });
  const step = m.nextStep(idx, "", meas);
  assert.equal(step.finding.kind, "HURTS");
  assert.equal(step.title, "gamma makes answers worse");
  assert.match(step.action, /^Answers were worse with gamma in its with\/without test \(40% win · 29 to 51% · 20 prompts\), and against the placebo too\. /);
  assert.match(step.action, /Claude Code, Codex load,/);
  assert.deepEqual(step.where, ["~/lib/core/gamma"]);
  // broken hurts too, but no agent tool loads it: it is not the next step, and not listed.
  assert.deepEqual(m.hurtingSkills(idx, "", meas).map((f) => f.name), ["gamma"]);
  assert.equal(m.nextStep(idx, "codex", meas).finding.name, "gamma");
  assert.notEqual((m.nextStep(idx, "pi", meas) || { finding: {} }).finding.kind, "HURTS");
  // Without measures (a published site) the catalog's own ranking stands.
  assert.equal(m.nextStep(idx, "").finding.kind, "DUPLICATE");
  assert.equal(m.nextStep(idx, "", measures({ gamma: { ...HURTS, reportable: false } })).finding.kind, "DUPLICATE");
});

test("the latest with/without record of a skill, never a new-version one", () => {
  const bundle = { measures: { evals: [
    { id: "n1", skill: "gamma", kind: "new-version" }, { id: "w2", skill: "gamma", kind: "with-without" }, { id: "w1", skill: "gamma", kind: "with-without" }] } };
  assert.equal(m.latestHelpRecord(bundle, "gamma").id, "w2");
  assert.equal(m.latestHelpRecord(bundle, "alpha"), null);
  assert.equal(m.latestHelpRecord({}, "gamma"), null);
});

// ---------- An empty catalog ----------

test("with no skill the check reads nothing to check, not pass", () => {
  assert.equal(m.checkWord({ skills: 0, check: "pass" }), "nothing to check");
  assert.equal(m.checkWord({ skills: 3, check: "pass" }), "all clear");
  assert.equal(m.checkWord({ skills: 3, check: "fail" }), "needs attention");
});

test("the first-run state lists each folder the scan read once, with what it found, and the configuration", () => {
  const empty = {
    config: { path: "~/.config/skill-hall/config.yaml", found: false }, sources: [],
    agent_tools: [
      { id: "claude-code", folders: [{ path: "~/.claude/skills", exists: true }, { path: "~/.agents/skills", exists: false }] },
      { id: "codex", folders: [{ path: "~/.agents/skills", exists: false }] },
    ],
  };
  const out = m.searchedFolders(empty);
  assert.deepEqual(out.folders, [{ path: "~/.claude/skills", what: "empty" }, { path: "~/.agents/skills", what: "not on this machine" }]);
  assert.deepEqual(out.config, { path: "~/.config/skill-hall/config.yaml", what: "no configuration file yet" });
  const listed = { ...empty, config: { ...empty.config, found: true } };
  assert.equal(m.searchedFolders(listed).config.what, "no sources listed");
  const withSource = { ...listed, sources: [{ index: 1, path: "~/team", exists: false, skills: 0 }, { index: 2, path: "~/lib", exists: true, skills: 0 }] };
  assert.deepEqual(m.searchedFolders(withSource).folders.slice(0, 2),
    [{ path: "~/team", what: "not on this machine" }, { path: "~/lib", what: "empty" }]);
  assert.equal(m.searchedFolders(withSource).config.what, "2 sources listed");
  assert.match(m.SOURCE_SNIPPET, /^sources:\n  - ~\//);
});

// ---------- Settings ----------

test("the settings view and each of its sections have an address", () => {
  assert.deepEqual(m.parseRoute("#/settings"), { view: "settings", section: "sources" });
  for (const [key] of m.SETTINGS_SECTIONS) {
    const hash = m.formatRoute({ view: "settings", section: key });
    assert.deepEqual(m.parseRoute(hash), { view: "settings", section: key }, hash);
  }
  assert.equal(m.formatRoute({ view: "settings", section: "sources" }), "#/settings");
  assert.equal(m.formatRoute({ view: "settings", section: "access" }), "#/settings/access");
  for (const hash of ["#/settings/nothing", "#/settings/access/x", "#/settings/__proto__"]) {
    assert.equal(m.parseRoute(hash).view, "notfound", hash);
  }
});

test("a YAML scalar reads back as the same string", () => {
  assert.equal(m.yamlScalar("~/team-skills/skills"), "~/team-skills/skills");
  assert.equal(m.yamlScalar("*.log"), '"*.log"');
  assert.equal(m.yamlScalar("scratch/"), "scratch/");
  for (const word of ["true", "no", "null", "~", "8765", "1.5", "1_000", "0x1f", ".inf", "2026-12-01", "1e3", "a: b", "# x", "x #y", "trailing ", "", "it's"]) {
    assert.notEqual(m.yamlScalar(word), word, word);
    assert.equal(JSON.parse(m.yamlScalar(word)), word, word);
  }
});

test("each section's lines are the file's, and a change leaves out one entry", () => {
  const sources = [{ path: "~/team/skills", layout: "flat" }, { path: "~/lib/skills", layout: "tiers" }];
  assert.equal(m.sourcesYaml(sources), "sources:\n  - ~/team/skills\n  - path: ~/lib/skills\n    layout: tiers");
  assert.equal(m.sourcesYaml(sources, 0), "sources:\n  - path: ~/lib/skills\n    layout: tiers");
  assert.equal(m.sourcesYaml([]), "sources: []");
  assert.equal(m.ignoreYaml(["*.log", "scratch/"], 1), 'ignore:\n  - "*.log"');
  assert.equal(m.forksYaml([{ path: "~/a/x", reason: "made: by hand" }]),
    'known_forks:\n  - path: ~/a/x\n    reason: "made: by hand"');
  assert.equal(m.agentYaml("codex", { enabled: false, folders: null }), "agents:\n  codex:\n    enabled: false");
  assert.equal(m.agentYaml("codex", { enabled: true, folders: ["~/a"] }), "agents:\n  codex:\n    folders:\n      - ~/a");
  assert.equal(m.agentYaml("pi", { enabled: true, folders: null }), "agents:\n  pi: {}");
  assert.equal(m.uiYaml({ host: "0.0.0.0", port: 9000 }), 'ui:\n  host: 0.0.0.0\n  port: 9000');
  assert.equal(m.uiYaml({ host: null, port: null }), "ui: {}");
});

test("a config command is offered only for the keys the command line sets", () => {
  assert.equal(m.configCommand("ui.host", "0.0.0.0"), "skill-hall config set ui.host 0.0.0.0");
  assert.equal(m.configCommand("ui.port", 8765), "skill-hall config set ui.port 8765");
  assert.equal(m.configCommand("ui.host", null), "skill-hall config unset ui.host");
  assert.equal(m.configCommand("ui.public_url", "https://skills.example.com"), "skill-hall config set ui.public_url https://skills.example.com");
  assert.equal(m.configCommand("sources", "~/x"), null);
  assert.equal(m.configCommand("ignore", "*.log"), null);
});

// ---------- One skill's page ----------

test("a skill page's tab is in its address, and the overview has none", () => {
  for (const tab of ["copies", "text", "evals", "files"]) {
    const route = { view: "skill", name: "a b/c", tab };
    assert.equal(m.formatRoute(route), `#/skill/a%20b%2Fc/${tab}`);
    assert.deepEqual(m.parseRoute(m.formatRoute(route)), route);
  }
  assert.equal(m.formatRoute({ view: "skill", name: "x", tab: "overview" }), "#/skill/x");
  assert.equal(m.formatRoute({ view: "skill", name: "x", tab: "evil" }), "#/skill/x");
  assert.deepEqual(m.parseRoute("#/skill/x/overview"), { view: "skill", name: "x" });
  assert.deepEqual(m.parseRoute("#/skill/copies"), { view: "skill", name: "copies" });
  for (const hash of ["#/skill/x/y", "#/skill/x/diff", "#/skill//copies", "#/skill/x/copies/more"]) {
    assert.equal(m.parseRoute(hash).view, "notfound", hash);
  }
  assert.equal(m.parseRoute(`#/skill/x/diff/${HEX}`).view, "diff");
});

test("the tiles: the verdict and its numbers, runs, cost and size; - for what nobody measured", () => {
  const ref = { body_tokens_estimate: 410, files: 3, not_counted: false };
  const meas = { days: 30, sources: { usage_events: 12 }, skills: {
    bad: { runs: 7, last_used: "2026-12-10T08:00:00Z", cost_usd: 1.5, cost_per_run_usd: 0.2143, with_without: HURTS },
    idle: { runs: 0, last_used: null, cost_usd: null, cost_per_run_usd: null, with_without: null },
  } };
  const bad = m.skillTiles(meas, "bad", ref);
  assert.equal(bad.measured, true);
  assert.deepEqual(bad.tiles.map((t) => [t.key, t.value]), [["help", "40%"], ["runs", "7"], ["cost", "$1.50"], ["size", "~410 tokens"]]);
  assert.equal(bad.tiles[0].kind, "hurts");
  assert.equal(bad.tiles[0].sub, "29 to 51% · 20 prompts");
  assert.equal(bad.tiles[1].label, "Runs, 30 days");
  const idle = m.skillTiles(meas, "idle", ref).tiles;
  assert.deepEqual(idle.map((t) => t.value), ["-", "0", "-", "~410 tokens"]);
  assert.equal(idle[0].kind, "untested");
  const missing = m.skillTiles(meas, "never-seen", ref).tiles;
  assert.deepEqual(missing.map((t) => t.value), ["-", "-", "-", "~410 tokens"]);
  const noHook = m.skillTiles({ ...meas, sources: { usage_events: 0 } }, "idle", ref).tiles;
  assert.equal(noHook[1].value, "-", "no usage event read at all: runs are not measured, not zero");
  const published = m.skillTiles(null, "bad", ref);
  assert.equal(published.measured, false);
  assert.deepEqual(published.tiles.map((t) => t.key), ["size"]);
  assert.equal(m.skillTiles(meas, "bad", { ...ref, not_counted: true }).tiles[3].value, "-");
});

test("a skill that hurts is said in prompts when the record has them, else by its win rate", () => {
  const rec = withWithout();
  rec.comparisons.vs_without.per_prompt = [0.2, 0.3, 0.4, 0.5, 0.9].map((score, i) => ({ label: `P${i + 1}`, score }));
  assert.equal(m.hurtSentence(HURTS, rec), "Answers were worse with this skill in 3 of 5 prompts: the blind judge "
    + "preferred the answer without it (40% win · 29 to 51% · 20 prompts).");
  assert.equal(m.hurtSentence(HURTS, null), "Answers were worse with this skill: the blind judge preferred the answer "
    + "without it (40% win · 29 to 51% · 20 prompts).");
});

test("a skill's actions: hurting first, then its own findings ranked; a known fork's lines to add", () => {
  const idx = m.indexCatalog(catalog());
  assert.deepEqual(m.skillActions(idx, "", measures({ alpha: HURTS }), "alpha").map((f) => f.kind), ["HURTS", "FORK"]);
  assert.deepEqual(m.skillActions(idx, "", null, "beta").map((f) => f.kind), ["DUPLICATE"]);
  assert.deepEqual(m.skillActions(idx, "codex", null, "beta"), []);
  assert.equal(m.knownForkSnippet("~/forks/alpha"),
    "known_forks:\n  - path: ~/forks/alpha\n    reason: why this copy is meant to differ");
  assert.equal(m.knownForkSnippet("~/my forks/a: b").split("\n")[1], '  - path: "~/my forks/a: b"');
});

test("the failed check links to Needs attention: #/?at=attention is the overview, scrolled there", () => {
  assert.deepEqual(m.parseRoute("#/?at=attention"), { view: "overview", at: "attention" });
  assert.deepEqual(m.parseRoute("#/?at=elsewhere"), { view: "overview" });
  assert.equal(m.formatRoute({ view: "overview", at: "attention" }), "#/?at=attention");
  assert.equal(m.formatRoute({ view: "overview" }), "#/");
  assert.deepEqual(m.parseRoute(m.formatRoute({ view: "overview", at: "attention" })), { view: "overview", at: "attention" });
});

test("relativeTime words a recent time and dates an older one", () => {
  const now = Date.parse("2026-12-14T12:00:00Z");
  assert.equal(m.relativeTime("2026-12-14T11:59:30Z", now), "just now");
  assert.equal(m.relativeTime("2026-12-14T11:55:00Z", now), "5 min ago");
  assert.equal(m.relativeTime("2026-12-14T10:00:00Z", now), "2 h ago");
  assert.equal(m.relativeTime("2026-12-13T08:00:00Z", now), "yesterday");
  assert.equal(m.relativeTime("2026-12-11T12:00:00Z", now), "3 days ago");
  assert.equal(m.relativeTime("2026-11-01T12:00:00Z", now), "2026-11-01 12:00 UTC");
  assert.equal(m.relativeTime("2026-12-15T12:00:00Z", now), "2026-12-15 12:00 UTC", "a clock behind the scan");
  assert.equal(m.relativeTime("not a time", now), "");
});

test("only loopback names are this machine; plain http elsewhere is exposed", () => {
  for (const h of ["localhost", "127.0.0.1", "127.8.9.1", "[::1]", "::1"]) assert.equal(m.isLoopbackHost(h), true, h);
  for (const h of ["203.0.113.20", "0.0.0.0", "example.org", "127.0.0.1.example.org", ""]) assert.equal(m.isLoopbackHost(h), false, h);
  assert.equal(m.exposedOverHttp({ protocol: "http:", hostname: "203.0.113.20" }), true);
  assert.equal(m.exposedOverHttp({ protocol: "https:", hostname: "203.0.113.20" }), false);
  assert.equal(m.exposedOverHttp({ protocol: "http:", hostname: "127.0.0.1" }), false);
});

test("the tool picker's sub-line counts skills and says usage only when events came from that tool", () => {
  const idx = m.indexCatalog({ instances: [], sources: [], findings: [], agent_tools: [{ id: "claude-code", name: "Claude Code" }, { id: "codex", name: "Codex" }],
    skills: [{ name: "a", agent_tools: ["claude-code"], instances: [], variants: [] }, { name: "b", agent_tools: ["claude-code", "codex"], instances: [], variants: [] }] });
  const measures = { sources: { by_tool: { "claude-code": 4, codex: 0 } } };
  assert.equal(m.toolSubline(idx, "claude-code", measures), "2 skills · usage recorded");
  assert.equal(m.toolSubline(idx, "codex", measures), "1 skill");
  assert.equal(m.toolSubline(idx, "claude-code", null), "2 skills", "a published site says nothing about usage");
  assert.equal(m.toolSubline(idx, "claude-code", { sources: {} }), "2 skills", "an older scorecard without by_tool");
});

// ---------- Trends ----------

function trendData() {
  const weeks = Array.from({ length: 26 }, (_, i) => ({ week: `2026-W${String(i + 26).padStart(2, "0")}`, start: "" }));
  return {
    weeks, partial: "2026-W51",
    runs: { a: weeks.map((_, i) => (i > 21 ? 3 : 1)), b: weeks.map((_, i) => (i < 20 ? 2 : 0)), c: weeks.map(() => 0) },
  };
}

test("the trends route keeps a model name collect could have written, and drops anything else", () => {
  assert.deepEqual(m.parseRoute("#/trends?model=claude-opus-5-5"), { view: "trends", weeks: 12, model: "claude-opus-5-5" });
  assert.deepEqual(m.parseRoute("#/trends?weeks=4&model=a%2Fb%5B1m%5D"), { view: "trends", weeks: 4, model: "a/b[1m]" });
  assert.deepEqual(m.parseRoute("#/trends?model=has%20space"), { view: "trends", weeks: 12 });
  assert.deepEqual(m.parseRoute(`#/trends?model=${"x".repeat(101)}`), { view: "trends", weeks: 12 });
  assert.equal(m.formatRoute({ view: "trends", weeks: 26, model: "m-1" }), "#/trends?weeks=26&model=m-1");
  assert.equal(m.formatRoute({ view: "trends", weeks: 12, model: "<b>" }), "#/trends");
});

test("one model's trends replace the run series; runs with no model are counted by tool", () => {
  const t = { weeks: [{ week: "W1" }], runs: { a: [3] }, other_runs: [1], ends: { ended: [2] },
    models: { by_model: { "m-1": { total: 2, runs: { a: [2] }, other_runs: [0] } }, no_model: { codex: 1, "claude-code": 1 } } };
  const one = m.trendsForModel(t, "m-1");
  assert.deepEqual(one.runs, { a: [2] });
  assert.deepEqual(one.other_runs, [0]);
  assert.deepEqual(one.ends, t.ends, "how runs ended is not split by model");
  assert.equal(m.trendsForModel(t, "m-2"), null);
  assert.equal(m.trendsForModel(t, "__proto__"), null);
  assert.equal(m.trendsForModel({ runs: {} }, "m-1"), null, "older data has no models block");
  assert.deepEqual(m.modelGaps(t), { known: 2, unknown: 2, tools: [["claude-code", 1], ["codex", 1]] });
  assert.deepEqual(m.modelGaps({}), { known: 0, unknown: 0, tools: [] });
});

test("the improve route takes nothing after it", () => {
  assert.deepEqual(m.parseRoute("#/improve"), { view: "improve" });
  assert.equal(m.formatRoute({ view: "improve" }), "#/improve");
  assert.equal(m.parseRoute("#/improve/x").view, "notfound");
});

test("lint in words: the verdict, the command that gives one, and a result for an earlier version", () => {
  assert.equal(m.lintText(null, "alpha"), "not run yet: skill-hall lint alpha");
  assert.equal(m.lintText({ passed: true, validator: "skills-ref 0.1.1", current: true }, "alpha"), "passes skills-ref 0.1.1");
  assert.equal(m.lintText({ passed: false, problems: 2, first: "name: too long", validator: "skills-ref 0.1.1", current: true }),
    "2 problems (skills-ref 0.1.1): name: too long");
  assert.equal(m.lintText({ passed: true, warnings: 1, first_warning: "- Unexpected fields in frontmatter: author.", validator: "skills-ref 0.1.1", current: true }, "alpha"),
    "passes skills-ref 0.1.1, with 1 warning: Unexpected fields in frontmatter: author.");
  assert.equal(m.lintText({ passed: true, validator: "skills-ref 0.1.1", current: false }, "alpha"),
    "passes skills-ref 0.1.1, for an earlier version: skill-hall lint alpha again");
});

test("files read: the runs that listed their reads, the most-read files, and the tools that list none", () => {
  const name = (id) => ({ codex: "Codex" }[id] || id);
  assert.equal(m.filesReadText(null), null);
  assert.equal(m.filesReadText({ runs: 3, files: [["SKILL.md", 3], ["references/api.md", 1]], files_total: 2, not_recorded: {} }),
    "3 runs listed their reads: SKILL.md in 3, references/api.md in 1");
  assert.equal(m.filesReadText({ runs: 1, files: [["a.md", 1]], files_total: 4, not_recorded: { codex: 2 } }, name),
    "1 run listed its reads: a.md in 1, and 3 more files; not recorded for Codex 2");
  assert.equal(m.filesReadText({ runs: 2, files: [], files_total: 0, not_recorded: {} }),
    "2 runs listed their reads: no file in the skill's folder");
  assert.equal(m.filesReadText({ runs: 0, files: [], files_total: 0, not_recorded: { codex: 2 } }, name),
    "Not recorded for Codex 2: skill-hall records reads from Claude Code only");
});

test("scan in words: findings by the scanners that ran, those that did not, and an earlier version", () => {
  assert.equal(m.scanText(null, "alpha"), "not run yet: skill-hall scan alpha");
  assert.equal(m.scanText({ findings: 0, ran: ["bandit", "gitleaks"], not_run: ["semgrep"], current: true }, "alpha"),
    "nothing found by bandit, gitleaks; not run: semgrep");
  assert.equal(m.scanText({ findings: 2, first: "gitleaks github-pat in notes.md:1", ran: ["gitleaks"], not_run: [],
    current: false }, "alpha"),
  "2 findings (gitleaks): gitleaks github-pat in notes.md:1, for an earlier version: skill-hall scan alpha again");
});

test("the trends route keeps only an offered range", () => {
  assert.deepEqual(m.parseRoute("#/trends"), { view: "trends", weeks: 12 });
  assert.deepEqual(m.parseRoute("#/trends?weeks=4"), { view: "trends", weeks: 4 });
  assert.deepEqual(m.parseRoute("#/trends?weeks=9"), { view: "trends", weeks: 12 });
  assert.equal(m.formatRoute({ view: "trends", weeks: 12 }), "#/trends");
  assert.equal(m.formatRoute({ view: "trends", weeks: 26 }), "#/trends?weeks=26");
});

test("weekly runs split by each skill's latest verdict, counting only the skills shown", () => {
  const measures = { skills: { a: { with_without: { verdict: "hurts", reportable: true } } } };
  const { rows, totals } = m.runsByVerdict(trendData(), measures, new Set(["a", "b"]), 4);
  assert.equal(rows.length, 4);
  assert.deepEqual(rows.map((r) => r.hurts), [3, 3, 3, 3]);
  assert.equal(totals.hurts, 12);
  assert.equal(totals.untested, 0);
  assert.equal(m.runsByVerdict(trendData(), measures, new Set(["b"]), 26).totals.untested, 40);
  assert.equal(m.runsBefore(trendData(), new Set(["a", "b"]), 4), 4 + 4);
  assert.equal(m.runsBefore(trendData(), new Set(["a"]), 26), null, "no 26 weeks before the data");
});

test("a column's parts add up to its scaled height, and no part above zero vanishes", () => {
  assert.deepEqual(m.columnUnits([1, 1, 1], 3, 40), [14, 13, 13]);
  assert.deepEqual(m.columnUnits([5, 0, 1, 30], 100, 40), [2, 0, 1, 11]);
  assert.deepEqual(m.columnUnits([0, 0], 10, 40), [0, 0]);
  const tiny = m.columnUnits([1, 400], 401, 40);
  assert.equal(tiny[0], 1);
  assert.equal(tiny[0] + tiny[1], 40);
});

test("heat levels and rising and fading", () => {
  assert.deepEqual([0, 1, 3, 7, 12, 40].map(m.heatLevel), [0, 1, 2, 3, 4, 5]);
  const rows = m.skillTrendRows(trendData(), new Set(["a", "b", "c"]), 12);
  assert.deepEqual(rows.map((r) => r.name), ["a", "b"], "a skill with no run is left out");
  const { rising, fading } = m.risingFading(rows);
  assert.deepEqual(rising.map((r) => r.name), ["a"]);
  assert.deepEqual(fading.map((r) => [r.name, r.recent, r.before]), [["b", 0, 4]]);
  assert.equal(m.weekLabel("2026-W51", "2026-W51"), "W51 so far");
  assert.equal(m.durationText(null), "-");
  assert.equal(m.durationText(1500), "1.5 s");
});

test("the snags route keeps a skill and an agent tool and drops a bad agent", () => {
  assert.deepEqual(m.parseRoute("#/snags"), { view: "snags" });
  for (const route of [{ view: "snags" }, { view: "snags", skill: "a b&c=d" }, { view: "snags", agent: "codex" },
    { view: "snags", skill: "__proto__", agent: "unknown" }]) {
    assert.deepEqual(m.parseRoute(m.formatRoute(route)), route);
  }
  assert.deepEqual(m.parseRoute("#/snags?agent=../x&skill="), { view: "snags" });
  assert.equal(m.formatRoute({ view: "snags", agent: "<b>" }), "#/snags");
  assert.equal(m.parseRoute("#/snags/x").view, "notfound");
});

test("snags filter, count and group by skill, newest first", () => {
  const snags = [
    { id: "1", ts: "2026-12-16T10:00:00Z", skill: "alpha", tool: "codex" },
    { id: "2", ts: "2026-12-15T10:00:00Z", skill: "beta", tool: null },
    { id: "3", ts: "2026-12-14T10:00:00Z", skill: "alpha", tool: "claude-code" },
    { id: "4", ts: "2026-12-16T09:00:00Z", skill: "beta", tool: "codex" },
  ];
  assert.deepEqual(m.snagList({ snags: [...snags, null, { skill: 3 }] }), snags);
  assert.deepEqual(m.snagList(null), []);
  assert.deepEqual(m.filterSnags(snags, { skill: "alpha" }).map((s) => s.id), ["1", "3"]);
  assert.deepEqual(m.filterSnags(snags, { agent: "unknown" }).map((s) => s.id), ["2"]);
  assert.deepEqual(m.filterSnags(snags, { skill: "beta", agent: "codex" }).map((s) => s.id), ["4"]);
  const facets = m.snagFacets(snags);
  assert.deepEqual(facets.skills, [["alpha", 2], ["beta", 2]]);
  assert.deepEqual(facets.agents, [["codex", 2], ["claude-code", 1], ["unknown", 1]]);
  const groups = m.groupSnags(snags);
  assert.deepEqual(groups.map((g) => [g.skill, g.snags.map((s) => s.id)]), [["alpha", ["1", "3"]], ["beta", ["4", "2"]]]);
});

test("each finding's fix is a command to copy, quoted for the shell, and none for a path that is only a label", () => {
  assert.equal(m.shellPath("~/a b/it's"), "~/'a b/it'\\''s'");
  assert.equal(m.shellPath("/opt/x"), "'/opt/x'");
  assert.equal(m.shellPath("<external-1>/x"), null);
  const hurts = m.fixCommand({ kind: "HURTS", name: "alpha", paths: ["~/team/alpha"] });
  assert.equal(hurts.text, "mkdir -p ~/skills-set-aside\nmv ~/'team/alpha' ~/skills-set-aside/'alpha'");
  assert.match(m.fixCommand({ kind: "DUPLICATE", paths: ["~/a/x", "~/b/x", "~/c/x"] }).text, /^diff -r ~\/'a\/x' ~\/'b\/x'\ndiff -r ~\/'a\/x' ~\/'c\/x'$/);
  assert.match(m.fixCommand({ kind: "FORK", paths: ["~/forks/alpha"] }).text, /^known_forks:\n {2}- path: "~\/forks\/alpha"\n {4}reason: /);
  assert.equal(m.fixCommand({ kind: "PARSE", paths: ["~/team/broken"] }).text, "${EDITOR:-vi} ~/'team/broken'/SKILL.md");
  assert.equal(m.fixCommand({ kind: "UNREADABLE", paths: ["~/gone"] }), null);
  assert.equal(m.fixCommand({ kind: "HURTS", name: "alpha", paths: ["<external-1>/alpha"] }), null);
});

test("triggerSplit: agent-chosen, typed and unknown runs, and the test's missed share", () => {
  const row = { runs: 10, invoked_by: { model: 6, user: 2 },
    with_without: { activation_rate: 0.75, activated_attempts: 18, evaluated_at: "2026-12-16T10:00:00Z" } };
  const t = m.triggerSplit(row);
  assert.deepEqual([t.runs, t.agent, t.typed, t.unknown], [10, 6, 2, 2]);
  assert.equal(t.autoShare, 0.75);
  assert.deepEqual(t.test, { rate: 0.75, missedShare: 0.25, loaded: 18, at: "2026-12-16T10:00:00Z" });
  const none = m.triggerSplit({ runs: 3, invoked_by: { model: 0, user: 0 } });
  assert.equal(none.autoShare, null);
  assert.equal(none.unknown, 3);
  assert.equal(none.test, null);
  assert.equal(m.triggerSplit(null).runs, 0);
  // A record from before the load rate was kept shows no test line rather than 0%.
  assert.equal(m.triggerSplit({ runs: 1, invoked_by: { model: 1 }, with_without: { verdict: "helps" } }).test, null);
});

// ---------- Claude Code's listing (measures.listing) and trigger tests (measures.skills[name].triggers) ----------

function listing(over = {}) {
  return {
    schema: "skill-hall/listing@0",
    budget: { chars: 8000, source: "default", fraction: 0.01, context_tokens: 200000 },
    summary: { skills: 4, listed: 4, hidden: 0, dropped: 2, fits: false, chars_wanted: 12000, budget_chars: 8000, over_by: 4000, ...(over.summary || {}) },
    usage: { days: 30, days_recorded: 4, first_event: "2026-12-14T00:00:00Z", complete: false, ...(over.usage || {}) },
    by_source: [
      { source: "user", kind: "user", plugin: null, listed: 2, used: 1, never_used: null, chars: 5000, dropped: 1, fix: "skillOverrides" },
      { source: "design", kind: "plugin", plugin: ["design", "kp"].join("@"), listed: 2, used: 0, never_used: null, chars: 7000, dropped: 1, fix: "/plugin" },
    ],
    skills: [
      { listed_as: "alpha", state: "full", runs: 3, trigger_at: 400, warnings: ['the "when to use" text starts at character 400; put it in the first 250 so a cut description keeps it'] },
      { listed_as: "design:beta", state: "dropped", runs: 0, trigger_at: 10, warnings: [] },
      { listed_as: "gamma", state: "full", runs: 0, trigger_at: 600, warnings: ['the "when to use" text starts at character 600 and falls past the cap; put it in the first 250 so a cut description keeps it'] },
    ],
  };
}

test("the tools view can be addressed at the listing budget", () => {
  assert.deepEqual(m.parseRoute("#/tools?at=listing"), { view: "tools", at: "listing" });
  assert.equal(m.formatRoute({ view: "tools", at: "listing" }), "#/tools?at=listing");
  assert.deepEqual(m.parseRoute("#/tools?at=other"), { view: "tools" });
});

test("the listing is a Needs attention item only while descriptions are cut", () => {
  assert.equal(m.listingIssue(null), null);
  assert.equal(m.listingIssue({ listing: {} }), null);
  const issue = m.listingIssue({ listing: listing() });
  assert.equal(issue.kind, "LISTING");
  assert.match(issue.title, /about 2 of 4 descriptions get cut/);
  assert.match(issue.message, /12,000 characters against a budget of 8,000/);
  assert.equal(m.listingIssue({ listing: listing({ summary: { fits: true, dropped: 0, over_by: 0 } }) }), null);
});

test("the budget in words says where it came from", () => {
  assert.equal(m.budgetText(listing().budget), "8,000 characters (1% of a 200,000-token window)");
  assert.equal(m.budgetText({ chars: 3000, source: "SLASH_COMMAND_TOOL_CHAR_BUDGET" }), "3,000 characters (SLASH_COMMAND_TOOL_CHAR_BUDGET)");
  assert.equal(m.budgetText({ chars: 80000, source: "skillListingBudgetFraction", fraction: 0.02, context_tokens: 1000000 }), "80,000 characters (2% of a 1,000,000-token window)");
});

test("source rows name plugins and keep never-used empty until the window is recorded", () => {
  const rows = m.sourceRows(listing());
  assert.deepEqual(rows.map((r) => r.label), ["your own skills", "design (plugin)"]);
  assert.equal(rows[0].neverUsed, null);
  const done = listing();
  done.by_source[0].never_used = 1;
  assert.equal(m.sourceRows(done)[0].neverUsed, 1);
  assert.deepEqual(m.sourceRows(null), []);
});

test("late triggers come latest first, and each skill's own listing state is found by its name", () => {
  assert.deepEqual(m.lateTriggers(listing()).map((x) => x.listed_as), ["gamma", "alpha"]);
  const l = listing();
  assert.deepEqual(m.listingFor(l, "alpha"), { listedAs: "alpha", late: true, triggerAt: 400, capped: false, dropped: false, runs: 3 });
  assert.equal(m.listingFor(l, "beta").dropped, true);  // listed as design:beta
  assert.equal(m.listingFor(l, "nobody"), null);
  assert.equal(m.listingFor(null, "alpha"), null);
});

test("a trigger test reads its rates, ranges and counts, and nothing when absent", () => {
  assert.equal(m.triggerTest(null), null);
  assert.equal(m.triggerTest({ triggers: null }), null);
  const t = m.triggerTest({ triggers: { trigger_rate: 0.1875, interval: [0.07, 0.43], false_trigger_rate: 0, false_interval: [0, 0.39],
    prompts: 8, negatives: 3, loaded: 3, attempts: 16, missed: ["T1", "T3"], false_triggers: [], k: 2, evaluated_at: "2026-12-18T22:28:19Z" } });
  assert.equal(t.rate, 0.1875);
  assert.deepEqual(t.interval, [0.07, 0.43]);
  assert.equal(t.missed, 2);
  assert.equal(t.falseRate, 0);
  assert.equal(m.triggerTest({ triggers: { trigger_rate: 0.5, interval: "bad" } }).interval, null);
});

test("an invite or reset link in the address is read, anything else is not", () => {
  const code = "0123456789abcdef0123456789abcdef";
  assert.deepEqual(m.accountLink(`#invite=${code}`), { kind: "invite", code });
  assert.deepEqual(m.accountLink(`#reset=${code}`), { kind: "reset", code });
  assert.equal(m.accountLink(`#setup=${code}`), null, "setup is the sign-in page's alone");
  assert.equal(m.accountLink(`#invite=${code}x`), null);
  assert.equal(m.accountLink("#/settings/accounts"), null);
  assert.equal(m.accountLink(undefined), null);
});

test("a link the server answers is made whole on this page's origin and folder", () => {
  const code = "0123456789abcdef0123456789abcdef";
  assert.equal(m.linkAddress({ origin: "https://hall.example", pathname: "/" }, `/#invite=${code}`), `https://hall.example/#invite=${code}`);
  assert.equal(m.linkAddress({ origin: "http://hall.example:8765", pathname: "/index.html" }, `/#reset=${code}`), `http://hall.example:8765/#reset=${code}`);
  assert.equal(m.linkAddress({ origin: "https://x.example", pathname: "/hall/" }, `/#invite=${code}`), `https://x.example/hall/#invite=${code}`);
});

test("settings has an accounts section after page access, and three roles least first", () => {
  const keys = m.SETTINGS_SECTIONS.map(([k]) => k);
  assert.equal(keys.indexOf("accounts"), keys.indexOf("access") + 1);
  assert.deepEqual(m.ROLES.map(([k]) => k), ["reader", "editor", "admin"]);
  assert.deepEqual(m.parseRoute("#/settings/accounts"), { view: "settings", section: "accounts" });
});

test("a local-only page address is told apart from a network one", () => {
  for (const h of ["127.0.0.1", "127.0.0.2", "localhost", "[::1]", "::1"]) assert.equal(m.loopbackHost(h), true, h);
  for (const h of ["hall.example", "192.0.2.7", "", undefined]) assert.equal(m.loopbackHost(h), false, String(h));
});
