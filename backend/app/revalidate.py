"""Tell the website that content changed, so edits show immediately.

The site's pages are static and also refresh every 5 minutes on their own;
this call just makes an edit visible at once. It runs after the response is
sent (FastAPI background task) and never fails the write that triggered it.
"""

from __future__ import annotations

import logging

import httpx

from .config import Settings

log = logging.getLogger("mystree.revalidate")

# Cache tags the website listens for: POST {url}/{tag}
TAG_DOCTORS = "doctors"
TAG_PACKAGES = "packages"
TAG_FAQS = "faqs"


def notify_frontend(settings: Settings, tag: str) -> None:
    base = settings.frontend_revalidate_url.rstrip("/")
    if not base:
        return
    if not settings.revalidate_secret:
        log.warning("FRONTEND_REVALIDATE_URL is set but REVALIDATE_SECRET is not; skipping.")
        return
    try:
        response = httpx.post(
            f"{base}/{tag}",
            headers={"x-revalidate-secret": settings.revalidate_secret},
            timeout=5.0,
        )
        if response.status_code >= 400:
            log.warning("revalidate %s answered %s: %s", tag, response.status_code, response.text[:200])
    except httpx.HTTPError as error:
        log.warning("revalidate %s failed: %s", tag, error)
