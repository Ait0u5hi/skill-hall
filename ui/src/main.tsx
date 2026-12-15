// The React web view (next.html): loads catalog.json and bundle.json from its own folder, draws the kit's app shell
// (a sidebar of views on a wide screen; a sheet and a bottom tab bar on a phone) and the view the hash names.
// Remembered choices (the agent tool) live in localStorage, read and written inside try/catch so a page without
// storage works. The theme is the kit's: the `dark` class on <html>, remembered by ThemeToggle.

import { StrictMode, useCallback, useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { CSPProvider } from "@base-ui/react/csp-provider";
import { loadBundle, loadCatalog } from "./api";
import { AppCtx, type Any, type Ctx, hashHref, M, type Route } from "./app/core";
import { Frame } from "./app/frame";
import { logAction } from "@/components/workbench/log";
import "./index.css";

const TOOL_KEY = "skill-hall.agent-tool";

function remembered(key: string): string {
  try {
    return window.localStorage.getItem(key) || "";
  } catch {
    return "";
  }
}

function remember(key: string, value: string) {
  try {
    if (value) window.localStorage.setItem(key, value);
    else window.localStorage.removeItem(key);
  } catch {
    // Storage is refused (a private window, blocked site data): the choice lasts for this page only.
  }
}

// The dark class is set before the first paint from the kit's remembered choice (else the device's), so a dark page
// never flashes light.
function startTheme() {
  let saved = "";
  try {
    saved = window.localStorage.getItem("wb-theme") || "";
  } catch {
    saved = "";
  }
  const dark = saved ? saved === "dark" : window.matchMedia?.("(prefers-color-scheme: dark)").matches;
  document.documentElement.classList.toggle("dark", Boolean(dark));
}

function useRoute(): [Route, (r: Route, how?: "push" | "replace") => void] {
  const [route, setRoute] = useState<Route>(() => M.parseRoute(window.location.hash));
  useEffect(() => {
    const changed = () => setRoute(M.parseRoute(window.location.hash));
    window.addEventListener("hashchange", changed);
    window.addEventListener("popstate", changed);
    return () => {
      window.removeEventListener("hashchange", changed);
      window.removeEventListener("popstate", changed);
    };
  }, []);
  // Moving without a link (the sidebar's buttons, a filter that keeps its place in the address): the address is
  // built by formatRoute, as every link's is.
  const go = useCallback((next: Route, how: "push" | "replace" = "push") => {
    const href = hashHref(next);
    if (how === "replace") window.history.replaceState(null, "", href);
    else window.history.pushState(null, "", href);
    setRoute(M.parseRoute(href));
  }, []);
  return [route, go];
}

function Failed({ error }: { error: string }) {
  return (
    <main id="main" className="mx-auto max-w-xl px-6 py-24">
      <p className="sh-mono-label">skill-hall</p>
      <h1 tabIndex={-1} className="mt-2 font-display text-3xl font-bold tracking-tight">The catalog could not be loaded</h1>
      <p role="alert" className="mt-4 rounded-xl bg-hurts-bg p-4 text-sm text-hurts">{error}</p>
      <p className="mt-4 text-sm text-muted-foreground">Open this page through skill-hall ui or a web server: a browser does
        not let a page opened from a file read the files beside it.</p>
    </main>
  );
}

function Loading() {
  return (
    <main id="main" className="grid min-h-svh place-items-center" aria-busy="true">
      <p role="status" className="font-mono text-sm text-muted-foreground"><span className="wb-live mr-3 inline-block size-2 rounded-full bg-primary" />Loading the catalog...</p>
    </main>
  );
}

function App() {
  const [loaded, setLoaded] = useState<{ catalog: Any; bundle: Any; idx: Any } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tool, setToolState] = useState("");
  const [route, go] = useRoute();

  useEffect(() => {
    Promise.all([loadCatalog(), loadBundle()]).then(([catalog, bundle]) => {
      const idx = M.indexCatalog(catalog);
      const t = remembered(TOOL_KEY);
      setToolState(idx.tools.has(t) ? t : "");
      setLoaded({ catalog, bundle, idx });
      logAction("page.load", { skills: catalog.summary.skills, tools: catalog.agent_tools.length, measures: Boolean(bundle.measures) });
    }, (e: Error) => setError(e.message));
  }, []);

  const setTool = useCallback((t: string) => {
    setToolState(t);
    remember(TOOL_KEY, t);
  }, []);

  const ctx = useMemo<Ctx | null>(() => (loaded ? { ...loaded, tool, route, setTool, go } : null),
    [loaded, tool, route, setTool, go]);

  if (error) return <Failed error={error} />;
  if (!ctx) return <Loading />;
  return <AppCtx.Provider value={ctx}><Frame /></AppCtx.Provider>;
}

startTheme();
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <CSPProvider disableStyleElements>
      <App />
    </CSPProvider>
  </StrictMode>,
);
