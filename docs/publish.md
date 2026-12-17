# Publishing a library: `skill-hall publish`

Claude and GitHub Copilot can both put skills in front of a whole company already: Claude's
organization plugins (synced from a GitHub marketplace repo, with availability per group),
Claude Code's managed settings, and Copilot's plugin marketplaces with team defaults.
`skill-hall publish` writes a skill library ([library.md](library.md)) into that shape, so the
library stays the one place skills are reviewed and the vendors do the delivery.

```
git clone https://github.com/acme/skills-market.git
skill-hall publish ./company-skills --out ./skills-market \
    --name acme-skills --owner "Acme platform team" --repo acme/skills-market
cd skills-market && git add -A && git commit -m "Publish skills" && git push
```

## What it writes

| Path | What |
|---|---|
| `.claude-plugin/marketplace.json` | the marketplace, as Claude Code reads it |
| `.github/plugin/marketplace.json` | the same file where Copilot looks first |
| `plugins/NAME-TIER/.claude-plugin/plugin.json` | one plugin per tier that holds a skill |
| `plugins/NAME-TIER/skills/SKILL/` | each skill's plain files, without its `evals/` folder, links, hidden files or folders (`.env`, `.git`), `__pycache__`, `node_modules`, `.venv` or `.pyc` files |
| `settings/claude-code-managed.json` | `extraKnownMarketplaces` and `enabledPlugins` for Claude Code managed settings |
| `settings/copilot.json` | the same two keys for Copilot organization or MDM settings |
| `PUBLISHED.md` | which availability to give each plugin, and every skill with a hash of its files |
| `publish.json` | the same, for tools |

The output folder is usually a clone of the marketplace repo. Only the paths above are
rewritten; a README, workflows or `.git` there are left alone. `plugins/` is replaced as a whole,
and only when `publish.json` says an earlier publish wrote it.

The library must pass the layout and policy parts of `skill-hall check` first. Deprecated skills
are left out unless `--include-deprecated`. No plugin version is written, so each push of the
marketplace repo counts as a new version.

## Tiers become availability

| Tier | Starts on | Claude organization availability | Copilot |
|---|---|---|---|
| always-on | yes, and turned on in the managed settings | Required | on by default for the enterprise |
| core | yes, and turned on in the managed settings | Installed by default | on by default for every team |
| domain | no | Available; installed by default for the owning team's group | on by default for the owning team |
| experimental | no | Available to a pilot group only | available, off |
| vendor | no | Available | available, off |

"Starts on" is the marketplace entry's `defaultEnabled`. The availability columns are settings an
admin gives each plugin once, on the Claude organization plugins page and in Copilot team
settings; `PUBLISHED.md` lists them for the plugins this library has.

## Checked so far

The output of the fixture library passes `claude plugin validate` (Claude Code 2.1.351; it warns
that no version is set, on purpose), installs with `claude plugin install`, and installs with
Copilot CLI 1.0.128 (`copilot plugin marketplace add`, then `copilot plugin install`), which also
leaves the plugins whose `defaultEnabled` is false turned off. Not yet tried: a claude.ai
organization syncing the repo, Copilot team defaults, and the managed-settings snippets on a
managed machine. Microsoft 365 Copilot app packages are not written yet.
