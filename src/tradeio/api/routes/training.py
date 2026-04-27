from __future__ import annotations

from dataclasses import asdict

from fastapi import APIRouter, HTTPException, status

from ...models.training import ExerciseAttempt, ExerciseResult, ExerciseSummary
from ...models.user import User
from ...services import training as training_service
from ..deps import CurrentUser

router = APIRouter(prefix="/training", tags=["training"])


@router.get("/strategies")
def list_strategies(user: User = CurrentUser) -> list[dict]:
    return training_service.strategies_for_user(user.id)


@router.get("/strategies/{strategy_id}")
def get_strategy(strategy_id: str) -> dict:
    s = training_service.strategy(strategy_id)
    if s is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Strategy not found")
    return s


@router.get("/strategies/{strategy_id}/exercises")
def list_exercises(strategy_id: str) -> list[dict]:
    return [asdict(e) for e in training_service.list_exercises(strategy_id)]


@router.get("/exercises/{exercise_id}")
def get_exercise(exercise_id: str) -> dict:
    e = training_service.get_exercise(exercise_id)
    if e is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Exercise not found")
    return asdict(e)


@router.post("/exercises/{exercise_id}/attempt", response_model=ExerciseResult)
def submit_attempt(
    exercise_id: str, attempt: ExerciseAttempt, user: User = CurrentUser
) -> ExerciseResult:
    if attempt.exercise_id != exercise_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Exercise id in URL and body must match",
        )
    if attempt.user_id != user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, detail="user_id mismatch"
        )
    return training_service.grade(attempt)


@router.get("/progress", response_model=list[ExerciseSummary])
def progress(user: User = CurrentUser) -> list[ExerciseSummary]:
    return training_service.progress_summary(user.id)
