// Settings, Usage and checks: the usage window the measures count.

import { cn } from "@/lib/utils";
import { type Any, CopyBlock, Facts, M, Note } from "../../app/core";

export function Other({ s }: { s: Any }) {
  const usage = s.usage || {};
  const inUse = usage.in_use || M.USAGE_WINDOWS[0];
  return (
    <>
      <Note>How many days of use the Overview, each skill's measures and skill-hall scorecard count. A short window calls a skill you use once a season unused; a long one keeps counting a skill nobody runs any more.</Note>
      <div data-usage="facts"><Facts rows={[["Usage window", <span data-window={String(inUse)}>{M.countOf(inUse, "day")}{usage.window_days ? " (from the file)" : " (the default)"}</span>]]} /></div>
      <div role="group" aria-label="Usage window" className="inline-flex flex-wrap gap-1 rounded-full bg-muted p-1">
        {M.USAGE_WINDOWS.map((d: number) => <span key={d} aria-current={d === inUse ? "true" : undefined} className={cn("rounded-full px-3 py-1 text-sm text-muted-foreground", d === inUse && "bg-card font-medium text-foreground shadow-sm")}>{d} days</span>)}
      </div>
      <div className="space-y-3 border-t pt-4">
        <h3 className="sh-mono-label">Change it</h3>
        {M.USAGE_WINDOWS.filter((d: number) => d !== inUse).map((d: number) => <div key={d} className="space-y-1"><p className="text-xs text-muted-foreground">{d} days</p><CopyBlock text={M.configCommand("usage.window_days", d)} label={`${d} days`} name="config-command" /></div>)}
        {usage.window_days && <div className="space-y-1"><p className="text-xs text-muted-foreground">Back to the default (30 days)</p><CopyBlock text={M.configCommand("usage.window_days", null)} label="Back to the default" name="config-command" /></div>}
      </div>
      <Note className="text-xs"><span data-state="not-in-file">The page picks a new window up when skill-hall ui starts again.</span></Note>
      <div className="space-y-2 border-t pt-4">
        <h3 className="sh-mono-label">Security scan</h3>
        <Facts rows={[["Lists and fails on", `${(s.scan && s.scan.min_severity) || "medium"} and above${s.scan && s.scan.min_severity ? " (from the file)" : " (the default)"}`]]} />
        <Note className="text-xs">Set it in the file under <code className="sh-code">scan: min_severity:</code> (low, medium, high or critical).</Note>
      </div>
    </>
  );
}
