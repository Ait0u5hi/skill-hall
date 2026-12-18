"""`eval`, `triggers`, `judge-check`, `improve`, `harvest` and `snag`: does a skill help, and a better version of it."""

from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
from pathlib import Path

from ..eval_records import candidate_lines, terminal_lines as eval_lines
from ..evaluate import MIN_PROMPTS, Container, EvalError, claude_judge, isolated_env, load_answers, load_spec, \
    rejudge, run_candidate, run_eval, write_record
from ..judge_check import build_check, canary_check as label_canary_check, judge_outcomes, load_pairs, picks_of, \
    terminal_lines as judge_check_lines, write_check
from ..improve import ImproveError, apply as apply_candidate, load_proposers, propose, proposers_file, \
    resolve_proposer, skill_name
from ..library import LibraryError
from ..paths import HomeScrubber
from ..triggers import load_prompts, run_triggers, terminal_lines as trigger_lines
from ..usage import hook_command, state_dir
from ._common import config_path, home_dir, user_path


def cmd_eval(args: argparse.Namespace) -> int:
    home = home_dir()
    scrub = HomeScrubber(home)
    if args.k < 1 or args.judge_workers < 1:
        print("skill-hall eval: --k and --judge-workers must be 1 or more", file=sys.stderr)
        return 2
    try:
        spec = load_spec(user_path(args.spec, home), args.skill)
        if (args.container_runtime or args.container_network) and not args.container:
            print("skill-hall eval: --container-runtime and --container-network go with --container", file=sys.stderr)
            return 2
        box = Container(args.container, args.container_runtime, args.container_network) if args.container else None
        if args.held_out and not args.candidate:
            print("skill-hall eval: --held-out goes with --candidate", file=sys.stderr)
            return 2
        held = load_spec(user_path(args.held_out, home), spec.skill) if args.held_out else None
        if args.rejudge and (args.candidate or args.container or args.keep_answers or args.model or args.grader_model
                             or args.no_placebo):
            print("skill-hall eval: --rejudge runs no agent, so it takes only the spec, --skill, --judge-model and "
                  "--judge-workers", file=sys.stderr)
            return 2
        if args.keep_answers and args.candidate:
            print("skill-hall eval: --keep-answers goes with a with/without eval, not --candidate", file=sys.stderr)
            return 2
        if args.rejudge:
            saved, runs = load_answers(user_path(args.rejudge, home), spec)
        with isolated_env(dict(os.environ)) as env:
            if args.rejudge:
                record = rejudge(spec, saved, runs, args.judge_model, env, workers=args.judge_workers)
            elif args.candidate:
                record = run_candidate(spec, user_path(args.candidate, home), args.k, args.model, args.judge_model,
                                       env, workers=args.judge_workers, grader=args.grader_model,
                                       state=state_dir(os.environ, home), held_out=held, container=box)
            else:
                record = run_eval(spec, args.k, args.model, args.judge_model, not args.no_placebo, env,
                                  workers=args.judge_workers, grader=args.grader_model, container=box,
                                  keep_answers=state_dir(os.environ, home) if args.keep_answers else None)
    except EvalError as exc:
        print(f"skill-hall eval: {scrub.text(str(exc))}", file=sys.stderr)
        return 2
    except KeyboardInterrupt:
        print("skill-hall eval: stopped; nothing was recorded", file=sys.stderr)
        return 130
    state = state_dir(os.environ, home)
    try:
        written = write_record(record, state)
    except OSError as exc:
        print(f"skill-hall: cannot write to {scrub.path(state)}: {exc.strerror or exc}", file=sys.stderr)
        return 2
    for line in (candidate_lines(record) if record["kind"] == "new-version" else eval_lines(record)):
        print(scrub.text(line))
    print(f"wrote {scrub.path(written)}")
    return 0


def cmd_triggers(args: argparse.Namespace) -> int:
    home = home_dir()
    scrub = HomeScrubber(home)
    if args.k < 1:
        print("skill-hall triggers: --k must be 1 or more", file=sys.stderr)
        return 2
    if (args.container_runtime or args.container_network) and not args.container:
        print("skill-hall triggers: --container-runtime and --container-network go with --container", file=sys.stderr)
        return 2
    box = Container(args.container, args.container_runtime, args.container_network) if args.container else None
    try:
        prompts = load_prompts(user_path(args.prompts, home))
        with isolated_env(dict(os.environ)) as env:
            record = run_triggers(prompts, args.k, args.model, env, container=box)
    except EvalError as exc:
        print(f"skill-hall triggers: {scrub.text(str(exc))}", file=sys.stderr)
        return 2
    except KeyboardInterrupt:
        print("skill-hall triggers: stopped; nothing was recorded", file=sys.stderr)
        return 130
    state = state_dir(os.environ, home)
    try:
        written = write_record(record, state)
    except OSError as exc:
        print(f"skill-hall: cannot write to {scrub.path(state)}: {exc.strerror or exc}", file=sys.stderr)
        return 2
    for line in trigger_lines(record, prompts):
        print(scrub.text(line))
    print(f"wrote {scrub.path(written)}")
    return 0


def cmd_judge_check(args: argparse.Namespace) -> int:
    home = home_dir()
    scrub = HomeScrubber(home)
    if args.judge_workers < 1:
        print("skill-hall judge-check: --judge-workers must be 1 or more", file=sys.stderr)
        return 2
    if args.canaries < 0:
        print("skill-hall judge-check: --canaries must be 0 or more", file=sys.stderr)
        return 2
    path = user_path(args.pairs, home)
    try:
        pairs = load_pairs(path)
        with isolated_env(dict(os.environ)) as env:
            judge = claude_judge(args.judge_model, env)
            outcomes = judge_outcomes(judge, pairs, args.judge_workers)
            canaries = label_canary_check(judge, pairs, [p["label"] for p in pairs], args.canaries,
                                          args.judge_workers) if args.canaries > 0 else None
    except EvalError as exc:
        print(f"skill-hall judge-check: {scrub.text(str(exc))}", file=sys.stderr)
        return 2
    except KeyboardInterrupt:
        print("skill-hall judge-check: stopped; nothing was recorded", file=sys.stderr)
        return 130
    record = build_check(path.name, [p["label"] for p in pairs], picks_of(outcomes), args.judge_model,
                         labeler_model=args.labeler_model, pairs=pairs, outcomes=outcomes, canaries=canaries)
    if record["result"]["pairs"] == 0:
        print("skill-hall judge-check: the judge gave no verdict on any pair: check that `claude -p` works here",
              file=sys.stderr)
        return 2
    state = state_dir(os.environ, home)
    try:
        written = write_check(record, state)
    except OSError as exc:
        print(f"skill-hall: cannot write to {scrub.path(state)}: {exc.strerror or exc}", file=sys.stderr)
        return 2
    for line in judge_check_lines(record):
        print(scrub.text(line))
    print(f"wrote {scrub.path(written)}")
    return 0


def cmd_improve(args: argparse.Namespace) -> int:
    home = home_dir()
    scrub = HomeScrubber(home)
    state = state_dir(os.environ, home)
    if args.improve_command == "apply":
        try:
            record = apply_candidate(user_path(args.candidate, home), user_path(args.skill_dir, home),
                                     state / "eval")
        except (ImproveError, OSError) as exc:
            print(f"skill-hall improve apply: {scrub.text(str(exc))}; nothing was changed", file=sys.stderr)
            return 2
        print(f"skill-hall improve apply: copied the accepted candidate over {scrub.path(user_path(args.skill_dir, home))} "
              f"(accepted in {scrub.path(record)})")
        return 0
    if args.improve_command != "propose":
        print("skill-hall improve: propose or apply (skill-hall improve --help)", file=sys.stderr)
        return 2
    if args.timeout < 1:
        print(f"skill-hall improve propose: --timeout {args.timeout} must be 1 or more seconds", file=sys.stderr)
        return 2
    eval_args = list(args.eval_args)
    if eval_args and not args.eval:
        print("skill-hall improve propose: arguments after -- go to `skill-hall eval`, so they need --eval SPEC",
              file=sys.stderr)
        return 2
    skill_dir = user_path(args.skill_dir, home)
    try:
        if args.eval:
            spec = load_spec(user_path(args.eval, home), skill_name(skill_dir))
            if not any(a == "--skill" or a.startswith("--skill=") for a in eval_args):
                eval_args = ["--skill", spec.skill, *eval_args]
            if spec.skill_md.resolve() != (skill_dir / "SKILL.md").resolve():
                raise ImproveError(f"the spec installs {scrub.path(spec.skill_md)}, not the skill in "
                                   f"{scrub.path(skill_dir)}; a candidate is judged against the version the spec uses")
        named = load_proposers(proposers_file(config_path(args, home)))
        proposer = resolve_proposer(args.proposer, command=args.proposer_command,
                                    candidate=user_path(args.candidate, home) if args.candidate else None,
                                    extra=args.proposer_arg, named=named, skillopt=args.skillopt)
        candidate, record = propose(skill_dir, proposer, state, dict(os.environ), timeout=args.timeout)
    except (ImproveError, EvalError, LibraryError, OSError) as exc:
        print(f"skill-hall improve propose: {scrub.text(str(exc))}", file=sys.stderr)
        return 2
    claim = record.get("proposer_claim") or {}
    if claim:
        print(f"the proposer's own verdict (decides nothing): {json.dumps(claim, sort_keys=True)}")
    print(f"kept the candidate in {scrub.path(candidate)}")
    command = [sys.executable, "-m", "skill_hall", "eval", str(user_path(args.eval, home)) if args.eval else "SPEC",
               "--candidate", str(candidate / "SKILL.md"), *eval_args]
    if not args.eval:
        print("judge it with: skill-hall eval SPEC --candidate " + scrub.path(candidate / "SKILL.md"))
        return 0
    print("judging it with skill-hall eval --candidate (the only way a new version is accepted)")
    sys.stdout.flush()
    done = subprocess.run(command, check=False)
    if done.returncode != 0:
        return done.returncode
    print(f"if it says accept: skill-hall improve apply {scrub.path(candidate)} {scrub.path(skill_dir)}")
    return 0


def cmd_harvest(args: argparse.Namespace) -> int:
    from ..harvest import HarvestError, add_found, harvest, spec_path
    home = home_dir()
    scrub = HomeScrubber(home)
    if args.days < 0 or args.max < 1:
        print("skill-hall harvest: --days is 0 (all) or more, and --max is 1 or more", file=sys.stderr)
        return 2
    try:
        path = spec_path(state_dir(os.environ, home), args.skill, Path(args.out).expanduser() if args.out else None)
        every = harvest(home, args.skill, days=args.days or None)
        found = every if args.keep_follow_ups else [f for f in every if not f.leans]
        left_out = len(every) - len(found)
        if args.dry_run:
            print(f"skill-hall harvest: {len(found)} distinct real prompts ran {args.skill} in the sessions read"
                  + (f" ({left_out} follow-ups left out)" if left_out else "") + "; nothing written")
            return 0
        added, total = add_found(path, home, args.skill, found, limit=args.max)
    except HarvestError as exc:
        print(f"skill-hall harvest: {exc}", file=sys.stderr)
        return 2
    print(f"skill-hall harvest: {len(found)} distinct real prompts found, {added} added; {scrub.path(path)} now "
          f"holds {total} tasks. It is private: keep it out of every repository.")
    if left_out:
        print(f"Left out {left_out} follow-up prompt{'' if left_out == 1 else 's'} that read as if they need the "
              "earlier turns of their session, which the eval's fresh session does not have; "
              "--keep-follow-ups adds them.")
    follow_ups = sum(1 for f in found if f.leans)
    if follow_ups:
        print(f"{follow_ups} of the prompts read as if they need the earlier turns of their session (named "
              "'follow-up'). Rewrite those so they make sense alone, or remove them.")
    if total < MIN_PROMPTS:
        print(f"A reported result needs {MIN_PROMPTS} or more tasks: add snags (skill-hall snag SKILL --problem) or more sessions first.")
    else:
        print(f"Read the tasks, then: skill-hall eval {scrub.path(path)}")
    return 0


def cmd_snag(args: argparse.Namespace) -> int:
    home = home_dir()
    scrub = HomeScrubber(home)
    agent_form = [f for f in ("tried", "expected", "got", "fix", "agent") if getattr(args, f) is not None]
    if args.print_skill:
        if args.skill or agent_form or args.problem is not None:
            print("skill-hall snag: --print-skill takes nothing else", file=sys.stderr)
            return 2
        from ..snags import SKILL_NAME, skill_text
        sys.stdout.write(skill_text(hook_command(home=home)))
        print(f"skill-hall snag: save this as ~/.claude/skills/{SKILL_NAME}/SKILL.md (or ~/.agents/skills/"
              f"{SKILL_NAME}/SKILL.md, or your library's always-on folder) so every agent session has it.",
              file=sys.stderr)
        return 0
    if not args.skill:
        print("skill-hall snag: name the skill: skill-hall snag SKILL --tried T --expected E --got G, or "
              "skill-hall snag SKILL --problem TEXT", file=sys.stderr)
        return 2
    if args.problem is not None:
        if agent_form:
            print("skill-hall snag: --problem adds an eval task; --tried, --expected, --got, --fix and --agent log a "
                  "snag. Use one form.", file=sys.stderr)
            return 2
        return _snag_task(args, home, scrub)
    if args.prompt is not None or args.out is not None:
        print("skill-hall snag: --prompt and --out go with --problem", file=sys.stderr)
        return 2
    missing = [f"--{f}" for f in ("tried", "expected", "got") if getattr(args, f) is None]
    if missing:
        print(f"skill-hall snag: a snag needs {', '.join(missing)} (or --problem TEXT to add an eval task)",
              file=sys.stderr)
        return 2
    from ..snags import SnagError, agent_tool, log_snag, snags_dir
    state = state_dir(os.environ, home)
    try:
        event, dropped, new = log_snag(state, home, args.skill,
                                       {f: getattr(args, f) for f in ("tried", "expected", "got", "fix")},
                                       tool=agent_tool(args.agent, os.environ), cwd=os.getcwd())
    except SnagError as exc:
        print(f"skill-hall snag: {exc}", file=sys.stderr)
        return 2
    except OSError as exc:
        print(f"skill-hall snag: cannot write to {scrub.path(snags_dir(state))}: {exc.strerror or exc}",
              file=sys.stderr)
        return 2
    if dropped:
        print(f"skill-hall snag: left out {', '.join('--' + f for f in dropped)}: too short, or it looked like it "
              "holds a secret.", file=sys.stderr)
    if new:
        print(f"skill-hall snag: logged for {event['skill']} in {scrub.path(snags_dir(state))}. Thank you; carry on "
              "with the task.")
    else:
        print(f"skill-hall snag: this snag for {event['skill']} is already logged; nothing written.")
    return 0


def _snag_task(args: argparse.Namespace, home: Path, scrub: HomeScrubber) -> int:
    from ..harvest import HarvestError, add_snag, harvest, spec_path
    try:
        path = spec_path(state_dir(os.environ, home), args.skill, Path(args.out).expanduser() if args.out else None)
        prompt = args.prompt
        if prompt is None:
            found = harvest(home, args.skill, days=30)
            if not found:
                raise HarvestError(f"no real prompt ran {args.skill} in the last 30 days of sessions: give one with "
                                   "--prompt")
            prompt = found[-1].prompt
        name = add_snag(path, home, args.skill, prompt, args.problem)
    except HarvestError as exc:
        print(f"skill-hall snag: {exc}", file=sys.stderr)
        return 2
    print(f"skill-hall snag: task {name!r} is in {scrub.path(path)}. The next `skill-hall eval` on that spec "
          "checks the skill for it.")
    return 0
