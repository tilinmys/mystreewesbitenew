"""Database tables.

`doctors` mirrors the Supabase table in backend/supabase/migrations exactly
(same snake_case columns), so this API can run against that database as is.
List columns are Postgres text[] there and JSON on SQLite.

Care packages are rich, nested page documents. They are stored as one JSON
document per package (`content`) beside the columns the API filters and sorts
on, and validated against `schemas.CarePackageContent` on every write.
"""

from __future__ import annotations

from datetime import datetime
from typing import Any

from sqlalchemy import JSON, Boolean, DateTime, ForeignKey, Integer, String, Text, func
from sqlalchemy.dialects.postgresql import ARRAY, JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .db import Base

# text[] on Postgres (the Supabase schema), JSON everywhere else.
TextList = JSON().with_variant(ARRAY(Text), "postgresql")
Document = JSON().with_variant(JSONB(), "postgresql")


class TimestampMixin:
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False
    )


class Doctor(TimestampMixin, Base):
    __tablename__ = "doctors"

    slug: Mapped[str] = mapped_column(Text, primary_key=True)
    sort_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False, index=True)
    published: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    category: Mapped[str] = mapped_column(Text, nullable=False)
    name: Mapped[str] = mapped_column(Text, nullable=False)
    title: Mapped[str] = mapped_column(Text, nullable=False)
    specialty: Mapped[str] = mapped_column(Text, nullable=False)
    image: Mapped[str] = mapped_column(Text, nullable=False)
    bio: Mapped[str] = mapped_column(Text, nullable=False)
    background: Mapped[str | None] = mapped_column(Text)

    credentials: Mapped[list[str]] = mapped_column(TextList, nullable=False)
    languages: Mapped[list[str] | None] = mapped_column(TextList)
    experience: Mapped[list[str] | None] = mapped_column(TextList)

    action_label: Mapped[str | None] = mapped_column(Text)
    booking_url: Mapped[str | None] = mapped_column(Text)
    founder: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    practises_elsewhere: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)


class CarePackage(TimestampMixin, Base):
    __tablename__ = "care_packages"

    slug: Mapped[str] = mapped_column(String(120), primary_key=True)
    sort_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False, index=True)
    published: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    name: Mapped[str] = mapped_column(Text, nullable=False)
    content: Mapped[dict[str, Any]] = mapped_column(Document, nullable=False)


class FaqTopic(TimestampMixin, Base):
    __tablename__ = "faq_topics"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    label: Mapped[str] = mapped_column(Text, nullable=False)
    sort_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False, index=True)

    # selectin: every topic's entries load in ONE extra query (no N+1), and
    # arrive already in display order.
    entries: Mapped[list[FaqEntry]] = relationship(
        back_populates="topic",
        cascade="all, delete-orphan",
        order_by="FaqEntry.sort_order",
        lazy="selectin",
    )


class FaqEntry(Base):
    __tablename__ = "faq_entries"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    topic_id: Mapped[str] = mapped_column(
        ForeignKey("faq_topics.id", ondelete="CASCADE"), nullable=False, index=True
    )
    sort_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    question: Mapped[str] = mapped_column(Text, nullable=False)
    answer: Mapped[str] = mapped_column(Text, nullable=False)

    topic: Mapped[FaqTopic] = relationship(back_populates="entries")
