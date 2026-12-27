"""
Multi-objective candidate scoring function.
Calculates transparent weighted cost for each feasible EV -> Station -> Charger assignment.
"""
from typing import Dict, Any
from app.config import settings

def calculate_candidate_cost(
    travel_time_minutes: float,
    waiting_time_minutes: float,
    charging_duration_minutes: float,
    minutes_until_deadline: float,
    station_queue_length: int,
    weights = None
) -> Dict[str, Any]:
    """
    Computes total weighted cost and individual cost components.
    Lower score = more optimal assignment.
    """
    w = weights or settings.WEIGHTS

    # Normalized metrics (typical maximum travel=90m, wait=60m, charge=60m, queue=5)
    norm_travel = min(travel_time_minutes / 90.0, 2.0)
    norm_wait = min(waiting_time_minutes / 60.0, 3.0)
    norm_charge = min(charging_duration_minutes / 60.0, 2.0)
    norm_queue = min(station_queue_length / 5.0, 2.0)

    # Deadline risk: high penalty if total service time exceeds departure deadline
    total_service_time = travel_time_minutes + waiting_time_minutes + charging_duration_minutes
    deadline_margin = minutes_until_deadline - total_service_time

    if deadline_margin < 0:
        # Severe deadline breach
        norm_deadline_risk = 1.0 + abs(deadline_margin) / 20.0
    else:
        # Safe buffer
        norm_deadline_risk = max(0.0, 1.0 - (deadline_margin / 60.0))

    cost_components = {
        "travel_cost": round(w.travel_time_weight * norm_travel, 4),
        "wait_cost": round(w.waiting_time_weight * norm_wait, 4),
        "charge_cost": round(w.charging_duration_weight * norm_charge, 4),
        "deadline_risk_cost": round(w.deadline_risk_weight * norm_deadline_risk, 4),
        "queue_cost": round(w.queue_weight * norm_queue, 4),
    }

    total_cost = sum(cost_components.values())

    return {
        "total_cost": round(total_cost, 4),
        "deadline_margin_minutes": round(deadline_margin, 1),
        "components": cost_components
    }
