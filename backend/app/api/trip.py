"""
Consumer Trip API Endpoints.
Challenge 2: Journey planning, live risk monitoring, alternative acceptance, and explanations.
"""
from fastapi import APIRouter
from typing import Dict, Any, List
from app.schemas.trip import TripPlanRequest, AcceptAlternativeRequest
from app.services.trip_service import trip_service
from app.events.event_bus import event_bus
from app.events.websocket_manager import ws_manager

router = APIRouter(prefix="/api/v1/trip", tags=["trip"])

@router.get("/current")
def get_current_trip() -> Dict[str, Any]:
    return trip_service.get_trip_state()

@router.post("/plan")
async def plan_trip(req: TripPlanRequest) -> Dict[str, Any]:
    state = trip_service.create_plan(
        origin_name=req.origin_name,
        origin_lat=req.origin_lat,
        origin_lng=req.origin_lng,
        dest_name=req.dest_name,
        dest_lat=req.dest_lat,
        dest_lng=req.dest_lng,
        vehicle_id=req.vehicle_id,
        soc_percent=req.soc_percent
    )
    evt = await event_bus.publish(
        "TRIP_PLANNED",
        "10:00:00",
        "TRIP",
        trip_service.trip_id,
        {"origin": req.origin_name, "destination": req.dest_name, "vehicle": req.vehicle_id}
    )
    await ws_manager.broadcast_event(evt)
    return state

@router.post("/start")
async def start_trip() -> Dict[str, Any]:
    state = trip_service.start_trip()
    evt = await event_bus.publish(
        "TRIP_STARTED",
        "10:00:00",
        "TRIP",
        trip_service.trip_id,
        {"status": "RUNNING"}
    )
    await ws_manager.broadcast_event(evt)
    return state

@router.post("/pause")
async def pause_trip() -> Dict[str, Any]:
    state = trip_service.pause_trip()
    return state

@router.post("/reset")
async def reset_trip() -> Dict[str, Any]:
    state = trip_service.reset_trip()
    evt = await event_bus.publish(
        "TRIP_RESET",
        "10:00:00",
        "TRIP",
        trip_service.trip_id,
        {"status": "RESET"}
    )
    await ws_manager.broadcast_event(evt)
    return state

@router.get("/risk")
def get_trip_risk() -> Dict[str, Any]:
    return trip_service.risk

@router.get("/alternatives")
def get_trip_alternatives() -> List[Dict[str, Any]]:
    return trip_service.alternatives

@router.post("/accept-alternative")
async def accept_alternative(req: AcceptAlternativeRequest) -> Dict[str, Any]:
    state = trip_service.accept_alternative(req.alternative_id)
    evt = await event_bus.publish(
        "ALTERNATIVE_ACCEPTED",
        "10:25:00",
        "TRIP",
        trip_service.trip_id,
        {"alternative_id": req.alternative_id, "new_station": trip_service.planned_station_id}
    )
    await ws_manager.broadcast_event(evt)
    return state

@router.get("/explanation")
def get_trip_explanation() -> Dict[str, Any]:
    return trip_service.explanation
