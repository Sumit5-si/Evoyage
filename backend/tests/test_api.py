"""
API Integration Tests for EVoyage AI FastAPI Server.
"""
import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_api_health():
    res = client.get("/api/v1/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "healthy"
    assert "EVoyage" in data["system"]

def test_api_get_state():
    res = client.get("/api/v1/state")
    assert res.status_code == 200
    data = res.json()
    assert "simulation" in data
    assert len(data["evs"]) == 5
    assert len(data["stations"]) == 2
    assert len(data["chargers"]) == 4
    assert len(data["assignments"]) == 5
    assert "metrics" in data
    assert "comparison" in data

def test_api_optimize():
    res = client.post("/api/v1/assignments/optimize")
    assert res.status_code == 200
    data = res.json()
    assert "assignments" in data
    assert len(data["assignments"]) == 5

def test_api_simulate_charger_failure_and_recovery():
    # Fail CH-B1
    fail_res = client.post("/api/v1/simulation/charger-failure", json={"charger_id": "CH-B1"})
    assert fail_res.status_code == 200
    data = fail_res.json()
    ch_b1 = next(c for c in data["chargers"] if c["id"] == "CH-B1")
    assert ch_b1["status"] == "OFFLINE"

    # Recover CH-B1
    rec_res = client.post("/api/v1/simulation/charger-recovery", json={"charger_id": "CH-B1"})
    assert rec_res.status_code == 200
    data2 = rec_res.json()
    ch_b1_recovered = next(c for c in data2["chargers"] if c["id"] == "CH-B1")
    assert ch_b1_recovered["status"] == "AVAILABLE"
