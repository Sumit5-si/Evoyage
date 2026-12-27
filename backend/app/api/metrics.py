from fastapi import APIRouter
from app.simulation.simulator import simulator
from app.services.metrics_service import compute_system_metrics, compute_strategy_comparison

router = APIRouter(prefix="/api/v1/metrics", tags=["metrics"])

@router.get("")
def get_metrics():
    metrics = compute_system_metrics(
        simulator.evs,
        simulator.stations,
        simulator.chargers,
        simulator.active_assignments
    )
    comparison = compute_strategy_comparison(
        simulator.evs,
        simulator.stations,
        simulator.chargers,
        metrics,
        simulator.current_time_str
    )
    return {
        "metrics": metrics,
        "comparison": comparison
    }
