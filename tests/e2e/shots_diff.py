#!/usr/bin/env python3
"""make shots-diff: compare two folders of screenshots of the web view, before and after a change.

Each PNG under BEFORE is matched by its path under AFTER. A pair counts as changed when the sizes differ or when more
than --min-pixels pixels differ by more than --tolerance in any colour channel. Chromium decodes and compares the
pictures (Playwright is already the e2e environment's one dependency), and the review sheet OUT/index.html shows every
changed pair side by side with its differences in red. Nothing is fetched and no picture leaves the machine.

  shots_diff.py BEFORE AFTER --out DIR                 print and write the report; exit 0
  ... --fail-on-change                                 exit 1 when any picture changed, appeared or went missing
"""

from __future__ import annotations

import argparse
import base64
import html
import json
import os
import shutil
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

# Runs in a blank page: decode both pictures, count the pixels that differ, and draw the differences in red over a
# faded copy of the after picture.
COMPARE_JS = """async ([a, b, tolerance]) => {
  const load = async (b64) => {
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    return createImageBitmap(new Blob([bytes], { type: 'image/png' }));
  };
  const [x, y] = await Promise.all([load(a), load(b)]);
  if (x.width !== y.width || x.height !== y.height) {
    return { same_size: false, before: [x.width, x.height], after: [y.width, y.height], differ: -1, png: null };
  }
  const pixels = (img) => {
    const c = new OffscreenCanvas(img.width, img.height);
    const g = c.getContext('2d');
    g.drawImage(img, 0, 0);
    return g.getImageData(0, 0, img.width, img.height);
  };
  const p = pixels(x), q = pixels(y);
  const out = new ImageData(x.width, x.height);
  let differ = 0;
  for (let i = 0; i < p.data.length; i += 4) {
    const d = Math.max(Math.abs(p.data[i] - q.data[i]), Math.abs(p.data[i + 1] - q.data[i + 1]),
                       Math.abs(p.data[i + 2] - q.data[i + 2]), Math.abs(p.data[i + 3] - q.data[i + 3]));
    if (d > tolerance) {
      differ++;
      out.data.set([255, 0, 0, 255], i);
    } else {
      const v = 255 - Math.round((255 - (q.data[i] + q.data[i + 1] + q.data[i + 2]) / 3) * 0.25);
      out.data.set([v, v, v, 255], i);
    }
  }
  let png = null;
  if (differ > 0) {
    const c = new OffscreenCanvas(x.width, x.height);
    c.getContext('2d').putImageData(out, 0, 0);
    const blob = await c.convertToBlob({ type: 'image/png' });
    const buf = new Uint8Array(await blob.arrayBuffer());
    let s = '';
    for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000));
    png = btoa(s);
  }
  return { same_size: true, before: [x.width, x.height], after: [y.width, y.height], differ, png };
}"""


def pictures(folder: Path) -> set[str]:
    return {p.relative_to(folder).as_posix() for p in folder.rglob("*.png")}


def b64(path: Path) -> str:
    return base64.b64encode(path.read_bytes()).decode("ascii")


def compare(before: Path, after: Path, out: Path, tolerance: int, min_pixels: int) -> dict:
    a, b = pictures(before), pictures(after)
    report = {"changed": [], "same": [], "added": sorted(b - a), "missing": sorted(a - b)}
    if out.exists():
        shutil.rmtree(out)
    (out / "diff").mkdir(parents=True)
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page()
        page.goto("about:blank")
        for name in sorted(a & b):
            seen = page.evaluate(COMPARE_JS, [b64(before / name), b64(after / name), tolerance])
            if seen["same_size"] and seen["differ"] <= min_pixels:
                report["same"].append(name)
                continue
            entry = {"name": name, "before": seen["before"], "after": seen["after"], "differ": seen["differ"]}
            if seen["png"]:
                diff = out / "diff" / name
                diff.parent.mkdir(parents=True, exist_ok=True)
                diff.write_bytes(base64.b64decode(seen["png"]))
                entry["diff"] = "diff/" + name
            report["changed"].append(entry)
        browser.close()
    return report


def sheet(report: dict, before: Path, after: Path, out: Path) -> None:
    def img(path: Path | str) -> str:
        return f'<img src="{html.escape(Path(os.path.relpath(path, out)).as_posix())}" alt="" loading="lazy">'

    rows = []
    for e in report["changed"]:
        what = (f"{e['differ']} pixels differ" if e["differ"] >= 0
                else f"size {e['before'][0]}x{e['before'][1]} became {e['after'][0]}x{e['after'][1]}")
        cells = [img(before / e["name"]), img(after / e["name"])] + ([img(out / e["diff"])] if e.get("diff") else [])
        rows.append(f"<section><h2>{html.escape(e['name'])}</h2><p>{html.escape(what)}</p>"
                    f"<div class=\"row\">{''.join(f'<figure>{c}</figure>' for c in cells)}</div></section>")
    for kind in ("added", "missing"):
        for name in report[kind]:
            side = after if kind == "added" else before
            rows.append(f"<section><h2>{html.escape(name)}</h2><p>{kind}</p><div class=\"row\">"
                        f"<figure>{img(side / name)}</figure></div></section>")
    total = len(report["changed"]) + len(report["added"]) + len(report["missing"])
    head = (f"{len(report['changed'])} changed, {len(report['added'])} added, {len(report['missing'])} missing, "
            f"{len(report['same'])} unchanged")
    (out / "index.html").write_text(
        "<!doctype html><meta charset=\"utf-8\"><title>shots-diff</title>"
        "<style>body{font:14px system-ui,sans-serif;margin:16px}.row{display:flex;gap:12px;align-items:flex-start}"
        "figure{margin:0;flex:1}img{max-width:100%;border:1px solid #888}</style>"
        f"<h1>Screenshots: before, after, differences</h1><p>{html.escape(head)}</p>"
        + ("".join(rows) if total else "<p>Nothing changed.</p>"),
        encoding="utf-8")
    (out / "report.json").write_text(json.dumps(report, indent=1) + "\n", encoding="utf-8")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("before", type=Path)
    parser.add_argument("after", type=Path)
    parser.add_argument("--out", type=Path, required=True, help="where the review sheet goes (emptied first)")
    parser.add_argument("--tolerance", type=int, default=8, help="largest channel difference still counted as equal")
    parser.add_argument("--min-pixels", type=int, default=0, help="a picture with this many differing pixels or fewer is unchanged")
    parser.add_argument("--fail-on-change", action="store_true", help="exit 1 when anything changed, appeared or went missing")
    args = parser.parse_args()
    for folder in (args.before, args.after):
        if not folder.is_dir():
            parser.error(f"{folder} is not a folder")
    report = compare(args.before.resolve(), args.after.resolve(), args.out.resolve(), args.tolerance, args.min_pixels)
    sheet(report, args.before.resolve(), args.after.resolve(), args.out.resolve())
    for e in report["changed"]:
        print(f"CHANGED  {e['name']}  " + (f"{e['differ']} pixels" if e["differ"] >= 0 else f"{e['before']} -> {e['after']}"))
    for kind in ("added", "missing"):
        for name in report[kind]:
            print(f"{kind.upper():8} {name}")
    moved = len(report["changed"]) + len(report["added"]) + len(report["missing"])
    print(f"shots-diff: {moved} of {len(report['same']) + moved} pictures differ; review sheet {args.out / 'index.html'}")
    return 1 if args.fail_on_change and moved else 0


if __name__ == "__main__":
    sys.exit(main())
