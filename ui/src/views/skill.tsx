// One skill: its verdict and the one thing to do about it lead, then a score strip (does it help, runs, cost, size)
// and five tabs, each its own address: overview (measures), copies, SKILL.md, evals and files. The tabs are in
// skill-tabs.tsx, the callout and strip in skill-parts.tsx; a copy's differences are in diff.tsx.

import { useEffect, useState } from "react";
import { FlaskConical, Wand2 } from "lucide-react";
import { Page, ToolPicker } from "../app/page";
import { type Any, BackLink, Chip, Finding, Link, LinkSegments, M, Track, Verdict, useApp } from "../app/core";
import { Action, Strip } from "./skill-parts";
import { CopiesTab, CopyPicker, EvalsTab, FilesTab, OverviewTab, TextTab } from "./skill-tabs";
import { AddSkill } from "../app/add-skill";
import { AFTER_ASK, AdoptStateLine, useAdmin, useAdoptAsks } from "../app/adopt";
import { askAdopt } from "../api";

const chosenCopy = new Map<string, string>();

export function SkillView() {
  const ctx = useApp();
  const skill = ctx.idx.skills.get(ctx.route.name);
  const insts: Array<Any> = skill ? skill.instances.map((id: string) => ctx.idx.instances.get(id)).filter(Boolean) : [];
  const reference = skill ? insts.find((i) => i.variant === skill.reference_variant) || insts[0] : null;
  const preferred = skill ? insts.find((i) => i.id === chosenCopy.get(skill.name)) || (ctx.tool && insts.find((i) => M.loadedBy(i, ctx.tool))) || reference : null;
  const [copy, setCopy] = useState<Any>(preferred);
  useEffect(() => setCopy(preferred), [ctx.route.name]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!skill) {
    return (
      <Page title="No skill by that name" crumbs={["skill-hall", "skills"]}>
        <p>This catalog has no skill named <code className="sh-code">{ctx.route.name}</code>. <Link to={{ view: "skills" }}>Go to the skills</Link></p>
      </Page>
    );
  }
  if (skill.machine_only) return <MachineOnlySkill skill={skill} />;
  const tab = M.SKILL_TABS.includes(ctx.route.tab) ? ctx.route.tab : "overview";
  const actions = M.skillActions(ctx.idx, ctx.tool, ctx.bundle.measures, skill.name);
  const shared = M.sharedBy(ctx.idx, skill);
  const kinds = [...new Set(actions.map((f: Any) => f.kind))] as string[];
  const m = ctx.bundle.measures;
  const ww = m ? (M.own(m.skills, skill.name) || {}).with_without : null;
  const help = M.helpState(ww);
  const pick = (i: Any) => { chosenCopy.set(skill.name, i.id); setCopy(i); };
  const desc = reference && reference.withheld ? `No description shown: ${reference.withheld}.` : reference && reference.description ? reference.description : "No description.";
  return (
    <Page tabTitle={tab === "overview" ? skill.name : `${skill.name}: ${M.SKILL_TAB_LABELS[tab]}`}
      crumbs={["skills", skill.name]}
      title={<span className="flex flex-wrap items-center gap-3 break-all"><span data-name="">{skill.name}</span> {m && <Verdict kind={help.kind} word={help.word} size="lg" />}</span>}
      actions={(
        <div className="flex flex-wrap items-center gap-2">
          <Link to={{ view: "setup", skill: skill.name, candidate: help.kind === "hurts" }} log="evaluation.new"
            className="wb-glow inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
            <FlaskConical className="size-4" aria-hidden /> {help.kind === "hurts" ? "Test a new version" : help.kind === "untested" ? "Set up its test" : "Test again"}
          </Link>
          <Link to={{ view: "improve" }} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-muted px-4 text-sm font-medium hover:bg-accent">
            <Wand2 className="size-4" aria-hidden /> Improve
          </Link>
        </div>
      )}
      lede={<span className="line-clamp-3">{desc}</span>}>
      <BackLink to={{ view: "skills" }}>All skills</BackLink>
      {(kinds.length > 0 || shared > 0) && (
        <div className="flex flex-wrap gap-2">{kinds.map((k) => <Finding key={k} kind={k} />)}{shared ? <Chip>shared by {shared} agent tools</Chip> : null}</div>
      )}
      {actions.length > 0 && <Action skill={skill} f={actions[0]} insts={insts} />}
      <Strip name={skill.name} reference={reference} />
      {ww && Array.isArray(ww.interval) && (
        <div className="sh-card grid items-center gap-3 p-5 sm:grid-cols-[10rem_minmax(0,1fr)_auto]">
          <span className="sh-mono-label">Blind win rate</span>
          <Track interval={ww.interval} rate={ww.win_rate} kind={M.verdictKind(ww.verdict)} />
          <span className="font-mono text-xs text-muted-foreground">{M.helpNumbers(ww)}</span>
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <LinkSegments label="Parts of this skill's page" value={tab}
          options={M.SKILL_TABS.map((t: string) => [t, M.SKILL_TAB_LABELS[t], { view: "skill", name: skill.name, tab: t }])} />
        <ToolPicker />
      </div>
      <div id="skill-panel" data-tab={tab}>
        {tab === "copies" ? <CopiesTab skill={skill} insts={insts} />
          : tab === "text" ? <div className="space-y-4"><CopyPicker insts={insts} value={copy || reference} onChange={pick} /><TextTab inst={copy || reference} /></div>
            : tab === "files" ? <div className="space-y-4"><CopyPicker insts={insts} value={copy || reference} onChange={pick} /><FilesTab inst={copy || reference} /></div>
              : tab === "evals" ? <EvalsTab name={skill.name} />
                : <OverviewTab skill={skill} insts={insts} reference={reference} more={actions.slice(1)} />}
      </div>
    </Page>
  );
}

// A skill only joined machines have: no copy on this hub, so no text, files or test to show. What the machines said
// about it, its runs, and the way to keep a copy here: ask a machine for it (an admin), or add it from a link or a file.
function MachineOnlySkill({ skill }: { skill: Any }) {
  const ctx = useApp();
  const m = ctx.bundle.measures;
  const cell = m ? M.own(m.skills, skill.name) || {} : {};
  const machines = (skill.machines || []) as string[];
  const admin = useAdmin(machines.length > 0);
  const [asks, reread] = useAdoptAsks(machines.length > 0);
  const [said, setSaid] = useState("");
  const mine = asks.filter((a) => a.skill === skill.name);
  const ask = async (machine: string) => {
    try {
      const r = await askAdopt(machine, [skill.name]);
      setSaid(r.asked.length ? `Asked ${machine} for ${skill.name}: ${AFTER_ASK}.` : `Not asked: ${r.skipped.map((x) => x.reason).join("; ")}.`);
      reread();
    } catch (e) {
      setSaid((e as Error).message);
    }
  };
  const waiting = (machine: string) => mine.some((a) => a.machine === machine && a.state === "waiting");
  return (
    <Page tabTitle={skill.name} crumbs={["skills", skill.name]}
      title={<span className="flex flex-wrap items-center gap-3 break-all"><span data-name="">{skill.name}</span> <Chip className="bg-info-bg text-info">on machines only</Chip></span>}
      actions={(
        <div className="flex flex-wrap items-center gap-2">
          {admin && machines.map((n) => (
            <button key={n} type="button" data-action="adopt" data-machine={n} disabled={waiting(n)} onClick={() => void ask(n)}
              className="inline-flex h-9 items-center rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
              {waiting(n) ? `Asked ${n}` : `Copy from ${n}`}
            </button>
          ))}
          <AddSkill variant="outline" label={admin && machines.length ? "Add from a link or file" : "Keep a copy on this hub"} />
        </div>
      )}
      lede={<span className="line-clamp-3">{skill.description || "No description."}</span>}>
      <BackLink to={{ view: "skills" }}>All skills</BackLink>
      <section data-state="machine-only" className="sh-card space-y-3 p-5">
        <p className="text-sm">{machines.length ? <>On {machines.map((n, i) => <span key={n}>{i ? ", " : ""}<Link to={{ view: "skills", query: { ...M.emptyQuery(), machine: n } }}>{n}</Link></span>)}</> : "On a joined machine"}{skill.agent_tools.length ? `, loaded by ${skill.agent_tools.map((t: string) => M.toolName(ctx.idx, t)).join(", ")}` : ""}.</p>
        <p className="text-sm">{m ? (cell.runs ? `${M.countOf(cell.runs, "run")} in the last ${m.days} days${cell.last_used ? `, the last ${M.relativeTime(cell.last_used) || cell.last_used}` : ""}.` : `No run in the last ${m.days} days.`) : ""}</p>
        <p className="text-sm text-muted-foreground">This hub has no copy of it, so its text, files, size and tests are not here, and a test or a proposal cannot run on it. {admin ? "Copy it from a machine that has it: the machine sends its files with its next push, after Gitleaks finds no secret in them, and the next scan here shows it in full." : "An admin can copy it here from a machine that has it."} A GitHub link or a .zip of its folder works too.</p>
        {mine.length > 0 && (
          <ul className="space-y-1 border-t pt-3 text-sm" data-adopt-asks={mine.length}>
            {mine.map((a) => <li key={a.machine} className="flex flex-wrap items-center gap-2"><strong>{a.machine}</strong> <AdoptStateLine ask={a} /></li>)}
          </ul>
        )}
        <p role="status" aria-live="polite" className="text-sm">{said}</p>
      </section>
    </Page>
  );
}
