"""Print the Postgres DDL for the models: python -m app.ddl > sql/schema.sql"""

from __future__ import annotations

from sqlalchemy.dialects import postgresql
from sqlalchemy.schema import CreateIndex, CreateTable

from . import models  # noqa: F401  (registers the tables)
from .db import Base

HEADER = """\
-- MyStree content API: Postgres schema (generated from app/models.py).
-- Regenerate: python -m app.ddl > sql/schema.sql
-- `doctors` matches supabase/migrations/0001_doctors.sql; on a database that
-- already has that table, run only the other statements.
"""


def render() -> str:
    dialect = postgresql.dialect()
    parts = [HEADER]
    for table in Base.metadata.sorted_tables:
        parts.append(str(CreateTable(table, if_not_exists=True).compile(dialect=dialect)).strip() + ";\n")
        for index in sorted(table.indexes, key=lambda i: i.name or ""):
            parts.append(str(CreateIndex(index, if_not_exists=True).compile(dialect=dialect)).strip() + ";\n")
    return "\n".join(parts)


if __name__ == "__main__":  # pragma: no cover - CLI
    print(render(), end="")
