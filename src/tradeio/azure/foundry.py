"""AI Foundry / Azure OpenAI client wrapper.

Two deployments are exposed:
 - `high` — premium / unlimited tier (e.g. gpt-4o)
 - `standard` — entry tier (e.g. gpt-4o-mini)

When endpoint/key are blank, `chat()` returns a canned message so the rest of
the app keeps working in offline dev.
"""

from __future__ import annotations

from typing import Iterable

from ..config import get_settings


class FoundryClient:
    def __init__(self) -> None:
        self._client = None
        self._init()

    def _init(self) -> None:
        settings = get_settings()
        if not (settings.azure_openai_endpoint and settings.azure_openai_api_key):
            return
        try:
            from openai import AzureOpenAI

            self._client = AzureOpenAI(
                azure_endpoint=settings.azure_openai_endpoint,
                api_key=settings.azure_openai_api_key,
                api_version=settings.azure_openai_api_version,
            )
        except ImportError:
            self._client = None

    @property
    def is_live(self) -> bool:
        return self._client is not None

    def chat(self, messages: Iterable[dict], *, model: str = "standard") -> str:
        settings = get_settings()
        deployment = (
            settings.azure_openai_high_deployment
            if model == "high"
            else settings.azure_openai_standard_deployment
        )

        if not self.is_live:
            # Offline canned response — good enough to drive the UI.
            user_msg = next((m for m in reversed(list(messages)) if m.get("role") == "user"), {})
            return (
                "[offline mode] I would analyze: "
                f"\"{user_msg.get('content', '')}\". "
                "Configure AZURE_OPENAI_ENDPOINT and AZURE_OPENAI_API_KEY to enable real responses."
            )

        completion = self._client.chat.completions.create(  # type: ignore[union-attr]
            model=deployment,
            messages=list(messages),
            temperature=0.4,
        )
        return completion.choices[0].message.content or ""


_singleton: FoundryClient | None = None


def get_foundry() -> FoundryClient:
    global _singleton
    if _singleton is None:
        _singleton = FoundryClient()
    return _singleton
