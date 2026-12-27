from pydantic import BaseModel, ConfigDict
from typing import Optional

class ReservationBase(BaseModel):
    reservation_id: str
    ev_id: str
    station_id: str
    charger_id: str
    start_time: str
    estimated_end_time: str
    status: str = "CONFIRMED"  # PENDING, CONFIRMED, ACTIVE, COMPLETED, CANCELLED, REASSIGNED
    created_at: str
    reason: str = "Optimized assignment"

class ReservationSchema(ReservationBase):
    model_config = ConfigDict(from_attributes=True)
