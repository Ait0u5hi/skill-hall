// Snags: what agents logged when a skill let them down (`skill-hall snag SKILL --tried --expected --got`), grouped by
// skill, newest first, with filters by skill and by the agent tool that logged it. The page only reads them: each one
// shows the command that turns it into a task in an evaluation, for a terminal to run.

import { MessageSquareWarning } from "lucide-react";
import { EmptyState } from "@/components/workbench/empty-state";
import { Picker } from "@/components/workbench/picker";
import { Page } from "../app/frame";
import { type Any, Card, Chip, CopyBlock, Link, M, NO_MEASURES, Note, When, useApp } from "../app/core";

const FIELDS: Array<[string, string]> = [["tried", "Tried"], ["expected", "Expected"], ["got", "Got"], ["fix", "Suggested fix"]];
const REQUIRED = new Set(["tried", "expected", "got"]);

export const LOG_SNAG = "skill-hall snag --print-skill";

function agentLabel(idx: Any, id: string) {
  return id === M.SNAG_UNKNOWN_AGENT ? "Agent not recorded" : M.toolName(idx, id);
}

export function SnagItem({ snag, showSkill = false }: { snag: Any; showSkill?: boolean }) {
  const ctx = useApp();
  return (
    <li data-snag={snag.id} className="space-y-3 py-4 first:pt-0 last:pb-0">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        {showSkill && <Link to={{ view: "skill", name: snag.skill }} className="font-semibold hover:underline">{snag.skill}</Link>}
        <span className="text-muted-foreground"><When iso={snag.ts} /></span>
        <Chip>{agentLabel(ctx.idx, snag.tool || M.SNAG_UNKNOWN_AGENT)}</Chip>
        {snag.machine && <Chip>from {snag.machine}</Chip>}
        {snag.version && <Chip>SKILL.md {snag.version}</Chip>}
      </div>
      <dl className="grid grid-cols-1 gap-x-6 gap-y-1.5 text-sm sm:grid-cols-[minmax(7rem,max-content)_1fr]">
        {FIELDS.map(([key, word]) => {
          const value = typeof snag[key] === "string" && snag[key] ? snag[key] : null;
          if (!value && !REQUIRED.has(key)) return null;
          return (
            <div key={key} className="contents" data-field={key}>
              <dt className="font-mono text-xs text-muted-foreground sm:pt-0.5">{word}</dt>
              <dd className="min-w-0 break-words">{value ?? <span className="text-muted-foreground">left out (empty, or it looked like a secret)</span>}</dd>
            </div>
          );
        })}
      </dl>
      {typeof snag.command === "string" && snag.command && (
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">To make it a task in the skill's evaluations (its private spec), run:</p>
          <CopyBlock name="snag-task" label={`Turn this snag in ${snag.skill} into an evaluation task`} text={snag.command} />
        </div>
      )}
    </li>
  );
}

export function SnagsView() {
  const ctx = useApp();
  const m = ctx.bundle.measures;
  const route = ctx.route;
  const all = M.snagList(m);
  const skill = typeof route.skill === "string" ? route.skill : "";
  const agent = typeof route.agent === "string" ? route.agent : "";
  const shown = M.filterSnags(all, { skill, agent });
  const groups = M.groupSnags(shown);
  const facets = M.snagFacets(all);
  const set = (change: Any) => ctx.go({ view: "snags", skill, agent, ...change }, "replace");
  const skillOptions = [{ value: "", label: "All skills", description: M.countOf(all.length, "snag") },
    ...facets.skills.map(([name, n]: [string, number]) => ({ value: name, label: name, description: M.countOf(n, "snag") }))];
  const agentOptions = [{ value: "", label: "All agent tools", description: M.countOf(all.length, "snag") },
    ...facets.agents.map(([id, n]: [string, number]) => ({ value: id, label: agentLabel(ctx.idx, id), description: M.countOf(n, "snag") }))];
  return (
    <Page title="Snags" crumbs={["skill-hall", "snags"]}
      lede={<>What agents logged when a skill let them down: what they tried, what they expected, what they got and the fix
        they suggest. {m ? `${M.countOf(m.snags_total || 0, "snag")} on record.` : ""}</>}>
      {!m && <Note>{NO_MEASURES}</Note>}
      {m && all.length > 0 && (
        <div className="flex flex-wrap items-center gap-2" data-filters="snags">
          <Picker name="snag-skill" label={<span>{"Skill "}</span>} variant="chip" options={skillOptions} value={skill}
            onChange={(v) => set({ skill: v })} search={skillOptions.length > 8} className="max-w-full" />
          <Picker name="snag-agent" label={<span>{"Logged by "}</span>} variant="chip" options={agentOptions} value={agent}
            onChange={(v) => set({ agent: v })} className="max-w-full" />
          {(skill || agent) && (
            <button type="button" className="text-sm font-medium text-primary hover:underline" data-clear="snags"
              onClick={() => ctx.go({ view: "snags" }, "replace")}>Clear filters</button>
          )}
        </div>
      )}
      {m && groups.length === 0 && (
        <div data-state={all.length ? "no-match" : "no-snags"}>
          <EmptyState icon={<MessageSquareWarning className="size-5" />}
            title={all.length ? "No snag matches" : "No snag yet"}
            body={all.length ? "No snag matches these filters." : "Give your agents the log-snag skill: when a skill's instructions are wrong or missing a step, they log a snag here."} />
          {!all.length && <div className="mx-auto mt-4 max-w-xl"><CopyBlock name="log-snag" label="Print the log-snag skill" text={LOG_SNAG} /></div>}
        </div>
      )}
      {groups.map((g: Any) => (
        <Card key={g.skill} id={`snags-${g.skill}`} eyebrow={M.countOf(g.snags.length, "snag")}
          title={<Link to={{ view: "skill", name: g.skill }} className="hover:underline">{g.skill}</Link>}>
          <ul className="divide-y" data-snags={g.skill}>
            {g.snags.map((s: Any) => <SnagItem key={s.id} snag={s} />)}
          </ul>
        </Card>
      ))}
      {m && all.length < (m.snags_total || 0) && <Note>The newest {all.length} of {m.snags_total} are shown.</Note>}
      {m && all.length > 0 && <Note className="text-xs">Snags stay on this machine. A hub gets this machine's snags only after skill-hall config set hub.send_snags true.</Note>}
    </Page>
  );
}
