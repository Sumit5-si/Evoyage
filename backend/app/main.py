"""
EVoyage AI - Backend Entry Point
HackIndore 4.0 - Challenge 1: Multi-EV Charging Station Coordination
"""
import asyncio
from contextlib import asynccontextmanager
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from typing import Dict, Any, List

from app.database import Base, engine, SessionLocal
from app.config import settings
from app.services.state_service import get_current_dashboard_state
from app.events.event_bus import event_bus
from app.events.websocket_manager import ws_manager
from app.simulation.simulator import simulator

# API Routers
from app.api.evs import router as evs_router
from app.api.stations import router as stations_router
from app.api.chargers import router as chargers_router
from app.api.assignments import router as assignments_router
from app.api.reservations import router as reservations_router
from app.api.metrics import router as metrics_router
from app.api.simulation import router as simulation_router
from app.api.ai import router as ai_router
from app.api.auth import router as auth_router, user_router
from app.api.vehicles import router as vehicles_router
from app.api.trip import router as trip_router

# Background simulator loop task
sim_task = None

async def run_simulation_loop():
    """Advances simulation clock when simulator.running is True."""
    while True:
        try:
            if simulator.running:
                simulator.advance_time(simulator.step_seconds)
                try:
                    from app.services.trip_service import trip_service
                    trip_service.advance_trip_physics(simulator.step_seconds / 60.0)
                except Exception as te:
                    print(f"[TripPhysics Error] {te}")
                state = get_current_dashboard_state()
                await ws_manager.broadcast_state_update(state)
            await asyncio.sleep(1.0)
        except asyncio.CancelledError:
            break
        except Exception as e:
            print(f"[SimLoop Error] {e}")
            await asyncio.sleep(1.0)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: create SQLite database tables
    Base.metadata.create_all(bind=engine)
    # Publish initialization event
    await event_bus.publish(
        event_type="SYSTEM_ONLINE",
        timestamp=settings.SIMULATION_START_TIME,
        entity_type="SYSTEM",
        entity_id="GLOBAL",
        payload={"message": "EVoyage AI Coordination Engine initialized"}
    )
    # Start background loop
    global sim_task
    sim_task = asyncio.create_task(run_simulation_loop())
    yield
    # Shutdown
    if sim_task:
        sim_task.cancel()

app = FastAPI(
    title=settings.APP_NAME,
    description="Intelligent Multi-EV Routing & Charging Station Coordination Engine",
    version="1.0.0",
    lifespan=lifespan
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount API Routers
app.include_router(evs_router)
app.include_router(stations_router)
app.include_router(chargers_router)
app.include_router(assignments_router)
app.include_router(reservations_router)
app.include_router(metrics_router)
app.include_router(simulation_router)
app.include_router(ai_router)
app.include_router(auth_router)
app.include_router(user_router)
app.include_router(vehicles_router)
app.include_router(trip_router)

@app.get("/api/v1/health")
def health():
    return {
        "status": "healthy",
        "system": settings.APP_NAME,
        "corridor": settings.CORRIDOR,
        "time": simulator.current_time_str
    }

@app.get("/api/v1/state")
def get_state() -> Dict[str, Any]:
    return get_current_dashboard_state()

@app.get("/api/v1/events")
def get_events() -> List[Dict[str, Any]]:
    return event_bus.get_recent_events(limit=50)

@app.websocket("/ws/live")
async def websocket_live(websocket: WebSocket):
    await ws_manager.connect(websocket)
    # Send current state snapshot immediately on connection
    try:
        initial_state = get_current_dashboard_state()
        await websocket.send_json({
            "type": "INITIAL_STATE",
            "data": initial_state
        })
        while True:
            # Keep connection open and receive any ping/commands from client
            data = await websocket.receive_text()
            if data == "ping":
                await websocket.send_text("pong")
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket)
    except Exception:
        ws_manager.disconnect(websocket)
