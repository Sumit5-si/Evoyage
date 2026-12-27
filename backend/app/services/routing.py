"""
Routing Provider Interface and Corridor Implementation.
Deterministic routing between Indore, Station A, Station B, and Bhopal along NH46.
"""
from typing import List, Dict, Any, Tuple, Optional

class RoutingProvider:
    HUBS = {
        "INDORE": {"name": "Indore", "lat": 22.7196, "lng": 75.8577, "km": 0.0},
        "ST-A": {"name": "EVoyage Station A", "lat": 22.985575, "lng": 76.295300, "km": 58.0},
        "ST-B": {"name": "EVoyage Station B", "lat": 23.124325, "lng": 76.910565, "km": 128.0},
        "BHOPAL": {"name": "Bhopal", "lat": 23.2599, "lng": 77.4126, "km": 195.0}
    }

    DETAILED_CORRIDOR_WAYPOINTS: List[Tuple[float, float, float]] = [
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

    @classmethod
    def get_route(
        cls,
        origin_lat: float,
        origin_lng: float,
        dest_lat: float,
        dest_lng: float,
        via_station_id: Optional[str] = "ST-A"
    ) -> Dict[str, Any]:
        polyline = [[lat, lng] for (_, lat, lng) in cls.DETAILED_CORRIDOR_WAYPOINTS]
        stop_km = cls.HUBS[via_station_id]["km"] if via_station_id in cls.HUBS else 58.0
        dist_to_station = stop_km
        dist_station_to_dest = 195.0 - stop_km
        total_distance = 195.0

        return {
            "origin": {"lat": origin_lat, "lng": origin_lng, "name": "Indore"},
            "destination": {"lat": dest_lat, "lng": dest_lng, "name": "Bhopal"},
            "via_station": via_station_id,
            "total_distance_km": total_distance,
            "distance_to_station_km": dist_to_station,
            "distance_from_station_to_dest_km": dist_station_to_dest,
            "waypoints": polyline
        }

    @classmethod
    def interpolate_position(cls, progress_km: float) -> Tuple[float, float]:
        progress_km = max(0.0, min(195.0, progress_km))
        for i in range(len(cls.DETAILED_CORRIDOR_WAYPOINTS) - 1):
            km_start, lat_start, lng_start = cls.DETAILED_CORRIDOR_WAYPOINTS[i]
            km_end, lat_end, lng_end = cls.DETAILED_CORRIDOR_WAYPOINTS[i + 1]
            if km_start <= progress_km <= km_end:
                ratio = (progress_km - km_start) / max(0.001, (km_end - km_start))
                lat = lat_start + ratio * (lat_end - lat_start)
                lng = lng_start + ratio * (lng_end - lng_start)
                return round(lat, 6), round(lng, 6)
        return cls.DETAILED_CORRIDOR_WAYPOINTS[-1][1], cls.DETAILED_CORRIDOR_WAYPOINTS[-1][2]
