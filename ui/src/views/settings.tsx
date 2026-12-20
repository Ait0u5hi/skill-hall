// Settings: what the configuration file says, a section at a time (sections on the left, rows on the right). Every
// change to the file is shown as the lines or the `skill-hall config` command to make it, with Copy. The page writes
// the file in one place: Add a source (app/add-source.tsx), after a check of the folder. The other changes made from
// here are an admin's: renaming or revoking a hub machine (settings/machines.tsx), and the accounts
// (views/accounts.tsx), each after a confirm. Each section is a file of its own under views/settings/.

import { type ReactNode } from "react";
import { FileCog } from "lucide-react";
import { logAction } from "@/components/workbench/log";
import { cn } from "@/lib/utils";
import { AccountsSection } from "./accounts";
import { Page } from "../app/page";
import { Card, hashHref, M, Note, useApp } from "../app/core";
import { Access } from "./settings/access";
import { Agents } from "./settings/agents";
import { Forks } from "./settings/forks";
import { Ignore } from "./settings/ignore";
import { Machines } from "./settings/machines";
import { Sources } from "./settings/sources";
import { Start } from "./settings/start";
import { Other } from "./settings/usage";

export function SettingsView() {
  const ctx = useApp();
  const s = ctx.bundle.settings;
  if (!s) return <Page title="Settings" crumbs={["skill-hall", "settings"]}><Note>This page was made without the configuration (a published site leaves it out). Run skill-hall ui on this machine to see it.</Note></Page>;
  const current = ctx.route.section;
  const label = (M.SETTINGS_SECTIONS.find(([k]: [string]) => k === current) || M.SETTINGS_SECTIONS[0])[1];
  const body: Record<string, () => ReactNode> = {
    sources: () => <Sources s={s} />, ignore: () => <Ignore s={s} />, forks: () => <Forks s={s} />, agents: () => <Agents s={s} />,
    machines: () => <Machines />, access: () => <Access s={s} />, accounts: () => <AccountsSection />, other: () => <Other s={s} />, start: () => <Start />,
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
