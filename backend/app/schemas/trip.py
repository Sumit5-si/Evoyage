"""
Schemas for Consumer Trip & Challenge 2 Predictive Planning.
"""
from pydantic import BaseModel, Field
from typing import Optional, Dict, Any, List

class TripPlanRequest(BaseModel):
    origin_name: str = Field(default="Indore")
    origin_lat: float = Field(default=22.7196)
    origin_lng: float = Field(default=75.8577)
    dest_name: str = Field(default="Bhopal")
    dest_lat: float = Field(default=23.2599)
    dest_lng: float = Field(default=77.4126)
    vehicle_id: str = Field(default="EV-01")
    soc_percent: float = Field(default=32.0, ge=5.0, le=100.0)

class AcceptAlternativeRequest(BaseModel):
    alternative_id: str = Field(default="ALT-STB-01")

class TrafficSimRequest(BaseModel):
    increase_factor: float = Field(default=0.30, ge=0.0, le=1.0)

class EnergySimRequest(BaseModel):
    increase_factor: float = Field(default=0.15, ge=0.0, le=1.0)
