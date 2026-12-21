// The first run: the welcome on a page with no skills, the Get started steps (each ticks from real state, model.js
// startSteps), the welcome that says where the skills came from on a page that already has them, and each skill's
// origin. Hiding the steps or the welcome is kept per browser (localStorage); Settings > Get started shows both again.
// The page writes nothing new here: a step that needs a change opens the Add dialogs that exist, or shows the command.

import { type ReactNode, useEffect, useState } from "react";
import { Check, Sparkles } from "lucide-react";
import { logAction } from "@/components/workbench/log";
import { StateBadge } from "@/components/workbench/state-badge";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { listMachines, pairMachine, setMode, waitForJob, type Machine } from "../api";
import { AddSkill } from "./add-skill";
import { AddSource } from "./add-source";
import { type Any, Card, CopyBlock, Link, M, Note, useApp, When } from "./core";

export const HIDE_STEPS = "skill-hall:get-started-hidden";
export const WELCOMED = "skill-hall:welcomed";

function stored(key: string): boolean {
  try { return window.localStorage.getItem(key) === "1"; } catch { return false; }
}

function store(key: string, on: boolean): void {
  try {
    if (on) window.localStorage.setItem(key, "1");
    else window.localStorage.removeItem(key);
  } catch { /* storage can be blocked: the choice lasts this visit */ }
}

// The steps skipped in this browser, one stored flag each; one shared state, so the Overview and Settings agree.
const SKIPPED = "skill-hall:get-started-skipped:";
const skipListeners = new Set<() => void>();
export function useSkipped(ids: string[]): [string[], (id: string, on: boolean) => void] {
  const [, bump] = useState(0);
  useEffect(() => {
    const on = () => bump((n) => n + 1);
    skipListeners.add(on);
    return () => { skipListeners.delete(on); };
  }, []);
  const skipped = ids.filter((id) => stored(SKIPPED + id));
  return [skipped, (id: string, on: boolean) => { store(SKIPPED + id, on); skipListeners.forEach((f) => f()); }];
}

export function useFlag(key: string): [boolean, (on: boolean) => void] {
  const [on, setOn] = useState(() => stored(key));
  return [on, (v: boolean) => { store(key, v); setOn(v); }];
}

// The hub's machines, read live on a page behind the page password (a hub); null anywhere else or when unreadable.
// poll reads them again every few seconds while true (a join line is waiting), so a machine that joins shows here.
export function useMachines(poll = false): Machine[] | null | undefined {
  const { bundle } = useApp();
  const hub = M.servedOnNetwork(bundle) as boolean;
  const [machines, setMachines] = useState<Machine[] | null | undefined>(hub ? undefined : null);
  useEffect(() => {
    if (!hub) return;
    let live = true;
    const read = () => listMachines().then((m) => live && setMachines(m), () => live && setMachines(null));
    void read();
    if (!poll) return () => { live = false; };
    const every = window.setInterval(() => { if (document.visibilityState === "visible") void read(); }, 4000);
    return () => { live = false; window.clearInterval(every); };
  }, [hub, poll]);
  return machines;
}

export function useSteps() {
  const { catalog, bundle } = useApp();
  // Until a machine has joined, read the hub's machines every few seconds, so the step ticks when one does.
  const [waiting, setWaiting] = useState(true);
  const machines = useMachines(waiting);
  const anyJoined = (machines || []).some((m) => m.last_seen || m.last_push);
  useEffect(() => { if (anyJoined) setWaiting(false); }, [anyJoined]);
  const [skipped, setSkipped] = useSkipped(["skills", "more", "usage", "machines", "see"]);
  const steps = M.startSteps(catalog, bundle.settings, machines, bundle.measures, skipped);
  return { steps, machines, finished: M.startFinished(steps) as boolean, next: M.startNext(steps), setSkipped };
}

// Well-known public skills to start with, each checked before it is added. Anthropic's own collection: open
// source, kept up to date, and each one a folder with a SKILL.md, which is what Add takes.
const COLLECTION = "https://github.com/anthropics/skills";
export const STARTER_SKILLS: { name: string; what: string }[] = [
  { name: "skill-creator", what: "Make and improve your own skills" },
  { name: "mcp-builder", what: "Build MCP servers" },
  { name: "webapp-testing", what: "Test web apps with Playwright" },
  { name: "frontend-design", what: "Distinctive front-end design" },
  { name: "pdf", what: "Read, fill and make PDFs" },
  { name: "docx", what: "Word documents" },
  { name: "xlsx", what: "Spreadsheets" },
  { name: "pptx", what: "Slide decks" },
];

/** A short list of well-known skills, each one Add away: Add opens the check, with its files, first. */
export function FindSkills() {
  const { idx } = useApp();
  const have = new Set(M.skillsWithFiles(idx).map((s: Any) => s.name)); // a machine's own skill can still be added here
  return (
    <div data-part="find-skills" className="space-y-2">
      <p className="text-xs text-muted-foreground">Start with a few well-known skills from Anthropic&apos;s open collection:</p>
      <ul className="divide-y divide-border rounded-lg ring-1 ring-border">
        {STARTER_SKILLS.map((s) => (
          <li key={s.name} data-skill={s.name} className="flex items-center gap-3 px-3 py-2">
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{s.name}</span>
              <span className="block text-xs text-muted-foreground">{s.what}</span>
            </span>
            {have.has(s.name)
              ? <StateBadge tone="positive" label="added" icon={Check} />
              : <AddSkill variant="outline" size="sm" label="Add" title={`Add ${s.name}`}
                  link={`${COLLECTION}/tree/main/skills/${s.name}`} />}
          </li>
        ))}
      </ul>
      <a href={COLLECTION} target="_blank" rel="noreferrer" className="text-xs underline">Browse the whole collection on GitHub</a>
    </div>
  );
}

/** On a hub: name a machine, make a one-time join line for it, and see it join. An admin's action (a pairing code). */
export function JoinMachine() {
  // Empty, with an example as the placeholder: a prefilled name was typed after rather than replaced ("laptopdesk").
  const [name, setName] = useState("");
  const [made, setMade] = useState<{ name: string; code: string; at: string; replaces: boolean } | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [seen, setSeen] = useState(false);
  const [receive, setReceive] = useState(true);
  const machines = useMachines(made !== null && !seen);
  // Joined: a check-in by that name after this code was made (both times written by the hub, so they compare).
  const joined = made ? (machines || []).find((m) => m.name === made.name && (m.last_seen || "") >= made.at) : undefined;
  useEffect(() => { if (joined) setSeen(true); }, [joined]);
  const wanted = M.machineName(name);
  const known = (machines || []).some((m) => m.name === wanted);
  const make = async () => {
    setBusy(true); setError("");
    try {
      const r = await pairMachine(wanted, receive);
      logAction("machine.pair", {});
      setSeen(false);
      setMade({ name: wanted, code: r.code, at: r.made, replaces: r.replaces });
    } catch (e) {
      setError(e instanceof Error ? e.message : "No join line was made.");
    } finally {
      setBusy(false);
    }
  };
  const line = made ? M.joinLine(window.location.origin, made.code) : null;
  return (
    <div data-part="join-machine" className="space-y-3">
      <p>Name the machine, make its join line, and paste the line in a terminal there. It installs Skill Hall if the
        machine has none, then joins this hub with a one-time code: no key to copy.</p>
      <form className="flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); void make(); }}>
        <label className="grid gap-1 text-xs text-muted-foreground">Machine name
          <Input name="machine-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="off"
            placeholder="such as laptop or build-box"
            spellCheck={false} className="w-56" required pattern="[a-z0-9][a-z0-9.\-]{0,62}" />
        </label>
        <Button type="submit" disabled={busy || !wanted} data-action="make-join-line">
          {made ? "Make a new join line" : "Make a join line"}</Button>
        <label className="flex basis-full items-center gap-2 text-xs text-muted-foreground">
          <input type="checkbox" name="receive-skills" checked={receive} onChange={(e) => setReceive(e.target.checked)} className="size-4 accent-primary" />
          It keeps a copy of this hub's skills and links them into its agent tools (never over a skill it has)
        </label>
      </form>
      {known && !made && <p className="text-xs text-muted-foreground" data-join="known">A machine named <b>{wanted}</b> is already joined: a join line for it gives it a new key, and its old key stops working once the line is used.</p>}
      {error && <p role="alert" className="text-sm text-[var(--wb-s-red,var(--destructive))]">{error}</p>}
      {made && line && !joined && (
        <>
          <CopyBlock text={line} label={`Join ${made.name} to this hub`} name="start-join-line" />
          <p className="text-xs text-muted-foreground" data-join="waiting">Works once, for 10 minutes, on Linux, macOS or WSL on Windows, with no sudo: it gets uv, which brings its own Python, if the machine has none. From then on the machine sends its usage every 5 minutes, and Claude Code there records which skills run. Waiting for <b>{made.name}</b> to join&#8230;</p>
        </>
      )}
      {joined && <p data-join="joined" className="text-sm"><StateBadge tone="positive" label="joined" icon={Check} /> <b>{joined.name}</b> joined this hub. To send which skills run there, run <code>skill-hall hub push --every 300</code> on it.</p>}
      <p className="text-xs text-muted-foreground">Ticks when a machine joins.</p>
    </div>
  );
}

/** Where the scan looked for skills on this machine, each folder with what it held, and how to add one. */
export function ScanFolders() {
  const { idx } = useApp();
  const { folders, config } = M.searchedFolders(idx.catalog);
  return (
    <div data-state="no-skills" className="space-y-3 text-sm">
      <p>skill-hall looked in {M.countOf(folders.length, "folder")} and found no SKILL.md. Add the folder where your skills
        live; the scan then runs again.</p>
      <ul aria-label="Where the scan looked" className="space-y-1">
        {folders.map((f: Any) => <li key={f.path}><code className="sh-code">{f.path}</code> <span className="text-muted-foreground">{f.what}</span></li>)}
        <li data-config="line"><code className="sh-code">{config.path}</code> <span className="text-muted-foreground">{config.what}</span></li>
      </ul>
      <div className="flex flex-wrap gap-2"><AddSource label="Add your skills folder" /><AddSkill variant="outline" /></div>
      <p>Or add to <code className="sh-code">{config.path}</code>, with your own folder:</p>
      <CopyBlock text={M.SOURCE_SNIPPET} label="The lines to add" name="sources" />
    </div>
  );
}

/** Get started's first question: a hub for several machines, or just this machine. The answer (an admin's) goes in
 *  the configuration file, so every browser gets the same guide; a rescan brings it to the page. */
export function ChooseMode({ onDone }: { onDone?: () => void }) {
  const { bundle } = useApp();
  const current = M.startMode(bundle.settings);
  const suggested = M.suggestedMode(bundle);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const choose = async (role: "hub" | "local") => {
    setBusy(true); setError("");
    try {
      const r = await setMode(role);
      logAction("start.mode", { mode: role });
      await waitForJob(r.job);
      onDone?.();
      window.location.reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "It was not kept.");
      setBusy(false);
    }
  };
  const choice = (role: "hub" | "local", title: string, what: string, note: string) => (
    <button type="button" data-mode={role} disabled={busy} aria-pressed={current === role} onClick={() => void choose(role)}
      className={cn("block rounded-xl bg-background p-4 text-left ring-1 ring-border hover:ring-primary focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-60",
        (current ?? suggested) === role && "ring-2 ring-primary")}>
      <span className="block text-base font-semibold">{title}</span>
      <span className="mt-1 block text-sm">{what}</span>
      <span className="mt-2 block text-xs text-muted-foreground">{note}</span>
    </button>
  );
  return (
    <div data-part="choose-mode" className="space-y-3">
      <p className="font-semibold">How will you use this Skill Hall?</p>
      <p className="text-sm text-muted-foreground">This picks the steps below. You can change it later in Settings, Get started.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {choice("hub", "A hub for several machines", "Your laptops and servers send which skills their agents run to this page; keep a shared set of skills here for them.",
          suggested === "hub" ? "Suggested: this page is open on the network." : "Other machines join it with one line each.")}
        {choice("local", "Just this machine", "Find the skills in this machine's folders, add more, and see which ones your agents run.",
          suggested === "local" ? "Suggested: this page is for this machine's own browser." : "Its own scan of ~/.claude/skills and the other agent folders.")}
      </div>
      {error && <p role="alert" className="text-sm text-[var(--wb-s-red,var(--destructive))]">{error}</p>}
    </div>
  );
}

function StepBody({ id, hub, role }: { id: string; hub: boolean; role: string | null }) {
  if (id === "skills" && role === "local") return (
    <>
      <ScanFolders />
      <p className="text-xs text-muted-foreground">Ticks when the scan finds a skill. With no source yet, the first skill you add goes into a new ~/skills folder.</p>
    </>
  );
  if (id === "more") return (
    <>
      <FindSkills />
      <div><AddSkill variant="outline" label="Add from a link or file" /></div>
      <p className="text-xs text-muted-foreground">Ticks when a skill is added on this page.</p>
    </>
  );
  if (id === "skills" && role === "hub") return (
    <>
      <p>Machines that joined bring their own skills: the Overview lists them under Skills on joined machines. Keep a
        shared copy here of any you want every machine to have, or start with a few well-known ones.</p>
      <FindSkills />
      <div className="flex flex-wrap gap-2"><AddSkill variant="outline" label="Add from a link or file" /><AddSource variant="outline" label="Add a source folder" /></div>
      <p className="text-xs text-muted-foreground">Ticks when this hub has a skill.</p>
    </>
  );
  if (id === "see" && role === "hub") return (
    <>
      <p>Each joined machine sends which skills its agents run every 5 minutes; its join line set that up, and turned on
        Claude Code's usage hook there. Runs show on the Overview, and on Skills and Trends for the skills kept here.</p>
      <p>For another agent tool on a machine, this prints what to add there:</p>
      <CopyBlock text="skill-hall usage install codex" label="The usage hook for another agent tool" name="start-usage-hub" />
      <p className="text-xs text-muted-foreground">Ticks when the first run arrives.</p>
    </>
  );
  if (id === "skills") return (
    <>
      <FindSkills />
      <p>Or paste any GitHub link, upload a SKILL.md or a .zip of a skill folder, or add a folder you keep skills in (a git
        library you cloned) as a source. Skill Hall reads skills where they live; it never moves them. With no source
        yet, the first skill you add goes into a new ~/skills folder, which becomes your first source.</p>
      <div className="flex flex-wrap gap-2"><AddSkill /><AddSource variant="outline" label="Add a source folder" /></div>
      <p className="text-xs text-muted-foreground">Ticks when the scan finds a skill.</p>
    </>
  );
  if (id === "usage") return (
    <>
      <p>Install the usage hook in each agent tool you use. It records the skill's name and how the turn ended, never
        your prompts, arguments or files.</p>
      <CopyBlock text="skill-hall usage install claude-code" label="Install the usage hook for Claude Code" name="start-usage" />
      <p className="text-xs text-muted-foreground">Other agent tools: codex, gemini, copilot, opencode, antigravity. Ticks when the first run is recorded.</p>
    </>
  );
  if (id === "machines") return hub ? <JoinMachine /> : (
    <>
      <p>To see usage from several machines in one place, run one Skill Hall as a hub (skill-hall ui --host 0.0.0.0) and join it from each machine.</p>
      <CopyBlock text={M.joinCommand(null)} label="Join a hub" name="start-join" />
      <p className="text-xs text-muted-foreground">Joining also keeps this machine sending every 5 minutes. Ticks when this machine has joined a hub.</p>
    </>
  );
  return (
    <>
      <p>Each skill shows where it came from, which agent tools load it, its runs and whether it helps.</p>
      <div><Link to={{ view: "skills" }} className="inline-flex h-9 items-center rounded-full px-4 text-sm font-semibold ring-1 ring-border hover:ring-primary">Open Skills</Link></div>
      <p className="text-xs text-muted-foreground">Ticks once a skill has a run.</p>
    </>
  );
}

/** The Get started steps. place "overview" offers Hide; "settings" always shows them and offers to show them again. */
export function GetStarted({ place }: { place: "overview" | "settings" }) {
  const { steps, finished, next, setSkipped } = useSteps();
  const { bundle } = useApp();
  const [hidden, setHidden] = useFlag(HIDE_STEPS);
  const [open, setOpen] = useState<string | null>(null);
  const [changing, setChanging] = useState(false);
  const doneCount = steps.filter((s: Any) => s.done || s.skipped).length;
  const hub = M.servedOnNetwork(bundle) as boolean;
  const role = M.startMode(bundle.settings) as string | null;
  const nextAt = next ? steps.findIndex((s: Any) => s.id === next.id) : -1;
  if (place === "overview" && hidden) return null;
  if (bundle.settings && (role === null || changing)) return (
    <Card id="get-started" title="Get started" actions={changing ? (
      <button type="button" onClick={() => setChanging(false)} className="h-8 rounded-full px-3 text-sm font-medium text-primary hover:bg-muted">Keep it as it is</button>
    ) : null}>
      <ChooseMode />
    </Card>
  );
  return (
    <Card id="get-started" title="Get started" eyebrow={`${doneCount} of ${steps.length} done${role === "hub" ? " · a hub" : role === "local" ? " · just this machine" : ""}`}
      actions={place === "overview" ? (
        <>
          {role && <button type="button" data-start="change" onClick={() => setChanging(true)}
            className="h-8 rounded-full px-3 text-sm font-medium text-primary hover:bg-muted">Change</button>}
          <button type="button" data-start="hide" onClick={() => { logAction("start.hide"); setHidden(true); }}
            className="h-8 rounded-full px-3 text-sm font-medium text-primary hover:bg-muted">Hide</button>
        </>
      ) : hidden ? (
        <button type="button" data-start="show" onClick={() => { logAction("start.show"); setHidden(false); }}
          className="h-8 rounded-full px-3 text-sm font-medium text-primary hover:bg-muted">Show on the Overview again</button>
      ) : null}>
      <div data-start-done={doneCount} data-start-finished={finished ? "yes" : "no"}>
        <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label="Get started" aria-valuemin={0}
          aria-valuemax={steps.length} aria-valuenow={doneCount}>
          <span className="block h-full rounded-full bg-primary" style={{ width: `${(doneCount / steps.length) * 100}%` }} />
        </div>
        <ol className="space-y-2">
          {steps.map((s: Any, n: number) => {
            const shown = open === s.id || (open === null && next && next.id === s.id && !s.done && !s.skipped);
            const later = role !== null && !s.done && !s.skipped && nextAt >= 0 && n > nextAt && !shown;  // one step at a time
            return (
              <li key={s.id} data-step={s.id} data-done={s.done ? "yes" : s.skipped ? "skipped" : "no"} data-later={later ? "yes" : "no"}
                className={cn("rounded-xl bg-muted/40 p-4 ring-1 ring-border", shown && !s.done && "ring-primary", later && "bg-transparent")}>
                <button type="button" aria-expanded={shown} onClick={() => setOpen(shown ? "" : s.id)}
                  className="flex w-full items-center gap-3 text-left">
                  <span aria-hidden className={cn("grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold ring-2",
                    s.done ? "bg-helps-bg text-helps ring-helps" : "text-muted-foreground ring-border")}>
                    {s.done ? <Check className="size-4" /> : s.skipped ? "–" : n + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="font-semibold">{s.title}</span>
                    {s.optional && <span className="ml-2 text-xs text-muted-foreground">optional</span>}
                    {s.detail && <span className="block text-xs text-muted-foreground">{s.detail}</span>}
                  </span>
                  {s.done && <StateBadge tone="positive" label="done" icon={Check} />}
                  {s.skipped && <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">skipped</span>}
                </button>
                {shown && (
                  <div className="mt-3 space-y-3 pl-10 text-sm">
                    <StepBody id={s.id} hub={hub} role={role} />
                    {!s.done && (
                      <div className="flex flex-wrap gap-2 border-t pt-3">
                        {s.skipped ? (
                          <button type="button" data-step-action="unskip" onClick={() => { logAction("start.unskip", { id: s.id }); setSkipped(s.id, false); }}
                            className="h-8 rounded-full px-3 text-sm font-medium text-primary hover:bg-muted">Undo skip</button>
                        ) : (
                          <button type="button" data-step-action="skip" onClick={() => { logAction("start.skip", { id: s.id }); setSkipped(s.id, true); setOpen(null); }}
                            className="h-8 rounded-full px-3 text-sm font-medium text-muted-foreground ring-1 ring-border hover:text-foreground">Skip this step</button>
                        )}
                        {n > 0 && (
                          <button type="button" data-step-action="back" onClick={() => setOpen(steps[n - 1].id)}
                            className="h-8 rounded-full px-3 text-sm font-medium text-muted-foreground hover:bg-muted">Back</button>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
        {place === "overview" && <p className="mt-3 text-xs text-muted-foreground">Hidden guides come back from <Link to={{ view: "settings", section: "start" }}>Settings, Get started</Link>.</p>}
      </div>
    </Card>
  );
}

/** The welcome on a page that has found no skill yet. */
export function Welcome() {
  // Whoever saw this page empty knows where its skills will come from: the "already has skills" welcome is not for them.
  useEffect(() => store(WELCOMED, true), []);
  return (
    <section data-state="welcome" aria-labelledby="welcome-head" className="sh-card wb-enter space-y-3 p-6">
      <StateBadge tone="info" label="First run" icon={Sparkles} />
      <h2 id="welcome-head" className="font-display text-2xl font-bold tracking-tight">Welcome to Skill Hall</h2>
      <p className="max-w-2xl text-base text-muted-foreground">See every agent skill on your machines, which ones your agents actually use, and whether each one makes answers better.</p>
      <p className="text-sm text-muted-foreground">Nothing is here yet. The steps below get you going; each one ticks off by itself when it is done.</p>
    </section>
  );
}

function groupLine(g: Any, hub: boolean): { who: string; how: string } {
  const here = hub ? "this hub" : "this machine";
  if (g.kind === "from") return { who: g.machine || "another machine", how: g.hows.join("; ") || "copied here" };
  if (g.kind === "added") return { who: "Added on this page", how: "from a GitHub link or an upload" };
  if (g.kind === "source") return { who: `Folders on ${here}`, how: "a source in the configuration file" };
  return { who: `Agent tool folders on ${here}`, how: "where an agent tool looks for skills" };
}

/** On a page that already has skills, once per browser: where they came from, grouped by machine and kind. */
export function OriginWelcome({ force = false }: { force?: boolean }) {
  const { idx, bundle, catalog } = useApp();
  const [welcomed, setWelcomed] = useFlag(WELCOMED);
  const { steps } = useSteps();
  if (!bundle.settings || M.skillsWithFiles(idx).length === 0 || (welcomed && !force)) return null;
  const groups = M.originGroups(idx, bundle.settings);
  const hub = M.servedOnNetwork(bundle) as boolean;
  const total = M.skillsWithFiles(idx).length;
  const machines = groups.filter((g: Any) => g.kind === "from" && g.machine);
  const doneCount = steps.filter((s: Any) => s.done).length;
  const lead = machines.length === 1
    ? `${M.countOf(machines[0].skills, "skill")} ${machines[0].skills === 1 ? "comes" : "come"} from ${machines[0].machine}${machines[0].hows.length ? ` (${machines[0].hows.join("; ")})` : ""}; this page reads those folders like any other source.`
    : machines.length > 1 ? `They come from ${machines.map((g: Any) => g.machine).join(", ")} and the folders below.`
      : `They are read from the folders below on ${hub ? "this hub" : "this machine"}.`;
  return (
    <section data-state="origin-welcome" aria-labelledby="origin-head" className="sh-card wb-enter space-y-3 border-l-4 border-l-primary p-5">
      <div className="flex flex-wrap items-center gap-2">
        <StateBadge tone="info" label={force ? "Where the skills came from" : "First visit from this browser"} />
        <span className="flex-1" />
        {!force && <button type="button" data-welcome="dismiss" onClick={() => { logAction("welcome.dismiss"); setWelcomed(true); }}
          className="h-8 rounded-full px-3 text-sm font-semibold text-primary hover:bg-muted">Got it</button>}
      </div>
      <h2 id="origin-head" className="font-display text-lg font-bold tracking-tight">{`This ${hub ? "hub" : "page"} already has ${M.countOf(total, "skill")}. Here is where they came from.`}</h2>
      <p className="text-sm">{lead}</p>
      <div className="overflow-x-auto">
        <table className="w-full text-sm" data-origins={groups.length}>
          <thead><tr className="text-left text-xs text-muted-foreground">
            <th className="py-1 pr-3 font-medium">From</th><th className="py-1 pr-3 font-medium">How it gets here</th><th className="py-1 text-right font-medium">Skills</th>
          </tr></thead>
          <tbody>
            {groups.map((g: Any) => {
              const line = groupLine(g, hub);
              return (
                <tr key={g.key} data-origin={g.kind} className="border-t align-top">
                  <td className="py-2 pr-3"><strong>{line.who}</strong>
                    {g.folders.length > 0 && <span className="block break-all font-mono text-xs text-muted-foreground">{g.folders.slice(0, 3).join(", ")}{g.folders.length > 3 ? `, and ${g.folders.length - 3} more` : ""}</span>}</td>
                  <td className="py-2 pr-3">{line.how}</td>
                  <td className="wb-num py-2 text-right font-mono">{g.skills}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <Link to={{ view: "skills" }} className="inline-flex h-9 items-center rounded-full bg-primary px-4 font-semibold text-primary-foreground hover:bg-primary/90">See the skills</Link>
        <Link to={{ view: "settings", section: "sources" }}>Sources in Settings</Link>
        <span className="flex-1" />
        <span className="text-muted-foreground">{doneCount} of {steps.length} setup steps done · <Link to={{ view: "settings", section: "start" }}>Get started</Link></span>
      </div>
      {machines.length === 0 && groups.some((g: Any) => g.kind === "source") && (
        <Note className="text-xs">A folder that is copied here from another machine can say so: add a from: note to its source in the configuration file (machine, path, how), and this table names the machine.</Note>
      )}
    </section>
  );
}

/** The skill page's "Where it came from". */
export function OriginCard({ skill }: { skill: Any }) {
  const { idx, bundle } = useApp();
  const o = M.skillOrigin(idx, bundle.settings, skill);
  if (!o) return null;
  const g = o.origin || {};
  const rows: Array<[string, ReactNode]> = [["Folder", <code className="sh-code break-all">{o.path}</code>]];
  if (o.kind === "from") {
    if (o.machine || o.there) rows.push(["Copied from", <>{o.machine && <strong>{o.machine}</strong>}{o.machine && o.there ? ", " : ""}{o.there && <code className="sh-code break-all">{o.there}</code>}</>]);
    if (o.how) rows.push(["How", o.how]);
    rows.push(["Edit it", o.machine ? `on ${o.machine}, not here: the next copy replaces this one` : "where it is copied from"]);
  } else if (o.kind === "added") {
    rows.push(["Added", o.at ? <When iso={o.at} /> : "on this page"]);
    if (g.kind === "machine") rows.push(["Copied from", <><strong>{g.machine}</strong>{g.folder ? <>, its folder <code className="sh-code">{g.folder}</code></> : null}{g.variant ? <> at version <code className="sh-code">{String(g.variant).replace(/^sha256:/, "").slice(0, 12)}</code></> : null}</>]);
    else if (g.kind === "github") rows.push(["From", <>github.com/{g.repo}{g.path ? `/${g.path}` : ""}{g.commit ? <> at <code className="sh-code">{String(g.commit).slice(0, 7)}</code></> : null}</>]);
    else if (g.file) rows.push(["From", `an upload, ${g.file}`]);
  } else if (o.kind === "tool") {
    rows.push(["Found by", `${(o.tools || []).map((t: string) => M.toolName(idx, t)).join(", ") || "an agent tool"}, in its own folder`]);
  }
  if (o.source) rows.push(["Source", <>{o.source}{o.sourceIndex ? ` (source ${o.sourceIndex} in the configuration file)` : ""}</>]);
  return (
    <Card title="Where it came from" id="origin">
      <div data-origin-kind={o.kind} className="space-y-3 text-sm">
        <dl className="grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-[minmax(8rem,max-content)_1fr]">
          {rows.map(([k, v]) => <div key={k} className="contents"><dt className="font-mono text-xs text-muted-foreground sm:pt-0.5">{k}</dt><dd className="min-w-0 break-words">{v}</dd></div>)}
        </dl>
        {o.kind === "source" && <Note className="text-xs">A folder on this machine. If it is copied here from somewhere else, a from: note on its source in the configuration file says where.</Note>}
      </div>
    </Card>
  );
}
