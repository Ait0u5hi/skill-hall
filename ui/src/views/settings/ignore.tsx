// Settings, Ignore list: patterns left out of every copy's content hash.

import { type Any, M, Note } from "../../app/core";
import { Block, Change, Row } from "./shared";

export function Ignore({ s }: { s: Any }) {
  return (
    <>
      <Note>Patterns left out of every copy's content hash, on top of git's own ignore rules. A pattern ending in / is a folder name at any depth.</Note>
      {s.ignore.length === 0 ? <Note><span data-state="no-ignore">The file adds no pattern.</span></Note> : (
        <ul aria-label="Ignore patterns" className="space-y-2">
          {s.ignore.map((p: string, i: number) => <Row key={p}><code className="sh-code">{p}</code><Change summary={`Remove ${p}: copy the change`} text={M.ignoreYaml(s.ignore, i)} /></Row>)}
        </ul>
      )}
      <Block title="In the file" text={M.ignoreYaml(s.ignore)} />
      <Block title="Add a pattern" text={M.ignoreYaml([...s.ignore, "*.tmp"])} help="Replace the last line with your pattern." />
    </>
  );
}
