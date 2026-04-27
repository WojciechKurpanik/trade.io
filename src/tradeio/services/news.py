"""News aggregation.

This is a thin placeholder. In production it polls one or more vendors
(e.g., NewsAPI, Yahoo Finance RSS, Bloomberg if licensed), de-duplicates,
caches in Blob, and exposes a few-minute-old snapshot to the API.
"""

from __future__ import annotations

import time
from threading import Lock

_CACHE: dict[str, list[dict]] = {}
_CACHE_AT: dict[str, float] = {}
_CACHE_TTL_S = 180  # 3-minute refresh window
_LOCK = Lock()


def _fallback_headlines() -> list[dict]:
    return [
        {
            "id": "1",
            "source": "Reuters",
            "headline": "Tech leads pre-market gains as bond yields ease",
            "excerpt": "Risk assets bid in early US trade as long-end yields back off.",
            "published_at": "2 minutes ago",
            "symbols": ["NDX", "AAPL", "NVDA"],
        },
        {
            "id": "2",
            "source": "Bloomberg",
            "headline": "NVIDIA pops 3% on data-center upgrade cycle commentary",
            "excerpt": "Channel checks pointed to higher-than-expected mix of new silicon.",
            "published_at": "14 minutes ago",
            "symbols": ["NVDA"],
        },
        {
            "id": "3",
            "source": "WSJ",
            "headline": "Fed minutes: members split on pace of further cuts",
            "excerpt": "A divided committee debated trajectory through the back half.",
            "published_at": "38 minutes ago",
            "symbols": [],
        },
    ]


def latest(*, symbol: str | None = None) -> list[dict]:
    key = symbol or "_all"
    now = time.time()
    with _LOCK:
        if key in _CACHE and (now - _CACHE_AT.get(key, 0)) < _CACHE_TTL_S:
            return _CACHE[key]

    items = _fetch(symbol)
    with _LOCK:
        _CACHE[key] = items
        _CACHE_AT[key] = now
    return items


def _fetch(symbol: str | None) -> list[dict]:
    """Replace with real vendor calls (NewsAPI / Yahoo RSS / etc.)."""
    items = _fallback_headlines()
    if symbol:
        items = [i for i in items if symbol.upper() in (i.get("symbols") or [])]
    return items
