import React, { useState } from 'react';
import { Play, Pause, RotateCcw, AlertTriangle, CheckCircle, RefreshCw, Battery, Users, Zap, X } from 'lucide-react';
import { Charger } from '../types';

interface SimulationControlsProps {
  chargers: Charger[];
  running: boolean;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  onOptimize: () => void;
  onFailCharger: (chargerId: string) => void;
  onRecoverCharger: (chargerId: string) => void;
  onSocChange: (evId: string, soc: number) => void;
  onEvArrival: (evId: string) => void;
}

export const SimulationControls: React.FC<SimulationControlsProps> = ({
  chargers,
  running,
  onStart,
  onPause,
  onReset,
  onOptimize,
  onFailCharger,
  onRecoverCharger,
  onSocChange,
  onEvArrival
}) => {
  const [showFailModal, setShowFailModal] = useState(false);
  const [showSocModal, setShowSocModal] = useState(false);
  const [selectedEvId, setSelectedEvId] = useState('EV-05');
  const [newSoc, setNewSoc] = useState(12);

  return (
    <div className="bg-white border border-[#B1D3B9]/60 rounded-lg p-4">
      <div className="flex items-center justify-between border-b border-[#E6F2DD] pb-3 mb-3">
        <h3 className="text-xs font-bold tracking-wider uppercase text-[#2D3A35] flex items-center gap-2">
          <Zap className="w-3.5 h-3.5 text-[#659287]" />
          Simulation & Failure Injection
        </h3>
        <span className="text-[10px] text-[#6B7E76]">
          Deterministic Testing
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {/* Optimize */}
        <button
          onClick={onOptimize}
          className="flex items-center space-x-1.5 bg-[#659287] hover:bg-[#88BDA4] text-white font-bold px-3 py-1.5 rounded-md text-xs transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Optimize</span>
        </button>

        {running ? (
          <button
            onClick={onPause}
            className="flex items-center space-x-1.5 bg-white hover:bg-amber-50 text-amber-600 border border-amber-300 font-semibold px-3 py-1.5 rounded-md text-xs transition-colors"
          >
            <Pause className="w-3.5 h-3.5" />
            <span>Pause</span>
          </button>
        ) : (
          <button
            onClick={onStart}
            className="flex items-center space-x-1.5 bg-white hover:bg-[#E6F2DD] text-[#659287] border border-[#B1D3B9] font-semibold px-3 py-1.5 rounded-md text-xs transition-colors"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Start</span>
          </button>
        )}

        <button
          onClick={onReset}
          className="flex items-center space-x-1.5 bg-white hover:bg-gray-50 text-[#6B7E76] border border-gray-200 font-semibold px-3 py-1.5 rounded-md text-xs transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>

        <div className="h-5 w-px bg-[#B1D3B9] hidden md:block"></div>

        {/* Failure Injection */}
        <button
          onClick={() => setShowFailModal(true)}
          className="flex items-center space-x-1.5 bg-white hover:bg-red-50 text-red-600 border border-red-200 font-semibold px-3 py-1.5 rounded-md text-xs transition-colors"
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>Charger Failure</span>
        </button>

        {chargers.some((c) => c.status === 'OFFLINE') && (
          <div className="flex items-center space-x-1">
            {chargers
              .filter((c) => c.status === 'OFFLINE')
              .map((c) => (
                <button
                  key={c.id}
                  onClick={() => onRecoverCharger(c.id)}
                  className="flex items-center space-x-1 bg-white hover:bg-[#E6F2DD] text-[#659287] border border-[#B1D3B9] font-semibold px-2.5 py-1.5 rounded-md text-xs transition-colors"
                >
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>Recover {c.id}</span>
                </button>
              ))}
          </div>
        )}

        <button
          onClick={() => setShowSocModal(true)}
          className="flex items-center space-x-1.5 bg-white hover:bg-gray-50 text-[#6B7E76] border border-gray-200 font-semibold px-3 py-1.5 rounded-md text-xs transition-colors"
        >
          <Battery className="w-3.5 h-3.5" />
          <span>SOC Drop</span>
        </button>

        <button
          onClick={() => onEvArrival('EV-05')}
          className="flex items-center space-x-1.5 bg-white hover:bg-gray-50 text-[#6B7E76] border border-gray-200 font-semibold px-3 py-1.5 rounded-md text-xs transition-colors"
        >
          <Users className="w-3.5 h-3.5" />
          <span>EV Arrival</span>
        </button>
      </div>

      {/* Failure Modal */}
      {showFailModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
          <div className="bg-white border border-red-200 rounded-lg p-5 max-w-md w-full space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center space-x-2 text-red-600 font-bold text-sm">
                <AlertTriangle className="w-4 h-4" />
                <span>Simulate Charger Failure</span>
              </div>
              <button onClick={() => setShowFailModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[#6B7E76] leading-relaxed">
              Select a charger to simulate an outage. The coordination engine will automatically reassign displaced vehicles.
            </p>

            <div className="grid grid-cols-2 gap-2">
              {chargers.map((ch) => {
                const isOff = ch.status === 'OFFLINE';
                return (
                  <button
                    key={ch.id}
                    disabled={isOff}
                    onClick={() => {
                      onFailCharger(ch.id);
                      setShowFailModal(false);
                    }}
                    className={`p-3 rounded-md border text-left transition-colors ${
                      isOff
                        ? 'opacity-40 bg-gray-50 border-gray-200 cursor-not-allowed'
                        : 'bg-white hover:border-red-300 hover:bg-red-50 border-gray-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-[#2D3A35] font-mono">{ch.id}</span>
                      <span className="text-[10px] text-[#6B7E76] font-semibold">{ch.station_id}</span>
                    </div>
                    <div className="mt-1.5 text-xs">
                      <span className={ch.status === 'CHARGING' ? 'text-blue-600 font-bold' : 'text-[#659287] font-bold'}>
                        {ch.status}
                      </span>
                      {ch.current_ev_id && (
                        <div className="text-[10px] text-[#6B7E76]">With {ch.current_ev_id}</div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end pt-1">
              <button
                onClick={() => setShowFailModal(false)}
                className="text-xs text-[#6B7E76] hover:text-[#2D3A35] px-3 py-1.5"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SOC Change Modal */}
      {showSocModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
          <div className="bg-white border border-gray-200 rounded-lg p-5 max-w-sm w-full space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center space-x-2 text-[#659287] font-bold text-sm">
                <Battery className="w-4 h-4" />
                <span>Simulate SOC Drop</span>
              </div>
              <button onClick={() => setShowSocModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-[#6B7E76] block mb-1">Select EV</label>
                <select
                  value={selectedEvId}
                  onChange={(e) => setSelectedEvId(e.target.value)}
                  className="w-full bg-[#F7FAF5] border border-[#B1D3B9] rounded-md p-2 text-[#2D3A35] font-mono"
                >
                  <option value="EV-01">EV-01 (Tata Nexon EV)</option>
                  <option value="EV-02">EV-02 (MG ZS EV)</option>
                  <option value="EV-03">EV-03 (Tata Punch EV)</option>
                  <option value="EV-04">EV-04 (Mahindra XUV400)</option>
                  <option value="EV-05">EV-05 (Tata Nexon EV)</option>
                </select>
              </div>

              <div>
                <label className="text-[#6B7E76] block mb-1">New SOC: {newSoc}%</label>
                <input
                  type="range"
                  min="5"
                  max="90"
                  value={newSoc}
                  onChange={(e) => setNewSoc(Number(e.target.value))}
                  className="w-full accent-[#659287]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                onClick={() => setShowSocModal(false)}
                className="text-xs text-[#6B7E76] hover:text-[#2D3A35] px-3 py-1.5"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onSocChange(selectedEvId, newSoc);
                  setShowSocModal(false);
                }}
                className="text-xs bg-[#659287] hover:bg-[#88BDA4] text-white font-bold px-3 py-1.5 rounded-md transition-colors"
              >
                Apply & Re-optimize
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
