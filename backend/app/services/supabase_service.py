"""
Supabase Service.
Fetches and syncs station infrastructure data with the remote Supabase PostgreSQL database.
"""
import httpx
from typing import List, Dict, Any
from app.simulation.scenarios import get_initial_stations

SUPABASE_URL = "https://lnhtqomgvsohmbemmkpa.supabase.co"
SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxuaHRxb21ndnNvaG1iZW1ta3BhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk2MDA2NDYsImV4cCI6MjA5NTE3NjY0Nn0.4vRRs6BJfTYvo066Au_XHsCvoMwmApfaBSYWLHvwMfQ"

async def fetch_stations_from_supabase() -> List[Dict[str, Any]]:
    """
    Fetches real-time station records from Supabase.
    Falls back gracefully to deterministic seed stations if offline.
    """
    try:
        headers = {
            "apikey": SUPABASE_ANON_KEY,
            "Authorization": f"Bearer {SUPABASE_ANON_KEY}"
        }
        async with httpx.AsyncClient(timeout=5.0) as client:
            resp = await client.get(f"{SUPABASE_URL}/rest/v1/stations?select=*", headers=headers)
            if resp.status_code == 200:
                data = resp.json()
                if data and len(data) >= 2:
                    return data
    except Exception as e:
        print(f"[Supabase Fetch Warning] {e}, using local cached stations")
    
    return get_initial_stations()
