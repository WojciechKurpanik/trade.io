"""Domain exceptions. The API layer maps these to HTTP responses."""

from __future__ import annotations


class TradeIOError(Exception):
    """Base for all domain errors."""


class NotFound(TradeIOError):
    pass


class Unauthorized(TradeIOError):
    pass


class InsufficientFunds(TradeIOError):
    pass


class QuotaExceeded(TradeIOError):
    """User has exhausted their AI agent quota for the month."""


class InvalidOrder(TradeIOError):
    pass
