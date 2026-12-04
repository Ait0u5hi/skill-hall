"""Self-tests for scripts/check_adrs.py: a good record passes, each planted fault fails by name."""
from __future__ import annotations

import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
CHECK = REPO / "scripts" / "check_adrs.py"

GOOD = """# ADR 0001: Example

## Status

Accepted.

## Context

Why a choice is needed.

## Criteria

1. Safety.
2. Upkeep.

## Options

- **A. First option.**
- **B. Second option.**

| Criterion | A | B |
|---|---|---|
| 1. Safety | Meets | Fails |
| 2. Upkeep | Partly | Meets |

## Decision

A, because it is safer.

## What would change this

A safety finding against A.
"""


class CheckAdrsTests(unittest.TestCase):
    def setUp(self) -> None:
        self._tmp = tempfile.TemporaryDirectory()
        self.folder = Path(self._tmp.name)

    def tearDown(self) -> None:
        self._tmp.cleanup()

    def check(self, text: str) -> subprocess.CompletedProcess:
        (self.folder / "0001-example.md").write_text(text)
        return subprocess.run(
            [sys.executable, str(CHECK), str(self.folder)], capture_output=True, text=True
        )

    def assertFinding(self, result: subprocess.CompletedProcess, code: str) -> None:
        self.assertEqual(result.returncode, 1, result.stdout + result.stderr)
        self.assertIn(f"FAIL {code} ", result.stdout)

    def test_good_record_passes(self):
        result = self.check(GOOD)
        self.assertEqual(result.returncode, 0, result.stdout)
        self.assertIn("PASS adr-check: 1 record(s)", result.stdout)

    def test_missing_criteria_section_fails(self):
        start = GOOD.index("## Criteria")
        self.assertFinding(self.check(GOOD[:start] + GOOD[GOOD.index("## Options"):]), "ADR-SECTION")

    def test_each_required_section_is_needed(self):
        for name in ("Status", "Context", "Criteria", "Options", "Decision", "What would change this"):
            with self.subTest(section=name):
                text = GOOD.replace(f"## {name}\n", "## Something else\n")
                self.assertFinding(self.check(text), "ADR-SECTION")

    def test_empty_section_fails(self):
        text = GOOD.replace("Accepted.\n", "")
        self.assertFinding(self.check(text), "ADR-SECTION")

    def test_criteria_without_numbered_items_fails(self):
        text = GOOD.replace("1. Safety.\n2. Upkeep.\n", "Safety and upkeep.\n")
        self.assertFinding(self.check(text), "ADR-CRITERIA")

    def test_one_option_only_fails(self):
        text = GOOD.replace("| Criterion | A | B |\n|---|---|---|\n| 1. Safety | Meets | Fails |\n"
                            "| 2. Upkeep | Partly | Meets |\n",
                            "| Criterion | A |\n|---|---|\n| 1. Safety | Meets |\n| 2. Upkeep | Partly |\n")
        self.assertFinding(self.check(text), "ADR-OPTIONS")

    def test_options_without_a_table_fails(self):
        text = GOOD.replace("| Criterion | A | B |\n|---|---|---|\n| 1. Safety | Meets | Fails |\n"
                            "| 2. Upkeep | Partly | Meets |\n", "A is better.\n")
        self.assertFinding(self.check(text), "ADR-OPTIONS")

    def test_a_criterion_left_unjudged_fails(self):
        text = GOOD.replace("| 2. Upkeep | Partly | Meets |\n", "")
        self.assertFinding(self.check(text), "ADR-JUDGED")

    def test_an_empty_cell_fails(self):
        text = GOOD.replace("| 2. Upkeep | Partly | Meets |", "| 2. Upkeep | Partly |  |")
        self.assertFinding(self.check(text), "ADR-JUDGED")

    def test_convenience_reason_in_decision_fails(self):
        for phrase in ("not installed", "no build step", "already in node_modules"):
            with self.subTest(phrase=phrase):
                text = GOOD.replace("A, because it is safer.", f"A, because B is {phrase}.")
                self.assertFinding(self.check(text), "ADR-CONVENIENCE")

    def test_convenience_words_outside_decision_pass(self):
        text = GOOD.replace("Why a choice is needed.", "The rule: 'not installed' is never a reason.")
        self.assertEqual(self.check(text).returncode, 0)

    def test_heading_inside_a_code_block_is_not_a_section(self):
        text = GOOD.replace("Why a choice is needed.", "```\n## Decision\n```")
        self.assertEqual(self.check(text).returncode, 0)
        text = GOOD.replace("## Decision\n\nA, because it is safer.\n", "```\n## Decision\n```\n")
        self.assertFinding(self.check(text), "ADR-SECTION")

    def test_empty_folder_fails(self):
        result = subprocess.run([sys.executable, str(CHECK), str(self.folder)], capture_output=True, text=True)
        self.assertEqual(result.returncode, 1)
        self.assertIn("FAIL ADR-NONE", result.stdout)

    def variant(self, old: str, new: str) -> str:
        self.assertIn(old, GOOD)
        return GOOD.replace(old, new)

    # Bad records the first version passed (adversarial round 1): each must fail by name.
    def test_convenience_phrase_wrapped_across_lines_fails(self):
        text = self.variant("A, because it is safer.", "A, because B is not\ninstalled here.")
        self.assertFinding(self.check(text), "ADR-CONVENIENCE")

    def test_convenience_phrase_in_other_markup_fails(self):
        for phrase in ("**not** installed", "not-installed", "not\u00a0installed", "not  installed",
                       "no build-step", "isn't installed", "already in `node_modules`"):
            with self.subTest(phrase=phrase):
                text = self.variant("A, because it is safer.", f"A, because B is {phrase}.")
                self.assertFinding(self.check(text), "ADR-CONVENIENCE")

    def test_a_criterion_judged_twice_and_another_never_fails(self):
        text = self.variant("| 2. Upkeep | Partly | Meets |", "| 1. Safety | Partly | Meets |")
        self.assertFinding(self.check(text), "ADR-JUDGED")

    def test_a_row_that_names_no_criterion_fails(self):
        self.assertFinding(self.check(self.variant("| 2. Upkeep | Partly | Meets |", "| Cost | Partly | Meets |")), "ADR-JUDGED")

    def test_placeholder_cells_fail(self):
        for cell in ("-", "?", "&nbsp;", "<!-- -->", "TBD"):
            with self.subTest(cell=cell):
                text = self.variant("| 2. Upkeep | Partly | Meets |", f"| 2. Upkeep | Partly | {cell} |")
                self.assertFinding(self.check(text), "ADR-JUDGED")

    def test_a_table_that_judges_no_numbered_criterion_fails(self):
        table = "| Option | Vendor | Price |\n|---|---|---|\n| A | X | 1 |\n| B | Y | 2 |"
        self.assertFinding(self.check(self.variant("| Criterion | A | B |\n|---|---|---|\n| 1. Safety | Meets | Fails |\n| 2. Upkeep | Partly | Meets |", table)), "ADR-OPTIONS")

    def test_one_option_named_twice_fails(self):
        self.assertFinding(self.check(self.variant("| Criterion | A | B |", "| Criterion | A | A |")), "ADR-OPTIONS")

    def test_placeholder_sections_fail(self):
        for old, new in (("A, because it is safer.", "TBD"), ("Why a choice is needed.", "<!-- to do -->")):
            with self.subTest(new=new):
                self.assertFinding(self.check(self.variant(old, new)), "ADR-SECTION")

    def test_a_record_inside_a_tilde_fence_or_a_comment_fails(self):
        for wrapped in ("~~~\n" + GOOD + "~~~\n", "<!--\n" + GOOD + "-->\n"):
            with self.subTest(start=wrapped[:4]):
                self.assertFinding(self.check(wrapped), "ADR-SECTION")

    def test_a_duplicate_section_fails(self):
        self.assertFinding(self.check(GOOD + "\n## Decision\n\nB after all.\n"), "ADR-DUPLICATE")

    def test_a_record_with_a_wrong_file_name_fails(self):
        for name in ("001-bad.md", "0002_bad.md", "ADR-0003-bad.md", "0004-bad.MD", "0005-bad.markdown"):
            with self.subTest(name=name):
                (self.folder / name).write_text(GOOD)
                try:
                    self.assertFinding(self.check(GOOD), "ADR-NAME")
                finally:
                    (self.folder / name).unlink()

    # Good records the first version refused: each must pass.
    def test_heading_variants_pass(self):
        for old, new in (("## Criteria", "## criteria"), ("## Criteria", "## Criteria:"),
                         ("## Decision", "## Decision (proposed)"), ("## Options", "## Options ##")):
            with self.subTest(new=new):
                result = self.check(self.variant(old, new))
                self.assertEqual(result.returncode, 0, result.stdout)

    def test_a_table_without_outer_pipes_passes(self):
        table = "Criterion | A | B\n---|---|---\n1. Safety | Meets | Fails\n2. Upkeep | Partly | Meets"
        result = self.check(self.variant("| Criterion | A | B |\n|---|---|---|\n| 1. Safety | Meets | Fails |\n| 2. Upkeep | Partly | Meets |", table))
        self.assertEqual(result.returncode, 0, result.stdout)

    def test_a_line_starting_with_a_number_counts_as_a_criterion(self):
        # Strict on purpose (review round 2): counting only an unbroken run let "1., 3." pass with one row.
        text = self.variant("2. Upkeep.", "2. Upkeep: how many\n10. dependencies it brings.")
        self.assertFinding(self.check(text), "ADR-JUDGED")

    # Round 2: more bad records that must fail by name.
    def test_placeholder_section_variants_fail(self):
        for old, new in (("A, because it is safer.", "TBD."), ("A, because it is safer.", "To be decided."),
                         ("A, because it is safer.", "TODO: write this"), ("A, because it is safer.", "Pending"),
                         ("A safety finding against A.", "None"), ("Accepted.", "\u2014")):
            with self.subTest(new=new):
                self.assertFinding(self.check(self.variant(old, new)), "ADR-SECTION")

    def test_placeholder_cell_variants_fail(self):
        for cell in ("\u2014", "---", "??", "N/A.", "tbd.", "none"):
            with self.subTest(cell=cell):
                text = self.variant("| 2. Upkeep | Partly | Meets |", f"| 2. Upkeep | Partly | {cell} |")
                self.assertFinding(self.check(text), "ADR-JUDGED")

    def test_every_numbered_criterion_needs_a_row(self):
        for criteria in ("1. Safety.\n3. Upkeep.", "1. Safety.\n1. Upkeep.\n1. Cost."):
            with self.subTest(criteria=criteria):
                text = self.variant("1. Safety.\n2. Upkeep.", criteria).replace("| 2. Upkeep | Partly | Meets |\n", "")
                self.assertFinding(self.check(text), "ADR-JUDGED")

    def test_a_decoy_table_does_not_hide_the_judging_table(self):
        decoy = "| Criterion | Weight | Note |\n|---|---|---|\n| 1. Safety | High | x |\n| 2. Upkeep | Low | y |\n\n"
        text = self.variant("| Criterion | A | B |", decoy + "| Criterion | A | B |")
        text = text.replace("| 2. Upkeep | Partly | Meets |", "| 2. Upkeep | Partly |  |")
        self.assertFinding(self.check(text), "ADR-JUDGED")

    def test_a_table_inside_a_fence_is_not_a_judging_table(self):
        table = "| Criterion | A | B |\n|---|---|---|\n| 1. Safety | Meets | Fails |\n| 2. Upkeep | Partly | Meets |"
        self.assertFinding(self.check(self.variant(table, "```\n" + table + "\n```")), "ADR-OPTIONS")

    def test_more_convenience_splits_fail(self):
        for phrase in ("not [installed](https://example.invalid)", "<b>not</b> installed", "not<br>installed",
                       "not&#32;installed", "not\u200b installed", "not yet installed", "wasn't installed",
                       "not currently installed"):
            with self.subTest(phrase=phrase):
                text = self.variant("A, because it is safer.", f"A, because B is {phrase}.")
                self.assertFinding(self.check(text), "ADR-CONVENIENCE")

    def test_a_convenience_reason_in_a_rationale_section_fails(self):
        text = GOOD.replace("## What would change this", "## Rationale\n\nB is not installed.\n\n## What would change this")
        self.assertFinding(self.check(text), "ADR-CONVENIENCE")

    def test_an_unclosed_comment_hides_the_rest(self):
        self.assertFinding(self.check("<!--\n" + GOOD), "ADR-SECTION")

    def test_records_the_checker_would_skip_fail(self):
        for name in ("drafts/0002-bad.md", "0003-bad.mdx", "0004-bad.txt", "0005-bad.rst"):
            with self.subTest(name=name):
                path = self.folder / name
                path.parent.mkdir(exist_ok=True)
                path.write_text(GOOD)
                try:
                    self.assertFinding(self.check(GOOD), "ADR-NAME")
                finally:
                    path.unlink()

    # Round 2: good records that must pass.
    def test_lazy_numbering_and_more_heading_forms_pass(self):
        for old, new in (("1. Safety.\n2. Upkeep.", "1. Safety.\n1. Upkeep."), ("## Decision", "## **Decision**"),
                         ("## Criteria", "## 3. Criteria"), ("|---|---|---|", "|-|-|-|"),
                         ("A, because it is safer.", "A, because it is safer; it copies the skills already installed.")):
            with self.subTest(new=new):
                result = self.check(self.variant(old, new))
                self.assertEqual(result.returncode, 0, result.stdout)

    def test_a_template_next_to_the_records_passes(self):
        (self.folder / "template.md").write_text("# ADR NNNN: title\n")
        result = self.check(GOOD)
        self.assertEqual(result.returncode, 0, result.stdout)

    def test_inline_triple_backticks_do_not_open_a_fence(self):
        result = self.check(self.variant("Why a choice is needed.", "```code``` is inline here."))
        self.assertEqual(result.returncode, 0, result.stdout)

    def test_the_repository_records_pass(self):
        result = subprocess.run([sys.executable, str(CHECK), str(REPO / "docs" / "adr")],
                                capture_output=True, text=True)
        self.assertEqual(result.returncode, 0, result.stdout)


if __name__ == "__main__":
    unittest.main()
