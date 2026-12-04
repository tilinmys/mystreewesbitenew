"""Data access. The only module that talks to the database.

Complexity rules this file keeps (n = rows in the table being touched):

  - Reads are ONE query each, sorted by the database (indexed sort_order).
    FAQ entries come with their topics in one extra selectin query, never one
    query per topic.
  - Single-record reads and writes go through the primary key: O(1) lookups.
  - Bulk operations (reorder, seed) load the keys once into a dict or set and
    then make a single pass: O(n) time, never a lookup inside a loop over a
    list (which would be O(n^2)).

Routers never build queries; swap this module to change storage.
"""

from __future__ import annotations

import secrets
from collections.abc import Iterable, Sequence
from datetime import datetime, timezone
from typing import Any, Generic, TypeVar

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from . import models, schemas

M = TypeVar("M", models.Doctor, models.CarePackage, models.FaqTopic)


class NotFound(LookupError):
    pass


class Conflict(ValueError):
    pass


class OrderMismatch(ValueError):
    pass


class _Repo(Generic[M]):
    model: type[M]
    key_attr: str

    def __init__(self, session: Session) -> None:
        self.session = session

    @property
    def _key_column(self):
        return getattr(self.model, self.key_attr)

    def list(self, *, published_only: bool) -> Sequence[M]:
        query = select(self.model).order_by(self.model.sort_order, self._key_column)
        if published_only and hasattr(self.model, "published"):
            query = query.where(self.model.published.is_(True))
        return self.session.scalars(query).all()

    def get(self, key: str, *, published_only: bool = False) -> M:
        row = self.session.get(self.model, key)
        if row is None or (published_only and not getattr(row, "published", True)):
            raise NotFound(key)
        return row

    def delete(self, key: str) -> None:
        self.session.delete(self.get(key))
        self.session.flush()

    def reorder(self, order: list[str]) -> Sequence[M]:
        """Set sort_order from a full list of keys. O(n)."""
        rows = {getattr(row, self.key_attr): row for row in self.session.scalars(select(self.model))}
        wanted = set(order)
        if len(wanted) != len(order):
            raise OrderMismatch("the order lists a key more than once")
        if wanted != rows.keys():
            missing = sorted(rows.keys() - wanted)
            unknown = sorted(wanted - rows.keys())
            raise OrderMismatch(f"order must list every record once; missing={missing} unknown={unknown}")
        for index, key in enumerate(order):
            rows[key].sort_order = index
        self.session.flush()
        return self.list(published_only=False)

    def existing_keys(self) -> set[str]:
        return set(self.session.scalars(select(self._key_column)))


# ----------------------------------------------------------------- doctors


class DoctorRepo(_Repo[models.Doctor]):
    model = models.Doctor
    key_attr = "slug"

    def create(self, data: schemas.DoctorCreate) -> models.Doctor:
        if self.session.get(models.Doctor, data.slug) is not None:
            raise Conflict(data.slug)
        row = models.Doctor(**data.model_dump())
        self.session.add(row)
        self.session.flush()
        return row

    def put(self, slug: str, data: schemas.DoctorIn) -> tuple[models.Doctor, bool]:
        """Replace or create. Returns (row, created)."""
        row = self.session.get(models.Doctor, slug)
        created = row is None
        if created:
            row = models.Doctor(slug=slug)
            self.session.add(row)
        for field, value in data.model_dump().items():
            setattr(row, field, value)
        self.session.flush()
        return row, created


# ----------------------------------------------------------- care packages

_PACKAGE_COLUMNS = {"sort_order", "published"}


def _package_content(data: schemas.CarePackageIn) -> dict[str, Any]:
    return data.model_dump(by_alias=True, exclude=_PACKAGE_COLUMNS | {"slug"}, exclude_none=True)


def package_out(row: models.CarePackage) -> dict[str, Any]:
    """The API shape: the stored document plus the indexed columns."""
    return {
        **row.content,
        "slug": row.slug,
        "sortOrder": row.sort_order,
        "published": row.published,
        "updatedAt": row.updated_at,
    }


class PackageRepo(_Repo[models.CarePackage]):
    model = models.CarePackage
    key_attr = "slug"

    def create(self, data: schemas.CarePackageCreate) -> models.CarePackage:
        if self.session.get(models.CarePackage, data.slug) is not None:
            raise Conflict(data.slug)
        row = models.CarePackage(
            slug=data.slug,
            sort_order=data.sort_order,
            published=data.published,
            name=data.name,
            content=_package_content(data),
        )
        self.session.add(row)
        self.session.flush()
        return row

    def put(self, slug: str, data: schemas.CarePackageIn) -> tuple[models.CarePackage, bool]:
        row = self.session.get(models.CarePackage, slug)
        created = row is None
        if created:
            row = models.CarePackage(slug=slug)
            self.session.add(row)
        row.sort_order = data.sort_order
        row.published = data.published
        row.name = data.name
        row.content = _package_content(data)
        self.session.flush()
        return row, created


# --------------------------------------------------------------------- FAQs


def _entries(items: Iterable[schemas.FaqEntryModel]) -> list[models.FaqEntry]:
    return [
        models.FaqEntry(sort_order=index, question=item.question, answer=item.answer)
        for index, item in enumerate(items)
    ]


class FaqTopicRepo(_Repo[models.FaqTopic]):
    model = models.FaqTopic
    key_attr = "id"

    def create(self, data: schemas.FaqTopicCreate) -> models.FaqTopic:
        if self.session.get(models.FaqTopic, data.id) is not None:
            raise Conflict(data.id)
        row = models.FaqTopic(
            id=data.id, label=data.label, sort_order=data.sort_order, entries=_entries(data.entries)
        )
        self.session.add(row)
        self.session.flush()
        return row

    def put(self, topic_id: str, data: schemas.FaqTopicIn) -> tuple[models.FaqTopic, bool]:
        """Replace a topic and its whole question list. O(entries)."""
        row = self.session.get(models.FaqTopic, topic_id)
        created = row is None
        if created:
            row = models.FaqTopic(id=topic_id)
            self.session.add(row)
        row.label = data.label
        row.sort_order = data.sort_order
        # delete-orphan cascade removes the old entries in the same flush.
        row.entries = _entries(data.entries)
        # Editing only questions leaves the topic's own columns unchanged, so
        # touch updated_at explicitly; it is how an editor tells which is live.
        row.updated_at = func.now()
        self.session.flush()
        self.session.refresh(row)
        return row, created


# ----------------------------------------------------------- package bookings

# Crockford base32 without I, L, O, U: nothing a caller can misread aloud.
_REF_ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ"


def _new_reference() -> str:
    code = "".join(secrets.choice(_REF_ALPHABET) for _ in range(6))
    return f"MS-{code[:3]}-{code[3:]}"


class BookingRepo:
    """Package booking requests. Every lookup uses a unique index: O(1)/O(log n)."""

    def __init__(self, session: Session) -> None:
        self.session = session

    def by_reference(self, reference: str) -> models.PackageBooking:
        row = self.session.scalar(
            select(models.PackageBooking).where(models.PackageBooking.reference == reference.upper())
        )
        if row is None:
            raise NotFound(reference)
        return row

    def create(
        self, data: schemas.PackageBookingCreate, package_name: str
    ) -> tuple[models.PackageBooking, bool]:
        """Insert a request. Returns (row, created); a repeated idempotency key
        returns the first row instead of a duplicate."""
        existing = self.session.scalar(
            select(models.PackageBooking).where(
                models.PackageBooking.idempotency_key == data.idempotency_key
            )
        )
        if existing is not None:
            return existing, False

        # 32^6 (about a billion) codes: the loop almost never runs twice.
        reference = _new_reference()
        while self.session.scalar(
            select(models.PackageBooking.id).where(models.PackageBooking.reference == reference)
        ):
            reference = _new_reference()

        fields = data.model_dump(exclude={"consent"})
        row = models.PackageBooking(
            **fields,
            reference=reference,
            package_name=package_name,
            consented_at=datetime.now(timezone.utc),
        )
        self.session.add(row)
        self.session.flush()
        self.session.refresh(row)
        return row, True

    def page(self, *, status: str | None, limit: int, before: int | None) -> tuple[list[models.PackageBooking], int | None]:
        """Newest first, keyset-paginated by id: O(limit) per page at any depth
        (no OFFSET scan)."""
        query = select(models.PackageBooking).order_by(models.PackageBooking.id.desc()).limit(limit + 1)
        if status:
            query = query.where(models.PackageBooking.status == status)
        if before is not None:
            query = query.where(models.PackageBooking.id < before)
        rows = list(self.session.scalars(query))
        has_more = len(rows) > limit
        rows = rows[:limit]
        return rows, (rows[-1].id if has_more and rows else None)

    def update(self, reference: str, data: schemas.PackageBookingUpdate) -> models.PackageBooking:
        row = self.by_reference(reference)
        for field, value in data.model_dump(exclude_unset=True).items():
            setattr(row, field, value)
        self.session.flush()
        self.session.refresh(row)
        return row

    def delete(self, reference: str) -> None:
        self.session.delete(self.by_reference(reference))
        self.session.flush()
