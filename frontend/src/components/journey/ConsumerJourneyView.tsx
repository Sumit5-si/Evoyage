import React, { useState } from 'react';
import { ConsumerMap } from './ConsumerMap';
import { LiveStationsPanel } from './LiveStationsPanel';
import { LiveJourneyHUD } from './LiveJourneyHUD';
import { BatteryPanel } from './BatteryPanel';
import { AlternativeCard } from './AlternativeCard';
import { WhyEVoyageDrawer } from './WhyEVoyageDrawer';
import { TripTimeline } from './TripTimeline';
import { JudgeDemoBar } from './JudgeDemoBar';
import { ConsumerTrip, VehicleProfile, Station, Charger, Assignment, EV } from '../../types';
import {
  Zap, MapPin, Navigation, ArrowRight, Battery, RotateCcw,
  Sparkles, CheckCircle2, Shield, ChevronDown
} from 'lucide-react';

interface ConsumerJourneyViewProps {
  trip: ConsumerTrip | null;
  vehicles: VehicleProfile[];
  selectedVehicleId: string;
  onSelectVehicle: (id: string) => void;
  onEditVehicle: () => void;
  onPlanTrip: (params: any) => Promise<void>;
  onStartTrip: () => Promise<void>;
  onPauseTrip: () => Promise<void>;
  onResetTrip: () => Promise<void>;
  onAcceptAlternative: (altId: string) => Promise<void>;
  onSimulateTraffic: () => Promise<void>;
  onSimulateQueueSurge: () => Promise<void>;
  onSimulateChargerFailure: () => Promise<void>;
  onSimulateChargerRecovery: () => Promise<void>;
  stations?: Station[];
  chargers?: Charger[];
  assignments?: Assignment[];
  queues?: Record<string, string[]>;
  evs?: EV[];
  loading: boolean;
}

// ─── Presets ────────────────────────────────────────────────────────────────
const ORIGIN_OPTIONS = [
  { label: 'Indore (NH46 Highway Start)', value: 'Indore', lat: 22.7196, lng: 75.8577 }
];
const DEST_OPTIONS = [
  { label: 'Bhopal (NH46 Highway End)', value: 'Bhopal', lat: 23.2599, lng: 77.4126 }
];

export const ConsumerJourneyView: React.FC<ConsumerJourneyViewProps> = ({
  trip,
  vehicles,
  selectedVehicleId,
  onSelectVehicle,
  onEditVehicle,
  onPlanTrip,
  onStartTrip,
  onPauseTrip,
  onResetTrip,
  onAcceptAlternative,
  onSimulateTraffic,
  onSimulateQueueSurge,
  onSimulateChargerFailure,
  onSimulateChargerRecovery,
  stations = [],
  chargers = [],
  assignments = [],
  queues = {},
  evs = [],
  loading
}) => {
  const [showWhyEVoyage, setShowWhyEVoyage] = useState(false);
  const [journeyStarted, setJourneyStarted] = useState(false);

  // Planner selections
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [soc, setSoc] = useState(32);

  const activeVehicle = vehicles.find((v) => v.vehicle_id === selectedVehicleId) || vehicles[0] || null;
  const isRouteReady = Boolean(origin && destination);

  // ── When user clicks "Start Journey" ──────────────────────────────────────
  const handleStartJourney = async () => {
    if (!isRouteReady) return;
    const orig = ORIGIN_OPTIONS.find((o) => o.value === origin) || ORIGIN_OPTIONS[0];
    const dest = DEST_OPTIONS.find((d) => d.value === destination) || DEST_OPTIONS[0];

    // Immediately switch to live view — don't wait for status update
    setJourneyStarted(true);

    try {
      await onPlanTrip({
        origin_name: orig.label,
        origin_lat: orig.lat,
        origin_lng: orig.lng,
        dest_name: dest.label,
        dest_lat: dest.lat,
        dest_lng: dest.lng,
        vehicle_id: activeVehicle?.vehicle_id || 'EV-01',
        soc_percent: soc
      });
      await onStartTrip();
    } catch (err) {
      console.error('Trip launch error:', err);
    }
  };

  // Reset journeyStarted when trip is reset
  const handleEndJourney = async () => {
    setJourneyStarted(false);
    setOrigin('');
    setDestination('');
    await onResetTrip();
  };

  // Only show live simulation screen if user has started it or if it is actively running
  const isLive = journeyStarted || Boolean(
    trip &&
    (trip.status === 'RUNNING' || trip.status === 'AT_CHARGER' || trip.status === 'CHARGING')
  );
  const hasAlternative = (trip?.alternatives?.length || 0) > 0;

  // ──────────────────────────────────────────────────────────────────────────
  // PRE-TRIP SCREEN
  // ──────────────────────────────────────────────────────────────────────────
  if (!isLive) {
    return (
      <div className="w-full h-[calc(100vh-64px)] flex flex-col lg:flex-row bg-[#E6F2DD] overflow-hidden">

        {/* ── LEFT: Compact planner card ─────────────────────────────────── */}
        <div className="w-full lg:w-[400px] xl:w-[440px] flex-shrink-0 flex flex-col p-5 gap-4 overflow-y-auto border-r border-[#B1D3B9] bg-white/90 backdrop-blur-sm shadow-lg z-10">


          {/* Map legend: stations always visible */}
          <div className="bg-[#F7FAF5] border border-[#B1D3B9] rounded-xl px-3 py-2.5 space-y-1.5">
            <p className="text-[10px] font-bold text-[#659287] uppercase tracking-wider">
              Highway Charging Stations (Always Monitored)
            </p>
            <div className="flex items-center justify-between text-[11px]">
              <span className="flex items-center space-x-1.5 font-medium text-[#2D3A35]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#659287] inline-block"></span>
                <span>Station A — Dewas Bypass (km 58)</span>
              </span>
              <span className="text-amber-700 font-semibold bg-amber-50 px-1.5 py-0.5 rounded text-[10px] border border-amber-200">2 queued</span>
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <span className="flex items-center space-x-1.5 font-medium text-[#2D3A35]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#88BDA4] inline-block"></span>
                <span>Station B — Ashta Corridor (km 128)</span>
              </span>
              <span className="text-emerald-700 font-semibold bg-emerald-50 px-1.5 py-0.5 rounded text-[10px] border border-emerald-200">0 queued</span>
            </div>
          </div>

          {/* ── STEP 1: Select Starting Point ── */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="flex items-center space-x-1.5 text-[11px] font-bold text-[#2D3A35] uppercase tracking-wide">
                <MapPin className="w-3.5 h-3.5 text-[#659287]" />
                <span>1. Starting Point</span>
              </label>
              {origin && (
                <button
                  type="button"
                  onClick={() => setOrigin('')}
                  className="text-[10px] text-gray-400 hover:text-red-500 font-semibold"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Quick 1-click select badge */}
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={() => setOrigin('Indore')}
                className={`text-[11px] px-2.5 py-1 rounded-lg border font-semibold transition-all flex items-center space-x-1 cursor-pointer ${
                  origin === 'Indore'
                    ? 'bg-[#659287] text-white border-[#659287] shadow-xs'
                    : 'bg-[#F7FAF5] text-[#2D3A35] border-[#B1D3B9] hover:bg-[#E6F2DD]'
                }`}
              >
                <span>📍 Select Indore (NH46 Start)</span>
              </button>
            </div>

            <div className="relative">
              <select
                id="origin-select"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                className={`w-full pl-3 pr-8 py-2.5 text-xs font-semibold border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#659287] transition-all appearance-none cursor-pointer ${
                  origin
                    ? 'bg-[#F7FAF5] border-[#659287] text-[#1F2925]'
                    : 'bg-white border-[#B1D3B9] text-gray-400'
                }`}
              >
                <option value="">— Select Starting Location —</option>
                {ORIGIN_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B7E76] pointer-events-none" />
            </div>
            {origin && (
              <div className="flex items-center space-x-1 text-[10px] text-emerald-700 font-semibold">
                <CheckCircle2 className="w-3 h-3" />
                <span>Origin confirmed — Indore (22.720°N, 75.858°E)</span>
              </div>
            )}
          </div>

          {/* ── STEP 2: Select Destination ── */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="flex items-center space-x-1.5 text-[11px] font-bold text-[#2D3A35] uppercase tracking-wide">
                <Navigation className="w-3.5 h-3.5 text-[#88BDA4]" />
                <span>2. Destination</span>
              </label>
              {destination && (
                <button
                  type="button"
                  onClick={() => setDestination('')}
                  className="text-[10px] text-gray-400 hover:text-red-500 font-semibold"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Quick 1-click select badge */}
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={() => setDestination('Bhopal')}
                className={`text-[11px] px-2.5 py-1 rounded-lg border font-semibold transition-all flex items-center space-x-1 cursor-pointer ${
                  destination === 'Bhopal'
                    ? 'bg-[#659287] text-white border-[#659287] shadow-xs'
                    : 'bg-[#F7FAF5] text-[#2D3A35] border-[#B1D3B9] hover:bg-[#E6F2DD]'
                }`}
              >
                <span>🎯 Select Bhopal (NH46 End)</span>
              </button>
            </div>

            <div className="relative">
              <select
                id="destination-select"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className={`w-full pl-3 pr-8 py-2.5 text-xs font-semibold border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#659287] transition-all appearance-none cursor-pointer ${
                  destination
                    ? 'bg-[#F7FAF5] border-[#659287] text-[#1F2925]'
                    : 'bg-white border-[#B1D3B9] text-gray-400'
                }`}
              >
                <option value="">— Select Destination —</option>
                {DEST_OPTIONS.map((d) => (
                  <option key={d.value} value={d.value}>{d.label}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B7E76] pointer-events-none" />
            </div>
            {destination && (
              <div className="flex items-center space-x-1 text-[10px] text-emerald-700 font-semibold">
                <CheckCircle2 className="w-3 h-3" />
                <span>Destination confirmed — Bhopal (23.260°N, 77.413°E)</span>
              </div>
            )}
          </div>

          {/* Route connection visual */}
          {isRouteReady && (
            <div className="bg-[#E6F2DD] border border-[#659287] rounded-xl px-3 py-2 flex items-center justify-between">
              <div className="text-xs text-[#1F2925] font-bold">
                Indore <span className="text-[#659287] mx-1">——</span> Station A <span className="text-[#659287] mx-1">——</span> Station B <span className="text-[#659287] mx-1">——</span> Bhopal
              </div>
              <span className="text-[10px] font-semibold text-[#659287]">195 km</span>
            </div>
          )}

          {/* ── Vehicle Info ── */}
          {activeVehicle && (
            <div className="bg-[#F7FAF5] border border-[#B1D3B9] rounded-xl p-3 space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-bold text-[#2D3A35] uppercase tracking-wide">Active Vehicle</p>
                <button
                  type="button"
                  onClick={onEditVehicle}
                  className="text-[10px] font-semibold text-[#659287] hover:underline"
                >
                  Change
                </button>
              </div>
              <div className="text-xs font-bold text-[#1F2925]">
                {activeVehicle.manufacturer} {activeVehicle.model}
                {activeVehicle.variant && <span className="ml-1.5 text-[10px] text-[#6B7E76] font-medium">({activeVehicle.variant})</span>}
              </div>
              <div className="grid grid-cols-3 gap-1.5 text-[10px] text-[#6B7E76]">
                <div className="text-center bg-white rounded-lg p-1.5 border border-[#B1D3B9]">
                  <div className="font-bold text-[#1F2925]">{activeVehicle.battery_capacity_kwh}</div>
                  <div>kWh</div>
                </div>
                <div className="text-center bg-white rounded-lg p-1.5 border border-[#B1D3B9]">
                  <div className="font-bold text-[#659287]">{soc}%</div>
                  <div>SOC</div>
                </div>
                <div className="text-center bg-white rounded-lg p-1.5 border border-[#B1D3B9]">
                  <div className="font-bold text-[#1F2925]">{activeVehicle.connector_type}</div>
                  <div>Port</div>
                </div>
              </div>

              {/* SOC Slider */}
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] text-[#6B7E76]">
                  <span>Starting Battery (SOC)</span>
                  <span className="font-bold text-[#659287]">{soc}%</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="100"
                  step="1"
                  value={soc}
                  onChange={(e) => setSoc(Number(e.target.value))}
                  className="w-full accent-[#659287] cursor-pointer"
                />
                <div className="flex justify-between text-[9px] text-[#6B7E76]">
                  <span>10%</span>
                  <span className="text-amber-700">│ 15% Reserve</span>
                  <span>100%</span>
                </div>
              </div>
            </div>
          )}

          {/* Safety reminder */}
          <div className="flex items-start space-x-2 text-[10px] text-[#6B7E76] bg-[#F7FAF5] border border-[#B1D3B9] rounded-xl px-3 py-2">
            <Shield className="w-3.5 h-3.5 text-[#659287] flex-shrink-0 mt-0.5" />
            <span>EVoyage AI enforces a <strong>15% safety reserve</strong> and automatically locks charging slots at Station A before you start driving.</span>
          </div>

          {/* ── START JOURNEY BUTTON ── */}
          <button
            type="button"
            disabled={loading || !isRouteReady}
            onClick={handleStartJourney}
            className={`w-full py-3.5 px-5 rounded-xl font-bold text-sm flex items-center justify-center space-x-2.5 transition-all shadow-sm group ${
              isRouteReady && !loading
                ? 'bg-[#659287] hover:bg-[#52796F] text-white cursor-pointer shadow-md hover:shadow-lg'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed border border-gray-300'
            }`}
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                <span>Planning & Locking Slot...</span>
              </>
            ) : !isRouteReady ? (
              <span className="text-xs">Select Starting Point & Destination to Begin</span>
            ) : (
              <>
                <Zap className="w-4 h-4" />
                <span>Start Journey</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </>
            )}
          </button>

        </div>

        {/* ── RIGHT: Full-height Map (stations only until route selected) ── */}
        <div className="flex-1 h-full relative">
          <ConsumerMap
            trip={trip}
            showRoute={isRouteReady}
            originName={origin}
            destinationName={destination}
            evs={evs}
            stations={stations}
            chargers={chargers}
            assignments={assignments}
          />

          {/* Overlay hint if route not yet selected */}
          {!isRouteReady && (
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-[500] pointer-events-none w-full max-w-sm px-4">
              <div className="bg-white/95 backdrop-blur-md border border-[#B1D3B9] shadow-lg rounded-xl px-4 py-3 text-center text-xs text-[#2D3A35] font-medium">
                ⚡ Showing live NH46 charging hubs.<br />
                <span className="text-[#659287] font-bold">Select Indore & Bhopal</span> on the left panel to connect route and start journey.
              </div>
            </div>
          )}

          {/* Map label */}
          <div className="absolute top-3 right-3 z-[500] pointer-events-none">
            <div className="bg-white/90 backdrop-blur-md border border-[#B1D3B9] px-3 py-1.5 rounded-xl shadow text-[11px] font-bold text-[#1F2925] flex items-center space-x-1.5">
              <span className="w-2 h-2 rounded-full bg-[#659287] animate-pulse inline-block"></span>
              <span>Live Station Monitoring • NH46</span>
            </div>
          </div>
        </div>

      </div>
    );
  }

  // ──────────────────────────────────────────────────────────────────────────
  // LIVE JOURNEY SCREEN (Full Split View)
  // ──────────────────────────────────────────────────────────────────────────
  return (
    <div className="w-full h-[calc(100vh-64px)] flex flex-col lg:flex-row overflow-hidden bg-[#E6F2DD]">

      {/* LEFT: Live data panel */}
      <div className="w-full lg:w-[460px] xl:w-[500px] flex-shrink-0 flex flex-col h-full overflow-y-auto border-r border-[#B1D3B9] bg-[#E6F2DD]/80 backdrop-blur-sm shadow-xl z-10">
        
        {/* Quick Route Status & Re-plan header */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-white/95 border-b border-[#B1D3B9] flex-shrink-0 shadow-xs">
          <div className="flex items-center space-x-2 text-xs font-bold text-[#1F2925]">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            <span>Indore ➔ Bhopal (Live Route)</span>
          </div>
          <button
            type="button"
            onClick={handleEndJourney}
            className="text-[11px] font-bold text-[#659287] hover:text-[#52796F] hover:underline flex items-center space-x-1 cursor-pointer bg-[#E6F2DD]/60 hover:bg-[#E6F2DD] px-2 py-1 rounded-lg border border-[#B1D3B9] transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Change Route</span>
          </button>
        </div>

        <div className="p-4 space-y-3 flex-1">

          {/* 1. Live Journey Navigation HUD OR loading skeleton */}
          {trip ? (
            <LiveJourneyHUD trip={trip} onOpenWhyEVoyage={() => setShowWhyEVoyage(true)} />
          ) : (
            <div className="bg-white/90 border border-[#B1D3B9] rounded-2xl p-4 space-y-2 animate-pulse">
              <div className="h-3 bg-[#E6F2DD] rounded w-2/3" />
              <div className="h-2 bg-[#E6F2DD] rounded w-1/2" />
              <div className="h-2 bg-[#E6F2DD] rounded w-3/4" />
              <div className="text-[11px] text-[#6B7E76] text-center pt-1 font-medium">
                Planning route · Locking charging slot · Evaluating risks...
              </div>
            </div>
          )}

          {/* 2. Highway Charging Stations Status */}
          <LiveStationsPanel
            trip={trip}
            stations={stations}
            chargers={chargers}
            assignments={assignments}
            queues={queues}
          />

          {/* 3. Battery Telemetry */}
          {trip && <BatteryPanel trip={trip} />}

          {/* 4. Proactive Alternative Recommendation */}
          {hasAlternative && trip?.alternatives?.[0] && (
            <AlternativeCard
              alternative={trip.alternatives[0]}
              risk={trip.risk}
              onAcceptAlternative={onAcceptAlternative}
              loading={loading}
            />
          )}

          {/* 5. Route Timeline */}
          {trip && <TripTimeline trip={trip} />}

          {/* 6. Why EVoyage trigger */}
          <button
            type="button"
            onClick={() => setShowWhyEVoyage(true)}
            className="w-full py-2.5 px-3 bg-white hover:bg-[#F7FAF5] border border-[#659287] rounded-xl text-xs font-bold text-[#659287] flex items-center justify-center space-x-2 transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            <span>Why EVoyage? — Explainable AI Reasoning</span>
          </button>
        </div>

        {/* Bottom: Judge demo controls + End Journey */}
        <div className="px-4 pb-4 pt-2 border-t border-[#B1D3B9]/70 space-y-2 bg-white/60 backdrop-blur-sm">
          <JudgeDemoBar
            isRunning={trip?.status === 'RUNNING'}
            onStart={onStartTrip}
            onPause={onPauseTrip}
            onReset={onResetTrip}
            onSimulateTraffic={onSimulateTraffic}
            onSimulateQueueSurge={onSimulateQueueSurge}
            onSimulateChargerFailure={onSimulateChargerFailure}
            onSimulateChargerRecovery={onSimulateChargerRecovery}
            trafficFactor={trip?.demo_state?.traffic_factor || 0.0}
            failedChargers={trip?.demo_state?.failed_chargers || []}
          />
          <button
            type="button"
            onClick={handleEndJourney}
            className="w-full px-3 py-2 text-xs font-semibold text-[#6B7E76] hover:text-[#1F2925] bg-white hover:bg-gray-100 border border-[#B1D3B9] rounded-xl transition-colors flex items-center justify-center space-x-2"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>End Journey / Plan New Trip</span>
          </button>
        </div>
      </div>

      {/* RIGHT: Full-height Live Map */}
      <div className="flex-1 h-full relative bg-white">
        <ConsumerMap
          trip={trip}
          showRoute={true}
          evs={evs}
          stations={stations}
          chargers={chargers}
          assignments={assignments}
        />

        {/* Loading overlay while plan + start is processing */}
        {loading && !trip && (
          <div className="absolute inset-0 z-[600] bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center space-y-3">
            <div className="w-10 h-10 border-4 border-[#659287]/30 border-t-[#659287] rounded-full animate-spin" />
            <p className="text-sm font-bold text-[#1F2925]">Planning Your EV Journey...</p>
            <p className="text-xs text-[#6B7E76]">Calculating route • Locking charging slot • Evaluating risks</p>
          </div>
        )}

        {/* Live badge */}
        <div className="absolute top-4 right-4 z-[500] pointer-events-none">
          <div className="bg-white/90 backdrop-blur-md border border-[#B1D3B9] px-3 py-1.5 rounded-xl shadow-md flex items-center space-x-2 text-xs font-bold text-[#1F2925]">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping inline-block"></span>
            <span>Live GPS Tracking • NH46 Corridor</span>
          </div>
        </div>
      </div>

      {/* Explainable AI Drawer */}
      {showWhyEVoyage && trip?.explanation && (
        <WhyEVoyageDrawer
          explanation={trip.explanation}
          onClose={() => setShowWhyEVoyage(false)}
        />
      )}
    </div>
  );
};
