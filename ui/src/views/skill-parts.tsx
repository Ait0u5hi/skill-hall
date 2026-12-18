// The top of a skill's page: the one thing to do about it (the worst finding first) and the score strip (does it
// help, runs, cost, size).

import { AlertTriangle } from "lucide-react";
import { StatCard } from "@/components/workbench/stat-card";
import { logAction } from "@/components/workbench/log";
import { cn } from "@/lib/utils";
import { type Any, CopyBlock, Finding, Link, M, Note, Paths, Verdict, useApp } from "../app/core";

// The one thing to do about this skill, the worst first.
export function Action({ skill, f, insts }: { skill: Any; f: Any; insts: Any[] }) {
  const ctx = useApp();
  const name = skill.name;
  if (f.kind === "HURTS") {
    const rec = M.latestHelpRecord(ctx.bundle, name);
    return (
      <div data-callout="hurts" className="wb-enter rounded-2xl bg-hurts-bg p-5 text-hurts ring-1 ring-hurts/30">
        <p className="flex items-start gap-2 font-semibold"><AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />{M.hurtSentence(f.cell, rec)}
          {M.verdictKind(f.cell.vs_placebo) === "hurts" ? " It lost against the placebo too." : ""}</p>
        <p className="mt-2 text-sm text-foreground">Take it out of the folders that load it, or improve it and test the new version.</p>
        <p className="mt-3 flex flex-wrap gap-4 text-sm">
          {rec && <Link to={{ view: "result", name, id: rec.id }}>Open the result</Link>}
          <Link to={{ view: "setup", skill: name, candidate: true }}>Test a new version</Link>
          <Link to={{ view: "improve" }}>Propose an improvement</Link>
        </p>
      </div>
    );
  }
  let body;
  if (f.kind === "DUPLICATE") {
    const ref = insts.find((i) => i.variant === skill.reference_variant);
    const keep = ref && (f.paths || []).includes(ref.path) ? ref.path : null;
    body = (
      <>
        <p><strong>{M.toolName(ctx.idx, f.agent_tool)} lists {name} {M.countOf((f.listed_as || f.paths || []).length, "time")}.</strong>{" "}
          {keep ? <>Keep the reference copy at <code className="sh-code">{keep}</code> and remove or rename the others, or turn off the plugin that brings one in.</>
            : "Decide which copy it should load, then remove or rename the others, or turn off the plugin that brings one in."}</p>
        <Paths paths={f.paths} />
        <p className="mt-2 text-sm"><Link to={{ view: "skill", name, tab: "copies" }}>See the copies</Link></p>
      </>
    );
  } else if (f.kind === "FORK") {
    const forks = (f.instances || []).map((id: string) => ctx.idx.instances.get(id)).filter(Boolean);
    const first = forks[0];
    const diff = first && M.own(M.own(ctx.bundle.diffs, name), first.variant);
    body = (
      <>
        <p><strong>{M.countOf(forks.length || 1, "copy", "copies")} {forks.length === 1 ? "differs" : "differ"} from the reference.</strong>{" "}
          Make it match the reference, or register it as a known fork with the reason it differs.</p>
        {diff && <p className="mt-2 text-sm"><Link to={{ view: "diff", name, variant: first.variant }}>Compare the copies</Link></p>}
        {forks.map((inst: Any) => (
          <details key={inst.id} className="mt-3">
            <summary className="cursor-pointer text-sm font-medium" onClick={() => logAction("fork.register.open", { skill: name })}>Register as a known fork</summary>
            <Note className="my-2">Add these lines to the configuration file, with the real reason. skill-hall picks them up at the next scan.</Note>
            <CopyBlock text={M.knownForkSnippet(inst.path)} label="The lines to add to the configuration" name="known-fork" />
          </details>
        ))}
      </>
    );
  } else if (f.kind === "PARSE") {
    body = (
      <>
        <p><strong>The front matter cannot be read.</strong> {f.message}</p>
        <Paths paths={f.paths} />
        <p className="mt-2 text-sm"><Link to={{ view: "skill", name, tab: "text" }}>Open SKILL.md</Link></p>
      </>
    );
  } else body = <p>{f.message}</p>;
  return (
    <div data-callout={f.kind.toLowerCase()} className="sh-card wb-enter space-y-1 p-5 text-sm">
      <div className="mb-2"><Finding kind={f.kind} /></div>
      {body}
    </div>
  );
}

export function Strip({ name, reference }: { name: string; reference: Any }) {
  const ctx = useApp();
  const { tiles, measured } = M.skillTiles(ctx.bundle.measures, name, reference);
  return (
    <div className="space-y-2">
      <div className={cn("grid grid-cols-1 gap-4 sm:grid-cols-2", tiles.length > 2 && "xl:grid-cols-4")}>
        {tiles.map((t: Any) => (
          <div key={t.key} data-tile={t.key} className="min-w-0">
            <StatCard className={cn("h-full", t.kind === "hurts" && "ring-1 ring-hurts/40")} stat={{
              label: t.label,
              value: <span className={cn("text-4xl", t.kind === "hurts" && "text-hurts", t.kind === "helps" && "text-helps")}>{t.value}</span>,
              detail: (
                <span className="flex min-w-0 flex-wrap items-center gap-2">
                  {t.kind && <Verdict kind={t.kind} word={t.word} />}
                  {t.key === "help" && t.kind === "untested"
                    ? <Link to={{ view: "setup", skill: name }}>Set up its test</Link> : <span className="min-w-0">{t.sub}</span>}
                </span>
              ),
            }} />
          </div>
        ))}
      </div>
      {!measured && <Note><span data-state="no-measures">Use, cost and test results are measured on the machine that runs skill-hall ui; a published page leaves them out.</span></Note>}
    </div>
  );
}
