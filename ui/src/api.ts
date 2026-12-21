// The typed client for what the page reads and the changes it may ask for. Every request goes to this page's own
// origin, with the page's cookie, and refuses a redirect; a POST sends a small JSON object, as the server's _admit takes.
// The shapes mirror server.py, jobs.py and hub.py: a change there that renames a field shows up here as a type error.

export const BUNDLE_SCHEMA = "skill-hall/ui-bundle@0";
export const CATALOG_SCHEMA = "skill-hall/catalog@0";

export type Check = "pass" | "fail" | string;

export interface Summary {
  skills: number;
  check: Check;
  [key: string]: unknown;
}

export interface AgentTool {
  id: string;
  name: string;
  [key: string]: unknown;
}

export interface Catalog {
  schema: string;
  generated_at: string;
  summary: Summary;
  agent_tools: AgentTool[];
  skills: { name: string; [key: string]: unknown }[];
  [key: string]: unknown;
}

export interface Bundle {
  schema: string;
  signin?: boolean;
  measures?: Record<string, unknown> | null;
  [key: string]: unknown;
}

export type Role = "reader" | "editor" | "admin";

export interface SigninState {
  password_set: true | false; // whether any account exists (the name is older than accounts)
  signed_in: boolean; // signed in with an account (this machine's own browser needs none)
  name: string | null; // the account's name; null for this machine's own browser
  role: Role | null; // what this browser may do: this machine's own browser is an admin
  passkeys: boolean; // whether passkey sign-in is on (ui.public_url set and the library installed)
  org_login: boolean; // whether sign-in through the organization's login server is on (ui.org_login)
}

export interface Passkey {
  id: string;
  label: string;
  created: number;
  used: number | null;
}

export interface Account {
  id: string;
  name: string;
  kind: "person" | "agent";
  role: Role;
  created: number;
  owner: string | null;
}

export type JobState = "queued" | "running" | "done" | "failed";

export interface Job {
  id: number;
  kind: string; // "rescan", or the kind of an evaluation run
  state: JobState;
  started: string | null;
  ended: string | null;
  summary: string;
  detail: Record<string, unknown>;
  spec?: string | null;
  skill?: string | null;
  log_tail?: string[];
}

export interface EvalRequest {
  spec: string;
  skill?: string;
  k?: number;
  model?: string;
  judge_model?: string;
  /** The arms to run: with and without always; the placebo unless left out. All three when absent. */
  arms?: Array<"with" | "without" | "placebo">;
}

export interface Machine {
  name: string;
  created: string | null;
  last_push: string | null;
  /** When it last checked in, with or without events (a join counts). */
  last_seen?: string | null;
  events: number;
  /** How many skills its last list named, and when it sent it; null before it sends one. */
  skills?: number | null;
  skills_at?: string | null;
  /** What its key may do: "events" (send usage), "skills" (keep a copy of this hub's skills). */
  scopes?: string[];
}

// A refusal from the server: its status and the reason it gave ({"error": ...}), and the job it names, if any (a
// second rescan while one runs is refused with the running job).
export class Refused extends Error {
  constructor(readonly status: number, message: string, readonly job: Job | null = null) {
    super(message);
    this.name = "Refused";
  }
}

const INIT: RequestInit = { cache: "no-store", credentials: "same-origin", redirect: "error" };

async function read<T>(response: Response, what: string): Promise<T> {
  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }
  if (!response.ok) {
    const said = body && typeof body === "object" ? (body as { error?: unknown; job?: unknown }) : {};
    const reason = typeof said.error === "string" ? said.error : `${what}: HTTP ${response.status}`;
    throw new Refused(response.status, reason, (said.job as Job | undefined) ?? null);
  }
  return body as T;
}

export async function getJSON<T>(path: string): Promise<T> {
  return read<T>(await fetch(path, INIT), path);
}

async function postJSON<T>(path: string, value: object): Promise<T> {
  const response = await fetch(path, {
    ...INIT,
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(value),
  });
  return read<T>(response, path);
}

export async function loadCatalog(): Promise<Catalog> {
  const catalog = await getJSON<Catalog>("catalog.json");
  if (!catalog || catalog.schema !== CATALOG_SCHEMA) throw new Error(`catalog.json is not ${CATALOG_SCHEMA}`);
  return catalog;
}

export async function loadBundle(): Promise<Bundle> {
  const bundle = await getJSON<Bundle>("bundle.json");
  if (!bundle || bundle.schema !== BUNDLE_SCHEMA) throw new Error(`bundle.json is not ${BUNDLE_SCHEMA}`);
  return bundle;
}

export const signinState = () => getJSON<SigninState>("api/signin");
export const signOut = () => postJSON<{ signed_in: boolean }>("api/signout", {});
export const startEval = (request: EvalRequest) => postJSON<{ job: Job }>("api/evals", request).then((r) => r.job);
export const getJob = (id: number) => getJSON<Job>(`api/jobs/${Math.trunc(id)}`);
// Accounts (an admin's, server.py _account_post): each link is /#invite=CODE or /#reset=CODE, shown once.
export const listAccounts = () => getJSON<{ accounts: Account[]; you: string }>("api/accounts");
export const inviteAccount = (role: Role) => postJSON<{ link: string }>("api/accounts/invite", { role }).then((r) => r.link);
export const resetLink = (account: string) => postJSON<{ link: string }>("api/accounts/reset", { account }).then((r) => r.link);
export const setRole = (account: string, role: Role) => postJSON<{ ok: boolean }>("api/accounts/role", { account, role });
export const deleteAccount = (account: string) => postJSON<{ ok: boolean }>("api/accounts/delete", { account });
// A person's own passkeys (server.py _passkey_post): adding one needs a sign-in from the last ten minutes.
export const listPasskeys = () => getJSON<{ passkeys: Passkey[] }>("api/passkeys").then((r) => r.passkeys);
export const passkeyOptions = () => postJSON<{ options: Record<string, unknown> }>("api/passkeys/add-options", {}).then((r) => r.options);
export const addPasskey = (credential: object, label: string) => postJSON<{ added: string }>("api/passkeys/add", { credential, label });
export const removePasskey = (id: string) => postJSON<{ ok: boolean }>("api/passkeys/remove", { id });
export const listMachines = () => getJSON<{ machines: Machine[] }>("api/machines").then((r) => r.machines);
/** Get started's first answer, kept in the configuration file (an admin only): "hub" or "local". */
export const setMode = (mode: "hub" | "local") => postJSON<{ mode: string; job: Job | null }>("api/settings/mode", { mode });
export const revokeMachine = (name: string) => postJSON<{ revoked: string }>("api/machines/revoke", { name });
// The join lines made on this hub and not used yet (an admin's view): each name and how long it still works.
export const waitingCodes = () => getJSON<{ waiting?: Array<{ name: string; seconds_left: number }> }>("api/machines")
  .then((r) => (r && Array.isArray(r.waiting) ? r.waiting : []));
export const renameMachine = (name: string, to: string) =>
  postJSON<{ renamed: string; to: string; events: number }>("api/machines/rename", { name, to });
/** A one-time code for a machine to join this hub with (an admin only): `hub join URL --pair CODE`. */
export const pairMachine = (name: string, receiveSkills = true) =>
  postJSON<{ code: string; seconds: number; made: string; replaces: boolean }>("api/machines/pair", { name, receive_skills: receiveSkills });
/** Let a machine keep a copy of this hub's skills (its key may read them), or stop it (an admin only). */
export const setReceiveSkills = (name: string, receive: boolean) =>
  postJSON<{ name: string; scopes: string[] }>("api/machines/scopes", { name, receive_skills: receive });
// Copying a joined machine's skill to this hub (adopt.py): an admin asks, the machine sends it with its next push.
export type AdoptState = "waiting" | "copied" | "refused" | "variant";
export interface AdoptAsk {
  machine: string;
  skill: string;
  variant: string;
  state: AdoptState;
  asked: string;
  settled: string | null;
  reason: string | null;
  folder: string | null;
}
/** Every ask this hub made, each with its state. */
export const adoptAsks = () => getJSON<{ adopt?: AdoptAsk[] }>("api/machines").then((r) => (r && Array.isArray(r.adopt) ? r.adopt : []));
/** Ask a machine for these skills, or for all it has that this hub has no copy of (an admin only). */
export const askAdopt = (machine: string, skills: string[] | "all") =>
  postJSON<{ machine: string; asked: string[]; skipped: Array<{ skill: string; reason: string }> }>("api/machines/adopt",
    skills === "all" ? { machine, all: true } : { machine, skills });
export const applyProposal = (proposal: string) =>
  postJSON<{ applied: string; folder: string; record: string; job: Job | null; note?: string }>("api/improve/apply",
    { proposal });

export const finished = (job: Job) => job.state === "done" || job.state === "failed";

/** Waits for a job the server started to end, reading it every half second for at most two minutes. */
export async function waitForJob(job: Job | null) {
  for (let i = 0; job && Number.isInteger(job.id) && i < 240; i += 1) {
    const now = await getJob(job.id).catch(() => null);
    if (!now || finished(now)) break;
    await new Promise((done) => { setTimeout(() => done(null), 500); });
  }
}

// Add a source (sources.py): a check reads the folder and writes nothing; an add writes it into the configuration and
// starts a rescan, whose job the answer names.
export interface SourceCheck {
  path: string;
  flat: number;
  tiers: number;
  layout: "flat" | "tiers";
  sample: string[];
  git: boolean;
  partial: boolean;
  overlaps: string[];
}
/** The check, or the reason the folder cannot be added (an answer, not a failure). */
export const checkSource = (path: string) => postJSON<{ check?: SourceCheck; problem?: string }>("api/sources/check", { path });
export const addSource = (path: string, layout?: string) =>
  postJSON<{ added: SourceCheck; job: Job | null; note?: string }>("api/sources/add", layout ? { path, layout } : { path });

// Add a skill (addskill.py): a check reads a GitHub link or an uploaded SKILL.md or .zip into a staged copy and writes
// nothing in a skills folder; an add copies that staged copy, as checked, into one of the folders the check listed.
export interface SkillCheck {
  id: string;
  name: string;
  description: string;
  files: string[];
  bytes: number;
  license: string | null;
  origin: { kind: "github"; repo: string; ref: string; commit: string; path: string; url: string } | { kind: "file" | "folder"; file: string };
  validator: { passed: boolean; problems: string[]; total: number } | null;
  warnings: string[];
  destinations: { value: string; label: string }[];
  suggested: string;
}
export type SkillFrom = { link: string } | { file: { name: string; data: string } };
/** The check, or the reason it cannot be added (an answer, not a failure). */
export const checkSkill = (from: SkillFrom) => postJSON<{ check?: SkillCheck; problem?: string }>("api/skills/check", from);
export const addSkill = (id: string, to: string) =>
  postJSON<{ added: { name: string; folder: string }; job: Job | null; note?: string }>("api/skills/add", { id, to });
