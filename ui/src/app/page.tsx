// What every view draws itself with: the page header (which also names the tab) and the agent-tool switch.

import { type ReactNode, useEffect } from "react";
import { PageHeader } from "@/components/workbench/page-header";
import { Picker } from "@/components/workbench/picker";
import { M, useApp } from "./core";

// The header every view starts with: a mono breadcrumb, the title (display face), its actions, and one line under
// it. It names the page's title for the tab, too.
export function Page({ title, crumbs, actions, lede, children, tabTitle }: {
  title: ReactNode; crumbs?: string[]; actions?: ReactNode; lede?: ReactNode; children?: ReactNode; tabTitle?: string;
}) {
  const text = tabTitle ?? (typeof title === "string" ? title : "skill-hall");
  useEffect(() => {
    document.title = `${text} - skill-hall`;
  }, [text]);
  return (
    <>
      <div id="view-head" tabIndex={-1} className="min-w-0 outline-none">
        <PageHeader crumbs={crumbs} title={title} actions={actions} />
        {lede && <p className="max-w-3xl text-[15px] text-muted-foreground" data-lede="">{lede}</p>}
      </div>
      {children}
    </>
  );
}

// The agent-tool switch: every view narrows to what the chosen agent tool loads.
export function ToolPicker() {
  const { catalog, idx, bundle, tool, setTool } = useApp();
  const n = catalog.summary.skills;
  const options = [{ value: "", label: "All agent tools", description: `${n} ${n === 1 ? "skill" : "skills"}` },
    ...catalog.agent_tools.map((t: { id: string; name: string }) => ({ value: t.id, label: t.name, description: M.toolSubline(idx, t.id, bundle.measures || null) }))];
  return <Picker name="agent-tool" label={<span>{"Agent tool "}</span>} variant="chip" options={options} value={tool} onChange={setTool} className="max-w-full" />;
}
