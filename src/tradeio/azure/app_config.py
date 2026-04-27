"""Azure App Configuration loader.

If `AZURE_APP_CONFIG_ENDPOINT` is set, fetch all keys at startup and merge them
into the in-memory settings. Anything not found falls back to env / defaults.
"""

from __future__ import annotations

import logging

from ..config import Settings, get_settings
from .identity import get_credential

log = logging.getLogger(__name__)


def hydrate(settings: Settings | None = None) -> Settings:
    s = settings or get_settings()
    if not s.azure_app_config_endpoint:
        return s
    credential = get_credential()
    if credential is None:
        log.warning("Azure App Configuration endpoint set but no credential available.")
        return s
    try:
        from azure.appconfiguration import AzureAppConfigurationClient
    except ImportError:
        log.warning("azure-appconfiguration not installed; skipping App Config hydration.")
        return s

    client = AzureAppConfigurationClient(s.azure_app_config_endpoint, credential)
    try:
        for setting in client.list_configuration_settings():
            attr = setting.key.lower().replace("-", "_").replace(":", "_")
            if hasattr(s, attr):
                setattr(s, attr, setting.value)
    except Exception as exc:  # noqa: BLE001
        log.warning("App Config hydration failed: %s", exc)
    return s
