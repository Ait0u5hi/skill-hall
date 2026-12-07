# Changelog

Each release, newest first. Versions follow semantic versioning; before 1.0 a minor version may
change commands or file formats.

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
