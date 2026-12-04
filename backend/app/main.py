"""FastAPI application.

  uvicorn app.main:app --reload          # from backend/, http://127.0.0.1:8000
  open http://127.0.0.1:8000/docs        # interactive API reference (OpenAPI)
"""

from __future__ import annotations

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from . import __version__
from .config import Settings, get_settings
from .db import Base, make_engine, make_session_factory
from .repositories import Conflict, NotFound, OrderMismatch
from .routers import admin, bookings, public
from .seed import seed_database

log = logging.getLogger("mystree")


def create_app(settings: Settings | None = None) -> FastAPI:
    settings = settings or get_settings()

    @asynccontextmanager
    async def lifespan(app: FastAPI):
        engine = make_engine(settings.database_url)
        # Creates only tables that do not exist yet; never alters or drops.
        Base.metadata.create_all(engine)
        app.state.engine = engine
        app.state.session_factory = make_session_factory(engine)
        if settings.seed_on_startup:
            with app.state.session_factory() as session, session.begin():
                added = seed_database(session, settings.seeds_dir)
            if any(added.values()):
                log.info("seeded %s", added)
        yield
        engine.dispose()

    app = FastAPI(
        title="MyStree content API",
        version=__version__,
        description="Clinicians, care packages, FAQs and package booking requests for my-stree.com, with an admin API.",
        lifespan=lifespan,
    )
    app.dependency_overrides[get_settings] = lambda: settings

    if settings.cors_origins:
        app.add_middleware(
            CORSMiddleware,
            allow_origins=settings.cors_origins,
            allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
            allow_headers=["Authorization", "Content-Type"],
        )

    @app.exception_handler(NotFound)
    async def _not_found(_: Request, error: NotFound):
        return JSONResponse({"detail": f"not found: {error}"}, status.HTTP_404_NOT_FOUND)

    @app.exception_handler(Conflict)
    async def _conflict(_: Request, error: Conflict):
        return JSONResponse({"detail": f"already exists: {error}"}, status.HTTP_409_CONFLICT)

    @app.exception_handler(OrderMismatch)
    async def _order(_: Request, error: OrderMismatch):
        return JSONResponse({"detail": str(error)}, 422)

    @app.get("/", include_in_schema=False)
    def index() -> dict[str, str]:
        return {"name": app.title, "version": __version__, "docs": "/docs", "health": "/v1/health"}

    app.include_router(public.router)
    app.include_router(admin.router)
    app.include_router(bookings.public_router)
    app.include_router(bookings.admin_router)
    return app


app = create_app()
