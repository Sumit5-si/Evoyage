from pydantic import BaseModel
from typing import Dict, Any, Optional

class SystemMetricsSchema(BaseModel):
    total_evs: int
    active_sessions: int
    queued_evs: int
    available_chargers: int
    offline_chargers: int
    average_wait_minutes: float
    aggregate_wait_minutes: float
    average_charge_duration_minutes: float
    charger_utilization_percent: float
    station_utilization_percent: float
    reservation_conflicts: int
    reassignments: int
    deadline_risks: int

class StrategyMetricItem(BaseModel):
    name: str
    average_wait_minutes: float
    aggregate_wait_minutes: float
    charger_utilization_percent: float
    reservation_conflicts: int
    deadline_risks: int

class BaselineComparisonSchema(BaseModel):
    independent_strategy: StrategyMetricItem
    coordinated_strategy: StrategyMetricItem
    wait_reduction_minutes: float
    wait_improvement_percent: float
    utilization_gain_percent: float
