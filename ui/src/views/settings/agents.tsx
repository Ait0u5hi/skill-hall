// Settings, Agent tool folders: each agent tool on or off, and the folders it is read at.

import { type Any, Chip, M, Note, useApp } from "../../app/core";
import { Change, Row, TOOL_NAMES } from "./shared";

export function Agents({ s }: { s: Any }) {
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
