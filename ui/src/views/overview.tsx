// The overview: harm first. A skill whose with/without test says it makes answers worse leads the page in red, then
// the verdicts across the catalog, the numbers at a glance, the next step, and everything that needs attention.

import { useState } from "react";
import { AlertTriangle, ArrowRight, Check, CheckCircle2, Copy, FlaskConical, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatGrid, type Stat } from "@/components/workbench/stat-card";
import { EmptyState } from "@/components/workbench/empty-state";
import { copyText } from "@/components/workbench/copy";
import { IssueList, type Issue, type IssueKind } from "@/components/workbench/issue-list";
import { logAction } from "@/components/workbench/log";
import { cn } from "@/lib/utils";
import { AddSource } from "../app/add-source";
import { Page, ToolPicker } from "../app/frame";
import {
  type Any, Card, CopyBlock, Finding, Link, M, NO_MEASURES, Note, Paths, Track, Verdict, When, useApp,
} from "../app/core";

const PARTS: Array<[string, string, string]> = [["hurts", "hurt", "bg-hurts"], ["helps", "help", "bg-helps"],
  ["none", "no detectable effect", "bg-muted-foreground/40"], ["noverdict", "no verdict", "bg-caution/60"],
  ["unmeasured", "not tested", "bg-muted"]];

export function shownNames(ctx: Any): string[] {
  return ctx.idx.catalog.skills.filter((s: Any) => !ctx.tool || s.agent_tools.includes(ctx.tool)).map((s: Any) => s.name);
}

function weeklyRuns(m: Any, names: string[]): number[] | undefined {
  const t = m && m.trends;
  if (!t || !t.runs) return undefined;
  const weeks = t.weeks.length;
  const lists = names.map((name) => M.own(t.runs, name)).filter(Array.isArray);
  const out = Array.from({ length: weeks }, (_, i) => lists.reduce((n: number, runs: number[]) => n + (runs[i] || 0), 0));
  return out.slice(-12);
}

// The skills that make answers worse, each with its win rate and the two ways forward.
function Harm({ hurting }: { hurting: Any[] }) {
  const ctx = useApp();
  return (
    <section aria-labelledby="harm" data-state="hurts"
      className="wb-enter overflow-hidden rounded-2xl bg-card ring-1 ring-hurts/40" >
      <div className="flex flex-wrap items-center gap-3 bg-hurts-bg px-5 py-4 text-hurts">
        <AlertTriangle className="size-5 shrink-0" aria-hidden />
        <h2 id="harm" tabIndex={-1} className="min-w-0 flex-1 basis-56 font-display text-lg font-bold tracking-tight">
          {hurting.length === 1 ? "1 skill makes answers worse" : `${hurting.length} skills make answers worse`}
        </h2>
        <span className="font-mono text-xs">from their latest with/without tests</span>
      </div>
      <ul className="divide-y">
        {hurting.map((f) => {
          const rec = M.latestHelpRecord(ctx.bundle, f.name);
          return (
            <li key={f.name} className="grid gap-3 px-5 py-4 md:grid-cols-[minmax(10rem,1fr)_minmax(10rem,16rem)_auto] md:items-center" data-skill={f.name}>
              <div className="min-w-0">
                <Link to={{ view: "skill", name: f.name }} className="font-semibold hover:underline">{f.name}</Link>
                <p className="mt-0.5 text-xs text-muted-foreground">{M.helpNumbers(f.cell)}
                  {f.agent_tools.length ? ` · loaded by ${f.agent_tools.map((id: string) => M.toolName(ctx.idx, id)).join(", ")}` : ""}</p>
              </div>
              <Track interval={f.cell.interval} rate={f.cell.win_rate} kind="hurts" />
              <div className="flex flex-wrap gap-3 text-sm">
                {rec && <Link to={{ view: "result", name: f.name, id: rec.id }}>Open the result</Link>}
                <Link to={{ view: "setup", skill: f.name, candidate: true }}>Test a new version</Link>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Verdicts({ names, v }: { names: string[]; v: Any }) {
  const ctx = useApp();
  const m = ctx.bundle.measures;
  if (!v) return <Card title="Does each skill help?" id="helps"><Note>{NO_MEASURES}</Note></Card>;
  if (v.unmeasured === names.length) {
    return (
      <Card title="Does each skill help?" id="helps">
        <div data-state="no-tests">
          <EmptyState icon={<FlaskConical className="size-5" />} title="No skill tested yet"
            body="A with/without test runs each prompt with the skill, without it and with a placebo, and a blind judge says which answers are better."
            action={<Link to={{ view: "setup" }}>Set up the first test</Link>} />
        </div>
      </Card>
    );
  }
  const total = Math.max(1, names.length);
  const latest = (m.judge_checks || [])[0];
  const said = M.labelsText(latest);
  const ranked = names.map((name) => ({ name, ww: (M.own(m.skills, name) || {}).with_without }))
    .filter((r) => r.ww && r.ww.reportable && r.ww.verdict !== "not loaded")
    .sort((a, b) => (M.verdictKind(b.ww.verdict) === "hurts" ? 1 : 0) - (M.verdictKind(a.ww.verdict) === "hurts" ? 1 : 0)
      || a.name.localeCompare(b.name));
  return (
    <Card title="Does each skill help?" id="helps" eyebrow={`${names.length - v.unmeasured} of ${names.length} tested`}>
      <div role="img" aria-label={PARTS.map(([k, w]) => `${v[k]} ${w}`).join(", ")} className="flex h-3 w-full overflow-hidden rounded-full bg-muted">
        {PARTS.filter(([k]) => v[k] > 0).map(([k, , cls]) => (
          <span key={k} className={cn("h-full", cls)} style={{ width: `${(v[k] / total) * 100}%` }} />
        ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        {PARTS.map(([k, w, cls]) => (
          <li key={k} data-verdict={k} className="inline-flex items-center gap-1.5">
            <span aria-hidden className={cn("size-2.5 rounded-full", cls)} />
            <strong className={cn("wb-num", k === "hurts" && v[k] > 0 && "text-hurts")}>{v[k]}</strong>
            <span className="text-muted-foreground">{w}</span>
          </li>
        ))}
      </ul>
      {ranked.length > 0 && (
        <ul className="mt-4 divide-y">
          {ranked.slice(0, 6).map((r) => {
            const h = M.helpState(r.ww);
            return (
              <li key={r.name} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5 sm:grid-cols-[minmax(0,1fr)_9rem_auto]">
                <Link to={{ view: "skill", name: r.name }} className="truncate font-medium hover:underline">{r.name}</Link>
                <Track interval={r.ww.interval} rate={r.ww.win_rate} kind={M.verdictKind(r.ww.verdict)} className="hidden sm:block" />
                <Verdict kind={h.kind} word={h.word} />
              </li>
            );
          })}
        </ul>
      )}
      <Note className="mt-4" >
        <span data-judge={latest ? "checked" : "unchecked"}>{said
          ? `The judge (${latest.judge_model || "Claude Code's default model"}) ${said}.`
          : "The judge has not been checked against a person's labels yet: skill-hall judge-check measures it."}</span>
      </Note>
    </Card>
  );
}

function NextStep() {
  const ctx = useApp();
  const step = M.nextStep(ctx.idx, ctx.tool, ctx.bundle.measures);
  const unproven = ctx.bundle.measures
    ? M.skillRows(ctx.idx, ctx.tool).filter((r: Any) => r.tiers.includes("always-on") && !(M.own(ctx.bundle.measures.skills, r.name) || {}).with_without)
    : [];
  const who = ctx.tool ? M.toolName(ctx.idx, ctx.tool) : "";
  let body;
  if (!step && ctx.tool && M.counts(ctx.idx, ctx.tool).skills === 0) {
    body = <p data-state="tool-empty">{who} loads no skill on this machine. <Link to={{ view: "tools" }}>See the folders it reads</Link></p>;
  } else if (!step) {
    body = (
      <p data-state="all-clear" className="flex items-center gap-2 text-helps">
        <CheckCircle2 className="size-4" aria-hidden />
        {ctx.tool ? `All clear for ${who}: no duplicate, fork, parse or reading problem.` : "All clear: no duplicate, fork, parse or reading problem."}
      </p>
    );
  } else {
    body = (
      <div className="space-y-2">
        <p className="flex flex-wrap items-center gap-2"><Finding kind={step.finding.kind} /> <strong data-step="title">{step.title}</strong></p>
        <p className="text-sm">{String(step.action)}</p>
        <Paths paths={step.where} />
        {step.finding.name && ctx.idx.skills.has(step.finding.name) && (
          <p className="pt-1 text-sm"><Link to={{ view: "skill", name: step.finding.name }}>Open {step.finding.name}</Link></p>
        )}
      </div>
    );
  }
  return (
    <Card title="Next step" id="next-step" tone={step && step.finding.kind === "HURTS" ? "hurts" : undefined}>
      {body}
      {unproven.length > 0 && (
        <div data-step="unproven" className="mt-4 rounded-xl bg-caution-bg/60 p-3 text-sm">
          <p><strong>{M.countOf(unproven.length, "always-on skill")} with no with/without result</strong> (about {unproven.reduce((n: number, r: Any) => n + r.bodyTokens, 0)} body
            tokens, an estimate). The tier rules ask for a result that shows benefit before a skill stays always-on.</p>
          <ul className="mt-2 space-y-1">
            {unproven.slice(0, 5).map((r: Any) => (
              <li key={r.name} className="flex flex-wrap items-center gap-2">
                <Link to={{ view: "skill", name: r.name }}>{r.name}</Link>
                <span className="text-xs text-muted-foreground">~{r.bodyTokens} tokens</span>
                <Link to={{ view: "setup", skill: r.name }} className="ml-auto text-xs font-medium text-primary hover:underline">Set up its test</Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}

function Latest() {
  const ctx = useApp();
  const records = M.evalRecords(ctx.bundle);
  return (
    <Card title="Latest results" id="latest" actions={<Link to={{ view: "evals" }} className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">All evals <ArrowRight className="size-3.5" aria-hidden /></Link>}>
      {!records ? <Note>{NO_MEASURES}</Note> : records.length === 0 ? <Note>No results yet: they show here once an evaluation runs.</Note> : (
        <ul className="divide-y">
          {records.slice(0, 5).map((r: Any) => {
            const st = M.recordState(r);
            return (
              <li key={`${r.skill}/${r.id}`} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5">
                <Verdict kind={st.kind} word={st.word} />
                <Link to={{ view: "result", name: r.skill, id: r.id }} className="min-w-0 truncate font-medium hover:underline">{r.skill}</Link>
                <span className="ml-auto font-mono text-[11px] text-muted-foreground">{r.kind === "new-version" ? "new version" : "with/without"} · <When iso={r.generated_at} /></span>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

function Tiers() {
  const ctx = useApp();
  const tiers = M.tierCounts(ctx.idx);
  const max = Math.max(1, ...tiers.map(([, n]: [string, number]) => n));
  return (
    <Card title="Tiers" id="tiers" eyebrow="always-on, core, domain, experimental, vendor">
      {tiers.length === 0 ? <Note>No source is laid out by tiers, so no skill has a tier.</Note> : (
        <ul className="space-y-2">
          {tiers.map(([tier, n]: [string, number]) => (
            <li key={tier} className="grid grid-cols-[7.5rem_minmax(0,1fr)_2.5rem] items-center gap-3 text-sm">
              <Link to={{ view: "skills", query: { ...M.emptyQuery(), tier } }} className="truncate font-medium hover:underline">{tier}</Link>
              <span className="h-2 rounded-full bg-muted"><span className="block h-full rounded-full bg-foreground/70" style={{ width: `${(n / max) * 100}%` }} /></span>
              <span className="wb-num text-right font-mono text-xs text-muted-foreground">{n}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

const KINDS: Record<string, IssueKind> = {
  HURTS: { label: "Hurts answers", tone: "danger" },
  PARSE: { label: "Parse error", plural: "Parse errors", tone: "warn" },
  UNREADABLE: { label: "Unreadable", tone: "warn" },
  DUPLICATE: { label: "Duplicate", plural: "Duplicates", tone: "info" },
  FORK: { label: "Fork", plural: "Forks", tone: "note" },
};
const WORD: Record<string, string> = { HURTS: "makes answers worse", DUPLICATE: "duplicate", FORK: "fork", PARSE: "front matter unreadable", UNREADABLE: "unreadable" };

// The fix as a command to copy: skill-hall only reads, so the page hands it over and the next scan shows it worked.
function CopyFix({ label, text }: { label: string; text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button type="button" size="sm" variant="outline" className="wb-press rounded-full" title={text} data-fix="copy"
      onClick={async () => { logAction("attention.copy-fix", { label }); if (await copyText(text)) { setCopied(true); setTimeout(() => setCopied(false), 2000); } }}>
      {copied ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}{copied ? "Copied" : label}
      <span className="sr-only" aria-live="polite">{copied ? "Copied to the clipboard" : ""}</span>
    </Button>
  );
}

// Everything that needs attention as one ranked list (kit wb-issue-list), one row per skill: a skill with three
// findings is one thing to fix, not three rows. The row leads with its worst finding; opened, it says each finding in
// a sentence, what to do, the paths, and the command that fixes each one, to copy.
function Attention() {
  const ctx = useApp();
  const ranked = [...M.hurtingSkills(ctx.idx, ctx.tool, ctx.bundle.measures), ...M.rankFindings(M.findingsFor(ctx.idx, ctx.tool))];
  const groups = new Map<string, Any[]>();
  for (const f of ranked) {
    const key = f.name || (f.paths || [])[0] || f.message;
    groups.set(key, [...(groups.get(key) || []), f]);
  }
  const toolsOf = (f: Any): string[] => (f.kind === "HURTS" ? f.agent_tools : f.agent_tool ? [f.agent_tool] : []);
  const issues: Array<Issue> = [...groups.entries()].map(([key, fs]) => {
    const lead = fs[0];
    const advice = fs.map((f) => M.findingAdvice(ctx.idx, f));
    const known = lead.name && ctx.idx.skills.has(lead.name);
    const rec = fs.some((f) => f.kind === "HURTS") ? M.latestHelpRecord(ctx.bundle, lead.name) : null;
    const tools = [...new Set(fs.flatMap(toolsOf))];
    const fixes = fs.map((f) => M.fixCommand(f)).filter(Boolean);
    const one = fs.length === 1;
    return {
      id: `${lead.kind}-${key}`,
      kind: lead.kind,
      title: one ? advice[0].title : `${lead.name}: ${M.countOf(fs.length, "problem")} (${fs.map((f) => WORD[f.kind] || f.kind).join(", ")})`,
      scope: tools.length > 2 ? `in ${tools.length} agent tools` : tools.length ? `in ${tools.map((t) => M.toolName(ctx.idx, t)).join(", ")}` : undefined,
      why: one ? (lead.kind === "HURTS" ? undefined : lead.message) : (
        <ul className="list-disc space-y-1 pl-4">{fs.map((f, i) => <li key={i}>{f.message}</li>)}</ul>
      ),
      fix: one ? (lead.kind === "PARSE" ? "Fix the front matter in the file below, then scan again." : advice[0].action)
        : <ul className="list-disc space-y-1 pl-4">{advice.map((a, i) => <li key={i}>{String(a.action).replace(`${fs[i].message}. `, "")}</li>)}</ul>,
      paths: [...new Set(advice.flatMap((a) => a.where))],
      actions: (
        <>
          {fixes.map((x: Any, i: number) => <CopyFix key={i} label={x.label} text={x.text} />)}
          {known && <Link to={{ view: "skill", name: lead.name }}>Open {lead.name}</Link>}
          {fs.some((f) => f.kind === "DUPLICATE") && <Link to={{ view: "tools" }}>See the agent tools' folders</Link>}
          {lead.kind === "UNREADABLE" && <Link to={{ view: "sources" }}>See the sources</Link>}
          {rec && <Link to={{ view: "result", name: lead.name, id: rec.id }}>Open the result</Link>}
        </>
      ),
    };
  });
  return (
    <div data-count-findings={ranked.length}>
      <IssueList id="attention" title="Needs attention" issues={issues} kinds={KINDS} limit={6}
        empty={<p data-state="all-clear" className="px-5 pb-5 text-sm text-helps">Nothing needs attention.</p>} />
    </div>
  );
}

function FirstRun() {
  const ctx = useApp();
  const { folders, config } = M.searchedFolders(ctx.idx.catalog);
  return (
    <Card title="No skills found yet" id="first-run">
      <div data-state="no-skills" className="space-y-3 text-sm">
        <p>skill-hall looked in {M.countOf(folders.length, "folder")} and found no SKILL.md. Add the folder where your skills
          live; the scan then runs again.</p>
        <ul aria-label="Where the scan looked" className="space-y-1">
          {folders.map((f: Any) => <li key={f.path}><code className="sh-code">{f.path}</code> <span className="text-muted-foreground">{f.what}</span></li>)}
          <li data-config="line"><code className="sh-code">{config.path}</code> <span className="text-muted-foreground">{config.what}</span></li>
        </ul>
        <AddSource label="Add your skills folder" />
        <p>Or add to <code className="sh-code">{config.path}</code>, with your own folder:</p>
        <CopyBlock text={M.SOURCE_SNIPPET} label="The lines to add" name="sources" />
      </div>
    </Card>
  );
}

export function Overview() {
  const ctx = useApp();
  if (ctx.idx.catalog.skills.length === 0) return <Page title="Overview" crumbs={["skill-hall"]}><FirstRun /></Page>;
  const m = ctx.bundle.measures;
  const names = shownNames(ctx);
  const c = M.counts(ctx.idx, ctx.tool);
  const v = m ? M.verdictCounts(m, names) : null;
  const hurting = M.hurtingSkills(ctx.idx, ctx.tool, m);
  const runs = m ? names.reduce((n, name) => n + ((M.own(m.skills, name) || {}).runs || 0), 0) : null;
  const tested = v ? names.length - v.unmeasured : 0;
  const stats: Array<Stat> = [
    { label: "Hurts answers", value: <span data-strip="hurts" className={cn(v && v.hurts > 0 && "text-hurts")}>{v ? v.hurts : "-"}</span>,
      detail: v ? (v.hurts ? "worse with the skill than without" : "no tested skill hurts") : "no tests on a published copy" },
    { label: "Helps", value: <span className={cn(v && v.helps > 0 && "text-helps")}>{v ? v.helps : "-"}</span>,
      detail: v ? `${tested} of ${names.length} tested` : "-" },
    { label: "Skills", value: <span data-strip="skills">{c.skills}</span>, detail: `${M.countOf(c.copies, "copy", "copies")} · ${M.countOf(c.variants, "variant")}` },
    m ? { label: `Runs, ${m.days} days`, value: runs, detail: "from the usage hook", trend: weeklyRuns(m, names) }
      : { label: "Copies", value: c.copies, detail: "in every folder read" },
  ];
  return (
    <Page title="Overview" crumbs={["skill-hall", ctx.tool ? M.toolName(ctx.idx, ctx.tool) : "all agent tools"]} actions={<ToolPicker />}
      lede={ctx.tool ? `What ${M.toolName(ctx.idx, ctx.tool)} loads, read from the folders it uses on this machine.`
        : "Every skill copy in the configured sources and in the folders each agent tool reads, and whether each one helps."}>
      {hurting.length > 0 ? <Harm hurting={hurting} /> : v && tested > 0 ? (
        <p data-state="no-harm" className="wb-enter flex items-center gap-2 rounded-2xl bg-helps-bg px-5 py-3 text-sm font-medium text-helps">
          <CheckCircle2 className="size-4" aria-hidden /> No tested skill makes answers worse. {v.unmeasured} still have no test.
        </p>
      ) : null}
      <StatGrid stats={stats} />
      <Attention />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Verdicts names={names} v={v} />
        <NextStep />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Latest />
        <Tiers />
      </div>
      <details className="sh-card group p-5">
        <summary className="flex cursor-pointer items-center gap-2 font-display font-bold" onClick={() => undefined}>
          <Layers className="size-4 text-muted-foreground" aria-hidden /> Catalog details
        </summary>
        <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {([["Skills", c.skills, "skills"], [ctx.tool ? "Copies it loads" : "Copies (folders)", c.copies, "copies"], ["Variants", c.variants, "variants"],
            ["Duplicates", c.duplicates, "duplicates"], ["Forks", c.forks, "forks"], ["Parse errors", c.parse, "parse"], ["Unreadable", c.unreadable, "unreadable"],
            ...(v ? [["Evaluated", `${tested} of ${names.length}`, "evaluated"]] : [])] as Array<[string, Any, string]>).map(([k, n, key]) => (
            <div key={key} className="rounded-xl bg-muted/60 p-3">
              <dt className="sh-mono-label">{k}</dt>
              <dd className="wb-num mt-1 font-display text-2xl font-bold" data-count={key}>{String(n)}</dd>
            </div>
          ))}
        </dl>
      </details>
    </Page>
  );
}
