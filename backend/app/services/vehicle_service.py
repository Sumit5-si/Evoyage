"""
Vehicle Profile Service.
Stores saved vehicle configurations and pre-seeds Indian EV defaults.
"""
from typing import Dict, Any, List, Optional
import uuid
from app.services.auth_service import auth_service

PRESET_VEHICLES = [
    {
        "vehicle_id": "EV-01",
        "user_id": "USR-IND-8841",
        "manufacturer": "Tata",
        "model": "Nexon EV",
        "variant": "Long Range",
        "battery_capacity_kwh": 40.5,
        "usable_capacity_kwh": 38.0,
        "soc_percent": 32.0,
        "battery_health_percent": 96.0,
        "connector_type": "CCS2",
        "max_dc_power_kw": 50.0,
        "max_ac_power_kw": 7.2,
        "consumption_kwh_per_100km": 15.0,
        "minimum_reserve_percent": 15.0,
        "charging_preference": "Balanced"
    },
    {
        "vehicle_id": "EV-02",
        "user_id": "USR-IND-8841",
        "manufacturer": "MG",
        "model": "ZS EV",
        "variant": "Excite",
        "battery_capacity_kwh": 50.3,
        "usable_capacity_kwh": 47.5,
        "soc_percent": 48.0,
        "battery_health_percent": 98.0,
        "connector_type": "CCS2",
        "max_dc_power_kw": 50.0,
        "max_ac_power_kw": 7.4,
        "consumption_kwh_per_100km": 16.0,
        "minimum_reserve_percent": 15.0,
        "charging_preference": "Fastest arrival"
    },
    {
        "vehicle_id": "EV-03",
        "user_id": "USR-IND-8841",
        "manufacturer": "Tata",
        "model": "Punch EV",
        "variant": "Empowered+",
        "battery_capacity_kwh": 35.0,
        "usable_capacity_kwh": 33.0,
        "soc_percent": 31.0,
        "battery_health_percent": 97.0,
        "connector_type": "CCS2",
        "max_dc_power_kw": 50.0,
        "max_ac_power_kw": 7.2,
        "consumption_kwh_per_100km": 14.0,
        "minimum_reserve_percent": 15.0,
        "charging_preference": "Balanced"
    },
    {
        "vehicle_id": "EV-04",
        "user_id": "USR-IND-8841",
        "manufacturer": "Mahindra",
        "model": "XUV400",
        "variant": "EL Pro",
        "battery_capacity_kwh": 39.4,
        "usable_capacity_kwh": 37.5,
        "soc_percent": 67.0,
        "battery_health_percent": 99.0,
        "connector_type": "CCS2",
        "max_dc_power_kw": 50.0,
        "max_ac_power_kw": 7.2,
        "consumption_kwh_per_100km": 15.5,
        "minimum_reserve_percent": 15.0,
        "charging_preference": "Lower waiting time"
    },
    {
        "vehicle_id": "EV-05",
        "user_id": "USR-IND-8841",
        "manufacturer": "Hyundai",
        "model": "Kona Electric",
        "variant": "Premium",
        "battery_capacity_kwh": 39.2,
        "usable_capacity_kwh": 37.0,
        "soc_percent": 15.0,
        "battery_health_percent": 95.0,
        "connector_type": "CCS2",
        "max_dc_power_kw": 50.0,
        "max_ac_power_kw": 7.2,
        "consumption_kwh_per_100km": 14.8,
        "minimum_reserve_percent": 15.0,
        "charging_preference": "Maximum battery reserve"
    }
]

class VehicleService:
    def __init__(self):
        self.vehicles: Dict[str, Dict[str, Any]] = {v["vehicle_id"]: dict(v) for v in PRESET_VEHICLES}

    def list_vehicles(self) -> List[Dict[str, Any]]:
        return list(self.vehicles.values())

    def get_vehicle(self, vehicle_id: str) -> Optional[Dict[str, Any]]:
        return self.vehicles.get(vehicle_id)

    def create_vehicle(self, data: Dict[str, Any]) -> Dict[str, Any]:
        vehicle_id = f"VEH-{str(uuid.uuid4())[:6].upper()}"
        user = auth_service.get_profile()
        new_vehicle = {
            "vehicle_id": vehicle_id,
            "user_id": user.get("user_id", "USR-IND-8841"),
            **data
        }
        self.vehicles[vehicle_id] = new_vehicle
        auth_service.set_vehicle_id(vehicle_id)
        return new_vehicle

    def update_vehicle(self, vehicle_id: str, data: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        if vehicle_id not in self.vehicles:
            return None
        veh = self.vehicles[vehicle_id]
        for k, v in data.items():
            if v is not None:
                veh[k] = v
        return veh

vehicle_service = VehicleService()
