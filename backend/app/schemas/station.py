from pydantic import BaseModel, ConfigDict
from typing import List, Optional

class StationBase(BaseModel):
    id: str
    name: str
    latitude: float
    longitude: float
    status: str = "ONLINE"
    charging_points: int = 2
    site_power_limit_kw: float = 120.0
    current_power_load_kw: float = 0.0
    queue_length: int = 0

class StationSchema(StationBase):
    model_config = ConfigDict(from_attributes=True)
