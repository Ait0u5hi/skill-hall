// Copying a joined machine's skill to this hub (adopt.py): who may ask (an admin), the asks this hub made, read live
// every 30 seconds while the page is in view, and one ask's state in words.

import { useCallback, useEffect, useState } from "react";
import { type AdoptAsk, adoptAsks, signinState } from "../api";
import { Chip } from "./core";

/** Whether this browser may ask (an admin): this machine's own browser is one, so is an admin's account. */
export function useAdmin(on: boolean): boolean {
  const [admin, setAdmin] = useState(false);
  useEffect(() => {
    if (!on) return undefined;
    let live = true;
    signinState().then((s) => live && setAdmin(s.role === "admin"), () => live && setAdmin(false));
    return () => { live = false; };
  }, [on]);
  return admin;
}

/** The asks this hub made, and a way to read them again at once (after an ask). */
export function useAdoptAsks(on: boolean): [AdoptAsk[], () => void] {
  const [asks, setAsks] = useState<AdoptAsk[]>([]);
  const read = useCallback(() => { adoptAsks().then(setAsks, () => undefined); }, []);
  useEffect(() => {
    if (!on) return undefined;
    read();
    const every = window.setInterval(() => { if (document.visibilityState === "visible") read(); }, 30000);
    return () => window.clearInterval(every);
  }, [on, read]);
  return [asks, read];
}

/** Why a skill on a machine cannot come to this hub under its name, or "" when it can: a skill's name is lowercase
 *  letters, digits and hyphens (adopt.py name_problem says the same). */
export function nameProblem(name: string): string {
  if (/^[a-z0-9][a-z0-9-]{0,63}$/.test(name)) return "";
  return /[_. ]/.test(name) && name === name.toLowerCase() ? "name not allowed: use hyphens" : "name not allowed: use lowercase letters, digits and hyphens";
}

/** The skills a machine was not asked for, with why, in one sentence part ("" when none); at most 8 named. */
export function skippedText(skipped: { skill: string; reason: string }[]): string {
  if (!skipped.length) return "";
  const named = skipped.slice(0, 8).map((x) => `${x.skill} (${x.reason})`).join(", ");
  return ` Not asked: ${named}${skipped.length > 8 ? ` and ${skipped.length - 8} more` : ""}.`;
}

const WORDS: Record<string, string> = {
  waiting: "waiting for the machine", copied: "copied", refused: "refused", variant: "this hub keeps its own copy",
};
const TONE: Record<string, string> = {
  waiting: "bg-info-bg text-info", copied: "bg-helps-bg text-helps", refused: "bg-hurts-bg text-hurts", variant: "bg-caution-bg text-caution",
};

/** One ask's state as a chip, its reason beside it when it did not copy. */
export function AdoptStateLine({ ask }: { ask: AdoptAsk }) {
  return (
    <span data-adopt={ask.state} data-adopt-machine={ask.machine} className="inline-flex flex-wrap items-center gap-2">
      <Chip className={TONE[ask.state] || ""}>{WORDS[ask.state] || ask.state}</Chip>
      {ask.reason && ask.state !== "copied" && <span className="text-xs text-muted-foreground">{ask.reason}</span>}
      {ask.folder && ask.state === "copied" && <span className="font-mono text-xs text-muted-foreground">{ask.folder}</span>}
    </span>
  );
}

export const AFTER_ASK = "it sends the files with its next push, within 5 minutes; this page shows when they arrive";
