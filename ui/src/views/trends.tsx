// Trends and the Scorecard share a place. The Scorecard is the table every decision starts from (harm first); Trends
// is what skill-hall recorded over time: runs per week coloured by what we know about each skill, win rates with
// their intervals, who keeps coming back, rising and fading, and how runs ended. Every chart has its numbers beside
// it for anyone who cannot see the chart.

import { useState, type ReactNode } from "react";
import { DataTable, type Column } from "@/components/workbench/data-table";
import { Sparkline } from "@/components/workbench/sparkline";
import { StatGrid } from "@/components/workbench/stat-card";
import { cn } from "@/lib/utils";
import { Page, ToolPicker } from "../app/frame";
import {
  type Any, Card, CopyBlock, Link, LinkSegments, M, NO_MEASURES, Note, Segments, Track, Verdict, When, useApp,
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

const KIND_FILL: Record<string, string> = { helps: "bg-helps", none: "bg-muted-foreground/45", hurts: "bg-hurts", noverdict: "bg-caution/70", untested: "bg-muted-foreground/15" };

function Legend({ items }: { items: Array<[string, string]> }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
      {items.map(([cls, word]) => <li key={word} className="inline-flex items-center gap-1.5"><span aria-hidden className={cn("size-2.5 rounded-sm", cls)} />{word}</li>)}
    </ul>
  );
}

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

// Stacked columns, one per week, scaled against the tallest week.
function Columns({ label, weeks, partial, parts, short }: { label: string; weeks: Any[]; partial: string; parts: Array<[string, string]>; short?: boolean }) {
  const max = Math.max(1, ...weeks.map((w) => parts.reduce((a, [k]) => a + (w[k] || 0), 0)));
  return (
    <div role="img" aria-label={label} className="flex h-44 items-end gap-1 sm:gap-1.5">
      {weeks.map((w) => (
        <div key={w.week} className="flex h-full min-w-0 flex-1 flex-col items-stretch justify-end">
          <div className={cn("flex flex-1 flex-col justify-end overflow-hidden rounded-t-md", w.week === partial && "opacity-60")}>
            {[...parts].reverse().map(([k, cls]) => (w[k] ? <span key={k} className={cls} style={{ height: `${(w[k] / max) * 100}%` }} /> : null))}
          </div>
          <span aria-hidden className="mt-1 truncate text-center font-mono text-[9px] text-muted-foreground">{M.weekLabel(w.week, short ? "" : partial).replace("W", "")}</span>
        </div>
      ))}
    </div>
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
      <Card eyebrow="Runs per week, by what we know about the skill" title={headline} id="t-runs" tone={totals.hurts ? "hurts" : undefined}>
        <Legend items={M.TREND_KINDS.map(([k, w]: [string, string]) => [KIND_FILL[k], w])} />
        <div className="mt-4">
          <Columns label={`Skill runs per week for ${M.countOf(n, "week")}: ${totals.helps} help, ${totals.none} no detectable effect, ${totals.hurts} hurt, ${totals.noverdict} no verdict, ${totals.untested} not tested`}
            weeks={rows} partial={t.partial} parts={M.TREND_KINDS.map(([k]: [string]) => [k, KIND_FILL[k]])} />
        </div>
        <Note className="mt-3">Each skill is counted under its latest with/without verdict, for every week. {M.weekLabel(t.partial, t.partial)}: this week is still under way.</Note>
        <Numbers head={["Week", ...M.TREND_KINDS.map(([, w]: [string, string]) => w), "All"]}
          rows={rows.map((r: Any) => [M.weekLabel(r.week, t.partial), ...M.TREND_KINDS.map(([k]: [string]) => String(r[k])), String(r.total)])} />
      </Card>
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
      <ul className="divide-y" data-chart="win-rate">
        {rows.map((r) => (
          <li key={r.name} className={cn("grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5 py-2.5 sm:grid-cols-[minmax(0,10rem)_minmax(0,1fr)_auto]", r.help.kind === "hurts" && "text-hurts")}>
            <Link to={{ view: "skill", name: r.name, tab: "evals" }} className="truncate font-medium hover:underline">{r.name}</Link>
            <Track interval={r.ww.interval} rate={r.ww.win_rate} kind={M.verdictKind(r.ww.verdict)} className="col-span-2 row-start-2 sm:col-span-1 sm:row-start-auto" />
            <Verdict kind={r.help.kind} word={r.help.word} />
          </li>
        ))}
      </ul>
      <Note className="mt-3">Each track runs from 0 to 100%: the bar is the 95% interval, the dot the win rate, the dashed line 50%.</Note>
    </Card>
  );
}

const HEAT = ["bg-muted", "bg-heat-1", "bg-heat-2", "bg-heat-3", "bg-heat-4", "bg-heat-5"];

function Heat({ t, rows, n }: { t: Any; rows: Any[]; n: number }) {
  const top = rows.filter((r) => r.total > 0).slice(0, 12);
  const weeks = t.weeks.slice(-n);
  return (
    <Card eyebrow="Runs per week, per skill: a stronger blue is more" title="Who keeps coming back" id="t-heat">
      {top.length === 0 ? <Note>No catalogued skill ran in the last {M.countOf(n, "week")}.</Note> : (
        <>
          <div className="overflow-x-auto" data-chart="heat" role="region" tabIndex={0} aria-label="Runs per week, per skill (scrolls sideways)">
            <div role="img" aria-label={`Runs per week for the ${M.countOf(top.length, "skill")} used most: ${top.map((r) => `${r.name} ${r.total}`).join(", ")}`}
              className="grid min-w-[32rem] gap-1" style={{ gridTemplateColumns: `minmax(7rem,11rem) repeat(${weeks.length}, minmax(0,1fr))` }}>
              <span />
              {weeks.map((w: Any, i: number) => <span key={w.week} aria-hidden className="text-center font-mono text-[9px] text-muted-foreground">{n > 12 && i % 2 ? "" : M.weekLabel(w.week, "").replace("W", "")}</span>)}
              {top.map((r) => [
                <span key={`${r.name}-n`} className="truncate pr-2 text-xs">{r.name}</span>,
                ...r.runs.map((count: number, i: number) => <span key={`${r.name}-${i}`} title={`${r.name}, ${M.weekLabel(weeks[i].week, t.partial)}: ${M.countOf(count, "run")}`} className={cn("h-5 rounded-sm", HEAT[M.heatLevel(count)])} />),
              ])}
            </div>
          </div>
          <Legend items={M.HEAT_STEPS.map(([, w]: [number, string], i: number) => [HEAT[i], w])} />
          <Numbers head={["Skill", ...weeks.map((w: Any) => M.weekLabel(w.week, t.partial)), "All"]} rows={top.map((r) => [r.name, ...r.runs.map(String), String(r.total)])} />
        </>
      )}
    </Card>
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
        <div>
          <h3 className="sh-mono-label mb-2">Median run time per week</h3>
          <Columns short label={`Median run time per week: ${weeks.map((w: Any) => `${M.weekLabel(w.week, t.partial)} ${M.durationText(w.median || null)}`).join(", ")}`} weeks={weeks} partial={t.partial} parts={[["median", "bg-info/70"]]} />
          <Note className="mt-2 text-xs">Tallest: {M.durationText(Math.max(...weeks.map((w: Any) => w.median || 0)) || null)}.</Note>
        </div>
        <div>
          <h3 className="sh-mono-label mb-2">Ended runs, and those with a failed tool call</h3>
          <Columns short label={`Ended runs per week, with a failed tool call: ${weeks.map((w: Any) => `${M.weekLabel(w.week, t.partial)} ${w.failed} of ${w.ended}`).join(", ")}`} weeks={weeks} partial={t.partial} parts={[["ok", "bg-muted-foreground/30"], ["failed", "bg-hurts"]]} />
          <div className="mt-2"><Legend items={[["bg-muted-foreground/30", "no failed tool call"], ["bg-hurts", "a failed tool call"]]} /></div>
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
        <LinkSegments label="Time range" value={String(n)} options={M.TREND_RANGES.map(([k, w]: [number, string]) => [String(k), w, { view: "trends", weeks: k, model: ctx.route.model }])} />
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
