"""
EV Urgency evaluation module.
Jointly evaluates battery depletion (SOC) and time pressure (departure deadline).
"""
from typing import Tuple

def time_str_to_minutes(time_str: str) -> float:
    """Converts 'HH:MM:SS' or 'HH:MM' to minutes since midnight."""
    parts = [float(p) for p in time_str.strip().split(":")]
    if len(parts) == 3:
        return parts[0] * 60.0 + parts[1] + parts[2] / 60.0
    elif len(parts) == 2:
        return parts[0] * 60.0 + parts[1]
    return float(parts[0])

def minutes_to_time_str(minutes: float) -> str:
    """Converts minutes since midnight to 'HH:MM:SS' format."""
    total_seconds = int(round(minutes * 60)) % (24 * 3600)
    hours = total_seconds // 3600
    remainder = total_seconds % 3600
    mins = remainder // 60
    secs = remainder % 60
    return f"{hours:02d}:{mins:02d}:{secs:02d}"

def calculate_urgency(
    current_soc_percent: float,
    current_time_str: str,
    departure_deadline_str: str
) -> Tuple[float, float, float]:
    """
    Calculates combined urgency score in range [0, 1.0].
    Returns:
        (combined_urgency, soc_urgency, deadline_urgency)
    """
    # SOC urgency: 1.0 when empty, 0.0 when 100% full
    soc_urgency = max(0.0, min(1.0, 1.0 - (current_soc_percent / 100.0)))

    # Time until departure deadline in minutes
    now_min = time_str_to_minutes(current_time_str)
    deadline_min = time_str_to_minutes(departure_deadline_str)
    minutes_until_deadline = max(1.0, deadline_min - now_min)

    # Deadline urgency: increases as minutes to deadline shrinks (normalized over a 120-min window)
    deadline_urgency = max(0.0, min(1.0, 1.0 - (minutes_until_deadline / 120.0)))

    # Combined weighted urgency score (60% battery state, 40% time urgency)
    combined = 0.60 * soc_urgency + 0.40 * deadline_urgency
    return round(combined, 4), round(soc_urgency, 4), round(deadline_urgency, 4)
