// Improve: tools propose new versions of skills; only an evaluation accepts one. Each proposal shows the gate's
// verdict on exactly its candidate and the next step (evaluate it, or apply it); an accepted proposal with one copy
// to go to can be applied from here, after a confirm that names what is replaced.

import { useState } from "react";
import { Wand2 } from "lucide-react";
import { useConfirm } from "@/components/workbench/confirm";
import { EmptyState } from "@/components/workbench/empty-state";
import { logAction } from "@/components/workbench/log";
import { applyProposal, finished, getJob } from "../api";
import { Page } from "../app/frame";
import { type Any, Card, Chip, CopyBlock, Link, M, Note, Verdict, When, useApp } from "../app/core";
import { EvalTabs, NewEvalButton } from "./evals";

const STATUS: Record<string, [string, string, string]> = {
  accepted: ["accepted", "helps", "An evaluation accepted exactly this candidate against the version it was made from."],
  "not-accepted": ["not accepted", "hurts", "The newest evaluation of this candidate did not accept it."],
  "not-evaluated": ["not evaluated", "untested", "No evaluation has judged this candidate yet."],
};

function pathWord(path: string) {
  return path.startsWith("~/") ? `~/${M.shellWord(path.slice(2))}` : M.shellWord(path);
}

function proposeCommand(p: Any) {
  const words = ["skill-hall", "improve", "propose", "SKILL_DIR", "--proposer", p.name];
  if (p.name === "file") words.push("--candidate", "PATH");
  if (p.name === "command") words.push("--command", "'PROGRAM ARGS'");
  return words.map((w, i) => (i < 3 || w.startsWith("'") || w === w.toUpperCase() ? w : M.shellWord(w))).join(" ");
}

async function waitFor(job: Any) {
  for (let i = 0; job && Number.isInteger(job.id) && i < 240; i += 1) {
    const now = await getJob(job.id).catch(() => null);
    if (!now || finished(now)) break;
    await new Promise((done) => { setTimeout(() => done(null), 500); });
  }
}

function Proposal({ imp, p }: { imp: Any; p: Any }) {
  const ctx = useApp();
  const [word, kind, sub] = STATUS[p.status] || STATUS["not-evaluated"];
  const cand = `${imp.state || "~/.local/state/skill-hall"}/improve/${p.id}/candidate/${p.skill}/SKILL.md`;
  const folder = pathWord(cand.replace(/\/SKILL\.md$/, ""));
  const targets: Array<string> = p.targets || [];
  const [dialog, confirm] = useConfirm();
  const [said, setSaid] = useState("");
  const [busy, setBusy] = useState(false);
  const evaluator = Array.isArray((ctx.bundle.commands || {}).evaluate) && ctx.bundle.commands.evaluate.length ? ctx.bundle.commands.evaluate : ["skill-hall", "COMMAND"];
  const apply = async () => {
    if (!(await confirm({ name: "improve.apply", title: `Apply this candidate to ${p.skill}?`, danger: true, yes: "Apply",
      body: `Copies the candidate over ${targets[0]}. The version there now is replaced.` }))) return;
    setBusy(true);
    setSaid("Working...");
    try {
      const r = await applyProposal(p.id);
      logAction("improve.applied", { proposal: p.id });
      setSaid(`Applied to ${r.folder}${r.note ? ` (${r.note})` : ""}; reading the skills again...`);
      await waitFor(r.job);
      window.location.reload();
    } catch (e) {
      setSaid((e as Error).message);
      setBusy(false);
    }
  };
  return (
    <li data-proposal={p.id} data-status={p.status} className="space-y-3 py-5 first:pt-0 last:pb-0">
      <div className="flex flex-wrap items-center gap-2">
        <Link to={{ view: "skill", name: p.skill }} className="font-semibold hover:underline">{p.skill}</Link>
        <Verdict kind={kind} word={word} />
        <span className="font-mono text-[11px] text-muted-foreground">by {p.proposer.name || "an unknown proposer"}{p.generated_at ? <>, <When iso={p.generated_at} /></> : null}</span>
        {p.claimed && <Chip>proposer claimed a result (not a verdict)</Chip>}
      </div>
      <p className="text-sm text-muted-foreground">{sub} {p.judged && <Link to={{ view: "result", name: p.skill, id: p.judged.id }}>See the result</Link>}</p>
      {p.status === "not-evaluated" && (
        <CopyBlock name="evaluate-candidate" label={`Evaluate ${p.skill}`} text={[...evaluator, "SPEC", "--skill", M.shellWord(p.skill), "--candidate", pathWord(cand)].join(" ")} />
      )}
      {p.status === "accepted" && targets.length === 0 && (
        <Note><span data-apply="none">No copy of the skill is still the version this was made from, so there is nothing to apply it to: propose again from the version in use.</span></Note>
      )}
      {p.status === "accepted" && targets.length > 0 && (
        <div className="space-y-2">
          {targets.length === 1 && ctx.bundle.signin === true && (
            <div className="flex flex-wrap items-center gap-3" data-apply={p.id}>
              <button type="button" disabled={busy} onClick={apply}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
                <Wand2 className="size-4" aria-hidden /> Apply
              </button>
              <span role="status" aria-live="polite" className="text-sm text-muted-foreground">{said}</span>
            </div>
          )}
          {targets.map((t) => <CopyBlock key={t} name="apply" label={`Apply ${p.skill}`} text={`skill-hall improve apply ${folder} ${pathWord(t)}`} />)}
        </div>
      )}
      {dialog}
    </li>
  );
}

export function ImproveView() {
  const ctx = useApp();
  const imp = ctx.bundle.improve;
  if (!imp) {
    return (
      <Page title="Improve" crumbs={["skill-hall", "improve"]}>
        <EvalTabs current="improve" />
        <Note>This page was made without the proposals (a published site leaves them out). Run skill-hall ui on this machine to see it.</Note>
      </Page>
    );
  }
  const shown = imp.proposals.filter((p: Any) => {
    const skill = ctx.idx.skills.get(p.skill);
    return !ctx.tool || !skill || (skill.agent_tools || []).includes(ctx.tool);
  });
  const accepted = imp.proposals.filter((p: Any) => p.status === "accepted").length;
  return (
    <Page title="Improve" crumbs={["skill-hall", "improve"]} actions={<NewEvalButton candidate />}
      lede={<>Tools propose new versions of skills; only an evaluation accepts one. {M.countOf(imp.proposals_total, "proposal")} kept, {accepted} accepted.</>}>
      <EvalTabs current="improve" />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Card title="Proposals" id="i-proposals">
          {shown.length ? <ul className="divide-y">{shown.map((p: Any) => <Proposal key={p.id} imp={imp} p={p} />)}</ul> : (
            <div data-state="no-proposals">
              <EmptyState icon={<Wand2 className="size-5" />} title={imp.proposals.length ? "None for this agent tool" : "No proposal yet"}
                body={imp.proposals.length ? "No proposal is for a skill this agent tool loads." : "Run a proposer on a skill's folder; its candidate shows here with the gate's verdict."} />
            </div>
          )}
          {imp.proposals_total > imp.proposals.length && <Note className="mt-3">The newest {imp.proposals.length} of {imp.proposals_total} are shown.</Note>}
        </Card>
        <Card title="Proposers" id="i-proposers" eyebrow="each proposes; none decides">
          <Note>Each gets a scratch copy of the skill folder without its evals, and nothing else of yours. What it hands back is checked and kept; its own verdict is recorded and decides nothing.</Note>
          {imp.proposers_error && <p data-note="proposers-error" className="mt-3 rounded-xl bg-caution-bg p-3 text-sm text-caution">proposers.yaml was not read: {imp.proposers_error}</p>}
          <ul className="mt-4 space-y-5">
            {imp.proposers.map((p: Any) => (
              <li key={p.name} data-proposer={p.name} className="space-y-2">
                <div className="flex flex-wrap items-center gap-2"><strong>{p.name}</strong><Chip>{p.builtin ? "built in" : "yours"}</Chip></div>
                <p className="text-sm text-muted-foreground">{p.about}</p>
                <CopyBlock name="propose" label={`Propose with ${p.name}`} text={proposeCommand(p)} />
              </li>
            ))}
          </ul>
          <Note className="mt-4 text-xs">Add your own loop under proposers: in proposers.yaml beside the configuration file. It runs with SKILL_HALL_SKILL_DIR (the copy to edit) and SKILL_HALL_OUT (a folder for a new SKILL.md).</Note>
        </Card>
      </div>
    </Page>
  );
}
