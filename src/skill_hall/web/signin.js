// The sign-in page of `skill-hall ui --host` (accounts from the shared sign-in gate). With accounts, a name and a
// password (or a backup code) go to /api/signin. With none yet, the one-time setup link (#setup=CODE) makes the
// first account at /api/setup. An invite (#invite=CODE) makes an account at /api/accept; a reset link (#reset=CODE)
// chooses a new password at /api/reset. The browser never sends the fragment to a server. Setup, invite and reset
// answer the account's backup codes, shown once before the page itself. Every text goes in through textContent;
// nothing here builds markup.
"use strict";

const link = /^#(setup|invite|reset)=([0-9a-f]{32})$/.exec(window.location.hash);
const kind = link ? link[1] : "";
const code = link ? link[2] : "";
let backup = false;

// A setup, invite or reset link pasted into a tab that already shows this page changes only the hash, which loads
// nothing: read the page again so the link is seen.
window.addEventListener("hashchange", () => {
  if (/^#(setup|invite|reset)=/.test(window.location.hash)) window.location.reload();
});

// The server's reason as a sentence a person reads: a wrong sign-in in the page's own words, anything else with a
// capital and a full stop.
function sentence(to, status, said) {
  if (status === 401 && to === "/api/signin") return backup ? "That name and backup code don't match." : "That name and password don't match.";
  const text = String(said || `refused (HTTP ${status})`).trim();
  const first = text.charAt(0).toUpperCase() + text.slice(1);
  return /[.!?]$/.test(first) ? first : `${first}.`;
}

function part(id) {
  return document.getElementById(id);
}

function show(id) {
  for (const each of ["signin-part", "setup-part", "codes-part", "waiting-part"]) part(each).hidden = each !== id;
  const first = part(id).querySelector("input, button");
  if (first) first.focus();
}

function enter() {
  // The code is used up: keep it out of the address bar and the history.
  window.history.replaceState(null, "", "/");
  window.location.reload();
}

function showCodes(codes) {
  // The page holds ten empty items (the gate makes ten codes): each takes one code as text, the rest stay hidden.
  const items = part("codes").querySelectorAll("li");
  items.forEach((item, i) => {
    const each = codes[i];
    item.textContent = each ? `${each.slice(0, 4)}-${each.slice(4, 8)}-${each.slice(8)}` : "";
    item.hidden = !each;
  });
  show("codes-part");
}

async function send(to, payload, error, button) {
  error.textContent = "";
  button.disabled = true;
  try {
    const answer = await fetch(to, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
      credentials: "same-origin",
      cache: "no-store",
    });
    const said = await answer.json().catch(() => ({}));
    if (answer.ok) {
      if (said && Array.isArray(said.backup_codes) && said.backup_codes.length) showCodes(said.backup_codes);
      else enter();
      return;
    }
    error.textContent = sentence(to, answer.status, said && typeof said.error === "string" ? said.error : "");
  } catch (err) {
    error.textContent = `Cannot reach skill-hall: ${(err && err.message) || err}.`;
  } finally {
    button.disabled = false;
  }
}

part("signin").addEventListener("submit", (event) => {
  event.preventDefault();
  const name = part("name").value.trim().toLowerCase();
  const typed = part("current").value;
  const payload = backup ? { name, backup_code: typed } : { name, password: typed };
  send("/api/signin", payload, part("signin-error"), part("signin").querySelector("button"));
});

part("use-backup").addEventListener("click", () => {
  backup = !backup;
  const input = part("current");
  part("current-label").textContent = backup ? "Backup code" : "Password";
  input.type = backup ? "text" : "password";
  input.autocomplete = backup ? "one-time-code" : "current-password";
  input.value = "";
  part("use-backup").textContent = backup ? "Use the password instead" : "Use a backup code instead";
  input.focus();
});

part("setup").addEventListener("submit", (event) => {
  event.preventDefault();
  const error = part("setup-error");
  const chosen = part("chosen").value;
  if (chosen !== part("again").value) {
    error.textContent = "The two passwords differ.";
    return;
  }
  const button = part("setup-button");
  if (kind === "reset") send("/api/reset", { code, password: chosen }, error, button);
  else send(kind === "invite" ? "/api/accept" : "/api/setup",
    { code, name: part("new-name").value.trim().toLowerCase(), password: chosen }, error, button);
});

part("codes-done").addEventListener("click", enter);

function setUp(intro, buttonText, needsName) {
  part("setup-intro").textContent = intro;
  part("setup-button").textContent = buttonText;
  part("new-name").hidden = !needsName;
  part("new-name-label").hidden = !needsName;
  part("new-name").required = needsName;
  show("setup-part");
}

fetch("/api/signin", { credentials: "same-origin", cache: "no-store" })
  .then((answer) => answer.json())
  .then((state) => {
    if (kind === "invite") setUp("You are invited. Choose a name and a password for your account.", "Make my account", true);
    else if (kind === "reset") setUp("Choose a new password for your account.", "Keep it and sign in", false);
    else if (state.password_set) show("signin-part");
    else if (kind === "setup") setUp("Make the first account. It is an admin: it invites the others.", "Make it and sign in", true);
    else show("waiting-part");
  })
  .catch(() => show("waiting-part"));
