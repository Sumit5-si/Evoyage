import React, { useState } from 'react';
import { Play, Pause, RotateCcw, AlertTriangle, ShieldAlert, Zap, TrendingUp, Sliders } from 'lucide-react';

interface JudgeDemoBarProps {
  isRunning: boolean;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  onSimulateTraffic: () => void;
  onSimulateQueueSurge: () => void;
  onSimulateChargerFailure: () => void;
  onSimulateChargerRecovery: () => void;
  trafficFactor: number;
  failedChargers: string[];
}

export const JudgeDemoBar: React.FC<JudgeDemoBarProps> = ({
  isRunning,
  onStart,
  onPause,
  onReset,
  onSimulateTraffic,
  onSimulateQueueSurge,
  onSimulateChargerFailure,
  onSimulateChargerRecovery,
  trafficFactor,
  failedChargers
}) => {
  const [collapsed, setCollapsed] = useState(false);

  const isChargerFailed = failedChargers.includes('CH-A1');

  return (
    <div className="bg-white/95 backdrop-blur-md border border-[#B1D3B9] rounded-2xl shadow-xl p-3 space-y-2">
      {/* Header */}
      <div className="flex justify-between items-center px-1">
        <div className="flex items-center space-x-1.5 text-xs font-bold text-[#1F2925]">
          <Sliders className="w-3.5 h-3.5 text-[#659287]" />
          <span>CORRIDOR SIMULATION & INCIDENT STRESS TESTING</span>
        </div>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="text-[10px] text-[#659287] hover:underline font-semibold"
        >
          {collapsed ? 'Expand Controls' : 'Minimize'}
        </button>
      </div>

      {!collapsed && (
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-[#E6F2DD]">
          {/* Simulation Clock Controls */}
          <div className="flex items-center space-x-1 border-r border-[#E6F2DD] pr-2">
            {isRunning ? (
              <button
                onClick={onPause}
                className="px-2.5 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 rounded-lg text-xs font-semibold flex items-center space-x-1"
                title="Pause simulated trip progression"
              >
                <Pause className="w-3.5 h-3.5" />
                <span>Pause</span>
              </button>
            ) : (
              <button
                onClick={onStart}
                className="px-2.5 py-1.5 bg-[#659287] hover:bg-[#52796F] text-white rounded-lg text-xs font-semibold flex items-center space-x-1 shadow-sm"
                title="Start simulated trip progression"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Play</span>
              </button>
            )}

            <button
              onClick={onReset}
              className="px-2.5 py-1.5 bg-gray-50 hover:bg-gray-100 text-[#2D3A35] border border-gray-200 rounded-lg text-xs font-medium flex items-center space-x-1"
              title="Reset deterministic corridor scenario"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>

          {/* Trigger 1: Traffic Spike */}
          <button
            onClick={onSimulateTraffic}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-all ${
              trafficFactor > 0.15
                ? 'bg-amber-100 text-amber-900 border border-amber-300 ring-1 ring-amber-400'
                : 'bg-white hover:bg-amber-50 text-[#2D3A35] border border-[#B1D3B9]'
            }`}
            title="Inject traffic congestion (+30%) along NH46"
          >
            <TrendingUp className="w-3.5 h-3.5 text-amber-600" />
            <span>Simulate Traffic (+30%)</span>
          </button>

          {/* Trigger 2: Station Queue Surge */}
          <button
            onClick={onSimulateQueueSurge}
            className="px-3 py-1.5 bg-white hover:bg-[#E6F2DD] text-[#2D3A35] border border-[#B1D3B9] rounded-lg text-xs font-semibold flex items-center space-x-1.5"
            title="Simulate queue buildup at Station A (23 min wait)"
          >
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
            <span>Station A Queue Surge</span>
          </button>

          {/* Trigger 3: Fail/Recover Charger CH-A1 */}
          {isChargerFailed ? (
            <button
              onClick={onSimulateChargerRecovery}
              className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-lg text-xs font-semibold flex items-center space-x-1.5"
              title="Recover charger CH-A1"
            >
              <Zap className="w-3.5 h-3.5 text-emerald-600" />
              <span>Recover Charger CH-A1</span>
            </button>
          ) : (
            <button
              onClick={onSimulateChargerFailure}
              className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-lg text-xs font-semibold flex items-center space-x-1.5"
              title="Fail scheduled charger CH-A1 to demonstrate automatic recovery"
            >
              <ShieldAlert className="w-3.5 h-3.5 text-red-600" />
              <span>Fail Charger (CH-A1 Offline)</span>
            </button>
          )}

          <div className="text-[10px] text-[#6B7E76] ml-auto hidden sm:block">
            Status: {trafficFactor > 0 ? `Traffic +${Math.round(trafficFactor * 100)}%` : 'Clear Corridor'}
          </div>
        </div>
      )}
    </div>
  );
};
