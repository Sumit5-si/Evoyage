from sqlalchemy import Column, String, Float, Integer, JSON
from app.database import Base

class AssignmentModel(Base):
    __tablename__ = "assignments"

    id = Column(String, primary_key=True, index=True)
    ev_id = Column(String, nullable=False, index=True)
    station_id = Column(String, nullable=False)
    charger_id = Column(String, nullable=True)
    status = Column(String, default="ASSIGNED")  # ASSIGNED, QUEUED, CHARGING, REASSIGNED, CANCELLED
    queue_position = Column(Integer, default=0)
    estimated_wait_minutes = Column(Float, default=0.0)
    estimated_charging_duration_minutes = Column(Float, default=0.0)
    score = Column(Float, default=0.0)
    explanation_summary = Column(String, nullable=True)
    explanation_factors = Column(JSON, nullable=True)
    updated_at = Column(String, nullable=False)
