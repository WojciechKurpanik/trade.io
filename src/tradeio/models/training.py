from __future__ import annotations

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


class ExerciseAttempt(BaseModel):
    """User's submission for a single training exercise."""

    exercise_id: str
    user_id: str
    answers: dict[str, object] = Field(default_factory=dict)
    placed_stop_loss: float | None = None
    placed_take_profit: float | None = None
    drawn_zones: list[dict[str, object]] = Field(default_factory=list)


class ExerciseResult(BaseModel):
    score: float = Field(ge=0, le=100)
    feedback: str
    correct_zones: list[dict[str, object]] = Field(default_factory=list)
    suggested_stop_loss: float | None = None
    suggested_take_profit: float | None = None
    mentor_message: str | None = None


class ExerciseSummary(BaseModel):
    id: str
    strategy_id: str
    title: str
    difficulty: Literal["easy", "mid", "hard"]
    instrument: str
    completed: bool = False
    best_score: float | None = None
    last_attempt_at: datetime | None = None
