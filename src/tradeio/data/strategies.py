"""Strategy catalog. Each strategy lists its difficulty and exercise count."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Literal


@dataclass(frozen=True)
class Strategy:
    id: str
    name: str
    short_desc: str
    full_desc: str
    difficulty: Literal["easy", "mid", "hard"]
    category: Literal["price-action", "pattern", "indicator", "macro", "orderflow"]
    exercise_count: int
    mentor_ids: tuple[str, ...]


STRATEGIES: list[Strategy] = [
    Strategy("trend", "Trend Trading",
             "Buy higher highs and higher lows; sell the inverse.",
             "Identify market structure (HH/HL or LH/LL); enter on pullback into a confirmed trend.",
             "easy", "price-action", 18, ("jon", "anna")),
    Strategy("ma", "Moving Averages",
             "Use EMAs/SMAs to define trend and dynamic support/resistance.",
             "Fast/slow MA crosses, the 20/50/200 EMA stack, and pullback-to-MA entries.",
             "easy", "indicator", 16, ("jon",)),
    Strategy("sr", "Support & Resistance",
             "Map horizontal levels where buyers and sellers historically clash.",
             "Drawing rules, breakout vs. fakeout filters, role-reversal of broken levels.",
             "easy", "price-action", 15, ("jon", "mike", "anna")),
    Strategy("hs", "Head & Shoulders",
             "Classic reversal pattern with neckline-break confirmation.",
             "Anatomy of the pattern, neckline drawing, measured-move targets.",
             "mid", "pattern", 17, ("anna",)),
    Strategy("fvg", "Fair Value Gap",
             "3-candle imbalances that often act as magnets for price.",
             "How an FVG forms, mitigation rules, bullish vs. bearish FVGs.",
             "mid", "price-action", 20, ("anna", "mike")),
    Strategy("ict", "ICT Concepts",
             "Liquidity, order blocks, breaker blocks, kill zones.",
             "External/internal liquidity sweeps, equal highs/lows, OBs, session windows.",
             "hard", "orderflow", 22, ("mike",)),
    Strategy("vwap", "VWAP",
             "Volume-weighted average price as intraday fair value.",
             "Mean reversion to VWAP, anchored VWAPs, std-dev bands.",
             "mid", "indicator", 16, ("mike", "jordan")),
    Strategy("tape", "Tape Reading",
             "Read print-by-print flow on liquid moments.",
             "Aggressive vs. passive prints, absorption, spoofing tells.",
             "hard", "orderflow", 15, ("jordan",)),
    Strategy("meanrev", "Mean Reversion",
             "Fade extremes when statistically extended.",
             "Z-scoring price relative to a moving mean; regime detection.",
             "mid", "indicator", 18, ("sam", "jordan")),
    Strategy("breakout", "Breakouts",
             "Trade out of consolidation in the direction of the impulse.",
             "Volatility contraction patterns, range-expansion entries.",
             "mid", "pattern", 16, ("jon", "anna")),
]


def by_id(strategy_id: str) -> Strategy | None:
    return next((s for s in STRATEGIES if s.id == strategy_id), None)


def for_mentor(mentor_id: str) -> list[Strategy]:
    return [s for s in STRATEGIES if mentor_id in s.mentor_ids]
