from __future__ import annotations

from dataclasses import asdict

from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel

from ...data.subscriptions import TIERS
from ...models.user import Tier, User, UserPublic, UserUpdate
from ...services import users as users_service
from ..deps import CurrentUser

router = APIRouter(prefix="/subscriptions", tags=["subscriptions"])


@router.get("/tiers")
def tiers() -> list[dict]:
    return [asdict(t) for t in TIERS.values()]


class TierChange(BaseModel):
    tier: Tier


@router.post("/me", response_model=UserPublic)
def change_tier(payload: TierChange, user: User = CurrentUser) -> UserPublic:
    if payload.tier.value not in TIERS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Unknown tier"
        )
    # Tier itself isn't editable via UserUpdate (kept off the public surface);
    # update directly then re-read.
    refreshed = users_service.update(user.id, UserUpdate())
    refreshed = refreshed.model_copy(update={"tier": payload.tier})
    from ...azure.storage import get_store
    from ...config import get_settings

    get_store().upsert(
        get_settings().azure_cosmos_users_container, refreshed.model_dump(mode="json")
    )
    return UserPublic.from_user(refreshed)
