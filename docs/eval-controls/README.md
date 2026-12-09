# Controls for `skill-hall eval`

ADR 0006 asks for two controls before any real skill is evaluated. Both use the same 20 questions
about Fernhill, a made-up billing service, so no model can know the answers ahead of time.

| Spec | Skill | What a sound setup reports |
|---|---|---|
| `answer-key.eval.yaml` | `answer-key/`: holds every answer | helps, with a lower bound above 50%, against no skill and against the placebo |
| `never-loaded.eval.yaml` | `never-loaded/`: about watering houseplants, so the agent has no reason to load it | no detectable effect against no skill, inside the noise band, and the with arm's activation rate near 0 |

```
skill-hall eval docs/eval-controls/answer-key.eval.yaml --judge-model <a model other than the agent's> --grader-model claude-code:<a model>
skill-hall eval docs/eval-controls/never-loaded.eval.yaml --judge-model <the same judge> --grader-model claude-code:<the same model> --no-placebo
```

If the answer key does not help, the setup cannot see a skill that works: check that caliper
installed the skill (its run shows the skill as activated) and that the judge returns verdicts.
If the skill that is never loaded comes out as helping or hurting, the judge or the pairing is
biased, since both arms then run the same agent on the same prompts: look at the judge's swap
agreement and the noise band in the result.

A skill that is loaded but says nothing useful is not a null control. A first version of this
folder had one: its body told the agent to answer briefly and to say when it did not know, which
changed how it answered, and the judge preferred the longer answers without the skill. The
placebo arm of every run is the check that a skill's content, not any text of its size, made the
difference.

Each run makes about 180 agent runs (120 with `--no-placebo`) and a few hundred judge calls at
the default k=3. Run each control with its own `XDG_STATE_HOME` if its record should not reach
the scorecard you use.
