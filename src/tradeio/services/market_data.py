"""Market-data service.

Wraps yfinance with a tiny in-process cache so we don't hammer Yahoo on every
chart load. Returns Pydantic models the API can serialize directly.
"""

from __future__ import annotations

import time
from datetime import datetime, timezone
from threading import Lock
from typing import Literal

from ..models.market import Candle, Quote

Interval = Literal["1m", "5m", "15m", "1h", "1d", "1wk", "1mo"]
Period = Literal["1d", "5d", "1mo", "3mo", "6mo", "1y", "2y", "5y", "10y", "max"]

_CACHE: dict[tuple[str, Interval, Period], tuple[float, list[Candle]]] = {}
_QUOTE_CACHE: dict[str, tuple[float, Quote]] = {}
_CACHE_TTL_S = 30
_LOCK = Lock()


def candles(symbol: str, *, interval: Interval = "1d", period: Period = "6mo") -> list[Candle]:
    key = (symbol.upper(), interval, period)
    now = time.time()
    with _LOCK:
        cached = _CACHE.get(key)
        if cached and (now - cached[0]) < _CACHE_TTL_S:
            return cached[1]

    bars = _fetch_candles(symbol, interval=interval, period=period)
    with _LOCK:
        _CACHE[key] = (now, bars)
    return bars


def quote(symbol: str) -> Quote:
    sym = symbol.upper()
    now = time.time()
    with _LOCK:
        cached = _QUOTE_CACHE.get(sym)
        if cached and (now - cached[0]) < _CACHE_TTL_S:
            return cached[1]

    q = _fetch_quote(sym)
    with _LOCK:
        _QUOTE_CACHE[sym] = (now, q)
    return q


# --- Private --------------------------------------------------------------- #


def _fetch_candles(symbol: str, *, interval: Interval, period: Period) -> list[Candle]:
    try:
        import yfinance as yf

        ticker = yf.Ticker(symbol)
        df = ticker.history(period=period, interval=interval, auto_adjust=False)
        if df is None or df.empty:
            return _mock_candles(symbol)
        out: list[Candle] = []
        for ts, row in df.iterrows():
            ts_dt = ts.to_pydatetime() if hasattr(ts, "to_pydatetime") else ts
            out.append(
                Candle(
                    time=ts_dt,
                    open=float(row["Open"]),
                    high=float(row["High"]),
                    low=float(row["Low"]),
                    close=float(row["Close"]),
                    volume=float(row.get("Volume", 0.0)) if "Volume" in row else None,
                )
            )
        return out
    except Exception:
        return _mock_candles(symbol)


def _fetch_quote(symbol: str) -> Quote:
    try:
        import yfinance as yf

        ticker = yf.Ticker(symbol)
        info = ticker.fast_info  # cheaper than .info
        last_price = float(info["last_price"])
        prev_close = float(info["previous_close"])
        change_pct = ((last_price - prev_close) / prev_close * 100.0) if prev_close else 0.0
        name = getattr(ticker, "info", {}).get("shortName", symbol) if hasattr(ticker, "info") else symbol
        return Quote(
            symbol=symbol,
            name=name or symbol,
            price=last_price,
            change_pct=change_pct,
            timestamp=datetime.now(timezone.utc),
        )
    except Exception:
        return _mock_quote(symbol)


def _mock_candles(symbol: str) -> list[Candle]:
    """Deterministic-ish fallback so the app keeps working without network."""
    import math
    import random

    rng = random.Random(sum(ord(c) for c in symbol))
    price = 50 + (sum(ord(c) for c in symbol) % 200)
    out: list[Candle] = []
    now = datetime.now(timezone.utc)
    for i in range(180, 0, -1):
        drift = rng.uniform(-1.5, 1.5) + math.sin(i / 10) * 0.5
        opn = price
        cls = price + drift
        hi = max(opn, cls) + rng.uniform(0, 1.5)
        lo = min(opn, cls) - rng.uniform(0, 1.5)
        out.append(
            Candle(
                time=datetime.fromtimestamp(now.timestamp() - i * 86400, tz=timezone.utc),
                open=round(opn, 2),
                high=round(hi, 2),
                low=round(lo, 2),
                close=round(cls, 2),
                volume=rng.uniform(1e5, 1e7),
            )
        )
        price = cls
    return out


def _mock_quote(symbol: str) -> Quote:
    bars = _mock_candles(symbol)
    last = bars[-1]
    prev = bars[-2]
    return Quote(
        symbol=symbol,
        name=symbol,
        price=last.close,
        change_pct=((last.close - prev.close) / prev.close * 100.0) if prev.close else 0.0,
        timestamp=datetime.now(timezone.utc),
    )
