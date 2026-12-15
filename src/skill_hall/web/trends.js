// The Trends page: what skill-hall records over time, and nothing else. Runs per week (the skill-use hook), how runs
// ended (the skill-end hook: wall time, failed tool calls) and the latest with/without verdicts. Every chart is built
// from spans with classes (no svg, no inline style), as the win-rate tracks are, and each has its numbers in a table
// beside it for anyone who cannot see the chart.

import { append, el, hashLink, setAttr } from "./dom.js";
import { copyButton, intervalTrack, verdictChip, when as whenEl } from "./evals.js";
import {
  HEAT_STEPS, TREND_DEFAULT, TREND_KINDS, TREND_RANGES, changePct, columnUnits, countOf, durationText, heatLevel,
  helpNumbers, helpState, modelGaps, own, pctText, risingFading, runsBefore, runsByVerdict, skillTrendRows, toolName,
  trendNames, trendsForModel, verdictKind, weekLabel,
} from "./model.js";

const UNITS = 40; // steps in a column's height (style.css: .fx-1 to .fx-40)
const NO_MEASURES = "This page was made without the local scorecard (a published site leaves it out). "
  + "Run skill-hall ui on this machine to see it.";
const INSTALL = "skill-hall usage install claude-code";

function heading(text) {
  return el("h1", { tabindex: "-1" }, text);
}

function numbersTable(caption, head, rows) {
  return el("details", { class: "numbers" },
    el("summary", {}, "Show the numbers"),
    el("div", { class: "table-wrap" }, el("table", {},
      el("caption", { class: "visually-hidden" }, caption),
      el("thead", {}, el("tr", {}, head.map((h, i) => el("th", { scope: "col", class: i ? "num" : null }, h)))),
      el("tbody", {}, rows.map((r) => el("tr", {}, r.map((c, i) => (i
        ? el("td", { class: "num" }, c)
        : el("th", { scope: "row" }, c)))))))));
}

function legend(items) {
  return el("ul", { class: "chart-legend" }, items.map(([cls, word]) => el("li", {},
    el("span", { class: ["key", cls], "aria-hidden": "true" }), word)));
}

// A column chart: one column per week, each a stack of parts (bottom first) scaled against the tallest week.
function columns(label, weeks, partial, parts, max, short = false) {
  return el("div", { class: "cols", role: "img", "aria-label": label },
    weeks.map((w) => {
      const values = parts.map(([key]) => w[key] || 0);
      const units = columnUnits(values, max, UNITS);
      const used = units.reduce((a, v) => a + v, 0);
      return el("div", { class: ["col", w.week === partial ? "partial" : null] },
        el("div", { class: "col-bar" },
          used < UNITS ? el("span", { class: `fx-${UNITS - used}` }) : null,
          parts.map(([key, cls], i) => (units[i] ? el("span", { class: [cls, `fx-${units[i]}`] }) : null)).reverse()),
        el("span", { class: "col-label", "aria-hidden": "true" }, weekLabel(w.week, short ? "" : partial)));
    }));
}

// The Scorecard and Trends pages share one place in the navigation; this strip moves between them.
export function scoreTabs(current) {
  return el("nav", { class: "subnav", "aria-label": "Scorecard views" },
    [["scorecard", "Scorecard"], ["trends", "Trends"]].map(([view, label]) => {
      const link = hashLink({ view }, label);
      if (view === current) setAttr(link, "aria-current", "page");
      return link;
    }));
}

function rangePicker(ctx, weeks) {
  return el("div", { class: "filter-group", role: "group", "aria-label": "Time range" },
    TREND_RANGES.map(([n, word]) => {
      const link = hashLink({ view: "trends", weeks: n, model: ctx.route.model }, word);
      if (n === weeks) setAttr(link, "aria-current", "true");
      return link;
    }));
}

// The model picker: all models, then each model a run's cost events name, most runs first. Runs whose session has no
// cost event with a model cannot be placed; the note says how many and from which agent tools.
const NO_MODEL = "Only Claude Code reports the model, in the cost events skill-hall collect receives";

function modelPicker(ctx, t, weeks, picked) {
  const by = (t.models || {}).by_model || {};
  const gaps = modelGaps(t);
  const all = hashLink({ view: "trends", weeks }, "All models");
  if (!picked) setAttr(all, "aria-current", "true");
  const group = el("div", { class: "filter-group", role: "group", "aria-label": "Model" }, all,
    Object.entries(by).map(([model, v]) => {
      const link = hashLink({ view: "trends", weeks, model }, `${model} (${v.total})`);
      if (model === picked) setAttr(link, "aria-current", "true");
      return link;
    }));
  const where = (id) => (id === "claude-code" ? "Claude Code without skill-hall collect" : toolName(ctx.idx, id));
  let note;
  if (gaps.known === 0) {
    note = `No run has a model yet. ${NO_MODEL}; skill-hall's hooks for the other agent tools record none.`;
  } else if (gaps.unknown > 0) {
    note = `${countOf(gaps.unknown, "run")} of ${gaps.known + gaps.unknown} have no model and are counted only under `
      + `All models: ${gaps.tools.map(([id, k]) => `${where(id)} ${k}`).join(", ")}. ${NO_MODEL}.`;
  } else {
    note = "Every run has a model, taken from the API request in its session nearest its start.";
  }
  return el("div", { class: "model-pick", data: { models: String(Object.keys(by).length) } }, group,
    el("p", { class: "note", data: { note: "model" } }, note));
}

function emptyState(ctx) {
  const command = el("pre", { class: "command", "aria-label": "The command that prints the hooks" }, INSTALL);
  return el("section", { class: "card", "aria-labelledby": "no-runs", data: { state: "no-runs" } },
    el("h2", { id: "no-runs" }, "No skill runs recorded yet"),
    el("p", {}, "Trends draws only what skill-hall records on this machine: the runs the agent tool's hook writes, how "
      + "each run ended, and the with/without results. No run has been recorded in the last "
      + `${countOf(ctx.bundle.measures.trends.weeks.length, "week")}.`),
    el("p", {}, "Print the hooks block, add it to Claude Code's settings, then use a skill:"),
    command,
    copyButton(command, "Copy"));
}

// ---------- Runs per week, by what we know about the skill ----------

function runsCard(ctx, t, names, n) {
  const { rows, totals } = runsByVerdict(t, ctx.bundle.measures, names, n);
  const before = runsBefore(t, names, n);
  const tested = totals.helps + totals.none + totals.hurts + totals.noverdict;
  const share = totals.total ? totals.untested / totals.total : 0;
  const headline = totals.hurts
    ? `${countOf(totals.hurts, "run")} in ${countOf(n, "week")} ${totals.hurts === 1 ? "was" : "were"} of a skill that makes answers worse`
    : totals.untested === 0 ? `Every skill run in ${countOf(n, "week")} was of a tested skill`
      : `${Math.round(share * 10)} in 10 skill runs are of skills nobody has tested`;
  const change = before ? Math.round(((totals.total - before) / before) * 100) : null;
  const max = Math.max(1, ...rows.map((r) => r.total));
  const parts = [["helps", "k-helps"], ["none", "k-none"], ["hurts", "k-hurts"], ["noverdict", "k-noverdict"], ["untested", "k-untested"]];
  return el("section", { class: ["card", "trend", "hero"], "aria-labelledby": "t-runs", data: { chart: "runs" } },
    el("div", { class: "trend-head" },
      el("div", {}, el("p", { class: "note" }, "Runs per week, by what we know about the skill"),
        el("h2", { id: "t-runs" }, headline)),
      el("dl", { class: "stats" },
        el("div", {}, el("dt", {}, `Runs, ${countOf(n, "week")}`), el("dd", {}, totals.total.toLocaleString("en-US")),
          el("dd", { class: "note" }, change === null ? "nothing to compare with"
            : `${change >= 0 ? "+" : ""}${change}% against the ${countOf(n, "week")} before`)),
        el("div", {}, el("dt", {}, "Runs of tested skills"), el("dd", {}, pctText(totals.total ? tested / totals.total : null)),
          el("dd", { class: "note" }, `${countOf(tested, "run")} of ${totals.total}`)),
        el("div", { class: totals.hurts ? "hurt" : null }, el("dt", {}, "Runs of a skill that hurts"),
          el("dd", {}, String(totals.hurts)), el("dd", { class: "note" }, totals.hurts ? "see the win rates below" : "none")))),
    legend(TREND_KINDS.map(([key, word]) => [`k-${key}`, word])),
    columns(`Skill runs per week for ${countOf(n, "week")}: ${totals.helps} of skills that help, ${totals.none} with no `
      + `detectable effect, ${totals.hurts} that hurt, ${totals.noverdict} with no verdict, ${totals.untested} not tested`,
    rows, t.partial, parts, max),
    el("p", { class: "note" }, "Each skill is counted under its latest with/without verdict, for every week. ",
      `${weekLabel(t.partial, t.partial)}: this week is still under way.`),
    numbersTable("Runs per week by verdict", ["Week", ...TREND_KINDS.map(([, w]) => w), "All"],
      rows.map((r) => [weekLabel(r.week, t.partial), ...TREND_KINDS.map(([k]) => String(r[k])), String(r.total)])));
}

// ---------- Blind win rate per evaluated skill ----------

function winRateCard(ctx, names) {
  const m = ctx.bundle.measures;
  const rows = [...names].map((name) => ({ name, ww: (own(m.skills, name) || {}).with_without }))
    .filter((r) => r.ww)
    .map((r) => ({ ...r, help: helpState(r.ww) }))
    .sort((a, b) => (b.help.kind === "hurts") - (a.help.kind === "hurts")
      || (typeof b.ww.win_rate === "number" ? b.ww.win_rate : -1) - (typeof a.ww.win_rate === "number" ? a.ww.win_rate : -1)
      || a.name.localeCompare(b.name));
  const card = el("section", { class: ["card", "trend"], "aria-labelledby": "t-win", data: { chart: "win-rate" } },
    el("p", { class: "note" }, "Latest with/without result: blind win rate and its 95% interval"));
  if (rows.length === 0) {
    card.append(el("h2", { id: "t-win" }, "No skill has been evaluated yet"),
      el("p", { class: "note" }, "A with/without test runs prompts with the skill, without it and with a placebo, "
        + "judged blind. ", hashLink({ view: "setup" }, "Set up an evaluation")));
    return card;
  }
  const helps = rows.filter((r) => r.help.kind === "helps").length;
  const hurts = rows.filter((r) => r.help.kind === "hurts").length;
  const say = (k, one, many) => (k === 1 ? `one ${one}` : `${k === 0 ? "none" : k} ${many}`);
  const headline = helps || hurts
    ? `${say(helps, "skill clearly helps", "skills clearly help")}; ${say(hurts, "clearly hurts", "clearly hurt")}`
    : "No evaluated skill has a clear effect yet";
  card.append(el("h2", { id: "t-win" }, headline[0].toUpperCase() + headline.slice(1)),
    el("ul", { class: "win-rows" }, rows.map((r) => el("li", { class: r.help.kind === "hurts" ? "hurt" : null },
      hashLink({ view: "skill", name: r.name, tab: "evals" }, r.name),
      intervalTrack(r.ww.interval, r.ww.win_rate, verdictKind(r.ww.verdict)),
      verdictChip(r.help.kind, r.help.word),
      el("span", { class: "note" }, helpNumbers(r.ww))))),
    el("p", { class: "note" }, "Each track runs from 0 to 100%: the bar is the 95% interval, the mark the win rate, the "
      + "dashed line 50%. A result below the minimum number of prompts has no verdict."));
  return card;
}

// ---------- Who keeps coming back: runs per week, per skill ----------

function heatCard(t, rows, n) {
  const top = rows.filter((r) => r.total > 0).slice(0, 12);
  const card = el("section", { class: ["card", "trend"], "aria-labelledby": "t-heat", data: { chart: "heat" } },
    el("p", { class: "note" }, "Runs per week, per skill: a stronger blue is more"),
    el("h2", { id: "t-heat" }, "Who keeps coming back"));
  if (top.length === 0) {
    card.append(el("p", { class: "note" }, `No catalogued skill ran in the last ${countOf(n, "week")}.`));
    return card;
  }
  const weeks = t.weeks.slice(-n);
  const grid = el("div", { class: ["heat", `weeks-${n}`], role: "img",
    "aria-label": `Runs per week for the ${countOf(top.length, "skill")} used most: `
      + top.map((r) => `${r.name} ${r.total}`).join(", ") },
  el("span", {}),
  weeks.map((w, i) => el("span", { class: "heat-week", "aria-hidden": "true" },
    n > 12 && i % 2 ? "" : weekLabel(w.week, "").replace("W", ""))),
  top.map((r) => [el("span", { class: "heat-name" }, r.name),
    r.runs.map((count, i) => el("span", { class: ["cell", `heat-${heatLevel(count)}`],
      title: `${r.name}, ${weekLabel(weeks[i].week, t.partial)}: ${countOf(count, "run")}` }))]));
  append(card, [grid,
    el("ul", { class: "chart-legend heat-legend" }, HEAT_STEPS.map(([, word], i) => el("li", {},
      el("span", { class: ["key", `heat-${i}`], "aria-hidden": "true" }), word))),
    rows.length > top.length ? el("p", { class: "note" }, `The ${top.length} used most of ${rows.length} that ran.`) : null,
    numbersTable("Runs per week, per skill", ["Skill", ...weeks.map((w) => weekLabel(w.week, t.partial)), "All"],
      top.map((r) => [r.name, ...r.runs.map(String), String(r.total)]))]);
  return card;
}

// ---------- Rising and fading ----------

function spark(runs) {
  const max = Math.max(1, ...runs);
  return el("span", { class: "spark", "aria-hidden": "true" }, runs.map((v) => {
    const units = v > 0 ? Math.max(1, Math.round((v / max) * 8)) : 0;
    return el("span", { class: ["spark-col", `sp-${units}`] });
  }));
}

function trendRow(ctx, r, word, cls) {
  const cell = own(ctx.bundle.measures.skills, r.name);
  const help = helpState(cell ? cell.with_without : null);
  return el("li", {}, hashLink({ view: "skill", name: r.name }, r.name), spark(r.runs.slice(-8)),
    el("span", { class: ["delta", cls] }, word), verdictChip(help.kind, help.word));
}

function risingCard(ctx, rows) {
  const { rising, fading } = risingFading(rows);
  const card = el("section", { class: ["card", "trend"], "aria-labelledby": "t-rise", data: { chart: "rising" } },
    el("p", { class: "note" }, "Runs in the last 4 weeks against the 4 before"),
    el("h2", { id: "t-rise" }, "Rising and fading"));
  if (rising.length === 0 && fading.length === 0) {
    card.append(el("p", { class: "note" }, "No skill's use changed between the two spans, or there is too little to compare."));
    return card;
  }
  const word = (r) => (r.before === 0 ? `new: ${countOf(r.recent, "run")}` : r.recent === 0
    ? `stopped: ${r.before} → 0` : `${changePct(r) > 0 ? "+" : ""}${changePct(r)}% (${r.before} → ${r.recent})`);
  if (rising.length) card.append(el("h3", {}, "Rising"), el("ul", { class: "trend-rows" }, rising.map((r) => trendRow(ctx, r, word(r), "up"))));
  if (fading.length) card.append(el("h3", {}, "Fading"), el("ul", { class: "trend-rows" }, fading.map((r) => trendRow(ctx, r, word(r), "down"))));
  card.append(el("p", { class: "note" }, "The small columns are the last 8 weeks."));
  return card;
}

// ---------- How runs ended: wall time and failed tool calls (skill-end events) ----------

function endsCard(ctx, t, names, n, picked = null) {
  const e = t.ends;
  const ended = e.ended.slice(-n).reduce((a, v) => a + v, 0);
  const card = el("section", { class: ["card", "trend", "wide"], "aria-labelledby": "t-ends", data: { chart: "ends" } },
    el("p", { class: "note" }, "How runs ended: wall time from the skill's start to the end of its turn, and failed tool calls",
      picked ? ". This card counts every model." : ""));
  if (!ended) {
    const command = el("pre", { class: "command", "aria-label": "The command that prints the hooks" }, INSTALL);
    card.append(el("h2", { id: "t-ends" }, "No run has an end recorded yet"),
      el("p", {}, "Run time and failed tool calls come from the end hooks. Print the hooks block again and add the "
        + "Stop, StopFailure, Interrupt, PostToolUseFailure and SessionEnd entries:"),
      command, copyButton(command, "Copy"));
    return card;
  }
  const weeks = t.weeks.slice(-n).map((w, i) => {
    const at = e.ended.length - n + i;
    return { week: w.week, ended: e.ended[at], median: e.median_ms[at], failed: e.runs_with_tool_failures[at],
      interrupted: e.interrupted[at], apiError: e.api_error[at] };
  });
  const failedRuns = weeks.reduce((a, w) => a + w.failed, 0);
  const perSkill = Object.entries((t.skill_ends || {})[String(n)] || {})
    .filter(([name, s]) => names.has(name) && s)
    .map(([name, s]) => ({ name, ...s }))
    .sort((a, b) => b.runs_with_tool_failures - a.runs_with_tool_failures || b.ended - a.ended || a.name.localeCompare(b.name));
  const worst = perSkill.find((s) => s.runs_with_tool_failures > 0);
  const headline = worst
    ? `${countOf(failedRuns, "run")} of ${ended} hit a failed tool call; ${worst.name} the most often`
    : `No run hit a failed tool call in ${countOf(n, "week")}`;
  const maxMs = Math.max(1, ...weeks.map((w) => w.median || 0));
  const maxFail = Math.max(1, ...weeks.map((w) => w.ended));
  append(card, [el("h2", { id: "t-ends" }, headline),
    el("div", { class: "ends-charts" },
      el("div", {}, el("h3", {}, "Median run time per week"),
        columns(`Median run time per week: ${weeks.map((w) => `${weekLabel(w.week, t.partial)} ${durationText(w.median)}`).join(", ")}`,
          weeks.map((w) => ({ week: w.week, t: w.median || 0 })), t.partial, [["t", "k-time"]], maxMs, true),
        el("p", { class: "note" }, `Tallest: ${durationText(Math.max(...weeks.map((w) => w.median || 0)) || null)}. `
          + "A week with no ended run has no column.")),
      el("div", {}, el("h3", {}, "Runs that ended, and those with a failed tool call"),
        columns(`Ended runs per week, with a failed tool call: ${weeks.map((w) => `${weekLabel(w.week, t.partial)} ${w.failed} of ${w.ended}`).join(", ")}`,
          weeks.map((w) => ({ week: w.week, ok: w.ended - w.failed, failed: w.failed })), t.partial,
          [["ok", "k-ok"], ["failed", "k-failed"]], maxFail, true),
        legend([["k-ok", "no failed tool call"], ["k-failed", "a failed tool call"]]))),
    perSkill.length ? el("div", { class: "table-wrap" }, el("table", { class: "stack" },
      el("caption", { class: "visually-hidden" }, "How each skill's runs ended"),
      el("thead", {}, el("tr", {}, ["Skill", "Ended runs", "Median time", "90th percentile", "Runs with a failed tool",
        "Interrupted", "API error"].map((h, i) => el("th", { scope: "col", class: i ? "num" : null }, h)))),
      el("tbody", {}, perSkill.slice(0, 6).map((s) => el("tr", { class: s.runs_with_tool_failures ? "warn" : null },
        el("td", { data: { label: "Skill" } }, hashLink({ view: "skill", name: s.name }, s.name)),
        el("td", { class: "num", data: { label: "Ended runs" } }, String(s.ended)),
        el("td", { class: "num", data: { label: "Median time" } }, durationText(s.median_ms)),
        el("td", { class: "num", data: { label: "90th percentile" } }, durationText(s.p90_ms)),
        el("td", { class: "num", data: { label: "Runs with a failed tool" } }, String(s.runs_with_tool_failures),
          s.tool_failures ? el("span", { class: "note" }, ` (${Object.entries(s.failed_tools).map(([k, v]) => `${k} ${v}`).join(", ")})`) : null),
        el("td", { class: "num", data: { label: "Interrupted" } }, String(s.outcomes.interrupted)),
        el("td", { class: "num", data: { label: "API error" } }, String(s.outcomes["api-error"]))))))) : null,
    perSkill.length > 6 ? el("p", { class: "note" }, `The 6 with the most failed runs of ${countOf(perSkill.length, "skill")}.`) : null,
    el("p", { class: "note" }, "Wall time counts people's waits too. A failed tool call is counted by tool name only; "
      + "never its arguments or error text."),
    numbersTable("How runs ended per week", ["Week", "Ended", "Median time", "With a failed tool", "Interrupted", "API error"],
      weeks.map((w) => [weekLabel(w.week, t.partial), String(w.ended), durationText(w.median), String(w.failed),
        String(w.interrupted), String(w.apiError)]))]);
  return card;
}

export function trendsView(ctx) {
  const m = ctx.bundle.measures;
  if (!m || !m.trends) return { title: "Trends", node: el("div", {}, heading("Trends"), scoreTabs("trends"), el("p", {}, NO_MEASURES)) };
  const all = m.trends;
  const n = Math.min(ctx.route.weeks || TREND_DEFAULT, all.weeks.length);
  const picked = ctx.route.model && trendsForModel(all, ctx.route.model) ? ctx.route.model : null;
  // Runs, rising and fading and the heat map follow the picked model; how runs ended and win rates do not.
  const t = picked ? trendsForModel(all, picked) : all;
  const names = trendNames(ctx.idx, ctx.tool);
  const rows = skillTrendRows(t, names, n);
  const node = el("div", { class: "trends" },
    heading("Trends"),
    scoreTabs("trends"),
    el("div", { class: "trend-bar" }, rangePicker(ctx, n),
      el("p", { class: "note" }, ctx.tool ? `Skills ${toolName(ctx.idx, ctx.tool)} loads. ` : "",
        "Usage from the agent tool's hook, run time and failures from its end hooks, verdicts from with/without tests. Made ",
        whenEl(m.generated_at), ".")),
    modelPicker(ctx, all, n, picked),
    ctx.route.model && !picked
      ? el("p", { class: "note", data: { note: "model-missing" } }, `No run of ${ctx.route.model} is recorded; showing all models.`)
      : null);
  const anyRuns = Object.values(t.runs || {}).some((runs) => runs.some((v) => v > 0));
  if (!anyRuns) {
    node.append(emptyState(ctx), el("div", { class: "trend-grid" }, winRateCard(ctx, names)));
    return { title: "Trends", node };
  }
  node.append(runsCard(ctx, t, names, n),
    el("div", { class: "trend-grid" }, winRateCard(ctx, names), risingCard(ctx, rows)),
    heatCard(t, rows, n),
    endsCard(ctx, all, names, n, picked));
  return { title: "Trends", node };
}
