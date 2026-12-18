// Agent tools and Sources: where skills come from. Each agent tool with what it loads and its duplicates first, then
// the folders it reads; the sources table in precedence order with what the configuration file says beside it.

import { FolderTree, Terminal } from "lucide-react";
import { DataTable, type Column } from "@/components/workbench/data-table";
import { StatCard } from "@/components/workbench/stat-card";
import { cn } from "@/lib/utils";
import { AddSource } from "../app/add-source";
import { Page, ToolPicker } from "../app/frame";
import { type Any, Card, Chip, CopyBlock, Facts, Finding, Link, M, Note, useApp } from "../app/core";
import { ROLE_WORDS } from "../app/words";

const DEPTH_WORDS: Record<string, string> = { children: "in its own folders", grandchildren: "two levels down", nested: "at any depth" };

function ToolCard({ tool }: { tool: Any }) {
  const ctx = useApp();
  const dups = ctx.idx.catalog.findings.filter((f: Any) => f.kind === "DUPLICATE" && f.agent_tool === tool.id);
  return (
    <Card id={`tool-${tool.id}`} title={<span className="flex items-center gap-2"><Terminal className="size-4 text-muted-foreground" aria-hidden />{tool.name}</span>}
      tone={dups.length ? "hurts" : undefined}>
      <div data-tool={tool.id} className="space-y-5">
        <div className="grid gap-3 sm:grid-cols-3">
          <StatCard stat={{ label: "Skills listed", value: <span data-count="loads">{tool.loads}</span> }} />
          <StatCard stat={{ label: "Listing text", value: <span className="text-3xl">~{tool.listing_tokens_estimate}</span>, detail: "tokens for names and descriptions" }} />
          <StatCard stat={{ label: "Duplicates", value: <span data-count="tool-duplicates" className={cn(dups.length && "text-hurts")}>{dups.length}</span> }} />
        </div>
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
        <div className="sh-card p-10 text-center"><FolderTree className="mx-auto size-6 text-muted-foreground" aria-hidden /><p className="mt-2 font-display font-bold">No source configured</p><div className="mt-4"><AddSource /></div></div>
      )}
      {s && (
        <Card title="What the file says" id="file-says" actions={<Link to={{ view: "settings", section: "sources" }} className="text-sm font-medium text-primary hover:underline">Settings: Sources</Link>}>
          <CopyBlock text={M.sourcesYaml(s.sources)} label="The sources in the file" name="file-sources" />
        </Card>
      )}
    </Page>
  );
}
