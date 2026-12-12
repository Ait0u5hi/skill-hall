# What done looks like

skill-hall is done for its first full version when one person with a few agent tools and a few
dozen skills can answer four questions about every skill, from one command line and one local web
page, without reading logs or writing scripts:

1. **What do I have?** Every skill on the machine, where each copy lives, which agent tool loads
   it, and where copies have drifted apart.
2. **Do I use it?** How often it runs, in which agent tool, chosen by the agent or typed by a
   person, and what a run costs.
3. **Does it help?** A with/without/placebo result on its own tasks, with an interval, in plain
   words: helps, hurts, or no detectable effect.
4. **Is a new version better?** A proposed edit, from a person or from an improver tool, is kept
   only when `skill-hall eval --candidate` says it beats the current version. Improvers propose;
   the eval is the only gate that accepts ([ADR 0006](adr/0006-with-without-eval.md)).

Scope is skills only: folders with a `SKILL.md`. Agent memory files, prompts and whole-agent
tuning are out of scope.

## The checks

Done means each line below is true, and each can be shown by running a command.

| Area | Done when | Today |
|---|---|---|
| Install | `pipx install skill-hall` works from PyPI, from a tagged release | Clone only; 0.1.0 not yet tagged |
| Find | `catalog` lists every skill from every source, with forks and duplicates | Works |
| Measure | `usage` and `scorecard` show runs, reach and cost per run for Claude Code, plus at least one other agent tool | Claude Code only |
| Measure | Usage records when a skill ends and whether it failed, not only that it started | Start only |
| Eval | `eval` gives a verdict on a real skill a person uses, with controls passing on the same setup | Built; controls pass; first real-skill runs under way |
| Eval | Every arm runs isolated (container or scratch home), so no arm can read the spec's expected answers or the person's own files | Container mode built |
| Gate | `eval --candidate` accepts or rejects a new version, with limits on retries and a held-out check | Built, not yet used on a real edit |
| Improve | At least one improver tool plugs in as a proposer, and its edits go through the gate | Not started |
| See | `skill-hall ui` shows the catalog, the scorecard and eval verdicts on one page per skill | Catalog and scorecard; eval verdicts in progress |
| Share | The web view can be reached from another machine with built-in sign-in, not only through an SSH tunnel | Local only |
| Trust | Nothing written or exported holds prompt text, file contents or private paths; the public scan passes | Holds today; keep it |

## The first proof

Before more features, the tool has to answer question 3 on skills a person actually uses. The
milestone is: three skills picked from real usage, each run through `skill-hall eval` with
controls, each ending in one plain sentence (helps, hurts, or no detectable effect) and the
interval behind it. Where a run gives no verdict (the skill never loaded, too few prompts, too
many failed runs), that is written down too, with what would fix it.

The tasks and expected answers behind those runs stay private; only the verdict and the method
are published.
