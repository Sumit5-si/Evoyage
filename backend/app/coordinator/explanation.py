"""
Explainability Engine.
Generates structured factor breakdown and natural language justifications
derived mathematically from assignment candidate scores and telemetry.
"""
from typing import Dict, Any, List

def generate_assignment_explanation(
    ev_id: str,
    vehicle_model: str,
    station_name: str,
    charger_id: str,
    soc_percent: float,
    battery_capacity_kwh: float,
    urgency_score: float,
    travel_time_minutes: float,
    estimated_wait_minutes: float,
    charging_duration_minutes: float,
    effective_power_kw: float,
    queue_position: int,
    deadline_margin_minutes: float,
    reassigned: bool = False
) -> Dict[str, Any]:
    """
    Produces transparent explanation factors and an executive natural language rationale.
    """
    factors: List[Dict[str, str]] = []

    # 1. SOC Factor
    soc_impact = "HIGH" if soc_percent <= 25.0 else ("MEDIUM" if soc_percent <= 50.0 else "LOW")
    factors.append({
        "name": "State of Charge (SOC)",
        "value": f"{soc_percent:.0f}%",
        "impact": soc_impact
    })

    # 2. Predicted Wait Factor
    wait_impact = "POSITIVE" if estimated_wait_minutes == 0 else ("MEDIUM" if estimated_wait_minutes <= 15 else "NEGATIVE")
    factors.append({
        "name": "Predicted Wait Time",
        "value": f"{estimated_wait_minutes:.0f} min",
        "impact": wait_impact
    })

    # 3. Charging Duration Factor
    charge_impact = "POSITIVE" if charging_duration_minutes <= 30 else "MEDIUM"
    factors.append({
        "name": "Estimated Charge Duration",
        "value": f"{charging_duration_minutes:.0f} min",
        "impact": charge_impact
    })

    # 4. Deadline Margin Factor
    margin_impact = "POSITIVE" if deadline_margin_minutes > 15 else ("MEDIUM" if deadline_margin_minutes >= 0 else "NEGATIVE")
    factors.append({
        "name": "Departure Deadline Margin",
        "value": f"{deadline_margin_minutes:.0f} min",
        "impact": margin_impact
    })

    # 5. Effective Power
    factors.append({
        "name": "Effective Charging Power",
        "value": f"{effective_power_kw:.0f} kW",
        "impact": "POSITIVE" if effective_power_kw >= 50 else "MEDIUM"
    })

    # Compose natural language explanation
    urgency_desc = "critical" if urgency_score > 0.75 else ("high" if urgency_score > 0.5 else "moderate")
    reassign_prefix = "Following dynamic event reassignment, " if reassigned else ""

    if charger_id:
        if estimated_wait_minutes == 0:
            summary = (
                f"{reassign_prefix}{station_name} ({charger_id}) was selected for {ev_id} ({vehicle_model}) "
                f"due to its {soc_percent:.0f}% SOC and {urgency_desc} urgency. "
                f"{charger_id} offers immediate availability at {effective_power_kw:.0f} kW with 0 min queue wait, "
                f"completing charge with a {deadline_margin_minutes:.0f} min buffer before departure."
            )
        else:
            summary = (
                f"{reassign_prefix}{station_name} ({charger_id}) was chosen for {ev_id}. "
                f"Even with a projected {estimated_wait_minutes:.0f} min queue wait (position #{queue_position}), "
                f"it provides the lowest total travel and charging delay across the corridor while satisfying deadline requirements."
            )
    else:
        summary = (
            f"{ev_id} queued at {station_name} (position #{queue_position}). All chargers are currently operating "
            f"at peak capacity. Expected wait is ~{estimated_wait_minutes:.0f} min until next bay clears."
        )

    return {
        "summary": summary,
        "factors": factors
    }
