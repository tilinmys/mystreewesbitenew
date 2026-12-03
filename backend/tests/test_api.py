from __future__ import annotations

import json

from fastapi.testclient import TestClient

from app import revalidate
from app.config import BACKEND_DIR
from app.main import create_app

SEEDS = BACKEND_DIR / "seeds"


def _seed(name: str) -> list[dict]:
    return json.loads((SEEDS / name).read_text(encoding="utf-8"))


# ------------------------------------------------------------------ public


def test_health(client: TestClient) -> None:
    assert client.get("/v1/health").json()["status"] == "ok"


def test_seed_matches_committed_content(client: TestClient) -> None:
    doctors = client.get("/v1/doctors").json()
    assert [d["slug"] for d in doctors] == [d["slug"] for d in _seed("doctors.json")]

    packages = client.get("/v1/packages").json()
    seeded = _seed("packages.json")
    assert [p["slug"] for p in packages] == [p["slug"] for p in seeded]
    # The document round-trips unchanged in the frontend's field names.
    first = packages[0]
    for key in ("metaTitle", "leadStrong", "glanceImage", "schema", "updatedDisplay"):
        assert first[key] == seeded[0][key]

    topics = client.get("/v1/faq-topics").json()
    assert sum(len(t["entries"]) for t in topics) == sum(len(t["entries"]) for t in _seed("faq_topics.json"))


def test_public_responses_are_cacheable(client: TestClient) -> None:
    assert "max-age" in client.get("/v1/doctors").headers["cache-control"]


def test_unknown_record_is_404(client: TestClient) -> None:
    assert client.get("/v1/doctors/nobody").status_code == 404
    assert client.get("/v1/packages/nothing").status_code == 404


def test_seeding_twice_adds_nothing_and_keeps_edits(settings, auth) -> None:
    with TestClient(create_app(settings)) as first:
        doctor = first.get("/v1/doctors").json()[0]
        doctor["bio"] = "Edited in the dashboard."
        slug = doctor.pop("slug")
        doctor.pop("updated_at")
        assert first.put(f"/v1/admin/doctors/{slug}", json=doctor, headers=auth).status_code == 200
    with TestClient(create_app(settings)) as second:  # restart: seed runs again
        assert second.get(f"/v1/doctors/{slug}").json()["bio"] == "Edited in the dashboard."
        assert len(second.get("/v1/doctors").json()) == len(_seed("doctors.json"))


# ------------------------------------------------------------------- admin


def test_admin_requires_token(client: TestClient) -> None:
    assert client.get("/v1/admin/doctors").status_code == 401
    assert client.get("/v1/admin/doctors", headers={"Authorization": "Bearer wrong"}).status_code == 401


def test_admin_refuses_when_unconfigured(settings) -> None:
    settings.admin_api_token = ""
    with TestClient(create_app(settings)) as client:
        assert client.get("/v1/admin/doctors", headers={"Authorization": "Bearer x"}).status_code == 503


def _new_doctor(**overrides) -> dict:
    body = {
        "slug": "dr-test-person",
        "category": "Gynaecology",
        "name": "Dr. Test Person",
        "title": "Gynaecologist",
        "specialty": "Gynaecology",
        "image": "/images/team/test.webp",
        "bio": "A test record.",
        "credentials": ["MBBS"],
    }
    body.update(overrides)
    return body


def test_doctor_crud_and_draft_visibility(client: TestClient, auth) -> None:
    created = client.post("/v1/admin/doctors", json=_new_doctor(), headers=auth)
    assert created.status_code == 201
    assert client.post("/v1/admin/doctors", json=_new_doctor(), headers=auth).status_code == 409
    assert client.get("/v1/doctors/dr-test-person").status_code == 200

    draft = _new_doctor(published=False)
    draft.pop("slug")
    assert client.put("/v1/admin/doctors/dr-test-person", json=draft, headers=auth).status_code == 200
    assert client.get("/v1/doctors/dr-test-person").status_code == 404  # hidden publicly
    admin_slugs = {d["slug"] for d in client.get("/v1/admin/doctors", headers=auth).json()}
    assert "dr-test-person" in admin_slugs  # still visible to editors

    assert client.delete("/v1/admin/doctors/dr-test-person", headers=auth).status_code == 204
    assert client.delete("/v1/admin/doctors/dr-test-person", headers=auth).status_code == 404


def test_doctor_validation(client: TestClient, auth) -> None:
    bad_specialty = client.post("/v1/admin/doctors", json=_new_doctor(specialty="Astrology"), headers=auth)
    assert bad_specialty.status_code == 422
    no_credentials = client.post("/v1/admin/doctors", json=_new_doctor(credentials=[]), headers=auth)
    assert no_credentials.status_code == 422
    typo = client.post("/v1/admin/doctors", json=_new_doctor(boi="typo"), headers=auth)
    assert typo.status_code == 422
    bad_slug = client.post("/v1/admin/doctors", json=_new_doctor(slug="Dr Test"), headers=auth)
    assert bad_slug.status_code == 422


def test_reorder(client: TestClient, auth) -> None:
    slugs = [d["slug"] for d in client.get("/v1/doctors").json()]
    reordered = list(reversed(slugs))
    response = client.put("/v1/admin/doctors/order", json={"order": reordered}, headers=auth)
    assert response.status_code == 200
    assert [d["slug"] for d in client.get("/v1/doctors").json()] == reordered
    # Partial, duplicated or unknown lists are refused.
    assert client.put("/v1/admin/doctors/order", json={"order": slugs[:1]}, headers=auth).status_code == 422
    dup = slugs + slugs[:1]
    assert client.put("/v1/admin/doctors/order", json={"order": dup}, headers=auth).status_code == 422


def test_package_update_round_trips(client: TestClient, auth) -> None:
    package = client.get("/v1/packages").json()[0]
    slug = package.pop("slug")
    package.pop("updatedAt")
    package["tagline"] = "A new tagline."
    response = client.put(f"/v1/admin/packages/{slug}", json=package, headers=auth)
    assert response.status_code == 200, response.text
    assert client.get(f"/v1/packages/{slug}").json()["tagline"] == "A new tagline."

    package["unknownField"] = 1
    assert client.put(f"/v1/admin/packages/{slug}", json=package, headers=auth).status_code == 422


def test_faq_topic_replace_entries(client: TestClient, auth) -> None:
    topic = client.get("/v1/faq-topics").json()[0]
    body = {
        "label": topic["label"],
        "sortOrder": topic["sortOrder"],
        "entries": [{"question": "Only question?", "answer": "Only answer."}],
    }
    assert client.put(f"/v1/admin/faq-topics/{topic['id']}", json=body, headers=auth).status_code == 200
    after = next(t for t in client.get("/v1/faq-topics").json() if t["id"] == topic["id"])
    assert after["entries"] == body["entries"]


def test_write_notifies_frontend(settings, auth, monkeypatch) -> None:
    calls: list[str] = []
    monkeypatch.setattr("app.routers.admin.notify_frontend", lambda _s, tag: calls.append(tag))
    with TestClient(create_app(settings)) as client:
        client.post("/v1/admin/doctors", json=_new_doctor(), headers=auth)
        client.delete("/v1/admin/doctors/dr-test-person", headers=auth)
    assert calls == [revalidate.TAG_DOCTORS, revalidate.TAG_DOCTORS]
