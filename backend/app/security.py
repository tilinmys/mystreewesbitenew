"""Admin authentication: one bearer token, compared in constant time.

Deliberately small. Put the admin dashboard's own login in front of it (the
dashboard server holds the token; browsers never see it). Replace this with
per-user JWT/OIDC when editors need individual accounts and audit trails.
"""

from __future__ import annotations

import hmac

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from .config import Settings, get_settings

_bearer = HTTPBearer(auto_error=False)


def require_admin(
    credentials: HTTPAuthorizationCredentials | None = Depends(_bearer),
    settings: Settings = Depends(get_settings),
) -> None:
    expected = settings.admin_api_token
    if not expected:
        # Refuse rather than run an unauthenticated write API.
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "admin API is not configured")
    supplied = credentials.credentials if credentials else ""
    if not hmac.compare_digest(supplied.encode(), expected.encode()):
        raise HTTPException(
            status.HTTP_401_UNAUTHORIZED,
            "invalid or missing admin token",
            headers={"WWW-Authenticate": "Bearer"},
        )
