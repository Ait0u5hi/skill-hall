// The first run: the welcome on a page with no skills, the Get started steps (each ticks from real state, model.js
// startSteps), the welcome that says where the skills came from on a page that already has them, and each skill's
// origin. Hiding the steps or the welcome is kept per browser (localStorage); Settings > Get started shows both again.
// The page writes nothing new here: a step that needs a change opens the Add dialogs that exist, or shows the command.

import { type ReactNode, useEffect, useState } from "react";
import { Check, Sparkles } from "lucide-react";
import { logAction } from "@/components/workbench/log";
import { StateBadge } from "@/components/workbench/state-badge";
import { cn } from "@/lib/utils";
import { listMachines, type Machine } from "../api";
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

export function useFlag(key: string): [boolean, (on: boolean) => void] {
  const [on, setOn] = useState(() => stored(key));
  return [on, (v: boolean) => { store(key, v); setOn(v); }];
}

// The hub's machines, read live on a page behind the page password (a hub); null anywhere else or when unreadable.
export function useMachines(): Machine[] | null | undefined {
  const { bundle } = useApp();
  const hub = bundle.signin === true;
  const [machines, setMachines] = useState<Machine[] | null | undefined>(hub ? undefined : null);
  useEffect(() => {
    if (!hub) return;
    let live = true;
    listMachines().then((m) => live && setMachines(m), () => live && setMachines(null));
    return () => { live = false; };
  }, [hub]);
  return machines;
}

export function useSteps() {
  const { catalog, bundle } = useApp();
  const machines = useMachines();
  const steps = M.startSteps(catalog, bundle.settings, machines, bundle.measures);
  return { steps, machines, finished: M.startFinished(steps) as boolean, next: M.startNext(steps) };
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
  const { catalog } = useApp();
  const have = new Set((catalog.skills ?? []).map((s: Any) => s.name));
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

function StepBody({ id, hub }: { id: string; hub: boolean }) {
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
  if (id === "machines") return hub ? (
    <>
      <p>This page is a hub: other machines can send their usage here. Make a key here for each machine, then join from that machine (it asks for the key).</p>
      <p className="text-xs text-muted-foreground">Here, on the hub:</p>
      <CopyBlock text="skill-hall hub keys add laptop" label="Make a key for a machine" name="start-key" />
      <p className="text-xs text-muted-foreground">On the other machine:</p>
      <CopyBlock text={M.joinCommand(window.location.origin)} label="Join this hub" name="start-join" />
      <p className="text-xs text-muted-foreground">Ticks when a machine sends usage for the first time.</p>
    </>
  ) : (
    <>
      <p>To see usage from several machines in one place, run one Skill Hall as a hub (skill-hall ui --host 0.0.0.0) and join it from each machine.</p>
      <CopyBlock text={M.joinCommand(null)} label="Join a hub" name="start-join" />
      <p className="text-xs text-muted-foreground">Ticks when this machine has joined a hub.</p>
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
  const { steps, finished, next } = useSteps();
  const { bundle } = useApp();
  const [hidden, setHidden] = useFlag(HIDE_STEPS);
  const [open, setOpen] = useState<string | null>(null);
  const doneCount = steps.filter((s: Any) => s.done).length;
  const hub = bundle.signin === true;
  if (place === "overview" && hidden) return null;
  return (
    <Card id="get-started" title="Get started" eyebrow={`${doneCount} of ${steps.length} done`}
      actions={place === "overview" ? (
        <button type="button" data-start="hide" onClick={() => { logAction("start.hide"); setHidden(true); }}
          className="h-8 rounded-full px-3 text-sm font-medium text-primary hover:bg-muted">Hide</button>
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
            const shown = open === s.id || (open === null && next && next.id === s.id && !s.done);
            return (
              <li key={s.id} data-step={s.id} data-done={s.done ? "yes" : "no"}
                className={cn("rounded-xl bg-muted/40 p-4 ring-1 ring-border", shown && !s.done && "ring-primary")}>
                <button type="button" aria-expanded={shown} onClick={() => setOpen(shown ? "" : s.id)}
                  className="flex w-full items-center gap-3 text-left">
                  <span aria-hidden className={cn("grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold ring-2",
                    s.done ? "bg-helps-bg text-helps ring-helps" : "text-muted-foreground ring-border")}>
                    {s.done ? <Check className="size-4" /> : n + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="font-semibold">{s.title}</span>
                    {s.optional && <span className="ml-2 text-xs text-muted-foreground">optional</span>}
                    {s.detail && <span className="block text-xs text-muted-foreground">{s.detail}</span>}
                  </span>
                  {s.done && <StateBadge tone="positive" label="done" icon={Check} />}
                </button>
                {shown && <div className="mt-3 space-y-3 pl-10 text-sm">{<StepBody id={s.id} hub={hub} />}</div>}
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
  if (!bundle.settings || catalog.skills.length === 0 || (welcomed && !force)) return null;
  const groups = M.originGroups(idx, bundle.settings);
  const hub = bundle.signin === true;
  const total = catalog.skills.length;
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
    if (g.kind === "github") rows.push(["From", <>github.com/{g.repo}{g.path ? `/${g.path}` : ""}{g.commit ? <> at <code className="sh-code">{String(g.commit).slice(0, 7)}</code></> : null}</>]);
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
