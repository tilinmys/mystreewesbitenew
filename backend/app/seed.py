"""Load the committed seed records (backend/seeds/*.json) into the database.

Insert-only and idempotent: a record whose key already exists is left alone,
so re-running never overwrites an edit made through the admin API. O(n): the
existing keys are read once into a set, then each seed record is checked
against it in O(1).

  python -m app.seed            # from backend/

The seed files are generated from the website's committed content:

  cd frontend && node scripts/export-content-seeds.mjs
"""

from __future__ import annotations

import json
import logging
from pathlib import Path
from typing import Any

from sqlalchemy.orm import Session

from . import schemas
from .repositories import DoctorRepo, FaqTopicRepo, PackageRepo

log = logging.getLogger("mystree.seed")


def _read(path: Path) -> list[dict[str, Any]]:
    if not path.exists():
        log.info("no seed file at %s", path)
        return []
    data = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(data, list):
        raise ValueError(f"{path} must hold a JSON array")
    return data


def seed_database(session: Session, seeds_dir: Path) -> dict[str, int]:
    """Insert missing seed records. Returns how many of each were added."""
    added = {"doctors": 0, "packages": 0, "faq_topics": 0}

    doctors = DoctorRepo(session)
    have = doctors.existing_keys()
    for record in _read(seeds_dir / "doctors.json"):
        if record["slug"] not in have:
            doctors.create(schemas.DoctorCreate.model_validate(record))
            added["doctors"] += 1

    packages = PackageRepo(session)
    have = packages.existing_keys()
    for record in _read(seeds_dir / "packages.json"):
        if record["slug"] not in have:
            packages.create(schemas.CarePackageCreate.model_validate(record))
            added["packages"] += 1

    topics = FaqTopicRepo(session)
    have = topics.existing_keys()
    for record in _read(seeds_dir / "faq_topics.json"):
        if record["id"] not in have:
            topics.create(schemas.FaqTopicCreate.model_validate(record))
            added["faq_topics"] += 1

    return added


if __name__ == "__main__":  # pragma: no cover - CLI
    from .config import get_settings
    from .db import Base, make_engine, make_session_factory

    logging.basicConfig(level=logging.INFO)
    settings = get_settings()
    engine = make_engine(settings.database_url)
    Base.metadata.create_all(engine)
    with make_session_factory(engine)() as session, session.begin():
        print(seed_database(session, settings.seeds_dir))
