// The bundle's own files beyond catalog.json and bundle.json (a SKILL.md text, a diff): fetched once each from this
// page's folder, only at a path bundlePath accepts (a file named in the bundle, never a path from elsewhere).
import { useEffect, useState } from "react";
import { M } from "./core";

const cache = new Map<string, Promise<unknown>>();

function fetchOnce<T>(path: string, read: (r: Response) => Promise<T>): Promise<T> {
  const safe = M.bundlePath(path);
  if (!safe) return Promise.reject(new Error("not a file of this bundle"));
  if (!cache.has(safe)) {
    cache.set(safe, fetch(safe, { cache: "no-store", credentials: "same-origin", redirect: "error" }).then((r) => {
      if (!r.ok) throw new Error(`${safe}: HTTP ${r.status}`);
      return read(r);
    }));
  }
  return cache.get(safe) as Promise<T>;
}

const getText = (path: string) => fetchOnce(path, (r) => r.text());
const getJSON = (path: string) => fetchOnce<unknown>(path, (r) => r.json());

/** One bundle file, read as text or JSON: null until it arrives, and the error if it could not be read. A new path
 *  starts again from null, and an answer for a path no longer shown is dropped. */
export function useBundleFile<T>(path: string | null | undefined, as: "text" | "json"): { value: T | null; error: string } {
  const [value, setValue] = useState<T | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    setValue(null);
    setError("");
    if (!path) return;
    let live = true;
    (as === "text" ? getText(path) : getJSON(path)).then((v) => live && setValue(v as T), (e: Error) => live && setError(e.message));
    return () => { live = false; };
  }, [path, as]);
  return { value, error };
}
