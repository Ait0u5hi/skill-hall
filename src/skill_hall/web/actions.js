// The page's few changes: revoke a hub machine, apply an accepted proposal. Each is a POST of a small JSON object to
// this page's own server (server.py takes it only from this user's own browser or a signed-in one, and a published
// view takes none). Each asks once more before it sends: a button that turns into "Yes" and "Cancel", no dialog.

import { el, fill } from "./dom.js";

// POST a JSON object; resolves to [status, the answer's JSON or null].
export async function postJSON(path, body) {
  const answer = await fetch(path, { method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify(body), cache: "no-store", credentials: "same-origin", redirect: "error" });
  let said = null;
  try {
    said = await answer.json();
  } catch {
    said = null;
  }
  return [answer.status, said];
}

export async function getJSON(path) {
  const answer = await fetch(path, { cache: "no-store", credentials: "same-origin", redirect: "error" });
  return answer.ok ? answer.json() : null;
}

// Wait for a job (a rescan) to end, then reload the page so it reads the new files; gives up after two minutes.
export async function reloadAfter(job) {
  const id = job && Number.isInteger(job.id) ? job.id : null;
  for (let i = 0; id !== null && i < 240; i += 1) {
    const now = await getJSON(`api/jobs/${id}`).catch(() => null);
    if (!now || (now.state !== "queued" && now.state !== "running")) break;
    await new Promise((done) => { setTimeout(() => done(), 500); });
  }
  window.location.reload();
}

// A button that asks once more: the first click shows the question with Yes and Cancel; Yes runs act(status), which
// returns the line to show (or throws). label names the change; question asks it in full.
export function confirmButton(label, question, act, data = {}) {
  const status = el("p", { class: "note", role: "status", "aria-live": "polite" });
  const box = el("div", { class: "confirm", data });
  const first = () => fill(box, el("button", { type: "button", class: "danger", on: { click: ask } }, label), status);
  function ask() {
    const yes = el("button", { type: "button", class: "danger", on: { click: async () => {
      yes.disabled = true;
      fill(status, "Working...");
      try {
        fill(status, await act());
      } catch (err) {
        fill(status, String((err && err.message) || err));
      }
      first();
    } } }, "Yes");
    fill(box, el("p", { class: "confirm-q" }, question), yes,
      el("button", { type: "button", on: { click: () => { first(); } } }, "Cancel"), status);
    yes.focus();
  }
  first();
  return box;
}
