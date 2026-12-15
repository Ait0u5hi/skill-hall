"""ADR 0009, criterion 1: every text pair the page uses meets 4.5:1 and every control border 3:1, in light and dark,
measured from the role values in the exported theme the page ships (ui/src/design/theme.css; WCAG 2.2 relative
luminance; a translucent background is blended over both the page and the panel first, and the worse result counts).
The end-to-end run's axe pass measures the drawn page as well; this one fails before a build, and it covers the
sign-in page, which repeats the theme's values in signin.css."""

from __future__ import annotations

import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
THEME = ROOT / "ui" / "src" / "design" / "theme.css"
INDEX_CSS = ROOT / "ui" / "src" / "index.css"
SIGNIN = ROOT / "src" / "skill_hall" / "web" / "signin.css"
COLOR = r"(#[0-9a-fA-F]{6}|rgba?\([^)]*\))"
STATUS = ("red", "amber", "orange", "purple", "blue", "green")

# Each text role and every background the page draws it on (shadcn's names in brackets): ink (foreground) and
# secondary (muted-foreground) on the page, a card, a muted chip (hairline) and the tint; the accent as link text; the
# panel or ground as text on the accent (primary-foreground); each status colour on its own wash and on a card.
TEXT_ON = {
    "ink": ["ground", "panel", "hairline", "tint"],
    "secondary": ["ground", "panel", "hairline"],
    "accent": ["ground", "panel"],
    **{f"s-{s}": [f"s-{s}-bg", "panel", "ground"] for s in STATUS},
}
ON_ACCENT = {"light": "panel", "dark": "ground"}  # primary-foreground, as the theme sets it per scheme
# Borders that mark a control (fields, the picker chips) and the focus ring.
CONTROL_ON = {"rule": ["ground", "panel"], "accent": ["ground", "panel"]}


def block(css: str, selector: str) -> str:
    return re.search(re.escape(selector) + r"\s*\{(.*?)\n\}", css, re.S).group(1)


def roles(css: str) -> dict[str, dict[str, str]]:
    """{scheme: {role: value}} from the theme's :root (light) and .dark blocks."""
    out = {}
    for scheme, selector in (("light", ":root"), ("dark", ".dark")):
        out[scheme] = {m.group(1): m.group(2) for m in re.finditer(rf"--wb-([\w-]+):\s*{COLOR};", block(css, selector))}
    return out


def rgba(value: str) -> tuple[float, float, float, float]:
    if value.startswith("#"):
        return (int(value[1:3], 16), int(value[3:5], 16), int(value[5:7], 16), 1.0)
    parts = [p.strip() for p in value[value.index("(") + 1:-1].split(",")]
    return (float(parts[0]), float(parts[1]), float(parts[2]), float(parts[3]) if len(parts) > 3 else 1.0)


def over(top: tuple, base: tuple) -> tuple:
    a = top[3]
    return tuple(top[i] * a + base[i] * (1 - a) for i in range(3)) + (1.0,)


def luminance(c: tuple) -> float:
    def channel(v: float) -> float:
        v = v / 255
        return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    return 0.2126 * channel(c[0]) + 0.7152 * channel(c[1]) + 0.0722 * channel(c[2])


def ratio(fg: tuple, bg: tuple) -> float:
    hi, lo = sorted((luminance(fg), luminance(bg)), reverse=True)
    return (hi + 0.05) / (lo + 0.05)


def worst(values: dict, fg: str, bg: str) -> float:
    """The lowest ratio of fg on bg, with a translucent bg blended over the page and over the panel."""
    bases = [rgba(values[b]) for b in ("ground", "panel")]
    back = rgba(values[bg])
    grounds = [over(back, base) for base in bases] if back[3] < 1 else [back]
    front = rgba(values[fg])
    return min(ratio(over(front, g) if front[3] < 1 else front, g) for g in grounds)


class Contrast(unittest.TestCase):
    def setUp(self) -> None:
        self.css = THEME.read_text(encoding="utf-8")
        self.values = roles(self.css)

    def test_the_measure_matches_the_numbers_in_adr_0009(self):
        self.assertEqual(round(ratio(rgba("#737373"), rgba("#141414")), 2), 3.89)  # muted as copied, dark: fails
        self.assertEqual(round(ratio(rgba("#8a8a8a"), rgba("#141414")), 2), 5.34)  # muted after the fix
        self.assertEqual(round(ratio(rgba("#737373"), rgba("#ffffff")), 2), 4.74)

    def test_every_text_pair_meets_4_5_to_1_in_light_and_dark(self):
        failures = []
        for scheme, values in self.values.items():
            pairs = [(fg, bg) for fg, grounds in TEXT_ON.items() for bg in grounds] + [(ON_ACCENT[scheme], "accent")]
            for fg, bg in pairs:
                r = worst(values, fg, bg)
                if r < 4.5:
                    failures.append(f"{fg} on {bg} ({scheme}): {r:.2f}")
        self.assertEqual(failures, [])

    def test_every_control_border_meets_3_to_1_in_light_and_dark(self):
        failures = []
        for scheme, values in self.values.items():
            for fg, grounds in CONTROL_ON.items():
                for bg in grounds:
                    r = worst(values, fg, bg)
                    if r < 3:
                        failures.append(f"{fg} on {bg} ({scheme}): {r:.2f}")
        self.assertEqual(failures, [])

    def test_the_theme_names_what_it_is_measured_by(self):
        # The shadcn names the page draws with point at the roles measured above, in both schemes.
        for selector in (":root", ".dark"):
            b = block(self.css, selector)
            for name, role in (("foreground", "ink"), ("muted-foreground", "secondary"), ("primary", "accent"),
                               ("background", "ground"), ("card", "panel"), ("muted", "hairline"), ("input", "rule"),
                               ("ring", "accent")):
                self.assertRegex(b, rf"\n\s*--{name}: var\(--wb-{role}\);", f"{selector} --{name}")
        self.assertRegex(block(self.css, ":root"), r"--primary-foreground: var\(--wb-panel\);")
        self.assertRegex(block(self.css, ".dark"), r"--primary-foreground: var\(--wb-ground\);")

    def test_the_verdict_colours_are_status_roles(self):
        # The verdict colours index.css adds are the status pairs measured above, never a colour of their own.
        css = INDEX_CSS.read_text(encoding="utf-8")
        for verdict, status in (("helps", "green"), ("hurts", "red"), ("caution", "amber")):
            self.assertRegex(css, rf"--color-{verdict}: var\(--wb-s-{status}\);")
            self.assertRegex(css, rf"--color-{verdict}-bg: var\(--wb-s-{status}-bg\);")
        self.assertNotRegex(re.sub(r"/\*.*?\*/", "", css, flags=re.S), r"#[0-9a-fA-F]{3,8}\b|rgba?\(", "a literal colour in index.css")

    def test_the_sign_in_page_measures_its_own_pairs(self):
        # signin.css repeats the theme's values; its primary button draws --bg on --accent, its error --red on --panel.
        css = SIGNIN.read_text(encoding="utf-8")
        mine = {m.group(1): (m.group(2), m.group(3))
                for m in re.finditer(rf"--([\w-]+):\s*light-dark\(\s*{COLOR}\s*,\s*{COLOR}\s*\)", block(css, ":root"))}
        same = {"bg": "ground", "panel": "panel", "border": "panelborder", "text": "ink", "text-2": "secondary",
                "muted": "muted", "accent": "accent", "accent-strong": "bright", "red": "s-red"}
        self.assertEqual(set(mine), set(same))
        for name, role in same.items():
            self.assertEqual(mine[name], (self.values["light"][role], self.values["dark"][role]), f"signin.css --{name}")
        button = re.search(r"\nbutton\s*\{([^}]*)\}", css).group(1)
        self.assertIn("background: var(--accent)", button)
        self.assertIn("color: var(--bg)", button)
        for fg, bg in (("bg", "accent"), ("red", "panel"), ("text-2", "panel"), ("text", "panel")):
            for i in (0, 1):
                self.assertGreaterEqual(ratio(rgba(mine[fg][i]), rgba(mine[bg][i])), 4.5, f"{fg} on {bg}")

    def test_a_failing_pair_would_be_reported(self):
        planted = dict(self.values["dark"], secondary="#3a3a3a")
        self.assertLess(worst(planted, "secondary", "panel"), 4.5)


if __name__ == "__main__":
    unittest.main()
