from pydantic import BaseModel, ConfigDict
from typing import Optional

class EVBase(BaseModel):
    id: str
    vehicle_model: str
    current_latitude: float
    current_longitude: float
    destination_latitude: float
    destination_longitude: float
    soc_percent: float
    battery_capacity_kwh: float
    battery_health_percent: float = 95.0
    target_soc_percent: float = 85.0
    connector_type: str = "CCS2"
    max_charging_power_kw: float = 50.0
    arrival_time: str
    departure_deadline: str
    status: str = "TRAVELING"
    assigned_station_id: Optional[str] = None
    assigned_charger_id: Optional[str] = None
    queue_position: int = 0

class EVCreate(EVBase):
    pass

class EVUpdate(BaseModel):
    soc_percent: Optional[float] = None
    status: Optional[str] = None
    assigned_station_id: Optional[str] = None
    assigned_charger_id: Optional[str] = None
    queue_position: Optional[int] = None

class EVSchema(EVBase):
    model_config = ConfigDict(from_attributes=True)
