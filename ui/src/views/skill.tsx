// One skill: its verdict and the one thing to do about it lead, then a score strip (does it help, runs, cost, size)
// and five tabs, each its own address: overview (measures), copies, SKILL.md, evals and files. A diff page compares
// a copy with the reference.

import { useEffect, useState } from "react";
import { AlertTriangle, ArrowLeft, FlaskConical, Wand2 } from "lucide-react";
import { StatCard } from "@/components/workbench/stat-card";
import { logAction } from "@/components/workbench/log";
import { cn } from "@/lib/utils";
import { getText, getJSON } from "../app/files";
import { Page, ToolPicker } from "../app/frame";
import {
  type Any, Card, Chip, CopyBlock, Facts, Finding, Link, LinkSegments, M, NO_MEASURES, Note, Paths, Track, Verdict, When, useApp,
} from "../app/core";
import { LOG_SNAG, SnagItem } from "./snags";

const MEASURES: Array<[string, string]> = [
  ["Usage", "skill-hall usage: the skill-use events an agent tool's hook writes"],
  ["Files read", "the read hook (Claude Code): each file in the skill's own folder a run read"],
  ["Cost", "skill-hall usage collect: the cost an agent tool reports while the skill is active"],
  ["Does it help", "the with/without test: with the skill, without it and with a placebo, judged blind"],
  ["Latest new version", "the new-version test (--candidate): the only gate that accepts a skill edit"],
  ["Lint", "skill-hall lint: the Agent Skills reference validator, on the skill's reference copy"],
  ["Scan", "skill-hall scan: Gitleaks, Bandit and Semgrep over the skill's folder"],
];
const ROLE_WORDS: Record<string, string> = {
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

// The one thing to do about this skill, the worst first.
function Action({ skill, f, insts }: { skill: Any; f: Any; insts: Any[] }) {
  const ctx = useApp();
  const name = skill.name;
  if (f.kind === "HURTS") {
    const rec = M.latestHelpRecord(ctx.bundle, name);
    return (
      <div data-callout="hurts" className="wb-enter rounded-2xl bg-hurts-bg p-5 text-hurts ring-1 ring-hurts/30">
        <p className="flex items-start gap-2 font-semibold"><AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />{M.hurtSentence(f.cell, rec)}
          {M.verdictKind(f.cell.vs_placebo) === "hurts" ? " It lost against the placebo too." : ""}</p>
        <p className="mt-2 text-sm text-foreground">Take it out of the folders that load it, or improve it and test the new version.</p>
        <p className="mt-3 flex flex-wrap gap-4 text-sm">
          {rec && <Link to={{ view: "result", name, id: rec.id }}>Open the result</Link>}
          <Link to={{ view: "setup", skill: name, candidate: true }}>Test a new version</Link>
          <Link to={{ view: "improve" }}>Propose an improvement</Link>
        </p>
      </div>
    );
  }
  let body;
  if (f.kind === "DUPLICATE") {
    const ref = insts.find((i) => i.variant === skill.reference_variant);
    const keep = ref && (f.paths || []).includes(ref.path) ? ref.path : null;
    body = (
      <>
        <p><strong>{M.toolName(ctx.idx, f.agent_tool)} lists {name} {M.countOf((f.listed_as || f.paths || []).length, "time")}.</strong>{" "}
          {keep ? <>Keep the reference copy at <code className="sh-code">{keep}</code> and remove or rename the others, or turn off the plugin that brings one in.</>
            : "Decide which copy it should load, then remove or rename the others, or turn off the plugin that brings one in."}</p>
        <Paths paths={f.paths} />
        <p className="mt-2 text-sm"><Link to={{ view: "skill", name, tab: "copies" }}>See the copies</Link></p>
      </>
    );
  } else if (f.kind === "FORK") {
    const forks = (f.instances || []).map((id: string) => ctx.idx.instances.get(id)).filter(Boolean);
    const first = forks[0];
    const diff = first && M.own(M.own(ctx.bundle.diffs, name), first.variant);
    body = (
      <>
        <p><strong>{M.countOf(forks.length || 1, "copy", "copies")} {forks.length === 1 ? "differs" : "differ"} from the reference.</strong>{" "}
          Make it match the reference, or register it as a known fork with the reason it differs.</p>
        {diff && <p className="mt-2 text-sm"><Link to={{ view: "diff", name, variant: first.variant }}>Compare the copies</Link></p>}
        {forks.map((inst: Any) => (
          <details key={inst.id} className="mt-3">
            <summary className="cursor-pointer text-sm font-medium" onClick={() => logAction("fork.register.open", { skill: name })}>Register as a known fork</summary>
            <Note className="my-2">Add these lines to the configuration file, with the real reason. skill-hall picks them up at the next scan.</Note>
            <CopyBlock text={M.knownForkSnippet(inst.path)} label="The lines to add to the configuration" name="known-fork" />
          </details>
        ))}
      </>
    );
  } else if (f.kind === "PARSE") {
    body = (
      <>
        <p><strong>The front matter cannot be read.</strong> {f.message}</p>
        <Paths paths={f.paths} />
        <p className="mt-2 text-sm"><Link to={{ view: "skill", name, tab: "text" }}>Open SKILL.md</Link></p>
      </>
    );
  } else body = <p>{f.message}</p>;
  return (
    <div data-callout={f.kind.toLowerCase()} className="sh-card wb-enter space-y-1 p-5 text-sm">
      <div className="mb-2"><Finding kind={f.kind} /></div>
      {body}
    </div>
  );
}

function Strip({ name, reference }: { name: string; reference: Any }) {
  const ctx = useApp();
  const { tiles, measured } = M.skillTiles(ctx.bundle.measures, name, reference);
  return (
    <div className="space-y-2">
      <div className={cn("grid grid-cols-1 gap-4 sm:grid-cols-2", tiles.length > 2 && "xl:grid-cols-4")}>
        {tiles.map((t: Any) => (
          <div key={t.key} data-tile={t.key} className="min-w-0">
            <StatCard className={cn("h-full", t.kind === "hurts" && "ring-1 ring-hurts/40")} stat={{
              label: t.label,
              value: <span className={cn("text-4xl", t.kind === "hurts" && "text-hurts", t.kind === "helps" && "text-helps")}>{t.value}</span>,
              detail: (
                <span className="flex min-w-0 flex-wrap items-center gap-2">
                  {t.kind && <Verdict kind={t.kind} word={t.word} />}
                  {t.key === "help" && t.kind === "untested"
                    ? <Link to={{ view: "setup", skill: name }}>Set up its test</Link> : <span className="min-w-0">{t.sub}</span>}
                </span>
              ),
            }} />
          </div>
        ))}
      </div>
      {!measured && <Note><span data-state="no-measures">Use, cost and test results are measured on the machine that runs skill-hall ui; a published page leaves them out.</span></Note>}
    </div>
  );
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

function OverviewTab({ skill, insts, reference, more }: { skill: Any; insts: Any[]; reference: Any; more: Any[] }) {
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

function CopiesTab({ skill, insts }: { skill: Any; insts: Any[] }) {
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

function CopyPicker({ insts, value, onChange }: { insts: Any[]; value: Any; onChange: (i: Any) => void }) {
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

function TextTab({ inst }: { inst: Any }) {
  const ctx = useApp();
  const text = M.own(ctx.bundle.texts, inst.id);
  const [body, setBody] = useState<string | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    setBody(null);
    setError("");
    if (!text || !text.file) return;
    let live = true;
    getText(text.file).then((b) => live && setBody(b), (e: Error) => live && setError(e.message));
    return () => { live = false; };
  }, [text]);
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

function FilesTab({ inst }: { inst: Any }) {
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

function EvalsTab({ name }: { name: string }) {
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

const chosenCopy = new Map<string, string>();

export function SkillView() {
  const ctx = useApp();
  const skill = ctx.idx.skills.get(ctx.route.name);
  const insts: Array<Any> = skill ? skill.instances.map((id: string) => ctx.idx.instances.get(id)).filter(Boolean) : [];
  const reference = skill ? insts.find((i) => i.variant === skill.reference_variant) || insts[0] : null;
  const preferred = skill ? insts.find((i) => i.id === chosenCopy.get(skill.name)) || (ctx.tool && insts.find((i) => M.loadedBy(i, ctx.tool))) || reference : null;
  const [copy, setCopy] = useState<Any>(preferred);
  useEffect(() => setCopy(preferred), [ctx.route.name]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!skill) {
    return (
      <Page title="No skill by that name" crumbs={["skill-hall", "skills"]}>
        <p>This catalog has no skill named <code className="sh-code">{ctx.route.name}</code>. <Link to={{ view: "skills" }}>Go to the skills</Link></p>
      </Page>
    );
  }
  const tab = M.SKILL_TABS.includes(ctx.route.tab) ? ctx.route.tab : "overview";
  const actions = M.skillActions(ctx.idx, ctx.tool, ctx.bundle.measures, skill.name);
  const shared = M.sharedBy(ctx.idx, skill);
  const kinds = [...new Set(actions.map((f: Any) => f.kind))] as string[];
  const m = ctx.bundle.measures;
  const ww = m ? (M.own(m.skills, skill.name) || {}).with_without : null;
  const help = M.helpState(ww);
  const pick = (i: Any) => { chosenCopy.set(skill.name, i.id); setCopy(i); };
  const desc = reference && reference.withheld ? `No description shown: ${reference.withheld}.` : reference && reference.description ? reference.description : "No description.";
  return (
    <Page tabTitle={tab === "overview" ? skill.name : `${skill.name}: ${M.SKILL_TAB_LABELS[tab]}`}
      crumbs={["skills", skill.name]}
      title={<span className="flex flex-wrap items-center gap-3 break-all"><span data-name="">{skill.name}</span> {m && <Verdict kind={help.kind} word={help.word} size="lg" />}</span>}
      actions={(
        <div className="flex flex-wrap items-center gap-2">
          <Link to={{ view: "setup", skill: skill.name, candidate: help.kind === "hurts" }} log="evaluation.new"
            className="wb-glow inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
            <FlaskConical className="size-4" aria-hidden /> {help.kind === "hurts" ? "Test a new version" : help.kind === "untested" ? "Set up its test" : "Test again"}
          </Link>
          <Link to={{ view: "improve" }} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-muted px-4 text-sm font-medium hover:bg-accent">
            <Wand2 className="size-4" aria-hidden /> Improve
          </Link>
        </div>
      )}
      lede={<span className="line-clamp-3">{desc}</span>}>
      <p className="-mt-2"><Link to={{ view: "skills" }} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-3.5" aria-hidden />All skills</Link></p>
      {(kinds.length > 0 || shared) && (
        <div className="flex flex-wrap gap-2">{kinds.map((k) => <Finding key={k} kind={k} />)}{shared ? <Chip>shared by {shared} agent tools</Chip> : null}</div>
      )}
      {actions.length > 0 && <Action skill={skill} f={actions[0]} insts={insts} />}
      <Strip name={skill.name} reference={reference} />
      {ww && Array.isArray(ww.interval) && (
        <div className="sh-card grid items-center gap-3 p-5 sm:grid-cols-[10rem_minmax(0,1fr)_auto]">
          <span className="sh-mono-label">Blind win rate</span>
          <Track interval={ww.interval} rate={ww.win_rate} kind={M.verdictKind(ww.verdict)} />
          <span className="font-mono text-xs text-muted-foreground">{M.helpNumbers(ww)}</span>
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <LinkSegments label="Parts of this skill's page" value={tab}
          options={M.SKILL_TABS.map((t: string) => [t, M.SKILL_TAB_LABELS[t], { view: "skill", name: skill.name, tab: t }])} />
        <ToolPicker />
      </div>
      <div id="skill-panel" data-tab={tab}>
        {tab === "copies" ? <CopiesTab skill={skill} insts={insts} />
          : tab === "text" ? <div className="space-y-4"><CopyPicker insts={insts} value={copy || reference} onChange={pick} /><TextTab inst={copy || reference} /></div>
            : tab === "files" ? <div className="space-y-4"><CopyPicker insts={insts} value={copy || reference} onChange={pick} /><FilesTab inst={copy || reference} /></div>
              : tab === "evals" ? <EvalsTab name={skill.name} />
                : <OverviewTab skill={skill} insts={insts} reference={reference} more={actions.slice(1)} />}
      </div>
    </Page>
  );
}

const ROW_STYLE: Record<string, string> = { add: "bg-helps-bg/70", del: "bg-hurts-bg/70", hunk: "bg-info-bg/60 text-info", meta: "text-muted-foreground", ctx: "" };

// With an agent tool chosen: whether it loads this copy or another one.
function copyLine(ctx: Any, skill: Any, variant: Any) {
  const who = M.toolName(ctx.idx, ctx.tool);
  const mine = skill.instances.map((id: string) => ctx.idx.instances.get(id)).filter((i: Any) => i && i.variant === variant.variant);
  return mine.some((i: Any) => M.loadedBy(i, ctx.tool)) ? `${who} loads this copy.` : `${who} loads another copy, not this one.`;
}

export function DiffView() {
  const ctx = useApp();
  const skill = ctx.idx.skills.get(ctx.route.name);
  const variant = skill && skill.variants.find((v: Any) => v.variant === ctx.route.variant);
  const entry = variant && M.own(M.own(ctx.bundle.diffs, skill.name), variant.variant);
  const [d, setD] = useState<Any>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!entry) return;
    let live = true;
    getJSON(entry.file).then((x) => live && setD(x), (e: Error) => live && setError(e.message));
    return () => { live = false; };
  }, [entry]);
  if (!entry) {
    return (
      <Page title="No differences recorded" crumbs={["skills", ctx.route.name || ""]}>
        <p>This catalog has no differences for that copy. {skill && <Link to={{ view: "skill", name: skill.name }}>Back to {skill.name}</Link>}</p>
      </Page>
    );
  }
  const changed = d ? d.files.filter((f: Any) => f.status !== "same") : [];
  return (
    <Page title={`Differences in ${skill.name}`} crumbs={["skills", skill.name, "diff"]}>
      {ctx.tool && <p data-shown={ctx.tool} className="-mt-2 text-sm text-muted-foreground">{copyLine(ctx, skill, variant)}</p>}
      <p className="-mt-2"><Link to={{ view: "skill", name: skill.name, tab: "copies" }} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-3.5" aria-hidden />Back to {skill.name}</Link></p>
      {error ? <Note>The differences could not be loaded: {error}</Note> : !d ? <Note><span role="status">Loading the differences...</span></Note> : (
        <>
          <Card>
            <Facts rows={[["Reference", <code className="sh-code">{d.reference.path}</code>], ["This copy", <code className="sh-code">{d.copy.path}</code>]]} />
            <p className="mt-3 text-sm">{changed.length} {changed.length === 1 ? "file differs" : "files differ"}; {d.files.length - changed.length} {d.files.length - changed.length === 1 ? "is" : "are"} the same.
              {d.truncated ? ` The diff is cut at ${ctx.bundle.caps.diff_lines} lines.` : ""}</p>
          </Card>
          {changed.map((f: Any) => {
            const stats = M.diffStats(f);
            return (
              <Card key={f.path} title={<span className="break-all font-mono text-base">{f.path}</span>}
                actions={<span className="flex items-center gap-2 font-mono text-xs"><Chip>{f.status}</Chip>{f.status !== "binary" && <><span className="text-helps">+{stats.adds}</span><span className="text-hurts">-{stats.dels}</span></>}</span>}>
                {f.status === "binary" || (f.lines.length === 0 && f.sizes)
                  ? <Note>Binary, or too large or too long to compare line by line; sizes {f.sizes?.[0] ?? "absent"} and {f.sizes?.[1] ?? "absent"} bytes.</Note>
                  : (
                    <pre tabIndex={0} aria-label={`Changes to ${f.path}`} className="max-h-[70vh] overflow-auto rounded-xl bg-muted/40 py-2 font-mono text-xs leading-relaxed">
                      {M.diffRows(f.lines).map((row: Any, i: number) => <span key={i} data-row={row.kind} className={cn("block whitespace-pre-wrap break-words px-3", ROW_STYLE[row.kind] || "")}>{row.text || " "}</span>)}
                    </pre>
                  )}
                {f.truncated && <Note className="mt-2">The diff of this file is cut short.</Note>}
              </Card>
            );
          })}
        </>
      )}
    </Page>
  );
}

export { ROLE_WORDS };
