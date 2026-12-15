// The bundle's own files beyond catalog.json and bundle.json (a SKILL.md text, a diff): fetched once each from this
// page's folder, only at a path bundlePath accepts (a file named in the bundle, never a path from elsewhere).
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

export const getText = (path: string) => fetchOnce(path, (r) => r.text());
export const getJSON = (path: string) => fetchOnce<unknown>(path, (r) => r.json());
