// A copy's differences from the reference copy of its skill, file by file.

import { cn } from "@/lib/utils";
import { useBundleFile } from "../app/files";
import { Page } from "../app/page";
import { type Any, BackLink, Card, Chip, Facts, Link, M, Note, useApp } from "../app/core";

const ROW_STYLE: Record<string, string> = { add: "bg-helps-bg/70", del: "bg-hurts-bg/70", hunk: "bg-info-bg/60 text-info", meta: "text-muted-foreground", ctx: "" };

// With an agent tool chosen: whether it loads this copy or another one.
function copyLine(ctx: Any, skill: Any, variant: Any) {
  const who = M.toolName(ctx.idx, ctx.tool);
  const mine = skill.instances.map((id: string) => ctx.idx.instances.get(id)).filter((i: Any) => i && i.variant === variant.variant);
  return mine.some((i: Any) => M.loadedBy(i, ctx.tool)) ? `${who} loads this copy.` : `${who} loads another copy, not this one.`;
}

export function DiffView() {
  const ctx = useApp();
  const skill = ctx.idx.skills.get(ctx.route.name);
  const variant = skill && skill.variants.find((v: Any) => v.variant === ctx.route.variant);
  const entry = variant && M.own(M.own(ctx.bundle.diffs, skill.name), variant.variant);
  const { value: d, error } = useBundleFile<Any>(entry ? entry.file : null, "json");
  if (!entry) {
    return (
      <Page title="No differences recorded" crumbs={["skills", ctx.route.name || ""]}>
        <p>This catalog has no differences for that copy. {skill && <Link to={{ view: "skill", name: skill.name }}>Back to {skill.name}</Link>}</p>
      </Page>
    );
  }
  const changed = d ? d.files.filter((f: Any) => f.status !== "same") : [];
  return (
    <Page title={`Differences in ${skill.name}`} crumbs={["skills", skill.name, "diff"]}>
      {ctx.tool && <p data-shown={ctx.tool} className="-mt-2 text-sm text-muted-foreground">{copyLine(ctx, skill, variant)}</p>}
      <BackLink to={{ view: "skill", name: skill.name, tab: "copies" }}>Back to {skill.name}</BackLink>
      {error ? <Note>The differences could not be loaded: {error}</Note> : !d ? <Note><span role="status">Loading the differences...</span></Note> : (
        <>
          <Card>
            <Facts rows={[["Reference", <code className="sh-code">{d.reference.path}</code>], ["This copy", <code className="sh-code">{d.copy.path}</code>]]} />
            <p className="mt-3 text-sm">{changed.length} {changed.length === 1 ? "file differs" : "files differ"}; {d.files.length - changed.length} {d.files.length - changed.length === 1 ? "is" : "are"} the same.
              {d.truncated ? ` The diff is cut at ${ctx.bundle.caps.diff_lines} lines.` : ""}</p>
          </Card>
          {changed.map((f: Any) => {
            const stats = M.diffStats(f);
            return (
              <Card key={f.path} title={<span className="break-all font-mono text-base">{f.path}</span>}
                actions={<span className="flex items-center gap-2 font-mono text-xs"><Chip>{f.status}</Chip>{f.status !== "binary" && <><span className="text-helps">+{stats.adds}</span><span className="text-hurts">-{stats.dels}</span></>}</span>}>
                {f.status === "binary" || (f.lines.length === 0 && f.sizes)
                  ? <Note>Binary, or too large or too long to compare line by line; sizes {f.sizes?.[0] ?? "absent"} and {f.sizes?.[1] ?? "absent"} bytes.</Note>
                  : (
                    <pre tabIndex={0} aria-label={`Changes to ${f.path}`} className="max-h-[70vh] overflow-auto rounded-xl bg-muted/40 py-2 font-mono text-xs leading-relaxed">
                      {M.diffRows(f.lines).map((row: Any, i: number) => <span key={i} data-row={row.kind} className={cn("block whitespace-pre-wrap break-words px-3", ROW_STYLE[row.kind] || "")}>{row.text || " "}</span>)}
                    </pre>
                  )}
                {f.truncated && <Note className="mt-2">The diff of this file is cut short.</Note>}
              </Card>
            );
          })}
        </>
      )}
    </Page>
  );
}
