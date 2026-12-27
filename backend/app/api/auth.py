"""
Authentication API Router.
"""
from fastapi import APIRouter
from typing import Dict, Any
from app.schemas.auth import LoginRequest, SignupRequest, UserProfileResponse
from app.services.auth_service import auth_service

router = APIRouter(prefix="/api/v1/auth", tags=["auth"])
user_router = APIRouter(prefix="/api/v1/user", tags=["user"])

@router.post("/signup")
def signup(req: SignupRequest) -> Dict[str, Any]:
    return auth_service.signup(req.name, req.email, req.password)

@router.post("/login")
def login(req: LoginRequest) -> Dict[str, Any]:
    return auth_service.login(req.email, req.password, req.auth_provider)

@router.post("/demo")
def demo_login() -> Dict[str, Any]:
    return auth_service.login("demo@evoyage.ai", "demo", "DEMO")

@user_router.get("/profile")
def get_user_profile() -> Dict[str, Any]:
    return auth_service.get_profile()
