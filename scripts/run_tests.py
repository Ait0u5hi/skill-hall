"""Run every tests/test_*.py module in its own process, several at once.

`make test` runs this. One `unittest discover` ran the modules one after another,
about 5 minutes in CI, and most of it was a few slow modules (test_eval alone about
2 minutes). Here each module is its own `python -m unittest` process, the slowest
known modules start first, and up to one per CPU run at a time, so the run takes
about as long as its slowest module.

A module's output is printed whole when it finishes, never interleaved. The exit
code is non-zero when any module fails, errors or is not found, and when no module
is found at all.

    python scripts/run_tests.py [-j N] [module ...]
"""
import argparse
import os
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TESTS = ROOT / "tests"

# Start these first: measured slowest in CI (seconds, 2026-12-19). A module not
# named here starts after them, in name order.
SLOW_FIRST = ["test_eval", "test_library", "test_ui_published_paths", "test_ui_network",
              "test_catalog_edges", "test_usage", "test_improve", "test_catalog"]


def modules(names):
    found = sorted(p.stem for p in TESTS.glob("test_*.py"))
    if names:
        missing = [n for n in names if n not in found]
        if missing:
            sys.exit(f"run_tests: no such test module: {', '.join(missing)}")
        found = names
    rank = {name: i for i, name in enumerate(SLOW_FIRST)}
    return sorted(found, key=lambda n: (rank.get(n, len(rank)), n))


def run(module):
    started = time.monotonic()
    proc = subprocess.run(
        [sys.executable, "-m", "unittest", "discover", "-s", str(TESTS), "-p", f"{module}.py", "-v"],
        cwd=ROOT, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    return module, proc.returncode, proc.stdout, time.monotonic() - started


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("-j", "--jobs", type=int, default=os.cpu_count() or 1,
                    help="modules at once (default: one per CPU)")
    ap.add_argument("modules", nargs="*", help="module names, e.g. test_eval (default: all)")
    args = ap.parse_args(argv)
    todo = modules(args.modules)
    if not todo:
        print("run_tests: no test modules found under tests/; a run that tests nothing does not pass")
        return 1
    started = time.monotonic()
    failed = []
    with ThreadPoolExecutor(max_workers=max(1, args.jobs)) as pool:
        futures = [pool.submit(run, m) for m in todo]
        for fut in as_completed(futures):
            module, code, out, took = fut.result()
            print(f"===== {module} ({took:.1f}s, {'ok' if code == 0 else f'FAILED, exit {code}'})")
            print(out.rstrip(), flush=True)
            if code != 0:
                failed.append(module)
    took = time.monotonic() - started
    if failed:
        print(f"run_tests: {len(failed)} of {len(todo)} modules failed in {took:.0f}s: {', '.join(sorted(failed))}")
        return 1
    print(f"run_tests: all {len(todo)} modules passed in {took:.0f}s ({args.jobs} at once)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
