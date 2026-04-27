"""FastAPI application factory and uvicorn entry."""

from __future__ import annotations

import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from tradeio.api.routes import (
    ai_agent,
    auth,
    market,
    mentors,
    news,
    portfolio,
    subscriptions,
    training,
    users,
)
from tradeio.config import get_settings


def create_app() -> FastAPI:
    settings = get_settings()
    logging.basicConfig(level=settings.log_level)

    app = FastAPI(
        title="trade.io",
        version="0.1.0",
        description="Backend for the trade.io trading-education simulator.",
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # All API routes share the /api prefix; the Vite dev server proxies it.
    api_prefix = "/api"
    app.include_router(auth.router,          prefix=api_prefix)
    app.include_router(users.router,         prefix=api_prefix)
    app.include_router(market.router,        prefix=api_prefix)
    app.include_router(portfolio.router,     prefix=api_prefix)
    app.include_router(news.router,          prefix=api_prefix)
    app.include_router(training.router,      prefix=api_prefix)
    app.include_router(mentors.router,       prefix=api_prefix)
    app.include_router(ai_agent.router,      prefix=api_prefix)
    app.include_router(subscriptions.router, prefix=api_prefix)

    @app.get("/api/health", tags=["meta"])
    def health() -> dict[str, str | bool]:
        return {
            "status": "ok",
            "env": settings.env,
            "azure": settings.azure_enabled,
        }

    return app


app = create_app()


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("tradeio_app:app", host="127.0.0.1", port=8000, reload=True)
