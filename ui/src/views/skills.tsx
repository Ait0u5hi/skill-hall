// Skills: one dense row per skill, verdict first (a registry list, not a card wall). Quick views across the top
// (Hurts, No test, Problems, Unused) carry their counts; the source, tier and problem filters live in the address so
// a link lands on the same list; the kit's table sorts and filters the rest.

import { useMemo, useState } from "react";
import { Boxes } from "lucide-react";
import { DataTable, type Column } from "@/components/workbench/data-table";
import { Picker } from "@/components/workbench/picker";
import { logAction } from "@/components/workbench/log";
import { cn } from "@/lib/utils";
import { Page, ToolPicker } from "../app/page";
import { AddSkill } from "../app/add-skill";
import { AddSource } from "../app/add-source";
import { AFTER_ASK, nameProblem, skippedText, useAdmin, useAdoptAsks } from "../app/adopt";
import { askAdopt } from "../api";
import { type Any, Blank, Chip, Finding, Link, M, Segments, Verdict, tokensText, usageWasRead, useApp } from "../app/core";

type Row = {
  id: string; name: string; description: string; verdict: string; rank: number; runs: number; bodySize: number;
  tools: string; problems: string; tiers: string; from: string; machines: string; pick: string; raw: Any; help: Any;
};

const QUICK: Array<[string, string]> = [["all", "All"], ["hurts", "Hurts"], ["untested", "No test"], ["problems", "Problems"], ["unused", "Unused"]];
const RANK: Record<string, number> = { hurts: 0, noverdict: 1, none: 2, helps: 3, untested: 4 };

export function SkillsView() {
  const ctx = useApp();
  const m = ctx.bundle.measures;
  const usageRead = usageWasRead(m);
  const query = { ...M.emptyQuery(), ...(ctx.route.query || {}) };
  const [quick, setQuick] = useState("all");
  const base = M.skillRows(ctx.idx, ctx.tool);
  const filtered = M.filterRows(base, { ...query, q: "" });
  const rows: Array<Row> = useMemo(() => filtered.map((r: Any) => {
    const cell = m ? M.own(m.skills, r.name) || null : null;
    const help = M.helpState(cell ? cell.with_without : null);
    return {
      id: r.name, name: r.name, description: r.description || "", verdict: help.word, rank: RANK[help.kind] ?? 5,
      runs: cell && typeof cell.runs === "number" ? cell.runs : 0, bodySize: r.bodyTokens,
      tools: r.tools.map((id: string) => M.toolName(ctx.idx, id)).join(", "), problems: r.findings.join(" "),
      tiers: r.tiers.join(", "), machines: r.machines.join(", "), pick: "",
      from: r.machineOnly ? "joined machines only" : M.originText(M.skillOrigin(ctx.idx, ctx.bundle.settings, ctx.idx.skills.get(r.name))), raw: r, help,
    };
  }), [filtered, m, ctx.idx, ctx.bundle.settings]);
  const counts: Record<string, number> = {
    all: rows.length, hurts: rows.filter((r) => r.help.kind === "hurts").length,
    untested: rows.filter((r) => r.help.kind === "untested").length, problems: rows.filter((r) => r.raw.findings.length).length,
    unused: usageRead ? rows.filter((r) => r.runs === 0).length : 0,
  };
  const shown = rows.filter((r) => quick === "hurts" ? r.help.kind === "hurts" : quick === "untested" ? r.help.kind === "untested"
    : quick === "problems" ? r.raw.findings.length > 0 : quick === "unused" ? r.runs === 0 : true)
    .sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name));
  const set = (patch: Any) => ctx.go({ view: "skills", query: { ...query, ...patch, page: 1 } }, "replace");
  const tools = (r: Row) => (
    <span className="flex flex-wrap gap-1">
      {ctx.catalog.agent_tools.map((t: Any) => (
        <span key={t.id} data-loaded={r.raw.tools.includes(t.id) ? t.id : undefined} title={`${t.name}${r.raw.tools.includes(t.id) ? " loads it" : " does not load it"}`}
          className={cn("rounded px-1.5 py-0.5 font-mono text-[10px]", r.raw.tools.includes(t.id) ? "bg-foreground/85 text-background" : "border border-dashed border-border text-muted-foreground")}>
          {t.name.split(" ")[0]}
        </span>
      ))}
    </span>
  );
  const machineNames = M.machinesOf(base) as string[];
  const hasMachines = machineNames.length > 0;
  // An admin who picked a machine can tick its skills this hub has no copy of and ask for them all at once.
  const admin = useAdmin(hasMachines);
  const [asks, reread] = useAdoptAsks(hasMachines && admin);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [said, setSaid] = useState("");
  const from = admin && query.machine && machineNames.includes(query.machine) ? query.machine as string : "";
  const askedFrom = new Set(asks.filter((a) => a.machine === from && a.state === "waiting").map((a) => a.skill));
  const pickable = (r: Row) => !!from && r.raw.machineOnly && r.raw.machines.includes(from) && !askedFrom.has(r.name) && !nameProblem(r.name);
  const chosen = shown.filter((r) => picked.has(r.name) && pickable(r)).map((r) => r.name);
  const toggle = (name: string) => setPicked((now) => { const next = new Set(now); if (next.has(name)) next.delete(name); else next.add(name); return next; });
  const copyPicked = async () => {
    try {
      const r = await askAdopt(from, chosen);
      logAction("skills.adopt", { asked: r.asked.length });
      setSaid(`Asked ${from} for ${M.countOf(r.asked.length, "skill")}: ${AFTER_ASK}.` + skippedText(r.skipped));
      setPicked(new Set());
      reread();
    } catch (e) {
      setSaid((e as Error).message);
    }
  };
  const pickColumn: Column<Row>[] = from ? [{ key: "pick", label: "Copy", render: (r: Row) => (
    pickable(r) ? (
      <span onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
        <input type="checkbox" name="skills.pick" data-pick={r.name} aria-label={`Copy ${r.name} from ${from}`} checked={picked.has(r.name)}
          onChange={() => toggle(r.name)} className="size-4 accent-primary" />
      </span>
    ) : askedFrom.has(r.name) ? <span data-picked-asked={r.name} className="text-xs text-muted-foreground">asked</span> : null
  ) }] : [];
  const columns: Column<Row>[] = [
    ...pickColumn,
    { key: "name", label: "Skill", sort: true, render: (r) => (
      <div className="min-w-0 max-w-[34rem] whitespace-normal" data-skill={r.name}>
        <div className="flex flex-wrap items-center gap-2">
          <Link to={{ view: "skill", name: r.name }} className="font-semibold hover:underline">{r.name}</Link>
          {r.raw.findings.map((k: string) => <Finding key={k} kind={k} />)}
          {r.raw.tiers.map((t: string) => <Chip key={t}>{t}</Chip>)}
          {r.raw.machineOnly && <span data-machine-only=""><Chip className="bg-info-bg text-info">on machines only</Chip></span>}
          {r.raw.machineOnly && nameProblem(r.name) && <span data-name-not-allowed={r.name}><Chip className="bg-caution-bg text-caution">{nameProblem(r.name)}</Chip></span>}
        </div>
        <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{r.description || "No description."}</p>
      </div>
    ) },
    { key: "rank", label: "Does it help", sort: true, render: (r) => <Verdict kind={r.help.kind} word={r.help.word} /> },
    { key: "runs", label: m ? `Runs, ${m.days} d` : "Runs", sort: true, align: "right", mono: true, wide: true, render: (r) => (usageRead ? String(r.runs) : "-") },
    { key: "from", label: "From", sort: true, wide: true, render: (r) => <span data-from="" className="text-xs text-muted-foreground">{r.from || "-"}</span> },
    ...(hasMachines ? [{ key: "machines" as const, label: "Machines", sort: true, wide: true, render: (r: Row) => <span data-machines-cell="" className="text-xs text-muted-foreground">{r.machines || "-"}</span> }] : []),
    { key: "tools", label: "Agent tools", wide: true, render: tools },
    { key: "bodySize", label: "Body", sort: true, align: "right", mono: true, wide: true, render: (r) => (r.raw.machineOnly ? "-" : `~${tokensText(r.bodySize)}`) },
  ];
  const sources = ctx.idx.catalog.sources;
  const tiers = M.tiersOf(base);
  const none = ctx.idx.skills.size === 0; // nothing catalogued at all: no filter or agent tool can help
  return (
    <Page title="Skills" crumbs={["skill-hall", "skills"]} actions={<><AddSkill variant="outline" /><ToolPicker /></>}
      lede={ctx.tool ? `Skills ${M.toolName(ctx.idx, ctx.tool)} loads, the ones that hurt first.`
        : hasMachines ? "Every skill kept here and on the machines that joined, the ones that hurt first. Pick a machine or an agent tool to narrow it."
          : "Every skill on this machine, the ones that hurt first. Pick an agent tool to see only what it loads."}>
      {m && !none && !Object.values(m.skills || {}).some((r: Any) => r && (r.runs > 0 || r.with_without)) && (
        <p data-state="unmeasured" className="rounded-xl bg-info-bg px-4 py-3 text-sm text-info">
          <strong>No skill has a recorded run or a test yet.</strong> Runs appear once the usage hook is on
          (<code className="sh-code">skill-hall usage install claude-code</code>); which skills help shows after a with/without
          test: <Link to={{ view: "setup" }}>set one up</Link>.
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <Segments name="skills.view" label="Show" value={quick} onChange={setQuick}
          options={QUICK.filter(([k]) => k !== "unused" || usageRead).map(([k, w]) => [k, <>{w} <span className={cn("font-mono text-[11px]", k === "hurts" && counts.hurts > 0 && "text-hurts")}>{counts[k]}</span></>])} />
        <div className="flex flex-wrap gap-2" role="search" aria-label="Filter the skills">
          {sources.length > 1 && <Picker name="skills.source" label={<span>{"Source "}</span>} variant="chip" value={String(query.source || "")} onChange={(v) => set({ source: v })}
            options={[{ value: "", label: "All sources" }, ...sources.map((s: Any) => ({ value: String(s.index), label: `${s.index}. ${s.path}` }))]} />}
          {tiers.length > 0 && <Picker name="skills.tier" label={<span>{"Tier "}</span>} variant="chip" value={query.tier || ""} onChange={(v) => set({ tier: v })}
            options={[{ value: "", label: "All tiers" }, ...tiers.map((t: string) => ({ value: t, label: t }))]} />}
          {hasMachines && <Picker name="skills.machine" label={<span>{"Machine "}</span>} variant="chip" value={query.machine || ""} onChange={(v) => set({ machine: v })}
            options={[{ value: "", label: "All machines" }, ...machineNames.map((n) => ({ value: n, label: n }))]} />}
          <Picker name="skills.problem" label={<span>{"Problem "}</span>} variant="chip" value={query.finding || ""} onChange={(v) => set({ finding: v })}
            options={[{ value: "", label: "Any" }, { value: "DUPLICATE", label: "Duplicate" }, { value: "FORK", label: "Fork" },
              { value: "PARSE", label: "Parse error" }, { value: "none", label: "No problem" }]} />
        </div>
      </div>
      {from && (
        <div data-adopt-bar={chosen.length} className="flex flex-wrap items-center gap-3 rounded-xl bg-muted/40 px-4 py-2 text-sm">
          <span>Tick the skills only {from} has, then copy them to this hub.</span>
          <button type="button" data-action="adopt-picked" disabled={chosen.length === 0} onClick={() => void copyPicked()}
            className="h-8 rounded-full bg-primary px-3 text-xs font-semibold text-primary-foreground disabled:opacity-50">
            {chosen.length ? `Copy ${M.countOf(chosen.length, "skill")} to this hub` : "Copy to this hub"}
          </button>
          <span role="status" aria-live="polite">{said}</span>
        </div>
      )}
      <p role="status" aria-live="polite" data-count="skills-list" className="sr-only">{shown.length} of {M.countOf(base.length, "skill")} shown</p>
      {base.length > 0 && shown.length === 0 ? (
        <Blank icon={Boxes} title="No skill matches" state="no-match">
          <p className="mt-1 text-sm"><button type="button" className="sh-link" onClick={() => { logAction("skills.clear"); setQuick("all"); ctx.go({ view: "skills" }); }}>Clear search and filters</button></p>
        </Blank>
      ) : none ? (
        <Blank icon={Boxes} title="No skills found yet" state="no-skills">
          <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">skill-hall found no SKILL.md in the agent tools' folders. Add the folder where your skills live; the scan then runs again.</p>
          <div className="mt-4 flex justify-center"><AddSource label="Add your skills folder" /></div>
        </Blank>
      ) : base.length === 0 ? (
        <Blank icon={Boxes} title="No skill here" state="no-match">
          <p className="text-sm text-muted-foreground">Try another agent tool with the switch at the top.</p>
        </Blank>
      ) : (
        <DataTable name="skills" title={`${shown.length} ${shown.length === 1 ? "skill" : "skills"}`} rows={shown} columns={columns}
          filterOn={["name", "description", "tools", "tiers", "from", "machines"]} onOpen={(r) => ctx.go({ view: "skill", name: r.name })} />
      )}
    </Page>
  );
}
