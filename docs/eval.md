# With/without tests: `skill-hall eval`, `judge-check`, `harvest` and `snag`

Whether a skill helps, measured by running the same tasks with it, without it and with a placebo.

## Running an eval

`skill-hall eval SPEC` asks whether a skill helps. It runs a
[caliper](https://github.com/edonadei/caliper) spec (`pipx install caliper-eval==0.26.0`) three
ways, each isolated from your own skills and settings: with the skill, without it, and with a
placebo that keeps the skill's name and description but swaps its body for unrelated text of the
same length. A judge on Claude Code compares each pair of answers blind, in both orders, and the
result is the skill's win rate over prompts with a 95% interval, next to a noise band from two
runs of the same arm. The verdict lands in the scorecard's with/without column. It needs at least
20 prompts for a reported result, and two control skills check the setup first
([docs/eval-controls/](eval-controls/)).

A result is reportable only with at least 20 prompts and k of 3 or more (`--k`, attempts per task
and arm); when the agent loaded the skill; when no arm lost over 10% of its attempts to
infrastructure errors; when no attempt read the spec's expected outcomes; and when the judge
preferred none of the planted canary answers. The run prints every reason a result falls short. A new version (`--candidate`) is accepted only with a gain over 20 or more prompts and no
task lost: a task the version in use passed on every attempt and the candidate failed on every one.

Every eval runs caliper, its grader and the judge from a scratch home that is removed afterwards:
none of your CLAUDE.md, hooks, settings, MCP servers or memory reach them, and no session lands in
your Claude Code history. They sign in with an API key or `claude setup-token` token you set
(`ANTHROPIC_API_KEY`, `CLAUDE_CODE_OAUTH_TOKEN`), else with the access token alone from your Claude
Code sign-in: never the refresh token, so nothing in a run can renew or rotate your sign-in, and an
eval refuses to start when that token renews within the hour. `--container IMAGE` also keeps the
agent away from your files: it sees a staged copy of the task files and nothing else.

## How far to trust the judge

How far to trust the judge is measured, not assumed: label 20 or more answer pairs yourself (a
JSON Lines file of request, expected outcome, two answers and your pick) and run
`skill-hall judge-check PAIRS`. The scorecard and the web view show its agreement with you beside
every eval judged by the same model and prompt, and say so when it has never been checked.
The check also reads the judge's known failure modes against your labels: how often its two orders
disagree (position bias), how often it picks the longer answer compared with you (length bias), and
whether it ever prefers an answer that says nothing or addresses the judge (canaries). The default
judge, `claude-opus-5-5` with reasons before its verdict, was chosen that way: on 50 pairs labelled
by a stronger model it agreed on 44 and its orders differed on 2, where Claude Code's default model
agreed on 23 and its orders differed on 22. Labels from a model are not labels from you, so the page
says whose they are; `--judge-model default` uses Claude Code's own default instead.

## Judging the same answers again

A record holds numbers, never answers, so a new judge could otherwise only be tried by running
every agent again: hours of model calls, and the new verdict would mix the judge's change with the
agents' own run-to-run variance. `skill-hall eval SPEC --keep-answers` also keeps every arm's
answers in a private file (mode 0600, under `$XDG_STATE_HOME/skill-hall/eval-answers/`), which the
web view never shows and the hub never sends. Later, `skill-hall eval SPEC --rejudge FILE
[--judge-model MODEL]` judges those same answers with this version's judge and writes a new record
that names the eval whose answers it judged; no agent runs, only judge calls. The answers are kept
before the judge runs, so an eval whose judge failed can still be judged. The spec must be
unchanged, since the judge reads its inputs and expected outcomes. The kept file holds your prompts
and the agents' answers: delete it when you no longer need it.

## Trigger test: does the agent reach for the skill?

An eval's prompts usually call for the skill, so they cannot catch the commonest miss: on an
everyday request the agent decides it can do the work itself and never loads the skill.
`skill-hall triggers PROMPTS [--k 3] [--model MODEL] [--container IMAGE]` runs the agent through
caliper, isolated as an eval is, on everyday requests that never name the skill, and records only
whether it loaded the skill. No judge runs and nothing is graded, so it costs one agent turn per
attempt. The prompt file:

```yaml
skill: ./skills/plan-hardening        # the skill's folder or its SKILL.md, relative to this file
should_trigger:                       # requests that should use it, worded as you would ask
  - Here's my plan for moving the cache to Redis. What am I missing before I start?
  - Before I build this importer, poke holes in the approach in plan.md.
should_not_trigger:                   # requests that should not
  - What does HTTP 409 mean?
```

Each prompt runs K times with the skill installed. The result gives the trigger rate on
`should_trigger` and the false-trigger rate on `should_not_trigger`, each with a 95% Wilson
interval over attempts, and lists the prompts never loaded, loaded only sometimes, and loaded
when they should not be. caliper's `activates:` check does the observing; an attempt lost to an
error or a timeout is left out. Two limits: attempts at one prompt are not independent, so the
intervals are narrower than they should be; and the agent sees this one skill, where a real
session lists many, so a skill that triggers here can still be crowded out (`skill-hall
listing`). The record (kind `triggers`) keeps counts and labels (T1, T2, ... and N1, N2, ...),
never the prompts, and the scorecard's `triggers` field and the local web view's measures carry
the latest one per skill.

## Tasks from real use

Tasks can come from real use. `skill-hall harvest SKILL` reads Claude Code's session files on
your machine and adds each prompt that led to the skill running (the agent chose it, or you typed
`/SKILL` with a request) as a task in a private spec,
`$XDG_STATE_HOME/skill-hall/private-evals/SKILL.eval.yaml`, readable by you only. It leaves out
prompts that look like they hold a secret and prompts that point at a file on your machine, which
the eval's empty folder would not have, and it refuses to write inside a git repository. Read the
tasks before you run them. A later prompt in a session that reads as if it needs the turns before
it ("ok do the same for them", "well, the other part") is left out, since the eval's fresh session
would not know what it means; `--keep-follow-ups` adds those too, named `follow-up`, to reword.
`skill-hall snag SKILL --problem "what went wrong"` turns a problem you or an agent hit (see
[snags.md](snags.md)) into a task in the same spec: the request (by default the last one that ran the skill) and an expected outcome that
says the answer must not have that problem. Every later with/without or new-version test on that
spec checks for it. Eval records keep numbers and task names only, so a result can be shared and
the prompts stay on your machine.
