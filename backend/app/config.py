"""
EVoyage AI - System Configuration and Constants
HackIndore 4.0 - Challenge 1: Multi-EV Charging Station Coordination
"""
from pydantic import BaseModel
from typing import Dict, Tuple

class ScoringWeights(BaseModel):
    travel_time_weight: float = 0.25
    waiting_time_weight: float = 0.30
    charging_duration_weight: float = 0.15
    deadline_risk_weight: float = 0.20
    queue_weight: float = 0.10

class AppConfig(BaseModel):
    APP_NAME: str = "EVoyage AI"
    CORRIDOR: str = "Indore → Bhopal"
    DB_URL: str = "sqlite:///./evoyage.db"
    
    # Exact coordinates mandated by specification
    INDORE_COORDS: Tuple[float, float] = (22.7196, 75.8577)
    BHOPAL_COORDS: Tuple[float, float] = (23.2599, 77.4126)
    
    STATION_A_COORDS: Tuple[float, float] = (22.985575, 76.295300)
    STATION_B_COORDS: Tuple[float, float] = (23.124325, 76.910565)
    
    STATION_A_POWER_LIMIT_KW: float = 120.0
    STATION_B_POWER_LIMIT_KW: float = 120.0
    
    CHARGER_POWER_KW: float = 60.0
    CHARGING_EFFICIENCY: float = 0.90
    
    # Simulation defaults: 1 real second = 60 simulated seconds (1 min)
    DEFAULT_TIME_STEP_SECONDS: int = 60
    DEFAULT_SPEED_MULTIPLIER: int = 60
    SIMULATION_START_TIME: str = "10:00:00"
    
    WEIGHTS: ScoringWeights = ScoringWeights()

settings = AppConfig()
