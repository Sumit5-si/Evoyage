import React, { useState, useEffect, useRef } from 'react';
import { Zap, Play, Pause, RotateCcw, Navigation, BatteryCharging, Gauge, CheckCircle2, Shield, MapPin, Sparkles } from 'lucide-react';

interface TelemetryState {
  progress: number; // 0 to 1
  phase: 'DEPARTURE' | 'CRUISING_TO_A' | 'CHARGING_AT_A' | 'CRUISING_TO_DEST' | 'ARRIVED';
  speedKmH: number;
  soc: number;
  rangeKm: number;
  currentLocationName: string;
}

export const TataEVCorridorAnimation: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [playbackSpeed, setPlaybackSpeed] = useState<1 | 2>(1);
  const [telemetry, setTelemetry] = useState<TelemetryState>({
    progress: 0.05,
    phase: 'CRUISING_TO_A',
    speedKmH: 76,
    soc: 48,
    rangeKm: 168,
    currentLocationName: 'NH-46 Corridor • Passing Dewas (km 32)',
  });

  const pathRef = useRef<SVGPathElement>(null);
  const animFrameRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  // Car position & rotation calculated from SVG path
  const [carTransform, setCarTransform] = useState({ x: 70, y: 340, angle: -25 });

  // Highway Waypoints (in SVG 720 x 400 coordinate space)
  const waypoints = {
    indore: { x: 70, y: 340, label: 'Indore Hub', km: '0 km' },
    stationA: { x: 265, y: 175, label: 'Station A (Sonkatch)', km: 'km 58', bays: '4/4 DC Fast' },
    stationB: { x: 440, y: 250, label: 'Station B (Ashta)', km: 'km 128', bays: '2/2 DC Fast' },
    bhopal: { x: 650, y: 95, label: 'Bhopal Capital', km: 'km 192' }
  };

  // Trajectory with highway spur into Station A (Bay CH-A1) and egress back to highway
  // Indore -> Highway -> Ingress to Station A Bay -> Egress -> Highway -> Ashta -> Bhopal
  const routeSvgPath = "M 70 340 C 130 330, 180 280, 225 225 C 240 205, 250 185, 265 175 C 280 165, 305 195, 335 225 C 375 265, 415 270, 460 250 C 510 230, 560 170, 610 120 C 625 105, 638 98, 650 95";

  // Station A bay entrance is at progress ≈ 0.32
  const CHARGE_START_PROGRESS = 0.30;
  const CHARGE_END_PROGRESS = 0.35;

  useEffect(() => {
    let currentProgress = telemetry.progress;
    let chargingTimer = 0;

    const animate = (timestamp: number) => {
      if (!lastTimeRef.current) lastTimeRef.current = timestamp;
      const delta = (timestamp - lastTimeRef.current) / 1000;
      lastTimeRef.current = timestamp;

      if (isPlaying && pathRef.current) {
        const totalLength = pathRef.current.getTotalLength();

        // Check if car is currently docked at Station A charging bay
        if (currentProgress >= CHARGE_START_PROGRESS && currentProgress <= CHARGE_END_PROGRESS) {
          chargingTimer += delta * playbackSpeed;
          
          // Charging dwell time = 3.5 seconds
          const chargeRatio = Math.min(1, chargingTimer / 3.5);
          const currentSoc = Math.round(24 + chargeRatio * 56); // 24% to 80%
          const currentRange = Math.round(84 + chargeRatio * 196); // 84km to 280km

          setTelemetry({
            progress: currentProgress,
            phase: 'CHARGING_AT_A',
            speedKmH: 0,
            soc: currentSoc,
            rangeKm: currentRange,
            currentLocationName: 'Station A (Sonkatch) • Bay CH-A1 (120 kW Supercharging)',
          });

          if (chargeRatio >= 1) {
            // Charging complete, resume driving past Station A
            currentProgress = CHARGE_END_PROGRESS + 0.005;
            chargingTimer = 0;
          }
        } else {
          // Driving along highway
          const speedFactor = 0.045 * playbackSpeed;
          currentProgress += speedFactor * delta;

          if (currentProgress >= 1) {
            // Loop back to start after reaching Bhopal
            currentProgress = 0.01;
            chargingTimer = 0;
          }

          // Calculate SoC depletion & telemetry based on distance
          let phase: TelemetryState['phase'] = 'CRUISING_TO_A';
          let locName = 'NH-46 Corridor • en route to Station A';
          let soc = 48;
          let range = 168;

          if (currentProgress < CHARGE_START_PROGRESS) {
            phase = currentProgress < 0.05 ? 'DEPARTURE' : 'CRUISING_TO_A';
            const driveRatio = currentProgress / CHARGE_START_PROGRESS;
            soc = Math.max(24, Math.round(48 - driveRatio * 24)); // 48% -> 24%
            range = Math.round(soc * 3.5);
            locName = `NH-46 Corridor • km ${Math.round(currentProgress * 192)} near Dewas`;
          } else {
            phase = currentProgress > 0.95 ? 'ARRIVED' : 'CRUISING_TO_DEST';
            const postChargeRatio = (currentProgress - CHARGE_END_PROGRESS) / (1 - CHARGE_END_PROGRESS);
            soc = Math.max(38, Math.round(80 - postChargeRatio * 42)); // 80% -> 38%
            range = Math.round(soc * 3.5);
            if (currentProgress > 0.65) {
              locName = `NH-46 Corridor • km ${Math.round(currentProgress * 192)} past Ashta`;
            } else {
              locName = `NH-46 Corridor • km ${Math.round(currentProgress * 192)} approaching Ashta`;
            }
            if (currentProgress > 0.95) locName = 'Arrived at Bhopal Capital • Destination Reached';
          }

          setTelemetry({
            progress: currentProgress,
            phase,
            speedKmH: Math.round(72 + Math.sin(timestamp / 500) * 4),
            soc,
            rangeKm: range,
            currentLocationName: locName,
          });
        }

        // Compute SVG point & tangent angle
        const pointDistance = Math.min(totalLength, Math.max(0, currentProgress * totalLength));
        const point = pathRef.current.getPointAtLength(pointDistance);
        const pointAhead = pathRef.current.getPointAtLength(Math.min(totalLength, pointDistance + 3));
        const angleDeg = Math.atan2(pointAhead.y - point.y, pointAhead.x - point.x) * (180 / Math.PI);

        setCarTransform({
          x: point.x,
          y: point.y,
          angle: angleDeg,
        });
      }

      animFrameRef.current = requestAnimationFrame(animate);
    };

    animFrameRef.current = requestAnimationFrame(animate);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isPlaying, playbackSpeed]);

  const handleJumpTo = (prog: number) => {
    setTelemetry((prev) => ({
      ...prev,
      progress: prog,
    }));
  };

  const isCharging = telemetry.phase === 'CHARGING_AT_A';

  return (
    <div className="w-full bg-[#1A2621] rounded-3xl border border-[#2D3F36] shadow-2xl p-6 text-white flex flex-col justify-between overflow-hidden relative">
      
      {/* Decorative ambient gradient backdrop */}
      <div className="absolute -top-32 -left-32 w-80 h-80 bg-[#659287]/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-80 h-80 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />

      {/* Header bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-[#2D3F36]/80 pb-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-2xl bg-[#659287]/20 border border-[#659287]/40 flex items-center justify-center text-[#659287] shadow-inner">
            <Zap className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-black tracking-wider text-emerald-400 uppercase bg-emerald-950/60 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                Tata Nexon EV Simulation
              </span>
              <span className="text-xs text-[#95ACA0] font-mono">NH46 Smart Corridor</span>
            </div>
            <h3 className="text-base font-bold text-white tracking-tight flex items-center space-x-1.5 mt-0.5">
              <span>Indore</span>
              <span className="text-emerald-400">→</span>
              <span>Station A (Sonkatch)</span>
              <span className="text-emerald-400">→</span>
              <span>Bhopal</span>
            </h3>
          </div>
        </div>

        {/* Live Status Pill */}
        <div className="flex items-center space-x-2 bg-[#22332B] border border-[#2D3F36] px-3 py-1.5 rounded-xl">
          <span className={`w-2.5 h-2.5 rounded-full ${isCharging ? 'bg-amber-400 animate-ping' : 'bg-emerald-400 animate-pulse'}`} />
          <span className="text-xs font-semibold text-emerald-200">
            {isCharging ? '⚡ Station A Charging (DC Fast 120kW)' : 'Autonomous Corridor Cruising'}
          </span>
        </div>
      </div>

      {/* Main SVG Highway Animation Canvas */}
      <div className="relative my-4 w-full h-[290px] bg-[#121A16] border border-[#26372E] rounded-2xl overflow-hidden flex items-center justify-center">
        
        {/* Subtle grid texture */}
        <div 
          className="absolute inset-0 opacity-15"
          style={{
            backgroundImage: 'radial-gradient(#659287 1px, transparent 1px)',
            backgroundSize: '24px 24px'
          }}
        />

        <svg
          viewBox="0 0 720 400"
          className="w-full h-full select-none"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            {/* Highway glow filter */}
            <filter id="roadGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>

            {/* Car Headlight Glow */}
            <linearGradient id="headlightBeam" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#67e8f9" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#67e8f9" stopOpacity="0.0" />
            </linearGradient>

            {/* Charging pulse gradient */}
            <radialGradient id="chargePulse" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.8" />
              <stop offset="70%" stopColor="#059669" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#047857" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Background Highway Roadbed (Wide Asphalt) */}
          <path
            d={routeSvgPath}
            fill="none"
            stroke="#202F27"
            strokeWidth="28"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Road Borders */}
          <path
            d={routeSvgPath}
            fill="none"
            stroke="#2E4438"
            strokeWidth="24"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Active Highway Lane */}
          <path
            d={routeSvgPath}
            fill="none"
            stroke="#16221C"
            strokeWidth="18"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Hidden reference path for vehicle positioning calculation */}
          <path
            ref={pathRef}
            d={routeSvgPath}
            fill="none"
            stroke="transparent"
            strokeWidth="1"
          />

          {/* Neon Active Path Progress Line */}
          <path
            d={routeSvgPath}
            fill="none"
            stroke="#10b981"
            strokeWidth="3.5"
            strokeDasharray="6 4"
            className="opacity-75"
            filter="url(#roadGlow)"
          />

          {/* Station A Charging Ingress Spur & Bay Zone */}
          <g transform={`translate(${waypoints.stationA.x}, ${waypoints.stationA.y})`}>
            {/* Bay boundary box */}
            <rect
              x="-24"
              y="-24"
              width="48"
              height="48"
              rx="12"
              fill="#182A22"
              stroke={isCharging ? "#10b981" : "#345041"}
              strokeWidth={isCharging ? "2" : "1.5"}
              className={isCharging ? "animate-pulse" : ""}
            />

            {/* Glowing charging field when car is docked */}
            {isCharging && (
              <circle
                r="36"
                fill="url(#chargePulse)"
                className="animate-ping"
                style={{ animationDuration: '2s' }}
              />
            )}

            {/* Charger icon */}
            <circle cx="0" cy="0" r="14" fill="#064E3B" stroke="#10b981" strokeWidth="1.5" />
            <path
              d="M-2 -6 L3 -1 L0 0 L2 6 L-3 1 L0 0 Z"
              fill="#34d399"
            />

            {/* Bay Tag */}
            <text
              x="0"
              y="-30"
              textAnchor="middle"
              className="fill-emerald-300 font-bold text-[11px] tracking-wider"
            >
              STATION A (km 58)
            </text>
            <text
              x="0"
              y="36"
              textAnchor="middle"
              className="fill-[#8CA598] font-mono text-[9px]"
            >
              Bay CH-A1 • 120kW DC
            </text>
          </g>

          {/* Station B (Ashta) Landmark */}
          <g transform={`translate(${waypoints.stationB.x}, ${waypoints.stationB.y})`}>
            <circle cx="0" cy="0" r="11" fill="#182A22" stroke="#659287" strokeWidth="1.5" />
            <circle cx="0" cy="0" r="4" fill="#34d399" />
            <text
              x="0"
              y="-18"
              textAnchor="middle"
              className="fill-[#A1B8AC] font-semibold text-[10px]"
            >
              Station B (km 128)
            </text>
          </g>

          {/* Origin: Indore Hub */}
          <g transform={`translate(${waypoints.indore.x}, ${waypoints.indore.y})`}>
            <circle cx="0" cy="0" r="9" fill="#10b981" />
            <circle cx="0" cy="0" r="16" fill="none" stroke="#10b981" strokeWidth="1" opacity="0.4" />
            <text
              x="-5"
              y="26"
              textAnchor="middle"
              className="fill-white font-bold text-[11px]"
            >
              Indore (0 km)
            </text>
          </g>

          {/* Destination: Bhopal Capital */}
          <g transform={`translate(${waypoints.bhopal.x}, ${waypoints.bhopal.y})`}>
            <circle cx="0" cy="0" r="10" fill="#3b82f6" />
            <circle cx="0" cy="0" r="18" fill="none" stroke="#3b82f6" strokeWidth="1" opacity="0.4" />
            <text
              x="0"
              y="-18"
              textAnchor="middle"
              className="fill-blue-300 font-bold text-[11px]"
            >
              Bhopal (km 192)
            </text>
          </g>

          {/* Dynamic Tata Nexon EV Graphic */}
          <g
            transform={`translate(${carTransform.x}, ${carTransform.y}) rotate(${carTransform.angle})`}
            className="transition-transform duration-75"
          >
            {/* Front Headlight Beams illuminating the road ahead */}
            {!isCharging && (
              <polygon
                points="18,-7 75,-22 75,22 18,7"
                fill="url(#headlightBeam)"
                opacity="0.6"
              />
            )}

            {/* Shadow under car */}
            <ellipse cx="0" cy="1" rx="20" ry="11" fill="#000" opacity="0.6" />

            {/* Tata Nexon EV Body (Teal / Signature Foliage) */}
            <rect
              x="-18"
              y="-9.5"
              width="36"
              height="19"
              rx="6"
              fill="#0F766E"
              stroke="#2DD4BF"
              strokeWidth="1.2"
            />

            {/* Dual-Tone Black Roof & Panoramic Sunroof */}
            <rect
              x="-10"
              y="-7"
              width="19"
              height="14"
              rx="3"
              fill="#0B1310"
            />
            {/* Sunroof glass reflection */}
            <rect
              x="-6"
              y="-5"
              width="12"
              height="10"
              rx="2"
              fill="#1F362D"
            />

            {/* Windshields (Front & Rear) */}
            <polygon points="9,-6.5 14,-5.5 14,5.5 9,6.5" fill="#38BDF8" opacity="0.8" />
            <polygon points="-10,-6 -14,-5 -14,5 -10,6" fill="#38BDF8" opacity="0.6" />

            {/* Front LED DRL strip (Tata Signature) */}
            <rect x="16.5" y="-7.5" width="2" height="15" rx="1" fill="#E0F2FE" />
            
            {/* Rear Connected LED light bar */}
            <rect x="-18" y="-7" width="1.5" height="14" rx="0.5" fill="#EF4444" />

            {/* Wheels / Tires */}
            <rect x="-13" y="-11" width="6" height="2.5" rx="1" fill="#1C1917" />
            <rect x="7" y="-11" width="6" height="2.5" rx="1" fill="#1C1917" />
            <rect x="-13" y="8.5" width="6" height="2.5" rx="1" fill="#1C1917" />
            <rect x="7" y="8.5" width="6" height="2.5" rx="1" fill="#1C1917" />

            {/* Car Name Label floating above car */}
            <g transform="rotate(-90) translate(0, -20)">
              <rect x="-34" y="-7" width="68" height="14" rx="7" fill="#042F2E" stroke="#14B8A6" strokeWidth="0.8" />
              <text x="0" y="3" textAnchor="middle" className="fill-emerald-200 font-bold text-[8.5px]">
                TATA NEXON EV
              </text>
            </g>
          </g>

          {/* Electric Charging Cable Animation when plugged in */}
          {isCharging && (
            <g>
              <line
                x1={waypoints.stationA.x}
                y1={waypoints.stationA.y}
                x2={carTransform.x}
                y2={carTransform.y}
                stroke="#10b981"
                strokeWidth="2.5"
                strokeDasharray="4 2"
                className="animate-pulse"
              />
              <circle cx={carTransform.x} cy={carTransform.y} r="6" fill="#34d399" className="animate-ping" />
            </g>
          )}

        </svg>

        {/* Floating Telemetry HUD Widget inside the canvas */}
        <div className="absolute bottom-3 left-3 bg-[#0B1410]/85 backdrop-blur-md border border-[#23382D] rounded-xl px-3 py-2 text-[11px] space-y-1 z-10 shadow-lg">
          <div className="flex items-center justify-between space-x-3 text-[#A7C0B2]">
            <span className="flex items-center space-x-1 font-mono">
              <Gauge className="w-3.5 h-3.5 text-emerald-400" />
              <span>Speed:</span>
            </span>
            <strong className="text-white font-mono">{telemetry.speedKmH} km/h</strong>
          </div>

          <div className="flex items-center justify-between space-x-3 text-[#A7C0B2]">
            <span className="flex items-center space-x-1 font-mono">
              <BatteryCharging className="w-3.5 h-3.5 text-emerald-400" />
              <span>Battery:</span>
            </span>
            <strong className={`font-mono ${telemetry.soc < 30 ? 'text-amber-400' : 'text-emerald-400'}`}>
              {telemetry.soc}% ({telemetry.rangeKm} km)
            </strong>
          </div>

          {/* Mini Battery Bar */}
          <div className="w-full bg-[#182B21] h-1.5 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                telemetry.soc < 30 ? 'bg-amber-400' : 'bg-emerald-400'
              }`}
              style={{ width: `${telemetry.soc}%` }}
            />
          </div>
        </div>

        {/* Live location badge inside top-left canvas */}
        <div className="absolute top-3 left-3 bg-[#0B1410]/85 backdrop-blur-md border border-[#23382D] rounded-lg px-2.5 py-1 text-[11px] text-emerald-300 font-mono flex items-center space-x-1.5 shadow-xs">
          <MapPin className="w-3.5 h-3.5 text-emerald-400" />
          <span>{telemetry.currentLocationName}</span>
        </div>

      </div>

      {/* Footer Controls & Milestones */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-[#2D3F36]/80 text-xs">
        
        {/* Playback Controls */}
        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={() => setIsPlaying(!isPlaying)}
            className="p-2 bg-[#22332B] hover:bg-[#2D4539] text-emerald-300 border border-[#2D3F36] rounded-xl transition-colors flex items-center space-x-1"
            title={isPlaying ? 'Pause Simulation' : 'Play Simulation'}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
            <span className="text-[11px] font-semibold">{isPlaying ? 'Pause' : 'Play'}</span>
          </button>

          <button
            type="button"
            onClick={() => handleJumpTo(0.01)}
            className="p-2 bg-[#22332B] hover:bg-[#2D4539] text-[#95ACA0] hover:text-white border border-[#2D3F36] rounded-xl transition-colors"
            title="Restart from Indore"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setPlaybackSpeed(playbackSpeed === 1 ? 2 : 1)}
            className="px-2.5 py-1.5 bg-[#22332B] hover:bg-[#2D4539] text-emerald-400 font-mono font-bold text-[11px] border border-[#2D3F36] rounded-xl"
            title="Toggle Simulation Speed"
          >
            {playbackSpeed}x Speed
          </button>
        </div>

        {/* Milestone Quick Jump Buttons */}
        <div className="flex items-center space-x-1.5">
          <span className="text-[10px] text-[#71897D] uppercase font-mono mr-1">Jump:</span>
          <button
            type="button"
            onClick={() => handleJumpTo(0.01)}
            className="px-2 py-1 bg-[#1A2821] hover:bg-[#263D31] text-[#95ACA0] hover:text-white rounded-lg text-[10px] border border-[#2D3F36]"
          >
            Indore (km 0)
          </button>
          <button
            type="button"
            onClick={() => handleJumpTo(CHARGE_START_PROGRESS)}
            className="px-2 py-1 bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 rounded-lg text-[10px] border border-emerald-600/40 font-semibold"
          >
            ⚡ Station A (km 58)
          </button>
          <button
            type="button"
            onClick={() => handleJumpTo(0.70)}
            className="px-2 py-1 bg-[#1A2821] hover:bg-[#263D31] text-[#95ACA0] hover:text-white rounded-lg text-[10px] border border-[#2D3F36]"
          >
            Bhopal (km 192)
          </button>
        </div>

      </div>

      {/* Corridor Value Proposition Banner at bottom */}
      <div className="mt-3 grid grid-cols-3 gap-2 text-center pt-2 border-t border-[#23362C]">
        <div className="bg-[#142019] p-2 rounded-xl border border-[#203227]">
          <div className="text-[10px] text-[#7D9688]">Zero Wait Time</div>
          <div className="text-xs font-bold text-emerald-300">Bay CH-A1 Reserved</div>
        </div>
        <div className="bg-[#142019] p-2 rounded-xl border border-[#203227]">
          <div className="text-[10px] text-[#7D9688]">Reserve Safety</div>
          <div className="text-xs font-bold text-emerald-300">15.0% Guaranteed</div>
        </div>
        <div className="bg-[#142019] p-2 rounded-xl border border-[#203227]">
          <div className="text-[10px] text-[#7D9688]">Route Distance</div>
          <div className="text-xs font-bold text-emerald-300">192 km Highway</div>
        </div>
      </div>

    </div>
  );
};
