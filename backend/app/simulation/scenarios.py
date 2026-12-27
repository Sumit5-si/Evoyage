"""
Pre-seeded deterministic scenario data for Indore -> Bhopal corridor.
Contains exactly 5 EVs, 2 stations, and 4 chargers.
"""
from typing import Dict, Any, List

def get_initial_stations() -> List[Dict[str, Any]]:
    return [
        {
            "id": "ST-A",
            "name": "EVoyage Station A",
            "latitude": 22.985575,
            "longitude": 76.295300,
            "status": "ONLINE",
            "charging_points": 2,
            "site_power_limit_kw": 120.0,
            "current_power_load_kw": 0.0,
            "queue_length": 0
        },
        {
            "id": "ST-B",
            "name": "EVoyage Station B",
            "latitude": 23.124325,
            "longitude": 76.910565,
            "status": "ONLINE",
            "charging_points": 2,
            "site_power_limit_kw": 120.0,
            "current_power_load_kw": 0.0,
            "queue_length": 0
        }
    ]

def get_initial_chargers() -> List[Dict[str, Any]]:
    return [
        {
            "id": "CH-A1",
            "station_id": "ST-A",
            "connector_type": "CCS2",
            "max_power_kw": 60.0,
            "status": "AVAILABLE",
            "current_ev_id": None,
            "reservation_id": None,
            "current_session_start": None,
            "estimated_completion_time": None
        },
        {
            "id": "CH-A2",
            "station_id": "ST-A",
            "connector_type": "CCS2",
            "max_power_kw": 60.0,
            "status": "AVAILABLE",
            "current_ev_id": None,
            "reservation_id": None,
            "current_session_start": None,
            "estimated_completion_time": None
        },
        {
            "id": "CH-B1",
            "station_id": "ST-B",
            "connector_type": "CCS2",
            "max_power_kw": 60.0,
            "status": "AVAILABLE",
            "current_ev_id": None,
            "reservation_id": None,
            "current_session_start": None,
            "estimated_completion_time": None
        },
        {
            "id": "CH-B2",
            "station_id": "ST-B",
            "connector_type": "CCS2",
            "max_power_kw": 60.0,
            "status": "AVAILABLE",
            "current_ev_id": None,
            "reservation_id": None,
            "current_session_start": None,
            "estimated_completion_time": None
        }
    ]

def get_initial_evs() -> List[Dict[str, Any]]:
    return [
        {
            "id": "EV-01",
            "vehicle_model": "Tata Nexon EV",
            "progress_km": 24.0,
            "current_latitude": 22.8400,
            "current_longitude": 76.0400,
            "destination_latitude": 23.2599,
            "destination_longitude": 77.4126,
            "soc_percent": 22.0,
            "battery_capacity_kwh": 40.5,
            "battery_health_percent": 96.0,
            "target_soc_percent": 85.0,
            "connector_type": "CCS2",
            "max_charging_power_kw": 50.0,
            "arrival_time": "10:00:00",
            "departure_deadline": "11:00:00",
            "status": "TRAVELING",
            "assigned_station_id": None,
            "assigned_charger_id": None,
            "queue_position": 0
        },
        {
            "id": "EV-02",
            "vehicle_model": "MG ZS EV",
            "progress_km": 48.0,
            "current_latitude": 22.9600,
            "current_longitude": 76.2300,
            "destination_latitude": 23.2599,
            "destination_longitude": 77.4126,
            "soc_percent": 48.0,
            "battery_capacity_kwh": 50.3,
            "battery_health_percent": 94.0,
            "target_soc_percent": 85.0,
            "connector_type": "CCS2",
            "max_charging_power_kw": 50.0,
            "arrival_time": "10:03:00",
            "departure_deadline": "11:20:00",
            "status": "TRAVELING",
            "assigned_station_id": None,
            "assigned_charger_id": None,
            "queue_position": 0
        },
        {
            "id": "EV-03",
            "vehicle_model": "Tata Punch EV",
            "progress_km": 14.0,
            "current_latitude": 22.7800,
            "current_longitude": 75.9800,
            "destination_latitude": 23.2599,
            "destination_longitude": 77.4126,
            "soc_percent": 31.0,
            "battery_capacity_kwh": 35.0,
            "battery_health_percent": 98.0,
            "target_soc_percent": 85.0,
            "connector_type": "CCS2",
            "max_charging_power_kw": 50.0,
            "arrival_time": "10:05:00",
            "departure_deadline": "11:15:00",
            "status": "TRAVELING",
            "assigned_station_id": None,
            "assigned_charger_id": None,
            "queue_position": 0
        },
        {
            "id": "EV-04",
            "vehicle_model": "Mahindra XUV400 EV",
            "progress_km": 6.0,
            "current_latitude": 22.7400,
            "current_longitude": 75.9000,
            "destination_latitude": 23.2599,
            "destination_longitude": 77.4126,
            "soc_percent": 67.0,
            "battery_capacity_kwh": 39.4,
            "battery_health_percent": 92.0,
            "target_soc_percent": 85.0,
            "connector_type": "CCS2",
            "max_charging_power_kw": 50.0,
            "arrival_time": "10:08:00",
            "departure_deadline": "11:45:00",
            "status": "TRAVELING",
            "assigned_station_id": None,
            "assigned_charger_id": None,
            "queue_position": 0
        },
        {
            "id": "EV-05",
            "vehicle_model": "Tata Nexon EV",
            "progress_km": 35.0,
            "current_latitude": 22.9050,
            "current_longitude": 76.1000,
            "destination_latitude": 23.2599,
            "destination_longitude": 77.4126,
            "soc_percent": 15.0,
            "battery_capacity_kwh": 40.5,
            "battery_health_percent": 95.0,
            "target_soc_percent": 85.0,
            "connector_type": "CCS2",
            "max_charging_power_kw": 50.0,
            "arrival_time": "10:02:00",
            "departure_deadline": "10:55:00",
            "status": "TRAVELING",
            "assigned_station_id": None,
            "assigned_charger_id": None,
            "queue_position": 0
        }
    ]

def get_corridor_metadata() -> Dict[str, Any]:
    return {
        "corridor_name": "Indore → Bhopal Highway Corridor (NH46)",
        "origin": {
            "name": "Indore",
            "latitude": 22.7196,
            "longitude": 75.8577,
            "description": "Origin hub"
        },
        "destination": {
            "name": "Bhopal",
            "latitude": 23.2599,
            "longitude": 77.4126,
            "description": "Destination hub"
        },
        "total_distance_km": 195.0
    }
