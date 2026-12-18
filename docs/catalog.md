# The catalog

`skill-hall catalog` lists every agent skill on one machine: the skills folders named in the
configuration (the sources) and the folders each agent tool loads skills from. For each skill it
records where every copy lives, which agent tools load which copy, whether the copies differ, and
how large each one is. It writes two files, `catalog.json` (described field by field below) and
`CATALOG.md` (the same content as tables), and reports four kinds of finding.

It only reads. Nothing is installed, changed or sent anywhere. git runs only from the top folder of
a repository that holds a configured source (`git rev-parse`, `git status`, `git ls-files`), with
optional locks and the fsmonitor hook turned off, so it never writes a repository's index. Skill
folders anywhere else, such as agent tool folders and plugin caches, are read without git, because a
repository's own settings can make git run programs. In a source's own repository those settings
apply as they do to the user's own git commands: `git status` runs a clean filter the repository
configures (`filter.<name>.clean`) on a tracked file whose timestamps changed since git last read it.

## Running it

```
skill-hall catalog [--config PATH] [--out DIR] [--check]
```

- `--config PATH`: the configuration file. Default: `$XDG_CONFIG_HOME/skill-hall/config.yaml`, which
  is `~/.config/skill-hall/config.yaml` when that variable is unset. A missing default file is an
  empty configuration: only the agent tools' folders are read.
- `--out DIR`: where to write `catalog.json` and `CATALOG.md`. Default:
  `$XDG_STATE_HOME/skill-hall/`, which is `~/.local/state/skill-hall/` when that variable is unset.
  Each file is written whole and then moved into place.
- `--check`: fail when there is a DUPLICATE or an unregistered FORK.

Exit codes:

- exit 0: the catalog was written (with `--check`: and it found no DUPLICATE and no unregistered
  FORK).
- exit 1: `--check` found a DUPLICATE or an unregistered FORK. The catalog is still written.
- exit 2: a usage error: an unknown option, no command, a file named with `--config` that does not
  exist, a configuration that is not valid (below), or an output folder that cannot be written.

PARSE and UNREADABLE findings are reported but never change the exit code: a broken skill should
not hide the rest of the catalog.

## Making skills reach every agent tool

A skill in a source loads only in the agent tools whose folders hold it. `skill-hall link` closes
that gap for each source with `reach:`. It finds the agent tools on this machine that do not load
one of the source's skills yet and links the skill's reference copy, by its folder name, into the
personal folder they read (`~/.claude/skills` for Claude Code, `~/.agents/skills` for Codex, Pi,
Zed and GitHub Copilot, `~/.gemini/config/skills` for Antigravity). One link serves every tool that
reads its folder, and the folder that serves the most is picked first.

```
skill-hall link            # prints what it would link; writes nothing
skill-hall link --apply    # makes the links
```

It only makes links, so the source stays the one place a skill is edited and removing a link undoes
it. A path that already exists is never replaced: it is reported as taken. A skill whose front
matter does not parse is skipped. Run it from a timer to pick up new skills as they land.

## The configuration

```yaml
sources:                      # skills folders, in order of precedence (the first one is the reference)
  - ~/team-skills/skills      # flat: <name>/SKILL.md
  - path: ~/library/skills
    layout: tiers             # tiers: <tier>/<name>/SKILL.md
    reach:                    # optional: which agent tools `skill-hall link` makes its skills reach
      shared: all             #   every agent tool on this machine
      claude-code: [claude-code]
  - path: ~/library/team-skills
    from:                     # optional: where these skills come from, shown on the page (never published)
      machine: workstation
      path: ~/src/team-skills/skills
      how: copied every hour
known_forks:                  # copies meant to differ from the reference, registered by location
  - path: ~/.agents/skills/release-notes
    reason: generated for another team's tools
agents:                       # per agent tool: switch it off, or replace the folders it reads
  antigravity:
    enabled: false
  codex:
    folders: [~/work/codex-skills]
ignore:                       # extra patterns left out of every variant hash
  - "*.log"
  - scratch/
usage:
  window_days: 90            # days of use counted: 30 (default), 60, 90 or 180
```

- Every path is absolute or starts with `~/`. A relative path is a usage error.
- `from:` answers "where did these skills come from?" for a folder that is filled from somewhere else, such as a
  hub's copy of another machine's library. Any of `machine`, `path` and `how`, each one line of text; the page's
  welcome, Skills list and skill page show it. Nothing checks it, and `site` leaves it out.
- A source is the skills folder itself, not a repository root, so a repository's test fixtures are
  not read as skills.
- A known fork needs a `reason`. An entry whose path matches no copy registers nothing and is not
  reported.
- A pattern in `ignore` that matches every file leaves nothing to hash, so no two copies can differ.
- `agents.<id>.folders` replaces the folders a tool reads for its own and shared skills. Claude
  Code's synced and plugin folders are kept.
- `reach` is read only by `skill-hall link` (below): `all`, a list of agent tool ids, or, with
  `layout: tiers`, a mapping from tier folder to either. With no `reach`, link leaves the source alone.
- `usage.window_days` is how many days of use the web view's Overview, each skill's measures and
  `skill-hall scorecard` count: 30, 60, 90 or 180, and 30 when it is not set. `scorecard --days` still
  wins. A short window calls a skill used once a season unused. `skill-hall config set
  usage.window_days 90` writes it.
- Any other key, at any level, is a usage error, and so is a value of the wrong type, a key given
  twice, a source listed twice, or a path holding a character no path can hold (NUL, or half of a
  UTF-16 pair given by an escape such as `\ud800`). YAML merge keys (`<<: *name`, or `<<: [*a, *b]` for several) work, and a key given
  beside one overrides the merged value; `<<` given twice in one mapping is a usage error.

`docs/config.example.yaml` is a complete example.

## What it reads

### Sources

Each source is walked for folders holding a `SKILL.md`. With `layout: flat` a skill is
`<source>/<name>/`; with `layout: tiers` it is `<source>/<tier>/<name>/`, and the tier is recorded.
When the source sits inside a git work tree, the catalog also records that repository's top folder,
the commit checked out, and whether the repository has uncommitted changes anywhere.

This version reads folders only. ADR 0001's other source kinds, a git repository at a pinned
revision and an installer lockfile, come with the installer.

### Adding a skill

`skill-hall skill check FROM` reads one skill and says what it is, writing nothing in a source;
`skill-hall skill add FROM [--to FOLDER]` then copies it into one of your skills folders as
`<folder>/<name>/`. The page's **Add a skill** button (Overview and Skills) does the same in two
steps: Check shows the skill, its files and where it can go; Add copies what was checked.

FROM is one of:

- a github.com link to a repository, a folder in one (`/tree/REF/PATH`) or a SKILL.md in one
  (`/blob/REF/PATH/SKILL.md`). It is read at one commit, which is recorded; only api.github.com and
  raw.githubusercontent.com are asked. A private repository needs `GITHUB_TOKEN` or `GH_TOKEN` where
  skill-hall runs, sent to those hosts only. Without a token GitHub allows 60 requests an hour, and
  one skill takes about five plus one per file read from the raw host, which is not counted.
- a SKILL.md: a one-file skill.
- a .zip of one skill folder: a SKILL.md at its top, or in one folder at its top, with any subfolders
  (references/, scripts/, assets/).
- on the command line, also a skill folder on this machine.

It must hold one skill: a folder or archive with several is refused with their names, so you can
give the link to one. The front matter's `name` must be lowercase letters, digits and single
hyphens, and the new folder takes that name. An archive entry that is absolute, climbs out with
`..`, or is a link or a device refuses the whole archive; `__MACOSX/`, `.git/` and other hidden
files are left out and counted. Files are written as plain files (0644, folders 0755): no link and
no executable bit. Limits: an 8 MB upload, 300 files, 10 MB a file and 32 MB in all.

The folders it can go to are each flat source, and each tier folder of a source laid out by tiers.
A folder that already holds a skill of that name is left out, and an add never writes over a
folder. The check also runs the Agent Skills reference validator when it is installed and says
what it found, and warns when a skill of that name is already catalogued (another copy makes a
DUPLICATE or FORK). Each add is recorded as a line of `$XDG_STATE_HOME/skill-hall/added.jsonl`:
when, the name, the folder (from `~`) and where it came from. A source in a git repository is not
committed for you.

### Agent tools

Each adapter follows the tool's own documentation, cited below with the date it was last read. A
rule the page does not state is an assumption, written into that tool's `notes` in `catalog.json`.

| Agent tool | Folders read | Depth | Two skills of one name | Page | Checked |
|---|---|---|---|---|---|
| Claude Code | `~/.claude/skills/`; claude.ai synced copies in `~/.claude/skills/synced/<id>/`, shown as `anthropic-skills:<name>`; enabled user-scope plugins, shown as `<plugin>:<name>` | children (synced: grandchildren) | lists each copy | https://code.claude.com/docs/en/skills and https://code.claude.com/docs/en/settings | 2026-12-02 |
| Codex | `~/.agents/skills/` | children (assumed) | lists each copy | https://developers.openai.com/codex/skills | 2026-12-02 |
| Pi | `~/.agents/skills/` | any depth | keeps the first, warns | https://github.com/badlogic/pi-mono/blob/main/packages/coding-agent/docs/skills.md | 2026-12-02 |
| Zed | `~/.agents/skills/` | children | not stated | https://zed.dev/docs/ai/skills | 2026-12-02 |
| OpenCode | `~/.claude/skills/`, then `~/.agents/skills/`, then `~/.config/opencode/skills/` | any depth (read to 12 levels) | the folder registered later wins | https://opencode.ai/docs/skills | 2026-12-02 |
| Antigravity | `~/.gemini/config/skills/`, then the app's built-in skills in `~/.gemini/antigravity/builtin/skills/` | children | a skill in `~/.gemini/config/skills/` overrides a built-in one | https://antigravity.google/docs/skills and the customization guide the app installs | 2026-12-14 |
| GitHub Copilot | `~/.copilot/skills/`, then `~/.agents/skills/`, then the skill folders of each enabled plugin in `~/.copilot/config.json`, then the folders `copilot skill add` put in `skillDirectories` in `~/.copilot/settings.json` | any depth (measured for the personal folders, assumed for the others; a folder holding a `SKILL.md` is not searched further) | the first found wins, in that order (measured) | https://docs.github.com/en/copilot/concepts/agents/about-agent-skills, https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-skills, https://docs.github.com/en/copilot/reference/copilot-cli-reference/cli-plugin-reference and `copilot help skills` | 2026-12-15 (plugin reference: 2026-12-16) |

Claude Code's plugins are found by joining `enabledPlugins` in `~/.claude/settings.json` with the
install records in `~/.claude/plugins/installed_plugins.json`. A plugin's skills are
`<installPath>/skills/<name>/`, plus any folder its `.claude-plugin/plugin.json` names under
`skills`. The synced folder layout and the install records file were observed on disk; the pages
read on 2026-12-02 do not describe them.

What is not read, so every count for that tool is a floor:

- Claude Code: built-in skills, which are not files on disk; plugins and skills a signed-in claude.ai
  account supplies to a session, apart from the synced copies; project and nested `.claude/skills`
  folders, which depend on the working directory; plugins enabled for one project only.
- Codex: repository, admin and system skill locations.
- Pi: its own user skills folder, whose path the page does not give.
- Zed: project `.agents/skills` folders.
- OpenCode: project folders, skills named in its own configuration, and root-level `*.md` skill
  files.
- Antigravity: plugin skills (`~/.gemini/config/plugins/<plugin>/skills/`), the Antigravity CLI's
  folders (`~/.gemini/antigravity-cli/builtin/skills/`, `~/.gemini/antigravity-cli/skills/`,
  `~/.gemini/skills/`), and workspace `.agents/skills` folders. The app's built-in skills are
  read from the folder it installs them in; the guide says the app mounts them by name, so one it
  installs but does not mount would still be listed.
- GitHub Copilot: built-in skills, which are not files on disk; `COPILOT_SKILLS_DIRS`, which is set
  in Copilot's own environment; a legacy plugin whose root `SKILL.md` is the skill because it has no
  `skills/` folder; a `COPILOT_HOME` other than `~/.copilot`; project
  `.github/skills`, `.agents/skills` and `.claude/skills` folders; and the extra folders VS Code's
  `chat.agentSkillsLocations` setting adds.
- kandev is not read: its documentation, read on 2026-12-02, does not describe a user skills folder.

### Which folders are catalogued

Every folder holding a `SKILL.md` below a source or an agent tool folder is catalogued, up to 12
levels down. The walk follows links, skips `.git`, `node_modules` and `.venv`, and refuses a link
that leads back to a folder above it. It looks inside each real folder once for each depth a path
reaches it at. Where a plain path and a link reach a folder at the same depth, the plain path is
walked, so the folder is recorded, and its tier read, at its own path. A link that reaches a folder
at another depth is walked too, so a skill is recorded at every depth a path reaches it: a link at
the depth where a source's layout puts skills makes the skill count. Inside a skill's folder, a link
to a folder outside it is followed only when it leads to another skill; a shared folder, a folder
further up or `/` behind such a link is not walked. Each problem is reported once. Each folder is
one instance, keyed by its real path, so one folder reached through several links is one instance
with several `seen_at` paths.

An instance counts as a skill when an agent tool loads it, or when it sits where its source's layout
puts skills. Only counted instances join `skills` and the FORK check. Anything else, such as a
`SKILL.md` inside another skill's test fixtures, is listed with `counted: false`.

## The model

- An **instance** is one folder on disk that holds a `SKILL.md`.
- A **skill** is one name: the `name` in the front matter, else the folder name.
- A **variant** is one content hash. Copies with the same hash are the same variant.

### The variant hash

`sha256:` followed by the SHA-256 of the folder's files, in sorted order of their paths relative to
the folder. For each file it hashes the relative path, a zero byte, the SHA-256 of the file's bytes
and a zero byte. A link inside the folder that leads to a file is hashed as that file's content; a
link to a folder, or one whose target is missing, is hashed as `link:` and its target text, not
followed. A file over 50 MB (52,428,800 bytes) is hashed as its size only and reported as
UNREADABLE. Folders themselves are not hashed, so an empty folder changes nothing.

Which files count:

- Inside the repository of a configured source, when git keeps the folder's `SKILL.md`: the files
  git keeps there, tracked or untracked but not ignored (`git ls-files -co --exclude-standard`, run
  from the repository's top folder). This is the working tree's content, not a commit. `hash_basis`
  is `git`. A repository nested inside the folder is walked like a folder outside git.
- Otherwise: every file in the folder. `hash_basis` is `ignore-list`.
- In both cases `__pycache__/`, `*.pyc`, `.DS_Store`, `.git/`, `node_modules/` and `.venv/` are left
  out, and so are the configuration's `ignore` patterns. A pattern ending in `/` matches a folder of
  that name at any depth; any other pattern matches a file name or a relative path (shell-style
  wildcards).

So compiled Python files never make a fork. A file that git ignores and the default list does not
(a `.env` file, say) is left out of a copy inside the repository but counted in a copy elsewhere;
add its pattern to `ignore` so both copies leave it out.

### The reference variant

The variant held by the first source, in configuration order, that has this skill where its layout
puts skills (within that source, the first by path). When no source holds the skill, it is the
variant loaded by the most agent tools, ties broken by path. Listing sources in order of precedence
therefore decides which copy the others are compared with.

### Token estimates

Every token figure is an estimate: bytes divided by 4, rounded up. No tokenizer is run.

- A skill's listing estimate covers its name and description, the text an agent tool lists before
  the skill is used. When the front matter cannot be read, only the folder name counts.
- A skill's body estimate covers the `SKILL.md` text after the closing `---` line, or the whole file
  when the front matter cannot be read.
- An agent tool's listing estimate is the sum over the copies it loads. Prefixes such as
  `anthropic-skills:` are not counted.

## Findings

### DUPLICATE

One agent tool reads two or more different copies, meaning different real folders, under one short
name. The short name leaves out the prefix a tool adds (`<plugin>:`, `anthropic-skills:`). One
folder reached twice through links is one copy, never a duplicate. `rule` says what the tool does
with the copies, from its page: Claude Code and Codex list each copy, Pi and GitHub Copilot keep the first,
OpenCode keeps the folder registered later, and the Zed and Antigravity pages do not say. A tool that keeps
one copy still counts: the copy someone edits may not be the one that loads.

An override someone meant is not a duplicate: when the tool keeps one copy (Pi, OpenCode,
Antigravity, GitHub Copilot) and every copy but one is in `known_forks`, the agent sees one skill,
so the pair is listed under the tool's `registered_overrides` instead. A tool that lists each copy
(Claude Code, Codex) still shows the agent two skills, so there `known_forks` quiets only FORK.

### FORK

A counted skill whose copies hold two or more variants. Each copy that differs from the reference
variant and whose location is not in `known_forks` is reported. A registered location stays
registered when its content changes again; it is listed under its variant's `registered_forks`, so
the difference stays visible.

### PARSE

A `SKILL.md` that is not valid UTF-8, has no front matter, does not close its front matter with a
`---` line, has front matter over 64 KB, has front matter that `yaml.safe_load` rejects (the message
gives the line and column in the `SKILL.md`), has front matter that YAML accepts but Python cannot
hold (an impossible date, an integer past Python's digit limit, nesting too deep), has front matter
that is not a mapping, gives a `name` or `description` that is not text, or holds half of a UTF-16
pair (an escape such as `\ud800`), which no UTF-8 file can hold; it is shown as U+FFFD. The instance stays in
the catalog, under its folder name when the name cannot be read.

### UNREADABLE

A source folder that does not exist; a link loop (a link back to a folder above it, or links that
never reach a folder); a link whose target is missing; a folder or file the user may not read; a
file over 50 MB; a `SKILL.md` over 50 MB. The run carries on past each one.

`--check` fails on DUPLICATE and on unregistered FORK findings only.

## Paths and privacy

Every path the catalog writes is home-relative (`~/...`). The home path is also rewritten inside
free text, such as a description or a message, both as given and as its real path. A path is compared
whole: a folder whose name only starts with the home path (`<home>2`, `<home>.bak`, `<home> old`) is a
different folder and is written as it is, and so is any path outside the home folder, also one that
holds the home path further in (a backup that mirrors it). Such a backup inside the home folder is
written as `~/Backups<home>/...`, so there the catalog does hold the home path; an export does not. Bytes in a file or folder name that are not
UTF-8 are shown as U+FFFD, and so is half of a UTF-16 pair given by an escape in front matter or in
the configuration. Windows paths are not handled in this version.

## Fields

`catalog.json`, schema `skill-hall/catalog@0`. A path is a home-relative string; an id such as `i3`
names an entry of `instances` and holds only within one catalog.

### Top level

| Field | Meaning |
|---|---|
| `schema` | `skill-hall/catalog@0`. A change to the meaning of an existing field changes the number. |
| `generated_at` | When the scan ran, in UTC (`YYYY-MM-DDTHH:MM:SSZ`). A catalog is a point-in-time scan. |
| `tool` | The program that wrote the file. |
| `tool.name` | `skill-hall`. |
| `tool.version` | Its version. |
| `estimates` | One sentence saying how token figures are estimated. |
| `config` | The configuration file. |
| `config.path` | Its path. |
| `config.found` | False when the default file does not exist; only the agent tools' folders were read. |

### Sources

| Field | Meaning |
|---|---|
| `sources` | One entry per configured source, in configuration order. |
| `sources[].index` | Its position in the configuration, from 1. A lower index is preferred as the reference. |
| `sources[].path` | The skills folder. |
| `sources[].kind` | `folder` in this version. |
| `sources[].layout` | `flat` (`<name>/SKILL.md`) or `tiers` (`<tier>/<name>/SKILL.md`). |
| `sources[].private` | True when the configuration marks the source `private: true`: its skills stay out of what `site` publishes. |
| `sources[].exists` | False when the folder does not exist (also an UNREADABLE finding). |
| `sources[].skills` | How many distinct folders sit where the layout puts skills. |
| `sources[].git` | Null outside a git work tree; otherwise the repository holding the folder. |
| `sources[].git.root` | The repository's top folder. |
| `sources[].git.head` | The commit checked out; null in a repository with no commits. |
| `sources[].git.dirty` | True when the repository has uncommitted changes anywhere, not only under this folder; null when `git status` failed. |

### Agent tools

| Field | Meaning |
|---|---|
| `agent_tools` | One entry per agent tool read, in a fixed order. A tool switched off in the configuration is left out. |
| `agent_tools[].id` | `claude-code`, `codex`, `pi`, `zed`, `opencode`, `antigravity` or `copilot`. |
| `agent_tools[].name` | The tool's name. |
| `agent_tools[].docs` | The pages the adapter follows. |
| `agent_tools[].docs[].url` | The page. |
| `agent_tools[].docs[].checked` | The date the page was last read for this version. |
| `agent_tools[].docs[].says` | What the adapter takes from the page, in short. |
| `agent_tools[].folders` | The folders the tool reads, in the tool's own order. |
| `agent_tools[].folders[].path` | The folder. |
| `agent_tools[].folders[].role` | `user`, `synced`, `plugin`, `shared`, `global` or `builtin` (skills that come with the agent tool). |
| `agent_tools[].folders[].depth` | Where skills sit below it: `children`, `grandchildren` or `nested` (any depth). |
| `agent_tools[].folders[].prefix` | The name the tool shows before a skill from this folder (a plugin's name, `anthropic-skills`), or null. |
| `agent_tools[].folders[].plugin` | For a plugin folder, the plugin's install key (`<plugin>` and its marketplace); otherwise null. |
| `agent_tools[].folders[].exists` | False when the folder does not exist. Not a finding: most machines lack some of these folders. |
| `agent_tools[].duplicate_rule` | What the tool does with two skills of one name, from its page, or that the page does not say. |
| `agent_tools[].registered_overrides` | Same-name copies the tool keeps one of, where every copy but one is in `known_forks`: `name`, `instances` and the `reasons` given. Not findings. |
| `agent_tools[].registered_overrides[].name` | The skill name. |
| `agent_tools[].registered_overrides[].instances` | The copies, by instance id. |
| `agent_tools[].registered_overrides[].reasons` | The `known_forks` reasons of the registered copies. |
| `agent_tools[].loads` | How many copies the tool loads, counting a copy once per name it is listed under. |
| `agent_tools[].listing_tokens_estimate` | The sum of the listing estimates of the copies it loads. |
| `agent_tools[].not_read` | What the tool can load that this version does not read. |
| `agent_tools[].notes` | Assumptions the adapter makes where the page is silent, and problems reading plugin records. |

### Instances

| Field | Meaning |
|---|---|
| `instances` | Every folder holding a `SKILL.md` that was found, one entry per real path, sorted by path. |
| `instances[].id` | `i1`, `i2`, ... in path order. |
| `instances[].path` | The real path, links resolved. |
| `instances[].seen_at` | Every path the folder was reached by, through links included. |
| `instances[].name` | The front matter's `name`, else the folder name. |
| `instances[].name_source` | `frontmatter` or `folder`. |
| `instances[].description` | The front matter's `description`; empty when it is missing or cannot be read. |
| `instances[].frontmatter` | The front matter as parsed. Its keys are the skill's own. Values past 400 nodes are replaced by a note, so a self-referencing file cannot grow without bound; numbers JSON cannot hold are written as the text `nan`, `inf` or `-inf`. |
| `instances[].parse_error` | The PARSE reason, or null. |
| `instances[].variant` | The variant hash. |
| `instances[].hash_basis` | `git` (listed by git from a source's repository) or `ignore-list` (walked): which file set was hashed. |
| `instances[].files` | How many files were hashed. |
| `instances[].bytes` | Their total size in bytes. |
| `instances[].skill_md_bytes` | The size of `SKILL.md`. |
| `instances[].listing_tokens_estimate` | The listing estimate. |
| `instances[].body_tokens_estimate` | The body estimate. |
| `instances[].sources` | The sources this folder sits under. |
| `instances[].sources[].source` | The source's index. |
| `instances[].sources[].tier` | The tier, for a tiers source where its layout puts skills; otherwise null. |
| `instances[].sources[].in_layout` | True where the source's layout puts skills; false for a `SKILL.md` deeper down. |
| `instances[].reached_by` | Each agent tool folder that reaches this copy at the depth the tool reads. |
| `instances[].reached_by[].agent_tool` | The tool's id. |
| `instances[].reached_by[].listed_as` | The name the tool shows, prefix included. |
| `instances[].reached_by[].via` | The tool's folder it was found under. |
| `instances[].reached_by[].loaded` | False when the tool keeps a different copy of this name instead (Pi, OpenCode, GitHub Copilot). |
| `instances[].counted` | True when an agent tool loads it or it sits where its source's layout puts skills. |

### Skills

| Field | Meaning |
|---|---|
| `skills` | One entry per name among counted instances, sorted by name. |
| `skills[].name` | The name. |
| `skills[].instances` | The ids of its counted copies. |
| `skills[].reference_variant` | The reference variant's hash. |
| `skills[].variants` | Each variant among its copies, the reference first. |
| `skills[].variants[].variant` | The hash. |
| `skills[].variants[].reference` | True for the reference variant. |
| `skills[].variants[].instances` | The ids of the copies holding it. |
| `skills[].variants[].registered_forks` | Copies of this variant whose location is in `known_forks`. |
| `skills[].variants[].registered_forks[].instance` | The copy's id. |
| `skills[].variants[].registered_forks[].reason` | The reason from the configuration. |
| `skills[].agent_tools` | The ids of the agent tools that load any copy. |

### Findings

| Field | Meaning |
|---|---|
| `findings` | Every finding, sorted by kind (DUPLICATE, FORK, PARSE, UNREADABLE), then agent tool, name and path. |
| `findings[].kind` | `DUPLICATE`, `FORK`, `PARSE` or `UNREADABLE`. |
| `findings[].agent_tool` | DUPLICATE only: the tool that reads the copies. |
| `findings[].name` | DUPLICATE, FORK and PARSE: the skill's name. |
| `findings[].listed_as` | DUPLICATE only: the names the tool shows for the copies. |
| `findings[].instances` | DUPLICATE, FORK and PARSE: the ids involved. |
| `findings[].paths` | The paths involved; for DUPLICATE, in the tool's folder order. |
| `findings[].rule` | DUPLICATE only: the tool's `duplicate_rule`. |
| `findings[].reference_variant` | FORK only: the variant the copies differ from. |
| `findings[].message` | One sentence saying what was found. |

### Summary

| Field | Meaning |
|---|---|
| `summary` | Totals. |
| `summary.skills` | How many skills (names). |
| `summary.instances` | How many folders holding a `SKILL.md`, counted or not. |
| `summary.variants` | The number of variants, summed over skills. |
| `summary.findings` | How many findings of each kind. |
| `summary.findings.DUPLICATE` | DUPLICATE findings. |
| `summary.findings.FORK` | FORK findings. |
| `summary.findings.PARSE` | PARSE findings. |
| `summary.findings.UNREADABLE` | UNREADABLE findings. |
| `summary.forks_registered` | How many copies `known_forks` covers. |
| `summary.check` | `fail` when there is a DUPLICATE or an unregistered FORK, else `pass`. |

## CATALOG.md

The same scan as tables: a summary, the findings by kind, the agent tools (folders read, copies
loaded, listing estimate, what is not read), the skills (variants, copies, agent tools, body
estimate) and the sources (layout, skill count, git commit). Text from skills is escaped, so a
skill's name or description cannot add table cells or HTML.
