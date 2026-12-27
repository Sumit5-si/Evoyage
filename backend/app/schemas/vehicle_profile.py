"""
Vehicle Profile Schemas.
"""
from pydantic import BaseModel, Field
from typing import Optional, List

class VehicleProfileCreate(BaseModel):
    manufacturer: str = Field(default="Tata")
    model: str = Field(default="Nexon EV")
    variant: Optional[str] = "Long Range"
    battery_capacity_kwh: float = Field(default=40.5, ge=10.0, le=150.0)
    usable_capacity_kwh: float = Field(default=38.0, ge=10.0, le=150.0)
    soc_percent: float = Field(default=32.0, ge=5.0, le=100.0)
    battery_health_percent: float = Field(default=96.0, ge=50.0, le=100.0)
    connector_type: str = Field(default="CCS2")
    max_dc_power_kw: float = Field(default=50.0, ge=10.0, le=350.0)
    max_ac_power_kw: float = Field(default=7.2, ge=3.3, le=22.0)
    consumption_kwh_per_100km: float = Field(default=15.0, ge=8.0, le=35.0)
    minimum_reserve_percent: float = Field(default=15.0, ge=5.0, le=30.0)
    charging_preference: str = Field(default="Balanced")  # Fastest arrival, Balanced, Lower waiting time, Maximum battery reserve

class VehicleProfileUpdate(BaseModel):
    soc_percent: Optional[float] = None
    battery_health_percent: Optional[float] = None
    minimum_reserve_percent: Optional[float] = None
    charging_preference: Optional[str] = None
