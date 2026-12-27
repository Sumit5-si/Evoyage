"""
Authentication Service.
Manages user profiles and demo login abstraction for Google, Apple, and Email.
"""
from typing import Dict, Any, Optional
from datetime import datetime, timezone
import uuid

class AuthService:
    def __init__(self):
        # In-memory user database
        self.users: Dict[str, Dict[str, Any]] = {
            "driver@evoyage.ai": {
                "user_id": "USR-IND-8841",
                "name": "Aarav Sharma",
                "email": "driver@evoyage.ai",
                "auth_provider": "EMAIL",
                "vehicle_id": "EV-01",
                "created_at": "2026-09-20T10:00:00Z",
                "updated_at": "2026-09-27T10:00:00Z"
            }
        }
        self.current_user: Dict[str, Any] = self.users["driver@evoyage.ai"]

    def signup(self, name: str, email: str, password: str) -> Dict[str, Any]:
        """Registers a new first-time user."""
        now_str = datetime.now(timezone.utc).isoformat()
        user_id = f"USR-{str(uuid.uuid4())[:6].upper()}"
        user = {
            "user_id": user_id,
            "name": name or "EVoyage Driver",
            "email": email,
            "auth_provider": "EMAIL",
            "vehicle_id": None,
            "created_at": now_str,
            "updated_at": now_str
        }
        self.users[email] = user
        self.current_user = user
        return user

    def login(self, email: str, password: str, provider: str = "EMAIL") -> Dict[str, Any]:
        """Authenticates user with given credentials or demo provider."""
        now_str = datetime.now(timezone.utc).isoformat()
        if provider == "DEMO":
            name = "EVoyage Pilot Driver"
            email = "pilot@evoyage.ai"
        elif provider == "GOOGLE":
            name = "Aarav Sharma (Google)"
            email = email or "aarav.google@gmail.com"
        elif provider == "APPLE":
            name = "Aarav Sharma (Apple)"
            email = email or "aarav.apple@icloud.com"
        else:
            name = self.users.get(email, {}).get("name", "Aarav Sharma")

        if email in self.users:
            user = self.users[email]
            user["updated_at"] = now_str
            self.current_user = user
            return user

        user = {
            "user_id": f"USR-{str(uuid.uuid4())[:6].upper()}",
            "name": name,
            "email": email,
            "auth_provider": provider,
            "vehicle_id": "EV-01",
            "created_at": now_str,
            "updated_at": now_str
        }
        self.users[email] = user
        self.current_user = user
        return user

    def get_profile(self) -> Dict[str, Any]:
        return self.current_user

    def set_vehicle_id(self, vehicle_id: str):
        self.current_user["vehicle_id"] = vehicle_id
        self.current_user["updated_at"] = datetime.now(timezone.utc).isoformat()

auth_service = AuthService()
