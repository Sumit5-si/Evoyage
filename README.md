# EVoyage AI — Intelligent Multi-EV Routing & Charging Coordination

> **HackIndore 4.0** — Smart Cities, Mobility & Infrastructure  
> **Challenge 1**: Multi-EV Charging Station Coordination  
> **Simulated Highway Corridor**: Indore → Bhopal, Madhya Pradesh, India (NH46)

---

## ⚡ Overview
**EVoyage AI** is an intelligent, India-focused EV routing and charging coordination system. For Challenge 1, it implements a centralized multi-EV coordination engine that resolves contention for limited charging resources across a controlled highway corridor between **Indore** and **Bhopal**.

The coordinator jointly considers:
- Battery State of Charge (SOC) & degradation
- Departure deadlines & travel times
- Connector compatibility (CCS2)
- Charging durations with power degradation curves
- Station site power capacity limits (120 kW)
- Real-time queue backlogs and charger outages
- Atomic reservation locks with zero double-booking

---

## 🗺️ Fixed Controlled Topology

| Node / Entity | Type | Coordinates (Lat, Lon) | Capacity / Details |
|---|---|---|---|
| **Indore** | Origin Hub | `22.7196, 75.8577` | Corridor Start |
| **EVoyage Station A (`ST-A`)** | Fast Charging Hub | `22.985575, 76.295300` | 2 Bays (`CH-A1`, `CH-A2` @ 60kW), 120kW Site Limit |
| **EVoyage Station B (`ST-B`)** | Fast Charging Hub | `23.124325, 76.910565` | 2 Bays (`CH-B1`, `CH-B2` @ 60kW), 120kW Site Limit |
| **Bhopal** | Destination Hub | `23.2599, 77.4126` | Corridor Destination (~195 km) |

### Seeded EV Fleet (5 Vehicles)
1. **EV-01**: Tata Nexon EV (40.5 kWh, 22% SOC, 50 kW max power, High Urgency, Deadline 11:00)
2. **EV-02**: MG ZS EV (50.3 kWh, 48% SOC, 50 kW max power, Medium Urgency, Deadline 11:20)
3. **EV-03**: Tata Punch EV (35.0 kWh, 31% SOC, 50 kW max power, Med-High Urgency, Deadline 11:15)
4. **EV-04**: Mahindra XUV400 EV (39.4 kWh, 67% SOC, 50 kW max power, Low Urgency, Deadline 11:45)
5. **EV-05**: Tata Nexon EV (40.5 kWh, 15% SOC, 50 kW max power, Very High Urgency, Deadline 10:55)

---

## 🛠️ Tech Stack

- **Backend**: Python 3.14+, FastAPI, Pydantic v2, SQLAlchemy, SQLite (production ready for PostgreSQL/PostGIS), WebSockets, Asyncio.
- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Leaflet, react-leaflet, Recharts, Lucide Icons.
- **Testing**: Pytest & FastAPI TestClient (14 automated acceptance tests).

---

## 🚀 How to Run the Application

### 1. Backend (FastAPI + WebSocket)

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
Backend runs at: `http://localhost:8000`  
Interactive API Docs (Swagger): `http://localhost:8000/docs`  
WebSocket Endpoint: `ws://localhost:8000/ws/live`

### 2. Frontend (React + Vite)

```powershell
cd frontend
npm install
npm run dev
```
Frontend runs at: `http://localhost:5173`

---

## 🧪 Running Automated Acceptance Tests

To run all 15 acceptance criteria tests defined in the master specification:

```powershell
cd backend
.venv\Scripts\python -m pytest tests/ -v
```

All 14 test suites validate:
- Seed entities loading (5 EVs, 2 stations, 4 chargers)
- Simultaneous active session capacity limits (max 4)
- 5th EV queuing behavior
- Overlapping reservation conflict prevention
- Connector incompatibility handling
- Dynamic failure reassignment & recovery re-optimization
- Queue position indexing
- Physics-based charging duration calculation
- Station site power limit enforcement (120 kW)
- Authentic dynamic baseline comparison metrics
- Factor-derived mathematical explanations
- Challenge 2: Consumer journey planning, battery telemetry, and risk evaluation
- Challenge 2: Predictive failure recovery and proactive alternative reservations

---

## 📡 REST API Endpoints

### Challenge 1: Multi-EV Coordination APIs
- `GET /api/v1/health` — Service health & simulation clock
- `GET /api/v1/state` — Full reactive dashboard state
- `GET /api/v1/evs` — EV fleet telemetry
- `GET /api/v1/stations` — Station hubs, coordinates, power loads
- `GET /api/v1/chargers` — Charger statuses, ratings, active EVs
- `GET /api/v1/assignments` — Fleet assignments and queue positions
- `GET /api/v1/reservations` — Time-window reservation records
- `GET /api/v1/events` — Recent audit log of system events
- `GET /api/v1/metrics` — Aggregate metrics & Strategy A vs B benchmarks
- `POST /api/v1/assignments/optimize` — Trigger global multi-EV coordination

### Challenge 2: Consumer Experience & Predictive APIs
- `POST /api/v1/auth/login` — Email/password & provider authentication
- `POST /api/v1/auth/demo` — 1-click hackathon demo driver login
- `GET /api/v1/user/profile` — Active user profile telemetry
- `GET /api/v1/vehicles` — Saved vehicle fleet specifications
- `POST /api/v1/vehicles` — Register custom EV profile
- `PUT /api/v1/vehicles/{vehicle_id}` — Update EV state
- `POST /api/v1/trip/plan` — Generate corridor route & initial charging plan
- `POST /api/v1/trip/start` — Launch simulated consumer journey
- `GET /api/v1/trip/current` — Live consumer journey telemetry
- `POST /api/v1/trip/pause` — Pause consumer journey
- `POST /api/v1/trip/reset` — Reset consumer journey
- `GET /api/v1/trip/risk` — Real-time plan risk score (0-100) & factor analysis
- `GET /api/v1/trip/alternatives` — Proactive alternative station strategies
- `POST /api/v1/trip/accept-alternative` — Validate with Challenge 1 & lock Station B
- `GET /api/v1/trip/explanation` — Natural language & factor Explainable AI
- `POST /api/v1/simulation/traffic` — Inject corridor traffic surge (+30%)
- `POST /api/v1/simulation/energy` — Inject auxiliary power consumption (+15%)
- `POST /api/v1/simulation/queue` — Inject Station A queue surge
- `POST /api/v1/simulation/charger-failure` — Invalidate bay, reassign EV, emit WS event
- `POST /api/v1/simulation/charger-recovery` — Restore bay & re-optimize fleet

---

## 🧭 Consumer Experience Demo Walkthrough (Challenge 2)

1. **Stage 1 — Login**:
   - Open `http://localhost:5173`.
   - The user sees the clean EVoyage AI sign-in page with 3 options:
     - *Continue with Email*
     - *Continue with Google*
     - *Continue with Apple*
     - *1-Click Hackathon Demo Driver Login*
2. **Stage 2 — EV Vehicle Setup**:
   - Choose a pre-seeded Indian EV preset: **Tata Nexon EV** (40.5 kWh, 32% SOC, CCS2, 15 kWh/100km, 15% reserve) or configure custom battery/connector parameters.
   - Click **Save Vehicle & Continue to Trip**.
3. **Stage 3 — Consumer Trip Planner**:
   - The interactive Leaflet map displays the corridor with origin **Indore**, destination **Bhopal**, and demo stations **Station A** and **Station B**.
   - Click **"Use current location"** to test browser geolocation (with graceful fallback if denied).
   - Set Starting Battery (SOC) to **32%**.
   - Click **START TRIP**.
4. **Plan Overview Modal**:
   - The backend validates the trip, computes energy consumption, queries Challenge 1 to reserve bay **CH-A1** at **Station A**, and presents the plan (195 km, arrival SOC 19.5%, 15% reserve).
   - Click **START JOURNEY**.
5. **Live Journey Navigation & Predictive Monitoring**:
   - The map centers on the active EV.
   - Top HUD shows: `Indore → Bhopal`, `Plan Risk: LOW (14/100)`.
   - Right battery panel displays live SOC (32%), 15% safety reserve threshold line, and estimated highway range.
6. **Trigger Traffic Spike Scenario**:
   - In the bottom Judge Controls bar, click **Simulate Traffic (+30%)**.
   - The backend recomputes energy draw, ETA, and Station A queue wait.
   - Plan Risk shoots up to **HIGH (72/100)**.
   - A warning banner appears: *"PLAN UPDATE RECOMMENDED: Your current charging plan via Station A is becoming unreliable."*
7. **Proactive Alternative Recommendation**:
   - EVoyage recommends **Station B**:
     - *Additional travel: +6 min*
     - *Predicted wait: 5 min (vs 23 min at Station A)*
     - *Arrival SOC: 24%*
     - *Safety Reserve: 18% (exceeds 15% safety threshold)*
   - Click **USE ALTERNATIVE (SWITCH TO STATION B)**.
   - Challenge 1 coordinator checks Station B capacity and reserves bay **CH-B1**.
   - The route and timeline update dynamically; risk returns to **LOW (22/100)**.
8. **Inspect "Why EVoyage?" (Explainable AI)**:
   - Click **Why EVoyage?** in the top HUD.
   - See the 4-part clear consumer narrative (*What happened?*, *Why?*, *What changed?*, *What EVoyage did?*, *Why Station B?*).
   - Toggle **View Technical Details** to inspect deterministic mathematical weights, queue wait deltas, and energy formulas.
9. **Simulate Charger Outage Recovery**:
   - In Judge Controls, click **Fail Charger (CH-A1 Offline)**.
   - The system detects hardware failure at the planned bay, reassigns to an alternate healthy bay, and notifies the consumer with an updated explanation.
10. **Toggle System Mode**:
    - Click **[ System ]** in the top bar to inspect the Challenge 1 fleet coordination command center (5 EVs, 2 stations, 4 charging points, real-time queues, and strategy comparison).
