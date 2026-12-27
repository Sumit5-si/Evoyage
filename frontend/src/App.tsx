import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { AuthPage } from './components/auth/AuthPage';
import { VehicleSetupPage } from './components/vehicle/VehicleSetupPage';
import { ConsumerJourneyView } from './components/journey/ConsumerJourneyView';
import { SystemView } from './components/SystemView';
import { DashboardState, UserProfile, VehicleProfile, ConsumerTrip } from './types';
import {
  fetchDashboardState,
  optimizeAssignments,
  startSimulation,
  pauseSimulation,
  resetSimulation,
  setSimulationSpeed,
  simulateChargerFailure,
  simulateChargerRecovery,
  simulateSocChange,
  refreshAiSummary,
  fetchUserProfile,
  fetchVehicles,
  createVehicleProfile,
  fetchCurrentTrip,
  planConsumerTrip,
  startConsumerTrip,
  pauseConsumerTrip,
  resetConsumerTrip,
  acceptTripAlternative,
  simulateTrafficSpike,
  simulateStationQueueSurge
} from './services/api';
import { LiveSocketClient } from './services/websocket';

export const App: React.FC = () => {
  // Modes & Stages
  const [viewMode, setViewMode] = useState<'JOURNEY' | 'SYSTEM'>('JOURNEY');

  // First-time visitor vs Returning visitor check
  const [consumerStage, setConsumerStage] = useState<'AUTH' | 'VEHICLE_SETUP' | 'CONSUMER_JOURNEY'>(() => {
    try {
      const hasVisited = localStorage.getItem('evoyage_has_visited');
      const storedUser = localStorage.getItem('evoyage_registered_user');
      const storedVehicle = localStorage.getItem('evoyage_saved_vehicle');

      // First time visitor or not registered -> start at AUTH (SIGNUP)
      if (!hasVisited || !storedUser) {
        return 'AUTH';
      }
      // Registered user without vehicle -> go to VEHICLE_SETUP
      if (!storedVehicle) {
        return 'VEHICLE_SETUP';
      }
      // Returning user with vehicle -> go to main page!
      return 'CONSUMER_JOURNEY';
    } catch {
      return 'AUTH';
    }
  });

  const [authInitialMode, setAuthInitialMode] = useState<'SIGNUP' | 'LOGIN'>(() => {
    try {
      const hasVisited = localStorage.getItem('evoyage_has_visited');
      return hasVisited ? 'LOGIN' : 'SIGNUP';
    } catch {
      return 'SIGNUP';
    }
  });

  // Backend States
  const [state, setState] = useState<DashboardState | null>(null);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    try {
      const stored = localStorage.getItem('evoyage_registered_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [vehicles, setVehicles] = useState<VehicleProfile[]>([]);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>('EV-01');
  const [trip, setTrip] = useState<ConsumerTrip | null>(null);

  const [wsConnected, setWsConnected] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [actionLoading, setActionLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Initial Data Fetch
  useEffect(() => {
    const initializeData = async () => {
      try {
        const [dashState, userProf, vehList, curTrip] = await Promise.all([
          fetchDashboardState(),
          fetchUserProfile().catch(() => null),
          fetchVehicles().catch(() => []),
          fetchCurrentTrip().catch(() => null)
        ]);

        setState(dashState);
        if (userProf && !currentUser) setCurrentUser(userProf);
        if (vehList.length > 0) setVehicles(vehList);
        if (curTrip) setTrip(curTrip);

        setLoading(false);
      } catch (err) {
        console.error('Failed to fetch initial state:', err);
        setError('Connecting to EVoyage AI Coordination Engine at http://localhost:8000...');
        setLoading(false);
      }
    };

    initializeData();
  }, []);

  // WebSocket Live Sync
  useEffect(() => {
    const wsUrl = `ws://${window.location.hostname}:8000/ws/live`;
    const client = new LiveSocketClient(wsUrl, {
      onStatusChange: (connected) => setWsConnected(connected),
      onStateUpdate: (updatedState) => {
        setState(updatedState);
        if (updatedState.trip) {
          setTrip(updatedState.trip);
        }
        if (updatedState.user && !currentUser) {
          setCurrentUser(updatedState.user);
        }
        if (updatedState.vehicles && updatedState.vehicles.length > 0) {
          setVehicles(updatedState.vehicles);
        }
      },
      onEvent: (event) => {
        setState((prev) => {
          if (!prev) return prev;
          const updatedEvents = [event, ...prev.recent_events].slice(0, 30);
          return { ...prev, recent_events: updatedEvents };
        });
        if (['TRIP_PLANNED', 'TRIP_STARTED', 'ALTERNATIVE_ACCEPTED', 'TRAFFIC_INCREASED', 'CHARGER_FAILED'].includes(event.type)) {
          fetchCurrentTrip().then((t) => setTrip(t)).catch(() => {});
        }
      }
    });

    return () => client.destroy();
  }, [currentUser]);

  // --- Auth Handlers ---
  const handleAuthSuccess = (user: UserProfile, isNewUser: boolean) => {
    setCurrentUser(user);
    localStorage.setItem('evoyage_registered_user', JSON.stringify(user));
    localStorage.setItem('evoyage_has_visited', 'true');

    // When user logs in -> Go directly to MAIN PAGE (CONSUMER_JOURNEY)
    if (isNewUser) {
      setConsumerStage('VEHICLE_SETUP');
    } else {
      setConsumerStage('CONSUMER_JOURNEY');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('evoyage_registered_user');
    setAuthInitialMode('LOGIN'); // When returning after logout: prompt Login
    setConsumerStage('AUTH');
  };

  // --- Vehicle Profile Handlers ---
  const handleSaveVehicle = async (vehProfile: VehicleProfile) => {
    setActionLoading(true);
    try {
      const saved = await createVehicleProfile(vehProfile);
      localStorage.setItem('evoyage_saved_vehicle', JSON.stringify(saved));
      setVehicles((prev) => [saved, ...prev.filter((v) => v.vehicle_id !== saved.vehicle_id)]);
      setSelectedVehicleId(saved.vehicle_id);
      // After vehicle is added -> Open Main Page!
      setConsumerStage('CONSUMER_JOURNEY');
    } catch (e) {
      console.error('Error saving vehicle:', e);
      localStorage.setItem('evoyage_saved_vehicle', JSON.stringify(vehProfile));
      setConsumerStage('CONSUMER_JOURNEY');
    } finally {
      setActionLoading(false);
    }
  };

  // --- Consumer Trip Handlers ---
  const handlePlanTrip = async (params: any) => {
    setActionLoading(true);
    try {
      const plannedTrip = await planConsumerTrip(params);
      setTrip(plannedTrip);
    } catch (e) {
      console.error('Trip planning error:', e);
    } finally {
      setActionLoading(false);
    }
  };

  const handleStartTrip = async () => {
    setActionLoading(true);
    try {
      const started = await startConsumerTrip();
      setTrip(started);
      await startSimulation();
    } catch (e) {
      console.error('Error starting trip:', e);
    } finally {
      setActionLoading(false);
    }
  };

  const handlePauseTrip = async () => {
    const paused = await pauseConsumerTrip();
    setTrip(paused);
    await pauseSimulation();
  };

  const handleResetTrip = async () => {
    const reset = await resetConsumerTrip();
    setTrip(reset);
    await resetSimulation();
  };

  const handleAcceptAlternative = async (altId: string) => {
    setActionLoading(true);
    try {
      const updated = await acceptTripAlternative(altId);
      setTrip(updated);
    } catch (e) {
      console.error('Error accepting alternative:', e);
    } finally {
      setActionLoading(false);
    }
  };

  // --- Simulation Triggers ---
  const handleSimulateTraffic = async () => {
    const res = await simulateTrafficSpike(0.30);
    if (res.trip) setTrip(res.trip);
  };

  const handleSimulateQueueSurge = async () => {
    await simulateStationQueueSurge('ST-A');
    const updated = await fetchCurrentTrip();
    setTrip(updated);
  };

  const handleSimulateChargerFailure = async (chargerId: string = 'CH-A1') => {
    const updatedState = await simulateChargerFailure(chargerId);
    setState(updatedState);
    const updatedTrip = await fetchCurrentTrip();
    setTrip(updatedTrip);
  };

  const handleSimulateChargerRecovery = async (chargerId: string = 'CH-A1') => {
    const updatedState = await simulateChargerRecovery(chargerId);
    setState(updatedState);
    const updatedTrip = await fetchCurrentTrip();
    setTrip(updatedTrip);
  };

  // --- System View Handlers ---
  const handleStart = async () => {
    await startSimulation();
    setState((prev) => prev ? { ...prev, simulation: { ...prev.simulation, running: true } } : prev);
  };

  const handlePause = async () => {
    await pauseSimulation();
    setState((prev) => prev ? { ...prev, simulation: { ...prev.simulation, running: false } } : prev);
  };

  const handleReset = async () => {
    const newState = await resetSimulation();
    setState(newState);
    const resetTripState = await resetConsumerTrip();
    setTrip(resetTripState);
  };

  const handleSpeedChange = async (speed: number) => {
    await setSimulationSpeed(speed);
    setState((prev) => prev ? { ...prev, simulation: { ...prev.simulation, speed } } : prev);
  };

  const handleOptimize = async () => {
    await optimizeAssignments();
    const updated = await fetchDashboardState();
    setState(updated);
  };

  const handleSocChange = async (evId: string, soc: number) => {
    const updated = await simulateSocChange(evId, soc);
    setState(updated);
  };

  const handleEvArrival = async (evId: string) => {
    await handleOptimize();
  };

  const handleRefreshAI = async () => {
    const summary = await refreshAiSummary();
    if (summary) {
      setState((prev) => prev ? { ...prev, ai_summary: summary } : prev);
    }
  };

  // Loading Screen
  if (loading && !state) {
    return (
      <div className="min-h-screen bg-[#E6F2DD] flex flex-col items-center justify-center text-[#2D3A35] space-y-3">
        <div className="w-8 h-8 border-3 border-[#659287] border-t-transparent rounded-full animate-spin"></div>
        <p className="font-semibold text-xs text-[#6B7E76]">Initializing EVoyage AI Mobility Suite...</p>
      </div>
    );
  }

  // Error / Disconnect Fallback
  if (!state) {
    return (
      <div className="min-h-screen bg-[#E6F2DD] flex flex-col items-center justify-center p-6 space-y-4">
        <div className="p-5 bg-white border border-[#B1D3B9] rounded-2xl text-center max-w-md shadow-sm">
          <p className="font-bold text-[#1F2925] text-sm mb-1">Backend Link Offline</p>
          <p className="text-xs text-[#6B7E76]">
            {error || 'Unable to connect to FastAPI server at http://localhost:8000.'}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="mt-3 px-4 py-2 bg-[#659287] hover:bg-[#52796F] text-white font-semibold text-xs rounded-xl shadow-xs transition-colors"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  const activeVehicle = vehicles.find((v) => v.vehicle_id === selectedVehicleId) || vehicles[0] || null;

  const isAuthLandingPage = (consumerStage === 'AUTH' || (!currentUser && consumerStage !== 'CONSUMER_JOURNEY')) && viewMode === 'JOURNEY';

  return (
    <div className="min-h-screen bg-[#E6F2DD] text-[#2D3A35] flex flex-col font-sans">
      
      {/* Universal Header with [ Journey ] [ System ] toggle - Hidden on landing/auth page */}
      {!isAuthLandingPage && (
        <Header
          simulation={state.simulation}
          wsConnected={wsConnected}
          viewMode={viewMode}
          onViewModeChange={(mode) => setViewMode(mode)}
          currentUser={currentUser}
          currentVehicle={activeVehicle}
          onEditVehicle={() => setConsumerStage('VEHICLE_SETUP')}
          onLogout={handleLogout}
          onStart={handleStart}
          onPause={handlePause}
          onReset={handleReset}
          onSpeedChange={handleSpeedChange}
        />
      )}

      {/* Main View Router */}
      {viewMode === 'SYSTEM' ? (
        /* SYSTEM VIEW: Fleet Command Center */
        <main className="flex-1">
          <SystemView
            state={state}
            onStart={handleStart}
            onPause={handlePause}
            onReset={handleReset}
            onOptimize={handleOptimize}
            onFailCharger={handleSimulateChargerFailure}
            onRecoverCharger={handleSimulateChargerRecovery}
            onSocChange={handleSocChange}
            onEvArrival={handleEvArrival}
            onRefreshAI={handleRefreshAI}
          />
        </main>
      ) : (
        /* JOURNEY VIEW: 3-Stage Consumer Experience */
        <main className="flex-1">
          {consumerStage === 'AUTH' || (!currentUser && consumerStage !== 'CONSUMER_JOURNEY') ? (
            <AuthPage
              initialMode={authInitialMode}
              onAuthSuccess={handleAuthSuccess}
            />
          ) : consumerStage === 'VEHICLE_SETUP' ? (
            <VehicleSetupPage
              initialVehicle={activeVehicle}
              onSaveVehicle={handleSaveVehicle}
              onCancel={() => setConsumerStage('CONSUMER_JOURNEY')}
            />
          ) : (
            <ConsumerJourneyView
              trip={trip}
              vehicles={vehicles}
              selectedVehicleId={selectedVehicleId}
              onSelectVehicle={(id) => setSelectedVehicleId(id)}
              onEditVehicle={() => setConsumerStage('VEHICLE_SETUP')}
              onPlanTrip={handlePlanTrip}
              onStartTrip={handleStartTrip}
              onPauseTrip={handlePauseTrip}
              onResetTrip={handleResetTrip}
              onAcceptAlternative={handleAcceptAlternative}
              onSimulateTraffic={handleSimulateTraffic}
              onSimulateQueueSurge={handleSimulateQueueSurge}
              onSimulateChargerFailure={() => handleSimulateChargerFailure('CH-A1')}
              onSimulateChargerRecovery={() => handleSimulateChargerRecovery('CH-A1')}
              stations={state?.stations || []}
              chargers={state?.chargers || []}
              assignments={state?.assignments || []}
              queues={state?.queues || {}}
              evs={state?.evs || []}
              loading={actionLoading}
            />
          )}
        </main>
      )}

    </div>
  );
};

export default App;
