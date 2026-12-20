// Settings, Known forks: copies meant to differ from the reference.

import { type Any, M, Note } from "../../app/core";
import { Block, Change, Row } from "./shared";

export function Forks({ s }: { s: Any }) {
  return (
    <>
      <Note>Copies meant to differ from the reference, registered by location with the reason.</Note>
      {s.known_forks.length === 0 ? <Note><span data-state="no-forks">The file registers no fork.</span></Note> : (
        <ul aria-label="Known forks" className="space-y-2">
          {s.known_forks.map((f: Any, i: number) => (
            <Row key={f.path}><code className="sh-code">{f.path}</code><p className="mt-1 text-sm">{f.reason}</p>
              <Change summary="Remove this fork: copy the change" text={M.forksYaml(s.known_forks, i)} /></Row>
          ))}
        </ul>
      )}
      <Block title="In the file" text={M.forksYaml(s.known_forks)} />
      <Block title="Register a fork" text={M.forksYaml([...s.known_forks, { path: "~/path/to/the/copy", reason: "why it differs" }])} help="Replace the last entry with the copy's folder and why it is meant to differ." />
    </>
  );
}
