// Settings > Accounts: who this browser is, and for an admin the accounts themselves: invite a person with a role,
// change a role, make a reset link for someone locked out, delete. Each change is the server's (server.py
// _account_post), which keeps the last admin and refuses an agent's key; the page only asks and shows the answer.
// Also the note a signed-in browser sees when it opens an invite or reset link meant for someone else.

import { useCallback, useEffect, useState } from "react";
import { KeyRound, UserPlus } from "lucide-react";
import { useConfirm } from "@/components/workbench/confirm";
import { logAction } from "@/components/workbench/log";
import {
  type Account, addPasskey, deleteAccount, inviteAccount, listAccounts, listPasskeys, type Passkey, passkeyOptions,
  Refused, removePasskey, resetLink, type Role, setRole, signinState, type SigninState, signOut,
} from "../api";
import { answerOf, creationOptions, passkeysWork } from "../app/passkey";
import { Chip, CopyBlock, Facts, M, Note, useApp } from "../app/core";

const ROLE_WORD: Record<string, string> = Object.fromEntries(M.ROLES.map(([k, w]: [string, string]) => [k, w]));
const BUTTON = "h-8 rounded-full px-3 text-xs font-semibold ring-1 ring-border hover:ring-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50";
const aRole = (r: string) => (r === "admin" ? "an admin" : `a ${(ROLE_WORD[r] || r).toLowerCase()}`);
const asSentence = (text: string) => { const t = text.trim(); const f = t.charAt(0).toUpperCase() + t.slice(1); return /[.!?]$/.test(f) ? f : `${f}.`; };
const DANGER = "h-8 rounded-full bg-hurts-bg px-3 text-xs font-semibold text-hurts hover:ring-1 hover:ring-hurts/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

function useSignin(live: boolean): SigninState | null | undefined {
  const [state, setState] = useState<SigninState | null | undefined>(undefined);
  useEffect(() => {
    if (!live) return;
    let on = true;
    signinState().then((s) => on && setState(s), () => on && setState(null));
    return () => { on = false; };
  }, [live]);
  return live ? state : null;
}

function RolePick({ id, value, onChange, label, disabled }: { id: string; value: Role; onChange: (r: Role) => void; label: string; disabled?: boolean }) {
  return (
    <select id={id} aria-label={label} value={value} disabled={disabled} onChange={(e) => onChange(e.target.value as Role)}
      className="h-8 rounded-full border bg-card px-3 text-xs">
      {M.ROLES.map(([k, w]: [string, string]) => <option key={k} value={k}>{w}</option>)}
    </select>
  );
}

// A link the server made, whole, with Copy: shown once, here only.
function Made({ link, what }: { link: { address: string; for: string; kind: "invite" | "reset" } | null; what: string }) {
  if (!link) return null;
  const here = window.location.host;
  return (
    <div className="space-y-1" data-link={link.kind}>
      <p className="text-xs text-muted-foreground">{what}</p>
      <CopyBlock text={link.address} label={`${link.kind === "invite" ? "Invite" : "Reset"} link for ${link.for}`} name={`${link.kind}-link`} />
      {M.loopbackHost(window.location.hostname) && <Note className="text-xs"><span data-link-local>This page is open at a
        local-only address, so the link is too: replace {here} with this machine's address on the network
        before you send it.</span></Note>}
      <Note className="text-xs">{link.kind === "invite" ? "Good once, for 7 days." : "Good once, for 24 hours."} Send it the way you would send a
        password. It has to be opened in a browser that is not signed in here (a private window will do).</Note>
    </div>
  );
}

function Manage({ me }: { me: SigninState }) {
  const [list, setList] = useState<{ accounts: Account[]; you: string } | null | undefined>(undefined);
  const [said, setSaid] = useState("");
  const [role, setNewRole] = useState<Role>("reader");
  const [link, setLink] = useState<{ address: string; for: string; kind: "invite" | "reset" } | null>(null);
  const [dialog, confirm] = useConfirm();
  const read = useCallback(() => { listAccounts().then(setList, () => setList(null)); }, []);
  useEffect(read, [read]);
  const run = async (what: string, act: () => Promise<unknown>, done: string) => {
    try {
      await act();
      logAction(what);
      setSaid(done);
      read();
    } catch (e) {
      setSaid(e instanceof Refused ? asSentence(e.message) : "The server could not be reached.");
    }
  };
  const invite = () => run("account.invite", async () => {
    const made = await inviteAccount(role);
    setLink({ address: M.linkAddress(window.location, made), for: `a new ${ROLE_WORD[role].toLowerCase()}`, kind: "invite" });
  }, `Made an invite link for a new ${ROLE_WORD[role].toLowerCase()}.`);
  const reset = (a: Account) => run("account.reset", async () => {
    const made = await resetLink(a.id);
    setLink({ address: M.linkAddress(window.location, made), for: a.name, kind: "reset" });
  }, `Made a reset link for ${a.name}.`);
  const change = async (a: Account, to: Role) => {
    if (to === a.role) return;
    if (!(await confirm({ name: "account.role", title: `Make ${a.name} ${aRole(to)}?`,
      body: to === "admin" ? "An admin manages every account, this one included." : "Takes effect on their next request.", yes: "Change the role" }))) return;
    await run("account.role", () => setRole(a.id, to), `${a.name} is now ${aRole(to)}.`);
  };
  const remove = async (a: Account) => {
    if (!(await confirm({ name: "account.delete", danger: true, yes: "Delete", title: `Delete the account ${a.name}?`,
      body: "Their sessions, keys, passkeys and backup codes go with it. To let them back in, invite them again." }))) return;
    await run("account.delete", () => deleteAccount(a.id), `Deleted ${a.name}.`);
  };
  return (
    <div className="space-y-4" data-accounts={list === undefined ? "loading" : list === null ? "unknown" : String(list.accounts.length)}>
      <div className="space-y-2 border-t pt-4">
        <h3 className="sh-mono-label">Invite someone</h3>
        <Note className="text-xs">The link lets one person choose their name and password, with the role picked here.</Note>
        <div className="flex flex-wrap items-center gap-2">
          <RolePick id="invite-role" value={role} onChange={setNewRole} label="Role for the new account" />
          <button type="button" data-invite="make" onClick={invite} className={`${BUTTON} inline-flex items-center gap-1.5`}><UserPlus className="size-3.5" aria-hidden />Make an invite link</button>
        </div>
        <p className="text-xs text-muted-foreground">{M.ROLES.map(([k, w, d]: [string, string, string]) => `${w}: ${d}`).join(". ")}.</p>
      </div>
      <Made link={link} what={link?.kind === "invite" ? "Send this link to the person you invite" : `Send this link to ${link?.for}`} />
      <div className="space-y-2 border-t pt-4">
        <h3 className="sh-mono-label">Accounts</h3>
        {list === undefined ? <Note>Reading the accounts...</Note> : list === null ? <Note>The accounts could not be read.</Note> : (
          <ul aria-label="Accounts" className="divide-y rounded-xl bg-muted/40">
            {list.accounts.map((a) => {
              const self = a.id === list.you;
              return (
                <li key={a.id} data-account={a.name} data-role={a.role} className="flex flex-wrap items-center gap-3 px-4 py-3">
                  <strong>{a.name}</strong>
                  {self && <Chip>you</Chip>}
                  {a.kind === "agent" && <Chip>agent</Chip>}
                  <span className="font-mono text-xs text-muted-foreground">since {M.formatTime(new Date(a.created * 1000).toISOString())}</span>
                  <span className="ml-auto flex flex-wrap items-center gap-2">
                    <RolePick id={`role-${a.id}`} value={a.role} label={`Role of ${a.name}`} disabled={self} onChange={(r) => change(a, r)} />
                    {a.kind === "person" && !self && <button type="button" data-reset={a.name} onClick={() => reset(a)} className={BUTTON}>Reset link</button>}
                    {!self && <button type="button" data-delete={a.name} onClick={() => remove(a)} className={DANGER}>Delete</button>}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
        {me.name === null && <Note className="text-xs">You are on this machine's own browser, which acts as an admin without an account.</Note>}
      </div>
      <p role="status" aria-live="polite" className="text-sm" data-accounts-said>{said}</p>
      {dialog}
    </div>
  );
}

// A signed-in person's own passkeys: add one (the browser asks the device; a sign-in from the last ten minutes is
// needed), see them, remove one.
function Passkeys() {
  const [keys, setKeys] = useState<Passkey[] | null | undefined>(undefined);
  const [said, setSaid] = useState("");
  const [label, setLabel] = useState("");
  const [busy, setBusy] = useState(false);
  const [dialog, confirm] = useConfirm();
  const read = useCallback(() => { listPasskeys().then(setKeys, () => setKeys(null)); }, []);
  useEffect(read, [read]);
  const add = async () => {
    setBusy(true);
    setSaid("");
    try {
      const options = await passkeyOptions();
      const made = await navigator.credentials.create({ publicKey: creationOptions(options) });
      if (!made) return;
      await addPasskey(answerOf(made as PublicKeyCredential), label.trim() || "passkey");
      logAction("passkey.add");
      setLabel("");
      setSaid("Added the passkey. Next time, sign in with it.");
      read();
    } catch (e) {
      const name = (e as { name?: string }).name;
      setSaid(e instanceof Refused ? asSentence(e.message) : name === "NotAllowedError" ? "No passkey was made."
        : name === "InvalidStateError" ? "This device already holds a passkey for this account." : "The passkey could not be made.");
    } finally {
      setBusy(false);
    }
  };
  const remove = async (k: Passkey) => {
    if (!(await confirm({ name: "passkey.remove", danger: true, yes: "Remove", title: `Remove the passkey ${k.label}?`,
      body: "It signs in no more. The device may still list it; remove it there too." }))) return;
    try {
      await removePasskey(k.id);
      logAction("passkey.remove");
      setSaid(`Removed ${k.label}.`);
      read();
    } catch (e) {
      setSaid(e instanceof Refused ? asSentence(e.message) : "The server could not be reached.");
    }
  };
  return (
    <div className="space-y-2 border-t pt-4" data-passkeys={keys === undefined ? "loading" : keys === null ? "unknown" : String(keys.length)}>
      <h3 className="sh-mono-label">Your passkeys</h3>
      <Note className="text-xs">A passkey signs you in with your device's lock (a fingerprint, a face or a PIN) instead of a name and a
        password. Adding one needs a sign-in from the last ten minutes.</Note>
      {keys && keys.length > 0 && (
        <ul aria-label="Your passkeys" className="divide-y rounded-xl bg-muted/40">
          {keys.map((k) => (
            <li key={k.id} data-passkey={k.label} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <KeyRound className="size-4 text-muted-foreground" aria-hidden /><strong>{k.label}</strong>
              <span className="font-mono text-xs text-muted-foreground">added {M.formatTime(new Date(k.created * 1000).toISOString())}
                {k.used ? ` · last used ${M.formatTime(new Date(k.used * 1000).toISOString())}` : " · not used yet"}</span>
              <button type="button" onClick={() => remove(k)} className={`${DANGER} ml-auto`}>Remove</button>
            </li>
          ))}
        </ul>
      )}
      {passkeysWork() ? (
        <div className="flex flex-wrap items-center gap-2">
          <input id="passkey-label" aria-label="Name for the new passkey" placeholder="laptop, phone..." value={label} maxLength={80}
            onChange={(e) => setLabel(e.target.value)} className="h-8 rounded-full border bg-card px-3 text-xs" />
          <button type="button" data-passkey-add onClick={add} disabled={busy} className={`${BUTTON} inline-flex items-center gap-1.5`}>
            <KeyRound className="size-3.5" aria-hidden />Add a passkey</button>
        </div>
      ) : <Note className="text-xs">This browser has no passkey support.</Note>}
      <p role="status" aria-live="polite" className="text-sm" data-passkeys-said>{said}</p>
      {dialog}
    </div>
  );
}

export function AccountsSection() {
  const { bundle } = useApp();
  const live = bundle.signin === true;
  const me = useSignin(live);
  if (!live) return <Note>Accounts are kept by skill-hall ui on this machine. This copy of the page is static, so it has none.</Note>;
  if (me === undefined) return <Note>Reading who this browser is...</Note>;
  if (me === null) return <Note>Who this browser is could not be read.</Note>;
  const who = me.name === null ? "This machine's own browser (no sign-in needed)" : me.name;
  return (
    <>
      <Note>Everyone who opens the page from another machine signs in with an account of their own. Each account has a role: what it may do.</Note>
      <div data-me={me.name ?? "this-machine"}><Facts rows={[
        ["Signed in as", who],
        ["Role", me.role ? <span data-my-role={me.role}>{ROLE_WORD[me.role]}</span> : "-"],
        ["Accounts", me.password_set ? "on" : "none yet"],
        ["Your organization", <span data-org-on={String(me.org_login)}>{me.org_login ? "on: people sign in through its login server, and its groups set their roles"
          : <>off: set <code className="sh-code">ui.org_login</code> (docs/ui.md, Organization sign-in)</>}</span>],
        ["Passkeys", <span data-passkeys-on={String(me.passkeys)}>{me.passkeys ? "on" : <>off: set <code className="sh-code">ui.public_url</code> to
          the https:// address people open, and install <code className="sh-code">skill-hall[passkeys]</code></>}</span>],
      ]} /></div>
      {me.signed_in && (
        <button type="button" data-signout="accounts" className={BUTTON}
          onClick={() => { logAction("signin.signout", { from: "accounts" }); signOut().finally(() => window.location.reload()); }}>Sign out</button>
      )}
      {!me.password_set && (
        <div className="space-y-1 border-t pt-4">
          <p className="text-xs text-muted-foreground">There is no account yet. Make the first admin with the setup link skill-hall ui prints when it
            starts on a network address, or on this machine:</p>
          <CopyBlock text="skill-hall ui password set" label="Make the first admin" name="config-command" />
        </div>
      )}
      {me.signed_in && me.passkeys && <Passkeys />}
      {me.password_set && me.role === "admin" && <Manage me={me} />}
      {me.password_set && me.role !== "admin" && <Note className="text-xs">An admin manages the accounts. To change your password, ask an admin for a reset link.</Note>}
      {me.password_set && (
        <div className="space-y-1 border-t pt-4">
          <p className="text-xs text-muted-foreground">The same, from this machine's command line</p>
          <CopyBlock text={"skill-hall ui accounts list\nskill-hall ui accounts invite editor\nskill-hall ui accounts role NAME reader\nskill-hall ui password set NAME"} label="Account commands" name="config-command" />
        </div>
      )}
    </>
  );
}

// A signed-in browser that opens an invite or reset link gets the page, not the sign-in page: say what the link is
// for and offer to sign out with it kept, so the sign-in page takes it.
export function PendingLink() {
  const { bundle, go } = useApp();
  const me = useSignin(bundle.signin === true);
  const [link, setLink] = useState(() => M.accountLink(window.location.hash));
  useEffect(() => {
    const changed = () => setLink(M.accountLink(window.location.hash));
    window.addEventListener("hashchange", changed);
    return () => window.removeEventListener("hashchange", changed);
  }, []);
  if (!link || bundle.signin !== true || me === undefined) return null;
  const what = link.kind === "invite" ? "an invite to make a new account" : "a link to choose a new password";
  const signedIn = me?.signed_in === true;
  return (
    <div role="note" data-pending-link={link.kind} className="flex flex-wrap items-center gap-3 rounded-xl bg-info-bg px-4 py-3 text-sm text-info">
      <span>This address holds {what}. {signedIn ? "This browser is already signed in, so the link was not used. To use it here, sign out first, or open it in a private window."
        : "This machine's own browser never signs in, so the link was not used. Open it in the browser of the person it is for."}</span>
      <span className="ml-auto flex gap-2">
        {signedIn && <button type="button" className={BUTTON} data-pending="signout"
          onClick={() => { logAction("signin.signout", { from: "link" }); signOut().finally(() => window.location.reload()); }}>Sign out and use it</button>}
        <button type="button" className={BUTTON} data-pending="dismiss"
          onClick={() => { logAction("link.dismiss"); go({ view: "overview" }, "replace"); setLink(null); }}>Dismiss</button>
      </span>
    </div>
  );
}
