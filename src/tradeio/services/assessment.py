"""Knowledge / risk assessment scoring."""

from __future__ import annotations

from collections import Counter

from ..data.assessment import (
    KNOWLEDGE_QUESTIONS,
    RISK_QUESTIONS,
    classify_knowledge,
)


def score_knowledge(answers: dict[str, int]) -> tuple[int, str]:
    """Returns (raw_score, level). `answers` maps question id -> chosen index."""
    score = 0
    for q in KNOWLEDGE_QUESTIONS:
        choice = answers.get(q.id)
        if choice is None or choice < 0 or choice >= len(q.options):
            continue
        score += q.options[choice].weight
    return score, classify_knowledge(score)


def derive_risk(answers: dict[str, int]) -> str:
    counts: Counter[str] = Counter()
    for q in RISK_QUESTIONS:
        choice = answers.get(q.id)
        if choice is None or choice < 0 or choice >= len(q.options):
            continue
        counts[q.options[choice].profile] += 1
    if not counts:
        return "balanced"
    return counts.most_common(1)[0][0]


def list_questions() -> dict:
    return {
        "knowledge": [
            {
                "id": q.id,
                "prompt": q.prompt,
                "options": [{"label": o.label, "weight": o.weight} for o in q.options],
            }
            for q in KNOWLEDGE_QUESTIONS
        ],
        "risk": [
            {
                "id": q.id,
                "prompt": q.prompt,
                "options": [{"label": o.label, "profile": o.profile} for o in q.options],
            }
            for q in RISK_QUESTIONS
        ],
    }
