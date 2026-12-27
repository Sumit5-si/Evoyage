from fastapi import APIRouter
from typing import List
from app.simulation.simulator import simulator
from app.schemas.station import StationSchema
from app.services.supabase_service import fetch_stations_from_supabase

router = APIRouter(prefix="/api/v1/stations", tags=["stations"])

@router.get("", response_model=List[StationSchema])
async def get_stations():
    # Sync with Supabase PostgreSQL database
    stations = await fetch_stations_from_supabase()
    # Mirror dynamic load from simulator
    for st in stations:
        sim_st = next((s for s in simulator.stations if s["id"] == st["id"]), None)
        if sim_st:
            st["current_power_load_kw"] = sim_st.get("current_power_load_kw", 0.0)
            st["queue_length"] = sim_st.get("queue_length", 0)
            st["status"] = sim_st.get("status", "ONLINE")
    return stations
