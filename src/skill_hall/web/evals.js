// The evaluation views: the list of records, one result (with/without, or a new version against the one in use) and
// the form that builds the evaluator's command. They read only what the evaluator recorded (bundle.measures.evals, local view
// only); a value no run recorded shows as "-" or "unchecked", never as a number. The page never runs a command: it
// shows one for a person to copy into a terminal.

import { el, fill, hashLink } from "./dom.js";
import {
  copyText, countOf, evalCommand, evalRecords, findRecord, gateChecks, intervalRows, own, pctText, promptRows,
  rangeText, recordState, setupWarnings, trustChecks, verdictKind, whenText,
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

export function evalsView(ctx) {
  const records = evalRecords(ctx.bundle);
  const node = el("div", {}, heading("Evals"));
  if (!records) {
    node.append(el("p", {}, NO_RECORDS));
    return { title: "Evals", node };
  }
  node.append(
    el("p", { class: "lede" }, "Every result the evaluator recorded on this machine, newest first: with/without "
      + "(does a skill help?) and new-version tests (is a candidate no worse than the version in use?)."),
    el("p", {}, hashLink({ view: "setup" }, "Set up an evaluation")));
  if (records.length === 0) {
    node.append(el("p", { class: "note", data: { state: "no-evals" } }, "Nothing has been evaluated yet. "
      + "Build a command with the setup form, run it in a terminal, then reload this page."));
    return { title: "Evals", node };
  }
  node.append(table("Eval records", [
    { label: "Result", cell: (r) => {
      const st = recordState(r);
      return [verdictChip(st.kind, st.word), " ", hashLink({ view: "result", name: r.skill, id: r.id }, `${r.skill}: ${kindWord(r)}`)];
    } },
    { label: "Win rate", cell: (r) => (typeof r.result.win_rate === "number"
      ? `${pctText(r.result.win_rate)}${r.result.interval ? ` (${rangeText(r.result.interval)})` : ""}` : "-") },
    { label: "Prompts", num: true, cell: (r) => (r.result.prompts === null || r.result.prompts === undefined ? "-" : String(r.result.prompts)) },
    { label: "Agent", cell: (r) => r.runner.model || r.runner.backend || "-" },
    { label: "Finished", cell: (r) => when(r.generated_at) },
  ], records));
  return { title: "Evals", node };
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
  const form = new Map([["spec", ""], ["skill", route.skill || ""], ["k", "3"], ["judge", ""], ["container", ""],
    ["noPlacebo", false], ["candidate", route.candidate], ["candidateMd", ""], ["heldOut", ""]]);
  const values = () => Object.fromEntries(form);
  const out = el("pre", { class: "command", "aria-label": "The command", data: { command: "evaluate" } });
  const warnings = el("ul", { class: "warnings" });
  const redraw = () => {
    fill(out, evalCommand(values(), (ctx.bundle.commands || {}).evaluate));
    fill(warnings, ...setupWarnings(values()).map((w) => el("li", {}, w)));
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
  const placeboField = el("div", { hidden: route.candidate }, check("s-noplacebo", "Leave out the placebo arm", "noPlacebo"));
  const question = el("select", { id: "s-question", on: { change: (e) => {
    form.set("candidate", e.target.value === "candidate");
    candidateFields.hidden = !form.get("candidate");
    placeboField.hidden = form.get("candidate");
    redraw();
  } } },
  el("option", { value: "help", selected: !route.candidate }, "Does the skill help? (with, without, placebo)"),
  el("option", { value: "candidate", selected: route.candidate }, "Is a new version no worse than the one in use?"));
  redraw();
  const node = el("div", { class: "results" },
    route.skill ? el("p", { class: "crumb" }, hashLink({ view: "skill", name: route.skill }, route.skill)) : null,
    heading("New evaluation"),
    el("p", { class: "lede" }, "This form builds the evaluator's command. The page only reads: run the command in a "
      + "terminal, and the result shows under Evals once the run writes its record."),
    el("div", { class: "setup" },
      el("section", { class: "card", "aria-labelledby": "setup" },
        el("h2", { id: "setup" }, "Setup"),
        el("label", { class: "f", for: "s-question" }, el("span", {}, "Question"), question),
        field("s-spec", "Spec", "spec", "the caliper spec file (YAML) whose tasks to run"),
        field("s-skill", "Skill", "skill", "only when the spec declares more than one skill"),
        field("s-k", "Repeats k", "k", "3 or more for a reportable result", { inputmode: "numeric" }),
        field("s-judge", "Judge model", "judge", "a model other than the agent's"),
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
