from __future__ import annotations

from fastapi import APIRouter, HTTPException, status

from ...core.exceptions import InsufficientFunds, NotFound
from ...models.order import Order, Position
from ...models.user import User
from ...services import portfolio as portfolio_service
from ..deps import CurrentUser

router = APIRouter(prefix="/portfolio", tags=["portfolio"])


@router.get("/positions", response_model=list[Position])
def list_positions(
    include_closed: bool = False, user: User = CurrentUser
) -> list[Position]:
    return portfolio_service.list_positions(user.id, include_closed=include_closed)


@router.post("/orders", response_model=Position)
def place_order(order: Order, user: User = CurrentUser) -> Position:
    try:
        return portfolio_service.open_position(user.id, order)
    except InsufficientFunds as exc:
        raise HTTPException(
            status_code=status.HTTP_402_PAYMENT_REQUIRED, detail=str(exc)
        ) from exc


@router.post("/positions/{position_id}/close", response_model=Position)
def close_position(position_id: str, user: User = CurrentUser) -> Position:
    try:
        pos = portfolio_service.close_position(position_id)
    except NotFound as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc
    if pos.user_id != user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="Not your position"
        )
    return pos


@router.post("/mark", response_model=list[Position])
def mark(user: User = CurrentUser) -> list[Position]:
    """Refresh `current` price for every open position. Triggers SL/TP closes."""
    return portfolio_service.mark_to_market(user.id)
