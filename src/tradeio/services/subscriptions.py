"""Subscription tier benefits, AI quota tracking, monthly active bonus."""

from __future__ import annotations

from datetime import datetime, timezone

from ..core.exceptions import QuotaExceeded
from ..data.subscriptions import TIERS, TierBenefits
from ..models.user import Tier
from . import users as users_service


def get_tier(tier: Tier | str) -> TierBenefits:
    return TIERS[str(tier.value if isinstance(tier, Tier) else tier)]


def consume_ai_query(user_id: str, *, model: str = "standard") -> TierBenefits:
    """Increment the user's monthly AI query counter, raising on exhaustion."""
    user = users_service.get(user_id)
    benefits = get_tier(user.tier)
    if benefits.ai_query_quota is not None:
        if user.ai_queries_used_this_month >= benefits.ai_query_quota:
            raise QuotaExceeded(
                f"Monthly AI quota of {benefits.ai_query_quota} exhausted on the {benefits.name} tier."
            )

    new_count = user.ai_queries_used_this_month + 1
    refreshed = user.model_copy(update={"ai_queries_used_this_month": new_count})
    from ..azure.storage import get_store
    from ..config import get_settings

    get_store().upsert(get_settings().azure_cosmos_users_container, refreshed.model_dump(mode="json"))
    return benefits


def apply_monthly_active_bonus(user_id: str, *, last_active_month: datetime) -> float:
    """Apply the activity bonus for whichever tier the user is on. Returns the
    amount credited.

    Caller decides eligibility (e.g. at least one login in the prior month);
    this function just credits."""
    user = users_service.get(user_id)
    benefits = get_tier(user.tier)
    if benefits.monthly_active_bonus <= 0:
        return 0.0
    users_service.adjust_balance(user_id, benefits.monthly_active_bonus)
    _ = last_active_month  # reserved for future audit logging
    return benefits.monthly_active_bonus


def buy_credits(user_id: str, usd_amount: float) -> float:
    """Top up artificial-USD balance. Applies the user's tier discount."""
    user = users_service.get(user_id)
    benefits = get_tier(user.tier)
    discount = benefits.credit_purchase_discount_pct / 100.0
    credited = usd_amount * (1 + discount)
    users_service.adjust_balance(user_id, credited)
    return credited


def reset_monthly_quotas() -> int:
    """Cron-style reset of `ai_queries_used_this_month` for every user.

    Wired up by an Azure Functions schedule in production. Returns the number
    of users reset."""
    from ..azure.storage import get_store
    from ..config import get_settings

    container = get_settings().azure_cosmos_users_container
    store = get_store()
    users = store.query(container)
    now = datetime.now(timezone.utc)
    for u in users:
        u["ai_queries_used_this_month"] = 0
        u["quota_reset_at"] = now.isoformat()
        store.upsert(container, u)
    return len(users)
