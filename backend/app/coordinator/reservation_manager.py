"""
Reservation Manager.
Tracks reservations, checks time-window conflicts, and manages lifecycle states:
PENDING, CONFIRMED, ACTIVE, COMPLETED, CANCELLED, REASSIGNED.
"""
import uuid
from typing import List, Optional, Dict
from app.models.reservation import ReservationModel
from app.coordinator.urgency import time_str_to_minutes, minutes_to_time_str

class ReservationManager:
    def __init__(self, db_session = None):
        self.db = db_session
        # In-memory reservation store for quick simulation queries
        self._reservations: Dict[str, Dict] = {}

    def load_from_db(self):
        """Syncs active reservations from the database if session is present."""
        if not self.db:
            return
        records = self.db.query(ReservationModel).all()
        for r in records:
            self._reservations[r.reservation_id] = {
                "reservation_id": r.reservation_id,
                "ev_id": r.ev_id,
                "station_id": r.station_id,
                "charger_id": r.charger_id,
                "start_time": r.start_time,
                "estimated_end_time": r.estimated_end_time,
                "status": r.status,
                "created_at": r.created_at,
                "reason": r.reason
            }

    def has_conflict(
        self,
        charger_id: str,
        start_time_str: str,
        end_time_str: str,
        exclude_ev_id: Optional[str] = None
    ) -> bool:
        """
        Returns True if the requested time interval overlaps with any CONFIRMED or ACTIVE
        reservation on the given charger.
        """
        req_start = time_str_to_minutes(start_time_str)
        req_end = time_str_to_minutes(end_time_str)

        for res in self._reservations.values():
            if res["charger_id"] != charger_id:
                continue
            if res["status"] not in ("CONFIRMED", "ACTIVE"):
                continue
            if exclude_ev_id and res["ev_id"] == exclude_ev_id:
                continue

            existing_start = time_str_to_minutes(res["start_time"])
            existing_end = time_str_to_minutes(res["estimated_end_time"])

            # Overlap check: start < existing_end and end > existing_start
            if max(req_start, existing_start) < min(req_end, existing_end):
                return True
        return False

    def create_reservation(
        self,
        ev_id: str,
        station_id: str,
        charger_id: str,
        start_time_str: str,
        end_time_str: str,
        created_at_str: str,
        reason: str = "Coordinated optimization"
    ) -> Optional[Dict]:
        """
        Creates a new reservation if no conflict exists.
        Returns the created reservation dict, or None if conflict detected.
        """
        if self.has_conflict(charger_id, start_time_str, end_time_str, exclude_ev_id=ev_id):
            return None

        # Reassign or cancel any prior active/confirmed reservation for this EV
        self.cancel_reservations_for_ev(ev_id, reason="Superseded by new assignment", mark_as="REASSIGNED")

        res_id = f"RES-{uuid.uuid4().hex[:8].upper()}"
        res_data = {
            "reservation_id": res_id,
            "ev_id": ev_id,
            "station_id": station_id,
            "charger_id": charger_id,
            "start_time": start_time_str,
            "estimated_end_time": end_time_str,
            "status": "CONFIRMED",
            "created_at": created_at_str,
            "reason": reason
        }

        self._reservations[res_id] = res_data

        if self.db:
            db_model = ReservationModel(**res_data)
            self.db.add(db_model)
            self.db.commit()

        return res_data

    def cancel_reservations_for_ev(
        self,
        ev_id: str,
        reason: str = "Cancelled by coordinator",
        mark_as: str = "CANCELLED"
    ) -> List[str]:
        """Cancels or marks reassigned any existing active/confirmed reservations for an EV."""
        affected_ids = []
        for res_id, res in self._reservations.items():
            if res["ev_id"] == ev_id and res["status"] in ("CONFIRMED", "ACTIVE", "PENDING"):
                res["status"] = mark_as
                res["reason"] = reason
                affected_ids.append(res_id)
                if self.db:
                    db_res = self.db.query(ReservationModel).filter_by(reservation_id=res_id).first()
                    if db_res:
                        db_res.status = mark_as
                        db_res.reason = reason
        if self.db and affected_ids:
            self.db.commit()
        return affected_ids

    def cancel_reservations_for_charger(
        self,
        charger_id: str,
        reason: str = "Charger went offline"
    ) -> List[Dict]:
        """Cancels all active/confirmed reservations on an affected charger."""
        affected = []
        for res_id, res in self._reservations.items():
            if res["charger_id"] == charger_id and res["status"] in ("CONFIRMED", "ACTIVE"):
                res["status"] = "CANCELLED"
                res["reason"] = reason
                affected.append(dict(res))
                if self.db:
                    db_res = self.db.query(ReservationModel).filter_by(reservation_id=res_id).first()
                    if db_res:
                        db_res.status = "CANCELLED"
                        db_res.reason = reason
        if self.db and affected:
            self.db.commit()
        return affected

    def get_all(self) -> List[Dict]:
        return list(self._reservations.values())
