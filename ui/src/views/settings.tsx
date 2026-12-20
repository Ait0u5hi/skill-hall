// Settings: what the configuration file says, a section at a time (sections on the left, rows on the right). Every
// change to the file is shown as the lines or the `skill-hall config` command to make it, with Copy. The page writes
// the file in one place: Add a source (app/add-source.tsx), after a check of the folder. The other changes made from
// here are an admin's: revoking a hub machine's key, and the accounts (views/accounts.tsx), each after a confirm.

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { FileCog } from "lucide-react";
import { useConfirm } from "@/components/workbench/confirm";
import { logAction } from "@/components/workbench/log";
import { cn } from "@/lib/utils";
import { listMachines, type Machine, revokeMachine } from "../api";
import { AddSource } from "../app/add-source";
import { AccountsSection } from "./accounts";
import { Page } from "../app/page";
import { type Any, Card, Chip, CopyBlock, Facts, hashHref, M, Note, useApp } from "../app/core";
import { ChooseMode, GetStarted, OriginWelcome, useFlag, WELCOMED } from "../app/get-started";

const TOOL_NAMES: Record<string, string> = { "claude-code": "Claude Code", codex: "Codex", pi: "Pi", zed: "Zed", opencode: "OpenCode", antigravity: "Antigravity", copilot: "GitHub Copilot" };
const LAYOUT_WORDS: Record<string, string> = { flat: "flat: <name>/SKILL.md", tiers: "tiers: <tier>/<name>/SKILL.md" };

function Change({ summary, text }: { summary: string; text: string }) {
  return (
    <details className="mt-2">
      <summary className="cursor-pointer text-xs font-medium text-primary" onClick={() => logAction("settings.change.open", { summary })}>{summary}</summary>
      <div className="mt-2"><CopyBlock text={text} label={summary} name="config-change" /></div>
    </details>
  );
}

function Block({ title, text, help }: { title: string; text: string; help?: string }) {
  return (
    <div className="space-y-2 border-t pt-4">
      <h3 className="sh-mono-label">{title}</h3>
      {help && <Note className="text-xs">{help}</Note>}
      <CopyBlock text={text} label={title} name="config" />
    </div>
  );
}

function Row({ children, data }: { children: ReactNode; data?: Record<string, string> }) {
  return <li className="rounded-xl bg-muted/40 p-4" {...Object.fromEntries(Object.entries(data || {}).map(([k, v]) => [`data-${k}`, v]))}>{children}</li>;
}

function gitWords(git: Any) {
  if (!git) return "not in a git repository";
  const state = git.dirty === true ? "uncommitted changes" : git.dirty === false ? "no uncommitted changes" : "status unknown";
  return git.head ? `commit ${git.head.slice(0, 12)}, ${state}` : `no commits, ${state}`;
}

function Sources({ s }: { s: Any }) {
  const ctx = useApp();
  const found = ctx.idx.catalog.sources;
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Note>The skills folders you maintain, in order of precedence: where two hold a skill of the same name, the copy in the earlier one is the reference.</Note>
        <AddSource />
      </div>
      {s.sources.length === 0 ? <Note><span data-state="no-sources">The file lists no source; only the agent tools' folders are read.</span></Note> : (
        <ol aria-label="Sources" className="space-y-2">
          {s.sources.map((entry: Any, i: number) => {
            const scan = found.find((f: Any) => f.index === i + 1) || null;
            return (
              <Row key={i} data={{ source: String(i + 1) }}>
                <div className="flex flex-wrap items-center gap-2"><span className="font-mono text-xs text-muted-foreground">{i + 1}.</span><code className="sh-code">{entry.path}</code>
                  {scan && scan.exists === false && <Chip className="bg-hurts-bg text-hurts">not found</Chip>}</div>
                <p className="mt-1 text-xs text-muted-foreground">Layout {LAYOUT_WORDS[entry.layout] || entry.layout}{scan ? ` · ${M.countOf(scan.skills || 0, "skill")} · ${gitWords(scan.git)}` : ""}</p>
                <Change summary={`Remove source ${i + 1}: copy the change`} text={M.sourcesYaml(s.sources, i)} />
              </Row>
            );
          })}
        </ol>
      )}
      <Block title="In the file" text={M.sourcesYaml(s.sources)} />
      <Block title="Or add one in the file" text={M.sourcesYaml([...s.sources, { path: "~/your/skills", layout: "flat" }])} help="Replace the last line with your folder; layout: tiers for <tier>/<name>/SKILL.md." />
    </>
  );
}

function Ignore({ s }: { s: Any }) {
  return (
    <>
      <Note>Patterns left out of every copy's content hash, on top of git's own ignore rules. A pattern ending in / is a folder name at any depth.</Note>
      {s.ignore.length === 0 ? <Note><span data-state="no-ignore">The file adds no pattern.</span></Note> : (
        <ul aria-label="Ignore patterns" className="space-y-2">
          {s.ignore.map((p: string, i: number) => <Row key={p}><code className="sh-code">{p}</code><Change summary={`Remove ${p}: copy the change`} text={M.ignoreYaml(s.ignore, i)} /></Row>)}
        </ul>
      )}
      <Block title="In the file" text={M.ignoreYaml(s.ignore)} />
      <Block title="Add a pattern" text={M.ignoreYaml([...s.ignore, "*.tmp"])} help="Replace the last line with your pattern." />
    </>
  );
}

function Forks({ s }: { s: Any }) {
  return (
    <>
      <Note>Copies meant to differ from the reference, registered by location with the reason.</Note>
      {s.known_forks.length === 0 ? <Note><span data-state="no-forks">The file registers no fork.</span></Note> : (
        <ul aria-label="Known forks" className="space-y-2">
          {s.known_forks.map((f: Any, i: number) => (
            <Row key={f.path}><code className="sh-code">{f.path}</code><p className="mt-1 text-sm">{f.reason}</p>
              <Change summary="Remove this fork: copy the change" text={M.forksYaml(s.known_forks, i)} /></Row>
          ))}
        </ul>
      )}
      <Block title="In the file" text={M.forksYaml(s.known_forks)} />
      <Block title="Register a fork" text={M.forksYaml([...s.known_forks, { path: "~/path/to/the/copy", reason: "why it differs" }])} help="Replace the last entry with the copy's folder and why it is meant to differ." />
    </>
  );
}

function Agents({ s }: { s: Any }) {
  const ctx = useApp();
  return (
    <>
      <Note>Each agent tool is read at its documented folders unless the file turns it off or replaces its folders.</Note>
      <ul aria-label="Agent tools" className="space-y-2">
        {Object.keys(s.agents).map((id) => {
          const a = s.agents[id];
          const tool = ctx.idx.tools.get(id);
          return (
            <Row key={id} data={{ agent: id }}>
              <div className="flex items-center gap-2"><strong>{tool ? tool.name : TOOL_NAMES[id] || M.toolName(ctx.idx, id)}</strong>
                <Chip className={a.enabled ? "bg-helps-bg text-helps" : ""}>{a.enabled ? "on" : "off"}</Chip></div>
              <p className="mt-1 text-xs text-muted-foreground">{a.enabled ? (Array.isArray(a.folders) ? `Folders from the file: ${a.folders.join(", ") || "none"}`
                : tool ? `Documented folders: ${M.countOf(tool.folders.length, "folder")}` : "Documented folders") : "Not read: the file turns it off."}</p>
              {a.listed && <pre tabIndex={0} className="sh-pre mt-2" aria-label={`${id} in the file`}>{M.agentYaml(id, a)}</pre>}
              <Change summary={`${a.enabled ? "Turn it off" : "Turn it on"}: copy the change`} text={M.agentYaml(id, { ...a, enabled: !a.enabled })} />
            </Row>
          );
        })}
      </ul>
    </>
  );
}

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

// The machines that send their usage here, read live (every 30 seconds), each with Revoke.
function Machines() {
  const [machines, setMachines] = useState<Machine[] | null | undefined>(undefined);
  const [said, setSaid] = useState("");
  const [dialog, confirm] = useConfirm();
  const read = useCallback(() => { listMachines().then(setMachines, () => setMachines(null)); }, []);
  useEffect(() => {
    read();
    const every = window.setInterval(() => { if (document.visibilityState === "visible") read(); }, 30000);
    return () => window.clearInterval(every);
  }, [read]);
  const revoke = async (m: Machine) => {
    if (!(await confirm({ name: "machine.revoke", danger: true, yes: "Revoke", title: `Revoke the key of ${m.name}?`,
      body: `Its next push is refused; a new key needs skill-hall hub keys add ${m.name}.` }))) return;
    try {
      await revokeMachine(m.name);
      logAction("machine.revoked", { name: m.name });
      setSaid(`Revoked ${m.name}.`);
      read();
    } catch (e) {
      setSaid((e as Error).message);
    }
  };
  return (
    <div className="space-y-2 border-t pt-4" data-machines={machines === undefined ? "loading" : machines === null ? "unknown" : String(machines.length)}>
      <h3 className="sh-mono-label">Machines that send usage here</h3>
      <Note className="text-xs">On a hub, each machine pushes its usage with a key of its own, and checks in every 5 minutes while its background job runs. Revoking a key is the one change this page makes here.</Note>
      {machines === undefined ? <Note>Reading the machines...</Note> : machines === null ? <Note>The machines could not be read.</Note>
        : machines.length === 0 ? <Note>No machine sends its usage here: this skill-hall ui is not a hub, or no machine has a key yet (skill-hall hub keys add NAME).</Note> : (
          <ul className="divide-y rounded-xl bg-muted/40">
            {machines.map((m) => (
              <li key={m.name} data-machine={m.name} className="flex flex-wrap items-center gap-3 px-4 py-3">
                <strong>{m.name}</strong>
                <Liveness m={m} />
                <span className="font-mono text-xs text-muted-foreground">{M.countOf(m.events || 0, "event")} · last push {m.last_push || "never"}</span>
                <button type="button" onClick={() => revoke(m)} className="ml-auto h-8 rounded-full bg-hurts-bg px-3 text-xs font-semibold text-hurts hover:ring-1 hover:ring-hurts/40">Revoke</button>
              </li>
            ))}
          </ul>
        )}
      <p role="status" aria-live="polite" className="text-sm">{said}</p>
      {dialog}
    </div>
  );
}

function Access({ s }: { s: Any }) {
  const ctx = useApp();
  const ui = s.ui || {};
  const pw = ui.password_set === true ? "on" : ui.password_set === false ? "off" : "-";
  return (
    <>
      <Note>Where skill-hall ui listens. On any address but 127.0.0.1, everyone but this machine's own browser signs in with an account.</Note>
      <div data-access="facts"><Facts rows={[
        ["Address in the file", ui.host ? <code className="sh-code">{String(ui.host)}</code> : "not set (127.0.0.1)"],
        ["Port in the file", ui.port ? String(ui.port) : "not set (8765)"],
        ["Served now at", ui.served_host ? <code className="sh-code">{`${ui.served_host}:${ui.served_port}`}</code> : "-"],
        ["Accounts", <span data-password={pw}>{pw === "on" ? <>on (<a className="text-primary hover:underline" href={hashHref({ view: "settings", section: "accounts" })}>Accounts</a>)</> : pw === "off" ? "none yet" : pw}</span>],
      ]} /></div>
      <Block title="In the file" text={M.uiYaml(ui)} />
      <div className="space-y-3 border-t pt-4">
        <h3 className="sh-mono-label">Commands</h3>
        {([["Listen on every address", M.configCommand("ui.host", "0.0.0.0")], ["Back to this machine only", M.configCommand("ui.host", null)],
          ["Another port", M.configCommand("ui.port", ui.port || 8765)],
          [pw === "on" ? "Set an account's password" : "Make the first admin", pw === "on" ? "skill-hall ui password set NAME" : "skill-hall ui password set"]] as Array<[string, string]>)
          .map(([what, cmd]) => <div key={what} className="space-y-1"><p className="text-xs text-muted-foreground">{what}</p><CopyBlock text={cmd} label={what} name="config-command" /></div>)}
      </div>
      {ctx.bundle.signin === true && <Machines />}
    </>
  );
}

function Other({ s }: { s: Any }) {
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
    </>
  );
}

// Get started: the steps, always shown here (hidden or not on the Overview), and the welcome that says where the
// skills came from, which a click shows again on the Overview.
function Start() {
  const ctx = useApp();
  const [welcomed, setWelcomed] = useFlag(WELCOMED);
  return (
    <>
      <Note>What a first run walks through. Each step ticks from what Skill Hall finds, not from what was clicked.</Note>
      {M.startMode(ctx.bundle.settings) && <ChooseMode />}
      <GetStarted place="settings" />
      {ctx.catalog.skills.length > 0 && <OriginWelcome force />}
      {welcomed && ctx.catalog.skills.length > 0 && (
        <button type="button" data-welcome="show" onClick={() => { logAction("welcome.show"); setWelcomed(false); }}
          className="h-8 rounded-full px-3 text-sm font-medium text-primary hover:bg-muted">Show the welcome on the Overview again</button>
      )}
    </>
  );
}

export function SettingsView() {
  const ctx = useApp();
  const s = ctx.bundle.settings;
  if (!s) return <Page title="Settings" crumbs={["skill-hall", "settings"]}><Note>This page was made without the configuration (a published site leaves it out). Run skill-hall ui on this machine to see it.</Note></Page>;
  const current = ctx.route.section;
  const label = (M.SETTINGS_SECTIONS.find(([k]: [string]) => k === current) || M.SETTINGS_SECTIONS[0])[1];
  const body: Record<string, () => ReactNode> = {
    sources: () => <Sources s={s} />, ignore: () => <Ignore s={s} />, forks: () => <Forks s={s} />, agents: () => <Agents s={s} />,
    access: () => <Access s={s} />, accounts: () => <AccountsSection />, other: () => <Other s={s} />, start: () => <Start />,
  };
  return (
    <Page tabTitle={`Settings: ${label}`} title="Settings" crumbs={["skill-hall", "settings", label.toLowerCase()]}
      lede={<>Configuration file: <code className="sh-code" data-config="path">{s.path}</code>{s.found ? "" : " (no file yet: every key is optional)"}</>}>
      <p role="note" className="flex items-center gap-2 rounded-xl bg-info-bg px-4 py-3 text-sm text-info"><FileCog className="size-4 shrink-0" aria-hidden />Add a source writes the file for you. Every other change shows the line to put in the file; Skill Hall picks it up on the next scan.</p>
      <div className="grid gap-6 lg:grid-cols-[13rem_minmax(0,1fr)]">
        <nav aria-label="Settings sections" className="flex flex-wrap gap-1 lg:flex-col">
          {M.SETTINGS_SECTIONS.map(([key, text]: [string, string]) => (
            <a key={key} href={hashHref({ view: "settings", section: key })} aria-current={key === current ? "page" : undefined}
              onClick={() => logAction("settings.section", { key })}
              className={cn("whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground", key === current && "bg-card text-foreground shadow-sm")}>{text}</a>
          ))}
        </nav>
        <Card title={label} id="settings-section"><div className="space-y-4" data-section={current}>{(body[current] || body.sources)()}</div></Card>
      </div>
    </Page>
  );
}
