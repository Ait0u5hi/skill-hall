// Skill Hall's words for a measure, shared by the views that print them: a skill's with/without verdict and its latest
// new-version test as one line each, and what each kind of agent-tool folder is called.
import { type Any, M } from "./core";

export const ROLE_WORDS: Record<string, string> = {
  user: "user skills", synced: "synced from claude.ai", plugin: "plugin", shared: "shared skills folder",
  global: "global skills", builtin: "built in",
};

export function helpsText(cell: Any): string {
  if (!cell) return "not evaluated";
  let text = `${cell.verdict}: ${M.helpNumbers(cell)}`;
  if (!cell.reportable) text += " (below the minimum)";
  if (cell.vs_placebo) text += `; against the placebo: ${cell.vs_placebo}`;
  return text;
}

export function versionText(cell: Any): string {
  if (!cell) return "none tested";
  const parts = [cell.decision];
  if (cell.try) parts.push(`try ${cell.try}`);
  if (cell.held_out) parts.push(`held-out ${cell.held_out.passed ? "passed" : "failed"} (use ${cell.held_out.use} of ${cell.held_out.budget})`);
  if (cell.judge_check === false) parts.push("judge check failed");
  if (typeof cell.pass_rate_change === "number") {
    const pts = Math.round(cell.pass_rate_change * 100);
    parts.push(`pass rate ${pts >= 0 ? "+" : ""}${pts} points`);
  }
  if (cell.cost_flag) parts.push("costs more than double");
  return parts.join("; ");
}
