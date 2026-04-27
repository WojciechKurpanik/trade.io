"""User CRUD service."""

from __future__ import annotations

import uuid
from datetime import datetime

from ..azure.storage import get_store
from ..config import get_settings
from ..core.exceptions import NotFound
from ..core.security import hash_password
from ..models.user import (
    AuthProvider,
    KnowledgeLevel,
    RiskProfile,
    Tier,
    User,
    UserCreate,
    UserUpdate,
)

USERS = "users"


def _container() -> str:
    return get_settings().azure_cosmos_users_container


def get(user_id: str) -> User:
    raw = get_store().get(_container(), user_id)
    if raw is None:
        raise NotFound(f"User {user_id} not found")
    return User.model_validate(raw)


def get_by_email(email: str) -> User | None:
    items = get_store().query(
        _container(), predicate=lambda i: i.get("email") == email
    )
    if not items:
        return None
    return User.model_validate(items[0])


def create(payload: UserCreate) -> User:
    if get_by_email(payload.email) is not None:
        raise ValueError("Email already registered")
    user = User(
        id="u_" + uuid.uuid4().hex[:12],
        email=payload.email,
        display_name=payload.display_name,
        password_hash=hash_password(payload.password),
        tier=Tier.BASIC,
        balance=100.0,
        created_at=datetime.utcnow(),
    )
    get_store().upsert(_container(), user.model_dump(mode="json"))
    return user


def get_or_create_oauth(
    provider: AuthProvider,
    subject: str,
    email: str,
    display_name: str,
) -> User:
    """Look up by (provider, subject) first, fall back to email, else create.

    A user who originally signed up locally can sign in via the same email
    with Google/Apple — we link the existing account to the OAuth subject in
    that case rather than creating a duplicate.
    """
    by_subject = get_store().query(
        _container(),
        predicate=lambda i: (
            i.get("auth_provider") == provider.value
            and i.get("auth_subject") == subject
        ),
    )
    if by_subject:
        return User.model_validate(by_subject[0])

    existing = get_by_email(email)
    if existing is not None:
        linked = existing.model_copy(
            update={"auth_provider": provider, "auth_subject": subject}
        )
        get_store().upsert(_container(), linked.model_dump(mode="json"))
        return linked

    user = User(
        id="u_" + uuid.uuid4().hex[:12],
        email=email,
        display_name=display_name or email.split("@")[0],
        password_hash=None,
        auth_provider=provider,
        auth_subject=subject,
        tier=Tier.BASIC,
        balance=100.0,
        created_at=datetime.utcnow(),
    )
    get_store().upsert(_container(), user.model_dump(mode="json"))
    return user


def update(user_id: str, patch: UserUpdate) -> User:
    user = get(user_id)
    data = user.model_dump()
    if patch.display_name is not None:
        data["display_name"] = patch.display_name
    if patch.knowledge_level is not None:
        data["knowledge_level"] = (
            patch.knowledge_level.value
            if isinstance(patch.knowledge_level, KnowledgeLevel)
            else patch.knowledge_level
        )
    if patch.risk_profile is not None:
        data["risk_profile"] = (
            patch.risk_profile.value
            if isinstance(patch.risk_profile, RiskProfile)
            else patch.risk_profile
        )
    if patch.mentor_id is not None:
        data["mentor_id"] = patch.mentor_id
    if patch.avatar_url is not None:
        data["avatar_url"] = patch.avatar_url
    refreshed = User.model_validate(data)
    get_store().upsert(_container(), refreshed.model_dump(mode="json"))
    return refreshed


def adjust_balance(user_id: str, delta: float) -> User:
    user = get(user_id)
    user = user.model_copy(update={"balance": user.balance + delta})
    get_store().upsert(_container(), user.model_dump(mode="json"))
    return user
