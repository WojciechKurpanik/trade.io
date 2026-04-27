"""Mentor AI agent.

Builds a system prompt around the user's chosen mentor (style, voice) and
forwards the conversation to AI Foundry / Azure OpenAI. Quota enforcement
runs against the user's subscription tier.
"""

from __future__ import annotations

from ..azure.foundry import get_foundry
from ..data.mentors import by_id as mentor_by_id
from ..models.user import Tier
from . import subscriptions, users as users_service


def _system_prompt(mentor_id: str | None, knowledge_level: str | None) -> str:
    mentor = mentor_by_id(mentor_id) if mentor_id else None
    base = (
        "You are a trading-education mentor inside trade.io, a SIMULATION app. "
        "Never give specific real-money advice. Reference only educational concepts: "
        "risk management, chart patterns, market structure, trading psychology. "
        "Keep responses concise (under 200 words unless asked) and end with one "
        "concrete next exercise the user can practice in the simulator."
    )
    if mentor is not None:
        base += (
            f"\n\nYou are roleplaying as {mentor.name}, who specializes in "
            f"{mentor.style}. Tone: {mentor.vibe}. Signature line: "
            f"\"{mentor.tagline}\". Strategies you teach: {', '.join(mentor.strategies)}."
        )
    if knowledge_level:
        base += f"\n\nThe user's current knowledge level is: {knowledge_level}."
    return base


def chat(user_id: str, user_message: str, *, history: list[dict] | None = None) -> dict:
    """Run one turn against the AI mentor. Returns the response and quota info."""
    user = users_service.get(user_id)
    benefits = subscriptions.consume_ai_query(user_id)

    # Max users get the high-end model first; everyone else uses standard.
    model = "high" if user.tier == Tier.MAX and user.ai_queries_used_this_month <= benefits.ai_high_quota else "standard"

    messages: list[dict] = [
        {"role": "system", "content": _system_prompt(user.mentor_id, user.knowledge_level.value if user.knowledge_level else None)}
    ]
    if history:
        messages.extend(history)
    messages.append({"role": "user", "content": user_message})

    reply = get_foundry().chat(messages, model=model)

    return {
        "reply": reply,
        "model": model,
        "queries_used": user.ai_queries_used_this_month + 1,
        "queries_limit": benefits.ai_query_quota,
    }
