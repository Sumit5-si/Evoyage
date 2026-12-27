"""
Charging duration calculator.
Calculates energy requirement and duration based on battery capacity, SOC, and effective power.
"""
from typing import Tuple
from app.config import settings

def calculate_charging_duration_minutes(
    battery_capacity_kwh: float,
    current_soc_percent: float,
    target_soc_percent: float,
    ev_max_power_kw: float,
    charger_max_power_kw: float,
    station_available_power_kw: float,
    efficiency: float = None
) -> Tuple[float, float, float]:
    """
    Returns:
        (duration_minutes, energy_needed_kwh, effective_power_kw)
    """
    if efficiency is None:
        efficiency = settings.CHARGING_EFFICIENCY

    # Ensure valid SOC bounds
    soc_diff = max(0.0, target_soc_percent - current_soc_percent)
    energy_needed_kwh = battery_capacity_kwh * (soc_diff / 100.0)

    # Effective power is constrained by the minimum of EV capability, charger rating, and station capacity
    effective_power_kw = max(1.0, min(
        ev_max_power_kw,
        charger_max_power_kw,
        station_available_power_kw
    ))

    # Charging duration in hours considering efficiency factor
    duration_hours = (energy_needed_kwh / (effective_power_kw * efficiency)) if energy_needed_kwh > 0 else 0.0
    duration_minutes = round(duration_hours * 60.0, 1)

    return duration_minutes, round(energy_needed_kwh, 2), round(effective_power_kw, 1)
