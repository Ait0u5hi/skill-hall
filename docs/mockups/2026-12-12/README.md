# UI mockups, 2026-12-12

Seven screens for skill-hall's web view, drawn as a design canvas (one `.dc.html` file per
artboard, laid out by `canvas.json`). They are proposals, not the shipped UI: the shipped page
keeps ADR 0008's stack and ADR 0009's values and policy (no inline style or script), and every
number in these screens is sample data.

| File | Screen |
|---|---|
| `Main.dc.html` | Survey of comparable products (Uber Skill Workshop, Braintrust, LangSmith, Anthropic skill-creator, NVIDIA SkillEvaluator, caliper, skills.sh) and a screen map |
| `Cockpit.dc.html` | Overview: counts, the one next step, running evals, verdicts, findings, tiers, an event log, chat alongside |
| `Skill.dc.html` | A skill opened as a chat, with its scorecard, copies and forks beside it |
| `EvalRun.dc.html` | Setting up and running a with/without eval (ADR 0006); the run is clickable |
| `Eval.dc.html` | An eval result: verdict, win rate with 95% intervals over the noise band, judge checks, cost per arm, per-prompt blind pairs |
| `Gate.dc.html` | New-version gate with protected prompts, and a promotion checklist (ADR 0012) |
| `Phone.dc.html` | The eval result at phone width |

Colours follow ADR 0009's dark values. Verdicts use blue for helps and orange for hurts, so they
differ for colour-blind readers too.

## Source

These files are a pinned copy. The canonical canvas lives in the design-workbench repo
(`systems/skill-hall/canvases/0d26689a/`); `DESIGN-SOURCE` holds that repo's commit, its date and a
sha256 per file of this copy. The copy differs from the canonical one only in sample names, made
generic for this public repo. To refresh: copy the canvas files again, redo the renames, and rewrite
`DESIGN-SOURCE`.
