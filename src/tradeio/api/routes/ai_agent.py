from __future__ import annotations

from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel

from ...core.exceptions import QuotaExceeded
from ...models.user import User
from ...services import ai_agent
from ..deps import CurrentUser

router = APIRouter(prefix="/ai", tags=["ai"])


class ChatTurn(BaseModel):
    role: str  # 'user' | 'assistant' | 'system'
    content: str


class ChatRequest(BaseModel):
    message: str
    history: list[ChatTurn] = []


@router.post("/chat")
def chat(payload: ChatRequest, user: User = CurrentUser) -> dict:
    try:
        return ai_agent.chat(
            user.id,
            payload.message,
            history=[t.model_dump() for t in payload.history],
        )
    except QuotaExceeded as exc:
        raise HTTPException(
            status_code=status.HTTP_402_PAYMENT_REQUIRED, detail=str(exc)
        ) from exc
