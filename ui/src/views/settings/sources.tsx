// Settings, Sources: the skills folders in the file, in order of precedence, with Add a source.

import { AddSource } from "../../app/add-source";
import { type Any, Chip, M, Note, useApp } from "../../app/core";
import { Block, Change, gitWords, LAYOUT_WORDS, Row } from "./shared";

export function Sources({ s }: { s: Any }) {
  const ctx = useApp();
  const found = ctx.idx.catalog.sources;
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Note>The skills folders you maintain, in order of precedence: where two hold a skill of the same name, the copy in the earlier one is the reference.</Note>
        <AddSource />
      </div>
      {s.sources.length === 0 ? <Note><span data-state="no-sources">The file lists no source; only the agent tools' folders are read.</span></Note> : (
        <ol aria-label="Sources" className="space-y-2">
          {s.sources.map((entry: Any, i: number) => {
            const scan = found.find((f: Any) => f.index === i + 1) || null;
            return (
              <Row key={i} data={{ source: String(i + 1) }}>
                <div className="flex flex-wrap items-center gap-2"><span className="font-mono text-xs text-muted-foreground">{i + 1}.</span><code className="sh-code">{entry.path}</code>
                  {scan && scan.exists === false && <Chip className="bg-hurts-bg text-hurts">not found</Chip>}</div>
                <p className="mt-1 text-xs text-muted-foreground">Layout {LAYOUT_WORDS[entry.layout] || entry.layout}{scan ? ` · ${M.countOf(scan.skills || 0, "skill")} · ${gitWords(scan.git)}` : ""}</p>
                <Change summary={`Remove source ${i + 1}: copy the change`} text={M.sourcesYaml(s.sources, i)} />
              </Row>
            );
          })}
        </ol>
      )}
      <Block title="In the file" text={M.sourcesYaml(s.sources)} />
      <Block title="Or add one in the file" text={M.sourcesYaml([...s.sources, { path: "~/your/skills", layout: "flat" }])} help="Replace the last line with your folder; layout: tiers for <tier>/<name>/SKILL.md." />
    </>
  );
}
