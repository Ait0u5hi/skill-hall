// The tabs of a skill's page, each its own address: overview (measures), copies, SKILL.md, files and evals.

import { Breakdown } from "@/components/workbench/breakdown";
import { IntervalTrack } from "@/components/workbench/interval";
import { logAction } from "@/components/workbench/log";
import { cn } from "@/lib/utils";
import { useBundleFile } from "../app/files";
import {
  type Any, Card, Chip, CopyBlock, Facts, Finding, Link, M, NO_MEASURES, Note, Track, Verdict, When, useApp,
} from "../app/core";
import { helpsText, versionText } from "../app/words";
import { LOG_SNAG, SnagItem } from "./snags";
import { Action } from "./skill-parts";
import { OriginCard } from "../app/get-started";

const MEASURES: Array<[string, string]> = [
  ["Usage", "skill-hall usage: the skill-use events an agent tool's hook writes"],
  ["Files read", "the read hook (Claude Code): each file in the skill's own folder a run read"],
  ["Cost", "skill-hall usage collect: the cost an agent tool reports while the skill is active"],
  ["Does it help", "the with/without test: with the skill, without it and with a placebo, judged blind"],
  ["Latest new version", "the new-version test (--candidate): the only gate that accepts a skill edit"],
  ["Lint", "skill-hall lint: the Agent Skills reference validator, on the skill's reference copy"],
  ["Scan", "skill-hall scan: Gitleaks, Bandit and Semgrep over the skill's folder"],
];
function measureValue(name: string, row: Any, days: number, skill: string, idx: Any) {
  if (!row) return "not measured yet";
  switch (name) {
    case "Usage": return row.runs
      ? <>{M.countOf(row.runs, "run")} in {M.countOf(row.sessions, "session")} over {M.countOf(days, "day")}; last <When iso={row.last_used} /></>
      : `no runs in the last ${M.countOf(days, "day")}`;
    case "Cost": return typeof row.cost_usd !== "number" ? "not measured"
      : `${M.moneyText(row.cost_usd)} over ${M.countOf(days, "day")}, ${M.moneyText(row.cost_per_run_usd)} a run`;
    case "Files read": return M.filesReadText(row.files_read, (id: string) => M.toolName(idx, id)) || `no run ended in the last ${M.countOf(days, "day")}`;
    case "Does it help": return helpsText(row.with_without);
    case "Latest new version": return versionText(row.new_version);
    case "Lint": return M.lintText(row.lint, skill);
    case "Scan": return M.scanText(row.scan, skill);
    default: return "not measured yet";
  }
}

function loadLine(ctx: Any, skill: Any, insts: Any[]) {
  if (ctx.tool) {
    const who = M.toolName(ctx.idx, ctx.tool);
    const loaded = insts.filter((i) => M.loadedBy(i, ctx.tool));
    if (loaded.length === 0) return `${who} does not load this skill.`;
    const names = [...new Set(loaded.flatMap((i) => i.reached_by.filter((r: Any) => r.agent_tool === ctx.tool).map((r: Any) => r.listed_as)))];
    return `${who} loads ${loaded.length} of ${M.countOf(insts.length, "copy", "copies")}, listed as ${names.join(", ")}.`;
  }
  if (skill.agent_tools.length === 0) return "No agent tool loads this skill; it is listed because it sits in a source.";
  return `Loaded by ${skill.agent_tools.map((id: string) => M.toolName(ctx.idx, id)).join(", ")}.`;
}

export function OverviewTab({ skill, insts, reference, more }: { skill: Any; insts: Any[]; reference: Any; more: Any[] }) {
  const ctx = useApp();
  const m = ctx.bundle.measures;
  const row = m ? M.own(m.skills, skill.name) : null;
  const when = (key: string) => {
    const cell = row && (key === "Does it help" ? row.with_without : key === "Latest new version" ? row.new_version : null);
    return cell && cell.evaluated_at ? cell.evaluated_at : "";
  };
  const text = reference ? M.own(ctx.bundle.texts, reference.id) || {} : {};
  return (
    <div className="space-y-6">
      <p data-shown={ctx.tool || "all"} className="text-sm">{loadLine(ctx, skill, insts)}</p>
      <ListingWarning name={skill.name} />
      {more.length > 0 && (
        <div className="space-y-3"><h2 className="font-display text-lg font-bold">Also to fix</h2>
          {more.map((f, i) => <Action key={i} skill={skill} f={f} insts={insts} />)}</div>
      )}
      <Card title="Measures" id="measures" eyebrow="what skill-hall recorded">
        {!m && <Note className="mb-3">{NO_MEASURES}</Note>}
        <dl className="divide-y" data-measures="">
          {MEASURES.map(([name, how]) => (
            <div key={name} data-measure={name} className="grid gap-1 py-3 sm:grid-cols-[11rem_minmax(0,1fr)]">
              <dt className="text-sm font-medium" title={how}>{name}</dt>
              <dd className="min-w-0 text-sm">
                {!m ? <span className="text-muted-foreground">not measured yet</span> : measureValue(name, row, m.days, skill.name, ctx.idx)}
                {when(name) && <span className="block text-xs text-muted-foreground">Last run <When iso={when(name)} /></span>}
              </dd>
            </div>
          ))}
        </dl>
      </Card>
      {ctx.bundle.settings && <OriginCard skill={skill} />}
      <SkillTriggers name={skill.name} />
      <SkillSnags name={skill.name} />
      {reference && (
        <Card title="Size" id="size" eyebrow="the reference copy">
          <Facts rows={[
            ["SKILL.md", reference.not_counted ? "not counted: a link out of the skill's folder" : `${M.countOf(text.lines || 0, "line")}, ${M.countOf(reference.skill_md_bytes, "byte")}`],
            ["Listing", `about ${reference.listing_tokens_estimate} tokens (name and description), an estimate`],
            ["Body", reference.not_counted ? "not counted" : `about ${reference.body_tokens_estimate} tokens, an estimate`],
            ["Whole folder", `${M.countOf(reference.files, "file")}, ${M.countOf(reference.bytes, "byte")}, about ${M.estimateTokens(reference.bytes)} tokens`],
          ]} />
          <Note className="mt-3">{ctx.idx.catalog.estimates}</Note>
        </Card>
      )}
    </div>
  );
}

// How its runs started: the agent picked it, or a person typed it. Typed runs are the misses real use can see; the
// latest with/without test's load rate counts the ones nobody saw (its prompts never name the skill).
function SkillTriggers({ name }: { name: string }) {
  const ctx = useApp();
  const m = ctx.bundle.measures;
  if (!m) return null;
  const t = M.triggerSplit(M.own(m.skills, name));
  const parts = [
    { id: "agent", label: "The agent picked it", value: t.agent },
    { id: "typed", label: "Someone typed it", value: t.typed },
    { id: "unknown", label: "The agent tool does not say", value: t.unknown, tone: "muted" as const },
  ];
  return (
    <Card title="Triggers" id="skill-triggers" eyebrow="did the agent reach for it on its own?">
      <div data-triggers="" data-agent={t.agent} data-typed={t.typed} data-unknown={t.unknown} className="space-y-4">
        <Breakdown title={`How its ${M.countOf(t.runs, "run")} in the last ${M.countOf(m.days, "day")} started`}
          className="!shadow-none bg-transparent p-0" parts={parts}
          empty={<Note>No runs in the last {M.countOf(m.days, "day")}, so nothing to split yet.</Note>} />
        <Facts rows={[
          ["Picked on its own", t.autoShare === null ? "-"
            : `${M.pctText(t.autoShare)} of the runs whose start the agent tool reports (${t.agent} of ${t.agent + t.typed})`],
          ["Missed, then typed", t.typed
            ? `${M.countOf(t.typed, "time")} someone typed /${name}: the agent had not reached for it first`
            : "none: nobody had to type it"],
          ["Missed in tests", t.test
            ? <span data-missed-test={t.test.missedShare}>{M.pctText(t.test.missedShare)} of the latest with/without test's attempts never loaded it (it loaded {typeof t.test.loaded === "number" ? `in ${M.countOf(t.test.loaded, "attempt")}, ` : ""}{M.pctText(t.test.rate)}); <When iso={t.test.at} /></span>
            : "no with/without test with a load rate yet"],
        ]} />
        <Note>Real use only sees a miss when someone types the command; a test's prompts ask for the skill's job without naming it, so its load rate counts the misses nobody noticed.</Note>
        <TriggerTest name={name} row={M.own(m.skills, name)} />
      </div>
    </Card>
  );
}

// The latest `skill-hall triggers` result: everyday prompts that never name the skill, and a few that should not use
// it. Missed prompts are counted, never quoted: the record keeps labels only.
function TriggerTest({ name, row }: { name: string; row: Any }) {
  const t = M.triggerTest(row);
  const pct = M.pctText;
  const range = (p: [number, number] | null) => (p ? `95% range ${pct(p[0])} to ${pct(p[1])}` : "");
  return (
    <section aria-labelledby="trigger-test" data-trigger-test={t ? t.rate : "none"} className="space-y-3 border-t pt-4">
      <div className="flex flex-wrap items-baseline gap-2">
        <h3 id="trigger-test" className="mr-auto font-display text-base font-bold">Trigger test</h3>
        {t && <span className="text-xs text-muted-foreground"><When iso={t.at} />{t.k ? ` · k=${t.k}` : ""}</span>}
      </div>
      {t ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <p className="text-sm">On everyday requests that should use it: <b>loaded {t.loaded} of {M.countOf(t.attempts, "time")} ({pct(t.rate)})</b></p>
              <IntervalTrack value={t.rate} low={t.interval?.[0]} high={t.interval?.[1]} reference={1} tone={t.rate >= 0.8 ? "positive" : "caution"} decorative className="w-full" />
              <p className="text-xs text-muted-foreground">{range(t.interval)}</p>
            </div>
            {t.negatives > 0 && (
              <div className="space-y-1.5">
                <p className="text-sm">On requests that should not: <b>{t.falseRate === null ? "not checked" : `loaded ${pct(t.falseRate)}`}</b></p>
                <IntervalTrack value={t.falseRate} low={t.falseInterval?.[0]} high={t.falseInterval?.[1]} reference={0} tone={t.falseRate ? "caution" : "positive"} decorative className="w-full" />
                <p className="text-xs text-muted-foreground">{range(t.falseInterval)}</p>
              </div>
            )}
          </div>
          <p className="flex flex-wrap gap-2 text-sm">
            <Chip className={t.missed ? "bg-[var(--wb-s-amber-bg)] text-[var(--wb-s-amber)]" : "bg-helps-bg text-helps"}>{t.missed ? `${t.missed} of ${t.prompts} prompts never loaded it` : "every prompt loaded it at least once"}</Chip>
            {t.falseTriggers > 0 && <Chip>{M.countOf(t.falseTriggers, "prompt")} loaded it when it should not</Chip>}
          </p>
          <Note>The prompts stay in your own file; the result keeps labels only. Run it again after a change:</Note>
          <CopyBlock label="Copy the command" name="trigger test" text={`skill-hall triggers ${name}.triggers.yaml --k 3`} />
        </>
      ) : (
        <>
          <Note>No trigger test yet. Write a few everyday requests that should use this skill (without naming it) and a few that should not, then run:</Note>
          <CopyBlock label="Copy the prompt file" name="prompt file" text={`skill: ./${name}\nshould_trigger:\n  - an everyday request that needs it, without its name\nshould_not_trigger:\n  - a request it should stay out of\n`} />
          <CopyBlock label="Copy the command" name="trigger test" text={`skill-hall triggers ${name}.triggers.yaml --k 3`} />
        </>
      )}
    </section>
  );
}

// Claude Code's listing cuts this skill's description, or would lose its "use when" words when cut.
function ListingWarning({ name }: { name: string }) {
  const ctx = useApp();
  const w = M.listingFor(M.listingOf(ctx.bundle.measures), name);
  if (!w) return null;
  return (
    <div role="note" data-listing-warning={w.late ? "late" : w.dropped ? "dropped" : "capped"}
      className="rounded-xl border border-[var(--wb-s-amber)] bg-[var(--wb-s-amber-bg)] px-4 py-3 text-sm text-[var(--wb-s-amber)]">
      {w.late && <><b>Says when to use it late.</b> Its "use when" words start at character {w.triggerAt.toLocaleString("en-US")}; when Claude Code's skill list runs over budget, the cut drops them. Put them in the first sentence of the description. </>}
      {!w.late && w.dropped && <><b>Its description is cut from Claude Code's skill list.</b> The list is over budget and this skill is among the least used, so the model sees only its name. </>}
      {!w.late && !w.dropped && w.capped && <><b>Its description runs past the 1,536-character cap.</b> Claude Code keeps only the start. </>}
      {w.late && w.dropped && <>Its description is cut from the list right now. </>}
      <Link to={{ view: "tools", at: "listing" }} className="font-medium underline">Listing budget</Link>
    </div>
  );
}

const SNAGS_ON_SKILL = 3;

// What agents logged about this skill: the count over the measures' window, the newest few, and a link to the rest.
function SkillSnags({ name }: { name: string }) {
  const ctx = useApp();
  const m = ctx.bundle.measures;
  if (!m) return null;
  const mine = M.filterSnags(M.snagList(m), { skill: name });
  const row = M.own(m.skills, name);
  const recent = row && typeof row.snags === "number" ? row.snags : 0;
  return (
    <Card title="Snags" id="skill-snags" eyebrow="what agents logged when this skill let them down"
      actions={mine.length > SNAGS_ON_SKILL ? <Link to={{ view: "snags", skill: name }} className="text-sm font-medium text-primary hover:underline">All {mine.length}</Link> : undefined}>
      <p className="mb-3 text-sm" data-snag-count={recent}>{M.countOf(recent, "snag")} in the last {M.countOf(m.days, "day")}{mine.length > recent ? `, ${mine.length} on record` : ""}.</p>
      {mine.length > 0
        ? <ul className="divide-y">{mine.slice(0, SNAGS_ON_SKILL).map((s: Any) => <SnagItem key={s.id} snag={s} />)}</ul>
        : <Note>None logged. Agents log one with the log-snag skill (<code className="sh-code">{LOG_SNAG}</code> prints it).</Note>}
    </Card>
  );
}

export function CopiesTab({ skill, insts }: { skill: Any; insts: Any[] }) {
  const ctx = useApp();
  const variantOf = new Map(skill.variants.map((v: Any) => [v.variant, v]));
  const registered = new Map<string, string>(skill.variants.flatMap((v: Any) => v.registered_forks.map((r: Any) => [r.instance, r.reason])));
  return (
    <Card title={`Copies (${insts.length}) and variants (${skill.variants.length})`} id="copies"
      eyebrow="the reference is the copy in the first source; the others are compared with it">
      <ul className="divide-y">
        {insts.map((inst) => {
          const variant: Any = variantOf.get(inst.variant);
          const diff = variant && !variant.reference ? M.own(M.own(ctx.bundle.diffs, skill.name), inst.variant) : null;
          return (
            <li key={inst.id} data-instance="" className="space-y-2 py-4">
              <div className="flex flex-wrap items-center gap-2">
                <span data-role={variant && variant.reference ? "reference" : registered.has(inst.id) ? "registered" : "differs"}>{variant && variant.reference ? <Chip className="bg-info-bg text-info">reference</Chip>
                  : registered.has(inst.id) ? <Chip className="bg-fork-bg text-fork">registered fork</Chip>
                    : <Chip className="bg-dup-bg text-dup">differs</Chip>}</span>
                <code className="sh-code">{inst.path}</code>
                {diff && <Link to={{ view: "diff", name: skill.name, variant: inst.variant }} className="ml-auto text-sm font-medium text-primary hover:underline">
                  Compare: {diff.files_changed} {diff.files_changed === 1 ? "file differs" : "files differ"}</Link>}
              </div>
              {inst.parse_error && <p className="flex items-center gap-2 text-sm"><Finding kind="PARSE" /> {inst.parse_error}</p>}
              <div className="flex flex-wrap gap-1.5 text-xs text-muted-foreground">
                {inst.reached_by.length ? inst.reached_by.map((r: Any, i: number) => (
                  <Chip key={i} className={cn(!r.loaded && "line-through")}>{M.toolName(ctx.idx, r.agent_tool)} as {r.listed_as}{r.loaded ? "" : " (another copy wins)"}</Chip>
                )) : <span>no agent tool</span>}
                {inst.sources.map((s: Any) => {
                  const source = ctx.idx.sources.get(s.source);
                  return <Chip key={s.source}>source {s.source}{source ? `: ${source.path}` : ""}{s.tier ? `, tier ${s.tier}` : ""}</Chip>;
                })}
              </div>
              {inst.seen_at.filter((p: string) => p !== inst.path).length > 0 && (
                <Note className="text-xs">Also reached at: {inst.seen_at.filter((p: string) => p !== inst.path).join(", ")}</Note>
              )}
            </li>
          );
        })}
      </ul>
      {registered.size > 0 && <ul className="mt-2 text-xs text-muted-foreground">{[...registered.values()].map((r, i) => <li key={i}>Registered in known_forks: {r}</li>)}</ul>}
    </Card>
  );
}

export function CopyPicker({ insts, value, onChange }: { insts: Any[]; value: Any; onChange: (i: Any) => void }) {
  if (insts.length < 2) return null;
  return (
    <label className="flex flex-wrap items-center gap-2 text-sm">
      <span className="text-muted-foreground">Copy shown</span>
      <select id="copy-pick" value={value.id} className="h-9 max-w-full rounded-full border bg-card px-3 text-sm"
        onChange={(e) => { logAction("skill.copy.pick", {}); onChange(insts.find((i) => i.id === e.target.value) || insts[0]); }}>
        {insts.map((i) => <option key={i.id} value={i.id}>{i.path}</option>)}
      </select>
    </label>
  );
}

export function TextTab({ inst }: { inst: Any }) {
  const ctx = useApp();
  const text = M.own(ctx.bundle.texts, inst.id);
  const { value: body, error } = useBundleFile<string>(text ? text.file : null, "text");
  const front = Object.entries(inst.frontmatter || {});
  const lines = body === null ? [] : M.splitLines(body);
  const fm = body === null ? { end: -1 } : M.splitFrontmatter(lines);
  return (
    <div className="space-y-6">
      <Card title="Front matter" id="front">
        {inst.parse_error && !inst.withheld && <p className="mb-2 flex items-center gap-2 text-sm"><Finding kind="PARSE" />{inst.parse_error}</p>}
        {inst.withheld ? <Note>Not shown: {inst.withheld}.</Note> : front.length ? (
          <Facts rows={front.map(([k, v]) => [<code key={k}>{k}</code>, <span className="whitespace-pre-wrap">{M.formatValue(v)}</span>])} />
        ) : <Note>No front matter could be read.</Note>}
      </Card>
      <Card title="SKILL.md" id="skill-md" eyebrow={inst.path}>
        {!text || !text.file ? <Note>{text && text.withheld ? `Not shown: ${text.withheld}.` : "The text could not be read."}</Note>
          : error ? <Note>The text could not be loaded: {error}</Note>
            : body === null ? <Note><span role="status">Loading the text...</span></Note> : (
              <>
                <Note className="mb-3">{M.countOf(lines.length, "line")}; the shaded lines are the front matter.{text.truncated ? ` Cut at ${ctx.bundle.caps.text_bytes} bytes; the file has ${text.bytes}.` : ""}</Note>
                <pre tabIndex={0} aria-label="SKILL.md, numbered" className="max-h-[70vh] overflow-auto rounded-xl bg-muted/50 py-3 font-mono text-xs leading-relaxed">
                  {lines.map((line: string, i: number) => (
                    <span key={i} data-line={i <= fm.end ? "fm" : "body"} className={cn("grid grid-cols-[3.5rem_1fr] pr-4", i <= fm.end && "bg-info-bg/60")}>
                      <span aria-hidden className="select-none pr-3 text-right text-muted-foreground/70">{i + 1}</span>
                      <span className="whitespace-pre-wrap break-words">{line || " "}</span>
                    </span>
                  ))}
                </pre>
              </>
            )}
      </Card>
    </div>
  );
}

export function FilesTab({ inst }: { inst: Any }) {
  const ctx = useApp();
  const files = M.own(ctx.bundle.files, inst.id) || { items: [], total: 0, truncated: false, basis: null };
  return (
    <Card title={`Files (${files.total})`} id="files" eyebrow={inst.path}>
      <Note className="mb-3">{files.basis === "git" ? "The files git lists for this folder, which the variant hash covers."
        : "The files found by walking the folder, less the ignore list, which the variant hash covers."}</Note>
      <ul className="divide-y font-mono text-xs">
        {files.items.map((f: Any) => (
          <li key={f.path} className="flex items-center gap-3 py-2">
            <span className="min-w-0 flex-1 break-all">{f.path}</span>
            {f.link && <Chip>link</Chip>}
            <span className="wb-num text-muted-foreground">{f.bytes} B</span>
          </li>
        ))}
      </ul>
      {files.truncated && <Note className="mt-3">Only the first {files.items.length} of {files.total} files are listed.</Note>}
    </Card>
  );
}

export function EvalsTab({ name }: { name: string }) {
  const ctx = useApp();
  const records = M.evalRecords(ctx.bundle);
  if (!records) return <Note>{NO_MEASURES}</Note>;
  const mine = records.filter((r: Any) => r.skill === name);
  return (
    <Card title="Evals" id="skill-evals" actions={(
      <div className="flex flex-wrap gap-3 text-sm">
        <Link to={{ view: "setup", skill: name }}>Set up a with/without test</Link>
        <Link to={{ view: "setup", skill: name, candidate: true }}>Test a new version</Link>
      </div>
    )}>
      {mine.length === 0 ? <Note>Nothing about this skill has been evaluated yet.</Note> : (
        <ul className="divide-y">
          {mine.map((r: Any) => {
            const st = M.recordState(r);
            const c = r.kind === "new-version" ? r.comparisons.candidate_vs_current : r.comparisons.vs_without;
            return (
              <li key={r.id} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 py-3 sm:grid-cols-[auto_minmax(0,1fr)_12rem]">
                <Verdict kind={st.kind} word={st.word} />
                <Link to={{ view: "result", name, id: r.id }}>{r.kind === "new-version" ? "New version" : "With/without"}, <When iso={r.generated_at} /></Link>
                {c && <Track interval={c.interval} rate={c.win_rate} kind={st.kind} className="hidden sm:block" />}
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
