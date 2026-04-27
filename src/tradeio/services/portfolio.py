"""Order placement and position tracking.

Order matching is intentionally simple: market orders fill at the latest
quote, limit orders fill on a best-effort basis when the next quote crosses
the limit. Stop-loss / take-profit are checked on every mark-to-market call.
"""

from __future__ import annotations

import uuid
from datetime import datetime, timezone

from ..azure.storage import get_store
from ..config import get_settings
from ..core.exceptions import InsufficientFunds, NotFound
from ..models.order import Order, OrderSide, OrderType, Position
from . import market_data, users as users_service


def _container() -> str:
    return get_settings().azure_cosmos_trades_container


def open_position(user_id: str, order: Order) -> Position:
    user = users_service.get(user_id)
    q = market_data.quote(order.symbol)
    fill = q.price if order.type == OrderType.MARKET else (order.limit_price or q.price)

    cost = fill * order.qty
    if order.side == OrderSide.BUY and cost > user.balance:
        raise InsufficientFunds(
            f"Need ${cost:.2f}, have ${user.balance:.2f} of artificial balance."
        )

    pos = Position(
        id="p_" + uuid.uuid4().hex[:12],
        user_id=user_id,
        symbol=order.symbol.upper(),
        side=order.side,
        qty=order.qty,
        entry=fill,
        current=fill,
        stop_loss=order.stop_loss,
        take_profit=order.take_profit,
        opened_at=datetime.now(timezone.utc),
    )
    get_store().upsert(_container(), pos.model_dump(mode="json"))

    if order.side == OrderSide.BUY:
        users_service.adjust_balance(user_id, -cost)
    return pos


def list_positions(user_id: str, *, include_closed: bool = False) -> list[Position]:
    items = get_store().query(
        _container(),
        predicate=lambda i: i.get("user_id") == user_id
        and (include_closed or i.get("closed_at") is None),
    )
    return [Position.model_validate(i) for i in items]


def mark_to_market(user_id: str) -> list[Position]:
    """Refresh `current` from latest quotes; auto-close on SL/TP triggers."""
    positions = list_positions(user_id)
    refreshed: list[Position] = []
    for p in positions:
        q = market_data.quote(p.symbol)
        triggered_close: float | None = None
        if p.side == OrderSide.BUY:
            if p.stop_loss is not None and q.price <= p.stop_loss:
                triggered_close = p.stop_loss
            elif p.take_profit is not None and q.price >= p.take_profit:
                triggered_close = p.take_profit
        else:
            if p.stop_loss is not None and q.price >= p.stop_loss:
                triggered_close = p.stop_loss
            elif p.take_profit is not None and q.price <= p.take_profit:
                triggered_close = p.take_profit

        if triggered_close is not None:
            refreshed.append(close_position(p.id, exit_price=triggered_close))
            continue

        updated = p.model_copy(update={"current": q.price})
        get_store().upsert(_container(), updated.model_dump(mode="json"))
        refreshed.append(updated)
    return refreshed


def close_position(position_id: str, *, exit_price: float | None = None) -> Position:
    raw = get_store().get(_container(), position_id)
    if raw is None:
        raise NotFound(f"Position {position_id} not found")
    pos = Position.model_validate(raw)
    if pos.closed_at is not None:
        return pos

    price = exit_price if exit_price is not None else market_data.quote(pos.symbol).price
    sign = 1 if pos.side == OrderSide.BUY else -1
    realized = (price - pos.entry) * pos.qty * sign

    pos = pos.model_copy(
        update={
            "current": price,
            "closed_at": datetime.now(timezone.utc),
            "realized_pnl": realized,
        }
    )
    get_store().upsert(_container(), pos.model_dump(mode="json"))

    # Refund proceeds. For a BUY/long, the user gets back qty * exit price.
    # For a SELL/short, no balance was withdrawn at open, but realized pnl
    # still moves the balance.
    if pos.side == OrderSide.BUY:
        users_service.adjust_balance(pos.user_id, pos.qty * price)
    else:
        users_service.adjust_balance(pos.user_id, realized)

    return pos
