# Controls for `skill-hall eval`

ADR 0006 asks for two controls before any real skill is evaluated. Both use the same 20 questions
about Fernhill, a made-up billing service, so no model can know the answers ahead of time.

| Spec | Skill | What a sound setup reports |
|---|---|---|
| `answer-key.eval.yaml` | `answer-key/`: holds every answer | helps, with a lower bound above 50%, against no skill and against the placebo |
| `does-nothing.eval.yaml` | `does-nothing/`: same name and description, says nothing useful | no detectable effect, close to the noise band |

```
skill-hall eval docs/eval-controls/answer-key.eval.yaml --judge-model <a model other than the agent's> --grader-model claude-code:<a model>
skill-hall eval docs/eval-controls/does-nothing.eval.yaml --judge-model <the same judge> --grader-model claude-code:<the same model>
```

If the answer key does not help, the setup cannot see a skill that works: check that caliper
installed the skill (its run shows the skill as activated) and that the judge returns verdicts.
If the skill that does nothing comes out as helping or hurting, the judge or the pairing is
biased: look at the judge's swap agreement in the result.

Both controls share one skill name, `fernhill-facts`, so record their results under separate
state folders (`XDG_STATE_HOME=...`) if the scorecard should not show the latest of the two as
one skill's result. Each run makes about 180 agent runs and 400 judge calls at the default k=3.
