from pydantic import BaseModel, ConfigDict
from typing import List, Optional, Any, Dict

class ExplanationFactor(BaseModel):
    name: str
    value: str
    impact: str  # POSITIVE, NEGATIVE, HIGH, MEDIUM, LOW

class StructuredExplanation(BaseModel):
    summary: str
    factors: List[ExplanationFactor]

class AssignmentBase(BaseModel):
    id: str
    ev_id: str
    station_id: str
    charger_id: Optional[str] = None
    status: str = "ASSIGNED"
    queue_position: int = 0
    estimated_wait_minutes: float = 0.0
    estimated_charging_duration_minutes: float = 0.0
    score: float = 0.0
    explanation_summary: Optional[str] = None
    explanation_factors: Optional[List[Dict[str, Any]]] = None
    updated_at: str

class AssignmentSchema(AssignmentBase):
    model_config = ConfigDict(from_attributes=True)
