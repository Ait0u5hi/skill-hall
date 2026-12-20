// Settings: the parts every section uses: a change to copy, a block of the file, a row, and git's state in words.

import { type ReactNode } from "react";
import { logAction } from "@/components/workbench/log";
import { type Any, CopyBlock, Note } from "../../app/core";

export const TOOL_NAMES: Record<string, string> = { "claude-code": "Claude Code", codex: "Codex", pi: "Pi", zed: "Zed", opencode: "OpenCode", antigravity: "Antigravity", copilot: "GitHub Copilot" };
export const LAYOUT_WORDS: Record<string, string> = { flat: "flat: <name>/SKILL.md", tiers: "tiers: <tier>/<name>/SKILL.md" };

export function Change({ summary, text }: { summary: string; text: string }) {
  return (
    <details className="mt-2">
      <summary className="cursor-pointer text-xs font-medium text-primary" onClick={() => logAction("settings.change.open", { summary })}>{summary}</summary>
      <div className="mt-2"><CopyBlock text={text} label={summary} name="config-change" /></div>
    </details>
  );
}

export function Block({ title, text, help }: { title: string; text: string; help?: string }) {
  return (
    <div className="space-y-2 border-t pt-4">
      <h3 className="sh-mono-label">{title}</h3>
      {help && <Note className="text-xs">{help}</Note>}
      <CopyBlock text={text} label={title} name="config" />
    </div>
  );
}

export function Row({ children, data }: { children: ReactNode; data?: Record<string, string> }) {
  return <li className="rounded-xl bg-muted/40 p-4" {...Object.fromEntries(Object.entries(data || {}).map(([k, v]) => [`data-${k}`, v]))}>{children}</li>;
}

export function gitWords(git: Any) {
  if (!git) return "not in a git repository";
  const state = git.dirty === true ? "uncommitted changes" : git.dirty === false ? "no uncommitted changes" : "status unknown";
  return git.head ? `commit ${git.head.slice(0, 12)}, ${state}` : `no commits, ${state}`;
}
