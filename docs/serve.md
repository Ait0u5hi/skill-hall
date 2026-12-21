# Serving skills to agents: `skill-hall serve`

`skill-hall serve` hands a team's skills to agents that load skills from an MCP server, through the MCP Skills
extension ([SEP-2640](https://modelcontextprotocol.io/seps/2640-skills-extension), `io.modelcontextprotocol/skills`).
The agent sees each skill's name and description, and reads a skill's files only when it loads it. The skill text
stays on the machine that serves it.

It is read-only: it answers `skills/list`, `skills/get`, `resources/list` and `resources/read`, and has no tools and
no prompts.

## Start it

```
skill-hall hub keys add laptop --scope skills     # on the serving machine; prints the key once
skill-hall lint && skill-hall scan                # only skills these passed, at their current version, are served
skill-hall serve                                  # http://127.0.0.1:8790/mcp
```

On the agent's machine, add the server with its key read from an environment variable. For Claude Code, in
`.mcp.json` or with `claude mcp add`:

```json
{"mcpServers": {"team-skills": {"type": "http", "url": "https://skills.example.internal/mcp",
  "headers": {"Authorization": "Bearer ${SKILL_HALL_SKILLS_KEY}"}}}}
```

Claude Code lists served skills as `team-skills:<name>` in interactive sessions. It does not load skills from MCP
servers in `claude -p`, GitHub Actions or the Agent SDK; there, install skills as files.

Signed in to a Team or Enterprise plan, Claude Code connects to the server but lists none of its skills until the
organization turns them on: an administrator sets `disableDirectMcpSkills` to `false` in managed settings (see
[MCP skill availability](https://code.claude.com/docs/en/mcp)). The server's resources still show in `/mcp`, so a
connected server with no `team-skills:` entries in `/skills` points to this setting. Until then, let the background
push link the hub's skills into `~/.claude/skills` (see "Keeping the hub's skills on each machine" in
[ui.md](ui.md)); loads are then recorded by the usage hook, not by the server.

### Agents that load skills from an MCP server

Measured on 2026-12-17; Claude Code checked again on 2026-12-21. Agents add this support often, so check yours.

| Agent | Loads served skills | How |
| --- | --- | --- |
| Claude Code 2.1.346, 2.1.354 | Yes, in interactive sessions; on a Team or Enterprise plan only once the organization turns MCP skills on | as above |
| GitHub Copilot CLI 1.0.128 | Yes, in interactive sessions, behind a feature flag | below |
| VS Code with GitHub Copilot | Insiders only, experimental, in agent-host sessions: the setting `chat.agentHost.mcpSkills.enabled` (not tested here) | the same `mcp.json` entry with `headers` |
| Claude on the web and Claude Desktop | No: the [MCP client matrix](https://modelcontextprotocol.io/extensions/client-matrix) lists no Skills support, and a connector added by URL is reached from Anthropic's servers, so it needs a public HTTPS address | install skills as files |

GitHub Copilot CLI, in `~/.copilot/mcp-config.json` or a file passed with `--additional-mcp-config @FILE`:

```json
{"mcpServers": {"team-skills": {"type": "http", "url": "https://skills.example.internal/mcp",
  "headers": {"Authorization": "Bearer ${SKILL_HALL_SKILLS_KEY}"}, "tools": ["*"]}}}
```

Start it with `COPILOT_CLI_ENABLED_FEATURE_FLAGS=MCP_SKILLS copilot`. It lists served skills as
`mcp:team-skills:<name>` and asks before each load and before each read of a skill's other files ("Allow this MCP
skill load operation?"). In `copilot -p` and over `copilot --acp` there is no one to ask, so the load fails ("no
user-input responder is available"); there, install skills as files. While a served skill is active Copilot also asks
before each hook runs, and it cannot ask for the `sessionEnd` hook, so `skill-hall usage` records no end for that
session.

## What is served

- The skills in the configured sources, one per name: the copy in the earliest source, as the catalog picks its
  reference. Skills found only in an agent tool's own folders or plugin caches are not served.
- A skill's plain files: no link is followed (a link is left out, also one to a file in the same folder), no hidden
  file or folder, nothing in `__pycache__`, `node_modules` or `.venv`, no file over 1 MB, and text only (UTF-8).
  A skill over 512 files or 16 MiB is left out whole. The start lists each skill or file left out, and why.
- Each file's text as `skill-hall site` publishes it: the home folder as `~`, and each folder outside it that the
  catalog names as `<external-N>`.
- Only skills checked at their current version: `skill-hall lint` passed it, and `skill-hall scan` ran Gitleaks on it
  and found nothing at the configured severity (`scan: min_severity`, medium unless set) or above. The version is the
  catalog's hash of the skill's files, so an edit after the check keeps the skill out until it is checked again.
  `--unchecked` serves without this, to try the server out. A front-matter field the Agent Skills spec does not name
  (`argument-hint`, `author`, `category`, ...) is a lint warning, not a problem: agent tools read such fields or ignore
  them, so it does not keep a skill out. A `hooks` field, whose commands Claude Code runs, and a bad or missing name
  or description still do.
- A snapshot taken at the start. Restart the server to serve a change.
- A skill's name must follow the Agent Skills rule (lowercase letters, digits and hyphens).

## Serving the hub's skills on a machine: `--from-hub`

A machine joined to a hub keeps a copy of the hub's skills (docs/ui.md, Keeping the hub's skills on each machine).
Agents on that machine that load skills from an MCP server can be given that copy, so every agent tool and every
instance of one on the machine uses the hub's library without a copy of its own:

```
skill-hall hub keys add claude-a --scope skills    # on this machine: one key for each agent instance
skill-hall hub keys add copilot --scope skills
skill-hall serve --from-hub                         # http://127.0.0.1:8790/mcp, this machine only
```

Then add `http://127.0.0.1:8790/mcp` to each agent as above, each with its own key. Several instances of one agent
tool share the one server; their keys tell their loads apart.

- It serves the managed folder, not the configured sources: each skill exactly as the hub sent it (the content hash
  `hub-sync.json` records). A skill changed here since is left out, with a line saying so. The hub checked each skill
  when it took it (Gitleaks on the machine it came from, or Add a skill's check), so `lint` and `scan` are not asked
  for here.
- Each load is this machine's own use: the event carries no `machine` field (it names the key in `client`), so the
  background push sends it to the hub, which counts it as this machine's run.
- Restart it to serve a change the push brought.
- Claude Code also finds the links the push makes in `~/.claude/skills`, so a skill can show twice there: as itself and
  as `<server>:<name>`. Use one or the other for an agent tool: the links (`hub: receive_skills` on) or the server.

## Keys

`skill-hall hub keys add NAME` makes an `events` key, which sends usage to the hub, as every key did before scopes.
`--scope skills` makes a key that reads skills here and cannot send events. A key made before scopes is an `events`
key, so a key copied from a machine that only sends events cannot read the library. On a hub, a machine joined with a
join line from the page gets both, so it can keep a copy of the hub's skills, unless the admin chose usage only;
Settings, Machines changes it for a machine (Share skills with it, Stop sharing skills). A machine that reads the
library keeps it on its disk anyway, so the key adds nothing a person there could not read. `hub keys list` shows
each key's scopes; `hub keys revoke NAME` stops it at once.

A request with no key, or with an `events` key, gets 401. A request carrying an `Origin` header comes from a browser
page and gets 403.

## HTTPS

The server listens on 127.0.0.1 unless `--host` is given, and on any other address only with `--tls-cert` and
`--tls-key`, so a key or a skill never crosses a network in clear text. Behind a proxy that adds HTTPS, keep the
server on 127.0.0.1.

## Loads in the scorecard

Each read of a skill's `SKILL.md` is written as a skill-use event in this machine's usage folder, named by the key's
machine, with `"via": "mcp"` and the SHA-256 of `SKILL.md` as it is on disk. Reading a skill's other files is not a
load. Measured with Claude Code 2.1.346: every load read `SKILL.md` again, also within the 5 minutes the server lets
a client cache it (11 loads in 5 sessions, 11 reads). Measured with Copilot CLI 1.0.128: each load called
`skills/get` and then read `SKILL.md` once (3 loads, 3 reads); reading `references/forms.md` was not counted. A client
that caches longer would count fewer loads, never more.

A machine that also records usage with hooks records a load the agent chose as `<server>:<name>` (measured with Claude
Code 2.1.346, the same second as the server's read; a load typed as `/<server>:<name>` was not recorded by the hook).
Copilot CLI's hook records it as `<server>:<name>` too, whichever way its skill tool named it.
When both records reach one scorecard, a hook event named `<x>:<name>` within 10 seconds of a served load of `<name>`
counts as that load, once, and adds what only the hook knows: who invoked it, the agent tool and the session.

A key can read one `SKILL.md` over and over. So each key's loads of a skill are counted at most once every 5 seconds,
and at most 120 an hour in all; past that the skill is still served, the load is not counted, and the server's output
names the key once an hour. The events carry the machine, so a key that pads the counts shows on its own and can be
revoked.

Nothing else of a request is kept: no prompt, no client address, no request log.
