// What every view shares: the page's data (catalog, bundle, the chosen agent tool), the route and how to move to
// another one, and the small parts Skill Hall draws on every page (a verdict, a finding, a time, a command to copy,
// a win-rate track). Logic stays in model.js, which the node tests cover; this file only draws.
//
// Every click that does something calls logAction (the kit's action log): one `[wb]` console line and a `wb:action`
// event per action, so what the page did is always on record.

import { createContext, type ComponentType, type ReactNode, useContext, useEffect, useState } from "react";
import { AlertTriangle, ArrowLeft, Check, Copy } from "lucide-react";
import { copyText } from "@/components/workbench/copy";
import { IntervalTrack } from "@/components/workbench/interval";
import { logAction } from "@/components/workbench/log";
import { StateBadge, type BadgeTone } from "@/components/workbench/state-badge";
import { cn } from "@/lib/utils";
import * as model from "../../../src/skill_hall/web/model.js";

// model.js is plain JavaScript under node tests; the views read its results loosely.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const M: any = model;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Any = any;

export type Route = { view: string; [key: string]: Any };

export type Ctx = {
  catalog: Any;
  bundle: Any;
  idx: Any;
  tool: string;
  route: Route;
  setTool: (t: string) => void;
  go: (r: Route, how?: "push" | "replace") => void;
};

export const AppCtx = createContext<Ctx | null>(null);

export function useApp(): Ctx {
  const ctx = useContext(AppCtx);
  if (!ctx) throw new Error("outside the app");
  return ctx;
}

// A link to a view of this page: the target is always built by formatRoute and always starts with "#/", so no string
// from the catalog can become a link's address.
export function hashHref(route: Route): string {
  const target = M.formatRoute(route);
  if (typeof target !== "string" || !target.startsWith("#/")) throw new Error("not a route of this page");
  return target;
}

export function Link({ to, className, children, label, log, current }: {
  to: Route; className?: string; children: ReactNode; label?: string; log?: string; current?: boolean;
}) {
  return (
    <a href={hashHref(to)} className={className ?? "sh-link"} aria-label={label} aria-current={current ? "page" : undefined}
      onClick={() => logAction(log ?? "link.open", { to: hashHref(to) })}>
      {children}
    </a>
  );
}

// The way back, under a page's header: a quiet link with an arrow.
export function BackLink({ to, children }: { to: Route; children: ReactNode }) {
  return (
    <p className="-mt-2"><Link to={to} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-3.5" aria-hidden />{children}</Link></p>
  );
}

// ---------- Verdicts: the one thing every page leads with ----------

// A verdict is the kit's StateBadge in a tone: the word carries it, the icon repeats it, the colour follows.
const VERDICT_TONE: Record<string, BadgeTone> = {
  hurts: "negative", helps: "positive", none: "neutral", noverdict: "caution", untested: "pending", ok: "positive",
};
export const verdictTone = (kind: string): BadgeTone => VERDICT_TONE[kind] || "neutral";
// Skill Hall's verdict kinds on the kit interval's three: helps above 50%, hurts below, anything else across.
export const intervalVerdict = (kind: string): "better" | "worse" | "unclear" => (kind === "helps" ? "better" : kind === "hurts" ? "worse" : "unclear");

export function Verdict({ kind, word, size = "sm", className }: { kind: string; word: ReactNode; size?: "sm" | "lg"; className?: string }) {
  return <span data-verdict={kind} className="inline-flex shrink-0"><StateBadge tone={verdictTone(kind)} label={word} size={size}
    icon={kind === "ok" ? Check : undefined} className={className} /></span>;
}

const FINDING_WORDS: Record<string, string> = { DUPLICATE: "Duplicate", FORK: "Fork", PARSE: "Parse error", UNREADABLE: "Unreadable", HURTS: "Hurts" };
const FINDING_STYLE: Record<string, string> = {
  HURTS: "bg-hurts-bg text-hurts", DUPLICATE: "bg-dup-bg text-dup", FORK: "bg-fork-bg text-fork",
  PARSE: "bg-caution-bg text-caution", UNREADABLE: "bg-hurts-bg text-hurts",
};

export function Finding({ kind }: { kind: string }) {
  return (
    <span data-finding={kind} className={cn("inline-flex items-center gap-1 whitespace-nowrap rounded-md px-1.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wide",
      FINDING_STYLE[kind] || "bg-muted text-muted-foreground")}>
      {kind === "HURTS" && <AlertTriangle className="size-3" aria-hidden />}{FINDING_WORDS[kind] || kind}
    </span>
  );
}

export function Chip({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn("inline-flex items-center gap-1 whitespace-nowrap rounded-md bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground", className)}>{children}</span>;
}

// ---------- Time, numbers ----------

export function When({ iso }: { iso: string | null | undefined }) {
  const { text, exact } = M.whenText(iso, new Date());
  return <time dateTime={iso || undefined} title={exact || undefined}>{text}</time>;
}

export function tokensText(n: number): string {
  return n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : String(n);
}

// A measured win rate as the kit interval list's figures: the rate and its 95% interval, each null when not recorded.
export function intervalFields(cell: { win_rate?: unknown; interval?: unknown }): { value: number | null; low: number | null; high: number | null } {
  const iv = Array.isArray(cell.interval) && cell.interval.length === 2 ? cell.interval : null;
  return { value: typeof cell.win_rate === "number" ? cell.win_rate : null, low: iv ? iv[0] : null, high: iv ? iv[1] : null };
}

// Whether any usage event was read: when none was, runs show as "-", never 0, since nothing says a skill is unused.
export const usageWasRead = (m: Any): boolean => !!m && !(m.sources && m.sources.usage_events === 0);

// ---------- A win rate on a 0 to 100% track: the kit's interval track, 50% dashed; the figures sit beside it ----------

export function Track({ interval, rate, kind, noise, className }: {
  interval?: [number, number] | null; rate?: number | null; kind: string; noise?: [number, number] | null; className?: string;
}) {
  return <IntervalTrack value={rate} low={interval ? interval[0] : null} high={interval ? interval[1] : null} band={noise}
    tone={verdictTone(kind)} decorative className={cn("w-full", className)} />;
}

// ---------- A command or snippet to copy: the page shows commands; a terminal runs them ----------

// A flag that turns itself off two seconds after it was turned on: "Copied" on a copy button.
export function useFlash(): [boolean, () => void] {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!on) return;
    const timer = setTimeout(() => setOn(false), 2000);
    return () => clearTimeout(timer);
  }, [on]);
  return [on, () => setOn(true)];
}

export function CopyBlock({ text, label, name = "command" }: { text: string; label: string; name?: string }) {
  const [copied, flash] = useFlash();
  const word = copied ? "Copied" : "Copy";
  const [hint, setHint] = useState("");
  let pre: HTMLPreElement | null = null;
  const select = () => {
    const selection = window.getSelection();
    if (!pre || !selection) return;
    const range = document.createRange();
    range.selectNodeContents(pre);
    selection.removeAllRanges();
    selection.addRange(range);
  };
  const copy = async () => {
    const copied = await copyText(text);
    logAction("copy", { what: name, copied });
    if (copied) {
      setHint("");
      flash();
    } else {
      select();
      setHint("Selected. Press Ctrl+C (Cmd+C on a Mac).");
    }
  };
  return (
    <div className="group relative min-w-0">
      <pre ref={(node) => { pre = node; }} tabIndex={0} aria-label={label} data-snippet={name} className="sh-pre pr-20">{text}</pre>
      <button type="button" onClick={copy} data-copy="button"
        className="absolute right-2 top-2 inline-flex h-7 items-center gap-1 rounded-full bg-card px-2.5 text-xs font-medium shadow-sm ring-1 ring-border hover:ring-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        {word === "Copied" ? <Check className="size-3.5 text-helps" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}{word}
      </button>
      <span className="sr-only" role="status" aria-live="polite">{word === "Copied" ? "Copied." : ""}</span>
      {hint && <p className="mt-1 text-xs text-muted-foreground" data-copy="hint">{hint}</p>}
    </div>
  );
}

// ---------- Layout pieces ----------

export function Card({ title, eyebrow, actions, children, className, id, tone }: {
  title?: ReactNode; eyebrow?: ReactNode; actions?: ReactNode; children?: ReactNode; className?: string; id?: string;
  tone?: "hurts" | "plain";
}) {
  return (
    <section aria-labelledby={id} className={cn("sh-card wb-enter min-w-0 p-5", tone === "hurts" && "ring-1 ring-hurts/40", className)}>
      {(title || eyebrow || actions) && (
        <header className="mb-4 flex flex-wrap items-start gap-3">
          <div className="min-w-0 flex-1">
            {eyebrow && <p className="sh-mono-label mb-1">{eyebrow}</p>}
            {title && <h2 id={id} tabIndex={-1} className="font-display text-lg font-bold tracking-tight">{title}</h2>}
          </div>
          {actions}
        </header>
      )}
      {children}
    </section>
  );
}

export function Facts({ rows }: { rows: Array<[ReactNode, ReactNode] | null | false> }) {
  return (
    <dl className="grid grid-cols-1 gap-x-6 gap-y-2 text-sm sm:grid-cols-[minmax(9rem,max-content)_1fr]">
      {rows.filter(Boolean).map((r, i) => {
        const [k, v] = r as [ReactNode, ReactNode];
        return (
          <div key={i} className="contents">
            <dt className="font-mono text-xs text-muted-foreground sm:pt-0.5">{k}</dt>
            <dd className="min-w-0 break-words">{v}</dd>
          </div>
        );
      })}
    </dl>
  );
}

export function Note({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("text-sm text-muted-foreground", className)}>{children}</p>;
}

export function Paths({ paths }: { paths?: string[] }) {
  const [open, setOpen] = useState(false);
  if (!paths || paths.length === 0) return null;
  const shown = open || paths.length <= 4 ? paths : paths.slice(0, 3);
  return (
    <ul className="mt-2 space-y-1">
      {shown.map((p) => <li key={p}><code className="sh-code">{p}</code></li>)}
      {shown.length < paths.length && (
        <li><button type="button" className="text-xs font-medium text-primary hover:underline"
          onClick={() => { logAction("paths.more", { n: paths.length }); setOpen(true); }}>{paths.length - 3} more</button></li>
      )}
    </ul>
  );
}

// A centred empty card: an icon, a title and what to do next.
export function Blank({ icon: Icon, title, state, children }: {
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>; title: ReactNode; state?: string; children?: ReactNode;
}) {
  return (
    <div className="sh-card p-10 text-center" data-state={state}>
      <Icon className="mx-auto size-6 text-muted-foreground" aria-hidden />
      <p className="mt-2 font-display font-bold">{title}</p>
      {children}
    </div>
  );
}

export const NO_MEASURES = "This page was made without the local measures (a published site leaves them out). Run skill-hall ui on this machine to see them.";

// A segmented choice (filters, ranges): one pressed at a time, each press logged.
export function Segments<T extends string | number>({ name, value, options, onChange, label }: {
  name: string; value: T; options: Array<[T, ReactNode]>; onChange: (v: T) => void; label: string;
}) {
  return (
    <div role="group" aria-label={label} className="inline-flex max-w-full flex-wrap gap-1 rounded-full bg-muted p-1">
      {options.map(([v, text]) => (
        <button key={String(v)} type="button" aria-pressed={v === value} data-filter={String(v)}
          onClick={() => { logAction(`${name}.choose`, { value: v }); onChange(v); }}
          className={cn("inline-flex h-8 items-center gap-1 rounded-full px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            v === value && "bg-card text-foreground shadow-sm")}>
          {text}
        </button>
      ))}
    </div>
  );
}

export function LinkSegments({ value, options, label }: { value: string; options: Array<[string, ReactNode, Route]>; label: string }) {
  return (
    <nav aria-label={label} className="inline-flex max-w-full flex-wrap gap-1 rounded-full bg-muted p-1">
      {options.map(([key, text, to]) => (
        <a key={key} href={hashHref(to)} aria-current={key === value ? "page" : undefined} data-filter={key}
          onClick={() => logAction("tab.open", { to: hashHref(to) })}
          className={cn("inline-flex h-8 items-center rounded-full px-3 text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            key === value && "bg-card text-foreground shadow-sm")}>
          {text}
        </a>
      ))}
    </nav>
  );
}
