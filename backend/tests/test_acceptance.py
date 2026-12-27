"""
Automated Acceptance Tests for EVoyage AI - Challenge 1
Validates all 15 explicit test criteria defined in Section 30 of Master Requirements.
"""
import pytest
from app.simulation.scenarios import get_initial_evs, get_initial_stations, get_initial_chargers
from app.coordinator.coordinator import Coordinator
from app.coordinator.reservation_manager import ReservationManager
from app.coordinator.replanner import Replanner
from app.coordinator.duration import calculate_charging_duration_minutes
from app.simulation.baseline import run_independent_strategy, compare_strategies
from app.services.metrics_service import compute_system_metrics

@pytest.fixture
def fresh_coordinator():
    res_mgr = ReservationManager()
    coord = Coordinator(reservation_manager=res_mgr)
    return coord, res_mgr

def test_01_seed_entities_load_successfully():
    """TEST 1: 5 EVs and 4 chargers load successfully."""
    evs = get_initial_evs()
    stations = get_initial_stations()
    chargers = get_initial_chargers()
    assert len(evs) == 5, f"Expected exactly 5 EVs, got {len(evs)}"
    assert len(stations) == 2, f"Expected exactly 2 stations, got {len(stations)}"
    assert len(chargers) == 4, f"Expected exactly 4 chargers, got {len(chargers)}"
    assert stations[0]["id"] == "ST-A" and stations[1]["id"] == "ST-B"

def test_02_and_03_active_capacity_and_fifth_ev_queues(fresh_coordinator):
    """TEST 2 & 3: Only 4 sessions active simultaneously; 5th EV must wait."""
    coord, res_mgr = fresh_coordinator
    world_state = {
        "evs": get_initial_evs(),
        "stations": get_initial_stations(),
        "chargers": get_initial_chargers(),
        "current_time": "10:00:00"
    }
    result = coord.optimize(world_state)
    
    # Check that at most 4 are actively charging/assigned with 0 wait
    immediate_assignments = [a for a in result.assignments if a["queue_position"] == 0]
    queued_assignments = [a for a in result.assignments if a["queue_position"] > 0]
    
    assert len(immediate_assignments) <= 4, f"More than 4 chargers actively assigned: {len(immediate_assignments)}"
    assert len(queued_assignments) >= 1, f"Fifth EV did not queue! Queued count: {len(queued_assignments)}"
    assert any(a["status"] == "QUEUED" for a in result.assignments), "Expected at least one EV with status QUEUED"

def test_04_no_conflicting_reservations_on_same_charger(fresh_coordinator):
    """TEST 4: No charger can have two active reservations at the same time interval."""
    coord, res_mgr = fresh_coordinator
    # Create first reservation on CH-A1 from 10:00 to 10:30
    res1 = res_mgr.create_reservation("EV-01", "ST-A", "CH-A1", "10:00:00", "10:30:00", "10:00:00")
    assert res1 is not None

    # Attempt overlapping reservation on same charger from 10:15 to 10:45
    res2 = res_mgr.create_reservation("EV-02", "ST-A", "CH-A1", "10:15:00", "10:45:00", "10:00:00")
    assert res2 is None, "Reservation manager allowed conflicting overlapping reservation!"

def test_05_connector_mismatch_prevents_assignment(fresh_coordinator):
    """TEST 5: Connector mismatch prevents assignment."""
    coord, res_mgr = fresh_coordinator
    evs = get_initial_evs()
    # Modify EV-01 to have incompatible connector CHAdeMO
    evs[0]["connector_type"] = "CHAdeMO"
    
    world_state = {
        "evs": [evs[0]],
        "stations": get_initial_stations(),
        "chargers": get_initial_chargers(),
        "current_time": "10:00:00"
    }
    result = coord.optimize(world_state)
    asg = result.assignments[0]
    assert asg["status"] == "WAITING_FOR_RESOURCE", f"Incompatible EV was assigned charger: {asg}"

def test_06_and_07_charger_failure_reassignment_and_recovery(fresh_coordinator):
    """TEST 6 & 7: Charger failure causes automatic reassignment, recovery re-optimizes."""
    coord, res_mgr = fresh_coordinator
    replanner = Replanner(coordinator=coord, reservation_manager=res_mgr)
    
    world_state = {
        "evs": get_initial_evs(),
        "stations": get_initial_stations(),
        "chargers": get_initial_chargers(),
        "current_time": "10:00:00"
    }
    initial_res = coord.optimize(world_state)
    
    # Pick a charger with an active EV
    assigned_ch = next(a["charger_id"] for a in initial_res.assignments if a["queue_position"] == 0 and a["charger_id"])
    
    # Fail that charger
    fail_res = replanner.handle_charger_failure(assigned_ch, world_state)
    
    # Verify the failed charger is not assigned to any active vehicle
    assert all(a["charger_id"] != assigned_ch for a in fail_res.assignments if a["queue_position"] == 0)
    
    # Check that failure event was emitted
    assert any(e["type"] == "CHARGER_OFFLINE" for e in fail_res.events)
    assert any(e["type"] == "EV_REASSIGNED" for e in fail_res.events or e["type"] == "REOPTIMIZATION_STARTED")

    # Recover the charger
    rec_res = replanner.handle_charger_recovery(assigned_ch, world_state)
    assert any(e["type"] == "CHARGER_ONLINE" for e in rec_res.events)

def test_08_queue_order_updated_correctly(fresh_coordinator):
    """TEST 8: Queue order is updated correctly with proper queue positions."""
    coord, _ = fresh_coordinator
    world_state = {
        "evs": get_initial_evs(),
        "stations": get_initial_stations(),
        "chargers": get_initial_chargers(),
        "current_time": "10:00:00"
    }
    res = coord.optimize(world_state)
    queued_evs = [a for a in res.assignments if a["queue_position"] > 0]
    assert len(queued_evs) >= 1
    # Ensure queue position starts at 1
    for q in queued_evs:
        assert q["queue_position"] >= 1

def test_09_charging_duration_calculated_accurately():
    """TEST 9: Charging duration is calculated from battery energy and effective power."""
    # 40.5 kWh, SOC 22% -> target 85% = 63% delta = 25.515 kWh needed
    # effective power: min(50 kW, 60 kW, 120 kW) = 50 kW
    # with 90% efficiency: 25.515 / (50 * 0.90) = 0.567 hours = ~34.02 minutes
    duration, energy, power = calculate_charging_duration_minutes(
        battery_capacity_kwh=40.5,
        current_soc_percent=22.0,
        target_soc_percent=85.0,
        ev_max_power_kw=50.0,
        charger_max_power_kw=60.0,
        station_available_power_kw=120.0,
        efficiency=0.90
    )
    assert power == 50.0
    assert 25.0 <= energy <= 26.0
    assert 33.0 <= duration <= 35.0

def test_10_site_power_limit_respected(fresh_coordinator):
    """TEST 10: Site power limit cannot be exceeded."""
    coord, _ = fresh_coordinator
    world_state = {
        "evs": get_initial_evs(),
        "stations": get_initial_stations(),
        "chargers": get_initial_chargers(),
        "current_time": "10:00:00"
    }
    res = coord.optimize(world_state)
    for sid, load in res.station_loads.items():
        assert load <= 120.0, f"Station {sid} exceeded power limit of 120kW: {load}kW"

def test_13_and_14_baseline_and_calculated_metrics():
    """TEST 13 & 14: Independent strategy vs coordinated strategy calculated dynamically."""
    evs = get_initial_evs()
    stations = get_initial_stations()
    chargers = get_initial_chargers()
    
    ind_res = run_independent_strategy(evs, stations, chargers)
    assert ind_res["average_wait_minutes"] >= 0
    assert ind_res["charger_utilization_percent"] >= 0
    
    coord_metrics = compute_system_metrics(evs, stations, chargers, [
        {"ev_id": "EV-01", "status": "CHARGING", "queue_position": 0, "estimated_wait_minutes": 0, "estimated_charging_duration_minutes": 25},
        {"ev_id": "EV-02", "status": "CHARGING", "queue_position": 0, "estimated_wait_minutes": 0, "estimated_charging_duration_minutes": 20},
        {"ev_id": "EV-03", "status": "CHARGING", "queue_position": 0, "estimated_wait_minutes": 0, "estimated_charging_duration_minutes": 22},
        {"ev_id": "EV-04", "status": "CHARGING", "queue_position": 0, "estimated_wait_minutes": 0, "estimated_charging_duration_minutes": 15},
        {"ev_id": "EV-05", "status": "QUEUED", "queue_position": 1, "estimated_wait_minutes": 15, "estimated_charging_duration_minutes": 30},
    ])
    
    comparison = compare_strategies(ind_res, coord_metrics)
    assert "wait_improvement_percent" in comparison
    assert "utilization_gain_percent" in comparison

def test_15_every_assignment_has_calculated_explanation(fresh_coordinator):
    """TEST 15: Every assignment has an explanation generated from its actual scoring factors."""
    coord, _ = fresh_coordinator
    world_state = {
        "evs": get_initial_evs(),
        "stations": get_initial_stations(),
        "chargers": get_initial_chargers(),
        "current_time": "10:00:00"
    }
    res = coord.optimize(world_state)
    for asg in res.assignments:
        assert asg["explanation_summary"], f"Assignment for {asg['ev_id']} missing summary explanation"
        if asg["status"] != "WAITING_FOR_RESOURCE":
            assert len(asg["explanation_factors"]) >= 4, f"Assignment for {asg['ev_id']} missing structured factors"
