// New evaluation: the question first (does it help, or is a new version no worse), then the few settings, and the
// command they make, beside it. Served by skill-hall ui on this machine, a with/without test can also start here
// (POST api/evals, the server's fixed and checked set of inputs); its run shows live until it ends, then the page
// reads the new record.

import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, ArrowLeft, Play } from "lucide-react";
import { Input } from "@/components/ui/input";
import { StateBadge } from "@/components/workbench/state-badge";
import { logAction } from "@/components/workbench/log";
import { cn } from "@/lib/utils";
import { finished, getJob, type Job, Refused, startEval } from "../api";
import { Page } from "../app/frame";
import { type Any, Card, CopyBlock, Link, M, Note, useApp } from "../app/core";

function Field({ id, label, hint, children }: { id: string; label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

const INPUT = "h-10 rounded-xl bg-background font-mono text-sm";

function useJob(job: Job | null) {
  const [now, setNow] = useState<Job | null>(job);
  useEffect(() => {
    setNow(job);
    if (!job) return;
    let live = true;
    let timer = 0;
    const poll = () => getJob(job.id).then((j) => {
      if (!live) return;
      setNow(j);
      if (finished(j)) logAction("evaluation.job.end", { id: j.id, state: j.state });
      else timer = window.setTimeout(() => poll(), 1500);
    }, () => { if (live) timer = window.setTimeout(() => poll(), 3000); });
    timer = window.setTimeout(() => poll(), 800);
    return () => { live = false; clearTimeout(timer); };
  }, [job]);
  return now;
}

export function SetupView() {
  const ctx = useApp();
  const route = ctx.route;
  const names: Array<string> = ctx.idx.catalog.skills.map((s: Any) => s.name);
  const [f, setF] = useState<Record<string, Any>>({ spec: "", skill: route.skill || "", k: "3", judgePick: "calibrated", judge: "",
    container: "", noPlacebo: false, candidate: Boolean(route.candidate), candidateMd: "", heldOut: "" });
  useEffect(() => setF((x) => ({ ...x, skill: route.skill || x.skill, candidate: Boolean(route.candidate) })), [route.skill, route.candidate]);
  const set = (key: string, value: Any) => setF((x) => ({ ...x, [key]: value }));
  const command = useMemo(() => M.evalCommand(f, (ctx.bundle.commands || {}).evaluate), [f, ctx.bundle]);
  const warnings: Array<string> = M.setupWarnings(f, names);
  const [job, setJob] = useState<Job | null>(null);
  const [refused, setRefused] = useState("");
  const live = useJob(job);
  const canRun = ctx.bundle.signin === true && !f.candidate;
  const run = async () => {
    setRefused("");
    const k = Number.parseInt(f.k, 10);
    const judge = M.judgeOf(f);
    logAction("evaluation.start", { skill: f.skill || null, k, placebo: !f.noPlacebo });
    try {
      setJob(await startEval({ spec: f.spec, skill: f.skill || undefined, k: Number.isFinite(k) ? k : undefined,
        judge_model: judge && judge !== M.JUDGE_PLACEHOLDER ? judge : undefined,
        arms: f.noPlacebo ? ["with", "without"] : ["with", "without", "placebo"] }));
    } catch (e) {
      const err = e as Refused;
      setRefused(err.message);
      if (err.job) setJob(err.job);
      logAction("evaluation.start.refused", { status: err.status ?? null });
    }
  };
  const question = (candidate: boolean, title: string, sub: string, id: string) => (
    <label className={cn("flex cursor-pointer gap-3 rounded-2xl p-4 ring-1 ring-border transition-colors hover:bg-muted/50", f.candidate === candidate && "bg-primary/5 ring-2 ring-primary")}>
      <input type="radio" id={id} name="question" className="mt-1 accent-primary" checked={f.candidate === candidate}
        onChange={() => { logAction("evaluation.question", { candidate }); set("candidate", candidate); }} />
      <span><span className="block font-semibold">{title}</span><span className="block text-sm text-muted-foreground">{sub}</span></span>
    </label>
  );
  return (
    <Page title="New evaluation" crumbs={["evals", "new"]}
      lede="Pick the question and the few settings; the command beside it runs the test. A with/without test can also start here, on this machine.">
      {route.skill && <p className="-mt-2"><Link to={{ view: "skill", name: route.skill }} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-3.5" aria-hidden />{route.skill}</Link></p>}
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Card title="Setup" id="setup">
          <form className="grid gap-5" onSubmit={(e) => e.preventDefault()}>
            <fieldset className="grid gap-3 sm:grid-cols-2" data-question="">
              <legend className="sr-only">Question</legend>
              {question(false, "Does it help?", "With the skill, without it and with a placebo, judged blind.", "s-q-help")}
              {question(true, "Is the new version no worse?", "A candidate SKILL.md against the version in use.", "s-q-candidate")}
            </fieldset>
            <Field id="s-spec" label="Spec" hint="the caliper spec file (YAML) whose tasks to run">
              <Input id="s-spec" className={INPUT} value={f.spec} autoComplete="off" spellCheck={false} onChange={(e) => set("spec", e.target.value.trim())} />
            </Field>
            <Field id="s-skill" label="Skill" hint={`${M.countOf(names.length, "skill")} in the catalog; only needed when the spec declares more than one`}>
              <Input id="s-skill" className={INPUT} list="s-skill-names" value={f.skill} autoComplete="off" spellCheck={false} placeholder="Type to search the catalog"
                onChange={(e) => set("skill", e.target.value.trim())} />
              <datalist id="s-skill-names">{names.map((n) => <option key={n} value={n} />)}</datalist>
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="s-k" label="Repeats k" hint="3 or more for a reportable result">
                <Input id="s-k" className={INPUT} inputMode="numeric" value={f.k} onChange={(e) => set("k", e.target.value.trim())} />
              </Field>
              <Field id="s-judge-pick" label="Judge model" hint="best a model other than the agent's; skill-hall eval --help says how it was calibrated">
                <select id="s-judge-pick" value={f.judgePick} onChange={(e) => { logAction("evaluation.judge", { pick: e.target.value }); set("judgePick", e.target.value); }}
                  className="h-10 w-full rounded-xl border bg-background px-3 text-sm">
                  {M.JUDGE_CHOICES.map(([v, t]: [string, string]) => <option key={v} value={v}>{t}</option>)}
                </select>
              </Field>
            </div>
            {f.judgePick === "other" && (
              <Field id="s-judge" label="Judge model id">
                <Input id="s-judge" className={INPUT} value={f.judge} placeholder="passed to claude --model" autoComplete="off" spellCheck={false} onChange={(e) => set("judge", e.target.value.trim())} />
              </Field>
            )}
            <Field id="s-container" label="Container image" hint="keeps your home folder out of the agent's reach">
              <Input id="s-container" className={INPUT} value={f.container} autoComplete="off" spellCheck={false} onChange={(e) => set("container", e.target.value.trim())} />
            </Field>
            {!f.candidate ? (
              <fieldset className="grid gap-2" data-arms="">
                <legend className="mb-1 text-sm font-medium">Arms</legend>
                <label className="flex items-center gap-2 text-sm"><input id="s-arm-with" type="checkbox" checked disabled className="accent-primary" /> With the skill <span className="text-xs text-muted-foreground">always run</span></label>
                <label className="flex items-center gap-2 text-sm"><input id="s-arm-without" type="checkbox" checked disabled className="accent-primary" /> Without it <span className="text-xs text-muted-foreground">always run</span></label>
                <label className="flex items-start gap-2 text-sm"><input id="s-arm-placebo" type="checkbox" className="mt-0.5 accent-primary" checked={!f.noPlacebo}
                  onChange={(e) => { logAction("evaluation.placebo", { on: e.target.checked }); set("noPlacebo", !e.target.checked); }} />
                  <span>With a placebo <span className="block text-xs text-muted-foreground">a skill of the same name that says nothing; shows whether any skill at all changes the answers</span></span></label>
              </fieldset>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2">
                <Field id="s-candidate" label="Candidate SKILL.md" hint="the new version, beside its own folder">
                  <Input id="s-candidate" className={INPUT} value={f.candidateMd} onChange={(e) => set("candidateMd", e.target.value.trim())} />
                </Field>
                <Field id="s-heldout" label="Held-out spec" hint="needed after 3 tries on one spec">
                  <Input id="s-heldout" className={INPUT} value={f.heldOut} onChange={(e) => set("heldOut", e.target.value.trim())} />
                </Field>
              </div>
            )}
          </form>
        </Card>
        <div className="min-w-0 space-y-6">
          <Card title="Run it" id="cmd" eyebrow="in your terminal, or here">
            <CopyBlock text={command} label="The command" name="evaluate" />
            {warnings.length > 0 && (
              <ul className="mt-4 space-y-1.5" data-warnings="">
                {warnings.map((w) => <li key={w} className="flex gap-2 text-sm text-caution"><AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />{w}</li>)}
              </ul>
            )}
            {canRun && (
              <div className="mt-5 flex flex-wrap items-center gap-3 border-t pt-4">
                <button type="button" onClick={run} disabled={!f.spec || Boolean(live && !finished(live))}
                  className="wb-glow inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:shadow-none">
                  <Play className="size-4" aria-hidden /> Run the with/without test here
                </button>
                <span className="text-xs text-muted-foreground">on this machine, with the settings above</span>
              </div>
            )}
            {refused && <p role="alert" className="mt-3 rounded-xl bg-hurts-bg p-3 text-sm text-hurts">{refused}</p>}
            {live && (
              <div className="mt-4 space-y-2 rounded-xl bg-muted/50 p-4" data-job={live.state} aria-live="polite">
                <div className="flex items-center gap-3">
                  <StateBadge state={live.state === "done" ? "done" : live.state === "failed" ? "failed" : live.state === "queued" ? "queued" : "running"} />
                  <span className="font-mono text-xs text-muted-foreground">job {live.id}</span>
                </div>
                {live.state === "running" && <div className="h-1.5 overflow-hidden rounded-full bg-muted"><div className="wb-shimmer h-full w-full" /></div>}
                {live.summary && <p className="text-sm">{live.summary}</p>}
                {(live.log_tail || []).length > 0 && <pre tabIndex={0} aria-label="The run log" className="sh-pre max-h-48">{(live.log_tail || []).join("\n")}</pre>}
                {finished(live) && live.state === "done" && (
                  <button type="button" className="text-sm font-medium text-primary hover:underline" onClick={() => { logAction("page.reload", { after: "evaluation" }); window.location.reload(); }}>Read the new result</button>
                )}
              </div>
            )}
          </Card>
          <Card title="What the run checks before it reports" id="checks">
            <ul className="list-disc space-y-1.5 pl-5 text-sm">
              <li>Refused if any arm loads your own customizations.</li>
              <li>Not loaded: if the agent never loads the skill, there is no verdict.</li>
              <li>Not reportable, with every reason: under 20 prompts, k under 3, over 10% infrastructure errors, an arm that read the spec.</li>
              <li>A judge that prefers any canary answer makes the result not reportable.</li>
              <li>Timeouts and empty answers lose their pair.</li>
            </ul>
          </Card>
          {!canRun && ctx.bundle.signin !== true && <Note>Start a test from the page only where skill-hall ui serves it; a published copy shows the command.</Note>}
        </div>
      </div>
    </Page>
  );
}
