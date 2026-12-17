// Add a source from the page: the kit's check-then-add dialog (wb-add-folder) over POST /api/sources/check and /add.
// Check reads the folder and writes nothing; Add writes one entry into the configuration, waits for the rescan it
// starts, and reloads so every view shows the new skills (no toast: sonner injects a <style>, which the page's
// policy refuses). A published copy has no server to ask: the dialog then says
// to run the command instead.

import { useState } from "react";
import { FolderPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AddFolder, type FolderCheck } from "@/components/workbench/add-folder";
import { logAction } from "@/components/workbench/log";
import { addSource, checkSource, finished, getJob, Refused, type Job, type SourceCheck } from "../api";
import { M } from "./core";

const LAYOUTS = [
  { value: "flat", label: "Flat", description: "<name>/SKILL.md" },
  { value: "tiers", label: "Tiers", description: "<tier>/<name>/SKILL.md" },
];
export const ADD_SOURCE_COMMAND = "skill-hall source add ~/your/skills";

function plain(e: unknown): Error {
  if (e instanceof Refused && [404, 405, 503].includes(e.status))
    return new Error(`This copy of the page cannot change the configuration. On the machine, run: ${ADD_SOURCE_COMMAND}`);
  return e instanceof Error ? e : new Error("The folder could not be checked.");
}

function shown(c: SourceCheck): FolderCheck {
  const n = c.layout === "tiers" ? c.tiers : c.flat;
  const facts = [`${M.countOf(n, "skill")} ${c.layout === "tiers" ? "in tiers" : ""}`.trim(), c.git ? "in a git repository" : "not in a git repository"];
  const warning = n === 0 ? "No SKILL.md found yet. It is added anyway and read on every scan."
    : c.overlaps.length ? `It overlaps the source ${c.overlaps.join(", ")}: copies in both are read twice.`
      : c.partial ? "A large folder: the count covers part of it." : undefined;
  return { ok: true, path: c.path, facts, sample: c.sample, warning, options: LAYOUTS, suggested: c.layout };
}

async function waitFor(job: Job | null) {
  for (let i = 0; job && Number.isInteger(job.id) && i < 240; i += 1) {
    const now = await getJob(job.id).catch(() => null);
    if (!now || finished(now)) break;
    await new Promise((done) => { setTimeout(() => done(null), 500); });
  }
}

/** The Add a source button and its dialog. */
export function AddSource({ variant = "default", label = "Add a source" }: { variant?: "default" | "outline"; label?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button type="button" variant={variant} className="wb-press" data-action="add-source" onClick={() => setOpen(true)}>
        <FolderPlus className="size-4" aria-hidden /> {label}
      </Button>
      <AddFolder name="source" open={open} onOpenChange={setOpen} title="Add a source"
        body="A folder of skills you keep, read on every scan. Where two sources hold a skill of the same name, the one listed first is the reference."
        label="Skills folder" placeholder="~/skills" optionLabel="Layout" addLabel="Add and scan"
        check={async (p) => {
          let r;
          try {
            r = await checkSource(p);
          } catch (e) {
            throw plain(e);
          }
          return r.check ? shown(r.check) : { ok: false, problem: r.problem ?? "This folder cannot be added." };
        }}
        add={async (p, layout) => {
          let r;
          try {
            r = await addSource(p, layout);
          } catch (e) {
            throw plain(e);
          }
          logAction("source.added", { path: r.added.path });
          await waitFor(r.job);
          window.location.reload();
        }}
        footnote={<>Or from a terminal: <code className="font-mono">{ADD_SOURCE_COMMAND}</code></>} />
    </>
  );
}
