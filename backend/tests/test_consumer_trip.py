"""
Tests for Consumer Experience & Challenge 2:
Auth, Vehicle Profiles, Routing, Predictive Risk, Alternatives, and Failover.
"""
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_auth_demo_login():
    response = client.post("/api/v1/auth/demo")
    assert response.status_code == 200
    data = response.json()
    assert "user_id" in data
    assert data["auth_provider"] == "DEMO"

def test_vehicle_profiles_list():
    response = client.get("/api/v1/vehicles")
    assert response.status_code == 200
    vehicles = response.json()
    assert len(vehicles) >= 4
    nexon = next((v for v in vehicles if v["model"] == "Nexon EV"), None)
    assert nexon is not None
    assert nexon["battery_capacity_kwh"] == 40.5
    assert nexon["connector_type"] == "CCS2"

def test_consumer_trip_plan_and_start():
    # Plan trip
    plan_payload = {
        "origin_name": "Indore",
        "origin_lat": 22.7196,
        "origin_lng": 75.8577,
        "dest_name": "Bhopal",
        "dest_lat": 23.2599,
        "dest_lng": 77.4126,
        "vehicle_id": "EV-01",
        "soc_percent": 32.0
    }
    res = client.post("/api/v1/trip/plan", json=plan_payload)
    assert res.status_code == 200
    trip = res.json()
    assert trip["status"] == "READY"
    assert trip["current_plan"]["charging_stops_count"] == 1
    assert trip["current_plan"]["next_charging_stop"]["station_id"] == "ST-A"
    assert trip["risk"]["level"] == "LOW"

    # Start trip
    res_start = client.post("/api/v1/trip/start")
    assert res_start.status_code == 200
    assert res_start.json()["status"] == "RUNNING"

def test_predictive_risk_traffic_surge_and_alternative():
    # Simulate traffic increase
    res_traffic = client.post("/api/v1/simulation/traffic", json={"increase_factor": 0.30})
    assert res_traffic.status_code == 200
    
    # Check current trip risk
    res_trip = client.get("/api/v1/trip/current")
    assert res_trip.status_code == 200
    trip = res_trip.json()
    
    # Risk should now be HIGH or CRITICAL
    assert trip["risk"]["level"] in ("HIGH", "CRITICAL")
    assert len(trip["alternatives"]) > 0
    alt = trip["alternatives"][0]
    assert alt["station_id"] == "ST-B"
    assert "reason" in alt

    # Accept alternative
    res_accept = client.post("/api/v1/trip/accept-alternative", json={"alternative_id": alt["alternative_id"]})
    assert res_accept.status_code == 200
    updated_trip = res_accept.json()
    assert updated_trip["current_plan"]["next_charging_stop"]["station_id"] == "ST-B"
    assert updated_trip["risk"]["level"] == "LOW"

def test_explainable_ai_endpoint():
    res = client.get("/api/v1/trip/explanation")
    assert res.status_code == 200
    explanation = res.json()
    assert "headline" in explanation
    assert "consumer_summary" in explanation
    assert "what_happened" in explanation
    assert "why" in explanation
    assert "what_evoyage_did" in explanation
    assert "technical_details" in explanation
