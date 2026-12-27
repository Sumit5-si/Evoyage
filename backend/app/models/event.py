from sqlalchemy import Column, String, JSON
from app.database import Base

class EventModel(Base):
    __tablename__ = "events"

    event_id = Column(String, primary_key=True, index=True)
    type = Column(String, nullable=False, index=True)
    timestamp = Column(String, nullable=False)
    entity_type = Column(String, nullable=False)
    entity_id = Column(String, nullable=False)
    payload = Column(JSON, nullable=False, default={})
