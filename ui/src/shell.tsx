// The shell every page shares. On a wide screen: a sidebar (brand, every view, the scan and check chips) and a top
// bar (page title, the agent-tool picker, the "Local, read-only" shield and the theme). On a phone: the top bar and
// the tab bar of the current view. One popover layer serves both. The top bar and tab bar draw the same elements and
// class names as app.js, so style.css styles both views alike; next.css adds the sidebar.
//
// The popover layer: every floating part is a native popover="auto" in the browser's top layer, so the browser keeps
// one stacking order and opening one closes the others. A button in the More menu closes the menu before it opens its
// own popover (swapTo), so two layers never stack on a phone. Moving to another view closes them all (closeAll).

import { type ReactNode, useEffect, useState } from "react";
import type { Bundle, Catalog } from "./api";
import { signinState, signOut } from "./api";
import { checkWord, exposedOverHttp, formatRoute, formatTime, relativeTime, toolSubline } from "../../src/skill_hall/web/model.js";

export type Route = { view: string; [key: string]: unknown };
export type Index = { tools: Map<string, unknown>; catalog: Catalog };

export const NAV: Array<[string, string]> = [["overview", "Cockpit"], ["skills", "Skills"], ["evals", "Evals"],
  ["scorecard", "Scorecard"], ["tools", "Agent tools"], ["sources", "Sources"]];
// The sidebar's views, in order: Trends stands for the Scorecard and Trends pair (one section, two tabs).
export const SIDE: Array<[string, string]> = [["overview", "Cockpit"], ["skills", "Skills"], ["evals", "Evals"],
  ["trends", "Trends"], ["improve", "Improve"], ["tools", "Agent tools"], ["sources", "Sources"], ["settings", "Settings"]];
// By view: Improve shares the Evals section in the top bar and the tab bar, and has its own place in the sidebar.
const SIDE_OF: Record<string, string> = { scorecard: "trends", trends: "trends", improve: "improve" };
const TABS = ["overview", "skills", "evals", "scorecard"]; // the phone's tab bar; the rest sit under More
const IN_MORE = ["tools", "sources", "settings"];
export const NAV_OF: Record<string, string> = { overview: "overview", skills: "skills", skill: "skills", diff: "skills",
  scorecard: "scorecard", trends: "scorecard", tools: "tools", sources: "sources", evals: "evals", result: "evals",
  setup: "evals", settings: "settings", improve: "evals" };
export const THEMES: Array<[string, string]> = [["", "System"], ["light", "Light"], ["dark", "Dark"]];
const TRUST = "Runs on this machine; nothing is uploaded.";
const READ_ONLY = "Read-only: the page never runs a command or changes a file.";

// A link to a view of this page: the target is always built by formatRoute and always starts with "#/", so no
// string from the catalog can become a link's address.
export function hashHref(route: Route): string {
  const target = formatRoute(route);
  if (typeof target !== "string" || !target.startsWith("#/")) throw new Error("not a route of this page");
  return target;
}

export function HashLink(props: { route: Route; className?: string; current?: boolean; title?: string;
  label?: string; onClick?: () => void; children?: ReactNode }) {
  return (
    <a href={hashHref(props.route)} className={props.className} title={props.title} aria-label={props.label}
      aria-current={props.current ? "page" : undefined} onClick={props.onClick}>
      {props.children}
    </a>
  );
}

function popover(id: string): HTMLElement | null {
  const node = document.getElementById(id);
  return node && node.hasAttribute("popover") ? node : null;
}

export function swapTo(id: string) {
  const more = popover("more-pop");
  const target = popover(id);
  if (more && more.matches(":popover-open")) more.hidePopover();
  if (target && !target.matches(":popover-open")) target.showPopover();
}

export function closeAll() {
  for (const pop of document.querySelectorAll<HTMLElement>(".top .pop")) if (pop.matches(":popover-open")) pop.hidePopover();
}

function Pop(props: { id: string; label: string; className?: string; children: ReactNode }) {
  return (
    <div id={props.id} className={["pop", props.className].filter(Boolean).join(" ")} popover="auto" role="dialog"
      aria-label={props.label}>
      <p className="pop-title">{props.label}</p>
      {props.children}
    </div>
  );
}

function exactTime(iso: string): string {
  const t = Date.parse(String(iso || ""));
  if (!Number.isFinite(t)) return String(iso || "");
  return `${new Date(t).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })} (${formatTime(iso)})`;
}

function CheckChip({ summary, route, marked = true }: { summary: Catalog["summary"]; route?: Route; marked?: boolean }) {
  const kind = summary.skills === 0 ? "none" : summary.check === "pass" ? "pass" : "fail";
  const badge = (
    <span className={`badge check-${kind}`} data-check={marked ? (summary.skills === 0 ? "none" : summary.check) : undefined}>
      {checkWord(summary)}
    </span>
  );
  if (kind !== "fail" || !route) return <span className="check">{badge}</span>;
  return <HashLink route={route} className="check" title="Open Needs attention">{badge}</HashLink>;
}

// What the page knows about its password: a published copy has none; `skill-hall ui` answers GET api/signin with
// whether one is set and whether this browser signed in (never the password or its hash).
function usePassword(bundle: Bundle) {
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
        ? (s.signed_in ? "on; this browser is signed in" : "on; not needed from this machine's own browser")
        : "off: only this machine's own browser can open the page";
      setSaid({ line, signedIn: s.signed_in === true });
    }, () => live && setSaid({ line: "unknown", signedIn: false }));
    return () => {
      live = false;
    };
  }, [bundle]);
  return said;
}

// Copy the text of one element, as evals.js's copyButton does: the clipboard API where the page may use it (https,
// or this machine), else the browser's copy of a selection (plain http on a LAN address); if both fail, the text is
// left selected with a hint.
function CopyButton({ from, label = "Copy" }: { from: string; label?: string }) {
  const [word, setWord] = useState(label);
  const [hint, setHint] = useState("");
  const [live, setLive] = useState("");
  useEffect(() => {
    if (word === label) return;
    const timer = setTimeout(() => setWord(label), 2000);
    return () => clearTimeout(timer);
  }, [word, label]);
  const select = () => {
    const node = document.getElementById(from);
    const selection = window.getSelection();
    if (!node || !selection) return;
    const range = document.createRange();
    range.selectNodeContents(node);
    selection.removeAllRanges();
    selection.addRange(range);
  };
  const copy = async () => {
    const text = document.getElementById(from)?.textContent || "";
    let copied = false;
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
    } catch {
      select();
      copied = document.execCommand("copy");
    }
    if (copied) {
      setHint("");
      setLive("Copied.");
      setWord("Copied");
    } else {
      select();
      setLive("");
      setHint(" Selected. Press Ctrl+C (Cmd+C on a Mac).");
    }
  };
  return (
    <p className="copy">
      <button type="button" data-copy="button" onClick={copy}>{word}</button>
      <span className="note" data-copy="hint">{hint}</span>
      <span className="visually-hidden" role="status" aria-live="polite">{live}</span>
    </p>
  );
}

function SignOutButton() {
  const [busy, setBusy] = useState(false);
  return (
    <button type="button" className="sign-out" disabled={busy} onClick={() => {
      setBusy(true);
      signOut().finally(() => window.location.reload());
    }}>Sign out</button>
  );
}

function ToolPicker(props: { catalog: Catalog; idx: Index; bundle: Bundle; tool: string; onTool: (t: string) => void }) {
  const { catalog, idx, bundle, tool } = props;
  const option = (value: string, name: string, sub: string) => (
    <option key={value || "all"} value={value}>
      <span className="opt-name">{name}</span><span className="opt-paren"> (</span>
      <span className="opt-sub">{sub}</span><span className="opt-paren">)</span>
    </option>
  );
  const n = catalog.summary.skills;
  return (
    <select id="agent-tool" aria-label="Agent tool" value={tool} onChange={(e) => props.onTool(e.target.value)}>
      {/* Read only where the select is styled (appearance: base-select): the button shows the chosen tool's name. */}
      <button type="button" className="picked"><selectedcontent /></button>
      {option("", "All agent tools", `${n} ${n === 1 ? "skill" : "skills"}`)}
      {catalog.agent_tools.map((t) => option(t.id, t.name, toolSubline(idx, t.id, bundle.measures || null)))}
    </select>
  );
}

// The sidebar: shown from 601 px up (next.css), hidden on a phone, where the tab bar and More do its job.
function Sidebar(props: { catalog: Catalog; section: string; view: string; scanned: string; exact: string; attention: Route }) {
  const current = SIDE_OF[props.view] || props.section;
  return (
    <aside id="side" className="side" aria-label="Sidebar">
      <span className="brand">skill-hall</span>
      <nav aria-label="Views" className="side-nav">
        <ul className="side-list">
          {SIDE.map(([view, label]) => (
            <li key={view}><HashLink route={{ view }} className="side-item" current={current === view}>{label}</HashLink></li>
          ))}
        </ul>
      </nav>
      <p className="side-foot">
        <span className="scanned" title={props.exact}>{props.scanned}</span>
        <CheckChip summary={props.catalog.summary} route={props.attention} marked={false} />
      </p>
    </aside>
  );
}

export function Shell(props: { catalog: Catalog; bundle: Bundle; idx: Index; route: Route; title: string;
  tool: string; onTool: (t: string) => void; theme: string; onTheme: (t: string) => void }) {
  const { catalog, bundle, route, theme } = props;
  const section = NAV_OF[route.view] || "";
  const exposed = exposedOverHttp(window.location);
  const password = usePassword(bundle);
  const scanned = `Scanned ${relativeTime(catalog.generated_at) || formatTime(catalog.generated_at)}`;
  const attention: Route = { view: "overview", at: "attention" };
  const nav = (view: string, label: ReactNode, className?: string, extra?: { title?: string; label?: string }) => (
    <HashLink key={view} route={{ view }} className={className} current={section === view} {...extra}>{label}</HashLink>
  );
  const focusSearch = () => {
    if (route.view === "skills") document.getElementById("f-q")?.focus();
  };
  return (
    <header className="top" id="top">
      <div className="bar">
        <span className="brand">skill-hall</span>
        <span className="page-title" aria-hidden="true">{props.title}</span>
        <nav aria-label="Views" className="top-nav">
          <ul className="nav">{NAV.map(([view, label]) => <li key={view}>{nav(view, label)}</li>)}</ul>
        </nav>
        <div className="controls">
          <span className="status">
            <span className="scanned" title={exactTime(catalog.generated_at)}>{scanned}</span>
            <CheckChip summary={catalog.summary} route={attention} />
          </span>
          <ToolPicker catalog={catalog} idx={props.idx} bundle={bundle} tool={props.tool} onTool={props.onTool} />
          <HashLink route={{ view: "skills" }} className="icon-button i-search phone-only" label="Search the skills"
            onClick={focusSearch} />
          <button type="button" id="trust" className={["chip", "shield", exposed ? "warn" : ""].join(" ").trim()}
            popoverTarget="trust-pop" aria-haspopup="dialog" data-trust="line">Local, read-only</button>
          {nav("settings", <span className="visually-hidden">Settings</span>, "icon-button i-settings settings-link",
            { title: "Settings" })}
          <button type="button" id="theme" className="icon-button i-theme" popoverTarget="theme-pop"
            aria-haspopup="dialog" aria-label="Theme" title={`Theme: ${theme || "system"}`} />
        </div>
      </div>
      <Sidebar catalog={catalog} section={section} view={route.view} scanned={scanned} exact={exactTime(catalog.generated_at)}
        attention={attention} />
      <Pop id="trust-pop" label="Local, read-only">
        <p>{TRUST} {READ_ONLY}</p>
        {exposed && (
          <p className="callout warn" data-exposed="http">This page is served over plain HTTP on a network address: the
            page and its password cross the network unencrypted. Put HTTPS in front of it, or serve it on 127.0.0.1
            only.</p>
        )}
        <dl className="facts">
          <dt>Scanned</dt><dd>{`${relativeTime(catalog.generated_at) || "-"}, ${exactTime(catalog.generated_at)}`}</dd>
          <dt>Address</dt><dd><code>{window.location.host || "a file on this machine"}</code></dd>
          <dt>Page password</dt><dd data-password="line">{password.line}</dd>
        </dl>
        <p className="note">Rescan: restart skill-hall ui.</p>
        <pre className="command" id="rescan-command" aria-label="The command that rescans">skill-hall ui</pre>
        <CopyButton from="rescan-command" />
        {password.signedIn && <p className="sign-out-row"><SignOutButton /></p>}
      </Pop>
      <Pop id="theme-pop" label="Theme">
        <div className="seg" role="group" aria-label="Theme">
          {THEMES.map(([value, label]) => (
            <button key={value || "system"} type="button" aria-pressed={(theme || "") === value}
              className={(theme || "") === value ? "on" : undefined} data-theme-choice={value || "system"}
              onClick={() => props.onTheme(value)}>{label}</button>
          ))}
        </div>
        <p className="note">System follows this device's setting. The choice is kept in this browser.</p>
      </Pop>
      <Pop id="more-pop" label="More" className="more-pop">
        <ul className="more-list">
          <li>{nav("tools", "Agent tools")}</li>
          <li>{nav("sources", "Sources")}</li>
          <li>{nav("settings", "Settings")}</li>
          <li><button type="button" className={["shield", exposed ? "warn" : ""].join(" ").trim()} aria-haspopup="dialog"
            onClick={() => swapTo("trust-pop")}>Local, read-only</button></li>
          <li><button type="button" aria-haspopup="dialog" onClick={() => swapTo("theme-pop")}>Theme</button></li>
          {password.signedIn && <li><SignOutButton /></li>}
        </ul>
        <p className="note">{scanned} · <CheckChip summary={catalog.summary} marked={false} /></p>
      </Pop>
      <nav id="tabbar" aria-label="Sections">
        {TABS.map((view) => nav(view, NAV.find(([v]) => v === view)![1], "tab"))}
        <button type="button" className={["tab", IN_MORE.includes(section) ? "current" : ""].join(" ").trim()} id="more"
          popoverTarget="more-pop" aria-haspopup="dialog">More</button>
      </nav>
    </header>
  );
}
