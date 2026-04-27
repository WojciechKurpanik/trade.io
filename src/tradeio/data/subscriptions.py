"""Subscription tier benefits."""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class TierBenefits:
    id: str
    name: str
    starting_balance: float
    monthly_active_bonus: float
    ai_query_quota: int | None  # None = unlimited
    ai_high_quota: int  # high-end model queries before falling to standard
    credit_purchase_discount_pct: float
    monthly_price_usd: float


TIERS: dict[str, TierBenefits] = {
    "basic":   TierBenefits("basic",   "Basic",   100.0,  10.0,  0,    0,    0.0,  0.0),
    "plus":    TierBenefits("plus",    "Plus",    100.0,  20.0,  50,   50,   2.0,  9.0),
    "premium": TierBenefits("premium", "Premium", 100.0, 100.0,  250,  250,  5.0,  24.0),
    "max":     TierBenefits("max",     "Max",     100.0, 500.0,  None, 1000, 10.0, 59.0),
}
