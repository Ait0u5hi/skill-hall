// @wb-kit name=wb-stat-card title="Stat card" deps=lucide-react ui= kit=wb-sparkline
import type { ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Sparkline } from "./sparkline";

export type Stat = { label: string; value: ReactNode; detail?: ReactNode; trend?: number[]; delta?: number; live?: boolean };

/** A figure that reads first (display face, large), a label that is scanned (mono), and its trend. */
export function StatCard({ stat, className, style }: { stat: Stat; className?: string; style?: React.CSSProperties }) {
  const { label, value, detail, trend, delta, live } = stat;
  return (
    <div className={cn("wb-enter wb-lift wb-hover-lift rounded-2xl bg-card p-5", className)} style={style}>
      <div className="flex items-start justify-between">
        <div className="font-mono text-xs text-muted-foreground">{label}</div>
        {live && <span className="wb-live size-2 rounded-full bg-primary" aria-label="live" />}
      </div>
      <div className="mt-2 flex items-end justify-between gap-3">
        <div className="wb-num font-display text-5xl font-bold leading-none">{value}</div>
        {trend && <Sparkline data={trend} />}
      </div>
      {(detail || delta !== undefined) && (
        <div className="mt-3 flex items-center gap-1 text-sm text-muted-foreground">
          {delta !== undefined && delta !== 0 && (delta > 0
            ? <ArrowUpRight className="size-4 text-primary" />
            : <ArrowDownRight className="size-4 text-muted-foreground" />)}
          {detail}
        </div>
      )}
    </div>
  );
}

export function StatGrid({ stats }: { stats: Stat[] }) {
  return (
    // One row for 2 to 4 stats on a wide screen; two columns between; a stack on a phone.
    <div className={cn("grid grid-cols-1 gap-4 sm:grid-cols-2", stats.length === 3 && "lg:grid-cols-3", stats.length >= 4 && "lg:grid-cols-4")}>
      {stats.map((s, i) => <StatCard key={String(s.label)} stat={s} style={{ animationDelay: `${i * 70}ms` }} />)}
    </div>
  );
}
