// The React web view (next.html): loads catalog.json and bundle.json from its own folder, draws the shared shell
// (shell.tsx) and the view the hash names. The views move here one at a time once their designs are agreed; until a
// view has moved, this page links to it in the current view. Remembered choices (theme, agent tool) live in
// localStorage, read and written inside try/catch so a page without storage works.

import { StrictMode, useCallback, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { type Bundle, type Catalog, loadBundle, loadCatalog } from "./api";
import { closeAll, hashHref, type Index, NAV, type Route, Shell, THEMES } from "./shell";
import { indexCatalog, parseRoute } from "../../src/skill_hall/web/model.js";
import "./next.css";

const KEYS = { theme: "skill-hall.theme", tool: "skill-hall.agent-tool" };
const TITLES: Record<string, string> = { ...Object.fromEntries(NAV), skill: "Skill", diff: "Diff", trends: "Trends",
  result: "Evaluation result", setup: "New evaluation", settings: "Settings" };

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

function useTheme(): [string, (t: string) => void] {
  const [theme, setTheme] = useState(() => {
    const t = remembered(KEYS.theme);
    return THEMES.some(([value]) => value === t) ? t : "";
  });
  useEffect(() => {
    const root = document.documentElement;
    if (theme) root.dataset.theme = theme;
    else delete root.dataset.theme;
    remember(KEYS.theme, theme);
  }, [theme]);
  return [theme, setTheme];
}

function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseRoute(window.location.hash));
  useEffect(() => {
    const changed = () => setRoute(parseRoute(window.location.hash));
    window.addEventListener("hashchange", changed);
    return () => window.removeEventListener("hashchange", changed);
  }, []);
  return route;
}

// A view that has not moved yet: its heading, and a link to the same view in the current page.
function NotMoved({ route, title }: { route: Route; title: string }) {
  return (
    <>
      <h1 tabIndex={-1}>{title}</h1>
      <p>This view has not moved to the new page yet.</p>
      <p><a href={`index.html${hashHref(route)}`}>Open {title} in the current view</a></p>
    </>
  );
}

function App() {
  const [loaded, setLoaded] = useState<{ catalog: Catalog; bundle: Bundle; idx: Index } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [theme, setTheme] = useTheme();
  const [tool, setToolState] = useState("");
  const route = useRoute();
  const main = useRef<HTMLElement>(null);
  const first = useRef(true);

  useEffect(() => {
    Promise.all([loadCatalog(), loadBundle()]).then(([catalog, bundle]) => {
      const idx = indexCatalog(catalog) as Index;
      const t = remembered(KEYS.tool);
      setToolState(idx.tools.has(t) ? t : "");
      setLoaded({ catalog, bundle, idx });
    }, (e: Error) => setError(e.message));
  }, []);

  const setTool = useCallback((t: string) => {
    setToolState(t);
    remember(KEYS.tool, t);
  }, []);

  const title = TITLES[route.view] || "skill-hall";
  // A new view closes the popovers, starts at the top and puts focus on its heading (not on the first draw).
  useEffect(() => {
    document.title = `${title} - skill-hall`;
    if (!loaded) return;
    closeAll();
    if (first.current) {
      first.current = false;
      return;
    }
    window.scrollTo(0, 0);
    main.current?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
  }, [route, title, loaded]);

  if (!loaded) {
    return (
      <main id="main" tabIndex={-1} ref={main}>
        {error ? (
          <>
            <h1 tabIndex={-1}>The catalog could not be loaded</h1>
            <p role="alert">{error}</p>
            <p className="note">Open this page through skill-hall ui or a web server: a browser does not let a page
              opened from a file read the files beside it.</p>
          </>
        ) : <p>Loading the catalog...</p>}
      </main>
    );
  }
  return (
    <>
      <Shell catalog={loaded.catalog} bundle={loaded.bundle} idx={loaded.idx} route={route} title={title} tool={tool}
        onTool={setTool} theme={theme} onTheme={setTheme} />
      <main id="main" tabIndex={-1} ref={main}>
        <NotMoved route={route} title={title} />
      </main>
    </>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
