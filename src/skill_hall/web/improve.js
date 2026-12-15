// The Improve page: the tools that propose new versions of skills, and the proposals kept on this machine, each with
// what the evaluation of exactly its candidate decided. A proposer only proposes: SkillOpt, a team's own loop, a
// person. The only thing that accepts a candidate is the evaluator's --candidate run, and `skill-hall improve apply`
// copies one over the skill only when such a record accepts it against the version in use. Each step is the command
// to run, with Copy; an accepted proposal with one copy to go to can also be applied from here (POST
// api/improve/apply, which goes through the same check). bundle.improve (improve.improve_view) is written for the
// local view only.

import { confirmButton, postJSON, reloadAfter } from "./actions.js";
import { el, hashLink } from "./dom.js";
import { copyButton, evalTabs, verdictChip, when as whenEl } from "./evals.js";
import { countOf, shellWord } from "./model.js";

const NO_IMPROVE = "This page was made without the proposals (a published site leaves them out). "
  + "Run skill-hall ui on this machine to see it.";
const STATUS = {
  accepted: ["accepted", "helps", "An evaluation accepted exactly this candidate against the version it was made from."],
  "not-accepted": ["not accepted", "hurts", "The newest evaluation of this candidate did not accept it."],
  "not-evaluated": ["not evaluated", "none", "No evaluation has judged this candidate yet."],
};

function heading(text) {
  return el("h1", { tabindex: "-1" }, text);
}

function command(text, label) {
  const pre = el("pre", { class: "command", "aria-label": label }, text);
  return [pre, copyButton(pre)];
}

function proposeCommand(p) {
  const words = ["skill-hall", "improve", "propose", "SKILL_DIR", "--proposer", p.name];
  if (p.name === "file") words.push("--candidate", "PATH");
  if (p.name === "command") words.push("--command", "'PROGRAM ARGS'");
  return words.map((w, i) => (i < 3 || w.startsWith("'") || w === w.toUpperCase() ? w : shellWord(w))).join(" ");
}

function proposersCard(imp) {
  return el("section", { class: "card", "aria-labelledby": "i-proposers", data: { card: "proposers" } },
    el("h2", { id: "i-proposers" }, "Proposers"),
    el("p", { class: "note" }, "Each gets a scratch copy of the skill folder without its evals, and nothing else of yours. "
      + "What it hands back is checked (same name, evals untouched, no link, a real change) and kept. Its own verdict, "
      + "such as SkillOpt's, is recorded and decides nothing."),
    imp.proposers_error ? el("p", { class: "note", data: { note: "proposers-error" } },
      `proposers.yaml was not read: ${imp.proposers_error}`) : null,
    el("ul", { class: "proposers" }, imp.proposers.map((p) => el("li", { data: { proposer: p.name } },
      el("div", { class: "proposer-head" }, el("strong", {}, p.name),
        verdictChip("none", p.builtin ? "built in" : "yours"),
        el("span", { class: "note" }, p.about)),
      ...command(proposeCommand(p), `Propose with ${p.name}`)))),
    el("p", { class: "note" }, "Add your own loop under proposers: in proposers.yaml beside the configuration file. "
      + "It runs with SKILL_HALL_SKILL_DIR (the copy to edit) and SKILL_HALL_OUT (a folder for a new SKILL.md)."));
}

// The evaluator's command words, as the bundle names them (bundle.commands.evaluate).
function evaluator(ctx) {
  const words = (ctx.bundle.commands || {}).evaluate;
  return Array.isArray(words) && words.length ? words : ["skill-hall", "COMMAND"];
}

// A path for the shell: "~/" stays bare so the shell expands it; the rest is quoted when it needs to be.
function pathWord(path) {
  return path.startsWith("~/") ? `~/${shellWord(path.slice(2))}` : shellWord(path);
}

function candidatePath(imp, p) {
  return `${imp.state || "~/.local/state/skill-hall"}/improve/${p.id}/candidate/${p.skill}/SKILL.md`;
}

async function applyIt(p) {
  const [status, said] = await postJSON("api/improve/apply", { proposal: p.id });
  if (status !== 200 || !said) throw new Error((said && said.error) || `The server refused (${status}).`);
  reloadAfter(said.job);
  return `Applied to ${said.folder}${said.note ? ` (${said.note})` : ""}; reading the skills again...`;
}

function applyStep(ctx, imp, p, cand) {
  const targets = p.targets || [];
  const folder = pathWord(cand.replace(/\/SKILL\.md$/, ""));
  if (targets.length === 0) {
    return [el("p", { class: "note", data: { apply: "none" } }, "No copy of the skill is still the version this was made "
      + "from, so there is nothing to apply it to: propose again from the version in use.")];
  }
  const commands = targets.map((t) => command(`skill-hall improve apply ${folder} ${pathWord(t)}`, `Apply ${p.skill}`));
  if (targets.length > 1 || ctx.bundle.signin !== true) return commands.flat();
  return [confirmButton("Apply", `Copy this candidate over ${targets[0]}? The version there now is replaced.`,
    () => applyIt(p), { apply: p.id }), ...commands.flat()];
}

function proposalRow(ctx, imp, p) {
  const [word, kind, sub] = STATUS[p.status] || STATUS["not-evaluated"];
  const cand = candidatePath(imp, p);
  const next = p.status === "accepted"
    ? applyStep(ctx, imp, p, cand)
    : p.status === "not-evaluated"
      ? command([...evaluator(ctx), "SPEC", "--skill", shellWord(p.skill), "--candidate", pathWord(cand)].join(" "),
        `Evaluate ${p.skill}`)
      : [];
  return el("li", { class: "proposal", data: { proposal: p.id, status: p.status } },
    el("div", { class: "proposal-head" },
      hashLink({ view: "skill", name: p.skill }, p.skill),
      verdictChip(kind, word),
      el("span", { class: "note" }, `by ${p.proposer.name || "an unknown proposer"}`, p.generated_at ? ", " : "",
        p.generated_at ? whenEl(p.generated_at) : "", p.claimed ? " · the proposer claimed a result (not a verdict)" : "")),
    el("p", { class: "note" }, sub, " ",
      p.judged ? hashLink({ view: "result", name: p.skill, id: p.judged.id }, "See the result") : ""),
    ...next);
}

export function improveView(ctx) {
  const imp = ctx.bundle.improve;
  if (!imp) return { title: "Improve", node: el("div", {}, heading("Improve"), evalTabs("improve"), el("p", {}, NO_IMPROVE)) };
  const loads = (p) => {
    const skill = ctx.idx.skills.get(p.skill);
    return !ctx.tool || !skill || (skill.agent_tools || []).includes(ctx.tool);
  };
  const shown = imp.proposals.filter(loads);
  const accepted = imp.proposals.filter((p) => p.status === "accepted").length;
  const node = el("div", { class: "improve" },
    heading("Improve"),
    evalTabs("improve"),
    el("p", { class: "lede" }, "Tools propose new versions of skills; only an evaluation accepts one. ",
      `${countOf(imp.proposals_total, "proposal")} kept, ${accepted} accepted.`),
    el("div", { class: "improve-grid" },
      el("section", { class: "card", "aria-labelledby": "i-proposals", data: { card: "proposals" } },
        el("h2", { id: "i-proposals" }, "Proposals"),
        shown.length
          ? el("ul", { class: "proposals" }, shown.map((p) => proposalRow(ctx, imp, p)))
          : el("p", { class: "note", data: { state: "no-proposals" } }, imp.proposals.length
            ? "No proposal is for a skill this agent tool loads."
            : "No proposal yet. Run a proposer, below, on a skill's folder."),
        imp.proposals_total > imp.proposals.length
          ? el("p", { class: "note" }, `The newest ${imp.proposals.length} of ${imp.proposals_total} are shown.`) : null),
      proposersCard(imp)));
  return { title: "Improve", node };
}
