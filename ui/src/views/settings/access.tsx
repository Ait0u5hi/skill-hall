// Settings, Page access: where skill-hall ui listens and whether it asks for a sign-in.

import { type Any, CopyBlock, Facts, hashHref, M, Note } from "../../app/core";
import { Block } from "./shared";

export function Access({ s }: { s: Any }) {
  const ui = s.ui || {};
  const pw = ui.password_set === true ? "on" : ui.password_set === false ? "off" : "-";
  return (
    <>
      <Note>Where skill-hall ui listens. On any address but 127.0.0.1, everyone but this machine's own browser signs in with an account.</Note>
      <div data-access="facts"><Facts rows={[
        ["Address in the file", ui.host ? <code className="sh-code">{String(ui.host)}</code> : "not set (127.0.0.1)"],
        ["Port in the file", ui.port ? String(ui.port) : "not set (8765)"],
        ["Served now at", ui.served_host ? <code className="sh-code">{`${ui.served_host}:${ui.served_port}`}</code> : "-"],
        ["Accounts", <span data-password={pw}>{pw === "on" ? <>on (<a className="text-primary hover:underline" href={hashHref({ view: "settings", section: "accounts" })}>Accounts</a>)</> : pw === "off" ? "none yet" : pw}</span>],
      ]} /></div>
      <Block title="In the file" text={M.uiYaml(ui)} />
      <div className="space-y-3 border-t pt-4">
        <h3 className="sh-mono-label">Commands</h3>
        {([["Listen on every address", M.configCommand("ui.host", "0.0.0.0")], ["Back to this machine only", M.configCommand("ui.host", null)],
          ["Another port", M.configCommand("ui.port", ui.port || 8765)],
          [pw === "on" ? "Set an account's password" : "Make the first admin", pw === "on" ? "skill-hall ui password set NAME" : "skill-hall ui password set"]] as Array<[string, string]>)
          .map(([what, cmd]) => <div key={what} className="space-y-1"><p className="text-xs text-muted-foreground">{what}</p><CopyBlock text={cmd} label={what} name="config-command" /></div>)}
      </div>
      <Note className="text-xs">The machines that send their usage here are under <a className="text-primary hover:underline" href={hashHref({ view: "settings", section: "machines" })}>Machines</a>.</Note>
    </>
  );
}
