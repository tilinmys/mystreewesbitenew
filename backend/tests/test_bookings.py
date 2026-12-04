from __future__ import annotations

import re
import uuid
from datetime import timedelta

from fastapi.testclient import TestClient

from app.main import create_app
from app.schemas import clinic_today

CONSENT = "I agree to MyStree using these details to arrange this booking and to contact me about it."


def _next_clinic_day(offset: int = 1):
    day = clinic_today() + timedelta(days=offset)
    return day + timedelta(days=1) if day.weekday() == 6 else day


def _booking(**overrides) -> dict:
    body = {
        "idempotencyKey": uuid.uuid4().hex,
        "packageSlug": "care-journey-basic",
        "bookingFor": "self",
        "patientName": "Asha Rao",
        "patientAge": 31,
        "phone": "+91 98765 43210",
        "contactMethod": "whatsapp",
        "preferredDate": _next_clinic_day().isoformat(),
        "preferredTime": "morning",
        "visitedBefore": False,
        "notes": "Evenings are easier to talk.",
        "consent": True,
        "consentText": CONSENT,
    }
    body.update(overrides)
    return body


def test_create_returns_reference_without_personal_data(client: TestClient) -> None:
    response = client.post("/v1/package-bookings", json=_booking())
    assert response.status_code == 201, response.text
    receipt = response.json()
    assert re.fullmatch(r"MS-[0-9A-Z]{3}-[0-9A-Z]{3}", receipt["reference"])
    assert receipt["status"] == "new"
    assert set(receipt) == {"reference", "status", "createdAt"}


def test_double_submit_is_idempotent(client: TestClient, auth) -> None:
    body = _booking()
    first = client.post("/v1/package-bookings", json=body)
    second = client.post("/v1/package-bookings", json=body)
    assert first.status_code == 201 and second.status_code == 200
    assert first.json()["reference"] == second.json()["reference"]
    assert len(client.get("/v1/admin/package-bookings", headers=auth).json()["items"]) == 1


def test_phone_is_normalised(client: TestClient, auth) -> None:
    for raw in ("9876543210", "098765 43210", "+91-98765-43210"):
        ref = client.post("/v1/package-bookings", json=_booking(phone=raw)).json()["reference"]
        stored = client.get(f"/v1/admin/package-bookings/{ref}", headers=auth).json()
        assert stored["phone"] == "+919876543210"


def test_validation(client: TestClient) -> None:
    sunday = clinic_today() + timedelta(days=(6 - clinic_today().weekday()) % 7 or 7)
    bad = {
        "phone": "12345",
        "packageSlug": "no-such-package",
        "consent": False,
        "preferredDate": sunday.isoformat(),
        "patientAge": 0,
        "email": "not-an-email",
        "contactMethod": "pigeon",
        "notes": "x" * 501,
    }
    for field, value in bad.items():
        response = client.post("/v1/package-bookings", json=_booking(**{field: value}))
        assert response.status_code == 422, (field, response.text)

    past = (clinic_today() - timedelta(days=1)).isoformat()
    assert client.post("/v1/package-bookings", json=_booking(preferredDate=past)).status_code == 422


def test_someone_else_needs_contact_name(client: TestClient) -> None:
    missing = client.post("/v1/package-bookings", json=_booking(bookingFor="someone_else"))
    assert missing.status_code == 422
    ok = client.post(
        "/v1/package-bookings", json=_booking(bookingFor="someone_else", contactName="Ravi Rao")
    )
    assert ok.status_code == 201


def test_flexible_day_is_allowed(client: TestClient) -> None:
    response = client.post("/v1/package-bookings", json=_booking(preferredDate=None, preferredTime="any"))
    assert response.status_code == 201


def test_unpublished_package_is_refused(client: TestClient, auth) -> None:
    package = client.get("/v1/packages/care-journey-basic").json()
    package.pop("slug")
    package.pop("updatedAt")
    package["published"] = False
    client.put("/v1/admin/packages/care-journey-basic", json=package, headers=auth)
    assert client.post("/v1/package-bookings", json=_booking()).status_code == 422


def test_intake_key_when_configured(settings) -> None:
    settings.intake_api_key = "website-only"
    with TestClient(create_app(settings)) as client:
        assert client.post("/v1/package-bookings", json=_booking()).status_code == 401
        ok = client.post("/v1/package-bookings", json=_booking(), headers={"X-Intake-Key": "website-only"})
        assert ok.status_code == 201


def test_admin_paging_status_and_erasure(client: TestClient, auth) -> None:
    refs = [client.post("/v1/package-bookings", json=_booking()).json()["reference"] for _ in range(5)]

    first = client.get("/v1/admin/package-bookings?limit=2", headers=auth).json()
    assert [b["reference"] for b in first["items"]] == refs[::-1][:2]  # newest first
    second = client.get(f"/v1/admin/package-bookings?limit=2&before={first['nextCursor']}", headers=auth).json()
    assert [b["reference"] for b in second["items"]] == refs[::-1][2:4]
    last = client.get(f"/v1/admin/package-bookings?limit=2&before={second['nextCursor']}", headers=auth).json()
    assert len(last["items"]) == 1 and last["nextCursor"] is None

    patched = client.patch(
        f"/v1/admin/package-bookings/{refs[0]}",
        json={"status": "contacted", "adminNote": "Called, prefers Tuesday."},
        headers=auth,
    )
    assert patched.status_code == 200 and patched.json()["status"] == "contacted"
    only_contacted = client.get("/v1/admin/package-bookings?status=contacted", headers=auth).json()
    assert [b["reference"] for b in only_contacted["items"]] == [refs[0]]

    assert client.delete(f"/v1/admin/package-bookings/{refs[0]}", headers=auth).status_code == 204
    assert client.get(f"/v1/admin/package-bookings/{refs[0]}", headers=auth).status_code == 404


def test_admin_booking_routes_need_token(client: TestClient) -> None:
    assert client.get("/v1/admin/package-bookings").status_code == 401


def test_new_booking_notifies_without_personal_data(settings, monkeypatch) -> None:
    events: list[dict] = []
    monkeypatch.setattr("app.routers.bookings.notify_new_booking", lambda _s, event: events.append(event))
    with TestClient(create_app(settings)) as client:
        body = _booking()
        client.post("/v1/package-bookings", json=body)
        client.post("/v1/package-bookings", json=body)  # duplicate: no second event
    assert len(events) == 1
    assert events[0]["event"] == "package_booking.created"
    flat = str(events[0])
    assert "Asha" not in flat and "98765" not in flat
