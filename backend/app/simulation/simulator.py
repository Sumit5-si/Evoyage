"""
Simulation Engine and Clock Manager.
Handles time progression, vehicle corridor movement, battery charge/discharge physics,
charger state transitions, and deterministic resets.
"""
from typing import Dict, Any, List, Optional, Tuple
import math
from app.config import settings
from app.coordinator.urgency import time_str_to_minutes, minutes_to_time_str
from app.simulation.scenarios import get_initial_evs, get_initial_stations, get_initial_chargers

# NH46 Highway Corridor Waypoints (Indore -> Bhopal, ~195 km)
# Authoritative 14 waypoints matching routing provider and frontend
CORRIDOR_WAYPOINTS: List[Tuple[float, float, float]] = [
    (0.0, 22.7196, 75.8577),       # Indore City Hub
    (10.0, 22.7650, 75.9320),      # MR-10 Toll
    (18.0, 22.8010, 76.0120),      # Manglia Bypass
    (38.0, 22.9200, 76.1200),      # Dewas Bypass
    (48.0, 22.9550, 76.2050),      # Tonk Khurd Crossing
    (58.0, 22.985575, 76.295300),  # EVoyage Station A (Sonkatch)
    (72.0, 23.0010, 76.4150),      # Gandhigram
    (88.0, 23.0195, 76.5332),      # Ashta Bypass
    (108.0, 23.0650, 76.7200),     # Jawar Toll Plaza
    (128.0, 23.124325, 76.910565), # EVoyage Station B (Sehore corridor)
    (146.0, 23.1800, 77.0500),     # Sehore City Bypass
    (162.0, 23.2100, 77.1850),     # Phanda
    (176.0, 23.2350, 77.3000),     # Bairagarh / Bhopal West
    (195.0, 23.2599, 77.4126)      # Bhopal Destination Hub
]

def interpolate_corridor_position(progress_km: float) -> Tuple[float, float]:
    """Given progress in km (0 to 195), returns interpolated (lat, lng) strictly along corridor waypoints."""
    progress_km = max(0.0, min(195.0, progress_km))
    for i in range(len(CORRIDOR_WAYPOINTS) - 1):
        km_start, lat_start, lng_start = CORRIDOR_WAYPOINTS[i]
        km_end, lat_end, lng_end = CORRIDOR_WAYPOINTS[i + 1]
        if km_start <= progress_km <= km_end:
            ratio = (progress_km - km_start) / max(0.001, (km_end - km_start))
            interp_lat = lat_start + ratio * (lat_end - lat_start)
            interp_lng = lng_start + ratio * (lng_end - lng_start)
            return round(interp_lat, 6), round(interp_lng, 6)
    return CORRIDOR_WAYPOINTS[-1][1], CORRIDOR_WAYPOINTS[-1][2]

class Simulator:
    def __init__(self):
        self.running: bool = False
        self.current_time_str: str = settings.SIMULATION_START_TIME
        self.speed_multiplier: int = settings.DEFAULT_SPEED_MULTIPLIER
        self.step_seconds: int = settings.DEFAULT_TIME_STEP_SECONDS
        
        # State caches
        self.evs: List[Dict[str, Any]] = get_initial_evs()
        self.stations: List[Dict[str, Any]] = get_initial_stations()
        self.chargers: List[Dict[str, Any]] = get_initial_chargers()
        self.active_assignments: List[Dict[str, Any]] = []

    def start(self):
        self.running = True

    def pause(self):
        self.running = False

    def set_speed(self, multiplier: int):
        self.speed_multiplier = max(1, min(300, multiplier))

    def reset(self):
        self.running = False
        self.current_time_str = settings.SIMULATION_START_TIME
        self.evs = get_initial_evs()
        self.stations = get_initial_stations()
        self.chargers = get_initial_chargers()
        self.active_assignments = []

    def advance_time(self, seconds_to_advance: Optional[int] = None) -> str:
        """Advances simulation clock and updates EV movement & charging physics."""
        if seconds_to_advance is None:
            seconds_to_advance = self.step_seconds

        minutes_advanced = seconds_to_advance / 60.0
        current_min = time_str_to_minutes(self.current_time_str)
        advanced_min = current_min + minutes_advanced
        self.current_time_str = minutes_to_time_str(advanced_min)

        # Update physical EV progression and charging states
        self._step_simulation_physics(minutes_advanced)

        return self.current_time_str

    def _step_simulation_physics(self, minutes_advanced: float):
        """Simulates EV travel along corridor, station queues, and battery charging."""
        STATION_POSITIONS = {
            "ST-A": 58.0,
            "ST-B": 128.0
        }
        DRIVING_SPEED_KMH = 70.0 # Standard EV highway driving speed

        for ev in self.evs:
            ev_id = ev["id"]
            status = ev.get("status", "TRAVELING")
            progress = ev.get("progress_km", 0.0)
            
            # Find assignment
            asg = next((a for a in self.active_assignments if a.get("ev_id") == ev_id), None)
            assigned_station = asg.get("station_id") if asg else None
            assigned_charger_id = asg.get("charger_id") if asg else None
            station_km = STATION_POSITIONS.get(assigned_station, 999.0) if assigned_station else 999.0

            if status == "TRAVELING":
                # EV is moving forward along the highway
                dist_traveled = (DRIVING_SPEED_KMH / 60.0) * minutes_advanced
                new_progress = progress + dist_traveled

                # Check if approaching assigned charging station
                if assigned_station and progress < station_km <= new_progress:
                    # EV arrived at station
                    ev["progress_km"] = station_km
                    ev["current_latitude"], ev["current_longitude"] = interpolate_corridor_position(station_km)

                    # Check charger availability
                    target_charger = next((c for c in self.chargers if c["id"] == assigned_charger_id), None)
                    if target_charger and target_charger.get("status") == "AVAILABLE":
                        ev["status"] = "CHARGING"
                        target_charger["status"] = "CHARGING"
                        target_charger["current_ev_id"] = ev_id
                    else:
                        ev["status"] = "QUEUED"
                elif new_progress >= 195.0:
                    # EV arrived at Bhopal
                    ev["progress_km"] = 195.0
                    ev["status"] = "COMPLETED"
                    ev["current_latitude"], ev["current_longitude"] = interpolate_corridor_position(195.0)
                else:
                    # Normal driving progress
                    ev["progress_km"] = new_progress
                    ev["current_latitude"], ev["current_longitude"] = interpolate_corridor_position(new_progress)
                    # Battery consumption while driving (~0.12% SOC per km)
                    ev["soc_percent"] = max(3.0, round(ev["soc_percent"] - (dist_traveled * 0.12), 1))

            elif status == "CHARGING":
                # Vehicle is at the station charging
                charger = next((c for c in self.chargers if c["id"] == assigned_charger_id or c.get("current_ev_id") == ev_id), None)
                charger_power_kw = charger.get("max_power_kw", 60.0) if charger else 60.0
                battery_cap = ev.get("battery_capacity_kwh", 40.0)

                # Energy delivered in this step
                energy_kwh = (charger_power_kw / 60.0) * minutes_advanced
                soc_gained = (energy_kwh / battery_cap) * 100.0
                new_soc = min(100.0, ev["soc_percent"] + soc_gained)
                ev["soc_percent"] = round(new_soc, 1)

                target_soc = ev.get("target_soc_percent", 85.0)
                if ev["soc_percent"] >= target_soc:
                    # Charging complete! Depart station
                    ev["status"] = "TRAVELING"
                    if charger:
                        charger["status"] = "AVAILABLE"
                        charger["current_ev_id"] = None
                        
                        # Check if another EV is queued for this charger's station
                        queued_ev = next((e for e in self.evs if e.get("status") == "QUEUED" and e.get("assigned_station_id") == charger.get("station_id")), None)
                        if queued_ev:
                            queued_ev["status"] = "CHARGING"
                            charger["status"] = "CHARGING"
                            charger["current_ev_id"] = queued_ev["id"]

            elif status == "QUEUED":
                # Waiting in queue at station
                station_id = assigned_station
                avail_charger = next((c for c in self.chargers if c.get("station_id") == station_id and c.get("status") == "AVAILABLE"), None)
                if avail_charger:
                    ev["status"] = "CHARGING"
                    avail_charger["status"] = "CHARGING"
                    avail_charger["current_ev_id"] = ev_id

    def get_world_state(self) -> Dict[str, Any]:
        return {
            "simulation": {
                "running": self.running,
                "current_time": self.current_time_str,
                "speed_multiplier": self.speed_multiplier,
                "step_seconds": self.step_seconds
            },
            "evs": self.evs,
            "stations": self.stations,
            "chargers": self.chargers,
            "current_time": self.current_time_str
        }

    def update_charger_status(self, charger_id: str, new_status: str):
        for ch in self.chargers:
            if ch["id"] == charger_id:
                ch["status"] = new_status
                if new_status == "OFFLINE":
                    ch["current_ev_id"] = None
                    ch["reservation_id"] = None
                break

    def update_ev_soc(self, ev_id: str, new_soc: float):
        for ev in self.evs:
            if ev["id"] == ev_id:
                ev["soc_percent"] = max(0.0, min(100.0, new_soc))
                break

# Global singleton simulator instance
simulator = Simulator()

