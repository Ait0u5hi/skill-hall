# Changelog

Each release, newest first. Versions follow semantic versioning; before 1.0 a minor version may
change commands or file formats.

## Unreleased

- `skill-hall ui --host ADDRESS`: serve the web view on the network, behind a page password kept
  only as a scrypt hash. With none set yet, the start prints a one-time setup link, and the
  browser that opens it chooses one; `skill-hall ui password set | clear | status` does the same
  from the terminal. Other browsers get a sign-in page and a session cookie (`HttpOnly`,
  `SameSite=Strict`, `Secure` behind an HTTPS proxy, a week at most), and the page has a Sign out
  button; your own browser on the machine needs no sign-in. 5 wrong passwords a minute or 30 an
  hour stop the checking for a while. The address and port can also come from `SKILL_HALL_HOST`
  and `SKILL_HALL_PORT`, or `ui: host:` and `ui: port:` in the configuration file. 127.0.0.1 with
  a per-run token stays the default; HTTPS and single sign-on are left to the user's own VPN or
  proxy. `--allow-host NAME` lets a proxy's name through the Host check. (The first version, with
  the browser's own sign-in box, never shipped in a release.)
- `skill-hall usage` for Claude Code: a hook that records which skill ran and whether the agent
  chose it or a person typed it (never prompt text, arguments or paths), and an optional receiver
  on 127.0.0.1 that keeps the cost, tokens and time of model calls per active skill.
- `skill-hall scorecard`: one row per catalogued skill with runs, sessions, projects, weeks used
  and cost per run, written to `scorecard.json` and `SCORECARD.md`.
- `skill-hall eval SPEC`: runs a caliper spec (caliper-eval 0.26.0) with the skill, without it and
  with a same-length placebo, isolated from the user's own customizations; a blind pairwise judge
  on Claude Code, in both orders; a win rate over prompts with a 95% interval and a noise band;
  helps, hurts or no detectable effect, shown in the scorecard's with/without column. Two control
  specs in `docs/eval-controls/`. `--candidate SKILL.md` tests a new version against the one in
  use: accepted only with a gain over 20 or more prompts and no task lost.

## 0.1.0

The first release, installable with `pipx install skill-hall` or `uv tool install skill-hall`.

- `skill-hall catalog`: every skill on one machine, from the folders named in the configuration
  and the folders Claude Code, Codex, Pi, Zed, OpenCode and Antigravity load skills from, written
  to `catalog.json` and `CATALOG.md`, with DUPLICATE, FORK, PARSE and UNREADABLE findings;
  `--check` exits 1 on a DUPLICATE or an unregistered FORK.
- `skill-hall ui`: the catalog as a web page on 127.0.0.1, behind a per-run token.
- `skill-hall site --out DIR`: the same page as static files, with paths home-relative and folders
  outside the home folder replaced by labels.

Planned and not in this release: `usage`, `scorecard`, `eval`, `init` and `check`.
