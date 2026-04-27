"""Knowledge & risk-profile assessment questions."""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class KnowledgeOption:
    label: str
    weight: int


@dataclass(frozen=True)
class KnowledgeQuestion:
    id: str
    prompt: str
    options: tuple[KnowledgeOption, ...]


@dataclass(frozen=True)
class RiskOption:
    label: str
    profile: str  # 'conservative' | 'balanced' | 'aggressive'


@dataclass(frozen=True)
class RiskQuestion:
    id: str
    prompt: str
    options: tuple[RiskOption, ...]


KNOWLEDGE_QUESTIONS: tuple[KnowledgeQuestion, ...] = (
    KnowledgeQuestion(
        id="k1",
        prompt='What does a "stop-loss" order do?',
        options=(
            KnowledgeOption("Closes a position automatically when price moves against you to a chosen level", 3),
            KnowledgeOption("Locks in profit when a target price is reached", 1),
            KnowledgeOption("Cancels all open orders for a symbol", 0),
            KnowledgeOption("Not sure", 0),
        ),
    ),
    KnowledgeQuestion(
        id="k2",
        prompt='A "Fair Value Gap" (FVG) refers to:',
        options=(
            KnowledgeOption("A 3-candle imbalance where price moved fast enough to leave an unfilled range", 3),
            KnowledgeOption("The spread between bid and ask", 1),
            KnowledgeOption("The gap between two daily closes", 1),
            KnowledgeOption("Not sure", 0),
        ),
    ),
    KnowledgeQuestion(
        id="k3",
        prompt="Which timeframe is most associated with scalping?",
        options=(
            KnowledgeOption("1-second to 5-minute", 3),
            KnowledgeOption("15-minute to 1-hour", 2),
            KnowledgeOption("Daily to weekly", 1),
            KnowledgeOption("Not sure", 0),
        ),
    ),
    KnowledgeQuestion(
        id="k4",
        prompt="A Head & Shoulders pattern typically signals:",
        options=(
            KnowledgeOption("A potential trend reversal", 3),
            KnowledgeOption("A trend continuation", 1),
            KnowledgeOption("A volume spike with no directional bias", 0),
            KnowledgeOption("Not sure", 0),
        ),
    ),
    KnowledgeQuestion(
        id="k5",
        prompt="If a position is risking $50 to potentially make $150, the R:R is:",
        options=(
            KnowledgeOption("1:3", 3),
            KnowledgeOption("3:1", 1),
            KnowledgeOption("1:1", 0),
            KnowledgeOption("Not sure", 0),
        ),
    ),
    KnowledgeQuestion(
        id="k6",
        prompt='In ICT methodology, "liquidity" most often refers to:',
        options=(
            KnowledgeOption("Resting orders, often clustered above swing highs and below swing lows", 3),
            KnowledgeOption("Total dollar volume traded today", 1),
            KnowledgeOption("How fast you can deposit funds", 0),
            KnowledgeOption("Not sure", 0),
        ),
    ),
    KnowledgeQuestion(
        id="k7",
        prompt="Which is true about moving averages?",
        options=(
            KnowledgeOption("They lag price; longer lookbacks lag more", 3),
            KnowledgeOption("They predict the next bar", 0),
            KnowledgeOption("They always cross at trend reversals", 0),
            KnowledgeOption("Not sure", 0),
        ),
    ),
)


RISK_QUESTIONS: tuple[RiskQuestion, ...] = (
    RiskQuestion(
        id="r1",
        prompt="Your portfolio drops 20% in a week. You:",
        options=(
            RiskOption("Cut exposure and step back", "conservative"),
            RiskOption("Hold and review the thesis", "balanced"),
            RiskOption("See it as a buying opportunity", "aggressive"),
        ),
    ),
    RiskQuestion(
        id="r2",
        prompt="Your preferred trade idea on a single symbol risks:",
        options=(
            RiskOption("0.25% of the account", "conservative"),
            RiskOption("1% of the account", "balanced"),
            RiskOption("5%+ of the account", "aggressive"),
        ),
    ),
    RiskQuestion(
        id="r3",
        prompt="You prefer trades with reward-to-risk of:",
        options=(
            RiskOption("1:1, high win-rate", "conservative"),
            RiskOption("1:2 or 1:3, balanced", "balanced"),
            RiskOption("1:5+, low win-rate", "aggressive"),
        ),
    ),
)


def max_knowledge_score() -> int:
    return sum(max(o.weight for o in q.options) for q in KNOWLEDGE_QUESTIONS)


def classify_knowledge(score: int) -> str:
    ratio = score / max_knowledge_score()
    if ratio < 0.2:
        return "newbie"
    if ratio < 0.5:
        return "beginner"
    if ratio < 0.8:
        return "mid"
    return "advanced"
