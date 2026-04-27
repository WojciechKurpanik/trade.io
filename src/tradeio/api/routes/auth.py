"""Authentication routes.

In production these are thin shims around Microsoft Entra ID. The local
password-based fallback exists so the dev server is usable without a tenant.
Sign in with Google / Apple verify provider-issued ID tokens against the
respective JWKS and create-or-link users by email.
"""

from __future__ import annotations

from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, EmailStr

from ...core.oauth import (
    OAuthError,
    OAuthNotConfigured,
    verify_apple_id_token,
    verify_google_id_token,
)
from ...core.security import issue_token, verify_password
from ...models.user import AuthProvider, User, UserCreate, UserPublic
from ...services import users as users_service

router = APIRouter(prefix="/auth", tags=["auth"])


class LoginPayload(BaseModel):
    email: EmailStr
    password: str


class OAuthPayload(BaseModel):
    id_token: str
    name: str | None = None  # Apple only delivers this on first sign-in


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserPublic


@router.post("/signup", response_model=TokenResponse)
def signup(payload: UserCreate) -> TokenResponse:
    try:
        user: User = users_service.create(payload)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(exc)) from exc
    return TokenResponse(
        access_token=issue_token(user.id),
        user=UserPublic.from_user(user),
    )


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginPayload) -> TokenResponse:
    user = users_service.get_by_email(payload.email)
    if user is None or user.password_hash is None or not verify_password(
        payload.password, user.password_hash
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials"
        )
    return TokenResponse(
        access_token=issue_token(user.id),
        user=UserPublic.from_user(user),
    )


@router.post("/oauth/google", response_model=TokenResponse)
def oauth_google(payload: OAuthPayload) -> TokenResponse:
    try:
        identity = verify_google_id_token(payload.id_token)
    except OAuthNotConfigured as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(exc)
        ) from exc
    except OAuthError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail=str(exc)
        ) from exc
    user = users_service.get_or_create_oauth(
        AuthProvider.GOOGLE, identity.subject, identity.email, identity.display_name
    )
    return TokenResponse(access_token=issue_token(user.id), user=UserPublic.from_user(user))


@router.post("/oauth/apple", response_model=TokenResponse)
def oauth_apple(payload: OAuthPayload) -> TokenResponse:
    try:
        identity = verify_apple_id_token(payload.id_token, fallback_name=payload.name)
    except OAuthNotConfigured as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(exc)
        ) from exc
    except OAuthError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail=str(exc)
        ) from exc
    user = users_service.get_or_create_oauth(
        AuthProvider.APPLE, identity.subject, identity.email, identity.display_name
    )
    return TokenResponse(access_token=issue_token(user.id), user=UserPublic.from_user(user))
