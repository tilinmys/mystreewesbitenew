"""Runtime settings, read once from the environment (or backend/.env).

Every value has a safe local default so `uvicorn app.main:app` runs with no
configuration at all: a SQLite file, seeded from backend/seeds, with the admin
API switched off until ADMIN_API_TOKEN is set.
"""

from __future__ import annotations

from functools import lru_cache
from pathlib import Path

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=BACKEND_DIR / ".env", extra="ignore")

    # Any SQLAlchemy URL. SQLite for local work; Postgres (including a
    # Supabase project's connection string) in production:
    #   postgresql+psycopg://user:pass@host:5432/dbname
    database_url: str = f"sqlite:///{(BACKEND_DIR / 'mystree.db').as_posix()}"

    # Bearer token for /v1/admin/*. Empty means the admin API refuses every
    # request (503) instead of running unauthenticated.
    admin_api_token: str = ""

    # Where the website's on-demand revalidation lives, e.g.
    # https://my-stree.com/api/revalidate . After each admin write the API
    # POSTs to {frontend_revalidate_url}/{tag} so the edit shows at once.
    # Empty disables the call; the site still refreshes on its 5 minute timer.
    frontend_revalidate_url: str = ""
    revalidate_secret: str = ""

    # Browser origins allowed to call the API (the admin dashboard). The
    # website itself calls server-to-server and needs no CORS entry.
    cors_origins: list[str] = Field(default_factory=list)

    # Insert the committed seed records that are missing from the database at
    # startup. Never overwrites a row that already exists.
    seed_on_startup: bool = True
    seeds_dir: Path = BACKEND_DIR / "seeds"

    # Shared key the website's server sends as X-Intake-Key when it forwards a
    # booking request. Set it on both sides so only the website can submit.
    # Empty = the booking endpoint accepts requests without a key.
    intake_api_key: str = ""

    # Optional: POSTed a small JSON event for each new booking request (a
    # Slack/Zapier/email relay, or the admin dashboard). It carries the
    # reference, package and preferred day, never names or phone numbers;
    # staff open the request in the dashboard for those.
    booking_notify_webhook_url: str = ""

    # Seconds the public GET responses may be cached by browsers and CDNs.
    public_cache_seconds: int = 60


@lru_cache
def get_settings() -> Settings:
    return Settings()
