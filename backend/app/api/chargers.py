from fastapi import APIRouter
from typing import List
from app.simulation.simulator import simulator
from app.schemas.charger import ChargerSchema

router = APIRouter(prefix="/api/v1/chargers", tags=["chargers"])

@router.get("", response_model=List[ChargerSchema])
def get_chargers():
    return simulator.chargers
