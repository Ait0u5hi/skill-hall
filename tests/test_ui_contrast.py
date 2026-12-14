"""ADR 0009, criterion 1: every text pair the page uses meets 4.5:1 and every control border 3:1, in light and dark,
measured from the values the page ships: tokens.css (exported from the design source) holds them, and style.css gives
its own names to them (WCAG 2.2 relative luminance; a translucent background is
blended over both the page and the panel first, and the worse result counts)."""

from __future__ import annotations

import re
import unittest
from pathlib import Path

CSS = Path(__file__).resolve().parents[1] / "src" / "skill_hall" / "web" / "style.css"
TOKENS = CSS.parent / "tokens.css"
COLOR = r"(#[0-9a-fA-F]{6}|rgba?\([^)]*\))"

# Each text colour token, and every background it is drawn on in the stylesheet.
TEXT_ON = {
    "text": ["bg", "panel", "tint", "red-bg", "green-bg", "blue-bg"],
    "text-2": ["bg", "panel", "tint"],
    "muted": ["bg", "panel"],
    "accent": ["bg", "panel", "tint"],
    "accent-strong": ["bg", "panel", "tint"],
    "red": ["red-bg"], "amber": ["amber-bg"], "orange": ["orange-bg"], "purple": ["purple-bg"],
    "blue": ["blue-bg"], "green": ["green-bg"],
}
# Borders that mark a control (fields, selects, buttons, page links) and the focus ring.
# tint: a radio card hovered or chosen on the setup form keeps its border (muted, or accent when chosen).
CONTROL_ON = {"muted": ["bg", "panel", "tint"], "accent": ["bg", "panel", "tint"]}


def block(css: str, selector: str) -> dict[str, str]:
    """{name: value} of the custom properties declared in the first block whose selector is exactly `selector`."""
    m = re.search(r"(?:^|\n|\})\s*" + re.escape(selector) + r"\s*\{([^{}]*)\}", css)
    return dict(re.findall(r"--([\w-]+)\s*:\s*([^;]+);", m.group(1))) if m else {}


def exported() -> dict[str, tuple[str, str]]:
    """The design source's colour tokens as (light, dark): tokens.css's :root block and its [data-theme="dark"] block."""
    text = TOKENS.read_text(encoding="utf-8")
    light, dark = block(text, ":root"), block(text, '[data-theme="dark"]')
    return {n: (light[n].strip(), v.strip()) for n, v in dark.items() if re.fullmatch(COLOR, v.strip())}


def tokens(css: str) -> dict[str, tuple[str, str]]:
    """Every colour the stylesheet can name, as (light, dark): the exported tokens, plus each name its :root block
    gives to one of them with var(--token)."""
    values = exported()
    root = re.search(r":root\s*\{(.*?)\n\}", css, re.S).group(1)
    for name, target in re.findall(r"--([\w-]+):\s*var\(--([\w-]+)\)", root):
        values[name] = values[target]
    return values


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


def worst(values: dict, fg: str, bg: str, scheme: int) -> float:
    """The lowest ratio of fg on bg, with a translucent bg blended over the page and over the panel."""
    bases = [rgba(values[b][scheme]) for b in ("bg", "panel")]
    back = rgba(values[bg][scheme])
    grounds = [over(back, base) for base in bases] if back[3] < 1 else [back]
    front = rgba(values[fg][scheme])
    return min(ratio(over(front, g) if front[3] < 1 else front, g) for g in grounds)


class Contrast(unittest.TestCase):
    def setUp(self) -> None:
        self.css = CSS.read_text(encoding="utf-8")
        self.values = tokens(self.css)

    def test_the_measure_matches_the_numbers_in_adr_0009(self):
        self.assertEqual(round(ratio(rgba("#737373"), rgba("#141414")), 2), 3.89)  # muted as copied, dark: fails
        self.assertEqual(round(ratio(rgba("#8a8a8a"), rgba("#141414")), 2), 5.34)  # muted after the fix
        self.assertEqual(round(ratio(rgba("#737373"), rgba("#ffffff")), 2), 4.74)

    def test_every_text_pair_meets_4_5_to_1_in_light_and_dark(self):
        failures = []
        for fg, grounds in TEXT_ON.items():
            for bg in grounds:
                for scheme, name in ((0, "light"), (1, "dark")):
                    r = worst(self.values, fg, bg, scheme)
                    if r < 4.5:
                        failures.append(f"{fg} on {bg} ({name}): {r:.2f}")
        self.assertEqual(failures, [])

    def test_every_control_border_meets_3_to_1_in_light_and_dark(self):
        failures = []
        for fg, grounds in CONTROL_ON.items():
            for bg in grounds:
                for scheme, name in ((0, "light"), (1, "dark")):
                    r = worst(self.values, fg, bg, scheme)
                    if r < 3:
                        failures.append(f"{fg} on {bg} ({name}): {r:.2f}")
        self.assertEqual(failures, [])
        self.assertRegex(self.css, r"select, input\[type=\"search\"\], button \{[^}]*border: 1px solid var\(--muted\)")

    def test_text_is_drawn_only_in_measured_colours(self):
        used = set(re.findall(r"(?<![-\w])color\s*:\s*var\(--([\w-]+)\)", self.css))
        self.assertTrue(used)
        self.assertEqual(used - set(TEXT_ON), set(), "a text colour that no pair measures")
        for decorative in ("line", "border"):
            self.assertNotIn(decorative, used, f"--{decorative} carries no meaning and is never text")

    def test_every_colour_is_given_for_both_schemes(self):
        root = re.search(r":root\s*\{(.*?)\n\}", self.css, re.S).group(1)
        self.assertNotRegex(root, r"#[0-9a-fA-F]{3,8}\b|rgba?\(|light-dark", "a literal colour: it belongs in the design source")
        for name, target in re.findall(r"--([\w-]+):\s*var\(--([\w-]+)\)", root):
            self.assertIn(target, self.values, f"--{name} names --{target}, which tokens.css does not hold")
        for needed in {"bg", "panel", "tint", *TEXT_ON, *(b for bs in TEXT_ON.values() for b in bs)}:
            self.assertIn(needed, self.values)

    def test_no_colour_literal_outside_the_exported_tokens(self):
        for sheet in ("style.css", "signin.css"):
            css = re.sub(r"/\*.*?\*/", "", (CSS.parent / sheet).read_text(encoding="utf-8"), flags=re.S)
            found = re.findall(r"#[0-9a-fA-F]{3,8}\b|light-dark\(|rgba?\((?!0, 0, 0,)", css)
            self.assertEqual(found, [], f"{sheet}: colours come from tokens.css (shadows of black excepted)")

    def test_rules_drawn_on_shaded_rows_use_a_colour_measured_there(self):
        # Text the accessibility check in the end-to-end run cannot see (generated ::before content) or that sits on
        # a shaded row: the colour each rule uses must pass on every background named here.
        drawn_on = {
            ".lines > span::before": ["panel", "tint"],
            ".diff .meta": ["panel"],
            ".diff .hunk": ["blue-bg"],
            '.nav a[aria-current="page"]': ["tint"],
            '.settings-nav a[aria-current="page"]': ["tint"],
            ".banner.info": ["tint"],
            ".measures td:nth-child(2)": ["panel"],
        }
        for selector, grounds in drawn_on.items():
            rule = re.search(re.escape(selector) + r"\s*\{([^}]*)\}", self.css)
            self.assertIsNotNone(rule, selector)
            colour = re.search(r"(?<![-\w])color\s*:\s*var\(--([\w-]+)\)", rule.group(1)).group(1)
            for bg in grounds:
                for scheme in (0, 1):
                    self.assertGreaterEqual(worst(self.values, colour, bg, scheme), 4.5, f"{selector} on {bg}")

    def test_the_sign_in_page_measures_its_own_pairs(self):
        # signin.css names the tokens it uses as style.css does; its primary button draws --bg on --accent, its error
        # --red on --panel.
        css = (CSS.parent / "signin.css").read_text(encoding="utf-8")
        values = tokens(css)
        for name in values:
            self.assertEqual(values[name], self.values[name], f"signin.css --{name} differs from style.css")
        html = (CSS.parent / "signin.html").read_text(encoding="utf-8")
        self.assertLess(html.index('href="/tokens.css"'), html.index('href="/signin.css"'))
        button = re.search(r"\nbutton\s*\{([^}]*)\}", css).group(1)
        self.assertIn("background: var(--accent)", button)
        self.assertIn("color: var(--bg)", button)
        for fg, bg in (("bg", "accent"), ("red", "panel"), ("text-2", "panel"), ("text", "panel")):
            for scheme in (0, 1):
                self.assertGreaterEqual(ratio(rgba(values[fg][scheme]), rgba(values[bg][scheme])), 4.5, f"{fg} on {bg}")

    def test_a_failing_pair_would_be_reported(self):
        planted = dict(self.values, muted=("#737373", "#737373"))
        self.assertLess(worst(planted, "muted", "panel", 1), 4.5)


if __name__ == "__main__":
    unittest.main()


class StylesheetShapeTest(unittest.TestCase):
    """An unclosed block swallows every rule after it into one media query, so a desktop page loses its styling while
    a phone looks right; every block the stylesheet opens is closed, and no rule sits at depth below zero."""

    def test_every_block_is_closed(self):
        css = re.sub(r"/\*.*?\*/", "", CSS.read_text(encoding="utf-8"), flags=re.S)
        depth = 0
        for n, line in enumerate(css.split("\n"), 1):
            for ch in line:
                depth += {"{": 1, "}": -1}.get(ch, 0)
                self.assertGreaterEqual(depth, 0, f"style.css: a closing brace with nothing open, line {n}")
        self.assertEqual(depth, 0, "style.css: a block is left open")

    def test_media_queries_hold_only_rules(self):
        # A media query opened at the top level must close before the next top-level section comment.
        css = CSS.read_text(encoding="utf-8")
        depth = 0
        for n, line in enumerate(css.split("\n"), 1):
            if line.startswith("/* ----------"):
                self.assertEqual(depth, 0, f"style.css: section at line {n} starts inside an open block")
            code = re.sub(r"/\*.*?\*/", "", line)
            depth += code.count("{") - code.count("}")
