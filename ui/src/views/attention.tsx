// Needs attention: everything to fix as one ranked list (the kit's wb-issue-list), one row per skill, each with the
// command that fixes it to copy.

import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { copyText } from "@/components/workbench/copy";
import { IssueList, type Issue, type IssueKind } from "@/components/workbench/issue-list";
import { logAction } from "@/components/workbench/log";
import { type Any, Link, M, useApp, useFlash } from "../app/core";

const KINDS: Record<string, IssueKind> = {
  HURTS: { label: "Hurts answers", tone: "danger" },
  LISTING: { label: "Listing", tone: "danger" },
  PARSE: { label: "Parse error", plural: "Parse errors", tone: "warn" },
  UNREADABLE: { label: "Unreadable", tone: "warn" },
  DUPLICATE: { label: "Duplicate", plural: "Duplicates", tone: "info" },
  FORK: { label: "Fork", plural: "Forks", tone: "note" },
};
const WORD: Record<string, string> = { LISTING: "listing over budget", HURTS: "makes answers worse", DUPLICATE: "duplicate", FORK: "fork", PARSE: "front matter unreadable", UNREADABLE: "unreadable" };

// The fix as a command to copy: skill-hall only reads, so the page hands it over and the next scan shows it worked.
function CopyFix({ label, text }: { label: string; text: string }) {
  const [copied, flash] = useFlash();
  return (
    <Button type="button" size="sm" variant="outline" className="wb-press rounded-full" title={text} data-fix="copy"
      onClick={async () => { logAction("attention.copy-fix", { label }); if (await copyText(text)) flash(); }}>
      {copied ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}{copied ? "Copied" : label}
      <span className="sr-only" aria-live="polite">{copied ? "Copied to the clipboard" : ""}</span>
    </Button>
  );
}

// Everything that needs attention as one ranked list (kit wb-issue-list), one row per skill: a skill with three
// findings is one thing to fix, not three rows. The row leads with its worst finding; opened, it says each finding in
// a sentence, what to do, the paths, and the command that fixes each one, to copy.
export function Attention() {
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
  // Claude Code's listing over budget: one row of its own, after what hurts answers and before the catalog's findings.
  const listing = M.listingIssue(ctx.bundle.measures);
  if (listing) {
    const row: Issue = {
      id: "LISTING-claude-code", kind: "LISTING", title: listing.title, scope: "in Claude Code", why: listing.message,
      fix: <>Turn off skills you never use (your own with <code className="sh-code">/skills</code>, a plugin's with <code className="sh-code">/plugin</code>), or put each skill's "use when" words first. An estimate from the skills on this machine.</>,
      actions: <Link to={{ view: "tools", at: "listing" }}>Open the listing</Link>,
    };
    const after = issues.findIndex((i) => i.kind !== "HURTS");
    issues.splice(after < 0 ? issues.length : after, 0, row);
  }
  return (
    <div data-count-findings={ranked.length} data-listing-issue={listing ? listing.dropped : undefined}>
      <IssueList id="attention" title="Needs attention" issues={issues} kinds={KINDS} limit={6}
        empty={<p data-state="all-clear" className="px-5 pb-5 text-sm text-helps">Nothing needs attention.</p>} />
    </div>
  );
}
