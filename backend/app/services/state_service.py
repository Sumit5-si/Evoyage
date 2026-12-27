"""
State Service.
Aggregates complete world snapshot for dashboard rendering and synchronization.
"""
from typing import Dict, Any
from app.simulation.simulator import simulator
from app.events.event_bus import event_bus
from app.coordinator.coordinator import Coordinator
from app.coordinator.reservation_manager import ReservationManager
from app.services.metrics_service import compute_system_metrics, compute_strategy_comparison

# Global shared coordinator and reservation manager
res_manager = ReservationManager()
coordinator = Coordinator(reservation_manager=res_manager)

def get_current_dashboard_state() -> Dict[str, Any]:
    """Assembles complete world state required by Section 27 of specification."""
    world = simulator.get_world_state()
    evs = world["evs"]
    stations = world["stations"]
    chargers = world["chargers"]

    # If no assignments exist yet, run initial optimization
    if not simulator.active_assignments:
        opt_res = coordinator.optimize(world)
        simulator.active_assignments = opt_res.assignments
        # Update station queue counts and loads
        for sid, q in opt_res.queues.items():
            for st in stations:
                if st["id"] == sid:
                    st["queue_length"] = len(q)
                    st["current_power_load_kw"] = opt_res.station_loads.get(sid, 0.0)

        # Update charger statuses
        for asg in opt_res.assignments:
            cid = asg.get("charger_id")
            if cid and asg.get("queue_position") == 0:
                for ch in chargers:
                    if ch["id"] == cid and ch.get("status") != "OFFLINE":
                        ch["status"] = "CHARGING"
                        ch["current_ev_id"] = asg["ev_id"]

    assignments = simulator.active_assignments
    reservations = res_manager.get_all()

    # Calculate queues
    queues = {}
    for st in stations:
        sid = st["id"]
        q_evs = [a["ev_id"] for a in assignments if a.get("station_id") == sid and a.get("queue_position", 0) > 0]
        queues[sid] = q_evs

    metrics = compute_system_metrics(evs, stations, chargers, assignments)
    comparison = compute_strategy_comparison(evs, stations, chargers, metrics, simulator.current_time_str)
    recent_events = event_bus.get_recent_events(limit=25)
    
    # Import cached AI summary
    try:
        from app.api.ai import _cached_ai_summary
        ai_summary = _cached_ai_summary
    except Exception:
        ai_summary = None

    # Import consumer trip, user, and vehicle services
    try:
        from app.services.trip_service import trip_service
        trip_state = trip_service.get_trip_state()
    except Exception:
        trip_state = None

    try:
        from app.services.auth_service import auth_service
        user_profile = auth_service.get_profile()
    except Exception:
        user_profile = None

    try:
        from app.services.vehicle_service import vehicle_service
        vehicles_list = vehicle_service.list_vehicles()
    except Exception:
        vehicles_list = []

    return {
        "simulation": {
            "running": simulator.running,
            "time": simulator.current_time_str,
            "speed": simulator.speed_multiplier,
            "step_seconds": simulator.step_seconds
        },
        "evs": evs,
        "stations": stations,
        "chargers": chargers,
        "assignments": assignments,
        "reservations": reservations,
        "queues": queues,
        "metrics": metrics,
        "comparison": comparison,
        "recent_events": recent_events,
        "ai_summary": ai_summary,
        "trip": trip_state,
        "user": user_profile,
        "vehicles": vehicles_list
    }
