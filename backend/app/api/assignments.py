from fastapi import APIRouter
from typing import List, Dict, Any
from app.simulation.simulator import simulator
from app.services.state_service import coordinator, res_manager
from app.events.event_bus import event_bus
from app.events.websocket_manager import ws_manager

router = APIRouter(prefix="/api/v1/assignments", tags=["assignments"])

@router.get("")
def get_assignments():
    return simulator.active_assignments

@router.post("/optimize")
async def trigger_optimization():
    world = simulator.get_world_state()
    result = coordinator.optimize(world)
    simulator.active_assignments = result.assignments

    # Update charger statuses based on new assignments
    for ch in simulator.chargers:
        if ch.get("status") != "OFFLINE":
            matching_asg = next((a for a in result.assignments if a.get("charger_id") == ch["id"] and a.get("queue_position") == 0), None)
            if matching_asg:
                ch["status"] = "CHARGING"
                ch["current_ev_id"] = matching_asg["ev_id"]
            else:
                ch["status"] = "AVAILABLE"
                ch["current_ev_id"] = None

    # Broadcast event
    evt = await event_bus.publish(
        event_type="REOPTIMIZATION_COMPLETED",
        timestamp=simulator.current_time_str,
        entity_type="COORDINATOR",
        entity_id="GLOBAL",
        payload={"assignments_count": len(result.assignments)}
    )
    # Trigger Gemini AI explanation update in background
    try:
        from app.api.ai import refresh_dispatch_summary
        import asyncio
        asyncio.create_task(refresh_dispatch_summary())
    except Exception:
        pass

    return result.to_dict()
