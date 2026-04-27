from __future__ import annotations

from fastapi import APIRouter

from ...services import news as news_service

router = APIRouter(prefix="/news", tags=["news"])


@router.get("")
def latest(symbol: str | None = None) -> list[dict]:
    return news_service.latest(symbol=symbol)
