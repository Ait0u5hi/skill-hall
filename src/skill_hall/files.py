"""Small file helpers shared by the modules that write records and hash skill folders."""

from __future__ import annotations

import hashlib
import os
import re
import tempfile
from pathlib import Path


def write_text_atomic(path: Path, text: str) -> None:
    """Write text to path whole or not at all: into a private temporary file (mode 0600) beside it, then moved over
    it. The folder must exist. On any failure the temporary file is removed and the error raised."""
    fd, tmp = tempfile.mkstemp(prefix=f".{path.name}.", dir=path.parent)
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as fh:
            fh.write(text)
        os.replace(tmp, path)
    except BaseException:
        if os.path.exists(tmp):
            os.unlink(tmp)
        raise


def file_sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def folder_sha256(folder: Path) -> str:
    """One hash over every file of a skill folder (relative path and content), so a changed script shows. `eval`
    records it and `improve` matches against it, so both must use this one."""
    h = hashlib.sha256()
    for path in sorted(p for p in folder.rglob("*") if p.is_file() and not p.is_symlink()):
        h.update(path.relative_to(folder).as_posix().encode() + b"\0" + path.read_bytes() + b"\0")
    return h.hexdigest()


def plain_name(name: str) -> str:
    """A skill's name made safe as one file or folder name: other characters become _, at most 128 of them."""
    return re.sub(r"[^A-Za-z0-9._-]", "_", name)[:128] or "_"
