from sqlalchemy import Column, String, Float, Integer
from app.database import Base

class EVModel(Base):
    __tablename__ = "evs"

    id = Column(String, primary_key=True, index=True)
    vehicle_model = Column(String, nullable=False)
    current_latitude = Column(Float, nullable=False)
    current_longitude = Column(Float, nullable=False)
    destination_latitude = Column(Float, nullable=False)
    destination_longitude = Column(Float, nullable=False)
    soc_percent = Column(Float, nullable=False)
    battery_capacity_kwh = Column(Float, nullable=False)
    battery_health_percent = Column(Float, default=95.0)
    target_soc_percent = Column(Float, default=85.0)
    connector_type = Column(String, default="CCS2")
    max_charging_power_kw = Column(Float, default=50.0)
    arrival_time = Column(String, nullable=False)
    departure_deadline = Column(String, nullable=False)
    status = Column(String, default="TRAVELING")  # TRAVELING, QUEUED, CHARGING, COMPLETED, WAITING_FOR_RESOURCE
    assigned_station_id = Column(String, nullable=True)
    assigned_charger_id = Column(String, nullable=True)
    queue_position = Column(Integer, default=0)
