import { DashboardState } from '../types';

const API_BASE = 'http://localhost:8000/api/v1';

export async function fetchDashboardState(): Promise<DashboardState> {
  const res = await fetch(`${API_BASE}/state`);
  if (!res.ok) throw new Error(`HTTP error ${res.status}`);
  return res.json();
}

export async function optimizeAssignments(): Promise<any> {
  const res = await fetch(`${API_BASE}/assignments/optimize`, { method: 'POST' });
  if (!res.ok) throw new Error(`HTTP error ${res.status}`);
  return res.json();
}

export async function startSimulation(): Promise<any> {
  const res = await fetch(`${API_BASE}/simulation/start`, { method: 'POST' });
  return res.json();
}

export async function pauseSimulation(): Promise<any> {
  const res = await fetch(`${API_BASE}/simulation/pause`, { method: 'POST' });
  return res.json();
}

export async function resetSimulation(): Promise<DashboardState> {
  const res = await fetch(`${API_BASE}/simulation/reset`, { method: 'POST' });
  return res.json();
}

export async function tickSimulation(): Promise<any> {
  const res = await fetch(`${API_BASE}/simulation/tick`, { method: 'POST' });
  return res.json();
}

export async function setSimulationSpeed(multiplier: number): Promise<any> {
  const res = await fetch(`${API_BASE}/simulation/speed`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ speed_multiplier: multiplier })
  });
  return res.json();
}

export async function simulateChargerFailure(chargerId: string): Promise<DashboardState> {
  const res = await fetch(`${API_BASE}/simulation/charger-failure`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ charger_id: chargerId })
  });
  return res.json();
}

export async function simulateChargerRecovery(chargerId: string): Promise<DashboardState> {
  const res = await fetch(`${API_BASE}/simulation/charger-recovery`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ charger_id: chargerId })
  });
  return res.json();
}

export async function simulateSocChange(evId: string, socPercent: number): Promise<DashboardState> {
  const res = await fetch(`${API_BASE}/simulation/soc-change`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ev_id: evId, soc_percent: socPercent })
  });
  return res.json();
}

export async function fetchAiSummary(): Promise<any> {
  const res = await fetch(`${API_BASE}/ai/dispatch-summary`);
  return res.json();
}

export async function refreshAiSummary(): Promise<any> {
  const res = await fetch(`${API_BASE}/ai/refresh-summary`, { method: 'POST' });
  return res.json();
}

// --- Consumer Authentication APIs ---
export async function signupUser(name: string, email: string, password: string): Promise<any> {
  const res = await fetch(`${API_BASE}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password })
  });
  if (!res.ok) throw new Error('Registration failed');
  return res.json();
}

export async function loginWithEmail(email: string, password: string): Promise<any> {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, auth_provider: 'EMAIL' })
  });
  if (!res.ok) throw new Error('Authentication failed');
  return res.json();
}

export async function loginWithProvider(provider: 'GOOGLE' | 'APPLE' | 'DEMO'): Promise<any> {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: '', password: '', auth_provider: provider })
  });
  return res.json();
}

export async function loginDemoUser(): Promise<any> {
  const res = await fetch(`${API_BASE}/auth/demo`, { method: 'POST' });
  return res.json();
}

export async function fetchUserProfile(): Promise<any> {
  const res = await fetch(`${API_BASE}/user/profile`);
  return res.json();
}

// --- Vehicle Profile APIs ---
export async function fetchVehicles(): Promise<any[]> {
  const res = await fetch(`${API_BASE}/vehicles`);
  return res.json();
}

export async function createVehicleProfile(profile: any): Promise<any> {
  const res = await fetch(`${API_BASE}/vehicles`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(profile)
  });
  return res.json();
}

export async function updateVehicleProfile(vehicleId: string, updates: any): Promise<any> {
  const res = await fetch(`${API_BASE}/vehicles/${vehicleId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates)
  });
  return res.json();
}

// --- Consumer Trip APIs ---
export async function fetchCurrentTrip(): Promise<any> {
  const res = await fetch(`${API_BASE}/trip/current`);
  return res.json();
}

export async function planConsumerTrip(params: {
  origin_name?: string;
  origin_lat?: number;
  origin_lng?: number;
  dest_name?: string;
  dest_lat?: number;
  dest_lng?: number;
  vehicle_id?: string;
  soc_percent?: number;
}): Promise<any> {
  const res = await fetch(`${API_BASE}/trip/plan`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params)
  });
  return res.json();
}

export async function startConsumerTrip(): Promise<any> {
  const res = await fetch(`${API_BASE}/trip/start`, { method: 'POST' });
  return res.json();
}

export async function pauseConsumerTrip(): Promise<any> {
  const res = await fetch(`${API_BASE}/trip/pause`, { method: 'POST' });
  return res.json();
}

export async function resetConsumerTrip(): Promise<any> {
  const res = await fetch(`${API_BASE}/trip/reset`, { method: 'POST' });
  return res.json();
}

export async function fetchTripRisk(): Promise<any> {
  const res = await fetch(`${API_BASE}/trip/risk`);
  return res.json();
}

export async function fetchTripAlternatives(): Promise<any> {
  const res = await fetch(`${API_BASE}/trip/alternatives`);
  return res.json();
}

export async function acceptTripAlternative(alternativeId: string = 'ALT-STB-01'): Promise<any> {
  const res = await fetch(`${API_BASE}/trip/accept-alternative`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ alternative_id: alternativeId })
  });
  return res.json();
}

export async function fetchTripExplanation(): Promise<any> {
  const res = await fetch(`${API_BASE}/trip/explanation`);
  return res.json();
}

// --- Environmental & Failure Simulations ---
export async function simulateTrafficSpike(increaseFactor: number = 0.30): Promise<any> {
  const res = await fetch(`${API_BASE}/simulation/traffic`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ increase_factor: increaseFactor })
  });
  return res.json();
}

export async function simulateEnergyDraw(increaseFactor: number = 0.15): Promise<any> {
  const res = await fetch(`${API_BASE}/simulation/energy`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ increase_factor: increaseFactor })
  });
  return res.json();
}

export async function simulateStationQueueSurge(stationId: string = 'ST-A'): Promise<any> {
  const res = await fetch(`${API_BASE}/simulation/queue`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ station_id: stationId })
  });
  return res.json();
}

