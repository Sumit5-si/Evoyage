"""
Google Gemini AI Service.
Generates concise, human-understandable real-time explanations for multi-EV fleet dispatching
using Google Gemini API.
"""
import os
import httpx
from typing import Dict, Any, List

GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "")
GEMINI_URL = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key={GEMINI_API_KEY}"

async def generate_dispatch_explanations(
    assignments: List[Dict[str, Any]],
    evs: List[Dict[str, Any]],
    stations: List[Dict[str, Any]],
    chargers: List[Dict[str, Any]],
    recent_event_type: str = "OPTIMIZATION"
) -> Dict[str, Any]:
    """
    Invokes Gemini to analyze fleet state and explain in concise, crisp English:
    - Which EV is being sent where (hm kis EV ko bhej rhe hai)
    - Why it is being sent there (aur kyo bhej rhe hai)
    """
    station_map = {s["id"]: s.get("name", s["id"]) for s in stations}
    ev_map = {e["id"]: e for e in evs}
    
    # Build prompt context
    summary_lines = []
    for asg in assignments:
        ev = ev_map.get(asg["ev_id"], {})
        st_name = station_map.get(asg.get("station_id"), asg.get("station_id"))
        ch_id = asg.get("charger_id") or "Queue"
        status = asg.get("status", "ASSIGNED")
        q_pos = asg.get("queue_position", 0)
        soc = ev.get("soc_percent", 50)
        model = ev.get("vehicle_model", "EV")
        deadline = ev.get("departure_deadline", "")
        summary_lines.append(
            f"- {asg['ev_id']} ({model}, SOC {soc}%, deadline {deadline}) -> {st_name} / {ch_id} [Status: {status}, Queue #{q_pos}, Wait: {asg.get('estimated_wait_minutes', 0)}m]"
        )

    offline_chargers = [c["id"] for c in chargers if c.get("status") == "OFFLINE"]
    context_text = "\n".join(summary_lines)
    offline_note = f"Note: Charger(s) {', '.join(offline_chargers)} are OFFLINE." if offline_chargers else "All chargers are online."

    prompt = f"""
You are the AI Chief Dispatcher for EVoyage AI on the Indore to Bhopal highway corridor in Madhya Pradesh, India.
Analyze the current EV charging allocations:
{offline_note}

Fleet Assignments:
{context_text}

Task:
Write a crisp, professional dispatch briefing in clear English.
1. Provide an overall summary sentence explaining the fleet strategy.
2. For each assigned/queued EV, write ONE short, direct bullet point stating:
   - Which EV and destination station/bay: e.g. "EV-05 (Tata Nexon) -> Station A (Bay CH-A1)"
   - Why: e.g. "Sent first because of critical 15% SOC; gets immediate 50 kW charging with 0 min wait."
Keep it brief, factual, and easy to read on a live operations dashboard.
"""

    payload = {
        "contents": [
            {
                "parts": [{"text": prompt}]
            }
        ],
        "generationConfig": {
            "temperature": 0.2,
            "maxOutputTokens": 600
        }
    }

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.post(GEMINI_URL, json=payload)
            if resp.status_code == 200:
                result_json = resp.json()
                text = result_json["candidates"][0]["content"]["parts"][0]["text"]
                return {
                    "source": "Google Gemini 3.8 Flash",
                    "status": "success",
                    "raw_text": text.strip()
                }
    except Exception as e:
        print(f"[Gemini API Error] {e}")

    # Deterministic fallback if Gemini endpoint is momentarily busy or network times out
    fallback_bullets = []
    for asg in assignments:
        ev = ev_map.get(asg["ev_id"], {})
        st_name = station_map.get(asg.get("station_id"), asg.get("station_id"))
        ch = asg.get("charger_id") or "Queue"
        soc = ev.get("soc_percent", 50)
        if asg.get("queue_position", 0) == 0:
            fallback_bullets.append(f"• {asg['ev_id']} ({soc}% SOC) → {st_name} ({ch}): Dispatched for immediate charging due to high urgency and zero bay wait.")
        else:
            fallback_bullets.append(f"• {asg['ev_id']} ({soc}% SOC) → {st_name} (Queue #{asg.get('queue_position')}): Queued at optimal corridor station to minimize total trip delay.")

    return {
        "source": "EVoyage Rule-Based AI (Gemini Standby)",
        "status": "fallback",
        "raw_text": "Fleet Coordinated: Prioritizing depleted battery vehicles into immediate fast bays while balancing queues across corridor stations.\n\n" + "\n".join(fallback_bullets)
    }
