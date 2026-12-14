import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./next.css";

type Catalog = { generated_at: string; summary: Record<string, number>; skills: { name: string }[] };

function App() {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    fetch("catalog.json", { credentials: "same-origin" })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`catalog.json answered ${r.status}`))))
      .then(setCatalog, (e: Error) => setError(e.message));
  }, []);
  return (
    <>
      <header className="top">
        <span className="brand">skill-hall</span>
        <a href="index.html">Current view</a>
      </header>
      <main>
        <h1>Cockpit (React preview)</h1>
        {error && <p role="alert">{error}</p>}
        {!catalog && !error && <p>Loading the catalog...</p>}
        {catalog && <p>{catalog.skills.length} skills in the catalog.</p>}
      </main>
    </>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
