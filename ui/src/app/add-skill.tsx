// Add a skill from the page: the kit's check-then-add dialog (wb-import-from) over POST /api/skills/check and /add.
// Check reads a GitHub link, or an uploaded SKILL.md or .zip, into a staged copy and writes nothing in a skills folder;
// Add copies that copy, as checked, into the chosen folder, waits for the rescan it starts and opens the new skill. A
// published copy has no server to ask: the dialog then says to run the command instead.

import { useState } from "react";
import { PackagePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ImportFrom, type ImportCheck, type ImportSource } from "@/components/workbench/import-from";
import { logAction } from "@/components/workbench/log";
import { addSkill, checkSkill, Refused, type SkillCheck, type SkillFrom, waitForJob } from "../api";
import { M, useApp } from "./core";

const MAX_BYTES = 8_000_000; // addskill.MAX_UPLOAD
const ADD_SKILL_COMMAND = "skill-hall skill add LINK-OR-FILE";

function plain(e: unknown): Error {
  if (e instanceof Refused && [404, 405, 503].includes(e.status))
    return new Error(`This copy of the page cannot add skills. On the machine, run: ${ADD_SKILL_COMMAND}`);
  return e instanceof Error ? e : new Error("It could not be checked.");
}

async function base64(file: File): Promise<string> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let text = "";
  for (let i = 0; i < bytes.length; i += 0x8000) text += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(text);
}

async function fromSource(s: ImportSource): Promise<SkillFrom> {
  return s.kind === "link" ? { link: s.url } : { file: { name: s.file.name, data: await base64(s.file) } };
}

function shown(c: SkillCheck): ImportCheck {
  const o = c.origin;
  const from = o.kind === "github" ? `from ${o.repo} at ${o.commit.slice(0, 7)}` : `from ${o.file}`;
  const v = c.validator;
  const facts = [M.countOf(c.files.length, "file"), from, ...(c.license ? [c.license] : []),
    v === null ? "validator not installed" : v.passed ? "validator passed" : `validator: ${M.countOf(v.total, "problem")}`];
  return { ok: true, title: c.name, summary: c.description || undefined, facts, files: c.files,
    warning: c.warnings.length ? c.warnings.join(" ") : undefined,
    options: c.destinations, suggested: c.suggested, ref: c.id };
}

/** The Add a skill button and its dialog. */
export function AddSkill({ variant = "default", label = "Add a skill", link, size, title }: {
  variant?: "default" | "outline"; label?: string;
  /** Open the dialog with this GitHub link given and checked (an Add button in a list of skills). */
  link?: string; size?: "sm" | "default";
  /** The button's accessible name, when its label alone ("Add") does not say what it adds. */
  title?: string;
}) {
  const [open, setOpen] = useState(false);
  const { go } = useApp();
  return (
    <>
      <Button type="button" variant={variant} size={size} className="wb-press" data-action={link ? "add-listed-skill" : "add-skill"}
        aria-label={title} onClick={() => setOpen(true)}>
        <PackagePlus className="size-4" aria-hidden /> {label}
      </Button>
      <ImportFrom name="skill" open={open} onOpenChange={setOpen} title="Add a skill" link={link}
        body="From a GitHub link, a SKILL.md, or a .zip of one skill folder with its subfolders. It is copied into one of your skills folders."
        linkLabel="GitHub link" linkPlaceholder="https://github.com/owner/repo/tree/main/skills/name"
        fileLabel="Or upload a SKILL.md or .zip" accept=".md,.zip,application/zip" maxBytes={MAX_BYTES}
        fileHint="A .zip holds one skill folder: SKILL.md at its top, with references/, scripts/ and the rest. Up to 8 MB."
        optionLabel="Add to" addLabel="Add and scan"
        check={async (s) => {
          let r;
          try {
            r = await checkSkill(await fromSource(s));
          } catch (e) {
            throw plain(e);
          }
          return r.check ? shown(r.check) : { ok: false, problem: r.problem ?? "This skill cannot be added." };
        }}
        add={async (_s, to, c) => {
          if (!c.ref || !to) throw new Error("Check it again first.");
          let r;
          try {
            r = await addSkill(c.ref, to);
          } catch (e) {
            throw plain(e);
          }
          logAction("skill.added", { name: r.added.name });
          await waitForJob(r.job);
          go({ view: "skill", name: r.added.name });
          window.location.reload();
        }}
        footnote={<>Or from a terminal: <code className="font-mono">{ADD_SKILL_COMMAND}</code></>} />
    </>
  );
}
