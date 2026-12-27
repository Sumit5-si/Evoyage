from fastapi import APIRouter
from typing import List, Dict, Any
from app.services.state_service import res_manager

router = APIRouter(prefix="/api/v1/reservations", tags=["reservations"])

@router.get("")
def get_reservations() -> List[Dict[str, Any]]:
    return res_manager.get_all()
