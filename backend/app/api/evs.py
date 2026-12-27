from fastapi import APIRouter
from typing import List
from app.simulation.simulator import simulator
from app.schemas.ev import EVSchema

router = APIRouter(prefix="/api/v1/evs", tags=["evs"])

@router.get("", response_model=List[EVSchema])
def get_evs():
    return simulator.evs
