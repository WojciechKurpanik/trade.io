"""Training exercises and progress tracking."""

from __future__ import annotations

import math
from dataclasses import dataclass

from ..azure.storage import get_store
from ..config import get_settings
from ..data.strategies import STRATEGIES, by_id as strategy_by_id
from ..models.training import ExerciseAttempt, ExerciseResult, ExerciseSummary


@dataclass(frozen=True)
class Exercise:
    id: str
    strategy_id: str
    title: str
    instrument: str
    difficulty: str
    chart_period: str  # yfinance period
    chart_interval: str
    expected: dict[str, object]  # answer-key (TP/SL/zones)
    hint: str


def _build_catalog() -> list[Exercise]:
    """Procedurally fan strategies out into per-strategy exercises.

    Each strategy contributes `exercise_count` exercises. The expected answers
    here are intentionally placeholders — when you wire a real corpus of
    annotated charts, replace `_synth_expected` with a lookup by exercise id.
    """
    out: list[Exercise] = []
    instruments = ["NDX", "SPX", "AAPL", "MSFT", "NVDA", "TSLA", "BTC-USD", "EURUSD=X"]
    for strat in STRATEGIES:
        for i in range(strat.exercise_count):
            sym = instruments[i % len(instruments)]
            out.append(
                Exercise(
                    id=f"{strat.id}-{i + 1:02d}",
                    strategy_id=strat.id,
                    title=f"{strat.name} #{i + 1}: {sym}",
                    instrument=sym,
                    difficulty=strat.difficulty,
                    chart_period="6mo",
                    chart_interval="1d",
                    expected=_synth_expected(strat.id, i),
                    hint=_hint(strat.id),
                )
            )
    return out


def _synth_expected(strategy_id: str, idx: int) -> dict[str, object]:
    base = 100 + idx * 1.7
    return {
        "stop_loss": round(base * 0.98, 2),
        "take_profit": round(base * 1.04, 2),
        "zones": [],
        "strategy": strategy_id,
    }


def _hint(strategy_id: str) -> str:
    hints = {
        "trend": "Find the most recent HH and HL — your stop sits beneath the HL, target the next HH extension.",
        "ma": "Watch the 20/50 cross and how price respects the 200 from the correct side.",
        "sr": "Mark levels touched at least three times. Failure to break is the highest-quality signal.",
        "hs": "Draw the neckline first; the symmetry of the shoulders confirms or invalidates.",
        "fvg": "Bullish FVG = candle 3 low > candle 1 high. Mitigation in that gap is the entry trigger.",
        "ict": "Look for liquidity above swing highs swept before reversal.",
        "vwap": "Anchor VWAP from the day's open; standard deviation bands are your fade levels.",
        "tape": "Track aggressive prints versus passive absorption at the bid/ask.",
        "meanrev": "Use the z-score against the 20-period mean; only fade beyond ±2σ.",
        "breakout": "Volatility contraction precedes expansion. Enter on the break, not before.",
    }
    return hints.get(strategy_id, "Mind your risk; size to the stop, not to the conviction.")


CATALOG: list[Exercise] = _build_catalog()


def list_exercises(strategy_id: str | None = None) -> list[Exercise]:
    if strategy_id is None:
        return list(CATALOG)
    return [e for e in CATALOG if e.strategy_id == strategy_id]


def get_exercise(exercise_id: str) -> Exercise | None:
    return next((e for e in CATALOG if e.id == exercise_id), None)


def grade(attempt: ExerciseAttempt) -> ExerciseResult:
    """Score an attempt 0–100 based on TP/SL placement vs the answer key.

    The simulator's drawing-zone grading (FVG boxes, trendline coordinates) is
    stubbed for now; integrate after the front-end drawing layer captures
    structured zone payloads."""
    exercise = get_exercise(attempt.exercise_id)
    if exercise is None:
        return ExerciseResult(score=0, feedback="Exercise not found.")

    expected_sl = float(exercise.expected.get("stop_loss", 0.0))
    expected_tp = float(exercise.expected.get("take_profit", 0.0))

    score = 100.0
    notes: list[str] = []

    if attempt.placed_stop_loss is not None and expected_sl:
        err = abs(attempt.placed_stop_loss - expected_sl) / expected_sl
        deduction = min(40.0, err * 400.0)  # 1% off = -4pts, capped at 40
        score -= deduction
        notes.append(
            f"Stop-loss off by {err * 100:.1f}% from a reasonable level (–{deduction:.0f}pts)."
        )
    elif expected_sl:
        score -= 30.0
        notes.append("No stop-loss placed (–30pts).")

    if attempt.placed_take_profit is not None and expected_tp:
        err = abs(attempt.placed_take_profit - expected_tp) / expected_tp
        deduction = min(30.0, err * 300.0)
        score -= deduction
        notes.append(f"Take-profit off by {err * 100:.1f}% (–{deduction:.0f}pts).")

    score = max(0.0, math.floor(score))

    feedback = "Solid placement." if score >= 80 else "Some refinement needed."
    if notes:
        feedback += " " + " ".join(notes)

    record_attempt(attempt, score)

    return ExerciseResult(
        score=score,
        feedback=feedback,
        suggested_stop_loss=expected_sl or None,
        suggested_take_profit=expected_tp or None,
        mentor_message=exercise.hint,
    )


def record_attempt(attempt: ExerciseAttempt, score: float) -> None:
    container = get_settings().azure_cosmos_progress_container
    key = f"{attempt.user_id}:{attempt.exercise_id}"
    record = {
        "id": key,
        "user_id": attempt.user_id,
        "exercise_id": attempt.exercise_id,
        "score": score,
        "answers": attempt.answers,
        "placed_stop_loss": attempt.placed_stop_loss,
        "placed_take_profit": attempt.placed_take_profit,
    }
    get_store().upsert(container, record)


def progress_summary(user_id: str) -> list[ExerciseSummary]:
    container = get_settings().azure_cosmos_progress_container
    rows = get_store().query(container, predicate=lambda i: i.get("user_id") == user_id)
    by_ex = {r["exercise_id"]: r for r in rows}
    out: list[ExerciseSummary] = []
    for ex in CATALOG:
        r = by_ex.get(ex.id)
        out.append(
            ExerciseSummary(
                id=ex.id,
                strategy_id=ex.strategy_id,
                title=ex.title,
                difficulty=ex.difficulty,  # type: ignore[arg-type]
                instrument=ex.instrument,
                completed=bool(r),
                best_score=float(r["score"]) if r else None,
            )
        )
    return out


def strategies_for_user(_user_id: str) -> list[dict]:
    return [
        {
            "id": s.id,
            "name": s.name,
            "short_desc": s.short_desc,
            "full_desc": s.full_desc,
            "difficulty": s.difficulty,
            "category": s.category,
            "exercise_count": s.exercise_count,
            "mentor_ids": list(s.mentor_ids),
        }
        for s in STRATEGIES
    ]


def strategy(strategy_id: str) -> dict | None:
    s = strategy_by_id(strategy_id)
    if s is None:
        return None
    return {
        "id": s.id,
        "name": s.name,
        "short_desc": s.short_desc,
        "full_desc": s.full_desc,
        "difficulty": s.difficulty,
        "category": s.category,
        "exercise_count": s.exercise_count,
        "mentor_ids": list(s.mentor_ids),
    }
