// The frame every view sits in: the kit's AppShell (sidebar with grouped views and counts, a footer with the scan,
// the check, where the page runs and the theme), a bottom tab bar on a phone, and the view the route names. Moving
// to another view closes the phone's sheet, starts at the top and puts focus on the view's heading.

import { type ReactNode, useEffect, useRef } from "react";
import {
  Boxes, Cog, FlaskConical, FolderTree, Gauge, LineChart, Menu, MessageSquareWarning, Plus, Sparkles,
  Terminal,
} from "lucide-react";
import { AppShell, type NavGroup } from "@/components/workbench/app-shell";
import { ThemeToggle } from "@/components/workbench/theme-toggle";
import { logAction } from "@/components/workbench/log";
import { useSidebar } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { hashHref, Link, M, useApp } from "./core";
import { Page } from "./page";
import { TrustPop } from "./trust";
import { PendingLink } from "../views/accounts";
import { Overview } from "../views/overview";
import { SkillsView } from "../views/skills";
import { SkillView } from "../views/skill";
import { DiffView } from "../views/diff";
import { EvalsView, ResultView } from "../views/evals";
import { SetupView } from "../views/setup";
import { ScorecardView, TrendsView } from "../views/trends";
import { ImproveView } from "../views/improve";
import { SnagsView } from "../views/snags";
import { SettingsView } from "../views/settings";
import { SourcesView, ToolsView } from "../views/catalog";

// Which sidebar entry a view belongs to.
const SECTION: Record<string, string> = {
  overview: "overview", skills: "skills", skill: "skills", diff: "skills", evals: "evals", result: "evals", setup: "evals",
  scorecard: "trends", trends: "trends", improve: "improve", snags: "snags", tools: "tools", sources: "sources", settings: "settings",
};
const TABS: Array<[string, string, typeof Gauge]> = [["overview", "Overview", Gauge], ["skills", "Skills", Boxes],
  ["evals", "Evals", FlaskConical], ["trends", "Trends", LineChart]];

const VIEWS: Record<string, () => ReactNode> = {
  overview: () => <Overview />, skills: () => <SkillsView />, skill: () => <SkillView />, diff: () => <DiffView />,
  evals: () => <EvalsView />, result: () => <ResultView />, setup: () => <SetupView />, scorecard: () => <ScorecardView />,
  trends: () => <TrendsView />, improve: () => <ImproveView />, snags: () => <SnagsView />, tools: () => <ToolsView />, sources: () => <SourcesView />,
  settings: () => <SettingsView />,
};

function NotFound() {
  return (
    <Page title="No such page" crumbs={["skill-hall"]}>
      <p><Link to={{ view: "overview" }}>Go to the overview</Link></p>
    </Page>
  );
}

function Footer() {
  const { catalog } = useApp();
  const s = catalog.summary;
  const kind = s.skills === 0 ? "none" : s.check === "pass" ? "pass" : "fail";
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-muted-foreground">
        <span data-scanned="" title={M.formatTime(catalog.generated_at)}>Scanned {M.relativeTime(catalog.generated_at) || M.formatTime(catalog.generated_at)}</span>
        {kind === "fail"
          ? <span data-check="fail"><Link to={{ view: "overview", at: "attention" }} className="rounded-full bg-hurts-bg px-2 py-0.5 font-semibold text-hurts hover:underline" label="Open Needs attention">{M.checkWord(s)}</Link></span>
          : <span data-check={kind} className={cn("rounded-full px-2 py-0.5 font-semibold", kind === "pass" ? "bg-helps-bg text-helps" : "bg-muted")}>{M.checkWord(s)}</span>}
      </div>
      <div className="flex items-center justify-between gap-2">
        <TrustPop />
        <ThemeToggle />
      </div>
    </div>
  );
}

// The phone: closes the sheet when the view changes, and draws the bottom tab bar (four views and the menu).
function PhoneNav({ section }: { section: string }) {
  const { setOpenMobile, toggleSidebar } = useSidebar();
  const { route } = useApp();
  useEffect(() => setOpenMobile(false), [route, setOpenMobile]);
  const inMenu = !TABS.some(([v]) => v === section);
  return (
    <nav id="tabbar" aria-label="Sections"
      className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      {TABS.map(([view, label, Icon]) => (
        <a key={view} href={hashHref({ view })} aria-current={section === view ? "page" : undefined}
          onClick={() => logAction("tab.open", { view })}
          className={cn("flex h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-muted-foreground",
            section === view && "text-primary")}>
          <Icon className="size-5" aria-hidden />{label}
        </a>
      ))}
      <button type="button" data-current={inMenu ? "true" : undefined} onClick={() => { logAction("tab.menu"); toggleSidebar(); }}
        className={cn("flex h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-muted-foreground", inMenu && "text-primary")}>
        <Menu className="size-5" aria-hidden />More
      </button>
    </nav>
  );
}

function ViewArea({ section }: { section: string }) {
  const { route } = useApp();
  const first = useRef(true);
  const View = VIEWS[route.view] || NotFound;
  // A new view starts at the top with focus on its heading (not on the first draw, and not when only a filter in
  // the address or a skill's tab changed: focus stays on the tab just chosen); #/?at=attention scrolls to Needs
  // attention, and #/tools?at=listing to Claude Code's listing budget.
  const key = `${route.view}|${route.name ?? ""}|${route.id ?? ""}|${route.section ?? ""}`;
  useEffect(() => {
    if (route.at === "attention" || route.at === "listing") {
      const at = document.getElementById(route.at);
      at?.scrollIntoView({ block: "start" });
      at?.focus({ preventScroll: true });
      return;
    }
    if (first.current) {
      first.current = false;
      return;
    }
    window.scrollTo(0, 0);
    document.getElementById("view-head")?.focus({ preventScroll: true });
  }, [key, route.at]);
  return (
    <div className="space-y-6 pb-20 md:pb-0" data-view={route.view} data-section={section}>
      <PendingLink />
      <View />
      <PhoneNav section={section} />
    </div>
  );
}

export function Frame() {
  const { catalog, idx, tool, bundle, route, go } = useApp();
  const section = SECTION[route.view] || "";
  const hurts = M.hurtingSkills(idx, tool, bundle.measures).length;
  const attention = hurts + M.findingsFor(idx, tool).length + (M.listingIssue(bundle.measures) ? 1 : 0);
  const skills = M.counts(idx, tool).skills;
  const snags = M.snagList(bundle.measures).length;
  const groups: Array<NavGroup> = [
    { label: "Measure", items: [
      { id: "overview", label: "Overview", icon: Gauge, count: attention || undefined },
      { id: "skills", label: "Skills", icon: Boxes, count: skills },
      { id: "evals", label: "Evals", icon: FlaskConical, count: hurts || undefined },
      { id: "trends", label: "Trends", icon: LineChart },
      { id: "improve", label: "Improve", icon: Sparkles },
      { id: "snags", label: "Snags", icon: MessageSquareWarning, count: snags || undefined },
    ] },
    { label: "Catalog", items: [
      { id: "tools", label: "Agent tools", icon: Terminal, count: catalog.agent_tools.length },
      { id: "sources", label: "Sources", icon: FolderTree, count: catalog.sources.length || undefined },
      { id: "settings", label: "Settings", icon: Cog },
    ] },
  ];
  return (
    <AppShell
      brand="skill-hall"
      status={`${M.countOf(catalog.summary.skills, "skill")} · ${M.countOf(catalog.agent_tools.length, "agent tool")}`}
      groups={groups}
      active={section}
      onNavigate={(id) => go({ view: id })}
      actions={(
        <a href={hashHref({ view: "setup" })} onClick={() => logAction("evaluation.new", { from: "sidebar" })}
          className="wb-glow inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
          <Plus className="size-4" aria-hidden /> New evaluation
        </a>
      )}
      footer={<Footer />}
    >
      <ViewArea section={section} />
    </AppShell>
  );
}
