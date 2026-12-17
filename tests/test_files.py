"""The shared file helpers (files.py): whole-or-nothing writes, the folder hash, plain record names."""

import os
import stat
import tempfile
import unittest
from pathlib import Path
from unittest import mock

from skill_hall.files import file_sha256, folder_sha256, plain_name, write_text_atomic


class WriteTextAtomicTest(unittest.TestCase):
    def test_writes_private_file_and_replaces(self):
        with tempfile.TemporaryDirectory() as tmp:
            target = Path(tmp) / "out.json"
            target.write_text("old", encoding="utf-8")
            write_text_atomic(target, "new\n")
            self.assertEqual(target.read_text(encoding="utf-8"), "new\n")
            self.assertEqual(stat.S_IMODE(target.stat().st_mode), 0o600)
            self.assertEqual(os.listdir(tmp), ["out.json"])

    def test_failure_leaves_old_file_and_no_temporary(self):
        with tempfile.TemporaryDirectory() as tmp:
            target = Path(tmp) / "out.json"
            target.write_text("old", encoding="utf-8")
            with mock.patch("skill_hall.files.os.replace", side_effect=OSError("disk")):
                with self.assertRaises(OSError):
                    write_text_atomic(target, "new")
            self.assertEqual(target.read_text(encoding="utf-8"), "old")
            self.assertEqual(os.listdir(tmp), ["out.json"])


class HashTest(unittest.TestCase):
    def test_folder_hash_follows_names_and_content(self):
        with tempfile.TemporaryDirectory() as tmp:
            folder = Path(tmp)
            (folder / "SKILL.md").write_text("a", encoding="utf-8")
            first = folder_sha256(folder)
            (folder / "scripts").mkdir()
            (folder / "scripts" / "run.sh").write_text("b", encoding="utf-8")
            second = folder_sha256(folder)
            self.assertNotEqual(first, second)
            (folder / "scripts" / "run.sh").write_text("c", encoding="utf-8")
            self.assertNotEqual(second, folder_sha256(folder))
            self.assertEqual(len(file_sha256(folder / "SKILL.md")), 64)

    def test_plain_name(self):
        self.assertEqual(plain_name("alpha-1.2_x"), "alpha-1.2_x")
        self.assertEqual(plain_name("a b/c"), "a_b_c")
        self.assertEqual(plain_name(""), "_")
        self.assertEqual(len(plain_name("x" * 300)), 128)


if __name__ == "__main__":
    unittest.main()
