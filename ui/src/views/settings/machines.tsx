// Settings, Machines: the machines that joined this hub, read live (every 30 seconds): whether each is live, its
// skills and events, and an admin's Rename and Revoke.

import { useCallback, useEffect, useState } from "react";
import { useConfirm } from "@/components/workbench/confirm";
import { logAction } from "@/components/workbench/log";
import { askAdopt, listMachines, type Machine, renameMachine, revokeMachine, setReceiveSkills, signinState, waitingCodes } from "../../api";
import { AFTER_ASK, AdoptStateLine, useAdoptAsks } from "../../app/adopt";
import { type Any, CopyBlock, Facts, hashHref, Link, M, Note, useApp } from "../../app/core";

// Live, silent or stale, from when the hub last heard from the machine.
function Liveness({ m }: { m: Machine }) {
  const l = M.machineLiveness(m);
  const tone = l.state === "live" ? "bg-helps-bg text-helps" : l.state === "silent" ? "bg-caution-bg text-caution" : "bg-muted text-muted-foreground";
  return (
    <span data-liveness={l.state} className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ${tone}`}>
      <span aria-hidden className="size-1.5 rounded-full bg-current" />{l.label}
    </span>
  );
}


// One machine: its name (or the rename form), whether it is live, what it sent, and Copy its skills, Rename and Revoke.
function MachineRow({ m, admin, only, onRename, onRevoke, onAdopt, onReceive }: { m: Machine; admin: boolean; only: number;
  onRename: (m: Machine, to: string) => Promise<boolean>; onRevoke: (m: Machine) => void; onAdopt: (m: Machine) => void;
  onReceive: (m: Machine, on: boolean) => void }) {
  const receives = (m.scopes || []).includes("skills");
  const [editing, setEditing] = useState(false);
  const [to, setTo] = useState(m.name);
  const wanted = M.machineName(to);
  const save = async () => { if (wanted && wanted !== m.name && (await onRename(m, wanted))) setEditing(false); };
  return (
    <li data-machine={m.name} className="flex flex-wrap items-center gap-3 px-4 py-3">
      {editing ? (
        <form className="flex flex-wrap items-center gap-2" onSubmit={(e) => { e.preventDefault(); void save(); }}>
          <label className="sr-only" htmlFor={`rename-${m.name}`}>New name for {m.name}</label>
          <input id={`rename-${m.name}`} name="machine-rename" value={to} onChange={(e) => setTo(e.target.value)} autoFocus
            spellCheck={false} autoComplete="off" className="h-8 w-48 rounded-lg border bg-background px-2 font-mono text-sm" />
          <button type="submit" disabled={!wanted || wanted === m.name} data-action="rename-save"
            className="h-8 rounded-full bg-primary px-3 text-xs font-semibold text-primary-foreground disabled:opacity-50">Save</button>
          <button type="button" onClick={() => { setEditing(false); setTo(m.name); }}
            className="h-8 rounded-full px-3 text-xs font-medium text-muted-foreground hover:bg-muted">Cancel</button>
        </form>
      ) : <strong>{m.name}</strong>}
      <Liveness m={m} />
      <span className="font-mono text-xs text-muted-foreground">
        {typeof m.skills === "number" ? `${M.countOf(m.skills, "skill")} · ` : ""}{M.countOf(m.events || 0, "event")} · last push {m.last_push || "never"}</span>
      <span data-receives={receives ? "yes" : "no"} className="text-xs text-muted-foreground">{receives ? "keeps this hub's skills" : "usage only"}</span>
      {admin && !editing && (
        <span className="ml-auto flex gap-2">
          <button type="button" data-action="receive-skills" onClick={() => onReceive(m, !receives)}
            title={receives ? `Stop ${m.name} reading this hub's skills (what it has stays there)` : `Let ${m.name} keep a copy of this hub's skills, linked into its agent tools`}
            className="h-8 rounded-full px-3 text-xs font-semibold ring-1 ring-border hover:ring-primary">{receives ? "Stop sharing skills" : "Share skills with it"}</button>
          <button type="button" data-action="adopt-all" disabled={only === 0} onClick={() => onAdopt(m)}
            title={only ? `Ask ${m.name} for the ${M.countOf(only, "skill")} this hub has no copy of` : "This hub has a copy of every skill it listed"}
            className="h-8 rounded-full bg-primary px-3 text-xs font-semibold text-primary-foreground disabled:opacity-50">Copy all its skills{only ? ` (${only})` : ""}</button>
          <button type="button" data-action="rename" onClick={() => { logAction("machine.rename.open", {}); setEditing(true); }}
            className="h-8 rounded-full px-3 text-xs font-semibold ring-1 ring-border hover:ring-primary">Rename</button>
          <button type="button" onClick={() => onRevoke(m)} className="h-8 rounded-full bg-hurts-bg px-3 text-xs font-semibold text-hurts hover:ring-1 hover:ring-hurts/40">Revoke</button>
        </span>
      )}
    </li>
  );
}

export function Machines() {
  const ctx = useApp();
  const [machines, setMachines] = useState<Machine[] | null | undefined>(undefined);
  const [said, setSaid] = useState("");
  const [dialog, confirm] = useConfirm();
  const hub = ctx.bundle.signin === true;
  const [admin, setAdmin] = useState(false);
  useEffect(() => {
    if (!hub) return undefined;
    let live = true;
    signinState().then((s) => live && setAdmin(s.role === "admin"), () => live && setAdmin(false));
    return () => { live = false; };
  }, [hub]);
  const [waiting, setWaiting] = useState<Array<{ name: string; seconds_left: number }>>([]);
  const [asks, rereadAsks] = useAdoptAsks(hub);
  const onlyOn = (name: string) => ctx.idx.catalog.skills.filter((s: Any) => s.machine_only && (s.machines || []).includes(name)).length;
  const receiveSkills = async (m: Machine, on: boolean) => {
    try {
      await setReceiveSkills(m.name, on);
      logAction("machine.receive-skills", { on });
      setSaid(on ? `${m.name} keeps a copy of this hub's skills from its next push (within 5 minutes), linked into its agent tools; a skill it has already stays its own.`
        : `${m.name} no longer reads this hub's skills; the copy it has stays there.`);
      read();
    } catch (e) {
      setSaid((e as Error).message);
    }
  };
  const adoptAll = async (m: Machine) => {
    const n = onlyOn(m.name);
    if (!(await confirm({ name: "machine.adopt-all", yes: `Copy ${M.countOf(n, "skill")}`, title: `Copy all of ${m.name}'s skills to this hub?`,
      body: `This hub asks ${m.name} for the ${M.countOf(n, "skill")} it has no copy of; ${AFTER_ASK}. A skill Gitleaks finds a secret in stays on the machine, and nothing here is written over.` }))) return;
    try {
      const r = await askAdopt(m.name, "all");
      logAction("machine.adopt-all", { asked: r.asked.length });
      setSaid(`Asked ${m.name} for ${M.countOf(r.asked.length, "skill")}: ${AFTER_ASK}.` + (r.skipped.length ? ` ${r.skipped.length} not asked for (a copy is here, or it sent no version).` : ""));
      rereadAsks();
    } catch (e) {
      setSaid((e as Error).message);
    }
  };
  const read = useCallback(() => {
    listMachines().then(setMachines, () => setMachines(null));
    waitingCodes().then(setWaiting, () => setWaiting([]));
  }, []);
  useEffect(() => {
    if (!hub) return undefined;
    read();
    const every = window.setInterval(() => { if (document.visibilityState === "visible") read(); }, 30000);
    return () => window.clearInterval(every);
  }, [read, hub]);
  const revoke = async (m: Machine) => {
    if (!(await confirm({ name: "machine.revoke", danger: true, yes: "Revoke", title: `Revoke the key of ${m.name}?`,
      body: `Its next push is refused; joining it again needs a new join line (Get started).` }))) return;
    try {
      await revokeMachine(m.name);
      logAction("machine.revoked", { name: m.name });
      setSaid(`Revoked ${m.name}.`);
      read();
    } catch (e) {
      setSaid((e as Error).message);
    }
  };
  const rename = async (m: Machine, to: string) => {
    try {
      await renameMachine(m.name, to);
      logAction("machine.renamed", {});
      setSaid(`Renamed ${m.name} to ${to}. Its key keeps working, and what it sent shows under the new name after the rescan.`);
      read();
      return true;
    } catch (e) {
      setSaid((e as Error).message);
      return false;
    }
  };
  if (!hub) return <Note><span data-state="not-hub">This page is for this machine only, so no other machine sends to it. To gather usage from several machines, run Skill Hall as a hub (skill-hall ui --host 0.0.0.0) and join each machine from its Get started.</span></Note>;
  return (
    <div className="space-y-3" data-machines={machines === undefined ? "loading" : machines === null ? "unknown" : String(machines.length)}>
      <Note>Each machine that joined sends its usage and its list of skills every 5 minutes with a key of its own. Rename keeps the key; Revoke stops it. To add a machine, make a join line in <a className="text-primary underline underline-offset-2" href={hashHref({ view: "settings", section: "start" })}>Get started</a>.</Note>
      {machines === undefined ? <Note>Reading the machines...</Note> : machines === null ? <Note>The machines could not be read.</Note>
        : machines.length === 0 ? <Note>No machine has joined yet: make a join line in Get started.</Note> : (
          <ul className="divide-y rounded-xl bg-muted/40">
            {machines.map((m) => <MachineRow key={m.name} m={m} admin={admin} only={onlyOn(m.name)} onRename={rename} onRevoke={revoke} onAdopt={(x) => void adoptAll(x)} onReceive={(x, on) => void receiveSkills(x, on)} />)}
          </ul>
        )}
      {waiting.length > 0 && (
        <div className="space-y-1 border-t pt-3" data-waiting={waiting.length}>
          <h3 className="sh-mono-label">Join lines waiting</h3>
          <ul className="text-sm">{waiting.map((w) => <li key={w.name}><strong>{w.name}</strong> <span className="text-xs text-muted-foreground">works for {Math.max(1, Math.ceil(w.seconds_left / 60))} more min, once</span></li>)}</ul>
          <Note className="text-xs">A line that is not used simply runs out; a new line for the same name ends the old one.</Note>
        </div>
      )}
      {asks.length > 0 && (
        <div className="space-y-1 border-t pt-3" data-adopt-asks={asks.length}>
          <h3 className="sh-mono-label">Skills asked for</h3>
          <ul className="divide-y text-sm">{[...asks].reverse().slice(0, 200).map((a) => (
            <li key={`${a.machine}/${a.skill}`} className="flex flex-wrap items-center gap-2 py-1.5">
              <Link to={{ view: "skill", name: a.skill }} className="font-semibold hover:underline">{a.skill}</Link>
              <span className="text-xs text-muted-foreground">from {a.machine}</span>
              <AdoptStateLine ask={a} />
            </li>
          ))}</ul>
        </div>
      )}
      <div className="space-y-2 border-t pt-3">
        <h3 className="sh-mono-label">What machines send</h3>
        <Facts rows={[["Usage and skill lists", "every 5 minutes, and at once when a machine joins"],
          ["Skill files", "only the skills an admin asks for, with the next push, after Gitleaks finds no secret; a machine opts out with skill-hall config set hub.send_skill_files false, there"],
          ["Snags (free text)", ctx.bundle.settings && ctx.bundle.settings.hub && ctx.bundle.settings.hub.send_snags ? "on, for this machine's own pushes (hub.send_snags)" : "off unless a machine turns it on: skill-hall config set hub.send_snags true, there"]]} />
        <CopyBlock text="skill-hall hub status" label="On a machine: what it sends, and how the last send went" name="hub-status" />
      </div>
      <p role="status" aria-live="polite" className="text-sm">{said}</p>
      {dialog}
    </div>
  );
}
