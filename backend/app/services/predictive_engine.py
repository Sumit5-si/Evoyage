"""
Predictive Risk & Energy Prediction Engine.
Challenge 2: Proactively evaluates trip feasibility, energy consumption,
queue delays, charger failures, and computes deterministic Plan Risk Scores (0-100).
"""
from typing import Dict, Any, List

class PredictiveRiskEngine:
    BASE_CONSUMPTION_KWH_PER_100KM = 8.8  # Standard calibrated highway draw for Nexon EV corridor leg
    MINIMUM_SAFETY_RESERVE_PERCENT = 15.0

    @classmethod
    def calculate_energy_consumption(
        cls,
        distance_km: float,
        battery_capacity_kwh: float,
        traffic_factor: float = 0.0,
        ac_factor: float = 0.05,
        terrain_factor: float = 0.05,
        driving_factor: float = 0.05,
        uncertainty_margin: float = 0.05
    ) -> Dict[str, float]:
        expected_multiplier = 1.0 + traffic_factor + ac_factor + terrain_factor + driving_factor
        expected_rate_kwh_100km = cls.BASE_CONSUMPTION_KWH_PER_100KM * expected_multiplier
        expected_kwh = (expected_rate_kwh_100km / 100.0) * distance_km
        expected_soc_drop = (expected_kwh / max(1.0, battery_capacity_kwh)) * 100.0

        worst_case_multiplier = expected_multiplier + uncertainty_margin
        worst_case_rate_kwh_100km = cls.BASE_CONSUMPTION_KWH_PER_100KM * worst_case_multiplier
        worst_case_kwh = (worst_case_rate_kwh_100km / 100.0) * distance_km
        worst_case_soc_drop = (worst_case_kwh / max(1.0, battery_capacity_kwh)) * 100.0

        return {
            "expected_rate_kwh_100km": round(expected_rate_kwh_100km, 2),
            "expected_kwh": round(expected_kwh, 2),
            "expected_soc_drop": round(expected_soc_drop, 1),
            "worst_case_rate_kwh_100km": round(worst_case_rate_kwh_100km, 2),
            "worst_case_kwh": round(worst_case_kwh, 2),
            "worst_case_soc_drop": round(worst_case_soc_drop, 1)
        }

    @classmethod
    def evaluate_plan_risk(
        cls,
        current_soc: float,
        predicted_arrival_soc: float,
        worst_case_arrival_soc: float,
        station_queue_wait_min: float,
        station_charger_offline: bool,
        traffic_factor: float
    ) -> Dict[str, Any]:
        score = 10.0
        factors: List[Dict[str, Any]] = []

        if station_charger_offline:
            score += 55.0
            factors.append({
                "factor": "CHARGER_OFFLINE",
                "severity": "CRITICAL",
                "impact": "+55 risk",
                "description": "Planned charging bay has experienced an outage."
            })

        reserve_deficit = cls.MINIMUM_SAFETY_RESERVE_PERCENT - worst_case_arrival_soc
        if worst_case_arrival_soc < 5.0:
            score += 50.0
            factors.append({
                "factor": "CRITICAL_STRANDING_RISK",
                "severity": "CRITICAL",
                "impact": "+50 risk",
                "description": f"Worst-case arrival battery ({worst_case_arrival_soc:.1f}%) risks vehicle stranding."
            })
        elif worst_case_arrival_soc < cls.MINIMUM_SAFETY_RESERVE_PERCENT:
            soc_penalty = min(35.0, 15.0 + reserve_deficit * 2.5)
            score += soc_penalty
            factors.append({
                "factor": "RESERVE_DEPLETION",
                "severity": "HIGH",
                "impact": f"+{soc_penalty:.0f} risk",
                "description": f"Projected worst-case arrival SOC ({worst_case_arrival_soc:.1f}%) is below the 15% safety threshold."
            })
        elif worst_case_arrival_soc < 20.0:
            score += 15.0
            factors.append({
                "factor": "TIGHT_RESERVE",
                "severity": "MEDIUM",
                "impact": "+15 risk",
                "description": f"Arrival battery margin is tight ({worst_case_arrival_soc:.1f}%)."
            })

        if traffic_factor >= 0.25:
            score += 25.0
            factors.append({
                "factor": "SEVERE_TRAFFIC",
                "severity": "HIGH",
                "impact": "+25 risk",
                "description": f"Corridor traffic increased by {int(traffic_factor * 100)}%, compounding delay and consumption."
            })
        elif traffic_factor >= 0.10:
            score += 15.0
            factors.append({
                "factor": "MODERATE_TRAFFIC",
                "severity": "MEDIUM",
                "impact": "+15 risk",
                "description": f"Corridor traffic up by {int(traffic_factor * 100)}%."
            })

        if station_queue_wait_min >= 25.0:
            score += 25.0
            factors.append({
                "factor": "HIGH_STATION_QUEUE",
                "severity": "HIGH",
                "impact": "+25 risk",
                "description": f"Planned station queue wait has surged to {station_queue_wait_min:.0f} min."
            })
        elif station_queue_wait_min >= 15.0:
            score += 15.0
            factors.append({
                "factor": "MODERATE_STATION_QUEUE",
                "severity": "MEDIUM",
                "impact": "+15 risk",
                "description": f"Expected wait at station is {station_queue_wait_min:.0f} min."
            })

        final_score = min(100.0, max(0.0, round(score, 1)))
        if final_score >= 80.0:
            level = "CRITICAL"
        elif final_score >= 60.0:
            level = "HIGH"
        elif final_score >= 30.0:
            level = "MODERATE"
        else:
            level = "LOW"

        return {
            "score": final_score,
            "level": level,
            "required_reserve_percent": cls.MINIMUM_SAFETY_RESERVE_PERCENT,
            "predicted_arrival_soc": round(predicted_arrival_soc, 1),
            "worst_case_arrival_soc": round(worst_case_arrival_soc, 1),
            "factors": factors
        }
