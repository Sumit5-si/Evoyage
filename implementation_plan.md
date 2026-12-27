# Implementation Plan - EVoyage AI: Challenge 1 (Multi-EV Charging Station Coordination)

## 1. Project Overview & Scope
**EVoyage AI** is an intelligent EV routing and charging coordination system for Smart Cities, Mobility & Infrastructure (HackIndore 4.0).
This implementation plan specifically targets **Challenge 1**: **"Multi-EV Charging Station Coordination"** on a controlled, deterministic simulation corridor: **Indore → Bhopal, Madhya Pradesh, India**.

### Key Controlled Parameters
- **Corridor**: Indore (22.7196, 75.8577) → Bhopal (23.2599, 77.4126)
- **Stations (Exactly 2)**:
  - `ST-A`: **EVoyage Station A** (22.985575, 76.295300) — 2 points (CH-A1, CH-A2), 120 kW site limit
  - `ST-B`: **EVoyage Station B** (23.124325, 76.910565) — 2 points (CH-B1, CH-B2), 120 kW site limit
- **Chargers (Exactly 4)**: CH-A1 (60kW), CH-A2 (60kW), CH-B1 (60kW), CH-B2 (60kW), all CCS2.
- **EVs (Exactly 5 seeded)**:
  - `EV-01`: Tata Nexon EV (40.5 kWh, 22% SOC, 50 kW max power, high urgency)
  - `EV-02`: MG ZS EV (50.3 kWh, 48% SOC, 50 kW max power, med urgency)
  - `EV-03`: Tata Punch EV (35.0 kWh, 31% SOC, 50 kW max power, med-high urgency)
  - `EV-04`: Mahindra XUV400 EV (39.4 kWh, 67% SOC, 50 kW max power, low urgency)
  - `EV-05`: Tata Nexon EV (40.5 kWh, 15% SOC, 50 kW max power, very high urgency)

---

## 2. System Architecture

```mermaid
graph TD
    subgraph Frontend [React + TypeScript + Vite + Tailwind CSS]
        UI[Command Center Dashboard]
        Map[Leaflet Route & Live EV/Station Map]
        StationsView[Charger & Queue Status Cards]
        Controls[Simulation & Failure Injection Bar]
        ExplPanel['Why This Decision?' Inspector]
        CompView[Strategy A vs Strategy B Metrics]
        EventStream[Live Event Timeline]
        WSCli[WebSocket Client /ws/live]
    end

    subgraph Backend [FastAPI + Python 3.14 + SQLite/SQLAlchemy]
        API[REST Endpoints /api/v1/*]
        WSSrv[WebSocket Manager]
        EventBus[Generic Event Bus]

        subgraph CoordinatorEngine [Core Coordination Engine]
            Coord[Global Multi-EV Coordinator]
            CandidateGen[Feasible Candidate Generator]
            Scorer[Multi-Objective Scoring & Weights]
            Urgency[Urgency Engine SOC + Deadline]
            ResMgr[Reservation & Conflict Manager]
            Replanner[Dynamic Replanner & Reassignment]
            Explainer[Natural Language & Factor Explainer]
        end

        subgraph SimEngine [Simulation & Comparison]
            Sim[Simulation Clock & Loop]
            Baseline[Strategy A: Independent Baseline Evaluator]
            Scenarios[Seed Scenarios & Reset State]
        end

        DB[(SQLite DB / SQLAlchemy ORM)]
    end

    WSCli <-->|Live State & Events| WSSrv
    UI -->|REST Actions| API
    API --> Coord
    API --> Sim
    Coord --> ResMgr
    Coord --> Scorer
    Coord --> CandidateGen
    Coord --> Urgency
    Coord --> Explainer
    EventBus --> WSSrv
    Sim --> EventBus
    Coord --> EventBus
    ResMgr --> DB
```

---

## 3. Directory Structure

```
Knights/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                     # FastAPI entry point, CORS, WS mounting
│   │   ├── config.py                   # Scoring weights, app configs
│   │   ├── api/
│   │   │   ├── __init__.py
│   │   │   ├── evs.py
│   │   │   ├── stations.py
│   │   │   ├── assignments.py
│   │   │   ├── reservations.py
│   │   │   ├── simulation.py           # Clock, failure injection, reset
│   │   │   └── metrics.py              # Real-time metrics & comparison
│   │   ├── models/                     # SQLAlchemy Models
│   │   │   ├── __init__.py
│   │   │   ├── ev.py
│   │   │   ├── station.py
│   │   │   ├── charger.py
│   │   │   ├── reservation.py
│   │   │   └── event.py
│   │   ├── schemas/                    # Pydantic v2 Schemas
│   │   │   ├── __init__.py
│   │   │   ├── ev.py
│   │   │   ├── station.py
│   │   │   ├── charger.py
│   │   │   ├── assignment.py
│   │   │   ├── reservation.py
│   │   │   ├── event.py
│   │   │   ├── simulation.py
│   │   │   └── metrics.py
│   │   ├── coordinator/                # Core Coordination Logic (Framework Agnostic)
│   │   │   ├── __init__.py
│   │   │   ├── coordinator.py          # Global assignment solver
│   │   │   ├── scoring.py              # Weighted cost function
│   │   │   ├── urgency.py              # SOC + Deadline urgency
│   │   │   ├── candidate.py            # Feasibility constraints & power checks
│   │   │   ├── duration.py             # Charging duration formula
│   │   │   ├── reservation_manager.py  # Conflict detection & reservation locks
│   │   │   ├── replanner.py            # Dynamic reassignment logic on failure
│   │   │   └── explanation.py          # "Why this decision" factor & summary generator
│   │   ├── simulation/
│   │   │   ├── __init__.py
│   │   │   ├── simulator.py            # Simulation clock and state progression
│   │   │   ├── baseline.py             # Strategy A (Independent EV decisions)
│   │   │   └── scenarios.py            # Seed data (5 EVs, 2 Stations, 4 Chargers)
│   │   ├── services/
│   │   │   ├── __init__.py
│   │   │   ├── state_service.py        # Aggregated world state builder
│   │   │   └── metrics_service.py      # Live calculation of wait & utilization
│   │   ├── events/
│   │   │   ├── __init__.py
│   │   │   ├── event_bus.py            # In-memory publish/subscribe event bus
│   │   │   └── websocket_manager.py    # Broadcasts to /ws/live
│   │   └── database/
│   │       ├── __init__.py
│   │       └── database.py             # SQLite engine, session, Base
│   ├── tests/
│   │   ├── test_coordinator.py
│   │   ├── test_reservation.py
│   │   ├── test_duration.py
│   │   ├── test_failure_reassignment.py
│   │   └── test_baseline_comparison.py
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.tsx              # Top bar, system status, live clock
│   │   │   ├── LiveMap.tsx             # Leaflet Indore→Bhopal corridor & markers
│   │   │   ├── StationsOverview.tsx    # Station A & B chargers and queues
│   │   │   ├── SimulationControls.tsx  # Play, pause, fail charger modal, speed
│   │   │   ├── AssignmentTable.tsx     # 5 EVs status, SOC, station, charger, wait
│   │   │   ├── DecisionExplanation.tsx # Factor breakdown & natural language why
│   │   │   ├── StrategyComparison.tsx  # Independent vs EVoyage Coordinated
│   │   │   ├── EventStream.tsx         # Chronological live event feed
│   │   │   └── MetricCards.tsx         # KPI badges (Avg wait, utilization, active)
│   │   ├── services/
│   │   │   ├── api.ts                  # Axios/fetch REST client
│   │   │   └── websocket.ts            # WebSocket listener & auto-reconnect
│   │   ├── types/
│   │   │   └── index.ts                # TypeScript types matching Pydantic schemas
│   │   ├── App.tsx                     # Main dashboard layout
│   │   ├── main.tsx
│   │   └── index.css                   # Tailwind styles & theme variables
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── tailwind.config.js
└── README.md
```

---

## 4. Algorithmic Detail & Formulations

### 4.1. Charging Duration Model
For vehicle $i$ at charger $j$ at station $k$:
$$\text{Energy Required (kWh)} = \text{Capacity}_i \times \frac{\text{TargetSOC}_i - \text{CurrentSOC}_i}{100}$$
$$\text{Effective Power (kW)} = \min(\text{MaxPower}_i, \text{ChargerPower}_j, \text{AvailableSitePower}_k)$$
$$\text{Duration (min)} = \left(\frac{\text{Energy Required}}{\text{Effective Power} \times \eta}\right) \times 60 \quad (\eta = 0.90)$$

### 4.2. EV Urgency Model
Combines battery depletion and deadline pressure:
$$\text{SOC Urgency} = 1.0 - \frac{\text{CurrentSOC}}{100}$$
$$\text{Deadline Urgency} = \frac{1}{\max(\text{Minutes Until Deadline}, 1)}$$
$$\text{Urgency Score} = 0.6 \times \text{SOC Urgency} + 0.4 \times \text{Deadline Urgency (normalized)}$$

### 4.3. Multi-Objective Candidate Scoring
For EV $i$ and feasible candidate $(k, j, t_{\text{start}})$:
$$\text{Cost} = w_1 \cdot \hat{T}_{\text{travel}} + w_2 \cdot \hat{T}_{\text{wait}} + w_3 \cdot \hat{T}_{\text{charge}} + w_4 \cdot \hat{R}_{\text{deadline}} + w_5 \cdot \hat{Q}_{\text{station}}$$
Defaults:
- $w_{\text{travel}} = 0.25$
- $w_{\text{wait}} = 0.30$
- $w_{\text{charge}} = 0.15$
- $w_{\text{deadline}} = 0.20$
- $w_{\text{queue}} = 0.10$

### 4.4. Feasibility Constraints (Hard Rejections)
A candidate is rejected if:
1. Charger status $\neq \text{ONLINE}$
2. Connector type mismatch ($\text{CCS2} \neq \text{EV Connector}$)
3. Over-allocation: Time slot $[t_{\text{start}}, t_{\text{end}}]$ overlaps with existing confirmed reservation on charger $j$.
4. Site power: Simultaneous active charging exceeds station site limit (120 kW).
5. Hard deadline violation: $t_{\text{end}} > \text{Deadline}_i$ when strict deadlines are enforced.

### 4.5. Strategy A (Independent) vs Strategy B (EVoyage Coordinated)
- **Strategy A (Independent)**: Each EV independently picks the nearest available charger or shortest distance station without knowledge of other EVs' plans, leading to charger clustering, longer station queues, and idle chargers elsewhere.
- **Strategy B (EVoyage Coordinated)**: Global multi-EV allocation optimizing fleet-wide waiting time and charger utilization, dynamically balancing load between Station A and Station B.

---

## 5. Execution Steps & Work Breakdown

1. **Step 1: Backend Foundation & Data Layer**
   - Setup `backend/` with FastAPI, Pydantic schemas, SQLAlchemy SQLite models.
   - Seed data generator for 5 EVs, 2 stations, 4 chargers, coordinates, and simulation config.

2. **Step 2: Core Coordinator & Algorithmic Engine**
   - Implement `candidate.py`, `duration.py`, `urgency.py`, `scoring.py`.
   - Implement `reservation_manager.py` (strict lock & conflict prevention).
   - Implement `coordinator.py` (global optimization & queue assignments).
   - Implement `replanner.py` (dynamic failure handling & re-optimization).
   - Implement `explanation.py` (generates structured factors + human-readable justification).

3. **Step 3: Simulation Engine & Baseline Comparison**
   - Implement `simulator.py` (clock progression, status transitions).
   - Implement `baseline.py` (Strategy A simulation runner).
   - Implement `metrics_service.py` (wait time, utilization, comparison diffs).
   - Implement `event_bus.py` & `websocket_manager.py`.

4. **Step 4: API Layer & WebSocket Endpoints**
   - REST endpoints: `/api/v1/state`, `/api/v1/optimize`, `/api/v1/simulation/*`, `/api/v1/metrics`.
   - WebSocket `/ws/live` for real-time state broadcasts.

5. **Step 5: Automated Verification & Unit Tests**
   - Run pytest covering all 15 acceptance criteria: capacity limits, 5th EV queueing, connector compatibility, charger failure reassignment, recovery re-optimization, site power checks.

6. **Step 6: Frontend Development (React + TypeScript + Tailwind)**
   - Initialize Vite React TS app in `frontend/`.
   - Setup Tailwind CSS & Lucide icons.
   - Implement Leaflet corridor map (Indore → Station A → Station B → Bhopal, EV markers, status popups).
   - Build Stations Overview, Charger cards, Queue visualization.
   - Build "Why This Decision?" factor breakdown inspector.
   - Build Strategy Comparison dashboard (Strategy A vs B with charts/metrics).
   - Build Simulation Controls (Play, pause, speed, Simulate Charger Failure modal).
   - Build Live Event Stream with animated badges.

7. **Step 7: End-to-End Validation & Verification**
   - Run backend server and frontend dev server.
   - Validate live judge demo flow end-to-end.
