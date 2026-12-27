from sqlalchemy import Column, String, Float, Integer
from app.database import Base

class StationModel(Base):
    __tablename__ = "stations"

    id = Column(String, primary_key=True, index=True)
    name = Column(String, nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    status = Column(String, default="ONLINE")  # ONLINE, OFFLINE, CONGESTED
    charging_points = Column(Integer, default=2)
    site_power_limit_kw = Column(Float, default=120.0)
    current_power_load_kw = Column(Float, default=0.0)
    queue_length = Column(Integer, default=0)
