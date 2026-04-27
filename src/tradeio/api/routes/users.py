from __future__ import annotations

from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel

from ...models.user import User, UserPublic, UserUpdate
from ...services import assessment as assessment_service, users as users_service
from ..deps import CurrentUser

router = APIRouter(prefix="/users", tags=["users"])


@router.get("/me", response_model=UserPublic)
def me(user: User = CurrentUser) -> UserPublic:
    return UserPublic.from_user(user)


@router.patch("/me", response_model=UserPublic)
def update_me(patch: UserUpdate, user: User = CurrentUser) -> UserPublic:
    refreshed = users_service.update(user.id, patch)
    return UserPublic.from_user(refreshed)


# --- Assessment ----------------------------------------------------------- #


class AssessmentSubmission(BaseModel):
    """User selections for the knowledge & risk questionnaires.

    Each map is `{question_id: chosen_option_index}`."""

    knowledge: dict[str, int]
    risk: dict[str, int]


class AssessmentResult(BaseModel):
    knowledge_score: int
    knowledge_level: str
    risk_profile: str


@router.get("/assessment/questions")
def assessment_questions() -> dict:
    return assessment_service.list_questions()


@router.post("/assessment/submit", response_model=AssessmentResult)
def submit_assessment(payload: AssessmentSubmission, user: User = CurrentUser) -> AssessmentResult:
    score, level = assessment_service.score_knowledge(payload.knowledge)
    profile = assessment_service.derive_risk(payload.risk)
    users_service.update(
        user.id,
        UserUpdate(knowledge_level=level, risk_profile=profile),  # type: ignore[arg-type]
    )
    return AssessmentResult(
        knowledge_score=score, knowledge_level=level, risk_profile=profile
    )


# --- Convenience: balance & quotas -------------------------------------- #


@router.post("/me/credits")
def buy_credits(amount: float, user: User = CurrentUser) -> dict[str, float]:
    if amount <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Amount must be positive",
        )
    from ...services import subscriptions as subs

    credited = subs.buy_credits(user.id, amount)
    refreshed = users_service.get(user.id)
    return {"credited": credited, "balance": refreshed.balance}
