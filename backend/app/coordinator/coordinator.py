"""
Core Multi-EV Charging Station Coordinator.
Decoupled optimization engine that accepts a world state and produces deterministic,
globally coordinated fleet charging assignments, reservations, and explanations.
"""
from typing import Dict, Any, List, Optional
from datetime import datetime
import uuid

from app.config import settings
from app.coordinator.urgency import calculate_urgency, time_str_to_minutes, minutes_to_time_str
from app.coordinator.duration import calculate_charging_duration_minutes
from app.coordinator.scoring import calculate_candidate_cost
from app.coordinator.candidate import haversine_distance_km, estimate_travel_time_minutes, CandidateOption
from app.coordinator.reservation_manager import ReservationManager
from app.coordinator.explanation import generate_assignment_explanation

class OptimizationResult:
    def __init__(
        self,
        assignments: List[Dict[str, Any]],
        reservations: List[Dict[str, Any]],
        queues: Dict[str, List[str]],
        station_loads: Dict[str, float],
        metrics: Dict[str, Any],
        events: List[Dict[str, Any]]
    ):
        self.assignments = assignments
        self.reservations = reservations
        self.queues = queues
        self.station_loads = station_loads
        self.metrics = metrics
        self.events = events

    def to_dict(self) -> Dict[str, Any]:
        return {
            "assignments": self.assignments,
            "reservations": self.reservations,
            "queues": self.queues,
            "station_loads": self.station_loads,
            "metrics": self.metrics,
            "events": self.events
        }

class Coordinator:
    def __init__(self, reservation_manager: Optional[ReservationManager] = None):
        self.res_mgr = reservation_manager or ReservationManager()

    def optimize(self, world_state: Dict[str, Any]) -> OptimizationResult:
        """
        Global multi-EV fleet coordination.
        World state must contain:
          - 'evs': list of EV dicts
          - 'stations': list of Station dicts
          - 'chargers': list of Charger dicts
          - 'current_time': str ('HH:MM:SS')
        """
        evs = [dict(e) for e in world_state.get("evs", [])]
        stations = {s["id"]: dict(s) for s in world_state.get("stations", [])}
        chargers = {c["id"]: dict(c) for c in world_state.get("chargers", [])}
        current_time = world_state.get("current_time", settings.SIMULATION_START_TIME)

        # Track charger occupancies during global assignment
        # charger_timeline[charger_id] = list of (start_min, end_min, ev_id)
        charger_timeline: Dict[str, List[tuple]] = {cid: [] for cid in chargers}
        station_active_power: Dict[str, float] = {sid: 0.0 for sid in stations}
        station_queues: Dict[str, List[str]] = {sid: [] for sid in stations}

        # 1. Calculate urgency for each EV
        scored_evs = []
        for ev in evs:
            urgency, soc_urg, deadline_urg = calculate_urgency(
                ev["soc_percent"],
                current_time,
                ev["departure_deadline"]
            )
            ev["_urgency"] = urgency
            ev["_soc_urgency"] = soc_urg
            ev["_deadline_urgency"] = deadline_urg
            scored_evs.append(ev)

        # 2. Sort EVs by urgency descending (highest priority vehicle scheduled first)
        scored_evs.sort(key=lambda x: x["_urgency"], reverse=True)

        assigned_results = []
        new_reservations = []
        now_min = time_str_to_minutes(current_time)

        # 3. Global multi-EV candidate allocation
        for ev in scored_evs:
            ev_id = ev["id"]
            best_candidate: Optional[CandidateOption] = None
            lowest_cost = float("inf")
            evaluated_candidates = []

            # Check route options if provided by future routing provider, else compute from coords
            route_options = ev.get("route_options", None)

            for station_id, station in stations.items():
                if station.get("status") == "OFFLINE":
                    continue

                # Calculate travel distance & time
                if route_options:
                    r_match = next((r for r in route_options if r["station_id"] == station_id), None)
                    if r_match:
                        dist_km = r_match["distance_km"]
                        travel_min = r_match["travel_time_minutes"]
                    else:
                        dist_km = haversine_distance_km(ev["current_latitude"], ev["current_longitude"], station["latitude"], station["longitude"])
                        travel_min = estimate_travel_time_minutes(dist_km)
                else:
                    dist_km = haversine_distance_km(ev["current_latitude"], ev["current_longitude"], station["latitude"], station["longitude"])
                    travel_min = estimate_travel_time_minutes(dist_km)

                arrival_min = now_min + travel_min
                st_chargers = [c for c in chargers.values() if c["station_id"] == station_id]

                for ch in st_chargers:
                    cid = ch["id"]
                    # Feasibility filter 1: Charger status
                    if ch.get("status") == "OFFLINE":
                        continue

                    # Feasibility filter 2: Connector type compatibility
                    if ch.get("connector_type", "CCS2") != ev.get("connector_type", "CCS2"):
                        continue

                    # Feasibility filter 3: Station site power check (120 kW limit)
                    available_site_power = station["site_power_limit_kw"] - station_active_power[station_id]
                    if available_site_power <= 0:
                        # Will have to wait until another car finishes
                        available_site_power = min(station["site_power_limit_kw"] / 2.0, ch["max_power_kw"])

                    duration_min, energy_needed, eff_power = calculate_charging_duration_minutes(
                        battery_capacity_kwh=ev["battery_capacity_kwh"],
                        current_soc_percent=ev["soc_percent"],
                        target_soc_percent=ev.get("target_soc_percent", 85.0),
                        ev_max_power_kw=ev.get("max_charging_power_kw", 50.0),
                        charger_max_power_kw=ch.get("max_power_kw", 60.0),
                        station_available_power_kw=station["site_power_limit_kw"],
                        efficiency=settings.CHARGING_EFFICIENCY
                    )

                    # Determine earliest start time at this charger
                    occupied_timeline = charger_timeline[cid]
                    earliest_start_min = arrival_min

                    # If charger is already occupied, the EV must wait until previous ends
                    if occupied_timeline:
                        last_end = max(end for (_, end, _) in occupied_timeline)
                        earliest_start_min = max(arrival_min, last_end)

                    wait_min = max(0.0, earliest_start_min - arrival_min)
                    is_immediate = (wait_min == 0.0 and len(occupied_timeline) == 0)

                    # Departure deadline calculation
                    deadline_min = time_str_to_minutes(ev["departure_deadline"])
                    minutes_until_deadline = max(1.0, deadline_min - now_min)

                    cost_data = calculate_candidate_cost(
                        travel_time_minutes=travel_min,
                        waiting_time_minutes=wait_min,
                        charging_duration_minutes=duration_min,
                        minutes_until_deadline=minutes_until_deadline,
                        station_queue_length=len(station_queues[station_id]),
                        weights=settings.WEIGHTS
                    )

                    candidate = CandidateOption(
                        ev_id=ev_id,
                        station_id=station_id,
                        station_name=station["name"],
                        charger_id=cid,
                        travel_distance_km=dist_km,
                        travel_time_minutes=travel_min,
                        estimated_wait_minutes=wait_min,
                        charging_duration_minutes=duration_min,
                        effective_power_kw=eff_power,
                        energy_needed_kwh=energy_needed,
                        is_immediate=is_immediate,
                        queue_position=len(station_queues[station_id]) + (0 if is_immediate else 1)
                    )
                    candidate.score = cost_data["total_cost"]
                    candidate.cost_details = cost_data

                    evaluated_candidates.append(candidate)

                    if cost_data["total_cost"] < lowest_cost:
                        lowest_cost = cost_data["total_cost"]
                        best_candidate = candidate

            # Assign EV based on best candidate
            if best_candidate is not None:
                chosen_cid = best_candidate.charger_id
                chosen_sid = best_candidate.station_id
                arrival_min = now_min + best_candidate.travel_time_minutes
                
                # Check if charger is already occupied right now or has active timeline
                is_currently_free = len(charger_timeline[chosen_cid]) == 0 and chargers[chosen_cid].get("status") != "CHARGING"

                if is_currently_free and station_active_power[chosen_sid] + best_candidate.effective_power_kw <= stations[chosen_sid]["site_power_limit_kw"]:
                    # Immediate assignment
                    start_min = arrival_min
                    end_min = start_min + best_candidate.charging_duration_minutes
                    charger_timeline[chosen_cid].append((start_min, end_min, ev_id))
                    station_active_power[chosen_sid] += best_candidate.effective_power_kw
                    assigned_status = "CHARGING" if arrival_min <= now_min + 1 else "ASSIGNED"
                    q_pos = 0
                    wait_min = 0.0
                else:
                    # Charger is busy or power limit reached -> EV must queue
                    station_queues[chosen_sid].append(ev_id)
                    q_pos = len(station_queues[chosen_sid])
                    assigned_status = "QUEUED"
                    # Calculate wait based on when current car on chosen charger finishes
                    if charger_timeline[chosen_cid]:
                        wait_min = max(1.0, max(end for (_, end, _) in charger_timeline[chosen_cid]) - arrival_min)
                    else:
                        wait_min = 15.0 * q_pos
                    start_min = arrival_min + wait_min
                    end_min = start_min + best_candidate.charging_duration_minutes
                    charger_timeline[chosen_cid].append((start_min, end_min, ev_id))

                # Create Reservation
                start_str = minutes_to_time_str(start_min)
                end_str = minutes_to_time_str(end_min)
                res = self.res_mgr.create_reservation(
                    ev_id=ev_id,
                    station_id=chosen_sid,
                    charger_id=chosen_cid,
                    start_time_str=start_str,
                    end_time_str=end_str,
                    created_at_str=current_time,
                    reason=f"Coordinated score {lowest_cost:.2f}"
                )
                if res:
                    new_reservations.append(res)

                # Generate transparent explanation
                deadline_min = time_str_to_minutes(ev["departure_deadline"])
                margin_min = deadline_min - (arrival_min + wait_min + best_candidate.charging_duration_minutes)

                explanation = generate_assignment_explanation(
                    ev_id=ev_id,
                    vehicle_model=ev["vehicle_model"],
                    station_name=stations[chosen_sid]["name"],
                    charger_id=chosen_cid,
                    soc_percent=ev["soc_percent"],
                    battery_capacity_kwh=ev["battery_capacity_kwh"],
                    urgency_score=ev["_urgency"],
                    travel_time_minutes=best_candidate.travel_time_minutes,
                    estimated_wait_minutes=wait_min,
                    charging_duration_minutes=best_candidate.charging_duration_minutes,
                    effective_power_kw=best_candidate.effective_power_kw,
                    queue_position=q_pos,
                    deadline_margin_minutes=margin_min
                )

                assigned_results.append({
                    "id": f"ASG-{ev_id}",
                    "ev_id": ev_id,
                    "station_id": chosen_sid,
                    "charger_id": chosen_cid,
                    "status": assigned_status,
                    "queue_position": q_pos,
                    "estimated_wait_minutes": round(wait_min, 1),
                    "estimated_charging_duration_minutes": best_candidate.charging_duration_minutes,
                    "score": round(lowest_cost, 4),
                    "explanation_summary": explanation["summary"],
                    "explanation_factors": explanation["factors"],
                    "updated_at": current_time
                })
            else:
                # No feasible resource available
                assigned_results.append({
                    "id": f"ASG-{ev_id}",
                    "ev_id": ev_id,
                    "station_id": "NONE",
                    "charger_id": None,
                    "status": "WAITING_FOR_RESOURCE",
                    "queue_position": 99,
                    "estimated_wait_minutes": 99.0,
                    "estimated_charging_duration_minutes": 0.0,
                    "score": 999.0,
                    "explanation_summary": "No feasible charging resource is currently available. EV remains in queue.",
                    "explanation_factors": [],
                    "updated_at": current_time
                })

        # Calculate metrics
        active_count = sum(1 for a in assigned_results if a["status"] in ("CHARGING", "ASSIGNED") and a["queue_position"] == 0)
        queued_count = sum(1 for a in assigned_results if a["queue_position"] > 0)
        total_wait = sum(a["estimated_wait_minutes"] for a in assigned_results)
        avg_wait = total_wait / max(1, len(assigned_results))
        total_duration = sum(a["estimated_charging_duration_minutes"] for a in assigned_results)
        avg_duration = total_duration / max(1, len(assigned_results))

        online_chargers = [c for c in chargers.values() if c.get("status") != "OFFLINE"]
        charger_utilization = (active_count / max(1, len(online_chargers))) * 100.0

        metrics = {
            "total_evs": len(evs),
            "active_sessions": active_count,
            "queued_evs": queued_count,
            "available_chargers": max(0, len(online_chargers) - active_count),
            "offline_chargers": len(chargers) - len(online_chargers),
            "average_wait_minutes": round(avg_wait, 1),
            "aggregate_wait_minutes": round(total_wait, 1),
            "average_charge_duration_minutes": round(avg_duration, 1),
            "charger_utilization_percent": round(min(100.0, charger_utilization), 1),
            "station_utilization_percent": round((sum(station_active_power.values()) / max(1, sum(s["site_power_limit_kw"] for s in stations.values()))) * 100.0, 1),
            "reservation_conflicts": 0,
            "reassignments": 0,
            "deadline_risks": sum(1 for a in assigned_results if a["score"] > 50.0)
        }

        events = [{
            "event_id": f"EVT-{uuid.uuid4().hex[:8].upper()}",
            "type": "REOPTIMIZATION_COMPLETED",
            "timestamp": current_time,
            "entity_type": "COORDINATOR",
            "entity_id": "GLOBAL",
            "payload": {
                "assigned_count": len(assigned_results),
                "active_sessions": active_count,
                "queued_count": queued_count
            }
        }]

        return OptimizationResult(
            assignments=assigned_results,
            reservations=new_reservations,
            queues=station_queues,
            station_loads=station_active_power,
            metrics=metrics,
            events=events
        )
