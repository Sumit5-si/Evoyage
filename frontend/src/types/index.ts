export interface EV {
  id: string;
  vehicle_model: string;
  current_latitude: number;
  current_longitude: number;
  destination_latitude: number;
  destination_longitude: number;
  soc_percent: number;
  battery_capacity_kwh: number;
  battery_health_percent: number;
  target_soc_percent: number;
  connector_type: string;
  max_charging_power_kw: number;
  arrival_time: string;
  departure_deadline: string;
  status: 'TRAVELING' | 'QUEUED' | 'CHARGING' | 'COMPLETED' | 'WAITING_FOR_RESOURCE';
  assigned_station_id?: string | null;
  assigned_charger_id?: string | null;
  queue_position: number;
}

export interface Station {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  status: 'ONLINE' | 'OFFLINE' | 'CONGESTED';
  charging_points: number;
  site_power_limit_kw: number;
  current_power_load_kw: number;
  queue_length: number;
}

export interface Charger {
  id: string;
  station_id: string;
  connector_type: string;
  max_power_kw: number;
  status: 'AVAILABLE' | 'CHARGING' | 'OFFLINE';
  current_ev_id?: string | null;
  reservation_id?: string | null;
  current_session_start?: string | null;
  estimated_completion_time?: string | null;
}

export interface ExplanationFactor {
  name: string;
  value: string;
  impact: 'POSITIVE' | 'NEGATIVE' | 'HIGH' | 'MEDIUM' | 'LOW';
}

export interface Assignment {
  id: string;
  ev_id: string;
  station_id: string;
  charger_id?: string | null;
  status: string;
  queue_position: number;
  estimated_wait_minutes: number;
  estimated_charging_duration_minutes: number;
  score: number;
  explanation_summary?: string;
  explanation_factors?: ExplanationFactor[];
  updated_at: string;
}

export interface Reservation {
  reservation_id: string;
  ev_id: string;
  station_id: string;
  charger_id: string;
  start_time: string;
  estimated_end_time: string;
  status: string;
  created_at: string;
  reason: string;
}

export interface SystemEvent {
  event_id: string;
  type: string;
  timestamp: string;
  entity_type: string;
  entity_id: string;
  payload: Record<string, any>;
}

export interface SystemMetrics {
  total_evs: number;
  active_sessions: number;
  queued_evs: number;
  available_chargers: number;
  offline_chargers: number;
  average_wait_minutes: number;
  aggregate_wait_minutes: number;
  average_charge_duration_minutes: number;
  charger_utilization_percent: number;
  station_utilization_percent: number;
  reservation_conflicts: number;
  reassignments: number;
  deadline_risks: number;
}

export interface StrategyMetrics {
  name: string;
  average_wait_minutes: number;
  aggregate_wait_minutes: number;
  charger_utilization_percent: number;
  reservation_conflicts: number;
  deadline_risks: number;
}

export interface BaselineComparison {
  independent_strategy: StrategyMetrics;
  coordinated_strategy: StrategyMetrics;
  wait_reduction_minutes: number;
  wait_improvement_percent: number;
  utilization_gain_percent: number;
}

export interface SimulationState {
  running: boolean;
  time: string;
  speed: number;
  step_seconds: number;
}

export interface AISummary {
  source: string;
  status: string;
  raw_text: string;
}

export interface DashboardState {
  simulation: SimulationState;
  evs: EV[];
  stations: Station[];
  chargers: Charger[];
  assignments: Assignment[];
  reservations: Reservation[];
  queues: Record<string, string[]>;
  metrics: SystemMetrics;
  comparison: BaselineComparison;
  recent_events: SystemEvent[];
  ai_summary?: AISummary | null;
  trip?: ConsumerTrip | null;
  user?: UserProfile | null;
  vehicles?: VehicleProfile[];
}

export interface UserProfile {
  user_id: string;
  name: string;
  email: string;
  auth_provider: 'EMAIL' | 'GOOGLE' | 'APPLE' | 'DEMO';
  vehicle_id?: string;
  created_at: string;
  updated_at: string;
}

export interface VehicleProfile {
  vehicle_id: string;
  user_id?: string;
  manufacturer: string;
  model: string;
  variant?: string;
  battery_capacity_kwh: number;
  usable_capacity_kwh: number;
  soc_percent: number;
  battery_health_percent: number;
  connector_type: string;
  max_dc_power_kw: number;
  max_ac_power_kw: number;
  consumption_kwh_per_100km: number;
  minimum_reserve_percent: number;
  charging_preference: string;
}

export interface RiskFactor {
  factor: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  impact: string;
  description: string;
}

export interface PlanRisk {
  score: number;
  level: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
  required_reserve_percent: number;
  predicted_arrival_soc: number;
  worst_case_arrival_soc: number;
  factors: RiskFactor[];
}

export interface ChargingStopPlan {
  station_id: string;
  station_name: string;
  charger_id: string;
  distance_km: number;
  eta_minutes: number;
  charging_duration_minutes: number;
  target_soc: number;
  connector: string;
}

export interface InitialPlan {
  origin: string;
  destination: string;
  total_distance_km: number;
  estimated_driving_time_minutes: number;
  total_travel_time_minutes: number;
  current_soc: number;
  station_arrival_soc: number;
  worst_case_station_soc: number;
  destination_arrival_soc: number;
  charging_stops_count: number;
  next_charging_stop: ChargingStopPlan;
  status: string;
}

export interface AlternativePlan {
  alternative_id: string;
  route_name: string;
  station_id: string;
  station_name: string;
  charger_id: string;
  additional_travel_time_minutes: number;
  predicted_wait_minutes: number;
  charging_duration_minutes: number;
  arrival_soc: number;
  reserve_soc: number;
  risk_score: number;
  risk_level: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
  reason: string;
}

export interface TripTimelineItem {
  time: string;
  title: string;
  desc: string;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'DANGER';
}

export interface ExplainablePayload {
  headline: string;
  consumer_summary: string;
  what_happened: string;
  why: string;
  what_changed: string;
  what_evoyage_did: string;
  why_this_station: string;
  technical_details: Record<string, any>;
}

export interface ConsumerTrip {
  trip_id: string;
  status: 'PLANNING' | 'READY' | 'RUNNING' | 'AT_CHARGER' | 'CHARGING' | 'REPLANNING' | 'COMPLETED' | 'PAUSED' | 'FAILED';
  origin: { name: string; lat: number; lng: number };
  destination: { name: string; lat: number; lng: number };
  vehicle: {
    id: string;
    model: string;
    battery_capacity_kwh: number;
    current_soc_percent: number;
    target_soc_percent: number;
    connector_type: string;
    estimated_range_km: number;
  };
  corridor_progress: {
    progress_km: number;
    total_km: number;
    current_latitude: number;
    current_longitude: number;
  };
  current_route: {
    origin: { lat: number; lng: number; name: string };
    destination: { lat: number; lng: number; name: string };
    via_station?: string;
    total_distance_km: number;
    distance_to_station_km: number;
    distance_from_station_to_dest_km: number;
    waypoints: [number, number][];
  };
  current_plan: InitialPlan;
  risk: PlanRisk;
  alternatives: AlternativePlan[];
  timeline: TripTimelineItem[];
  explanation: ExplainablePayload;
  demo_state: {
    traffic_factor: number;
    extra_energy_factor: number;
    failed_chargers: string[];
    planned_station: string;
    planned_charger: string;
  };
}
