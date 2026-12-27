"""
Authentication schemas for Consumer Experience.
"""
from pydantic import BaseModel, Field
from typing import Optional

class LoginRequest(BaseModel):
    email: str = Field(default="driver@evoyage.ai")
    password: str = Field(default="demo1234")
    auth_provider: str = Field(default="EMAIL")

class SignupRequest(BaseModel):
    name: str = Field(default="Aarav Sharma")
    email: str = Field(default="aarav@mobility.in")
    password: str = Field(default="demo1234")

class UserProfileResponse(BaseModel):
    user_id: str
    name: str
    email: str
    auth_provider: str
    vehicle_id: Optional[str] = "EV-01"
    created_at: str
    updated_at: str
