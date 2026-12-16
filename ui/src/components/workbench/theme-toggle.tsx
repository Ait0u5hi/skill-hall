// @wb-kit name=wb-theme-toggle title="Theme toggle" deps=lucide-react ui=switch kit=wb-log
import { useEffect, useState } from "react";
import { Moon } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { logAction } from "./log";

const KEY = "wb-theme";
// shadcn's Radix switch is 32x18 with no hit area around it (the Base UI one has one): reach 24 px tall either way.
const HIT = "relative after:absolute after:-inset-1 after:content-['']";

function initial(): boolean {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved) return saved === "dark";
  } catch { /* storage can be blocked */ }
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches;
}

/** Applies the saved or system theme to <html> now. AppShell calls it, so dark mode holds on a phone too, where the
 *  toggle sits in the closed sidebar sheet and never mounts (the bake-off's Dyad arm found it, 2026-12-16). */
export function applySavedTheme() {
  if (typeof document !== "undefined") document.documentElement.classList.toggle("dark", initial());
}

/** Toggles the `dark` class on <html> (what shadcn and theme.css read), remembers it, and logs the change. */
export function ThemeToggle() {
  const [dark, setDark] = useState(initial);
  useEffect(() => { document.documentElement.classList.toggle("dark", dark); }, [dark]);
  return (
    <label className="flex items-center gap-2 text-sm text-muted-foreground">
      <Moon className="size-4" aria-hidden />
      <span className="sr-only">Dark mode</span>
      <Switch
        className={HIT}
        checked={dark}
        onCheckedChange={(v) => {
          setDark(v);
          try { localStorage.setItem(KEY, v ? "dark" : "light"); } catch { /* ignore */ }
          logAction("theme.toggle", { dark: v });
        }}
      />
    </label>
  );
}
