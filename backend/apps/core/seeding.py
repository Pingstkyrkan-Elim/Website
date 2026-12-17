"""Seed media files that ship with the code.

``backend/media/`` is not in git, so images referenced by data migrations
(e.g. the team photos seeded in 0018) must be copied into MEDIA_ROOT on each
installation. Files live in ``apps/core/seed_media/`` mirroring their path
inside MEDIA_ROOT.
"""

from pathlib import Path

from django.core.files import File
from django.core.files.storage import default_storage

SEED_MEDIA_DIR = Path(__file__).resolve().parent / "seed_media"


def copy_seed_media(storage=default_storage, source_dir=SEED_MEDIA_DIR):
    """Copy every seed file into ``storage`` unless that path already exists.

    Existing files are never overwritten, so photos replaced via the admin are
    kept. Returns the list of storage paths that were copied.
    """
    copied = []
    for path in sorted(source_dir.rglob("*")):
        if not path.is_file() or path.name.startswith("."):
            continue
        name = path.relative_to(source_dir).as_posix()
        if storage.exists(name):
            continue
        with path.open("rb") as fh:
            saved = storage.save(name, File(fh))
        copied.append(saved)
    return copied
