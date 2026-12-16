// Evals: every result the evaluator recorded, newest first, harm first in the filters; and one result, which opens
// on its verdict in a banner (as a benchmark card does), then the win rates with their intervals, whether the result
// can be trusted, what each arm cost and how each prompt went.

import { ArrowLeft, Check, CircleHelp, Info, Plus, X } from "lucide-react";
import { EmptyState } from "@/components/workbench/empty-state";
import { cn } from "@/lib/utils";
import { Page } from "../app/frame";
import { type Any, Card, Chip, Link, LinkSegments, M, Note, Track, Verdict, When, useApp } from "../app/core";

const NO_RECORDS = "This page was made without the local evaluation records (a published site leaves them out). Run skill-hall ui on this machine to see them.";

export function EvalTabs({ current }: { current: string }) {
  return <LinkSegments label="Evals views" value={current} options={[["evals", "Results", { view: "evals" }], ["improve", "Improve", { view: "improve" }]]} />;
}

export function NewEvalButton({ skill, candidate }: { skill?: string; candidate?: boolean }) {
  return (
    <Link to={{ view: "setup", skill: skill || "", candidate: Boolean(candidate) }} log="evaluation.new"
      className="wb-glow inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
      <Plus className="size-4" aria-hidden /> New evaluation
    </Link>
  );
}

function kindWord(r: Any) {
  return r.kind === "new-version" ? "new version" : "with/without";
}

export function EvalsView() {
  const ctx = useApp();
  const records = M.evalRecords(ctx.bundle);
  const show = ctx.route.show || "all";
  if (!records) return <Page title="Evals" crumbs={["skill-hall", "evals"]}><EvalTabs current="evals" /><Note>{NO_RECORDS}</Note></Page>;
  const rows = M.filterRecords(records, show);
  const filters: Array<[string, Any, Any]> = [["hurts", "Hurts"], ...M.EVAL_FILTERS.filter(([k]: [string]) => k !== "hurts")].map(([key, label]: [string, string]) => {
    const n = M.filterRecords(records, key).length;
    return [key, <>{label} <span className={cn("font-mono text-[11px]", key === "hurts" && n > 0 && "text-hurts")}>{n}</span></>, { view: "evals", show: key }];
  });
  // "All" first, then harm, then the rest.
  filters.sort((a, b) => (a[0] === "all" ? -1 : b[0] === "all" ? 1 : a[0] === "hurts" ? -1 : b[0] === "hurts" ? 1 : 0));
  return (
    <Page title="Evals" crumbs={["skill-hall", "evals"]} actions={<NewEvalButton />}
      lede="Every result the evaluator recorded on this machine, newest first: with/without (does a skill help?) and new-version tests (is a candidate no worse than the version in use?).">
      <div className="flex flex-wrap items-center gap-3"><EvalTabs current="evals" /></div>
      {records.length === 0 ? (
        <div className="sh-card" data-state="no-evals">
          <EmptyState title="No evaluations yet" body="Set one up, run it, and its verdict shows here." action={<Link to={{ view: "setup" }}>Set up the first evaluation</Link>} />
        </div>
      ) : (
        <>
          <LinkSegments label="Show" value={show} options={filters} />
          <p role="status" aria-live="polite" data-count="evals-list" className="sr-only">{rows.length} of {M.countOf(records.length, "result")} shown</p>
          {rows.length === 0 ? <Note><span data-state="filtered-empty">No result of this kind. <Link to={{ view: "evals" }}>Show all</Link></span></Note> : (
            <ul className="sh-card divide-y overflow-hidden" aria-label="Eval records">
              {rows.map((r: Any) => {
                const st = M.recordState(r);
                return (
                  <li key={`${r.skill}/${r.id}`} data-record={`${r.skill}/${r.id}`} className={cn("grid gap-x-4 gap-y-2 px-5 py-4 md:grid-cols-[minmax(0,1.3fr)_minmax(9rem,1fr)_8rem_10rem] md:items-center", st.kind === "hurts" && "bg-hurts-bg/40")}>
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <Verdict kind={st.kind} word={st.word} />
                      <Link to={{ view: "result", name: r.skill, id: r.id }} className="min-w-0 truncate font-semibold hover:underline">{r.skill}</Link>
                      <Chip>{kindWord(r)}</Chip>
                      {r.method.judge_current === false && <Chip><span data-fact="older-judge" title="judged with an older judge prompt: judge it again or run it again">older judge</span></Chip>}
                    </div>
                    <div className="flex min-w-0 items-center gap-3">
                      <Track interval={r.result.interval} rate={r.result.win_rate} kind={st.kind} />
                    </div>
                    <span className="font-mono text-xs text-muted-foreground">{typeof r.result.win_rate === "number" ? `${M.pctText(r.result.win_rate)} · ${M.rangeText(r.result.interval)}` : "-"}</span>
                    <span className="font-mono text-xs text-muted-foreground md:text-right">{r.result.prompts ?? "-"} prompts · <When iso={r.generated_at} /></span>
                  </li>
                );
              })}
            </ul>
          )}
          <Note>Each track runs from 0 to 100%: the bar is the 95% interval of the win rate, the dot its value, the dashed line 50%.</Note>
        </>
      )}
    </Page>
  );
}

// ---------- One result ----------

const MARK = { ok: Check, fail: X, info: Info, unchecked: CircleHelp } as const;
const MARK_STYLE: Record<string, string> = { ok: "bg-helps-bg text-helps", fail: "bg-hurts-bg text-hurts", info: "bg-muted text-muted-foreground", unchecked: "bg-muted text-muted-foreground" };
const STATE_WORDS: Record<string, string> = { ok: "passed", fail: "failed", info: "for information", unchecked: "unchecked" };

function Checks({ checks, label }: { checks: Any[]; label: string }) {
  return (
    <ul aria-label={label} className="divide-y">
      {checks.map((c, i) => {
        const Icon = MARK[c.state as keyof typeof MARK] || CircleHelp;
        return (
          <li key={i} data-state={c.state} className="grid grid-cols-[1.75rem_minmax(0,1fr)] items-start gap-3 py-2.5 sm:grid-cols-[1.75rem_13rem_minmax(0,1fr)]">
            <span className={cn("grid size-6 place-items-center rounded-full", MARK_STYLE[c.state])} aria-hidden><Icon className="size-3.5" /></span>
            <span className="text-sm font-medium"><span className="sr-only">{STATE_WORDS[c.state]}: </span>{c.label}</span>
            <span className="col-start-2 text-sm text-muted-foreground sm:col-start-3">{c.detail}</span>
          </li>
        );
      })}
    </ul>
  );
}

const BANNER: Record<string, string> = {
  hurts: "bg-hurts-bg text-hurts ring-hurts/40", helps: "bg-helps-bg text-helps ring-helps/30",
  none: "bg-muted text-foreground ring-border", noverdict: "bg-caution-bg text-caution ring-caution/30",
};

function VerdictBanner({ rec, sentence }: { rec: Any; sentence: string }) {
  const st = M.recordState(rec);
  return (
    <section aria-labelledby="verdict" data-verdict={st.kind} className={cn("wb-enter rounded-2xl p-6 ring-1", BANNER[st.kind] || BANNER.none)}>
      <p className="sh-mono-label !text-current">Verdict</p>
      <h2 id="verdict" className="mt-1 font-display text-3xl font-bold tracking-tight md:text-4xl">{st.word}</h2>
      <p className="mt-3 max-w-3xl text-[15px] text-foreground">{sentence}</p>
      {st.why && <p className="mt-2 text-sm text-foreground/80">Why: {st.why}.</p>}
    </section>
  );
}

function RunLine({ rec }: { rec: Any }) {
  const parts: Array<[string, string]> = [];
  if (rec.runner.model || rec.runner.backend) parts.push(["agent", rec.runner.model || rec.runner.backend]);
  parts.push(["k", String(rec.method.k ?? "-")]);
  parts.push(["judge", rec.method.judge_model || "Claude Code's default model"]);
  if (rec.runner.version) parts.push(["caliper", rec.runner.version]);
  parts.push(["sandbox", rec.method.sandbox || "not recorded"]);
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs">
      <Chip>finished <When iso={rec.generated_at} /></Chip>
      {parts.map(([k, v]) => <Chip key={k}>{k} {v}</Chip>)}
      {rec.method.judge_current === false && <Chip><span data-fact="older-judge">judged with an older judge prompt: run <code>skill-hall eval SPEC --rejudge ANSWERS</code> on kept answers, or run it again</span></Chip>}
      {rec.method.answers_from && <Chip><span data-fact="answers-from">judged again: the answers of the run of <When iso={rec.method.answers_from} />; no agent ran</span></Chip>}
    </div>
  );
}

function Plot({ rec }: { rec: Any }) {
  const { rows, noise } = M.intervalRows(rec);
  return (
    <Card title="Blind win rate, with its 95% interval over prompts" id="plot">
      <div className="space-y-4">
        <div aria-hidden className="grid grid-cols-[7rem_minmax(0,1fr)] gap-3 sm:grid-cols-[9rem_minmax(0,1fr)_9rem]">
          <span />
          <span className="flex justify-between font-mono text-[10px] text-muted-foreground"><span>0%</span><span>25%</span><span>50%</span><span>75%</span><span>100%</span></span>
        </div>
        {rows.map((row: Any) => (
          <div key={row.key} role="img" aria-label={`${row.label}: win rate ${M.pctText(row.rate)}, 95% interval ${M.rangeText(row.interval)}${row.verdict ? `, ${row.verdict}` : ""}`}
            className="grid grid-cols-[7rem_minmax(0,1fr)] items-center gap-3 sm:grid-cols-[9rem_minmax(0,1fr)_9rem]">
            <span className="text-sm font-medium">{row.label}</span>
            <Track interval={row.interval} rate={row.rate} kind={M.verdictKind(row.verdict)} noise={noise ? noise.interval : null} className="h-4" />
            <span className="col-start-2 font-mono text-xs text-muted-foreground sm:col-start-3">{M.pctText(row.rate)} · {M.rangeText(row.interval)}</span>
          </div>
        ))}
      </div>
      <Note className="mt-4">{noise ? `Shaded band: the noise between two runs of the same arm, ${M.rangeText(noise.interval)}. ` : "No noise band was recorded. "}
        Helps: lower bound above 50%. Hurts: upper bound below 50%. Otherwise no detectable effect.</Note>
    </Card>
  );
}

function Trust({ rec }: { rec: Any }) {
  const st = M.recordState(rec);
  return (
    <Card title="Can this result be trusted?" id="trust" actions={rec.result.reportable ? <Verdict kind="ok" word="reportable" /> : <Verdict kind="noverdict" word="not reportable" />}>
      {st.why && !rec.result.reportable && <p className="mb-2 text-sm text-caution">{st.why}</p>}
      <Checks checks={M.trustChecks(rec)} label="Checks behind this result" />
      <Note className="mt-3">Controls (the answer-key and never-loaded skills) are separate runs; this record does not say when they last passed.</Note>
    </Card>
  );
}

function Arms({ rec, title, order }: { rec: Any; title: string; order: string[] }) {
  const arms = order.filter((a) => M.own(rec.arms, a)).map((a) => ({ arm: a, ...rec.arms[a] }));
  const per = (x: Any, n: Any) => (typeof x === "number" && typeof n === "number" && n > 0 ? x / n : null);
  const fixed = (x: Any, d: number) => (typeof x === "number" ? x.toFixed(d) : "-");
  const cols: Array<[string, (a: Any) => string]> = [
    ["Time per attempt", (a) => (per(a.wall_seconds, a.attempts) === null ? "-" : `${fixed(per(a.wall_seconds, a.attempts), 1)} s`)],
    ["Tokens per attempt", (a) => (per(a.tokens, a.attempts) === null ? "-" : String(Math.round(per(a.tokens, a.attempts) as number)))],
    ["Loaded skill", (a) => M.pctText(a.activation_rate)],
    ["Success", (a) => M.pctText(a.success_rate)],
    ["Tool calls", (a) => fixed(per(a.tool_calls, a.attempts), 1)],
    ["Attempts", (a) => (typeof a.attempts === "number" ? String(a.attempts) : "-")],
  ];
  return (
    <Card title={title} id="arms">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {arms.map((a) => (
          <div key={a.arm} className="rounded-xl bg-muted/50 p-4">
            <p className="font-display font-bold capitalize">{a.arm}</p>
            <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-sm">
              {cols.map(([k, f]) => <div key={k} className="contents"><dt className="text-xs text-muted-foreground">{k}</dt><dd className="wb-num text-right font-mono text-xs">{f(a)}</dd></div>)}
            </dl>
          </div>
        ))}
      </div>
      <Note className="mt-3">No money column: caliper does not record it. Success is caliper's own grading against each task's expect: line.</Note>
    </Card>
  );
}

const DOT: Record<string, string> = { won: "bg-helps", lost: "bg-hurts", tied: "bg-muted-foreground/50", "-": "bg-muted" };

function Prompts({ comparison, title }: { comparison: Any; title: string }) {
  const { rows, byScore, tally } = M.promptRows(comparison);
  if (rows.length === 0) return null;
  return (
    <Card title={title} id="prompts" actions={(
      <div className="flex flex-wrap gap-1.5">
        <Verdict kind="helps" word={`${tally.won} won`} /><Verdict kind="none" word={`${tally.tied} tied`} /><Verdict kind="hurts" word={`${tally.lost} lost`} />
      </div>
    )}>
      <div role="img" data-strip="prompts" aria-label={`${M.countOf(rows.length, "prompt")}, highest score first: ${tally.won} won, ${tally.tied} tied, ${tally.lost} lost`}
        className="flex flex-wrap gap-1.5">
        {byScore.map((r: Any) => <span key={r.label} data-result={r.result} title={`${r.label}: ${M.pctText(r.score)}, ${r.result === "-" ? "not scored" : r.result}`} className={cn("size-4 rounded-sm", DOT[r.result])} />)}
      </div>
      <details className="mt-4" data-numbers="">
        <summary className="cursor-pointer text-sm font-medium">Show the numbers</summary>
        <div className="mt-2 max-h-80 overflow-auto" role="region" tabIndex={0} aria-label="Each prompt's score">
          <table className="w-full font-mono text-xs">
            <thead><tr><th scope="col" className="border-b py-1 text-left font-medium text-muted-foreground">Prompt</th><th scope="col" className="border-b py-1 text-right font-medium text-muted-foreground">Score</th><th scope="col" className="border-b py-1 text-right font-medium text-muted-foreground">Result</th></tr></thead>
            <tbody>{rows.map((r: Any) => <tr key={r.label}><th scope="row" className="border-b py-1 text-left font-normal">{r.label}</th><td className="border-b py-1 text-right">{M.pctText(r.score)}</td><td className={cn("border-b py-1 text-right", r.result === "lost" && "text-hurts", r.result === "won" && "text-helps")}>{r.result === "-" ? "not scored" : r.result}</td></tr>)}</tbody>
          </table>
        </div>
      </details>
      <Note className="mt-3">The record keeps no prompt text or answer, so pairs cannot be shown side by side here.</Note>
    </Card>
  );
}

export function ResultView() {
  const ctx = useApp();
  const rec = M.findRecord(ctx.bundle, ctx.route.name, ctx.route.id);
  if (!rec) {
    return (
      <Page title="No such result" crumbs={["evals"]}>
        <p>{M.evalRecords(ctx.bundle) ? "This machine has no result recorded under that name." : NO_RECORDS} <Link to={{ view: "evals" }}>Go to the evals</Link></p>
      </Page>
    );
  }
  const gate = rec.kind === "new-version";
  const c = gate ? rec.comparisons.candidate_vs_current : rec.comparisons.vs_without;
  const st = M.recordState(rec);
  let sentence: string;
  if (!c || typeof c.win_rate !== "number") sentence = "No judged pair was recorded.";
  else if (gate) {
    sentence = `Against the version in use, the blind judge preferred the candidate's answer in ${M.pctText(c.win_rate)} of pairs (95% interval ${M.rangeText(c.interval)}, over ${M.countOf(c.prompts ?? 0, "prompt")}).`;
  } else {
    const pl = rec.comparisons.vs_placebo;
    sentence = `With ${rec.skill}, the blind judge preferred its answer in ${M.pctText(c.win_rate)} of pairs against no skill (95% interval ${M.rangeText(c.interval)}, over ${M.countOf(c.prompts ?? 0, "prompt")})`
      + (pl ? ` and in ${M.pctText(pl.win_rate)} against the placebo (${M.rangeText(pl.interval)})` : "") + ".";
    if (st.word === "not loaded") sentence += " The agent never loaded the skill, so this is not a verdict on it.";
    else if (st.word === "not reportable") sentence += " The run does not meet every condition for a reportable result.";
  }
  return (
    <Page tabTitle={`${rec.skill}: ${gate ? "new version" : "with/without"}`} crumbs={["evals", rec.skill, rec.id]}
      title={gate ? `${rec.skill}: candidate against the version in use` : `Does ${rec.skill} help?`}
      actions={<NewEvalButton skill={rec.skill} candidate={st.kind === "hurts" || gate} />}>
      <p className="-mt-2 flex flex-wrap gap-4 text-sm">
        <Link to={{ view: "evals" }} className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"><ArrowLeft className="size-3.5" aria-hidden />Evals</Link>
        <Link to={{ view: "skill", name: rec.skill }} className="text-muted-foreground hover:text-foreground">{rec.skill}</Link>
      </p>
      <RunLine rec={rec} />
      <VerdictBanner rec={rec} sentence={sentence} />
      {gate && (
        <Card title="What the gate checked" id="gate">
          <Checks checks={M.gateChecks(rec)} label="The gate's checks" />
          <Note className="mt-3">Improvers only propose a new SKILL.md; the new-version test is the only thing that accepts one. The page shows the decision; it never changes a file.</Note>
        </Card>
      )}
      <div className="grid gap-6 xl:grid-cols-2">
        <Plot rec={rec} />
        <Prompts comparison={c} title={gate ? "Prompts, candidate against the version in use" : "Prompts, against no skill"} />
      </div>
      <Trust rec={rec} />
      <Arms rec={rec} title={gate ? "Cost per version" : "Cost per arm"} order={gate ? ["current", "candidate"] : ["with", "without", "placebo"]} />
    </Page>
  );
}
