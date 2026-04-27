"""Runtime configuration.

Settings are loaded from `.env` first, then any keys present in Azure App
Configuration override them at startup. Anything Azure-related left blank
keeps the service in offline / in-memory mode.
"""

from __future__ import annotations

from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    # --- App ---
    env: str = Field("dev", alias="TRADEIO_ENV")
    log_level: str = Field("INFO", alias="TRADEIO_LOG_LEVEL")
    cors_origins: str = Field("http://localhost:5173", alias="TRADEIO_CORS_ORIGINS")

    jwt_secret: str = Field("dev-secret-change-me", alias="TRADEIO_JWT_SECRET")
    jwt_ttl_min: int = Field(720, alias="TRADEIO_JWT_TTL_MIN")

    # --- Azure Identity ---
    azure_tenant_id: str = Field("", alias="AZURE_TENANT_ID")
    azure_client_id: str = Field("", alias="AZURE_CLIENT_ID")
    azure_client_secret: str = Field("", alias="AZURE_CLIENT_SECRET")
    azure_app_config_endpoint: str = Field("", alias="AZURE_APP_CONFIG_ENDPOINT")

    # --- Azure Storage ---
    azure_blob_connection_string: str = Field("", alias="AZURE_BLOB_CONNECTION_STRING")
    azure_cosmos_endpoint: str = Field("", alias="AZURE_COSMOS_ENDPOINT")
    azure_cosmos_key: str = Field("", alias="AZURE_COSMOS_KEY")
    azure_cosmos_database: str = Field("tradeio", alias="AZURE_COSMOS_DATABASE")
    azure_cosmos_users_container: str = Field("users", alias="AZURE_COSMOS_USERS_CONTAINER")
    azure_cosmos_trades_container: str = Field("trades", alias="AZURE_COSMOS_TRADES_CONTAINER")
    azure_cosmos_progress_container: str = Field(
        "progress", alias="AZURE_COSMOS_PROGRESS_CONTAINER"
    )

    # --- Azure OpenAI / AI Foundry ---
    azure_openai_endpoint: str = Field("", alias="AZURE_OPENAI_ENDPOINT")
    azure_openai_api_key: str = Field("", alias="AZURE_OPENAI_API_KEY")
    azure_openai_api_version: str = Field("2024-08-01-preview", alias="AZURE_OPENAI_API_VERSION")
    azure_openai_high_deployment: str = Field("gpt-4o", alias="AZURE_OPENAI_HIGH_DEPLOYMENT")
    azure_openai_standard_deployment: str = Field(
        "gpt-4o-mini", alias="AZURE_OPENAI_STANDARD_DEPLOYMENT"
    )

    # --- OAuth (Sign in with Google / Apple) ---
    google_client_id: str = Field("", alias="GOOGLE_CLIENT_ID")
    apple_client_id: str = Field("", alias="APPLE_CLIENT_ID")

    # --- Market data ---
    yf_rate_limit_per_min: int = Field(60, alias="YF_RATE_LIMIT_PER_MIN")

    # --- Computed ---
    @property
    def azure_enabled(self) -> bool:
        """True only if there is at least one Azure resource configured."""
        return bool(
            self.azure_cosmos_endpoint
            or self.azure_blob_connection_string
            or self.azure_openai_endpoint
        )

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()
