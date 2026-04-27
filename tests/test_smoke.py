"""Smoke tests covering the in-memory dev path.

These run without any Azure resources or yfinance network access — both fall
back to the deterministic mocks in this scaffold."""

from __future__ import annotations

from fastapi.testclient import TestClient

from tradeio.main import create_app


def test_health_ok():
    client = TestClient(create_app())
    res = client.get("/api/health")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "ok"


def test_signup_login_me_flow():
    client = TestClient(create_app())

    r = client.post(
        "/api/auth/signup",
        json={"email": "alice@example.com", "password": "supersecret", "display_name": "Alice"},
    )
    assert r.status_code == 200, r.text
    token = r.json()["access_token"]

    r = client.get("/api/users/me", headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 200
    me = r.json()
    assert me["email"] == "alice@example.com"
    assert me["balance"] == 100.0
    assert me["tier"] == "basic"


def test_assessment_classifies_user():
    client = TestClient(create_app())
    token = client.post(
        "/api/auth/signup",
        json={"email": "bob@example.com", "password": "supersecret", "display_name": "Bob"},
    ).json()["access_token"]

    qs = client.get("/api/users/assessment/questions").json()
    assert "knowledge" in qs and "risk" in qs

    # Always pick the first option (the high-weight option in our seed data).
    knowledge = {q["id"]: 0 for q in qs["knowledge"]}
    risk = {q["id"]: 0 for q in qs["risk"]}

    res = client.post(
        "/api/users/assessment/submit",
        json={"knowledge": knowledge, "risk": risk},
        headers={"Authorization": f"Bearer {token}"},
    )
    assert res.status_code == 200
    body = res.json()
    assert body["knowledge_level"] in {"newbie", "beginner", "mid", "advanced"}
    assert body["risk_profile"] in {"conservative", "balanced", "aggressive"}


def test_strategies_and_mentors_list():
    client = TestClient(create_app())
    token = client.post(
        "/api/auth/signup",
        json={"email": "carol@example.com", "password": "supersecret", "display_name": "Carol"},
    ).json()["access_token"]

    mentors = client.get("/api/mentors").json()
    assert len(mentors) >= 4

    strategies = client.get(
        "/api/training/strategies", headers={"Authorization": f"Bearer {token}"}
    ).json()
    assert len(strategies) >= 5
