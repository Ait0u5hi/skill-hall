// node --test: the web view's pure logic (routes, the agent-tool filter, findings, rows, filters, sorting, pages,
// the front-matter split, the diff model) and dom.js's attribute list.

import { test } from "node:test";
import assert from "node:assert/strict";

import * as m from "../../src/skill_hall/web/model.js";
import { allowedAttribute, allowedTag } from "../../src/skill_hall/web/dom.js";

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
  assert.deepEqual(route.query, { q: "Plan x", source: "2", finding: "FORK", tier: "core", sort: "size", page: 3 });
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
  assert.equal(step.title, "Claude Code lists beta twice");
  assert.deepEqual(step.where, ["~/team/beta", "~/plugins/kit/beta"]);
  assert.equal(m.nextStep(idx, "codex").finding.kind, "FORK");
  const clear = catalog();
  clear.findings = [];
  assert.equal(m.nextStep(m.indexCatalog(clear), ""), null);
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

test("dom.js takes no attribute that loads, runs or styles content", () => {
  for (const name of ["href", "src", "srcset", "srcdoc", "style", "onclick", "onerror", "onload", "action",
    "formaction", "xlink:href", "aria-label onclick", "data", "poster", "background"]) {
    assert.equal(allowedAttribute(name), false, name);
  }
  for (const name of ["id", "role", "for", "type", "value", "aria-label", "aria-current", "tabindex", "selected"]) {
    assert.equal(allowedAttribute(name), true, name);
  }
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
  assert.equal(m.countOf(1, "file"), "1 file");
  assert.equal(m.countOf(0, "file"), "0 files");
  assert.equal(m.countOf(2, "copy", "copies"), "2 copies");
  assert.equal(m.countOf(1, "copy", "copies"), "1 copy");
});

test("offered keeps a chosen value the list no longer holds, so the control shows what filters the rows", () => {
  const options = [["", "All tiers"], ["core", "core"]];
  assert.deepEqual(m.offered(options, "core", "x"), options);
  assert.deepEqual(m.offered(options, "", "x"), options);
  assert.deepEqual(m.offered(options, "domain", "not here"), [...options, ["domain", "domain (not here)"]]);
});

test("el builds only the elements on its list", () => {
  for (const tag of ["div", "p", "span", "a", "table", "pre", "select", "option", "input", "button", "nav", "section"]) {
    assert.equal(allowedTag(tag), true, tag);
  }
  for (const tag of ["script", "style", "iframe", "object", "embed", "base", "meta", "link", "form", "frame", "img",
    "svg", "math", "template", "SCRIPT", "a ", ""]) {
    assert.equal(allowedTag(tag), false, tag);
  }
});
