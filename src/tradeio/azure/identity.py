"""Azure credential resolution.

Order of preference:
1. `DefaultAzureCredential` (managed identity in App Service / dev CLI login)
2. `ClientSecretCredential` if explicit env vars are present
3. `None` — caller is expected to fall back to the in-memory stub
"""

from __future__ import annotations

from ..config import get_settings


def get_credential():
    settings = get_settings()
    try:
        from azure.identity import (
            ChainedTokenCredential,
            ClientSecretCredential,
            DefaultAzureCredential,
        )
    except ImportError:
        return None

    chain: list[object] = []
    if settings.azure_client_id and settings.azure_client_secret and settings.azure_tenant_id:
        chain.append(
            ClientSecretCredential(
                tenant_id=settings.azure_tenant_id,
                client_id=settings.azure_client_id,
                client_secret=settings.azure_client_secret,
            )
        )
    chain.append(DefaultAzureCredential(exclude_interactive_browser_credential=True))
    return ChainedTokenCredential(*chain)
