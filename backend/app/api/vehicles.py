"""
Vehicle Profile API Router.
"""
from fastapi import APIRouter, HTTPException
from typing import List, Dict, Any
from app.schemas.vehicle_profile import VehicleProfileCreate, VehicleProfileUpdate
from app.services.vehicle_service import vehicle_service

router = APIRouter(prefix="/api/v1/vehicles", tags=["vehicles"])

@router.get("")
def list_vehicles() -> List[Dict[str, Any]]:
    return vehicle_service.list_vehicles()

@router.get("/{vehicle_id}")
def get_vehicle(vehicle_id: str) -> Dict[str, Any]:
    veh = vehicle_service.get_vehicle(vehicle_id)
    if not veh:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    return veh

@router.post("")
def create_vehicle(req: VehicleProfileCreate) -> Dict[str, Any]:
    return vehicle_service.create_vehicle(req.model_dump())

@router.put("/{vehicle_id}")
def update_vehicle(vehicle_id: str, req: VehicleProfileUpdate) -> Dict[str, Any]:
    updated = vehicle_service.update_vehicle(vehicle_id, req.model_dump(exclude_unset=True))
    if not updated:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    return updated
