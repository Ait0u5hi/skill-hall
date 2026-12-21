// Settings, Get started: the steps and the welcome.

import { logAction } from "@/components/workbench/log";
import { M, Note, useApp } from "../../app/core";
import { ChooseMode, GetStarted, OriginWelcome, useFlag, WELCOMED } from "../../app/get-started";

// Get started: the steps, always shown here (hidden or not on the Overview), and the welcome that says where the
// skills came from, which a click shows again on the Overview.
export function Start() {
  const ctx = useApp();
  const [welcomed, setWelcomed] = useFlag(WELCOMED);
  return (
    <>
      <Note>What a first run walks through. Each step ticks from what Skill Hall finds, not from what was clicked.</Note>
      {M.startMode(ctx.bundle.settings) && <ChooseMode />}
      <GetStarted place="settings" />
      {M.skillsWithFiles(ctx.idx).length > 0 && <OriginWelcome force />}
      {welcomed && M.skillsWithFiles(ctx.idx).length > 0 && (
        <button type="button" data-welcome="show" onClick={() => { logAction("welcome.show"); setWelcomed(false); }}
          className="h-8 rounded-full px-3 text-sm font-medium text-primary hover:bg-muted">Show the welcome on the Overview again</button>
      )}
    </>
  );
}
