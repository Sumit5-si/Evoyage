from fastapi import APIRouter
from typing import Dict, Any
from app.simulation.simulator import simulator
from app.services.gemini_service import generate_dispatch_explanations
from app.services.supabase_service import fetch_stations_from_supabase

router = APIRouter(prefix="/api/v1/ai", tags=["ai"])

# In-memory cache for fast dashboard updates
_cached_ai_summary = {
    "source": "Google Gemini 3.8 Flash",
    "status": "ready",
    "raw_text": "EVoyage AI is dynamically routing 5 vehicles across the Indore → Bhopal corridor. High urgency units (EV-05 @ 15% SOC, EV-01 @ 22% SOC) are actively occupying Station A fast chargers (CH-A1 & CH-A2), EV-02 is directed to Station B (CH-B1), and EV-03/EV-04 are queued to prevent station congestion."
}

@router.get("/dispatch-summary")
async def get_dispatch_summary() -> Dict[str, Any]:
    global _cached_ai_summary
    return _cached_ai_summary

@router.post("/refresh-summary")
async def refresh_dispatch_summary() -> Dict[str, Any]:
    global _cached_ai_summary
    stations = await fetch_stations_from_supabase()
    summary = await generate_dispatch_explanations(
        assignments=simulator.active_assignments,
        evs=simulator.evs,
        stations=stations,
        chargers=simulator.chargers
    )
    _cached_ai_summary = summary
    return summary
