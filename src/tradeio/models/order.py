from __future__ import annotations

from datetime import datetime
from enum import Enum

from pydantic import BaseModel, Field


class OrderSide(str, Enum):
    BUY = "buy"
    SELL = "sell"


class OrderType(str, Enum):
    MARKET = "market"
    LIMIT = "limit"


class Order(BaseModel):
    symbol: str
    side: OrderSide
    qty: float = Field(gt=0)
    type: OrderType = OrderType.MARKET
    limit_price: float | None = None
    stop_loss: float | None = None
    take_profit: float | None = None


class Position(BaseModel):
    """An open simulated position."""

    id: str
    user_id: str
    symbol: str
    side: OrderSide  # buy = long, sell = short
    qty: float
    entry: float
    current: float
    stop_loss: float | None = None
    take_profit: float | None = None
    opened_at: datetime
    closed_at: datetime | None = None
    realized_pnl: float | None = None

    @property
    def pnl(self) -> float:
        sign = 1 if self.side == OrderSide.BUY else -1
        return (self.current - self.entry) * self.qty * sign

    @property
    def pnl_pct(self) -> float:
        if self.entry == 0:
            return 0.0
        sign = 1 if self.side == OrderSide.BUY else -1
        return ((self.current - self.entry) / self.entry) * 100.0 * sign
