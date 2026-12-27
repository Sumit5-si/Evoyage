"""
Candidate generation and feasibility validation module.
Filters infeasible assignments (connector mismatch, charger offline, power limit, etc.)
and generates valid candidate alternatives.
"""
import math
from typing import List, Dict, Any, Optional

def haversine_distance_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculates approximate road distance in km between two GPS coordinates."""
    R = 6371.0  # Earth radius in kilometers
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = (math.sin(dlat / 2.0) ** 2 +
         math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) *
         math.sin(dlon / 2.0) ** 2)
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))
    straight_line_km = R * c
    # Multiply by 1.25 to account for Indian highway corridor winding factor
    return round(straight_line_km * 1.25, 1)

def estimate_travel_time_minutes(distance_km: float, avg_speed_kmh: float = 65.0) -> float:
    """Estimates highway travel time in minutes."""
    if distance_km <= 0.1:
        return 0.0
    return round((distance_km / avg_speed_kmh) * 60.0, 1)

class CandidateOption:
    def __init__(
        self,
        ev_id: str,
        station_id: str,
        station_name: str,
        charger_id: Optional[str],
        travel_distance_km: float,
        travel_time_minutes: float,
        estimated_wait_minutes: float,
        charging_duration_minutes: float,
        effective_power_kw: float,
        energy_needed_kwh: float,
        is_immediate: bool,
        queue_position: int,
        rejection_reason: Optional[str] = None
    ):
        self.ev_id = ev_id
        self.station_id = station_id
        self.station_name = station_name
        self.charger_id = charger_id
        self.travel_distance_km = travel_distance_km
        self.travel_time_minutes = travel_time_minutes
        self.estimated_wait_minutes = estimated_wait_minutes
        self.charging_duration_minutes = charging_duration_minutes
        self.effective_power_kw = effective_power_kw
        self.energy_needed_kwh = energy_needed_kwh
        self.is_immediate = is_immediate
        self.queue_position = queue_position
        self.rejection_reason = rejection_reason
        self.score: float = 999.0
        self.cost_details: Dict[str, Any] = {}
        self.explanation: Optional[Dict[str, Any]] = None

    def to_dict(self) -> Dict[str, Any]:
        return {
            "ev_id": self.ev_id,
            "station_id": self.station_id,
            "station_name": self.station_name,
            "charger_id": self.charger_id,
            "travel_distance_km": self.travel_distance_km,
            "travel_time_minutes": self.travel_time_minutes,
            "estimated_wait_minutes": self.estimated_wait_minutes,
            "charging_duration_minutes": self.charging_duration_minutes,
            "effective_power_kw": self.effective_power_kw,
            "is_immediate": self.is_immediate,
            "queue_position": self.queue_position,
            "score": self.score,
            "rejection_reason": self.rejection_reason,
            "cost_details": self.cost_details,
            "explanation": self.explanation
        }
