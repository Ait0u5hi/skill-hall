// The sign-in page of `skill-hall ui --host` (ADR 0008, amended 2026-12-13), after agent-workroom's. With a page
// password set, it goes to /api/signin and a right one brings the page itself. With none set yet, the one-time setup
// link (#setup=CODE, which the browser never sends to a server) lets this browser choose it at /api/setup. Every text
// goes in through textContent; nothing here builds markup.
"use strict";

const code = (/^#setup=([0-9a-f]{32})$/.exec(window.location.hash) || ["", ""])[1];

// The setup link pasted into a tab that already shows this page changes only the hash, which loads nothing: read
// the page again so the link is seen.
window.addEventListener("hashchange", () => {
  if (/^#setup=/.test(window.location.hash)) window.location.reload();
});

// The server's reason as a sentence a person reads: a wrong password in the page's own words, anything else with a
// capital and a full stop.
function sentence(to, status, said) {
  if (status === 401 && to === "/api/signin") return "That isn't the page password.";
  const text = String(said || `refused (HTTP ${status})`).trim();
  const first = text.charAt(0).toUpperCase() + text.slice(1);
  return /[.!?]$/.test(first) ? first : `${first}.`;
}

function part(id) {
  return document.getElementById(id);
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
    if (answer.ok) {
      // The code is used up: keep it out of the address bar and the history.
      window.history.replaceState(null, "", "/");
      window.location.reload();
      return;
    }
    const said = await answer.json().catch(() => ({}));
    error.textContent = sentence(to, answer.status, said && typeof said.error === "string" ? said.error : "");
  } catch (err) {
    error.textContent = `Cannot reach skill-hall: ${(err && err.message) || err}.`;
  } finally {
    button.disabled = false;
  }
}

part("signin").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = part("signin");
  send("/api/signin", { password: part("current").value }, part("signin-error"), form.querySelector("button"));
});

part("setup").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = part("setup");
  const error = part("setup-error");
  const chosen = part("chosen").value;
  if (chosen !== part("again").value) {
    error.textContent = "The two passwords differ.";
    return;
  }
  send("/api/setup", { code, password: chosen }, error, form.querySelector("button"));
});

function show(id) {
  for (const each of ["signin-part", "setup-part", "waiting-part"]) part(each).hidden = each !== id;
  const first = part(id).querySelector("input");
  if (first) first.focus();
}

fetch("/api/signin", { credentials: "same-origin", cache: "no-store" })
  .then((answer) => answer.json())
  .then((state) => {
    if (state.password_set) show("signin-part");
    else show(code ? "setup-part" : "waiting-part");
  })
  .catch(() => show("waiting-part"));
