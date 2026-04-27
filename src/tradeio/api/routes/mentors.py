from __future__ import annotations

from dataclasses import asdict

from fastapi import APIRouter, HTTPException, status

from ...data.mentors import MENTORS, by_id

router = APIRouter(prefix="/mentors", tags=["mentors"])


@router.get("")
def list_mentors() -> list[dict]:
    return [asdict(m) for m in MENTORS]


@router.get("/{mentor_id}")
def get_mentor(mentor_id: str) -> dict:
    m = by_id(mentor_id)
    if m is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Mentor not found")
    return asdict(m)
