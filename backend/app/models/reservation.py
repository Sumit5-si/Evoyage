from sqlalchemy import Column, String
from app.database import Base

class ReservationModel(Base):
    __tablename__ = "reservations"

    reservation_id = Column(String, primary_key=True, index=True)
    ev_id = Column(String, nullable=False, index=True)
    station_id = Column(String, nullable=False)
    charger_id = Column(String, nullable=False)
    start_time = Column(String, nullable=False)
    estimated_end_time = Column(String, nullable=False)
    status = Column(String, default="CONFIRMED")  # PENDING, CONFIRMED, ACTIVE, COMPLETED, CANCELLED, REASSIGNED
    created_at = Column(String, nullable=False)
    reason = Column(String, default="Optimized assignment")
