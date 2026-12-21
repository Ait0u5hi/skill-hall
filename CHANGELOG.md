# Changelog

Each release, newest first. Versions follow semantic versioning; before 1.0 a minor version may
change commands or file formats.

## Unreleased

- `skill-hall lint` warns, rather than fails, when a SKILL.md has a front-matter field the Agent Skills spec does not
  name (`argument-hint`, `disable-slash-command`, `author`, `category`, ...): agent tools read such fields or ignore
  them. So a hub shares those skills with its machines and `skill-hall serve` serves them. A `hooks` field (Claude
  Code runs its commands), a bad or missing name or description, a folder not named as the skill, or front matter that does not parse still fails. A result that failed
  under the old reading is judged again the next time the hub would share the skill. The skill's Lint line shows the
  first warning, and Add a skill lists it as a warning. `skill-hall check` on a library is unchanged.
- A machine's skill whose name the hub cannot take (an underscore, a capital letter) is shown in the Skills list as
  "name not allowed: use hyphens" and is not offered for copying; asking for it says the same instead of "not a skill
  name".

- Every machine joined to a hub keeps a copy of the hub's skills and links them into its agent tools, with its
  background push: into `~/.local/share/skill-hall/hub-skills/`, fetched only when a skill's hash changed, never over a
  path that is there, with each skill's hub and hash kept in `hub-sync.json`. A copy the machine has already stays
  and is reported "same as hub" or different; `skill-hall hub use-hub-copy NAME` swaps a same copy for a link to the
  hub's, after a backup. A join line made on the page lets the machine read the hub's skills (the admin can choose
  usage only); Settings, Machines changes it; `hub.receive_skills false` says no on the machine (docs/ui.md, Keeping
  the hub's skills on each machine).
- `skill-hall serve --from-hub` serves that copy to the machine's own agents over MCP, each instance with its own key,
  and their loads count on the hub as the machine's runs (docs/serve.md).
- `hub status` shows the name the hub knows the machine by, after a rename on the hub.
- The page's server holds up to 128 waiting connections, not 5, so many machines pushing at once are not reset.
- A hub copies a skill that only a joined machine has, with no GitHub link or .zip: Copy from MACHINE on the skill's
  page, a choice of several on Skills (pick a machine), or Copy all its skills in Settings, Machines (an admin). The
  machine sends the files with its next background push, taken as `skill-hall serve` takes them and only after
  Gitleaks finds nothing; the hub adds them as Add a skill does, never over a folder that is there, and records the
  machine, folder name and version they came from. `skill-hall config set hub.send_skill_files false` keeps a
  machine's files at home (docs/ui.md, Copying a machine's skill to the hub).
- Organization sign-in: with `pip install "skill-hall[org-login]"`, `ui.public_url` and a `ui.org_login` block (issuer,
  client_id, and a role for each group), the sign-in page has Sign in with your organization: any OpenID Connect
  login server, the code flow with PKCE bound to the browser, the role from the groups at every sign-in, and the
  server's back-channel logout at /api/oidc/backchannel. The client secret comes from `SKILL_HALL_OIDC_SECRET` or
  `SKILL_HALL_OIDC_SECRET_FILE`, never the file (docs/ui.md, Organization sign-in).
- `make test` runs each test module in its own process, several at once (`scripts/run_tests.py`), slowest first;
  `TEST_JOBS=1` runs them one by one. On four cores the suite takes about a third of the time it did.
- Passkeys: with `pip install "skill-hall[passkeys]"` and `ui.public_url` set to the https:// address people open
  (`skill-hall config set ui.public_url https://...`), the sign-in page has Sign in with a passkey (no name typed), and
  Settings > Accounts lists, adds and removes your passkeys. Adding one needs a sign-in from the last ten minutes. The
  passkey code is the shared sign-in gate's, copied unchanged like the rest (docs/ui.md, Passkeys).
- Settings has an Accounts section. An admin invites someone with a role (the link is shown once, whole, with Copy),
  changes a role, makes a reset link for someone locked out and deletes an account, each change after a confirm;
  everyone sees who they are signed in as, with what role. A browser already signed in that opens an invite or reset
  link is told the link was not used, with a button to sign out and use it. The sidebar's shield says who is signed in
  (docs/ui.md, Accounts and roles).
- The web view shows the new skill data: Needs attention lists Claude Code's skill list when it is over budget
  ("about N of M descriptions get cut") and links to it; Agent tools, Claude Code has a Descriptions cut figure and a
  Listing budget section (the budget meter and its caveat, skills by source with how to turn each off, and the skills
  that say when to use them late); a skill's page warns when its description is cut or says when to use it late, and
  its Triggers card shows the latest `skill-hall triggers` result with both 95% ranges, or how to run one.
- `skill-hall triggers PROMPTS` runs the agent through caliper, isolated as `skill-hall eval` is, on everyday prompts
  that never name a skill (`should_trigger`) and a few that should not use it (`should_not_trigger`), K times each, and
  records only whether it loaded the skill: the trigger and false-trigger rates with 95% intervals and the prompts it
  missed. No judge runs. The record (kind `triggers`) holds counts and labels, never the prompts; the scorecard and the
  web view's measures carry the latest per skill under `triggers` (docs/eval.md, Trigger test).
- `skill-hall ui --host` has accounts in place of the one page password: each person signs in with a name and a
  password, and has a role (reader, editor or admin) that says what they may do. The first account, made through the
  setup link or `skill-hall ui password set`, is an admin who invites the others (`skill-hall ui accounts invite
  ROLE`, or the page's API). Each account gets ten backup codes, shown once, and an admin can make a one-time reset
  link for someone locked out. An existing page password is retired at the first start (renamed
  `page-password.retired`): it was shared, so it would have made everyone who knew it an admin; make the first
  account as for a new install. Passwords now need at least 15 characters. POSTs with `Sec-Fetch-Site: none`, or an
  Origin whose scheme is not the one the browser used, are refused (403). Sign-ins and account changes go to an audit log beside the
  accounts (docs/ui.md, Accounts and roles).
- `skill-hall listing` adds one row per source (your own skills, synced claude.ai copies, each plugin): skills listed,
  skills run in the window, skills never run and the characters they take, with the fix for that kind of source
  (`skillOverrides` for your own, `/plugin` for a plugin's, which cannot be turned off one skill at a time). "Never
  run" stays empty until the usage hooks have recorded for the whole window (docs/listing.md, By source).
- `skill-hall listing` estimates the listing Claude Code gives the model (each skill's name, description and
  `when_to_use`) against its budget: 1% of the context window (`--context-tokens`, `skillListingBudgetFraction`) or
  `SLASH_COMMAND_TOOL_CHAR_BUDGET`. It honours `skillOverrides` and `disable-model-invocation`, predicts which
  descriptions are dropped on overflow (least-invoked first, from the usage events), and flags a skill whose "when to
  use" text starts past character 250 or runs past the 1,536-character cap. Every figure is an estimate; `--json`
  prints all of it, and the local web view's measures carry a summary (docs/listing.md).
- Add a skill from the page or the command line: `skill-hall skill check|add FROM` and the **Add a skill** button on
  Overview and Skills take a github.com link (a repository, a folder or a SKILL.md, read at one commit), an uploaded
  SKILL.md, or a .zip of one skill folder with its subfolders. Check stages a copy and shows the skill's name, files,
  origin, license, what the reference validator says and the skills folders it can go to; Add copies exactly that copy
  into `<folder>/<name>/`, never over a folder that is there, and rescans. Archives that are absolute, climb out with
  `..`, hold a link or hold several skills are refused (docs/catalog.md, Adding a skill).
- `skill-hall serve` counts one key's loads of a skill at most once every 5 seconds, and at most 120 an hour per key,
  so a key holder cannot pad a skill's use by reading it over and over; the skill is still served, and the server
  names a key that passes the hourly cap.
- Fixes from a review of `usage pull`, `publish` and `serve`: `publish` no longer ships a skill's
  hidden files or folders (`.env`, `.git`), `__pycache__`, `node_modules`, `.venv` or `.pyc` files,
  and refuses an output folder where `.claude-plugin/`, `.github/`, `settings/` or `plugins/` is a
  link; `usage pull copilot` follows a redirect from a signed report link (https only, without the
  token); `serve` answers JSON nested too deep for the parser with a parse error, refuses an empty
  batch or one over 100 messages instead of dropping the rest, and no longer prints a traceback
  naming the client's address when a request fails.
- The web view on a fresh install: Skills and Scorecard with no skill catalogued say so and offer
  to add a skills folder, instead of "try another agent tool" and "every skill has a with/without
  test"; Skills, Scorecard and the Unused filter show runs as -, not 0, when no usage event was
  read at all (as a skill's page already did); Trends names `skill-hall usage collect` correctly.
- The scorecard and trends count a served load once when the agent tool's hook recorded it too: a hook event named
  `<server>:<name>` within 10 seconds of a `skill-hall serve` load of `<name>` is the same load, and lends it the
  hook's invoked-by, tool and session.
- `skill-hall serve` serves a skill only when `skill-hall lint` passed it and `skill-hall scan` ran Gitleaks on it
  and found nothing at the configured severity or above, both at its current version; the start says why each other
  skill is left out. `--unchecked` serves without the check.
- A source can be marked `private: true` in the configuration. `skill-hall site` and `ui --as-published` then leave
  out every skill it holds, and every other copy of those names, with their text, files, diffs and findings, and say
  how many they left out. The catalog marks the source `private`; the local view still shows everything.
- `skill-hall publish LIBRARY --out DIR --name NAME --owner WHO [--repo OWNER/NAME]` writes a
  skill library as one plugin marketplace that Claude Code and GitHub Copilot both read: one
  plugin per tier (always-on and core on by default), each skill without its evals,
  `.claude-plugin/marketplace.json` and `.github/plugin/marketplace.json`, managed-settings
  snippets, and `PUBLISHED.md` saying which availability to give each tier. Only its own files in
  the output folder are rewritten. Checked with `claude plugin validate`, `claude plugin install`
  and `copilot plugin install`.
- `skill-hall usage pull claude|copilot`: fetch per-skill organization totals from the Claude
  Analytics API (`/v1/organizations/analytics/skills`, key in `ANTHROPIC_ANALYTICS_KEY`) or the
  GitHub Copilot usage metrics organization report (`totals_by_skill`, `--org ORG`, token in
  `GITHUB_TOKEN` or `GH_TOKEN`), one file per day under `vendor/` in the state folder. Organization
  totals only, never per person; the key is never written. The scorecard shows them per skill in a
  "Use counted by the vendors" section and a `vendor` cell, beside the hooks' runs, not added to
  them.
- `skill-hall serve` serves the configured sources' skills, read-only, to agents that load skills from an MCP server
  (the Skills extension, `io.modelcontextprotocol/skills`), at `/mcp`: the copy in the earliest source for each name,
  its plain UTF-8 files only, their text published as `skill-hall site` publishes it. Each request needs a key made
  with `skill-hall hub keys add NAME --scope skills`; it listens on 127.0.0.1 unless `--host` is given, and on another
  address only with `--tls-cert` and `--tls-key`. Each read of a `SKILL.md` is recorded as a skill-use event with
  `"via": "mcp"`. See docs/serve.md.
- `skill-hall source check PATH` says what a skills folder holds (flat or by tiers, a few names, overlaps with the
  listed sources) and writes nothing; `skill-hall source add PATH [--layout auto|flat|tiers]` adds it to the
  configuration's `sources:` list, keeping every other line. The web view's **Add a source** (Settings, the Sources
  page and the first-run card) does the same, then rescans. A folder outside the home folder, the home folder itself,
  one skill's folder or a folder already listed is refused, with the reason.
- Hub keys have a scope: `events` (the default, and every key made before) sends usage events, `skills` reads skills
  from `skill-hall serve`. `hub keys list` shows it.
- The web view's Needs attention is one row per skill: a skill with three findings is one row,
  led by its worst one, and opening it lists each finding, what to do, the paths and the command
  that fixes it, with a Copy button (set a skill that makes answers worse aside, compare duplicate
  copies, the `known_forks` lines for a fork, open a file whose front matter cannot be read). It
  sits right under the numbers on the Overview. Verdict pills, win-rate tracks, the Trends charts
  (runs per week by verdict, run time, failed tool calls) and the heatmap are the design kit's
  parts now, and each chart can be shown as a table.
- `skill-hall scan` lists and fails on findings of medium severity or higher by default, so routine
  Bandit LOW findings (an `assert`, `import subprocess`) no longer fail every library with helper
  scripts. `--min-severity low|medium|high`, or `scan: min_severity:` in the configuration, sets
  the floor; every finding is still kept in the records, now most severe first, with counts per
  severity (`by_severity`). A Gitleaks secret, or a finding with no severity, counts as high.
- Snags: `skill-hall snag SKILL --tried T --expected E --got G [--fix F]` lets an agent log a skill
  that let it down, as a `snag/0` event in the state folder (mode 0600): each field cut to 500
  characters, a field that looks like a secret left out, the home folder written as `~`, the same
  problem once a month. `skill-hall snag --print-skill` prints the `log-snag` skill that tells
  agents when to log one. The web view has a Snags page, grouped by skill with filters by skill and
  agent tool, and each skill's page shows its count and newest snags; each snag shows the command
  that makes it an eval task. The scorecard counts them per skill. A hub gets a machine's snags only
  after `skill-hall config set hub.send_snags true` (see docs/snags.md).
- The person-run command that adds a problem as an eval task is now `skill-hall snag SKILL --problem
  TEXT` (same behaviour); new tasks are named `snag NNN`, and tasks already in a spec keep their names.
- The web view's Evals list and result page mark a result judged with an older judge prompt
  ("older judge") and say how to judge it again, and a record with no judge model names Claude
  Code's default model rather than "the default model".
- The web view's evaluation setup now starts on the calibrated judge (`claude-opus-5-5`, no
  `--judge-model`), and its "Claude Code's default model" choice passes `--judge-model default`.
  Before, that choice passed nothing, which since the new default ran the calibrated judge.
- `skill-hall scorecard` says when no skill run was recorded in its window, and names the command
  that prints the hooks to add.
- `skill-hall ui`: wrong page passwords sent at the same time are counted one after another, so
  the limit of five a minute holds however they arrive (before, 20 sent at once had 13 checked),
  and only one password hash is computed at a time. A connection idle for a minute is closed.
- `skill-hall usage collect` takes events only with the content type `application/json`, so a web
  page open in the browser can no longer write cost events into the records; a gzip body is
  unpacked only up to the size limit.
- `skill-hall hub push` and `hub join` follow no redirect, so a hub address that redirects can no
  longer pass the machine's key on to another host.
- `skill-hall catalog` names the file and reason of each PARSE and UNREADABLE finding in its
  summary, not only their count.
- `skill-hall eval` help, its "not a reportable result" reasons and the web view's setup warnings
  no longer cite a design record that is not in this repository; docs/eval.md lists what a
  reportable result needs.
- The web view's Cockpit page is now called Overview (sidebar, tab bar and page title).
- `skill-hall eval --keep-answers` keeps every arm's answers in a private file beside the records
  (mode 0600, never shown by the web view or sent by the hub), and `eval --rejudge FILE` judges
  those same answers again with this version's judge and `--judge-model`: a new judge is tried
  without running the agents again, and its verdict is not mixed with the agents' run-to-run
  variance. The new record, and the eval page, say whose answers it judged. Two records written in
  the same second no longer overwrite each other.
- The eval's pairwise judge is now `claude-opus-5-5` by default, with prompt `pairwise/4`, which
  asks for a few sentences of reasons before the verdict and a tie only when neither answer is better.
  Calibrated on 50 answer pairs labelled by a stronger model: 44 agreed (28 of 30 held out) and the
  two orders differed on 2; Claude Code's default model with the old prompt agreed on 23 and its
  orders differed on 22. `--judge-model default` keeps Claude Code's own default. An eval judged
  with the old prompt is not matched with a judge check of the new one.
- `skill-hall judge-check` also measures order agreement (position bias), the share of picks that
  went to the longer answer against the labels' share and agreement split by which the labels picked
  (length bias), and the labelled better answers against the eval's canary answers (`--canaries N`,
  default 4).
- `skill-hall lint` (and `check`) keeps a crash of the reference validator as the error it ended on,
  not its whole traceback, which named files under the home folder; a validator that hangs is
  reported per skill instead of stopping the run. Two skill names that read alike once made plain
  no longer share one lint record.
- The scorecard and the web view count an event only when its time is in the form skill-hall writes
  and not more than a day ahead: a malformed time counted in every window, and so did one years
  ahead.
- The hub drops an event whose date is not on the calendar. Before, one such event failed the whole
  push after the events before it were written, so a retry wrote them twice.
- `skill-hall eval --container` removes each arm's spec copy from the mounted folder as soon as caliper
  has read it, before the first attempt, so an agent that searches the file system cannot find the
  expected outcomes (in a real run the arm without the skill found and read them in 2 of 60
  attempts). caliper now starts in the container as `python3 -c <launcher>`; the transcript check for
  a leaked expected outcome stays as a backstop.
- The catalog reads GitHub Copilot's plugin skills and the folders added with `copilot skill add`.
  Plugins come from `~/.copilot/config.json` (`installedPlugins`; a disabled one is left out), each
  with its manifest's `skills` path or paths, else `skills/`; added folders come from
  `skillDirectories` in `~/.copilot/settings.json`. A personal skill wins over a plugin's copy, and a
  plugin's over an added folder's, as Copilot CLI 1.0.121 loads them. The usage hooks find a skill in
  those folders too.
- `skill-hall scan --semgrep-config` names a Semgrep finding by the rule's own id. Semgrep names a
  rule from a local file by that file's folder path with the slashes as dots, so the scan record
  and the page's Scan cell held a path of this machine. Checked with Semgrep 1.189.0.
- `skill-hall harvest` leaves out later prompts in a session that read as if they need the turns
  before them: ones that open a continuation ("well", "and", "also"), are a few words, or are short
  and point back ("that", "them", "again"), after a "thanks" or "ok" at the start is set aside.
  `--keep-follow-ups` adds them, named `follow-up`. Only those are named `follow-up` now, not every
  prompt after the first.
- `skill-hall hub join` checks the address and key with the hub (an empty push) and keeps nothing
  the hub refuses, saying whether the address is not a hub, the key is not taken, or the hub is not
  reachable. `--no-check` keeps them without asking.
- For contributors: the public-text check (`make public`, the pre-push hook) is now a byte-for-byte
  copy of the shared check in gh-workflows, pinned by hash in `scripts/vendored.sha256`. It adds rules
  for home-folder paths, private addresses, session ids, private names and internal documents. It
  needs `git config publictext.names <file>` (or `none`) in a clone, and the list of files the
  repository may hold moved to `.github/public-text-files.txt`.
- GitHub Copilot is the seventh agent tool. The catalog reads the skills Copilot loads from
  `~/.copilot/skills/` and `~/.agents/skills/`, at any depth, with a copy in `~/.copilot/skills/`
  winning over a same-named one (both measured with Copilot CLI 1.0.121). `skill-hall usage install
  copilot` prints a hook file for `~/.copilot/hooks/` that records the `skill` tool, a typed
  `/name` for a skill, failed tool calls, and the turn and session ends.
- The web view is the React page: `skill-hall ui` and `skill-hall site` serve it at `index.html`, and
  the earlier page and its files (`app.js` of plain modules, `dom.js`, the views' scripts,
  `style.css`, the icon files and `next.html`) are gone. The page's script and stylesheet are now
  `app.js` and `app.css`, built from `ui/`. Its browser tests check the same behaviour on the new
  page; on a phone, focus moved down a page now stops above the tab bar instead of under it, the
  Scorecard keeps to the phone's width, and information rows on a result are neutral (only a pass or
  a fail is coloured). The sign-in page takes the new theme's colours.
- The React view now draws every page, rebuilt on the shared React kit (shadcn/ui,
  Tailwind) with Skill Hall's own theme: a sidebar of views (a bottom tab bar and a sheet on a phone),
  harm first on every page (a skill that makes answers worse leads the Cockpit in red, sorts first in
  Skills, Evals and the Scorecard), a verdict banner on each eval result, and a with/without test that
  starts from the New evaluation page where `skill-hall ui` serves it. Every click is logged as a
  `[wb]` console line and a `wb:action` event.
- Each run records which files in the skill's own folder the agent read while the skill was
  active, by their path in the folder: Claude Code's hooks block gains a read hook (run in the
  background), and the run's skill-end event gains `files_read`. Nothing about files outside the
  skill's folder is kept. A skill's measures in the web view list the most-read files with the
  runs that read each, and say for which agent tools reads are not recorded yet (all but Claude
  Code). Print the hooks block again (`skill-hall usage install claude-code`) to record reads.
- Two changes can be made from the web view, each asked once more before it is sent: revoking a
  hub machine's key (Settings, Page access, which now lists the machines that push to the hub) and
  applying an accepted proposal (Improve). They are `POST /api/machines/revoke` and
  `POST /api/improve/apply`, under the same rules as the other actions: JSON from the page's own
  origin, this user's own browser or a signed-in one, and refused (503) by a view started with
  `--as-published`. Applying goes through the same check as `skill-hall improve apply`, writes
  only the one copy still at the version the proposal was made from (never a plugin's, built-in or
  synced copy), and rescans.
- `skill-hall lint [SKILL...]` runs the Agent Skills reference validator, the one
  `skill-hall check` runs on a library, on each catalogued skill's reference copy wherever it
  lives, and keeps each result under the state folder with the skill's folder written as
  `<skill folder>`. The scorecard's `lint` column and each skill's Lint measure in the web view
  show it, and say when it was for an earlier version of the skill.
- `skill-hall scan [SKILL...]` runs the open-source scanners installed on this machine on each
  catalogued skill's reference copy: Gitleaks (secrets in any file, with `--redact`), Bandit
  (Python scripts) and, given a local rules file with `--semgrep-config`, Semgrep, run with its
  metrics and version check off. A scanner that is not installed is reported with how to install
  it; it never fails the scan. Each finding is kept by scanner, rule, file and line, never the
  matched text. The scorecard's `scan` column and each skill's Scan measure show the result.
- The web view has an Improve page: the proposers, yours from `proposers.yaml` beside SkillOpt
  and the built-in ones, each with the command that runs it, and the proposals kept on this
  machine with what the eval of exactly that candidate decided and the next command to run. A
  proposer's command line and its own claim of success never count as a result: only
  `skill-hall eval --candidate` accepts. Improve sits beside the results under Evals, and has its
  own place in the React view's sidebar.
- The eval setup form chooses its arms: with and without always run, and the placebo can be left
  out (`--no-placebo`). `POST /api/evals` takes the same choice as `arms`, a list of `with`,
  `without` and `placebo`; any other list is refused (400), and with no `arms` all three run.
- Trends can show one model's runs. The model comes from Claude Code's cost events
  (`skill-hall collect`), matched to each run by session; runs from other agent tools, or from
  Claude Code without `collect`, have no model, and the page says how many and from where. The
  trends data gains a `models` block: runs per model per skill per week, and the runs with no
  model counted by agent tool.
- The React view at `next.html` puts the views in a sidebar on the desktop, wider than 600 px;
  the top bar keeps the page title and the controls. Phones keep the tab bar at the bottom,
  unchanged.
- `usage.window_days` in the configuration sets how many days of use the web view's Cockpit, each
  skill's measures and `skill-hall scorecard` count: 30 (the default), 60, 90 or 180.
  `skill-hall config set usage.window_days 90` writes it, and Settings, under Usage and checks,
  shows the window in use with the command for each other one. `scorecard --days` still wins.
- `skill-hall harvest` writes `activates: [SKILL]` on each real prompt it adds, and on real tasks an
  older harvest wrote without it. caliper refuses a task with none of `expect`, `assert` or
  `activates`, so `skill-hall eval` on a harvested spec stopped before running anything. A prompt
  that came after other prompts in its session is named `follow-up`, and harvest says how many there
  are: such a prompt may lean on earlier turns that the eval's fresh session does not have.
- `skill-hall usage install codex` says that Codex runs a hook only after you trust it in
  `/hooks`; until then nothing is recorded and Codex shows no error. The Codex adapter also
  counts the model reading one of Codex's own skills in `~/.codex/skills/.system/`. Both were
  found by running Codex 0.177.4, Gemini CLI 0.73.0 and OpenCode 1.19.6 with the hooks installed.
- The React view at `next.html` draws the shared shell: the top bar, the phone's tab bar and
  the popovers (the shield, the theme, More), with the same layout and styles as the current
  view. Views that have not moved yet link to the current view. A typed client covers the
  bundle files and the `api/` routes.
- `skill-hall judge-check --labeler-model MODEL` records that a model, not a person, gave the
  labels. The web view then says the judge agreed with that model "(a model, not a person)", and a
  check against a person's labels is shown before a newer one against a model's. The check is
  listed as "Judge against labels".
- `skill-hall eval` runs caliper, its grader and the judge from a scratch home that is removed
  afterwards. Before, caliper's grader ran `claude -p` in your own environment, so it loaded your
  CLAUDE.md, hooks and settings and left each grading in your Claude Code history. Runs sign in
  with `ANTHROPIC_API_KEY` or `CLAUDE_CODE_OAUTH_TOKEN` when set, else with the access token alone
  from your Claude Code sign-in (never the refresh token or MCP servers' tokens), and refuse to
  start when that token renews within the hour. `--container` passes the token by name instead of
  mounting the credentials file. Eval records gain `method.home` (`scratch` or `user`), shown as
  the Home check.
- `skill-hall judge-check PAIRS` measures the eval's judge against your own labels: it judges
  answer pairs you labelled A, B or tie, exactly as an eval does, and records the agreement with a
  95% interval, Cohen's kappa and the pairs where it picked the other answer outright. The web
  view shows the newest check of the same judge model and prompt beside each eval and on the
  Scorecard; the scorecard measures in `bundle.json` gain `judge_checks` and each eval
  `judge_labels`.
- A React preview of the web view at `next.html`, built from `ui/` with React 19 and Vite into
  `src/skill_hall/web/` (`make ui`). It runs under the same policy as the current view and only
  shows the skill count for now; the current view stays the default while pages move over one at a
  time. The built files ship in the package, so installing needs no Node. `make ui-check`, run in
  CI, fails when the committed build differs from `ui/src`. The sink search now reads `ui/src` and
  also refuses `dangerouslySetInnerHTML`, a ref used to set markup, a URL or style, and `createPortal`.
- `skill-hall ui service install` runs the web view as a systemd user service that starts at
  boot and again after a crash, with the `--host`, `--port` and `--config` given to it. `status`,
  `print` and `uninstall` go with it. It says when lingering is off, since a user service then
  waits for a sign-in. A unit of the same name started by hand with `systemd-run` is stopped
  first, so the installed one is what runs.
- A team view: `skill-hall hub keys add NAME` gives a machine a key on the hub (a
  `skill-hall ui --host`). There `skill-hall hub join URL` and `skill-hall hub push` (optionally
  `--every SECONDS`) send its usage events to `POST /api/events`. The hub names each event by
  the key's machine, keeps only the fields each event's schema allows, refuses requests from
  browsers, and lists the machines at `GET /api/machines`.
- `skill-hall ui` takes two actions: `POST /api/rescan` reads the skills again and serves the new
  page files, and `POST /api/evals` runs `skill-hall eval` on an existing `.eval.yaml` file under
  the home folder, with only the skill, k and model names set by the request. `GET /api/jobs`
  follows them. They are taken only from your own browser or a signed-in one, as JSON from the
  page's own origin. One eval and one rescan run at a time.
- `skill-hall improve propose SKILL_DIR --proposer NAME` runs a tool that proposes a new version of a
  skill: `file` (a candidate made elsewhere), `skillopt` (SkillOpt's skillopt-sleep, its own verdict
  recorded and ignored), `command` (any program), or a command named in `proposers.yaml`. The
  proposer gets a scratch copy of the skill folder without its `evals/`, which are put back unchanged
  afterwards. A candidate that renames the skill, changes its evals, holds a symlink or changes
  nothing is refused. With `--eval SPEC` the candidate goes straight to `skill-hall eval
  --candidate`, the only acceptor. `skill-hall improve apply CANDIDATE SKILL_DIR` copies a candidate
  only when an eval record accepts exactly its files against the version in use now. See
  `docs/improve.md`.
- `skill-hall init PATH --maintainer @user` writes a skill library: `skills/` with the five tier
  folders, a CODEOWNERS file, a README and a GitHub Actions workflow that runs `skill-hall check`
  from a pinned skill-hall revision. It never overwrites a file. `skill-hall check` checks a
  library: every skill at `skills/<tier>/<name>/SKILL.md`, no name in two tiers, no symlink; the
  Agent Skills reference validator (skills-ref 0.1.1, run as its `agentskills` command; another
  version is refused); `metadata.status` per tier and `metadata.author` from domain up; vendor
  skills Apache-2.0 with their origin recorded; CODEOWNERS keeping the maintainer on every line;
  and the frozen-evaluator rule over the change's commits. Exit 1 on a finding, 2 when it cannot
  check (no validator, no base). See `docs/library.md`.
- `skill-hall usage hook` and `usage install` take `codex`, `gemini-cli`, `antigravity` and
  `opencode` as well as `claude-code`, and write the same start and end events. Codex: a `$name`
  mention or the model reading a skill's SKILL.md through the shell. Gemini CLI: the
  `activate_skill` tool, with failed tool calls. Antigravity: the model reading a SKILL.md from a
  skill folder, and how its turn stopped; the hook answers `{}`, which Antigravity needs. OpenCode:
  a plugin file that passes the `skill` tool's id and the session's end. A skill read twice in one
  turn counts once.
- `skill-hall harvest SKILL` turns the real prompts that ran a skill in Claude Code sessions into
  tasks of a private spec under `$XDG_STATE_HOME/skill-hall/private-evals/` (mode 600, never inside
  a git repository). Prompts that look like they hold a secret, or point at a file on the machine,
  are left out; the same prompt is added once. `skill-hall snag SKILL --problem TEXT` adds a
  problem a person hit as a task whose expected outcome is that the answer does not have it.
- On a phone, a choice in the More menu (Local, read-only; Theme) opens its panel in place of the
  menu instead of on top of it. Every popover opens as one full-width sheet above the tab bar.
  The Settings sections and a skill page's tabs wrap to a second line instead of running off the
  screen. `make e2e` saves a screenshot of every page and of each open menu, at 390 and 1280 px in
  light and dark, to `build/e2e-shots/`. It fails when a box cuts its content off at the side, or
  when a popover opens over another or outside the screen.
- `make shots-diff` screenshots every page and open menu before and after a change (against
  `origin/main` by default) and writes a review sheet of what changed to
  `build/shots/diff/index.html`; `SHOTS_STRICT=1` fails on any change.
- The catalog reads Antigravity's built-in skills, the ones the app installs in
  `~/.gemini/antigravity/builtin/skills/`, as a folder of role `builtin`. A skill of the same name
  in `~/.gemini/config/skills/` overrides a built-in one, so only that copy counts as loaded. The
  Antigravity CLI's own built-in folder is still not read.
- `skill-hall ui` has a Trends page (`#/trends`, with `?weeks=4` or `?weeks=26`; 12 weeks by
  default) that graphs only what skill-hall records on the machine: runs per week split by each
  skill's latest with/without verdict, the latest blind win rates with their 95% intervals, which
  skills rose or faded over the last four weeks, runs per week per skill, and how runs ended (median
  wall time per week, runs with a failed tool call, and per skill the 90th percentile, interruptions
  and API errors) from the skill-end events. Each chart has its numbers in a table beside it. With
  no recorded run it says so and shows the command that prints the hooks; with no end events it
  says how to add the end hooks. The scorecard measures in `bundle.json` gain `trends`, the weekly
  series behind the page (`scorecard.build_trends`).
- Styles after the Settings page's phone rules applied only on narrow screens, as that block was
  never closed: the Evals list's chips and tracks, the setup form's cards and a skill page's tiles
  and tabs now look the same on a wide screen as they were meant to. A test now fails when a
  stylesheet block is left open. On a phone, a table cell of several parts (a skill's tags, a
  source's commit line) no longer lands in the label column over the text beside it.
- The Skills list is a set of cards: name and verdict first, two lines of description, then in
  words which agent tools load the skill, its size, its runs once any are recorded, its tier and
  any problem (Duplicate, Fork, Parse error). Copies and variants stay on the skill's page. When
  nothing is measured yet, one line says how to start instead of a "0" on every card. Findings
  are named in plain words everywhere, and the top bar says "needs attention" or "all clear".
- The cockpit leads with three counts at every width; the full count grid sits under Catalog
  details. A finding with many folders shows three and "N more". Empty states (no test, no
  evaluation yet, no search match) say what to do next. A long skill description shows three
  lines and Show all. The skill page's measures read as name and value, with where each number
  comes from under a closed section, and an agent tool's folders and pages sit under one too.
- `skill-hall ui` has a read-only Settings page (`#/settings`) that shows the configuration file
  section by section: sources (order, folder, layout, git state, skills, "not found"), the ignore
  list, known forks, agent tool folders, page access (address, port, whether a page password is
  set, never the password or its hash), and a line saying usage, cost and checks have no keys in
  the file. The page changes nothing: each change is shown as the lines to put in the file, with
  Copy, and as the `skill-hall config` command where one exists (`ui.host`, `ui.port`). The
  Sources page shows what the file says beside what the scan found. A published site (`site`,
  `ui --as-published`) leaves the configuration out.
- The sign-in page of `skill-hall ui --host` shows the app's mark and an accent-coloured button,
  and a wrong page password reads "That isn't the page password." Cards no longer have an empty
  band above their first heading (Agent tools).
- The Evals list has filter chips (All, Helps, Hurts, No verdict, New versions), each with its
  count and kept in the address (`#/evals?show=hurts`), and a small track per result: the 95%
  interval as a bar, the win rate as a mark, a dashed line at 50%. The setup form asks its question
  as two radio cards, offers the catalog's skill names as you type (and names a skill the catalog
  does not hold), and picks the judge from a short list, "a model other than the agent's" first:
  until one is named the command reads `--judge-model MODEL`. A skills search with no match offers
  Clear filters. The page still only builds a command to copy.
- The skill page leads with four tiles (does it help, with its win rate, interval and prompts;
  runs over the last 30 days; cost; size), then one callout with what to do about the worst
  finding: a skill that hurts says in how many prompts and links to the result, a duplicate names
  the copy to keep, a fork links to the comparison and shows the `known_forks` lines to copy. The
  rest sits under tabs (Overview, Copies, SKILL.md, Evals, Files), each at its own address
  (`#/skill/<name>/copies`), so links and the back button land on the same tab; the arrow keys
  move along the tabs. Copies is one table: path, loaded by, source, a "differs" badge and a
  Compare link. A published page, which has no measures, shows Size and says so once.
- The web view's top bar is one row: the brand, the views, "Scanned 2 h ago" (exact time on hover),
  the check (a failed check links to Needs attention), the agent-tool picker (each tool with its
  skill count, and "usage recorded" when the scorecard counted its use events; a styled list with a
  check on the current tool where the browser supports `appearance: base-select`), a "Local,
  read-only" shield and a theme icon. The shield's popover says when the catalog was scanned, the
  address the page is served on, whether a page password is on, and the command that rescans, with
  Copy (and Sign out, when this browser signed in); the shield turns amber when the page is served
  over plain HTTP on a network address. The
  theme is a System / Light / Dark control in a popover. On a phone (600 px and under) the top bar
  is one line (page title, picker, search) and a tab bar at the bottom holds Cockpit, Skills,
  Evals, Scorecard and More; the cockpit leads with the next step and three counts, and scorecard
  rows are one line that opens the skill. `scorecard.json` gains `sources.by_tool`, the use events
  of each agent tool in the window.
- Web view, words and numbers: every count meets its noun through one helper ("1 attempt", "2 copies");
  a duplicate's next step counts the copies it lists ("Claude Code reads 2 copies of beta"); a
  new-version try past its limit reads "try 4, past the limit of 3: confirm on held-out prompts";
  a missing number is said in words ("no win rate · 12 prompts", "no numbers recorded") instead of a
  "-" inside a sentence. Times show in the browser's own time zone, relative when recent ("2 days
  ago", "yesterday, 1:00 AM"), with the exact UTC time in a tooltip, and never wrap.
- Web view, a result page: the prompts are one strip of dots (won, tied, lost; the highest score
  first) with the per-prompt table behind "Show the numbers". In the trust checks only a pass or a
  fail is coloured; a row given for information carries a neutral "i".
- `skill-hall usage` now records when a skill's run ends, as `skill-end/0` events: wall time from
  the start to the end of its turn (or to the next skill in the session), how the turn ended
  (done, interrupted, API error with its type, session ended) and the tool calls that failed
  meanwhile, counted by tool (built-in names; any MCP tool as `mcp`; never error text). The end
  hooks run in the background. `skill-hall scorecard` adds median and 90th-percentile time,
  failed tool calls and interrupted or API-error runs per skill. Print the hooks block again
  (`skill-hall usage install claude-code`) to get the new hooks.
- The printed hooks block runs skill-hall by its full path (from `"$HOME"` when under the home
  folder), or as `python -m skill_hall`, never by the bare name, so the hooks work when
  `skill-hall` is not on PATH.
- `skill-hall ui` is reached as agent-workroom's page is. Your own browser on the machine opens
  `http://127.0.0.1:8765/` with no sign-in and no token (Linux tells the server which user owns
  each connection; elsewhere every browser signs in). `--host ADDRESS` serves it on that
  address instead (`0.0.0.0`, every address, keeps 127.0.0.1 too), behind a page password kept as an Argon2id hash in agent-workroom's format: with none
  set yet, the start prints a one-time setup link, and the browser that opens it chooses one.
  `skill-hall ui password set | clear | status` does the same from the terminal. Other browsers
  get a sign-in page and a session cookie (`HttpOnly`, `SameSite=Strict`, `Secure` behind an HTTPS
  proxy, a week at most), and the page has a Sign out button. 5 wrong passwords a minute or 30 an
  hour stop the checking for a while. The address and port can also come from `SKILL_HALL_HOST`
  and `SKILL_HALL_PORT`, or from `skill-hall config set ui.host` / `ui.port`. HTTPS and single
  sign-on are left to the user's own VPN or proxy. New dependency: argon2-cffi.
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
- `skill-hall ui`: a cockpit (verdict counts, latest results, tiers, always-on skills with no
  with/without result) and an Evals section: every eval record, one result with its interval
  plot, trust checks, cost per arm and per-prompt scores, a new version's gate checks, and a form
  that builds an eval command to copy. Local view only; the page never runs anything.
- `skill-hall ui` leads with the verdict: the scorecard shows each result as a chip, puts a skill
  that hurts first with a red edge and filters to Hurts or No test; a skill's page opens with
  "Does it help?" and a callout when it hurts; the cockpit's next step names a loaded skill that
  hurts before duplicates and forks. Intervals read "29 to 51%".
- Copy buttons work over plain http on a LAN address: without the clipboard API they select the
  text and copy it, or leave it selected and say which keys to press.
- With no skill found, the cockpit says "No skills found yet", lists each folder it read and the
  lines to add to the configuration; the check reads "nothing to check" instead of pass in the
  page and in the catalog and ui commands' output (catalog.json keeps pass or fail).

## 0.1.0

Not released yet. The first release, to be installable with `pipx install skill-hall` or
`uv tool install skill-hall`; until then, install from a clone (see the README). When it is tagged,
the entries under Unreleased move into this section.

- `skill-hall catalog`: every skill on one machine, from the folders named in the configuration
  and the folders Claude Code, Codex, Pi, Zed, OpenCode and Antigravity load skills from, written
  to `catalog.json` and `CATALOG.md`, with DUPLICATE, FORK, PARSE and UNREADABLE findings;
  `--check` exits 1 on a DUPLICATE or an unregistered FORK.
- `skill-hall ui`: the catalog as a web page on 127.0.0.1, behind a per-run token.
- `skill-hall site --out DIR`: the same page as static files, with paths home-relative and folders
  outside the home folder replaced by labels.

Planned: `init`, `check` (lint) and a security scan.
