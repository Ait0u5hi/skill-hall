// Trends and the Scorecard share a place. The Scorecard is the table every decision starts from (harm first); Trends
// is what skill-hall recorded over time: runs per week coloured by what we know about each skill, win rates with
// their intervals, who keeps coming back, rising and fading, and how runs ended. Every chart has its numbers beside
// it for anyone who cannot see the chart.

import { useState, type ReactNode } from "react";
import { Chart, type ChartSeries } from "@/components/workbench/chart";
import { DataTable, type Column } from "@/components/workbench/data-table";
import { Heatmap, type HeatBin } from "@/components/workbench/heatmap";
import { IntervalList } from "@/components/workbench/interval";
import { RangeSwitch } from "@/components/workbench/range";
import { Sparkline } from "@/components/workbench/sparkline";
import { StatGrid } from "@/components/workbench/stat-card";
import { Tracker, type BeatState } from "@/components/workbench/tracker";
import { cn } from "@/lib/utils";
import { Page, ToolPicker } from "../app/frame";
import {
  type Any, Card, CopyBlock, Link, LinkSegments, M, NO_MEASURES, Note, Segments, Verdict, When, intervalVerdict, useApp, verdictTone,
} from "../app/core";
import { versionText } from "./skill";

function ScoreTabs({ current }: { current: string }) {
  return <LinkSegments label="Scorecard views" value={current} options={[["trends", "Trends", { view: "trends" }], ["scorecard", "Scorecard", { view: "scorecard" }]]} />;
}

type ScoreRow = { id: string; name: string; rank: number; runs: number; cost: number; version: string; r: Any };

export function ScorecardView() {
  const ctx = useApp();
  const m = ctx.bundle.measures;
  const [filter, setFilter] = useState("all");
  if (!m) return <Page title="Scorecard" crumbs={["skill-hall", "scorecard"]}><ScoreTabs current="scorecard" /><Note>{NO_MEASURES}</Note></Page>;
  const all = [...ctx.idx.skills.values()].map((s: Any) => ({ ...(M.own(m.skills, s.name) || {}), name: s.name }));
  const usageRead = !(m.sources && m.sources.usage_events === 0); // no usage event read at all: runs are "-", not 0
  const hurting = M.scorecardRows(all, "hurts").length;
  const rows: Array<ScoreRow> = M.scorecardRows(all, filter).map((r: Any, i: number) => ({
    id: r.name, name: r.name, rank: i, runs: r.runs || 0, cost: typeof r.cost_usd === "number" ? r.cost_usd : -1, version: versionText(r.new_version), r,
  }));
  const columns: Column<ScoreRow>[] = [
    { key: "name", label: "Skill", sort: true, render: (x) => <span className="block min-w-0 max-w-[16rem] whitespace-normal break-words"><Link to={{ view: "skill", name: x.name }} className="font-semibold hover:underline">{x.name}</Link></span> },
    { key: "rank", label: "Does it help", sort: true, render: (x) => (
      <span className="flex flex-wrap items-center gap-2"><Verdict kind={x.r.help.kind} word={x.r.help.word} />
        {x.r.with_without && <span className="hidden font-mono text-[11px] text-muted-foreground lg:inline">{M.helpNumbers(x.r.with_without)}</span>}</span>
    ) },
    { key: "runs", label: "Runs", sort: true, align: "right", mono: true, wide: true, render: (x) => (usageRead ? String(x.runs) : "-") },
    { key: "cost", label: "Cost", sort: true, align: "right", mono: true, wide: true, render: (x) => M.moneyText(x.r.cost_usd) },
    { key: "version", label: "Latest new version", wide: true, render: (x) => <span className="text-xs">{x.version}</span> },
  ];
  return (
    <Page title="Scorecard" crumbs={["skill-hall", "scorecard"]} actions={<ToolPicker />}
      lede={<>Use and cost over the last {m.days} days and the latest test results for {M.countOf(all.length, "skill")}. A skill that makes answers worse comes first; a value nobody measured shows as -, never as zero. Made <When iso={m.generated_at} />.</>}>
      <ScoreTabs current="scorecard" />
      <Segments name="scorecard.filter" label="Show" value={filter} onChange={setFilter}
        options={M.SCORE_FILTERS.map(([k, w]: [string, string]) => [k, k === "hurts" ? <>{w} <span className={cn("font-mono text-[11px]", hurting && "text-hurts")}>{hurting}</span></> : w])} />
      {all.length === 0 ? <Note><span data-state="no-skills">No skills in the catalog yet, so nothing to score. <Link to={{ view: "sources" }}>Add your skills folder</Link>.</span></Note>
        : rows.length === 0 ? <Note><span data-state="filtered-empty">{filter === "hurts" ? "No skill hurts in its latest with/without test." : "Every skill has a with/without test."}</span></Note>
        : <DataTable name="scorecard" rows={rows} columns={columns} filterOn={["name"]} onOpen={(x) => ctx.go({ view: "skill", name: x.name })} />}
    </Page>
  );
}

// ---------- Trends ----------

// Each verdict as a chart series: harm on the destructive role, "not tested" muted, the rest on the chart colours.
const KIND_TONE: Record<string, ChartSeries["tone"]> = { hurts: "danger", untested: "muted" };
const verdictSeries = (): ChartSeries[] => M.TREND_KINDS.map(([k, w]: [string, string]) => ({ key: k, label: w, tone: KIND_TONE[k] }));
const HEAT_BINS = M.HEAT_STEPS.map(([from, label]: [number, string]) => ({ from, label })) as HeatBin[];

function Numbers({ head, rows }: { head: string[]; rows: Array<Array<ReactNode>> }) {
  return (
    <details className="mt-3">
      <summary className="cursor-pointer text-sm font-medium">Show the numbers</summary>
      <div className="mt-2 overflow-x-auto" role="region" tabIndex={0} aria-label="The numbers">
        <table className="w-full font-mono text-xs">
          <thead><tr>{head.map((h, i) => <th key={i} scope="col" className={cn("border-b py-1.5 font-medium text-muted-foreground", i ? "text-right" : "text-left")}>{h}</th>)}</tr></thead>
          <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => (j ? <td key={j} className="border-b py-1 text-right">{c}</td> : <th key={j} scope="row" className="border-b py-1 text-left font-normal">{c}</th>))}</tr>)}</tbody>
        </table>
      </div>
    </details>
  );
}

function RunsCard({ t, names, n }: { t: Any; names: Set<string>; n: number }) {
  const ctx = useApp();
  const { rows, totals } = M.runsByVerdict(t, ctx.bundle.measures, names, n);
  const before = M.runsBefore(t, names, n);
  const tested = totals.helps + totals.none + totals.hurts + totals.noverdict;
  const share = totals.total ? totals.untested / totals.total : 0;
  const headline = totals.hurts
    ? `${M.countOf(totals.hurts, "run")} in ${M.countOf(n, "week")} ${totals.hurts === 1 ? "was" : "were"} of a skill that makes answers worse`
    : totals.untested === 0 ? `Every skill run in ${M.countOf(n, "week")} was of a tested skill`
      : `${Math.round(share * 10)} in 10 skill runs are of skills nobody has tested`;
  const change = before ? Math.round(((totals.total - before) / before) * 100) : null;
  return (
    <section className="space-y-4" data-chart="runs">
      <StatGrid stats={[
        { label: `Runs, ${M.countOf(n, "week")}`, value: totals.total.toLocaleString("en-US"), delta: change ?? undefined,
          detail: change === null ? "nothing to compare with" : `${change >= 0 ? "+" : ""}${change}% against the ${M.countOf(n, "week")} before`,
          trend: rows.map((r: Any) => r.total) },
        { label: "Runs of tested skills", value: M.pctText(totals.total ? tested / totals.total : null), detail: `${M.countOf(tested, "run")} of ${totals.total}` },
        { label: "Runs of a skill that hurts", value: <span className={cn(totals.hurts && "text-hurts")}>{totals.hurts}</span>, detail: totals.hurts ? "see the win rates below" : "none" },
      ]} />
      <div id="t-runs" className="min-w-0">
        <Chart kind="stacked" x="week" xLabel="Week" series={verdictSeries()} title={headline}
          summary={`Runs per week, by what we know about the skill: ${totals.helps} help, ${totals.none} no detectable effect, ${totals.hurts} hurt, ${totals.noverdict} no verdict, ${totals.untested} not tested.`}
          className={cn(totals.hurts && "ring-1 ring-hurts/40")}
          data={rows.map((r: Any) => ({ week: M.weekLabel(r.week, t.partial), ...Object.fromEntries(M.TREND_KINDS.map(([k]: [string]) => [k, r[k] || 0])) }))} />
        <Note className="mt-3">Each skill is counted under its latest with/without verdict, for every week. {M.weekLabel(t.partial, t.partial)}: this week is still under way.</Note>
      </div>
    </section>
  );
}

function WinRates({ names }: { names: Set<string> }) {
  const ctx = useApp();
  const m = ctx.bundle.measures;
  const rows = [...names].map((name) => ({ name, ww: (M.own(m.skills, name) || {}).with_without })).filter((r) => r.ww)
    .map((r) => ({ ...r, help: M.helpState(r.ww) }))
    .sort((a, b) => Number(b.help.kind === "hurts") - Number(a.help.kind === "hurts")
      || (typeof b.ww.win_rate === "number" ? b.ww.win_rate : -1) - (typeof a.ww.win_rate === "number" ? a.ww.win_rate : -1) || a.name.localeCompare(b.name));
  if (rows.length === 0) {
    return <Card eyebrow="Latest with/without result" title="No skill has been evaluated yet" id="t-win"><Note>A with/without test runs prompts with the skill, without it and with a placebo, judged blind. <Link to={{ view: "setup" }}>Set up an evaluation</Link></Note></Card>;
  }
  const helps = rows.filter((r) => r.help.kind === "helps").length;
  const hurts = rows.filter((r) => r.help.kind === "hurts").length;
  const say = (k: number, one: string, many: string) => (k === 1 ? `one ${one}` : `${k === 0 ? "none" : k} ${many}`);
  const head = helps || hurts ? `${say(helps, "skill clearly helps", "skills clearly help")}; ${say(hurts, "clearly hurts", "clearly hurt")}` : "No evaluated skill has a clear effect yet";
  return (
    <Card eyebrow="Latest with/without result: blind win rate and its 95% interval" title={head[0].toUpperCase() + head.slice(1)} id="t-win">
      <div data-chart="win-rate">
        <IntervalList note="Each track runs from 0 to 100%: the bar is the 95% interval, the dot the win rate, the dashed line 50%."
          rows={rows.map((r) => {
            const iv = Array.isArray(r.ww.interval) && r.ww.interval.length === 2 ? r.ww.interval : null;
            return {
              id: r.name, label: <Link to={{ view: "skill", name: r.name, tab: "evals" }} className="font-medium hover:underline">{r.name}</Link>,
              value: typeof r.ww.win_rate === "number" ? r.ww.win_rate : null, low: iv ? iv[0] : null, high: iv ? iv[1] : null,
              verdict: intervalVerdict(r.help.kind), tone: verdictTone(M.verdictKind(r.ww.verdict)), badge: <Verdict kind={r.help.kind} word={r.help.word} />,
            };
          })} />
      </div>
    </Card>
  );
}

function Heat({ t, rows, n }: { t: Any; rows: Any[]; n: number }) {
  const top = rows.filter((r) => r.total > 0).slice(0, 12);
  const weeks = t.weeks.slice(-n);
  const at = new Map(top.map((r) => [r.name, r.runs]));
  return (
    <div id="t-heat" data-chart="heat" className="min-w-0">
      <Heatmap title="Who keeps coming back" summary={`Runs per week for the ${M.countOf(top.length, "skill")} used most.`} unit="runs" bins={HEAT_BINS}
        rows={top.map((r) => ({ id: r.name, label: r.name }))}
        columns={weeks.map((w: Any, i: number) => ({ id: String(i), label: n > 12 && i % 2 ? "" : M.weekLabel(w.week, "").replace("W", "") }))}
        value={(row, col) => (at.get(row) || [])[Number(col)] ?? 0}
        empty={<Note>No catalogued skill ran in the last {M.countOf(n, "week")}.</Note>} />
    </div>
  );
}

function Rising({ rows }: { rows: Any[] }) {
  const ctx = useApp();
  const { rising, fading } = M.risingFading(rows);
  const word = (r: Any) => (r.before === 0 ? `new: ${M.countOf(r.recent, "run")}` : r.recent === 0 ? `stopped: ${r.before} → 0`
    : `${M.changePct(r) > 0 ? "+" : ""}${M.changePct(r)}% (${r.before} → ${r.recent})`);
  const list = (items: Any[], up: boolean) => (
    <ul className="divide-y">
      {items.map((r) => {
        const cell = M.own(ctx.bundle.measures.skills, r.name);
        const help = M.helpState(cell ? cell.with_without : null);
        return (
          <li key={r.name} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2 sm:grid-cols-[minmax(0,1fr)_7rem_8rem_auto]">
            <Link to={{ view: "skill", name: r.name }} className="truncate font-medium hover:underline">{r.name}</Link>
            <Sparkline data={r.runs.slice(-8)} className="hidden h-6 w-full sm:block" />
            <span className={cn("hidden font-mono text-xs sm:block", up ? "text-helps" : "text-muted-foreground")}>{word(r)}</span>
            <Verdict kind={help.kind} word={help.word} />
          </li>
        );
      })}
    </ul>
  );
  return (
    <Card eyebrow="Runs in the last 4 weeks against the 4 before" title="Rising and fading" id="t-rise">
      {rising.length === 0 && fading.length === 0 ? <Note>No skill's use changed between the two spans, or there is too little to compare.</Note> : (
        <div className="space-y-4" data-chart="rising">
          {rising.length > 0 && <div><h3 className="sh-mono-label mb-1">Rising</h3>{list(rising, true)}</div>}
          {fading.length > 0 && <div><h3 className="sh-mono-label mb-1">Fading</h3>{list(fading, false)}</div>}
        </div>
      )}
    </Card>
  );
}

// A week's state in the ends tracker: up when no ended run hit a failed tool call, down when half or more did.
const END_WORDS: Record<BeatState, string> = { ok: "no failed tool call", degraded: "some runs failed a tool call", down: "half or more failed a tool call", none: "no run ended" };

function Ends({ t, names, n, picked }: { t: Any; names: Set<string>; n: number; picked: string | null }) {
  const e = t.ends;
  const ended = e.ended.slice(-n).reduce((a: number, v: number) => a + v, 0);
  if (!ended) {
    return (
      <Card eyebrow="How runs ended" title="No run has an end recorded yet" id="t-ends">
        <p className="mb-3 text-sm">Run time and failed tool calls come from the end hooks. Print the hooks block again and add the Stop, StopFailure, Interrupt, PostToolUseFailure and SessionEnd entries:</p>
        <CopyBlock text="skill-hall usage install claude-code" label="The command that prints the hooks" name="install-hooks" />
      </Card>
    );
  }
  const weeks = t.weeks.slice(-n).map((w: Any, i: number) => {
    const at = e.ended.length - n + i;
    return { week: w.week, ended: e.ended[at], median: e.median_ms[at] || 0, failed: e.runs_with_tool_failures[at], ok: e.ended[at] - e.runs_with_tool_failures[at],
      interrupted: e.interrupted[at], apiError: e.api_error[at] };
  });
  const failedRuns = weeks.reduce((a: number, w: Any) => a + w.failed, 0);
  const perSkill = Object.entries((t.skill_ends || {})[String(n)] || {}).filter(([name, s]) => names.has(name) && s)
    .map(([name, s]: [string, Any]) => ({ name, ...s }))
    .sort((a: Any, b: Any) => b.runs_with_tool_failures - a.runs_with_tool_failures || b.ended - a.ended || a.name.localeCompare(b.name));
  const worst = perSkill.find((s: Any) => s.runs_with_tool_failures > 0);
  return (
    <Card eyebrow={`How runs ended: wall time and failed tool calls${picked ? ". This card counts every model." : ""}`} id="t-ends"
      title={worst ? `${M.countOf(failedRuns, "run")} of ${ended} hit a failed tool call; ${worst.name} the most often` : `No run hit a failed tool call in ${M.countOf(n, "week")}`}>
      <div className="grid gap-6 lg:grid-cols-2" data-chart="ends">
        <div className="min-w-0">
          <h3 className="sh-mono-label mb-2">Median run time per week</h3>
          <Chart bare kind="bar" x="week" xLabel="Week" height={180} format={(ms) => (ms >= 120000 ? `${(ms / 60000).toFixed(1).replace(/\.0$/, "")} min` : `${Math.round(ms / 1000)} s`)} title="Median run time per week"
            series={[{ key: "median", label: "Median run time" }]} data={weeks.map((w: Any) => ({ week: M.weekLabel(w.week, ""), median: w.median }))} />
          <Note className="mt-2 text-xs">Tallest: {M.durationText(Math.max(...weeks.map((w: Any) => w.median || 0)) || null)}.</Note>
        </div>
        <div className="min-w-0">
          <h3 className="sh-mono-label mb-2">Each week: did a run hit a failed tool call?</h3>
          <Tracker title="Weeks without a failed tool call" span={M.countOf(n, "week")} words={END_WORDS} className="!shadow-none bg-transparent p-0"
            beats={weeks.map((w: Any) => ({ id: w.week, label: `${M.weekLabel(w.week, "")}: ${w.ended} ended, ${w.failed} with a failed tool call`,
              state: !w.ended ? "none" : !w.failed ? "ok" : w.failed * 2 >= w.ended ? "down" : "degraded" }))} />
        </div>
      </div>
      {perSkill.length > 0 && (
        <ul className="mt-5 divide-y">
          {perSkill.slice(0, 6).map((s: Any) => (
            <li key={s.name} className="grid grid-cols-2 gap-2 py-2 text-sm sm:grid-cols-[minmax(0,1fr)_repeat(4,6.5rem)]">
              <Link to={{ view: "skill", name: s.name }} className="col-span-2 truncate font-medium hover:underline sm:col-span-1">{s.name}</Link>
              <span className="font-mono text-xs text-muted-foreground">{s.ended} ended</span>
              <span className="font-mono text-xs text-muted-foreground">median {M.durationText(s.median_ms)}</span>
              <span className="font-mono text-xs text-muted-foreground">p90 {M.durationText(s.p90_ms)}</span>
              <span className={cn("font-mono text-xs", s.runs_with_tool_failures ? "text-hurts" : "text-muted-foreground")}>{s.runs_with_tool_failures} failed</span>
            </li>
          ))}
        </ul>
      )}
      <Note className="mt-3">Wall time counts people's waits too. A failed tool call is counted by tool name only; never its arguments or error text.</Note>
      <Numbers head={["Week", "Ended", "Median time", "With a failed tool", "Interrupted", "API error"]}
        rows={weeks.map((w: Any) => [M.weekLabel(w.week, t.partial), String(w.ended), M.durationText(w.median || null), String(w.failed), String(w.interrupted), String(w.apiError)])} />
    </Card>
  );
}

export function TrendsView() {
  const ctx = useApp();
  const m = ctx.bundle.measures;
  if (!m || !m.trends) return <Page title="Trends" crumbs={["skill-hall", "trends"]}><ScoreTabs current="trends" /><Note>{NO_MEASURES}</Note></Page>;
  const all = m.trends;
  const n = Math.min(ctx.route.weeks || M.TREND_DEFAULT, all.weeks.length);
  const picked = ctx.route.model && M.trendsForModel(all, ctx.route.model) ? ctx.route.model : null;
  const t = picked ? M.trendsForModel(all, picked) : all;
  const names: Set<string> = M.trendNames(ctx.idx, ctx.tool);
  const rows = M.skillTrendRows(t, names, n);
  const by = (all.models || {}).by_model || {};
  const gaps = M.modelGaps(all);
  const anyRuns = Object.values(t.runs || {}).some((runs: Any) => runs.some((v: number) => v > 0));
  const modelNote = gaps.known === 0 ? "No run has a model yet: only Claude Code reports the model, in the cost events skill-hall usage collect receives."
    : gaps.unknown > 0 ? `${M.countOf(gaps.unknown, "run")} of ${gaps.known + gaps.unknown} have no model and count only under All models: ${gaps.tools.map(([id, k]: [string, number]) => `${id === "claude-code" ? "Claude Code without skill-hall usage collect" : M.toolName(ctx.idx, id)} ${k}`).join(", ")}. Only Claude Code reports the model, in the cost events skill-hall usage collect receives.`
      : "Every run has a model, taken from the API request in its session nearest its start.";
  return (
    <Page title="Trends" crumbs={["skill-hall", "trends"]} actions={<ToolPicker />}
      lede={<>Usage from the agent tool's hook, run time and failures from its end hooks, verdicts from with/without tests. Made <When iso={m.generated_at} />.</>}>
      <div className="flex flex-wrap items-center gap-3">
        <ScoreTabs current="trends" />
        <RangeSwitch label="Time range" name="trends.weeks" value={String(n)} onChange={(id) => ctx.go({ view: "trends", weeks: Number(id), model: ctx.route.model })}
          options={M.TREND_RANGES.map(([k, w]: [number, string]) => ({ id: String(k), label: w, short: `${k}w` }))} />
      </div>
      <div className="space-y-1.5" data-models={String(Object.keys(by).length)}>
        <LinkSegments label="Model" value={picked || ""} options={[["", "All models", { view: "trends", weeks: n }],
          ...Object.entries(by).map(([model, v]: [string, Any]) => [model, `${model} (${v.total})`, { view: "trends", weeks: n, model }] as [string, string, Any])]} />
        <Note className="text-xs"><span data-note="model">{modelNote}</span></Note>
        {ctx.route.model && !picked && <Note className="text-xs"><span data-note="model-missing">No run of {ctx.route.model} is recorded; showing all models.</span></Note>}
      </div>
      {!anyRuns ? (
        <>
          <Card title="No skill runs recorded yet" id="no-runs">
            <div data-state="no-runs" className="space-y-3 text-sm">
              <p>Trends draws only what skill-hall records on this machine. No run has been recorded in the last {M.countOf(all.weeks.length, "week")}.</p>
              <p>Print the hooks block, add it to Claude Code's settings, then use a skill:</p>
              <CopyBlock text="skill-hall usage install claude-code" label="The command that prints the hooks" name="install-hooks" />
            </div>
          </Card>
          <WinRates names={names} />
        </>
      ) : (
        <>
          <RunsCard t={t} names={names} n={n} />
          <div className="grid gap-6 xl:grid-cols-2"><WinRates names={names} /><Rising rows={rows} /></div>
          <Heat t={t} rows={rows} n={n} />
          <Ends t={all} names={names} n={n} picked={picked} />
        </>
      )}
    </Page>
  );
}
