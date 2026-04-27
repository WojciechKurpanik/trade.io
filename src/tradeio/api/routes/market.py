from __future__ import annotations

from typing import Literal

from fastapi import APIRouter

from ...models.market import Candle, Quote
from ...services import market_data

router = APIRouter(prefix="/market", tags=["market"])


@router.get("/{symbol}/candles", response_model=list[Candle])
def candles(
    symbol: str,
    interval: Literal["1m", "5m", "15m", "1h", "1d", "1wk", "1mo"] = "1d",
    period: Literal["1d", "5d", "1mo", "3mo", "6mo", "1y", "2y", "5y", "10y", "max"] = "6mo",
) -> list[Candle]:
    return market_data.candles(symbol, interval=interval, period=period)


@router.get("/{symbol}/quote", response_model=Quote)
def quote(symbol: str) -> Quote:
    return market_data.quote(symbol)


@router.post("/quotes", response_model=list[Quote])
def quotes(symbols: list[str]) -> list[Quote]:
    return [market_data.quote(s) for s in symbols]
