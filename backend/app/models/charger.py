from sqlalchemy import Column, String, Float
from app.database import Base

class ChargerModel(Base):
    __tablename__ = "chargers"

    id = Column(String, primary_key=True, index=True)
    station_id = Column(String, nullable=False, index=True)
    connector_type = Column(String, default="CCS2")
    max_power_kw = Column(Float, default=60.0)
    status = Column(String, default="AVAILABLE")  # AVAILABLE, CHARGING, OFFLINE
    current_ev_id = Column(String, nullable=True)
    reservation_id = Column(String, nullable=True)
    current_session_start = Column(String, nullable=True)
    estimated_completion_time = Column(String, nullable=True)
