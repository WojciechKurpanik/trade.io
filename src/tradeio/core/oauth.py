"""OAuth ID token verification for Sign in with Google and Sign in with Apple.

Both providers issue RS256-signed JWTs whose public keys are published as JWKS.
We fetch and cache the JWKS, verify the signature and standard claims (`iss`,
`aud`, `exp`), and return a normalized identity. Real verification only — no
dev-mode bypass; if a client_id is not configured the route returns 503.
"""

from __future__ import annotations

import time
from dataclasses import dataclass
from typing import Any

import httpx
from jose import jwt
from jose.exceptions import JWTError

from ..config import get_settings

GOOGLE_ISSUERS = {"https://accounts.google.com", "accounts.google.com"}
GOOGLE_CERTS_URL = "https://www.googleapis.com/oauth2/v3/certs"
APPLE_ISSUER = "https://appleid.apple.com"
APPLE_KEYS_URL = "https://appleid.apple.com/auth/keys"

_JWKS_TTL_SEC = 3600
_jwks_cache: dict[str, tuple[float, dict[str, Any]]] = {}


@dataclass
class OAuthIdentity:
    subject: str
    email: str
    display_name: str


class OAuthError(ValueError):
    """Token failed verification."""


class OAuthNotConfigured(RuntimeError):
    """Provider client_id is not set."""


def _get_jwks(url: str) -> dict[str, Any]:
    cached = _jwks_cache.get(url)
    now = time.time()
    if cached and now - cached[0] < _JWKS_TTL_SEC:
        return cached[1]
    resp = httpx.get(url, timeout=10.0)
    resp.raise_for_status()
    jwks = resp.json()
    _jwks_cache[url] = (now, jwks)
    return jwks


def _find_key(jwks: dict[str, Any], kid: str) -> dict[str, Any] | None:
    for key in jwks.get("keys", []):
        if key.get("kid") == kid:
            return key
    return None


def _verify_rs256(token: str, jwks_url: str, *, audience: str, issuer: str | set[str]) -> dict[str, Any]:
    try:
        header = jwt.get_unverified_header(token)
    except JWTError as exc:
        raise OAuthError(f"Malformed token header: {exc}") from exc
    kid = header.get("kid")
    if not kid:
        raise OAuthError("Token header missing 'kid'")

    jwks = _get_jwks(jwks_url)
    key = _find_key(jwks, kid)
    if key is None:
        # Refresh once in case Apple/Google rotated keys.
        _jwks_cache.pop(jwks_url, None)
        jwks = _get_jwks(jwks_url)
        key = _find_key(jwks, kid)
    if key is None:
        raise OAuthError("Signing key not found in provider JWKS")

    try:
        claims = jwt.decode(
            token,
            key,
            algorithms=[key.get("alg", "RS256")],
            audience=audience,
            options={"verify_at_hash": False},
        )
    except JWTError as exc:
        raise OAuthError(f"Token verification failed: {exc}") from exc

    iss = claims.get("iss")
    if isinstance(issuer, set):
        if iss not in issuer:
            raise OAuthError(f"Unexpected issuer: {iss}")
    elif iss != issuer:
        raise OAuthError(f"Unexpected issuer: {iss}")

    return claims


def verify_google_id_token(token: str) -> OAuthIdentity:
    client_id = get_settings().google_client_id
    if not client_id:
        raise OAuthNotConfigured("GOOGLE_CLIENT_ID is not configured")
    claims = _verify_rs256(token, GOOGLE_CERTS_URL, audience=client_id, issuer=GOOGLE_ISSUERS)
    email = claims.get("email")
    if not email:
        raise OAuthError("Google token missing 'email' claim — request the 'email' scope")
    return OAuthIdentity(
        subject=str(claims["sub"]),
        email=str(email),
        display_name=str(claims.get("name") or str(email).split("@")[0]),
    )


def verify_apple_id_token(token: str, *, fallback_name: str | None = None) -> OAuthIdentity:
    """Verify an Apple ID token.

    Apple only returns `name` in the *initial* authorization payload (not the
    ID token), so the frontend forwards it as `fallback_name` on first sign-in.
    Email may be a private relay address.
    """
    client_id = get_settings().apple_client_id
    if not client_id:
        raise OAuthNotConfigured("APPLE_CLIENT_ID is not configured")
    claims = _verify_rs256(token, APPLE_KEYS_URL, audience=client_id, issuer=APPLE_ISSUER)
    sub = str(claims["sub"])
    email = claims.get("email")
    return OAuthIdentity(
        subject=sub,
        email=str(email) if email else f"{sub}@privaterelay.appleid.com",
        display_name=fallback_name or (str(email).split("@")[0] if email else "Apple user"),
    )
