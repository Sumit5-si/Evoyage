from pydantic import BaseModel, ConfigDict
from typing import Optional

class ChargerBase(BaseModel):
    id: str
    station_id: str
    connector_type: str = "CCS2"
    max_power_kw: float = 60.0
    status: str = "AVAILABLE"  # AVAILABLE, CHARGING, OFFLINE
    current_ev_id: Optional[str] = None
    reservation_id: Optional[str] = None
    current_session_start: Optional[str] = None
    estimated_completion_time: Optional[str] = None

class ChargerSchema(ChargerBase):
    model_config = ConfigDict(from_attributes=True)
