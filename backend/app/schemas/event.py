from pydantic import BaseModel, ConfigDict
from typing import Dict, Any

class EventBase(BaseModel):
    event_id: str
    type: str
    timestamp: str
    entity_type: str
    entity_id: str
    payload: Dict[str, Any] = {}

class EventSchema(EventBase):
    model_config = ConfigDict(from_attributes=True)
