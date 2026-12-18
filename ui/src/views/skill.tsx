// One skill: its verdict and the one thing to do about it lead, then a score strip (does it help, runs, cost, size)
// and five tabs, each its own address: overview (measures), copies, SKILL.md, evals and files. The tabs are in
// skill-tabs.tsx, the callout and strip in skill-parts.tsx; a copy's differences are in diff.tsx.

import { useEffect, useState } from "react";
import { FlaskConical, Wand2 } from "lucide-react";
import { Page, ToolPicker } from "../app/page";
import { type Any, BackLink, Chip, Finding, Link, LinkSegments, M, Track, Verdict, useApp } from "../app/core";
import { Action, Strip } from "./skill-parts";
import { CopiesTab, CopyPicker, EvalsTab, FilesTab, OverviewTab, TextTab } from "./skill-tabs";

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
