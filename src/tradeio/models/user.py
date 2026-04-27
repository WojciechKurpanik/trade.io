from __future__ import annotations

from datetime import datetime
from enum import Enum

from pydantic import BaseModel, EmailStr, Field


class AuthProvider(str, Enum):
    LOCAL = "local"
    GOOGLE = "google"
    APPLE = "apple"


class KnowledgeLevel(str, Enum):
    NEWBIE = "newbie"
    BEGINNER = "beginner"
    MID = "mid"
    ADVANCED = "advanced"


class RiskProfile(str, Enum):
    CONSERVATIVE = "conservative"
    BALANCED = "balanced"
    AGGRESSIVE = "aggressive"


class Tier(str, Enum):
    BASIC = "basic"
    PLUS = "plus"
    PREMIUM = "premium"
    MAX = "max"


class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8)
    display_name: str = Field(min_length=1, max_length=64)


class UserUpdate(BaseModel):
    display_name: str | None = None
    knowledge_level: KnowledgeLevel | None = None
    risk_profile: RiskProfile | None = None
    mentor_id: str | None = None
    avatar_url: str | None = None


class User(BaseModel):
    """Full user record. Persisted in Cosmos `users` container."""

    id: str
    email: EmailStr
    display_name: str
    password_hash: str | None = None
    auth_provider: AuthProvider = AuthProvider.LOCAL
    auth_subject: str | None = None
    knowledge_level: KnowledgeLevel | None = None
    risk_profile: RiskProfile | None = None
    tier: Tier = Tier.BASIC
    mentor_id: str | None = None
    balance: float = 100.0
    avatar_url: str | None = None
    ai_queries_used_this_month: int = 0
    created_at: datetime = Field(default_factory=datetime.utcnow)


class UserPublic(BaseModel):
    """User shape exposed over the API."""

    id: str
    email: EmailStr
    display_name: str
    knowledge_level: KnowledgeLevel | None = None
    risk_profile: RiskProfile | None = None
    tier: Tier
    mentor_id: str | None = None
    balance: float
    avatar_url: str | None = None
    ai_queries_used_this_month: int = 0

    @classmethod
    def from_user(cls, u: User) -> "UserPublic":
        return cls(
            id=u.id,
            email=u.email,
            display_name=u.display_name,
            knowledge_level=u.knowledge_level,
            risk_profile=u.risk_profile,
            tier=u.tier,
            mentor_id=u.mentor_id,
            balance=u.balance,
            avatar_url=u.avatar_url,
            ai_queries_used_this_month=u.ai_queries_used_this_month,
        )
