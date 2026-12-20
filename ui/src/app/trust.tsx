// The "Local, read-only" (or, on a hub, "Team hub, signed-in") shield in the sidebar's footer: where the page runs, whether it asks for a sign-in, how to
// rescan, and Sign out when this browser is signed in.

import { useEffect, useState } from "react";
import { ShieldCheck, ShieldAlert } from "lucide-react";
import { logAction } from "@/components/workbench/log";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { signinState, signOut } from "../api";
import { CopyBlock, Facts, M, useApp } from "./core";

function usePassword(bundle: { signin?: boolean }) {
  const [said, setSaid] = useState({ line: "checking...", signedIn: false });
  useEffect(() => {
    if (bundle.signin !== true) {
      setSaid({ line: "none: a static copy of the page", signedIn: false });
      return;
    }
    let live = true;
    signinState().then((s) => {
      if (!live) return;
      const line = s.password_set
        ? (s.signed_in ? `on; signed in as ${s.name} (${s.role})` : "on; not needed from this machine's own browser")
        : "no account yet: only this machine's own browser can open the page";
      setSaid({ line, signedIn: s.signed_in === true });
    }, () => live && setSaid({ line: "unknown", signedIn: false }));
    return () => {
      live = false;
    };
  }, [bundle]);
  return said;
}

// Where the page runs, whether it asks for a password, how to rescan: the "Local" shield in the sidebar's footer.
export function TrustPop() {
  const { catalog, bundle } = useApp();
  const exposed = M.exposedOverHttp(window.location);
  const password = usePassword(bundle);
  const Icon = exposed ? ShieldAlert : ShieldCheck;
  // Served where other machines reach it (skill-hall ui --host), the page is a team hub: people sign in to their own
  // accounts and joined machines send it their usage. On 127.0.0.1, or as a published copy, it is this machine's only.
  const hub = M.servedOnNetwork(bundle);
  const title = hub ? "Team hub, signed-in" : "Local, read-only";
  return (
    <Popover>
      <PopoverTrigger id="trust" data-trust="line" onClick={() => logAction("trust.open")}
        className={cn("inline-flex h-8 min-w-0 items-center gap-1.5 rounded-full px-3 text-xs font-medium ring-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          exposed ? "bg-caution-bg text-caution ring-caution/30" : "bg-muted text-muted-foreground ring-transparent hover:text-foreground")}>
        <Icon className="size-3.5" aria-hidden /> {title}
      </PopoverTrigger>
      <PopoverContent align="start" side="top" className="w-[min(22rem,calc(100vw-2rem))] gap-3 p-4">
        <p className="font-display text-base font-bold">{title}</p>
        {hub ? (
          <p data-trust="hub" className="text-sm text-muted-foreground">Runs on this machine for your team: each person signs
            in to their own account, and the machines that joined send it their usage. Nothing goes anywhere else. The page
            asks this machine's server for the few changes it offers, each named on its button.</p>
        ) : (
          <p className="text-sm text-muted-foreground">Runs on this machine; nothing is uploaded. The page reads files and asks
            this machine's server for the few changes it offers, each named on its button.</p>
        )}
        {exposed && (
          <p data-exposed="http" className="rounded-lg bg-caution-bg p-3 text-sm text-caution">This page is served over plain
            HTTP on a network address: the page and every password cross the network unencrypted. Put HTTPS in front of it,
            or serve it on 127.0.0.1 only.</p>
        )}
        <Facts rows={[
          ["Scanned", `${M.relativeTime(catalog.generated_at) || "-"} (${M.formatTime(catalog.generated_at)})`],
          ["Address", <code className="sh-code">{window.location.host || "a file on this machine"}</code>],
          ["Sign-in", <span data-password="line">{password.line}</span>],
        ]} />
        <p className="text-xs text-muted-foreground">Rescan: restart skill-hall ui.</p>
        <CopyBlock text="skill-hall ui" label="The command that rescans" name="rescan" />
        {password.signedIn && (
          <button type="button" className="self-start text-sm font-medium text-primary hover:underline"
            onClick={() => { logAction("signin.signout"); signOut().finally(() => window.location.reload()); }}>Sign out</button>
        )}
      </PopoverContent>
    </Popover>
  );
}
