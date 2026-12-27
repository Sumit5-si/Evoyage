from fastapi import APIRouter
from app.simulation.simulator import simulator
from app.schemas.simulation import (
    ChargerFailureRequest,
    ChargerRecoveryRequest,
    EVArrivalRequest,
    QueueChangeRequest,
    SOCChangeRequest,
    SpeedChangeRequest
)
from app.services.state_service import coordinator, res_manager, get_current_dashboard_state
from app.coordinator.replanner import Replanner
from app.events.event_bus import event_bus
from app.events.websocket_manager import ws_manager

router = APIRouter(prefix="/api/v1/simulation", tags=["simulation"])
replanner = Replanner(coordinator=coordinator, reservation_manager=res_manager)

@router.post("/start")
async def start_simulation():
    simulator.start()
    evt = await event_bus.publish("SIMULATION_STARTED", simulator.current_time_str, "SIMULATION", "CLOCK", {"running": True})
    await ws_manager.broadcast_event(evt)
    return {"running": True, "time": simulator.current_time_str}

@router.post("/pause")
async def pause_simulation():
    simulator.pause()
    evt = await event_bus.publish("SIMULATION_PAUSED", simulator.current_time_str, "SIMULATION", "CLOCK", {"running": False})
    await ws_manager.broadcast_event(evt)
    return {"running": False, "time": simulator.current_time_str}

@router.post("/reset")
async def reset_simulation():
    simulator.reset()
    res_manager._reservations.clear()
    opt_res = coordinator.optimize(simulator.get_world_state())
    simulator.active_assignments = opt_res.assignments
    
    evt = await event_bus.publish("SIMULATION_RESET", simulator.current_time_str, "SIMULATION", "GLOBAL", {"status": "Deterministic seed restored"})
    await ws_manager.broadcast_event(evt)
    
    # Broadcast full updated state snapshot
    state = get_current_dashboard_state()
    await ws_manager.broadcast_state_update(state)
    return state

@router.post("/speed")
async def change_speed(req: SpeedChangeRequest):
    simulator.set_speed(req.speed_multiplier)
    return {"speed_multiplier": simulator.speed_multiplier}

@router.post("/tick")
async def tick_simulation():
    """Advances clock by 1 minute, updates sessions, broadcasts update."""
    advanced_time = simulator.advance_time(60)
    # Check if any charging sessions completed
    state = get_current_dashboard_state()
    await ws_manager.broadcast_state_update(state)
    return {"current_time": advanced_time}

@router.post("/charger-failure")
async def simulate_charger_failure(req: ChargerFailureRequest):
    """
    Mandatory demo feature:
    Fails selected charger, detects affected EV, cancels reservation,
    re-optimizes, reassigns vehicle, logs events, broadcasts via WebSocket.
    """
    world = simulator.get_world_state()
    result = replanner.handle_charger_failure(req.charger_id, world)
    
    simulator.update_charger_status(req.charger_id, "OFFLINE")
    simulator.active_assignments = result.assignments

    # Update charger current_ev_id
    for ch in simulator.chargers:
        if ch["id"] == req.charger_id:
            ch["status"] = "OFFLINE"
            ch["current_ev_id"] = None
        elif ch.get("status") != "OFFLINE":
            matching_asg = next((a for a in result.assignments if a.get("charger_id") == ch["id"] and a.get("queue_position") == 0), None)
            if matching_asg:
                ch["status"] = "CHARGING"
                ch["current_ev_id"] = matching_asg["ev_id"]
            else:
                ch["status"] = "AVAILABLE"
                ch["current_ev_id"] = None

    # Publish events from result
    for ev in result.events:
        await event_bus.publish(
            event_type=ev["type"],
            timestamp=ev["timestamp"],
            entity_type=ev["entity_type"],
            entity_id=ev["entity_id"],
            payload=ev["payload"]
        )
        
    # Also notify Challenge 2 Consumer Trip service
    try:
        from app.services.trip_service import trip_service
        trip_service.handle_charger_failure(req.charger_id)
    except Exception as e:
        print(f"[TripService ChargerFail Warning] {e}")

    # Trigger Gemini AI explanation update
    try:
        from app.api.ai import refresh_dispatch_summary
        import asyncio
        asyncio.create_task(refresh_dispatch_summary())
    except Exception:
        pass

    state = get_current_dashboard_state()
    await ws_manager.broadcast_state_update(state)
    return state

@router.post("/charger-recovery")
async def simulate_charger_recovery(req: ChargerRecoveryRequest):
    world = simulator.get_world_state()
    result = replanner.handle_charger_recovery(req.charger_id, world)

    simulator.update_charger_status(req.charger_id, "AVAILABLE")
    simulator.active_assignments = result.assignments

    # Broadcast recovery events
    for ev in result.events:
        await event_bus.publish(
            event_type=ev["type"],
            timestamp=ev["timestamp"],
            entity_type=ev["entity_type"],
            entity_id=ev["entity_id"],
            payload=ev["payload"]
        )
        await ws_manager.broadcast_event(ev)

    # Trigger Gemini AI explanation update
    try:
        from app.api.ai import refresh_dispatch_summary
        import asyncio
        asyncio.create_task(refresh_dispatch_summary())
    except Exception:
        pass

    state = get_current_dashboard_state()
    await ws_manager.broadcast_state_update(state)
    return state

@router.post("/ev-arrival")
async def simulate_ev_arrival(req: EVArrivalRequest):
    evt = await event_bus.publish(
        event_type="EV_ARRIVED",
        timestamp=simulator.current_time_str,
        entity_type="EV",
        entity_id=req.ev_id,
        payload={"arrival_time": req.arrival_time or simulator.current_time_str}
    )
    await ws_manager.broadcast_event(evt)
    return {"status": "Arrival recorded", "ev_id": req.ev_id}

@router.post("/soc-change")
async def simulate_soc_change(req: SOCChangeRequest):
    simulator.update_ev_soc(req.ev_id, req.soc_percent)
    # Reoptimize
    world = simulator.get_world_state()
    res = coordinator.optimize(world)
    simulator.active_assignments = res.assignments

    evt = await event_bus.publish(
        event_type="SOC_CHANGED",
        timestamp=simulator.current_time_str,
        entity_type="EV",
        entity_id=req.ev_id,
        payload={"new_soc": req.soc_percent}
    )
    await ws_manager.broadcast_event(evt)
    state = get_current_dashboard_state()
    await ws_manager.broadcast_state_update(state)
    return state

@router.post("/queue-change")
async def simulate_queue_change(req: QueueChangeRequest):
    evt = await event_bus.publish(
        event_type="QUEUE_CHANGED",
        timestamp=simulator.current_time_str,
        entity_type="STATION",
        entity_id=req.station_id,
        payload={"delta": req.delta}
    )
    await ws_manager.broadcast_event(evt)
    return {"status": "Queue changed", "station_id": req.station_id, "delta": req.delta}

@router.post("/traffic")
async def simulate_traffic_increase(req: dict = None):
    from app.services.trip_service import trip_service
    increase = (req or {}).get("increase_factor", 0.30)
    trip_state = trip_service.simulate_traffic_increase(increase)
    evt = await event_bus.publish(
        "TRAFFIC_INCREASED",
        simulator.current_time_str,
        "CORRIDOR",
        "NH46",
        {"increase_factor": increase, "new_risk": trip_service.risk.get("level", "HIGH")}
    )
    await ws_manager.broadcast_event(evt)
    state = get_current_dashboard_state()
    await ws_manager.broadcast_state_update(state)
    return {"status": "Traffic simulated", "traffic_factor": trip_service.traffic_factor, "trip": trip_state}

@router.post("/energy")
async def simulate_energy_increase(req: dict = None):
    from app.services.trip_service import trip_service
    increase = (req or {}).get("increase_factor", 0.15)
    trip_state = trip_service.simulate_energy_increase(increase)
    evt = await event_bus.publish(
        "ENERGY_DRAW_INCREASED",
        simulator.current_time_str,
        "EV",
        trip_service.vehicle_id,
        {"extra_draw": increase}
    )
    await ws_manager.broadcast_event(evt)
    state = get_current_dashboard_state()
    await ws_manager.broadcast_state_update(state)
    return {"status": "Energy draw simulated", "extra_energy_factor": trip_service.extra_energy_factor, "trip": trip_state}

@router.post("/queue")
async def simulate_station_queue_surge(req: dict = None):
    from app.services.trip_service import trip_service
    station_id = (req or {}).get("station_id", "ST-A")
    # Increase queue in trip service
    trip_service.recompute_risk_and_alternatives()
    evt = await event_bus.publish(
        "STATION_QUEUE_SURGED",
        simulator.current_time_str,
        "STATION",
        station_id,
        {"predicted_wait": "23 min", "status": "CONGESTED"}
    )
    await ws_manager.broadcast_event(evt)
    state = get_current_dashboard_state()
    await ws_manager.broadcast_state_update(state)
    return {"status": "Queue surge simulated", "station_id": station_id}
