"""
Dynamic Replanner.
Handles real-time exceptions (e.g., charger failure/offline, EV arrival) and
recalculates optimal assignments for affected vehicles without human intervention.
"""
from typing import Dict, Any, List, Optional
import uuid

from app.coordinator.coordinator import Coordinator, OptimizationResult
from app.coordinator.reservation_manager import ReservationManager

class Replanner:
    def __init__(self, coordinator: Coordinator, reservation_manager: ReservationManager):
        self.coordinator = coordinator
        self.res_mgr = reservation_manager

    def handle_charger_failure(
        self,
        charger_id: str,
        world_state: Dict[str, Any]
    ) -> OptimizationResult:
        """
        1. Identifies affected EV assigned or reserved on the failing charger.
        2. Marks charger OFFLINE in world state.
        3. Invalidates/cancels active reservations on the charger.
        4. Re-runs coordinator optimization to relocate displaced vehicles.
        5. Emits distinct failure and reassignment events.
        """
        current_time = world_state.get("current_time", "10:05:00")

        # Invalidate reservations on this charger
        cancelled_res = self.res_mgr.cancel_reservations_for_charger(
            charger_id=charger_id,
            reason=f"Charger {charger_id} went OFFLINE"
        )
        affected_ev_ids = [r["ev_id"] for r in cancelled_res]

        # Mark charger as OFFLINE in world state
        for ch in world_state.get("chargers", []):
            if ch["id"] == charger_id:
                ch["status"] = "OFFLINE"
                ch["current_ev_id"] = None
                ch["reservation_id"] = None

        # Re-run global optimization
        result = self.coordinator.optimize(world_state)

        # Prepend explicit event logs
        events = [
            {
                "event_id": f"EVT-{uuid.uuid4().hex[:8].upper()}",
                "type": "CHARGER_OFFLINE",
                "timestamp": current_time,
                "entity_type": "CHARGER",
                "entity_id": charger_id,
                "payload": {"reason": "Hardware failure simulation", "affected_evs": affected_ev_ids}
            },
            {
                "event_id": f"EVT-{uuid.uuid4().hex[:8].upper()}",
                "type": "REOPTIMIZATION_STARTED",
                "timestamp": current_time,
                "entity_type": "COORDINATOR",
                "entity_id": "GLOBAL",
                "payload": {"trigger": f"Failure of {charger_id}"}
            }
        ]

        # Add reassignment events for affected EVs
        for ev_id in affected_ev_ids:
            new_asg = next((a for a in result.assignments if a["ev_id"] == ev_id), None)
            if new_asg:
                events.append({
                    "event_id": f"EVT-{uuid.uuid4().hex[:8].upper()}",
                    "type": "EV_REASSIGNED",
                    "timestamp": current_time,
                    "entity_type": "EV",
                    "entity_id": ev_id,
                    "payload": {
                        "new_station_id": new_asg["station_id"],
                        "new_charger_id": new_asg["charger_id"],
                        "new_status": new_asg["status"],
                        "queue_position": new_asg["queue_position"]
                    }
                })

        result.events = events + result.events
        result.metrics["reassignments"] = len(affected_ev_ids)
        return result

    def handle_charger_recovery(
        self,
        charger_id: str,
        world_state: Dict[str, Any]
    ) -> OptimizationResult:
        """Restores charger to AVAILABLE and re-optimizes corridor fleet."""
        current_time = world_state.get("current_time", "10:10:00")
        for ch in world_state.get("chargers", []):
            if ch["id"] == charger_id:
                ch["status"] = "AVAILABLE"

        result = self.coordinator.optimize(world_state)
        result.events.insert(0, {
            "event_id": f"EVT-{uuid.uuid4().hex[:8].upper()}",
            "type": "CHARGER_ONLINE",
            "timestamp": current_time,
            "entity_type": "CHARGER",
            "entity_id": charger_id,
            "payload": {"status": "Restored to AVAILABLE"}
        })
        return result
