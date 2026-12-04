"""Package booking requests.

Public:  POST /v1/package-bookings          the website's booking form
Admin:   GET    /v1/admin/package-bookings  ?status=new&limit=50&before=<cursor>
         GET    /v1/admin/package-bookings/{reference}
         PATCH  /v1/admin/package-bookings/{reference}  {"status", "adminNote"}
         DELETE /v1/admin/package-bookings/{reference}  (erasure on request)

A request is not an appointment: the care team calls to confirm a time, then
moves it new -> contacted -> confirmed (or cancelled / completed).
"""

from __future__ import annotations

import hmac
import logging

import httpx
from fastapi import APIRouter, BackgroundTasks, Depends, Header, HTTPException, Query, Response, status
from sqlalchemy.orm import Session

from .. import models, schemas
from ..config import Settings, get_settings
from ..db import get_session
from ..repositories import BookingRepo, NotFound, PackageRepo
from ..security import require_admin

log = logging.getLogger("mystree.bookings")

public_router = APIRouter(prefix="/v1", tags=["bookings"])
admin_router = APIRouter(
    prefix="/v1/admin/package-bookings", tags=["admin"], dependencies=[Depends(require_admin)]
)


def require_intake_key(
    x_intake_key: str | None = Header(default=None),
    settings: Settings = Depends(get_settings),
) -> None:
    expected = settings.intake_api_key
    if expected and not hmac.compare_digest((x_intake_key or "").encode(), expected.encode()):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "invalid intake key")


def notify_new_booking(settings: Settings, event: dict[str, object]) -> None:
    url = settings.booking_notify_webhook_url
    if not url:
        return
    try:
        httpx.post(url, json=event, timeout=5.0)
    except httpx.HTTPError as error:
        log.warning("booking notification failed: %s", error)


@public_router.post(
    "/package-bookings",
    response_model=schemas.PackageBookingReceipt,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_intake_key)],
)
def create_booking(
    body: schemas.PackageBookingCreate,
    response: Response,
    tasks: BackgroundTasks,
    session: Session = Depends(get_session),
    settings: Settings = Depends(get_settings),
) -> models.PackageBooking:
    try:
        package = PackageRepo(session).get(body.package_slug, published_only=True)
    except NotFound:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "unknown package") from None

    row, created = BookingRepo(session).create(body, package_name=package.name)
    if not created:
        response.status_code = status.HTTP_200_OK
        return row

    tasks.add_task(
        notify_new_booking,
        settings,
        {
            "event": "package_booking.created",
            "reference": row.reference,
            "packageSlug": row.package_slug,
            "packageName": row.package_name,
            "preferredDate": row.preferred_date.isoformat() if row.preferred_date else None,
            "preferredTime": row.preferred_time,
            "contactMethod": row.contact_method,
        },
    )
    return row


@admin_router.get("", response_model=schemas.PackageBookingPage)
def list_bookings(
    status_filter: schemas.BookingStatus | None = Query(default=None, alias="status"),
    limit: int = Query(default=50, ge=1, le=200),
    before: int | None = Query(default=None, ge=1),
    session: Session = Depends(get_session),
) -> dict[str, object]:
    rows, cursor = BookingRepo(session).page(status=status_filter, limit=limit, before=before)
    return {"items": rows, "next_cursor": cursor}


@admin_router.get("/{reference}", response_model=schemas.PackageBookingOut)
def get_booking(reference: str, session: Session = Depends(get_session)):
    return BookingRepo(session).by_reference(reference)


@admin_router.patch("/{reference}", response_model=schemas.PackageBookingOut)
def update_booking(
    reference: str, body: schemas.PackageBookingUpdate, session: Session = Depends(get_session)
):
    return BookingRepo(session).update(reference, body)


@admin_router.delete("/{reference}", status_code=status.HTTP_204_NO_CONTENT)
def delete_booking(reference: str, session: Session = Depends(get_session)) -> None:
    BookingRepo(session).delete(reference)
