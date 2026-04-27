"""Mentor catalog. Mirrored on the frontend; kept in sync deliberately."""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class Mentor:
    id: str
    name: str
    style: str
    tagline: str
    bio: str
    strategies: tuple[str, ...]
    vibe: str  # 'formal' | 'business-casual' | 'casual'


MENTORS: list[Mentor] = [
    Mentor(
        id="jon",
        name="Jon",
        style="Position Trading",
        tagline="Patience compounds. Hold the thesis until the chart breaks it.",
        bio="Weekly/monthly horizons. Macro context, sizing, avoiding over-trading.",
        strategies=("trend", "ma", "sr", "breakout"),
        vibe="formal",
    ),
    Mentor(
        id="anna",
        name="Anna",
        style="Swing Trading",
        tagline="Trade the wave, not the weather.",
        bio="Days-to-weeks holds. Pullback entries inside confirmed trends.",
        strategies=("trend", "fvg", "hs", "breakout"),
        vibe="business-casual",
    ),
    Mentor(
        id="mike",
        name="Mike",
        style="Day Trading",
        tagline="In by the open, flat by the close.",
        bio="Intraday only. Order-flow reading, liquidity sweeps, opening range.",
        strategies=("ict", "vwap", "sr", "fvg"),
        vibe="business-casual",
    ),
    Mentor(
        id="jordan",
        name="Jordan",
        style="Scalping",
        tagline="Small edges. Many bites. Iron rules.",
        bio="1-5 minute charts; tape reading and book reading on liquid names.",
        strategies=("tape", "vwap", "meanrev"),
        vibe="casual",
    ),
    Mentor(
        id="sam",
        name="Sam",
        style="Algorithmic",
        tagline="If it cannot be back-tested, it cannot be trusted.",
        bio="Systems engineer's view of markets: rules, signals, validation.",
        strategies=("meanrev", "trend"),
        vibe="formal",
    ),
]


def by_id(mentor_id: str) -> Mentor | None:
    return next((m for m in MENTORS if m.id == mentor_id), None)
