// Agent tools and Sources: where skills come from. Each agent tool with what it loads and its duplicates first, then
// the folders it reads; the sources table in precedence order with what the configuration file says beside it.

import { FolderTree, Terminal } from "lucide-react";
import { DataTable, type Column } from "@/components/workbench/data-table";
import { StatCard } from "@/components/workbench/stat-card";
import { UsageMeter } from "@/components/workbench/usage-meter";
import { cn } from "@/lib/utils";
import { AddSource } from "../app/add-source";
import { Page, ToolPicker } from "../app/page";
import { type Any, Blank, Card, Chip, CopyBlock, Facts, Finding, Link, M, Note, useApp } from "../app/core";
import { ROLE_WORDS } from "../app/words";

const DEPTH_WORDS: Record<string, string> = { children: "in its own folders", grandchildren: "two levels down", nested: "at any depth" };

function ToolCard({ tool }: { tool: Any }) {
  const ctx = useApp();
  const dups = ctx.idx.catalog.findings.filter((f: Any) => f.kind === "DUPLICATE" && f.agent_tool === tool.id);
  const listing = tool.id === "claude-code" ? M.listingOf(ctx.bundle.measures) : null;
  const cut = listing && !listing.summary.fits ? listing.summary.dropped : 0;
  return (
    <Card id={`tool-${tool.id}`} title={<span className="flex items-center gap-2"><Terminal className="size-4 text-muted-foreground" aria-hidden />{tool.name}</span>}
      tone={dups.length ? "hurts" : undefined}>
      <div data-tool={tool.id} className="space-y-5">
        <div className={cn("grid gap-3 sm:grid-cols-3", listing && "lg:grid-cols-4")}>
          <StatCard stat={{ label: "Skills listed", value: <span data-count="loads">{tool.loads}</span> }} />
          <StatCard stat={{ label: "Listing text", value: <span className="text-3xl">~{tool.listing_tokens_estimate}</span>, detail: "tokens for names and descriptions" }} />
          <StatCard stat={{ label: "Duplicates", value: <span data-count="tool-duplicates" className={cn(dups.length && "text-hurts")}>{dups.length}</span> }} />
          {listing && <StatCard stat={{ label: "Descriptions cut", value: <span data-count="listing-cut" className={cn(cut && "text-hurts")}>{cut ? `~${cut}` : 0}</span>, detail: cut ? `of ${listing.summary.listed}, least used first` : "every description fits" }} />}
        </div>
        {listing && <ListingBudget listing={listing} />}
        <Facts rows={[["Two skills of one name", tool.duplicate_rule]]} />
        {dups.length > 0 && (
          <ul className="space-y-1.5">
            {dups.map((f: Any) => <li key={f.name} className="flex flex-wrap items-center gap-2 text-sm"><Finding kind="DUPLICATE" /><Link to={{ view: "skill", name: f.name }}>{f.name}</Link><span className="text-muted-foreground">listed as {(f.listed_as || []).join(", ")}</span></li>)}
          </ul>
        )}
        <details>
          <summary className="cursor-pointer text-sm font-semibold">Folders read ({tool.folders.length})</summary>
          <ul className="mt-3 divide-y">
            {tool.folders.map((f: Any) => (
              <li key={f.path} className="flex flex-wrap items-center gap-2 py-2.5">
                <code className={cn("sh-code", !f.exists && "opacity-60")}>{f.path}</code>
                <Chip>{f.plugin ? `${ROLE_WORDS[f.role] || f.role} ${f.plugin}` : ROLE_WORDS[f.role] || f.role}</Chip>
                <Chip>{DEPTH_WORDS[f.depth] || f.depth}</Chip>
                <Chip>shown as {f.prefix ? `${f.prefix}:name` : "name"}</Chip>
                <Chip className={f.exists ? "bg-helps-bg text-helps" : ""}>{f.exists ? "on this machine" : "not here"}</Chip>
              </li>
            ))}
          </ul>
        </details>
        <div className="grid gap-4 md:grid-cols-2">
          <div><h3 className="sh-mono-label mb-1">Not read from disk</h3><ul className="list-disc space-y-1 pl-5 text-sm">{tool.not_read.map((n: string) => <li key={n}>{n}</li>)}</ul></div>
          {tool.notes.length > 0 && <div><h3 className="sh-mono-label mb-1">Notes</h3><ul className="list-disc space-y-1 pl-5 text-sm">{tool.notes.map((n: string) => <li key={n}>{n}</li>)}</ul></div>}
        </div>
        <details>
          <summary className="cursor-pointer text-sm font-semibold">Pages followed ({tool.docs.length})</summary>
          <ul className="mt-2 space-y-2 text-sm">{tool.docs.map((d: Any) => <li key={d.url}><code className="sh-code">{d.url}</code> <span className="text-muted-foreground">(read {d.checked}): {d.says}</span></li>)}</ul>
        </details>
      </div>
    </Card>
  );
}

// Claude Code's skill listing against its budget (`skill-hall listing`): the bar, what is cut, the sources the listed
// skills come from with how to turn each off, and the skills that say when to use them late. An estimate.
function ListingBudget({ listing }: { listing: Any }) {
  const ctx = useApp();
  const s = listing.summary;
  const rows = M.sourceRows(listing);
  const late = M.lateTriggers(listing);
  const usage = listing.usage || {};
  const fmt = (n: number) => n.toLocaleString("en-US");
 return (
    <section id="listing" tabIndex={-1} aria-labelledby="listing-head" data-listing={s.fits ? "fits" : "over"} className="space-y-5 focus:outline-none">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <h3 id="listing-head" className="font-display text-base font-bold">Listing budget</h3>
          <Chip className={s.fits ? "bg-helps-bg text-helps" : "bg-hurts-bg text-hurts"}>{s.fits ? "fits" : `over by ${fmt(s.over_by)}`}</Chip>
        </div>
        <UsageMeter used={s.chars_wanted} limit={s.budget_chars} unit="characters" label="Skill list (names and descriptions)" warnAt={0.9} format={fmt}
          detail={`budget ${M.budgetText(listing.budget)}`} />
        <p className="text-sm" data-listing-cut={s.dropped}>{s.fits
          ? `Every description is listed: about ${fmt(s.chars_wanted)} of ${fmt(s.budget_chars)} characters.`
          : <>About <b>{s.dropped} of {s.listed}</b> skill descriptions would be cut, starting with the ones used least. Names always stay; the model just stops seeing when to use those skills.</>}</p>
        <Note className="border-l-2 pl-3 text-xs">An estimate from the SKILL.md files on this machine. Only skills stored on this machine are counted: skills your claude.ai account adds without a copy here, built-in, project and MCP skills are not, so the real list can be longer. A larger context window raises the budget: <code className="sh-code">skill-hall listing --context-tokens 1000000</code>.</Note>
      </div>
      {rows.length > 0 && (
        <div className="space-y-2" data-by-source={rows.length}>
          <h3 className="font-display text-base font-bold">By source <span className="text-sm font-normal text-muted-foreground">last {M.countOf(usage.days || 30, "day")}</span></h3>
          <ul className="divide-y rounded-xl border" aria-label="Listed skills by source">
            {rows.map((r: Any) => (
              <li key={r.id} data-source-row={r.kind} className="grid gap-1 px-4 py-3 sm:grid-cols-[minmax(10rem,14rem)_minmax(0,1fr)] sm:gap-4">
                <div className="text-sm font-medium">{r.label}</div>
                <div className="min-w-0 space-y-1">
                  <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm tabular-nums">
                    <span><span className="text-muted-foreground">Listed</span> {r.listed}</span>
                    <span><span className="text-muted-foreground">Used</span> {usage.first_event ? r.used : "-"}</span>
                    <span><span className="text-muted-foreground">Never used</span> {r.neverUsed === null ? "-" : r.neverUsed}</span>
                    <span><span className="text-muted-foreground">Characters</span> {fmt(r.chars)}</span>
                  </p>
                  <p className="text-xs text-muted-foreground">{r.fix}</p>
                </div>
              </li>
            ))}
          </ul>
          <Note className="text-xs">{!usage.first_event
            ? <>No Claude Code run recorded yet, so cuts are guessed in name order: <code className="sh-code">skill-hall usage install claude-code</code></>
            : usage.complete ? "Only runs on this machine are seen."
            : `Never used shows - until usage has been recorded for the whole ${M.countOf(usage.days, "day")} (${usage.days_recorded} of ${usage.days} so far). Only runs on this machine are seen.`}</Note>
        </div>
      )}
      {late.length > 0 && (
        <div className="space-y-2" data-late={late.length}>
          <h3 className="font-display text-base font-bold">Say when to use them sooner <Chip className="bg-[var(--wb-s-amber-bg)] text-[var(--wb-s-amber)]">{M.countOf(late.length, "skill")}</Chip></h3>
          <Note>Their "use when" words start past character 250, so a cut description loses them first.</Note>
          <ul className="space-y-1 text-sm">
            {late.map((x: Any) => {
              const name = String(x.listed_as).split(":").pop() as string;
              return <li key={x.listed_as}>{ctx.idx.skills.has(name) ? <Link to={{ view: "skill", name }}>{x.listed_as}</Link> : x.listed_as} <span className="text-muted-foreground">starts at character {fmt(x.trigger_at)}</span></li>;
            })}
          </ul>
        </div>
      )}
    </section>
  );
}

export function ToolsView() {
  const ctx = useApp();
  const list = ctx.tool ? [ctx.idx.tools.get(ctx.tool)].filter(Boolean) : ctx.idx.catalog.agent_tools;
  return (
    <Page title="Agent tools" crumbs={["skill-hall", "agent tools"]} actions={<ToolPicker />}
      lede="What each agent tool loads from the folders it reads on this machine, and what this version cannot read.">
      <div data-shown={ctx.tool || "all"} className="space-y-6">{list.map((t: Any) => <ToolCard key={t.id} tool={t} />)}</div>
    </Page>
  );
}

type SourceRow = { id: string; index: number; path: string; layout: string; skills: number; loaded: number; s: Any };

export function SourcesView() {
  const ctx = useApp();
  const who = ctx.tool ? M.toolName(ctx.idx, ctx.tool) : "";
  const loadedIn = (index: number) => {
    const names = new Set<string>();
    for (const inst of ctx.idx.catalog.instances) {
      if (inst.sources.some((s: Any) => s.source === index && s.in_layout) && M.loadedBy(inst, ctx.tool)) names.add(inst.name);
    }
    return names.size;
  };
  const list = ctx.idx.catalog.sources;
  const rows: Array<SourceRow> = list.map((s: Any) => ({ id: String(s.index), index: s.index, path: s.path, layout: `${s.kind}, ${s.layout}`, skills: s.skills, loaded: loadedIn(s.index), s }));
  const columns: Column<SourceRow>[] = [
    { key: "index", label: "#", sort: true, mono: true },
    { key: "path", label: "Folder", sort: true, render: (r) => (
      <div className="min-w-0 space-y-1 whitespace-normal">
        <span className="flex flex-wrap items-center gap-2"><code className="sh-code">{r.path}</code>{!r.s.exists && <><Finding kind="UNREADABLE" /><span className="text-xs">not found</span></>}</span>
        <span className="block font-mono text-[11px] text-muted-foreground">{r.s.git ? `${r.s.git.root} · ${r.s.git.head ? `commit ${r.s.git.head.slice(0, 12)}` : "no commits"}${r.s.git.dirty === true ? ", uncommitted changes" : ""}` : "not in a git repository"}</span>
      </div>
    ) },
    { key: "layout", label: "Layout", wide: true },
    { key: "skills", label: "Skills", sort: true, align: "right", mono: true },
    ...(ctx.tool ? [{ key: "loaded", label: `Loaded by ${who}`, sort: true, align: "right", mono: true } as Column<SourceRow>] : []),
  ];
  const s = ctx.bundle.settings;
  return (
    <Page title="Sources" crumbs={["skill-hall", "sources"]} actions={<><AddSource variant="outline" /><ToolPicker /></>}
      lede={list.length ? "The skills folders named in the configuration, in order of precedence: the first one holds the reference copy." : "The configuration names no source; only the agent tools' folders were read."}>
      <Note>Configuration: <code className="sh-code">{ctx.idx.catalog.config.path}</code>{ctx.idx.catalog.config.found ? "" : " (not found)"}</Note>
      {list.length > 0 ? <DataTable name="sources" title="Sources" rows={rows} columns={columns} filterOn={["path", "layout"]} /> : (
        <Blank icon={FolderTree} title="No source configured"><div className="mt-4"><AddSource /></div></Blank>
      )}
      {s && (
        <Card title="What the file says" id="file-says" actions={<Link to={{ view: "settings", section: "sources" }} className="text-sm font-medium text-primary hover:underline">Settings: Sources</Link>}>
          <CopyBlock text={M.sourcesYaml(s.sources)} label="The sources in the file" name="file-sources" />
        </Card>
      )}
    </Page>
  );
}
