from pydantic import BaseModel
from typing import Optional

class SimulationStateSchema(BaseModel):
    running: bool
    current_time: str
    speed_multiplier: int
    step_seconds: int

class ChargerFailureRequest(BaseModel):
    charger_id: str

class ChargerRecoveryRequest(BaseModel):
    charger_id: str

class EVArrivalRequest(BaseModel):
    ev_id: str
    arrival_time: Optional[str] = None

class QueueChangeRequest(BaseModel):
    station_id: str
    delta: int

class SOCChangeRequest(BaseModel):
    ev_id: str
    soc_percent: float

class SpeedChangeRequest(BaseModel):
    speed_multiplier: int
