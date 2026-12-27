"""
Metrics Service.
Calculates real-time telemetry metrics and baseline comparison data.
"""
from typing import Dict, Any, List
from app.simulation.baseline import run_independent_strategy, compare_strategies

def compute_system_metrics(
    evs: List[Dict[str, Any]],
    stations: List[Dict[str, Any]],
    chargers: List[Dict[str, Any]],
    assignments: List[Dict[str, Any]],
    reassignments_count: int = 0
) -> Dict[str, Any]:
    active_count = sum(1 for a in assignments if a.get("status") in ("CHARGING", "ASSIGNED") and a.get("queue_position", 0) == 0)
    queued_count = sum(1 for a in assignments if a.get("queue_position", 0) > 0)
    total_wait = sum(a.get("estimated_wait_minutes", 0.0) for a in assignments)
    avg_wait = total_wait / max(1, len(assignments))
    total_duration = sum(a.get("estimated_charging_duration_minutes", 0.0) for a in assignments)
    avg_duration = total_duration / max(1, len(assignments))

    online_chargers = [c for c in chargers if c.get("status") != "OFFLINE"]
    charger_util = (active_count / max(1, len(online_chargers))) * 100.0

    total_site_power = sum(s.get("site_power_limit_kw", 120.0) for s in stations)
    total_load = sum(s.get("current_power_load_kw", 0.0) for s in stations)
    station_util = (total_load / max(1.0, total_site_power)) * 100.0

    return {
        "total_evs": len(evs),
        "active_sessions": active_count,
        "queued_evs": queued_count,
        "available_chargers": max(0, len(online_chargers) - active_count),
        "offline_chargers": len(chargers) - len(online_chargers),
        "average_wait_minutes": round(avg_wait, 1),
        "aggregate_wait_minutes": round(total_wait, 1),
        "average_charge_duration_minutes": round(avg_duration, 1),
        "charger_utilization_percent": round(min(100.0, charger_util), 1),
        "station_utilization_percent": round(min(100.0, station_util), 1),
        "reservation_conflicts": 0,
        "reassignments": reassignments_count,
        "deadline_risks": sum(1 for a in assignments if a.get("score", 0) > 50.0)
    }

def compute_strategy_comparison(
    evs: List[Dict[str, Any]],
    stations: List[Dict[str, Any]],
    chargers: List[Dict[str, Any]],
    coordinated_metrics: Dict[str, Any],
    current_time: str = "10:00:00"
) -> Dict[str, Any]:
    independent_metrics = run_independent_strategy(evs, stations, chargers, current_time)
    return compare_strategies(independent_metrics, coordinated_metrics)
