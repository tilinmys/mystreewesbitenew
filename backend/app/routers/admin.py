"""Admin endpoints: what an admin dashboard calls to edit content.

All routes need `Authorization: Bearer <ADMIN_API_TOKEN>`. Each resource has
the same five operations:

  GET    /v1/admin/{resource}            every record, drafts included
  POST   /v1/admin/{resource}            create (409 if the key exists)
  PUT    /v1/admin/{resource}/{key}      replace, or create at that key
  DELETE /v1/admin/{resource}/{key}      remove
  PUT    /v1/admin/{resource}/order      set display order from a key list

Every successful write asks the website to refresh that content (see
revalidate.py). To hide something without deleting it, PUT it with
"published": false (doctors, packages).
"""

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, BackgroundTasks, Depends, Response, status
from sqlalchemy.orm import Session

from .. import schemas
from ..config import Settings, get_settings
from ..db import get_session
from ..repositories import DoctorRepo, FaqTopicRepo, PackageRepo, package_out
from ..revalidate import TAG_DOCTORS, TAG_FAQS, TAG_PACKAGES, notify_frontend
from ..security import require_admin

router = APIRouter(prefix="/v1/admin", tags=["admin"], dependencies=[Depends(require_admin)])


def _refresh_site(tasks: BackgroundTasks, settings: Settings, tag: str) -> None:
    """Queue the website refresh for after the response is sent."""
    tasks.add_task(notify_frontend, settings, tag)


def _created(response: Response, created: bool) -> None:
    response.status_code = status.HTTP_201_CREATED if created else status.HTTP_200_OK


# ------------------------------------------------------------------ doctors


@router.get("/doctors", response_model=list[schemas.DoctorOut])
def admin_list_doctors(session: Session = Depends(get_session)):
    return DoctorRepo(session).list(published_only=False)


@router.post("/doctors", response_model=schemas.DoctorOut, status_code=status.HTTP_201_CREATED)
def admin_create_doctor(
    body: schemas.DoctorCreate,
    tasks: BackgroundTasks,
    session: Session = Depends(get_session),
    settings: Settings = Depends(get_settings),
):
    row = DoctorRepo(session).create(body)
    _refresh_site(tasks, settings, TAG_DOCTORS)
    return row


# Declared before /{slug} so "order" is not read as a slug.
@router.put("/doctors/order", response_model=list[schemas.DoctorOut])
def admin_order_doctors(
    body: schemas.OrderIn,
    tasks: BackgroundTasks,
    session: Session = Depends(get_session),
    settings: Settings = Depends(get_settings),
):
    rows = DoctorRepo(session).reorder(body.order)
    _refresh_site(tasks, settings, TAG_DOCTORS)
    return rows


@router.put("/doctors/{slug}", response_model=schemas.DoctorOut)
def admin_put_doctor(
    slug: schemas.Slug,
    body: schemas.DoctorIn,
    response: Response,
    tasks: BackgroundTasks,
    session: Session = Depends(get_session),
    settings: Settings = Depends(get_settings),
):
    row, created = DoctorRepo(session).put(slug, body)
    _created(response, created)
    _refresh_site(tasks, settings, TAG_DOCTORS)
    return row


@router.delete("/doctors/{slug}", status_code=status.HTTP_204_NO_CONTENT)
def admin_delete_doctor(
    slug: str,
    tasks: BackgroundTasks,
    session: Session = Depends(get_session),
    settings: Settings = Depends(get_settings),
) -> None:
    DoctorRepo(session).delete(slug)
    _refresh_site(tasks, settings, TAG_DOCTORS)


# ------------------------------------------------------------ care packages


@router.get("/packages", response_model=list[schemas.CarePackageOut], response_model_exclude_none=True)
def admin_list_packages(session: Session = Depends(get_session)) -> list[dict[str, Any]]:
    return [package_out(row) for row in PackageRepo(session).list(published_only=False)]


@router.post("/packages", response_model=schemas.CarePackageOut, response_model_exclude_none=True, status_code=status.HTTP_201_CREATED)
def admin_create_package(
    body: schemas.CarePackageCreate,
    tasks: BackgroundTasks,
    session: Session = Depends(get_session),
    settings: Settings = Depends(get_settings),
) -> dict[str, Any]:
    row = PackageRepo(session).create(body)
    _refresh_site(tasks, settings, TAG_PACKAGES)
    return package_out(row)


@router.put("/packages/order", response_model=list[schemas.CarePackageOut], response_model_exclude_none=True)
def admin_order_packages(
    body: schemas.OrderIn,
    tasks: BackgroundTasks,
    session: Session = Depends(get_session),
    settings: Settings = Depends(get_settings),
) -> list[dict[str, Any]]:
    rows = PackageRepo(session).reorder(body.order)
    _refresh_site(tasks, settings, TAG_PACKAGES)
    return [package_out(row) for row in rows]


@router.put("/packages/{slug}", response_model=schemas.CarePackageOut, response_model_exclude_none=True)
def admin_put_package(
    slug: schemas.Slug,
    body: schemas.CarePackageIn,
    response: Response,
    tasks: BackgroundTasks,
    session: Session = Depends(get_session),
    settings: Settings = Depends(get_settings),
) -> dict[str, Any]:
    row, created = PackageRepo(session).put(slug, body)
    _created(response, created)
    _refresh_site(tasks, settings, TAG_PACKAGES)
    return package_out(row)


@router.delete("/packages/{slug}", status_code=status.HTTP_204_NO_CONTENT)
def admin_delete_package(
    slug: str,
    tasks: BackgroundTasks,
    session: Session = Depends(get_session),
    settings: Settings = Depends(get_settings),
) -> None:
    PackageRepo(session).delete(slug)
    _refresh_site(tasks, settings, TAG_PACKAGES)


# --------------------------------------------------------------------- FAQs


@router.get("/faq-topics", response_model=list[schemas.FaqTopicOut], response_model_exclude_none=True)
def admin_list_faq_topics(session: Session = Depends(get_session)):
    return FaqTopicRepo(session).list(published_only=False)


@router.post("/faq-topics", response_model=schemas.FaqTopicOut, response_model_exclude_none=True, status_code=status.HTTP_201_CREATED)
def admin_create_faq_topic(
    body: schemas.FaqTopicCreate,
    tasks: BackgroundTasks,
    session: Session = Depends(get_session),
    settings: Settings = Depends(get_settings),
):
    row = FaqTopicRepo(session).create(body)
    _refresh_site(tasks, settings, TAG_FAQS)
    return row


@router.put("/faq-topics/order", response_model=list[schemas.FaqTopicOut], response_model_exclude_none=True)
def admin_order_faq_topics(
    body: schemas.OrderIn,
    tasks: BackgroundTasks,
    session: Session = Depends(get_session),
    settings: Settings = Depends(get_settings),
):
    rows = FaqTopicRepo(session).reorder(body.order)
    _refresh_site(tasks, settings, TAG_FAQS)
    return rows


@router.put("/faq-topics/{topic_id}", response_model=schemas.FaqTopicOut, response_model_exclude_none=True)
def admin_put_faq_topic(
    topic_id: schemas.Slug,
    body: schemas.FaqTopicIn,
    response: Response,
    tasks: BackgroundTasks,
    session: Session = Depends(get_session),
    settings: Settings = Depends(get_settings),
):
    row, created = FaqTopicRepo(session).put(topic_id, body)
    _created(response, created)
    _refresh_site(tasks, settings, TAG_FAQS)
    return row


@router.delete("/faq-topics/{topic_id}", status_code=status.HTTP_204_NO_CONTENT)
def admin_delete_faq_topic(
    topic_id: str,
    tasks: BackgroundTasks,
    session: Session = Depends(get_session),
    settings: Settings = Depends(get_settings),
) -> None:
    FaqTopicRepo(session).delete(topic_id)
    _refresh_site(tasks, settings, TAG_FAQS)
