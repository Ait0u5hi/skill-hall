// The evaluation views: the list of records, one result (with/without, or a new version against the one in use) and
// the form that builds the evaluator's command. They read only what the evaluator recorded (bundle.measures.evals, local view
// only); a value no run recorded shows as "-" or "unchecked", never as a number. The page never runs a command: it
// shows one for a person to copy into a terminal.

import { el, fill, hashLink, setAttr } from "./dom.js";
import {
  EVAL_FILTERS, JUDGE_CHOICES, copyText, countOf, evalCommand, evalRecords, filterRecords, findRecord,
  gateChecks, intervalRows, own, pctText, promptRows, rangeText, recordState, setupWarnings, trackCells, trustChecks,
  verdictKind, whenText,
} from "./model.js";

const PLOT_CELLS = 50; // the plot's track, in steps of 2 points
const NO_RECORDS = "This page was made without the local evaluation records (a published site leaves them out). "
  + "Run skill-hall ui on this machine to see them.";
const MARKS = { ok: "✓", fail: "✗", info: "i", unchecked: "?" };
const STATE_WORDS = { ok: "passed", fail: "failed", info: "for information", unchecked: "unchecked" };

function heading(text) {
  return el("h1", { tabindex: "-1" }, text);
}

// A moment in the reader's time zone, relative when recent, with the full UTC time in its title.
export function when(iso) {
  const { text, exact } = whenText(iso, new Date());
  return el("time", { class: "when", datetime: iso || null, title: exact || null }, text);
}

export function verdictChip(kind, word) {
  return el("span", { class: ["badge", `v-${kind}`] }, word);
}

function kindWord(rec) {
  return rec.kind === "new-version" ? "new version" : "with/without";
}

function table(caption, columns, rows) {
  const head = el("thead", {}, el("tr", {}, columns.map((c) => el("th", { scope: "col", class: c.num ? "num" : null }, c.label))));
  const body = el("tbody", {}, rows.map((row) => el("tr", {}, columns.map((c) =>
    el("td", { class: c.num ? "num" : null, data: { label: c.label } }, c.cell(row))))));
  return el("div", { class: "table-wrap" },
    el("table", { class: "stack" }, el("caption", { class: "visually-hidden" }, caption), head, body));
}

// A button that copies the text of a node on the page. The clipboard API is there only in a secure context (https or
// localhost), so over plain http on a LAN address the text is selected and copied the legacy way; if that fails too,
// it stays selected and the page says which keys to press. A copy shows as "Copied" on the button for 2 s.
export function copyButton(source, label = "Copy command") {
  const live = el("span", { class: "visually-hidden", role: "status", "aria-live": "polite" });
  const hint = el("span", { class: "note", data: { copy: "hint" } });
  let timer = 0;
  const select = () => {
    const range = document.createRange();
    range.selectNodeContents(source);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  };
  const legacy = () => {
    select();
    return document.execCommand("copy");
  };
  const button = el("button", { type: "button", data: { copy: "button" }, on: { click: () => {
    clearTimeout(timer);
    copyText(source.textContent, { clipboard: navigator.clipboard, legacy }).then((how) => {
      if (how === "copied") {
        fill(hint);
        fill(live, "Copied.");
        fill(button, "Copied");
        timer = setTimeout(() => fill(button, label), 2000);
      } else {
        select();
        fill(button, label);
        fill(live);
        fill(hint, " Selected. Press Ctrl+C (Cmd+C on a Mac).");
      }
    });
  } } }, label);
  return el("p", { class: "copy" }, button, hint, live);
}

// ---------- The list ----------

// Evals and Improve share one place in the navigation; this strip moves between them.
export function evalTabs(current) {
  return el("nav", { class: "subnav", "aria-label": "Evals views" },
    [["evals", "Results"], ["improve", "Improve"]].map(([view, label]) => {
      const link = hashLink({ view }, label);
      if (view === current) setAttr(link, "aria-current", "page");
      return link;
    }));
}

export function evalsView(ctx) {
  const records = evalRecords(ctx.bundle);
  const node = el("div", {}, heading("Evals"), evalTabs("evals"));
  if (!records) {
    node.append(el("p", {}, NO_RECORDS));
    return { title: "Evals", node };
  }
  node.append(
    el("p", { class: "lede" }, "Every result the evaluator recorded on this machine, newest first: with/without "
      + "(does a skill help?) and new-version tests (is a candidate no worse than the version in use?)."),
    el("p", {}, hashLink({ view: "setup" }, "Set up an evaluation")));
  if (records.length === 0) {
    node.append(el("div", { class: "empty", data: { state: "no-evals" } },
      el("p", { class: "empty-title" }, "No evaluations yet"),
      el("p", { class: "note" }, "Build a command with the setup form, run it in a terminal, then reload this page."),
      el("p", { class: "note" }, hashLink({ view: "setup" }, "Set up the first evaluation"))));
    return { title: "Evals", node };
  }
  let show = ctx.route.show || "all";
  const box = el("div", {});
  const status = el("p", { class: "note", role: "status", "aria-live": "polite", data: { count: "evals-list" } });
  const chips = EVAL_FILTERS.map(([key, label]) => el("button", { type: "button", data: { filter: key },
    "aria-pressed": key === show ? "true" : "false",
    on: { click: () => { show = key; ctx.replaceRoute({ view: "evals", show }); draw(); } } },
  label, el("span", { class: "n" }, ` ${filterRecords(records, key).length}`)));
  const draw = () => {
    for (const b of chips) setAttr(b, "aria-pressed", b.dataset.filter === show ? "true" : "false");
    const rows = filterRecords(records, show);
    fill(status, `${rows.length} of ${countOf(records.length, "result")} shown`);
    fill(box, rows.length ? recordsTable(rows) : el("p", { class: "note", data: { state: "filtered-empty" } },
      "No result of this kind. ", hashLink({ view: "evals" }, "Show all")));
  };
  draw();
  node.append(el("div", { class: "filter-group chips", role: "group", "aria-label": "Show" }, chips), status, box,
    el("p", { class: "note" }, "Each track runs from 0 to 100%: the bar is the 95% interval of the win rate, the mark "
      + "its value, and the dashed line 50%. No effect falls under All only."));
  return { title: "Evals", node };
}

// A small track for one win rate: the 95% interval as a bar, the rate as a mark, a dashed line at 50%. The numbers
// are written beside it; the track itself is hidden from screen readers.
export function intervalTrack(interval, rate, kind) {
  const n = 50;
  const { lo, hi, at } = trackCells(interval, rate, n);
  const cells = [];
  for (let i = 0; i < n; i += 1) {
    cells.push(el("span", { class: [lo >= 0 && i >= lo && i <= hi ? `ci ci-${kind}` : null, i === at ? "pt" : null,
      i === n / 2 ? "half" : null] }));
  }
  return el("span", { class: "mini-track", "aria-hidden": "true", data: { track: lo >= 0 ? "interval" : "none" } }, cells);
}

function recordsTable(rows) {
  return table("Eval records", [
    { label: "Result", cell: (r) => {
      const st = recordState(r);
      // One span, so the chip and the link stay on one line in a phone's stacked row.
      return el("span", {}, verdictChip(st.kind, st.word), " ",
        hashLink({ view: "result", name: r.skill, id: r.id }, `${r.skill}: ${kindWord(r)}`));
    } },
    { label: "Win rate", cell: (r) => el("span", { class: "rate" },
      intervalTrack(r.result.interval, r.result.win_rate, recordState(r).kind),
      el("span", { class: "rate-text" }, (typeof r.result.win_rate === "number"
        ? `${pctText(r.result.win_rate)}${r.result.interval ? ` · ${rangeText(r.result.interval)}` : ""}` : "-"))) },
    { label: "Prompts", num: true, cell: (r) => (r.result.prompts === null || r.result.prompts === undefined ? "-" : String(r.result.prompts)) },
    { label: "Agent", cell: (r) => r.runner.model || r.runner.backend || "-" },
    { label: "Finished", cell: (r) => when(r.generated_at) },
  ], rows);
}

// The newest records, for the cockpit.
export function latestRecords(ctx, n) {
  const records = evalRecords(ctx.bundle) || [];
  return records.slice(0, n).map((r) => {
    const st = recordState(r);
    return el("li", {},
      el("div", {}, verdictChip(st.kind, st.word), " ", hashLink({ view: "result", name: r.skill, id: r.id }, r.skill)),
      el("span", { class: "sub" }, `${kindWord(r)} · `, when(r.generated_at)),
      st.why ? el("span", { class: "sub" }, st.why) : null);
  });
}

// ---------- One result ----------

export function evalView(ctx) {
  const rec = findRecord(ctx.bundle, ctx.route.name, ctx.route.id);
  if (!rec) {
    return { title: "No such result", node: el("div", {}, heading("No such result"),
      el("p", {}, evalRecords(ctx.bundle) ? "This machine has no result recorded under that name." : NO_RECORDS),
      el("p", {}, hashLink({ view: "evals" }, "Go to the evals"))) };
  }
  return rec.kind === "new-version" ? gateView(ctx, rec) : resultView(ctx, rec);
}

function crumb(rec) {
  return el("p", { class: "crumb" }, hashLink({ view: "evals" }, "Evals"), " / ",
    hashLink({ view: "skill", name: rec.skill }, rec.skill));
}

function runLine(rec) {
  const parts = [];
  if (rec.runner.model || rec.runner.backend) parts.push(`agent ${rec.runner.model || rec.runner.backend}`);
  parts.push(`k = ${rec.method.k ?? "-"}`);
  parts.push(`judge ${rec.method.judge_model || "the default model"}`);
  if (rec.runner.version) parts.push(`caliper ${rec.runner.version}`);
  parts.push(rec.method.sandbox || "sandbox not recorded");
  return el("p", { class: "note" }, "Finished ", when(rec.generated_at), ` · ${parts.join(" · ")}`);
}

function verdictCard(rec, sentence) {
  const st = recordState(rec);
  return el("section", { class: ["card", "verdict", `vc-${st.kind}`], "aria-labelledby": "verdict" },
    el("h2", { id: "verdict" }, verdictChip(st.kind, st.word)),
    el("p", {}, sentence),
    st.why ? el("p", { class: "note" }, `Why: ${st.why}.`) : null);
}

function resultSentence(rec) {
  const vs = rec.comparisons.vs_without;
  const pl = rec.comparisons.vs_placebo;
  const st = recordState(rec);
  if (!vs || vs.win_rate === null || vs.win_rate === undefined) return "No judged pair was recorded.";
  let text = `With ${rec.skill}, the blind judge preferred its answer in ${pctText(vs.win_rate)} of pairs against no skill `
    + `(95% interval ${rangeText(vs.interval)}, over ${countOf(vs.prompts ?? 0, "prompt")})`;
  if (pl) text += ` and in ${pctText(pl.win_rate)} against the placebo (${rangeText(pl.interval)})`;
  text += ".";
  if (st.word === "not loaded") text += " The agent never loaded the skill, so this is not a verdict on it.";
  else if (st.word === "not reportable") text += " The run does not meet every condition for a reportable result.";
  return text;
}

function plot(rec) {
  const { rows, noise } = intervalRows(rec);
  const cellOf = (x) => Math.min(PLOT_CELLS - 1, Math.max(0, Math.floor(x * PLOT_CELLS)));
  const track = (row) => {
    const cells = [];
    const lo = row.interval ? cellOf(row.interval[0]) : -1;
    const hi = row.interval ? cellOf(row.interval[1]) : -2;
    const at = typeof row.rate === "number" ? cellOf(row.rate) : -1;
    const nlo = noise ? cellOf(noise.interval[0]) : -1;
    const nhi = noise ? cellOf(noise.interval[1]) : -2;
    for (let i = 0; i < PLOT_CELLS; i += 1) {
      cells.push(el("span", { class: [
        i >= nlo && i <= nhi ? "nb" : null,
        i >= lo && i <= hi ? `ci ci-${verdictKind(row.verdict)}` : null,
        i === at ? "pt" : null,
        i === PLOT_CELLS / 2 ? "half" : null,
      ] }));
    }
    return el("div", { class: "track", "aria-hidden": "true" }, cells);
  };
  const label = (row) => `${row.label}: win rate ${pctText(row.rate)}, 95% interval ${rangeText(row.interval)}`
    + `${row.verdict ? `, ${row.verdict}` : ""}`;
  return el("section", { class: "card", "aria-labelledby": "plot" },
    el("h2", { id: "plot" }, "Blind win rate, with its 95% interval over prompts"),
    el("div", { class: "plot" },
      el("div", { class: "plot-row scale", "aria-hidden": "true" }, el("span", {}),
        el("div", { class: "ticks" }, ["0%", "25%", "50%", "75%", "100%"].map((t) => el("span", {}, t))), el("span", {})),
      rows.map((row) => el("div", { class: "plot-row", role: "img", "aria-label": label(row) },
        el("span", { class: "plot-label" }, row.label), track(row),
        el("span", { class: "plot-value" }, `${pctText(row.rate)} · ${rangeText(row.interval)}`)))),
    el("p", { class: "note" }, noise
      ? `Shaded band: the noise between two runs of the same arm, ${rangeText(noise.interval)}. `
      : "No noise band was recorded. ",
    "Helps: lower bound above 50%. Hurts: upper bound below 50%. Otherwise no detectable effect."));
}

function checkList(checks, label) {
  return el("ul", { class: "checks", "aria-label": label }, checks.map((c) => el("li", { data: { state: c.state } },
    el("span", { class: ["mark", `m-${c.state}`], "aria-hidden": "true" }, MARKS[c.state]),
    el("span", { class: "visually-hidden" }, `${STATE_WORDS[c.state]}: `),
    el("span", {}, c.label), el("span", { class: "note" }, c.detail))));
}

function trustCard(rec) {
  const checks = trustChecks(rec);
  const st = recordState(rec);
  return el("section", { class: "card", "aria-labelledby": "trust" },
    el("h2", { id: "trust" }, "Can this result be trusted?"),
    el("p", {}, rec.result.reportable ? verdictChip("ok", "reportable") : verdictChip("noverdict", "not reportable"),
      st.why && !rec.result.reportable ? el("span", { class: "note" }, ` ${st.why}`) : null),
    checkList(checks, "Checks behind this result"),
    el("p", { class: "note" }, "Controls (the answer-key and never-loaded skills in the controls folder of the docs) are separate "
      + "runs; this record does not say when they last passed."));
}

function armsCard(rec, title, order) {
  const arms = order.filter((a) => own(rec.arms, a)).map((a) => ({ arm: a, ...rec.arms[a] }));
  const per = (x, n) => (typeof x === "number" && typeof n === "number" && n > 0 ? x / n : null);
  const fixed = (x, d) => (typeof x === "number" ? x.toFixed(d) : "-");
  return el("section", { class: "card", "aria-labelledby": "arms" },
    el("h2", { id: "arms" }, title),
    table("Cost per arm", [
      { label: "Arm", cell: (a) => a.arm },
      { label: "Time per attempt", num: true, cell: (a) => (per(a.wall_seconds, a.attempts) === null ? "-" : `${fixed(per(a.wall_seconds, a.attempts), 1)} s`) },
      { label: "Tokens per attempt", num: true, cell: (a) => (per(a.tokens, a.attempts) === null ? "-" : String(Math.round(per(a.tokens, a.attempts)))) },
      { label: "Loaded skill", num: true, cell: (a) => pctText(a.activation_rate) },
      { label: "Success", num: true, cell: (a) => pctText(a.success_rate) },
      { label: "Tool calls per attempt", num: true, cell: (a) => fixed(per(a.tool_calls, a.attempts), 1) },
      { label: "Tool errors", num: true, cell: (a) => (typeof a.tool_errors === "number" ? String(a.tool_errors) : "-") },
      { label: "Attempts", num: true, cell: (a) => (typeof a.attempts === "number" ? String(a.attempts) : "-") },
    ], arms),
    el("p", { class: "note" }, "No money column: caliper does not record it. Tool errors read - because caliper's "
      + "transcript does not mark a failed tool call. Success is caliper's own grading against each task's expect: line."));
}

function promptsCard(comparison, title) {
  const { rows, byScore, tally } = promptRows(comparison);
  if (rows.length === 0) return null;
  const unscored = rows.length - tally.won - tally.lost - tally.tied;
  const summary = `${countOf(rows.length, "prompt")}, highest score first: ${tally.won} won, ${tally.tied} tied, `
    + `${tally.lost} lost${unscored ? `, ${unscored} not scored` : ""}`;
  const word = (r) => (r.result === "-" ? "not scored" : r.result);
  return el("section", { class: "card", "aria-labelledby": "prompts" },
    el("h2", { id: "prompts" }, title),
    el("p", { class: "tags" }, verdictChip("helps", `${tally.won} won`), verdictChip("none", `${tally.tied} tied`),
      verdictChip("hurts", `${tally.lost} lost`)),
    el("div", { class: "dots", role: "img", "aria-label": summary, data: { strip: "prompts" } },
      byScore.map((r) => el("span", { class: ["dot", `d-${r.result === "-" ? "none" : r.result}`],
        title: `${r.label}: ${pctText(r.score)}, ${word(r)}` }))),
    el("details", { class: "numbers" }, el("summary", {}, "Show the numbers"),
      table("Per prompt", [
        { label: "Prompt", cell: (r) => r.label },
        { label: "Blind score", num: true, cell: (r) => pctText(r.score) },
        { label: "Result", cell: (r) => r.result },
      ], rows)),
    el("p", { class: "note" }, "Prompts are numbered in the order of their task names; the record keeps no prompt "
      + "text or answer, so pairs cannot be shown side by side here."));
}

function resultView(ctx, rec) {
  return { title: `${rec.skill}: with/without`, node: el("div", { class: "results" },
    crumb(rec),
    heading(`Does ${rec.skill} help?`),
    runLine(rec),
    verdictCard(rec, resultSentence(rec)),
    plot(rec),
    trustCard(rec),
    armsCard(rec, "Cost per arm", ["with", "without", "placebo"]),
    promptsCard(rec.comparisons.vs_without, "Prompts, against no skill")) };
}

// ---------- A new version against the version in use ----------

function gateView(ctx, rec) {
  const c = rec.comparisons.candidate_vs_current;
  const sentence = c
    ? `Against the version in use, the blind judge preferred the candidate's answer in ${pctText(c.win_rate)} of pairs `
      + `(95% interval ${rangeText(c.interval)}, over ${countOf(c.prompts ?? 0, "prompt")}).`
    : "No judged pair was recorded.";
  return { title: `${rec.skill}: new version`, node: el("div", { class: "results" },
    crumb(rec),
    heading(`${rec.skill}: candidate against the version in use`),
    runLine(rec),
    verdictCard(rec, sentence),
    el("section", { class: "card", "aria-labelledby": "gate" },
      el("h2", { id: "gate" }, "What the gate checked"),
      checkList(gateChecks(rec), "The gate's checks"),
      el("p", { class: "note" }, "Improvers only propose a new SKILL.md; the new-version test (--candidate) is the only "
        + "thing that accepts one (ADR 0006). The page shows the decision; it never changes a file.")),
    plot(rec),
    trustCard(rec),
    armsCard(rec, "Cost per version", ["current", "candidate"]),
    promptsCard(c, "Prompts, candidate against the version in use")) };
}

// ---------- The setup form ----------

export function setupView(ctx) {
  const route = ctx.route;
  const names = ctx.idx.catalog.skills.map((sk) => sk.name);
  const form = new Map([["spec", ""], ["skill", route.skill || ""], ["k", "3"], ["judgePick", "other"], ["judge", ""],
    ["container", ""], ["noPlacebo", false], ["candidate", route.candidate], ["candidateMd", ""], ["heldOut", ""]]);
  const values = () => Object.fromEntries(form);
  const out = el("pre", { class: "command", "aria-label": "The command", data: { command: "evaluate" } });
  const warnings = el("ul", { class: "warnings" });
  const redraw = () => {
    fill(out, evalCommand(values(), (ctx.bundle.commands || {}).evaluate));
    fill(warnings, ...setupWarnings(values(), names).map((w) => el("li", {}, w)));
  };
  const field = (id, label, key, hint, extra = {}) => el("label", { class: "f", for: id }, el("span", {}, label),
    el("input", { id, type: "text", value: form.get(key), autocomplete: "off", spellcheck: "false", ...extra,
      on: { input: (e) => { form.set(key, e.target.value.trim()); redraw(); } } }),
    hint ? el("span", { class: "note" }, hint) : null);
  const check = (id, label, key) => el("label", { class: "opt", for: id },
    el("input", { id, type: "checkbox", on: { change: (e) => { form.set(key, e.target.checked); redraw(); } } }), ` ${label}`);
  const candidateFields = el("div", { hidden: !route.candidate },
    field("s-candidate", "Candidate SKILL.md", "candidateMd", "the new version, beside its own folder"),
    field("s-heldout", "Held-out spec", "heldOut", "needed after 3 tries on one spec; prompts the candidate never saw"));
  // The arms: with and without always run (they are the question); the placebo, a skill of the same name with no
  // instructions, may be left out. The choice is the arms field of POST api/evals, and --no-placebo in the command.
  const fixedArm = (id, label, sub) => el("label", { class: "opt", for: id },
    el("input", { id, type: "checkbox", checked: true, disabled: true }), ` ${label} `, el("span", { class: "note" }, sub));
  const placeboField = el("fieldset", { class: "arms", hidden: route.candidate, data: { arms: "" } },
    el("legend", {}, "Arms"),
    fixedArm("s-arm-with", "With the skill", "always run"),
    fixedArm("s-arm-without", "Without it", "always run"),
    el("label", { class: "opt", for: "s-arm-placebo" },
      el("input", { id: "s-arm-placebo", type: "checkbox", checked: true,
        on: { change: (e) => { form.set("noPlacebo", !e.target.checked); redraw(); } } }),
      " With a placebo ", el("span", { class: "note" }, "a skill of the same name that says nothing; shows whether any "
        + "skill at all changes the answers")));

  // The question: two large radio cards in one group, so arrow keys move between them.
  const pickQuestion = (candidate) => {
    form.set("candidate", candidate);
    candidateFields.hidden = !candidate;
    placeboField.hidden = candidate;
    redraw();
  };
  const card = (id, value, title, sub, chosen) => el("label", { class: "radio-card", for: id },
    el("input", { id, type: "radio", name: "question", value, checked: chosen,
      on: { change: (e) => { if (e.target.checked) pickQuestion(value === "candidate"); } } }),
    el("span", { class: "rc-text" }, el("strong", {}, title), el("span", { class: "note" }, sub)));
  const question = el("fieldset", { class: "radio-cards" }, el("legend", {}, "Question"),
    card("s-q-help", "help", "Does it help?", "With the skill, without it and with a placebo, judged blind.", !route.candidate),
    card("s-q-candidate", "candidate", "Is the new version no worse?", "A candidate SKILL.md against the version in use.",
      route.candidate));

  // The skill: typed, with the catalog's names offered as the person types (a datalist: the browser filters it).
  const skillField = el("label", { class: "f", for: "s-skill" }, el("span", {}, "Skill"),
    el("input", { id: "s-skill", type: "text", value: form.get("skill"), list: "s-skill-names", autocomplete: "off",
      spellcheck: "false", placeholder: "Type to search the catalog",
      on: { input: (e) => { form.set("skill", e.target.value.trim()); redraw(); } } }),
    el("datalist", { id: "s-skill-names" }, names.map((n) => el("option", { value: n }))),
    el("span", { class: "note" }, `${countOf(names.length, "skill")} in the catalog; only needed when the spec declares more than one`));

  // The judge: a short list; "a model other than the agent's" is chosen first and asks for its name.
  const judgeName = el("label", { class: "f", for: "s-judge" }, el("span", {}, "Judge model id"),
    el("input", { id: "s-judge", type: "text", value: "", autocomplete: "off", spellcheck: "false",
      placeholder: "passed to claude --model",
      on: { input: (e) => { form.set("judge", e.target.value.trim()); redraw(); } } }));
  const judgePick = el("label", { class: "f", for: "s-judge-pick" }, el("span", {}, "Judge model"),
    el("select", { id: "s-judge-pick", on: { change: (e) => {
      form.set("judgePick", e.target.value);
      judgeName.hidden = e.target.value !== "other";
      redraw();
    } } }, JUDGE_CHOICES.map(([value, text]) => el("option", { value, selected: value === "other" }, text))),
    el("span", { class: "note" }, "best a model other than the agent's, so the judge does not grade its own model"));

  redraw();
  const node = el("div", { class: "results" },
    route.skill ? el("p", { class: "crumb" }, hashLink({ view: "skill", name: route.skill }, route.skill)) : null,
    heading("New evaluation"),
    el("p", { class: "lede" }, "This form builds the evaluator's command. The page only reads: run the command in a "
      + "terminal, and the result shows under Evals once the run writes its record."),
    el("div", { class: "setup" },
      el("section", { class: "card", "aria-labelledby": "setup" },
        el("h2", { id: "setup" }, "Setup"),
        question,
        field("s-spec", "Spec", "spec", "the caliper spec file (YAML) whose tasks to run"),
        skillField,
        field("s-k", "Repeats k", "k", "3 or more for a reportable result", { inputmode: "numeric" }),
        judgePick,
        judgeName,
        field("s-container", "Container image", "container", "the image the docs describe; keeps your home folder out of reach"),
        placeboField,
        candidateFields),
      el("section", { class: "card", "aria-labelledby": "cmd" },
        el("h2", { id: "cmd" }, "Run it in your terminal"),
        out,
        copyButton(out),
        warnings,
        el("h3", {}, "What the run checks before it reports"),
        el("ul", {},
          el("li", {}, "Refused if any arm loads your own customizations."),
          el("li", {}, "Not loaded: if the agent never loads the skill, there is no verdict."),
          el("li", {}, "Not reportable, with every reason: under 20 prompts, k under 3, over 10% infrastructure errors, an arm that read the spec."),
          el("li", {}, "A judge that prefers any canary answer makes the result not reportable."),
          el("li", {}, "Timeouts and empty answers lose their pair.")))));
  return { title: "New evaluation", node };
}
