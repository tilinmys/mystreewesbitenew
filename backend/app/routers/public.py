"""Public, read-only endpoints. What the website reads.

Only published records are returned. Responses carry a short Cache-Control so
a CDN in front of the API absorbs traffic; the website additionally caches
them in its own data cache (tags `doctors`, `packages`, `faqs`).
"""

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Depends, Response
from sqlalchemy import text
from sqlalchemy.orm import Session

from .. import __version__, schemas
from ..config import Settings, get_settings
from ..db import get_session
from ..repositories import DoctorRepo, FaqTopicRepo, PackageRepo, package_out

router = APIRouter(prefix="/v1", tags=["public"])


def _cache(response: Response, settings: Settings) -> None:
    seconds = settings.public_cache_seconds
    response.headers["Cache-Control"] = f"public, max-age={seconds}, stale-while-revalidate={seconds * 5}"


@router.get("/health", response_model=schemas.Health, tags=["ops"])
def health(session: Session = Depends(get_session)) -> dict[str, str]:
    session.execute(text("SELECT 1"))
    return {"status": "ok", "database": "ok", "version": __version__}


@router.get("/doctors", response_model=list[schemas.DoctorOut])
def list_doctors(
    response: Response,
    session: Session = Depends(get_session),
    settings: Settings = Depends(get_settings),
):
    _cache(response, settings)
    return DoctorRepo(session).list(published_only=True)


@router.get("/doctors/{slug}", response_model=schemas.DoctorOut)
def get_doctor(
    slug: str,
    response: Response,
    session: Session = Depends(get_session),
    settings: Settings = Depends(get_settings),
):
    _cache(response, settings)
    return DoctorRepo(session).get(slug, published_only=True)


@router.get("/packages", response_model=list[schemas.CarePackageOut], response_model_exclude_none=True)
def list_packages(
    response: Response,
    session: Session = Depends(get_session),
    settings: Settings = Depends(get_settings),
) -> list[dict[str, Any]]:
    _cache(response, settings)
    return [package_out(row) for row in PackageRepo(session).list(published_only=True)]


@router.get("/packages/{slug}", response_model=schemas.CarePackageOut, response_model_exclude_none=True)
def get_package(
    slug: str,
    response: Response,
    session: Session = Depends(get_session),
    settings: Settings = Depends(get_settings),
) -> dict[str, Any]:
    _cache(response, settings)
    return package_out(PackageRepo(session).get(slug, published_only=True))


@router.get("/faq-topics", response_model=list[schemas.FaqTopicOut], response_model_exclude_none=True)
def list_faq_topics(
    response: Response,
    session: Session = Depends(get_session),
    settings: Settings = Depends(get_settings),
):
    _cache(response, settings)
    return FaqTopicRepo(session).list(published_only=True)
