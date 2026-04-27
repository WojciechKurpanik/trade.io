from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel


class Candle(BaseModel):
    time: datetime
    open: float
    high: float
    low: float
    close: float
    volume: float | None = None


class Quote(BaseModel):
    symbol: str
    name: str
    price: float
    change_pct: float
    timestamp: datetime
