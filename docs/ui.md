# The web view: `skill-hall ui` and `skill-hall site`

`skill-hall ui` shows the catalog ([catalog.md](catalog.md)) as a web page on this machine.
`skill-hall site --out DIR` writes the same page as static files that any web host can serve. Both
run the catalog first, so the page is a scan taken when the command started, and it says when
("Scanned ...").

The page is a React view over the catalog's JSON, built ahead of time into one script and one
stylesheet (no Node is needed to run it), served by the command or written out. Its colours come
from Skill Hall's exported theme and are held to the contrast that `tests/test_ui_contrast.py`
measures.

## Running it

```
.venv/bin/skill-hall ui                  # prints "Open http://127.0.0.1:8765/"
.venv/bin/skill-hall ui --port 0         # any free port
.venv/bin/skill-hall ui --as-published   # exactly what `site` would publish (for screenshots to share)
.venv/bin/skill-hall site --out ./site   # a folder for a static host
```

- `ui` listens on 127.0.0.1 by default. To open it from another device, see
  [From another device](#from-another-device) below.
- Only your own browser on this machine is served without a sign-in, as agent-workroom's page
  does: the kernel says which user owns each connection to 127.0.0.1 (Linux's `/proc/net/tcp`).
  Another account on the machine, a page that reaches the port under another name (DNS
  rebinding), or a request through a proxy gets 403 while there is no account, and a sign-in
  page once there is one. On a system that does not say who owns a connection (macOS, for one),
  every browser signs in, so make the first account first: `skill-hall ui password set`. Ctrl-C stops the
  server (exit 0).
- `ui` listens before it writes anything, so a busy port stops it at once (exit 2). Each run then
  writes the page's files to a folder of its own under `$XDG_CACHE_HOME/skill-hall/ui/` (or
  `--cache DIR`), readable by this user only (folders 0700, files 0600; a cache folder it has to
  create is 0700 too). It removes that folder when it stops, on Ctrl-C or SIGTERM, and removes the
  folders of earlier runs whose process has ended. Two runs never share files. A run's folder is
  named `run-<process id>-<8 random characters>` and holds a mark file, `.skill-hall-work`; only a
  folder with both (or an empty one with such a name) is ever removed, so a folder of yours in the
  cache folder is left alone.
- `site --out DIR` fills a missing or empty folder, or replaces an earlier export: a folder whose
  `manifest.json` names this tool's schema and lists every file there. Anything else exits 2 and
  is left untouched.
- DIR itself is kept, and nothing beside it is written, so `--out .` works and DIR's parent may be
  read-only. The export is built in a hidden folder inside DIR (`.skill-hall-new-*`, marked like a
  run folder) and moves into place only when complete, so a run that fails while it builds (exit 2)
  or is stopped then (exit 130) leaves DIR as it was.
- The move takes a moment at the end. Ctrl-C and SIGTERM wait for it, and once the files have
  moved the run has done its work: it reports the files written and exits 0. If a file cannot move
  (a folder in the earlier export that this user cannot write to, say), the moves made so far are
  undone, and the run exits 2 naming that file, with DIR as it was.
- A run killed outright during the move can leave an incomplete export, which the next run
  replaces. The next run also removes the hidden folders a stopped run left.
- `--config PATH` works as it does for `catalog`.
- `ui` runs on this machine, so it shows a folder outside the home folder as it is, and a link's
  target in full. `ui --as-published` serves exactly the files `site` would write instead, with
  those folders labelled (below): use it before taking a screenshot to share. The home folder is
  `~` either way.

## From another device

When the skills sit on a machine without a screen (a dev box, a server), `ui` can listen on the
network itself, behind accounts. It works as agent-workroom's page does: no sign-in for
your own browser on the machine, a sign-in for every other browser, and HTTPS or single sign-on
left to whatever you already put in front.

**Through SSH**, with nothing to set up: leave this running and open the address `ui` printed on
the machine you typed it on.

```
ssh -N -L 8765:127.0.0.1:8765 <the machine with the skills>
```

**On the network, with accounts.** Start with an address to listen on (`0.0.0.0` is every
address of the machine):

```
skill-hall ui --host 0.0.0.0           # every network; prints "Open http://<this machine>:8765/"
skill-hall ui --host 192.0.2.10        # one address only
```

The first time there is no account yet, so it prints a one-time setup link:

```
No account yet: open this link once, in the browser you will use, to make the first one, an admin
(it works for a day, until it is used or a new start prints another; only this terminal shows it):
  http://<this machine>:8765/#setup=<32 hex characters>
```

With `--host 0.0.0.0` the start also prints the link with this machine's local network address, for
when other machines cannot resolve its name; with `ui.public_url` set, the link names that address.

**No terminal needed for the first account.** For 15 minutes after it starts serving, while there is no
account, the page itself offers to make the first one, without the link, to a browser on the local
network: a private (10/8, 172.16/12, 192.168/16, fc00::/7) or link-local address that reached the
server directly, with no proxy header (`Forwarded`, `X-Forwarded-*`, `X-Real-IP`, `Via` and the like),
at an IP address or this machine's own name (so a web page cannot reach it under a name of its own).
Loopback is left out: your own browser there needs no account, and anything else arriving from
127.0.0.1 is a proxy or tunnel on this machine. An `https://` `ui.public_url` means a proxy in front,
whose address is not the browser's, so it stays closed there. A TCP proxy or load balancer that
hands on connections from a private address without saying so would open it: turn it off there. Change the
minutes in the configuration file (0 turns it off; at most 1440):

```yaml
ui:
  first_account_minutes: 15
```

The trade-off: until the first account exists, whoever on your network opens the page first can
claim it. The window keeps that to the minutes after you started it, when you are about to open it
yourself; if someone else got there first, the page tells you there is an account already, and
stopping skill-hall ui and moving `accounts.db` (below) aside starts over. Other self-hosted tools
choose the same way: Portainer offers its admin sign-up for 5 minutes after a start, and Home
Assistant's onboarding is open to the first visitor. After the window, the printed link (or
`skill-hall ui password set`) still works, and restarting skill-hall ui opens the window again.

Open it on your phone or laptop and choose a name and a password (at least 15 characters): that
browser is signed in, and the page shows ten backup codes once. Keep them: each signs you in once
if the password is lost. Every other browser then gets a sign-in page, and a session cookie once it signs in.
Your own browser on the machine, at `http://127.0.0.1:8765/` or `http://localhost:8765/`, needs
none, when that address is served: `0.0.0.0` serves it, one address such as `192.0.2.10` does not. The code rides after the `#`, which a browser never sends, so it stays out of request lines
and proxy logs; it works once, and a new start prints a new one while there is no account.

**Accounts and roles.** Each person signs in with a name and a password. An account has one of
three roles: a **reader** sees the catalog; an **editor** also starts the jobs and makes the
changes below; an **admin** also manages accounts and the hub's machines. The first account is an
admin. From the machine that runs skill-hall, no sign-in is needed:

```
skill-hall ui password set [NAME]      # the first account (an admin), or a new password for NAME (default admin)
skill-hall ui password status          # list the accounts
skill-hall ui accounts invite editor   # a one-time invite link for a new person: <address>/#invite=<code>
skill-hall ui accounts role NAME ROLE  # reader, editor or admin
skill-hall ui accounts delete NAME     # ends that person's sessions and keys at once
```

(`skill-hall ui password` alone is `set`; it reads the password twice from the terminal, or once
piped in, and prints new backup codes.) An admin does the same in the page, at **Settings >
Accounts**: pick a role and make an invite link, change a role, make a one-time reset link
(`/#reset=<code>`, a day) for someone locked out, or delete an account; each change but a new link
asks first. Each link is shown once, whole, with Copy. Everyone else sees there who they are
signed in as, with what role. The page calls `/api/accounts/invite`, `/role`, `/delete` and
`/reset`, which a script may call too. An invite works once, for a week. A new password
signs that account out everywhere and replaces its backup codes. The last admin cannot be demoted
or deleted.

Only Argon2id hashes are kept, in agent-workroom's format and with its settings, in
`accounts.db` beside the configuration file (`$XDG_CONFIG_HOME/skill-hall/`, mode 0600), with an
audit log next to it (`audit.log`: sign-ins, failures and account changes, with account ids, no
names or secrets, kept 90 days). A page password set before accounts is not carried over: it was
shared by everyone who used the page, so it would have made each of them an admin. At the first
start its file is renamed `page-password.retired` (rename it back, with an older skill-hall, to
undo), the start says so, and the first account is made as for a new install. The accounts come
from the shared sign-in gate, copied unchanged into `src/skill_hall/gate/`.

An invite or reset link opened in a browser already signed in shows the page, with a note that
the link was not used and a button to sign out and use it; or open it in a private window. This
machine's own browser never signs in, so it cannot use one: open it from the person's own browser.

- **Where it listens.** `--host` (also `--bind`) and `--port`, else the variables
  `SKILL_HALL_HOST` and `SKILL_HALL_PORT`, else `ui.host` and `ui.port` in the configuration
  file, else 127.0.0.1:8765. A flag wins over a variable, a variable over the file. To keep the
  address for every start:

  ```
  skill-hall config set ui.host 0.0.0.0
  skill-hall config set ui.port 8765
  skill-hall config list               # each value and where it comes from
  skill-hall config unset ui.host      # back to 127.0.0.1
  ```

  `config set` changes only that line of `config.yaml` (it writes a `ui:` block if there is none)
  and keeps the rest of the file as it is.
- **Sessions.** The cookie is `skill_hall_session`: `HttpOnly`, `SameSite=Strict`, `Path=/`, and
  `Secure` when a proxy says the browser came over HTTPS. A sign-in lasts a week at most, and every
  session ends when `ui` stops. The page's **Sign out** button ends this browser's.
- **Wrong passwords.** 5 in a minute, or 30 in an hour, and the page stops checking for a while
  (429), the right password included. Wrong setup, invite and reset codes and backup codes count
  too. A wrong name and a wrong password get the same answer.
- **What can change.** GET and HEAD for everything else. POST is taken only at `/api/signin`,
  `/api/signout`, `/api/setup`, `/api/accept` and `/api/reset`, at the admin's `/api/accounts/...`,
  and at the actions below: JSON of at most 4 KiB, from the
  page's own origin (an `Origin` other than the address asked for, or a `Sec-Fetch-Site` other
  than `same-origin`, is refused), the way agent-workroom takes its changes.

The page itself is plain HTTP, and `ui` says so when it starts: the password and the page cross
the network unencrypted. That is fine on a network you trust. Beyond it, put HTTPS in front with
what you already use: a VPN (Tailscale, WireGuard and the like) or a reverse proxy (Caddy, nginx,
your company's load balancer). skill-hall does not bring its own. Behind a proxy:

- Point it at `http://127.0.0.1:8765` and pass the browser's `Host` header on. Every request
  through it needs a sign-in, even yours: the proxy cannot vouch for who is asking. A proxy on this
  machine must add one of those headers (`X-Forwarded-For` will do); one that sets `Host` to
  127.0.0.1 and adds none is taken for your own browser.
- Send `X-Forwarded-Proto: https` when the browser came over HTTPS, so the cookie is `Secure`.
  It is required, not optional: without it the page takes the browser's `https://` Origin for
  another site and refuses every POST (403).

**Passkeys.** Behind HTTPS, each person can also sign in with a passkey: the device's own lock (a
fingerprint, a face or a PIN) in place of a name and a password. Two steps turn them on:

```
pipx install ".[passkeys]"                                     # the WebAuthn library, from the clone (or: uv tool install ".[passkeys]")
skill-hall config set ui.public_url https://skills.example.com  # the address people open, as the browser shows it
```

A passkey belongs to that host name, so `ui.public_url` is the address in the browser's bar
(`https://host` or `https://host:port`, no path); to try passkeys on this machine alone,
`http://localhost:PORT` works too, since browsers allow passkeys there. The start says when one of the
two is missing. Then the sign-in page has **Sign in with a passkey**, which needs no name, and
**Settings > Accounts > Your passkeys** adds one (this needs a sign-in from the last ten minutes, so a
borrowed session cannot plant one), lists them with when each was last used, and removes one. A new
password removes the account's passkeys; deleting the account removes them too. This machine's own
browser never signs in, so it has none.

**Organization sign-in.** skill-hall can send people to your organization's own login server
(any OpenID Connect one: Entra ID, Okta, Google Workspace, authentik, Keycloak) and take its groups
as roles. Register skill-hall there as a web application with the redirect URI
`<ui.public_url>/api/oidc/callback` (and, if the server offers it, the back-channel logout URI
`<ui.public_url>/api/oidc/backchannel`), then:

```
pipx install ".[org-login]"        # Authlib and joserfc, from the clone (or: uv tool install ".[org-login]")
```

```yaml
ui:
  public_url: https://skills.example.com
  org_login:
    issuer: https://login.example.com/app      # as its /.well-known/openid-configuration names it
    client_id: skill-hall
    roles:                                     # each group the server sends, with its role here
      skill-admins: admin
      engineering: editor
      everyone: reader
    # groups_claim: groups                     # the token claim that lists the groups (default groups)
```

The client secret is never in the file: set `SKILL_HALL_OIDC_SECRET`, or `SKILL_HALL_OIDC_SECRET_FILE`
to a file only you can read (mode 0600). The sign-in page then has **Sign in with your organization**.
The trip is the code flow with PKCE, bound to the browser that started it by a ten-minute cookie; the
tokens are checked and dropped. An account is made at the first sign-in, named after the person's
username at the server, and its role follows the groups at every sign-in: the highest role any of
them maps to. With no mapped group the sign-in is refused, and an account that had a role loses it
and its sessions. Accounts the server made sign in only through it (no password, backup code,
passkey or reset link, and `skill-hall ui password set NAME` says so); when the server is down, this
machine's own browser, which needs no sign-in, is the way back in. If
the server would take the role of the last admin, that sign-in is refused and the role stays until
another admin is made. The first account, an admin, is never made this way: make it on this
machine or with the setup link first. Local accounts keep working beside it. The start says when the setting is
there but something it needs is missing.

Single sign-on in the proxy instead (oauth2-proxy, Cloudflare Access and the like) works too, in
front of the accounts.

## Keep it running

On Linux with systemd, `skill-hall ui service install` runs the view as a user service: it starts
at boot and again five seconds after a crash. The flags you give it go into the service, and the
configuration file decides the rest, so a later `skill-hall config set ui.port` needs only a
restart.

```
skill-hall ui service install --host 0.0.0.0 --port 8765
skill-hall ui service status         # enabled, active
skill-hall ui service print          # the unit file, without installing it
skill-hall ui service uninstall      # stop it, disable it and remove the file
journalctl --user -u skill-hall-ui   # what it prints, a first setup link included
systemctl --user restart skill-hall-ui
```

The unit is `~/.config/systemd/user/skill-hall-ui.service` and holds no secret: the accounts
stay in their own file. It runs this install by its full path, so reinstall the service after you
move or reinstall skill-hall. A user service starts at boot only when lingering is on for you;
`install` says when it is off, and `loginctl enable-linger` turns it on. A restart ends every
sign-in, as any stop does.

## Actions

Two jobs can be started from the page, and four quick changes made, by anything that may read
it with the editor role (the hub's machines: admin): your own browser on this machine, or one
signed in. A reader gets 403; a browser that
is not signed in gets 401 and nothing happens. A job answers 202 with the new job; a quick
change answers 200 with what was done. The page asks once more before a quick change.

| Request | What it does |
|---|---|
| `POST /api/rescan` with `{}` | Reads every skills folder again and serves the new page files; reload the page's data after it ends |
| `POST /api/evals` with `{"spec": "~/specs/x.eval.yaml", "skill": "x", "k": 3, "model": "...", "judge_model": "...", "arms": ["with", "without"]}` | Runs `skill-hall eval` on that spec; only `spec` is needed |
| `POST /api/machines/revoke` with `{"name": "laptop"}` | On a hub, revokes that machine's key, as `skill-hall hub keys revoke laptop` does; its next push is refused. Settings, Machines lists the machines with Rename and Revoke. 404 when the view is not a hub or no such machine has a key |
| `POST /api/machines/rename` with `{"name": "laptopdesk", "to": "desk"}` | On a hub, an admin's: gives a machine a new name, keeping its key; its list of skills and every event it sent move to the new name. 409 when another machine has that name |
| `POST /api/improve/apply` with `{"proposal": "<skill>/<time>"}` | Copies a kept proposal's candidate over the one copy of the skill that is still the version it was made from, as `skill-hall improve apply` does: only when an eval record accepts exactly that candidate against exactly that version (else 409, with the reason). A plugin's, a built-in or a synced copy is never written. Two such copies: 409, apply from a terminal. Then a rescan starts, and its job is in the answer |
| `POST /api/sources/check` with `{"path": "~/skills"}` | Reads the folder and writes nothing: `{"check": {...}}` with the path as it would be written, the skills found laid out flat (`<name>/SKILL.md`) and by tiers (`<tier>/<name>/SKILL.md`), the layout with more of them, a few names, and whether it is in a git repository; or `{"problem": "..."}` when it cannot be added |
| `POST /api/sources/add` with `{"path": "~/skills", "layout": "tiers"}` | Adds the folder to the configuration's `sources:` list, as `skill-hall source add` does; `layout` is optional (the check's choice). The folder must be a directory inside your home folder, after links are followed, not the home folder itself, not one skill, and not listed already (else 422, with the reason). The rest of the file is kept line for line, and the result is read back before it replaces the file. Then a rescan starts, and its job is in the answer. Settings, Sources, the Sources page and the first-run card carry the **Add a source** button that does this |
| `POST /api/skills/check` with `{"link": "https://github.com/OWNER/REPO/tree/main/skills/x"}` or `{"file": {"name": "x.zip", "data": "<base64>"}}` | Reads one skill into a staged copy and writes nothing in a skills folder, as `skill-hall skill check` does: `{"check": {...}}` with its id, name, description, files, origin (a GitHub link is read at one commit), license, what the reference validator says, notes, and the skills folders it can go to; or `{"problem": "..."}` when it cannot be added. The body may be up to 11 MB here (an 8 MB file); a .zip of several skills, or one that holds a link, an absolute path or `..`, is refused |
| `POST /api/skills/add` with `{"id": "<the check's id>", "to": "~/skills"}` | Copies that staged copy, as checked, into `<to>/<name>/`, where `to` is one of the folders the check listed; never over a folder that is there (else 422, with the reason). Then a rescan starts, and its job is in the answer. Overview and Skills carry the **Add a skill** button that does this |
| `GET /api/jobs` | The last 20 jobs, newest first: `id`, `kind`, `state` (`queued`, `running`, `done`, `failed`), `started`, `ended`, `summary`, and `spec` and `skill` for an eval |
| `GET /api/jobs/<id>` | One job, with the last 40 lines of an eval's output in `log_tail` |

An eval runs only a file that exists under your home folder and whose name ends in `.eval.yaml`;
`skill` must be a skill in the catalog, `k` a whole number from 3 to 20, and the model names
letters, digits and `. _ : @ / -`. `arms` lists the arms to run, from `with`, `without` and
`placebo`, each once; with and without are always run, so the only choice is to leave out the
placebo (`--no-placebo`), and with no `arms` all three run. Any other field is refused (400), so the page cannot pass a
flag, a program or a path of its own. One eval and one rescan run at a time (409 while one does, with the running job's id in `job`).
The eval's output stays in the run's private folder, with your home folder written as `~` on the
page, and its record lands under Evals as one run from a terminal would; the page's data is read
again when it ends. Stopping `skill-hall ui`, or its service, stops a running eval. A view started
with `--as-published` starts nothing (503).

## Team view

One machine runs the view for everyone with `--host` (or as a service, see above) and is the
hub. The others send it their usage events, so its scorecard and page count every machine's runs.

**From the page, with no terminal on the hub.** An admin opens Get started (or its step
"Connect your other machines"), types the machine's name and presses **Make a join line**. The page
shows one line to paste in a terminal on that machine (Linux, macOS, or WSL on Windows). It needs
no sudo and no particular Python: it gets uv into `~/.local/bin` when the machine has none (Astral's
installer, by curl or wget), has uv install skill-hall with a Python 3.12 of its own from the
repository's archive (no git needed), then runs `skill-hall hub join <this page's address> --pair
<code> --usage`, which also sets up sending in the background and turns usage recording on for
Claude Code (both below). Each step runs only when the one before worked, and a failure ends with one line saying so. The code is
8 letters and digits, works once and for 10 minutes, is kept only in the hub's memory and is bound
to the name; the hub hands that machine a new key of its own in return (a key the name had before
stops working). The machine checks in as it joins, and the step ticks on the page within a few
seconds. A new code for the same name ends the old one, and the page says when the name already has a key
(the line replaces it). The hub answers at most 10 tries a minute from one address and 60 from all.
A key made this way may send usage events only. On Windows, paste the Linux line in WSL.

Or, on the hub, give each machine its own key. The key is printed once, and the hub keeps only its
SHA-256 hash, in `hub-keys.json` beside the configuration file (mode 0600):

```
skill-hall hub keys add laptop-2     # prints shk_..., once; a second add replaces it
skill-hall hub keys list             # each machine, when it last sent, how many events
skill-hall hub keys revoke laptop-2  # its key stops working at once; what it sent stays
```

On each other machine, join once; it keeps sending from then on:

```
skill-hall hub join http://hub.example:8765/   # asks for the key; keeps both, readable by you only
skill-hall hub status                          # the hub, whether it sends in the background, the last push
skill-hall hub push                            # send now what was written since the last push
skill-hall hub leave                           # stop sending and forget the hub's address and key
```

**Sending in the background.** `join` also sets up a job that runs `skill-hall hub push --heartbeat`
every 5 minutes and soon after start-up: on Linux a systemd user timer and oneshot service
(`skill-hall-send.timer`, `skill-hall-send.service` in `~/.config/systemd/user`), on macOS a launchd
agent in `~/Library/LaunchAgents`. The job runs this install by its full path and holds no key: the
key stays in its file. With nothing new to send, `--heartbeat` checks in with an empty push, so the
hub still sees the machine is there. A user timer runs while you are signed in; `loginctl
enable-linger` once makes it run from start-up. Where there is neither (Windows, a container
without a user systemd), `join` prints `skill-hall hub push --every 300` to run instead.
`--no-service` skips the job; `SKILL_HALL_SCHEDULER=none` does too, for every join on the machine.
`leave` stops and removes it; what the machine sent stays on the hub until the hub revokes it.

**Usage recording on join.** `join --usage` (the page's line has it) also adds skill-hall's usage
hooks to Claude Code's settings, `~/.claude/settings.json`, beside the hooks already there, after
copying the file to `settings.json.before-skill-hall-<time>`. It writes nothing when Claude Code is
not set up on the machine, when a skill-hall usage hook is there already (from any install), or
when the file does not parse. For the other agent tools, `skill-hall usage install TOOL` prints
what to add.

`join` sends the hub an empty push first and keeps nothing unless the hub answers with this
machine's name, so a wrong address or a mistyped or revoked key shows at once. `--no-check`
keeps them without asking, for a hub that is not reachable yet. `SKILL_HALL_HUB_URL` and
`SKILL_HALL_HUB_KEY` override what `join` kept. `push` sends the
skill-use, skill-end and skill-cost lines written since the last push, and moves its place in
`hub-push.json` (in the state folder) only past lines the hub took. A push that fails is sent
again the next time.

The hub takes them at `POST /api/events`, with `Authorization: Bearer <key>` and a JSON body
`{"events": [...]}` (at most 2,000 events and 1 MiB). There:

- The machine's name comes from the key, never from the body, so one machine cannot write under
  another's name.
- Each event is written again from the fields its schema allows, with `"machine"` added. Any
  other field is dropped before it reaches the disk, prompt text included, and so is an event of
  another schema.
- A request with an `Origin` or a `Cookie` header comes from a browser and is refused (403):
  keys are for machines.
- A missing, wrong or revoked key gets 401. A hub started on 127.0.0.1 only takes no events (404).

The events land in the hub's own usage and cost files. The hub rescans 30 seconds after a machine's
events arrive (once for a burst), so the page shows them the next time it is loaded. A skill the
hub has no copy of is listed on the Overview under "Skills on joined machines", with its runs,
the machines that have or ran it and when; add it to the hub for its details and tests.

**Each machine's skills.** `hub join` sends the machine's list of skills at once, with the usage it
recorded before, and the background job sends the list again with every push, so the hub's copy
stays current. The list holds each skill's name, version (its content hash), the agent tools that
load it and its one-line description; never a file or a path. The hub keeps the last list per
machine in `hub-inventory/` in its state folder (removed when the machine is revoked), and Settings,
Machines shows how many skills each machine has. A machine stops sending its list with
`skill-hall config set hub.send_skills false`. On the hub, the skills its machines have are
in the catalog with the hub's own: Skills lists each name once with a Machines column and a
machine filter (`#/skills?machine=desk`), marks the ones with no copy on the hub "on machines
only", and their page says where they are. A test, a proposal or the text and files need a copy
on the hub, so those skills offer "Copy from MACHINE" instead (below). A list too big for one request goes without
descriptions, or shortened; the usage goes either way. The page rescans only when a list changed. Snags ([snags.md](snags.md)) are free text, so a machine sends them only after
`skill-hall config set hub.send_snags true`; they land in the hub's snags files. `GET /api/machines` lists the machines for a signed-in browser.

**Copying a machine's skill to the hub.** A skill only a joined machine has becomes the hub's own
without a GitHub link or a .zip: an admin asks for it, and the machine sends its files with its next
background push (within 5 minutes). Ask for one on its page (**Copy from MACHINE**), for several on
Skills (pick a machine, tick the skills, **Copy N to this hub**), or for all of a machine's in
Settings, Machines (**Copy all its skills**). A skill the hub has a copy of is never asked for.

- The hub records one ask per machine and skill, with the version the machine's last list gave, in
  `hub-adopt.json` in its state folder. The page shows each ask: waiting for the machine, copied,
  refused (with the machine's or the hub's reason), or variant (below). `GET /api/machines` lists
  them under `adopt`; an admin asks with `POST /api/machines/adopt` (`{"machine": NAME, "skills":
  [...]}` or `{"machine": NAME, "all": true}`).
- The machine learns of its asks from the hub's answer to its push, under its own key, so a machine
  is only ever asked for its own skills. For each one it scans again and refuses when the skill's
  version there is no longer the one asked for. It takes the files as `skill-hall serve` does: plain
  files only (no link followed), no hidden file or folder, nothing in `__pycache__`, `node_modules`
  or `.venv`, UTF-8 text only, at most 1 MB a file, 300 files and 8 MB packed. Gitleaks runs on
  exactly those files, and any finding at `scan.min_severity` (medium unless set) or above refuses
  the copy; so does a machine with no Gitleaks installed. The files go as a .zip to `POST
  /api/adopt` with the machine's key (never from a browser). The machine's own folder is never
  changed. A machine that should never send a skill's files says
  `skill-hall config set hub.send_skill_files false`: it answers each ask with that reason.
- The hub takes the .zip only for a waiting ask, at the version asked for, and runs it through the
  same check and add as Add a skill, into the first folder that offers. It never writes over a
  folder that is there: when the hub has a skill of that name by then, its own copy stays and the
  ask ends as **variant** (the machine's copy is another version of it). The add is recorded in
  `added.jsonl` with where it came from: the machine, the folder's name there (never its path) and
  the version; the skill's page shows it under Where it came from. Then the hub scans again, and the
  skill shows in full, ready for a test or a proposal.

**Keeping the hub's skills on each machine.** The other way: every machine that joined keeps a copy of the hub's
skills and links them into its agent tools, so a skill added to the hub reaches Claude Code, Codex, Copilot and the
rest on every machine within one push.

- Which machines: a join line made on the page gives the machine's key the `skills` scope too, unless the admin
  unticks "It keeps a copy of this hub's skills". Settings, Machines shows each machine as "keeps this hub's skills"
  or "usage only", and changes it (Share skills with it, Stop sharing skills; `POST /api/machines/scopes`, an admin).
  A machine says no for itself with `skill-hall config set hub.receive_skills false`.
- What the hub sends: exactly what `skill-hall serve` would serve: its own skills, for each name the copy in the
  earliest source, only when `skill-hall lint` passed it and Gitleaks found nothing at `scan.min_severity` or above,
  at its current version, with the files as `serve` takes them and the hub's home folder written as `~`. The hub runs
  both checks itself on each new or changed skill the first time it would share it, so a skill copied from a machine
  is shared within one push; with no Gitleaks or no validator installed on the hub, new skills are not shared and its
  output says why. A front-matter field beyond the spec's six (Claude Code's `argument-hint`, an `author` or
  `category`) is only a warning, shown on the skill's Lint line; a `hooks` field still keeps a skill unshared. A
  name with an underscore cannot come to the hub at all, and the Skills list shows such a machine's skill as "name
  not allowed: use hyphens". `POST /api/library` lists each with a content hash (the SHA-256 of each file's path
  and content's SHA-256, sorted), `POST /api/library/skill` sends one as a .zip, both with the machine's key, never
  from a browser. A key that only sends usage gets 403.
- On the machine, after each background push: the skills go into a folder of their own,
  `$XDG_DATA_HOME/skill-hall/hub-skills/` (`~/.local/share/skill-hall/hub-skills/`). A skill is fetched again only
  when its hash changed; it is checked as Add a skill checks an archive, its hash checked again, written whole and
  moved into place. A skill the hub no longer has is removed from that folder. `hub-sync.json` in the state folder
  keeps each skill's hub, hash and time: where it came from.
- Then each skill reaches the agent tools as `skill-hall link` makes a source with `reach: all` reach them: one link
  per folder (`~/.claude/skills`, `~/.agents/skills` and the others link knows), never over a path that is there. A
  skill the machine has already keeps its own copy, and the push says whether it is "same as hub" (the same content
  hash) or differs. Links the job made to a skill the hub dropped are removed. Only the hub's skills are linked; a
  source's own stay with `skill-hall link`.
- Trust: every machine links what the hub shares into its agent tools, so a person who can change the hub's skill
  folders reaches every machine's agents. Give admin rights on the hub, and write access to its folders, as you would
  to a shared code repository; a machine that should not take that on says `hub.receive_skills false`. A hub that
  suddenly lists nothing takes nothing away: the machine keeps its copy and says so.
- `skill-hall hub use-hub-copy NAME` swaps a copy that is the same as the hub's for a link to the hub's, so later
  changes on the hub reach it: each such copy in an agent tool's folder is moved to
  `hub-swapped/<time>/` in the state folder first. A copy that differs is left as it is. Nothing swaps by itself.
- Agents that load skills from an MCP server can get the same copy from `skill-hall serve --from-hub` on the
  machine (docs/serve.md), and their loads count on the hub as the machine's runs.

A machine renamed on the hub learns its new name from the hub's next answer, so `hub status` shows it.

## What it shows

A sidebar lists the views (Measure: Overview, Skills, Evals, Trends, Improve; Catalog: Agent tools,
Sources, Settings) with counts, the New evaluation button, and at its foot when the catalog was
scanned, the check, where the page runs and the theme switch. At 767 px and under a tab bar at the
bottom holds Overview, Skills, Evals, Trends and More, which opens the sidebar as a sheet.

**Get started.** A new page first asks how it is used: **a hub for several machines** or **just
this machine** (suggested from how it is served: a hub when other machines can reach it). An admin's
answer goes in the configuration file as `ui: mode: hub` or `mode: local`, so every browser gets the
same guide; Settings, Get started (or Change beside the steps) changes it. Then one step at a time:

- a hub: connect your first machine (a join line made on the page), add skills to share (a short
  list of well-known ones, or any GitHub link), see which skills run. The folder scan of the hub's
  own folders, usually empty on a server, is left out.
- just this machine: the folders the scan looked in and what each held (the first step itself),
  more skills to add, the usage hook, and, optionally, sending to a hub.

- **Overview**: harm first. A skill whose latest with/without test says it makes answers worse
  opens the page in red, with its win rate and the two ways forward. Then the numbers (hurts,
  helps, skills, runs), how many skills help, have no detectable effect or were never tested, the
  one next step, the latest results, the tiers, the catalog's counts, and every finding ranked:
  harm, then DUPLICATE, FORK, PARSE and UNREADABLE. With nothing to fix, it says so.
- **Skills**: one row per skill, the ones that hurt first: verdict, runs, the agent tools that
  load it and its size. Quick views (Hurts, No test, Problems, Unused) with counts, filters
  (source, tier, problem) kept in the address so a filtered list can be bookmarked, a filter box
  and sortable columns. A skill that one folder gives to several agent tools carries a "shared by
  N agent tools" tag.
- **A skill's page**: its verdict and the one thing to do about it first, then its tiles, the
  blind win rate, and five tabs, each its own address: Overview (measures, size), Copies (each
  variant with its copies: where each lives, which agent tool loads it and under what name, which
  source holds it), SKILL.md (the text with line numbers, the front matter shaded), Evals and
  Files. Its Triggers card shows the latest `skill-hall triggers` result (load rate on everyday
  prompts and on prompts that should not use it, each with its 95% range), or how to run one; a
  warning above it says when Claude Code's list cuts its description or would lose its "use when"
  words.
- **A diff**: each fork against the reference variant (the copy in the first source, in
  configuration order), made by the command with Python's difflib.
- **Evals**: every result recorded on this machine, newest first, with filters (Hurts first) kept
  in the address; each result opens on its verdict, then its win rates and intervals, the trust
  checks, the prompts and what each arm cost. **New evaluation** builds the command, and where
  `skill-hall ui` serves the page it can start a with/without test.
- **Agent tools**: for each agent tool, the folders it reads, the skills it lists from disk, its
  duplicates, and what cannot be read from disk (for Claude Code: skills that claude.ai supplies
  to a session, and built-in skills), so its counts are a floor. Claude Code's card also has its
  **Listing budget** (`skill-hall listing`, an estimate): the skill list against its budget, how many
  descriptions get cut, the skills by source with how to turn each off, and the skills that say
  when to use them late. Over budget, it is also a row in Needs attention; `#/tools?at=listing`
  opens it.
- **Sources**: each configured source, its git revision and whether it has uncommitted changes,
  and how many skills it holds.
- **Trends** and the **Scorecard**: runs per week by what we know about each skill, win rates,
  rising and fading skills, a heat map, and how runs ended. A model switch splits the runs by the
  model each used, read from Claude Code's cost events (`skill-hall collect`): a run takes the
  model of the API request in its own session nearest its start, preferring a request tied to the
  same skill. skill-hall's hooks for the other agent tools record no model, so their runs, and
  Claude Code's without `collect`, appear only under All models; the page says how many and from
  which tool. How runs ended and the win rates count every model. The model is kept in the address
  (`#/trends?model=NAME`).
- **Improve**: the proposers (file, skillopt and command, then any named in `proposers.yaml`, by
  name only: their command lines stay on this machine) with the command that runs each, and the
  proposals kept under the state folder, newest first. Each proposal says what the newest
  new-version eval of exactly its candidate decided: accepted (against the version it was made
  from), not accepted, or not evaluated, with the next command (the eval, or `improve apply`). A
  proposer's own claim is shown as a claim, never as a verdict. A published site leaves it out.
- **Settings**: what the configuration file says, a section at a time, each change shown as the
  lines or the `skill-hall config` command to make it.
- The **agent tool** switch narrows every view to one agent tool. The browser remembers it, and the
  theme (light or dark; the system's until you choose).
- Every click that does something is logged in the browser's console as a `[wb]` line and a
  `wb:action` event.

The measures panel reads "not measured yet" for usage, with/without and cost per call, and names
the record that will fill each one. Lint and Scan show the newest `skill-hall lint` and
`skill-hall scan` results for the skill (for Scan, which scanners ran and which did not), say when
a result was for an earlier version of the skill, and give the command when there is none.

## What keeps it safe

A skill's text comes from whoever wrote it, so the page treats every string from the catalog or a
skill as text, never as markup or code.

- Every string reaches the page as React text, which is never parsed as markup, and every link
  target is a `#/...` route built from encoded names. A unit test (`tests/test_ui_sinks.py`) reads
  the page's source (`ui/src/`, the vendored kit included; not the built `app.js`) and the
  hand-written scripts (`model.js`, `signin.js`), and fails if any of them:
  - uses an HTML or code sink (`innerHTML`, `setHTMLUnsafe`, `eval` called or passed, and the
    like);
  - sets an `on*` handler, or a URL property (`href`, `src`, `host`, `pathname` and the rest)
    anywhere else;
  - navigates through `location` or the Navigation API, or gives a timer anything but an inline
    function;
  - uses `Object.assign`, `Object.defineProperty`, `Reflect` or attribute nodes, each of which sets
    a name the search cannot see;
  - uses `dangerouslySetInnerHTML`, `createPortal` or a ref to set markup, a URL or a style;
  - in a hand-written script, sets an attribute, a property by a computed name, or calls
    `createElement`.

  In the vendored folders it allows three named misreadings, each by its exact line.

  The test reads text, not the program, so it guards against slips rather than proving the page
  safe; the browser's Trusted Types rule below is the check that holds at run time.
- The server sends, on every answer (errors included):
  - `Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self';
    img-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none';
    frame-ancestors 'none'; require-trusted-types-for 'script'`
  - `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`,
    `Cross-Origin-Resource-Policy: same-origin` and `Cache-Control: no-store`.
- It answers GET and HEAD only (405 for other methods it knows, 501 for the rest), and POST at
  the three sign-in endpoints above. A request addressed to any name but `127.0.0.1:<port>` or
  `localhost:<port>` is never your own browser's, so a DNS-rebinding page meets the sign-in (or a
  403). It serves only the files listed in the page's manifest, compared after percent-decoding
  (404 for anything else, so `/../`, `%2e%2e` and absolute paths never reach the disk). A listed
  file that can no longer be read also gets 404, with the same headers. It logs no request lines.
- The export carries the same policy in a meta element, without the directives a meta element
  ignores (`frame-ancestors`, `report-uri`, `sandbox`). A host that can send headers should send
  the full policy as well, so that `frame-ancestors 'none'` applies.
- Routes are hash routes (`#/skill/<name>`), so a static host needs no rewrite rules.

What goes into the files `site` writes (and `ui --as-published` serves):

- Nothing of a skill that a source marked `private: true` holds: not its text, files, diffs or findings, and not any
  other copy of the same name (an agent tool's copy of a private skill is the same text). The source itself stays
  listed, marked private. `site` says how many skills it left out.
- `catalog.json`, as the catalog writes it, with every path home-relative (`~/...`) or labelled
  when it lies outside the home folder (see below).
- Each distinct SKILL.md text once, named by its hash, cut at 256 KB.
- Each fork's diff against its reference, cut at 4,000 lines, and each copy's file list, cut at
  500 entries. A file that is binary, larger than 256 KB or longer than 2,000 lines on either side
  is compared by size, not line by line (a line diff's cost grows with the square of the length).
- No folder found behind a folder link that leads outside a skill's own folder, unless the link leads
  to another skill: the catalog does not walk such links. That skill is listed as any copy is, with
  the files and skills in its folder.
- The other paths a copy or a problem was reached by, up to the first folder link on the way. Behind a
  link, a name is shown only when its place is below the home folder, below a configured folder, its
  parent, a source's repository or the configuration file's folder, or is a listed copy or in one;
  other names are left out and read `...`, as in
  `<external-1>/more/.../alpha`. The `catalog` command and the local view keep the whole path.
- Nothing read through a link that leads outside the skill's own folder: such a file is listed as
  a link and its text is withheld. What is shown of a link's target depends on where it leads, not
  on how it is written (relative or absolute, with `..` or through a linked folder): inside the
  skill's own folder it is shown as written (or as the short relative path, when the written one is
  absolute or leaves the folder on the way), under the home folder as `~/...`, under a labelled
  folder (below) by its label, and anywhere else it is withheld. When SKILL.md itself is such a link,
  its description, front matter and any parse error text are withheld too (the description reads
  as empty, and the skill's page says why); the skill's name stays, since it is what the agent
  tools list.
  It is still told that such a file has a parse error.
- No size, estimate or hash of a file behind such a link either. A copy's file count, bytes and token
  estimates, and an agent tool's listing estimate, cover the files in the skill's own folder; a link
  counts as nothing and is listed with 0 bytes. That such a file is over 50 MB or may not be read is
  left out of the findings.
- Sizes, estimates and variant hashes made from what the export publishes, not from the files as they
  are on disk: where the home folder's path or a labelled folder's (below) is replaced in a file, its
  name or a link, they are made after that. A hash of a text that holds the account's name would let
  anyone who tries names find it. For such a file, a parse error does not say the column or byte. Every
  link out of the skill's folder is hashed alike, wherever it leads. So a copy with such a path or link
  can have another variant hash here than in the `catalog` command and the local view; any other copy
  has the same. Which copies are the same variant is taken from there: an export shows the same forks,
  and so tells whether two copies are equal, the files behind their links and the replaced paths
  included. A variant that has a copy in which nothing is replaced keeps its hash, and one that would
  read like another is hashed once more. Of a file over 50 MB the size on disk is given.
- The home folder's path is replaced by `~` in every file, the skills' texts included, also where it
  stands inside a longer path or a web address, so no text names it. In a backup that mirrors the home
  path, that part is `~` too, also when a labelled folder (below) ends inside it: `<external-1>~/skills`.
  A folder beside the home folder
  (`<home> old`) is another folder. A file name
  that is not valid UTF-8 shows its odd bytes as U+FFFD.
- A folder outside the home folder that the catalog names as a path (a configured source, an agent
  tool's folder, a repository root, the parent folder of each of these, and the folder holding any
  other copy) is replaced by a numbered label such as `<external-1>` in every file, so copies stay
  told apart without their location. Each copy found elsewhere has the folder that holds it labelled,
  also when that lies below another copy's, so no copy names the folders between them; a skill inside
  a listed skill's folder is shown inside it. A common top-level folder that is only such a parent (`/opt`,
  `/srv`, `/mnt`, `/Users` and the like) is not labelled; one with a name of its own (`/acme`) is.
  In a path, a copy of a labelled folder's path further in (a backup that mirrors it) is replaced too:
  `~/Backups<external-1>/alpha`. Where a link leads into a backup of the home folder or of a labelled one, so
  that the shown path does not hold the whole copied path, that folder's name reads `...`.
  A repository outside the home folder has no commit id in the export. In a text, such a folder's
  path is replaced wherever it stands, also inside a longer path (`/mnt/disk<external-1>`) and a web address
  (`https://example.com<external-1>/setup`), so an address that holds such a path no longer works. Text that
  only starts with a slash (a description such as `/deploy runs it`) is kept as written, and so is an absolute path written inside a skill's own text
  that names none of these folders. `site` warns about such paths when they exist on this machine (except under the system's
  own folders: `/usr`, `/etc`, `/dev`, `/var` and the like), and still exits 0. The warning knows the
  usual ways to write a path, not every way: no warning does not mean that no such path is published,
  so read your skills' texts before you publish them.
- The home folder's path and the labelled ones are also replaced where they are written with dashes, as
  Claude Code names a project's folder (`~/.claude/projects/-home-x-repo` reads `~/.claude/projects/~-repo`), <!-- public-text: allow -->
  with escaped slashes, as JSON may hold them (`\/home\/x`), and percent-encoded, as in a web address <!-- public-text: allow -->
  (`%2Fhome%2Fx`, `/home/x%20y`). With dashes, a dash may follow, so `-home-x-ray` reads `~-ray`, while <!-- public-text: allow -->
  `-home-xray` is kept. The dashed form of a path of one name (`-data`) is replaced only at the start of a
  name in a path, since it is a part of many words. Other spellings are not looked for: a name without its
  path, one with its parts joined in another way, or a file in UTF-16.
- `manifest.json`: this tool's schema and every file written, with its size and sha256. The server
  serves nothing else, and `site` recognises an earlier export by it.

An export holds the text of every skill it lists. Publishing it publishes them.

## Tests

- `make ci` runs the Python tests (server, bundle, sinks, contrast) and `node --test` over the
  page's pure logic (`tests/js/`).
- The page (`ui/`): React 19, Vite and Tailwind v4, pinned in `ui/package-lock.json` and installed
  with `npm ci --ignore-scripts`. `make ui` builds it into `src/skill_hall/web/app.js` and
  `app.css`, which are committed so that the package and an install from git need no Node;
  `make ui-check` (in CI) fails when they differ from a fresh build. `index.html` is written by
  hand and links only those two files. The page is built on the shared React kit: shadcn/ui
  primitives (Base UI) in `ui/src/components/ui/`, the kit's parts (app shell, page header, stat
  card, data table, picker, confirm, issue list for Needs attention, interval track for win rates,
  state badge for verdicts, stacked chart and heatmap for Trends, action log) in
  `ui/src/components/workbench/` (pinned by
  `KIT-SOURCE`, never edited here), and Skill Hall's theme in `ui/src/design/` (`theme.css`,
  `AI_RULES.md`, exported by the workbench's `tools/consume.py --format shadcn` and pinned by
  `DESIGN-SOURCE`). `ui/src/index.css` adds the verdict colours as aliases of the theme's status
  roles; nothing in `ui/src` writes a literal colour (`consume.py lint`). Base UI's own style
  elements are turned off (`CSPProvider disableStyleElements`), since `style-src 'self'` refuses
  them, and the views import kit parts one file at a time, so sonner (which writes a style element
  when loaded) is not in the build. `ui/src/api.ts` is the typed client for the bundle files and
  the server's `api/` routes. `ui/src/app/` holds what every view shares: the data and route
  context and the small parts (`core.tsx`), the page header and agent-tool switch (`page.tsx`), the
  frame (`frame.tsx`), shared wording (`words.ts`) and bundle-file loading (`files.ts`);
  `ui/src/views/` holds one file per view, with a skill's tabs, its diff page and Needs attention
  in files of their own. The views read their numbers through `model.js`, which the node
  tests cover.
- `make e2e` drives Chromium with Playwright against `skill-hall ui`, and against the export served
  with no headers. Its fixture home holds every kind of finding, a skill whose name, description
  and body are hostile markup, a skill named `__proto__`, a skill whose SKILL.md links outside its
  folder, and 205 more skills.
  The run fails on:
  - any console error, dialog or policy violation, on any page the run loads;
  - horizontal scroll at 390 px;
  - a serious or critical axe-core finding, in light and dark, at desktop and 390 px widths;
  - a view that does not draw, wide and at 390 px, in light and dark, or a sidebar that does not
    mark the current view;
  - at 390 px, a focused element landing wholly under the tab bar as focus moves down a page;
  - at 390 and 1280 px, in light and dark: a box cutting its content off at the side, or a popover
    opening over another, outside the screen or under the phone's tab bar;
  - on the export, the meta policy failing to block `eval('1')` or a string assigned to
    `innerHTML`.
- Playwright, pinned by hash in `requirements-e2e.txt`, installs into `.venv-e2e/`. axe-core
  4.14.0 is fetched into `.cache-e2e/` and checked against its sha256. Neither is shipped.
- The browser is Playwright's Chromium build for that version. If it is missing, install it once
  with `.venv-e2e/bin/python -m playwright install chromium` (Playwright keeps it in its own cache
  folder; set `PLAYWRIGHT_BROWSERS_PATH` to keep it elsewhere).
- The two policy probes run as page code: a test-only copy of the export loads `probe.js`. Code run
  through Playwright's `page.evaluate` was not held to the page's `eval` rule in our runs
  (observed with Playwright 1.63 and its Chromium; not checked in Playwright's documentation).
- Planted faults, each of which must make the run fail:
  - `.venv-e2e/bin/python tests/e2e/e2e_ui.py --skill-hall .venv/bin/skill-hall --axe <axe.min.js> --plant no-meta`:
    the export without its meta policy; both probes must then report that the code ran.
  - `--plant innerhtml`: the page's script sets a string as markup before it draws, which the
    policy's Trusted Types rule must refuse.
    Trusted Types must block it: the overview fails to draw, and the console and the policy report
    the block.
- `make shots` saves a screenshot of every page and of each open menu, at 390 and 1280 px in light
  and dark, to `build/shots/after/` (`--shots-only`: only those stages, on `skill-hall ui`). The
  port and the scan's time are set to one fixed text first, so two runs of the same code match.
- `make shots-diff` takes the same screenshots of `SHOTS_BASE` (default `origin/main`), unpacked
  with `git archive`, and writes a review sheet of every picture that changed, side by side with
  its differences in red, to `build/shots/diff/index.html` (`tests/e2e/shots_diff.py`; Chromium
  decodes and compares the pictures, so nothing more is installed). `SHOTS_STRICT=1` fails on any
  change, for a change meant to look the same. In our runs the Trends page at 1280 px dark once
  differed by 453 pixels between two runs of the same code, so rerun before trusting a lone
  difference there.
- `--real --shots DIR [--config PATH]` runs against your own configuration instead of the
  fixture, through `ui --as-published` so that the screenshots hold no path outside the home folder: it checks that each view's counts equal `catalog.json`, and saves screenshots at
  desktop and 390 px widths, light and dark.
