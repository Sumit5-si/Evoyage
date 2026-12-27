import React from 'react';
import { Zap, AlertOctagon, CheckCircle2, Users, ArrowRight } from 'lucide-react';
import { Station, Charger, Assignment } from '../types';

interface StationsOverviewProps {
  stations: Station[];
  chargers: Charger[];
  assignments: Assignment[];
  queues: Record<string, string[]>;
  onFailCharger: (chargerId: string) => void;
  onRecoverCharger: (chargerId: string) => void;
  onSelectEV: (evId: string) => void;
}

export const StationsOverview: React.FC<StationsOverviewProps> = ({
  stations,
  chargers,
  assignments,
  queues,
  onFailCharger,
  onRecoverCharger,
  onSelectEV
}) => {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-bold tracking-wider uppercase text-[#2D3A35] flex items-center gap-2">
          <Zap className="w-3.5 h-3.5 text-[#659287]" />
          Charging Station Hubs
        </h2>
        <span className="text-[10px] text-[#6B7E76] bg-[#F7FAF5] px-2 py-0.5 rounded border border-[#B1D3B9]/60">
          4 Fast Bays (CCS2)
        </span>
      </div>

      <div className="space-y-3">
        {stations.map((st) => {
          const stChargers = chargers.filter((c) => c.station_id === st.id);
          const stQueue = queues[st.id] || [];
          const powerPercent = Math.min(100, Math.round((st.current_power_load_kw / st.site_power_limit_kw) * 100));

          return (
            <div
              key={st.id}
              className="bg-white border border-[#B1D3B9]/60 rounded-lg p-3.5 hover:border-[#88BDA4] transition-colors"
            >
              {/* Station Header */}
              <div className="flex items-start justify-between border-b border-[#E6F2DD] pb-2.5 mb-2.5">
                <div>
                  <div className="flex items-center space-x-2">
                    <h3 className="font-bold text-[#2D3A35] text-sm">{st.name}</h3>
                    <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-[#E6F2DD] text-[#659287] border border-[#B1D3B9]">
                      {st.status}
                    </span>
                    <span className="text-[10px] text-[#6B7E76] font-mono">({st.id})</span>
                  </div>
                  <div className="text-[11px] text-[#6B7E76] mt-0.5">
                    {st.charging_points} Charging Points
                  </div>
                </div>

                {/* Power Gauge */}
                <div className="text-right">
                  <div className="text-[11px] font-semibold text-[#2D3A35]">
                    {st.current_power_load_kw} / {st.site_power_limit_kw} kW
                  </div>
                  <div className="w-24 h-1.5 bg-[#E6F2DD] rounded-full overflow-hidden mt-1">
                    <div
                      className={`h-full transition-all duration-500 rounded-full ${
                        powerPercent > 80 ? 'bg-amber-500' : 'bg-[#88BDA4]'
                      }`}
                      style={{ width: `${powerPercent}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              {/* Chargers */}
              <div className="grid grid-cols-2 gap-2 mb-2.5">
                {stChargers.map((ch) => {
                  const isCharging = ch.status === 'CHARGING';
                  const isOffline = ch.status === 'OFFLINE';

                  const activeAsg = assignments.find(
                    (a) => a.charger_id === ch.id && a.queue_position === 0
                  );

                  return (
                    <div
                      key={ch.id}
                      className={`rounded-md p-2 border transition-colors ${
                        isOffline
                          ? 'bg-red-50 border-red-200'
                          : isCharging
                          ? 'bg-blue-50 border-blue-200'
                          : 'bg-[#F7FAF5] border-[#B1D3B9]/50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-[#2D3A35] flex items-center gap-1.5">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              isOffline ? 'bg-red-500' : isCharging ? 'bg-blue-500' : 'bg-[#88BDA4]'
                            }`}
                          ></span>
                          {ch.id}
                        </span>
                        <span className="text-[10px] text-[#6B7E76]">
                          {ch.max_power_kw} kW
                        </span>
                      </div>

                      <div className="mt-1.5 text-xs">
                        {isOffline ? (
                          <div className="flex items-center justify-between text-red-600">
                            <span className="font-semibold flex items-center gap-1">
                              <AlertOctagon className="w-3 h-3" /> OFFLINE
                            </span>
                            <button
                              onClick={() => onRecoverCharger(ch.id)}
                              className="text-[10px] bg-white hover:bg-red-50 border border-red-200 px-2 py-0.5 rounded text-red-600 font-semibold transition-colors"
                            >
                              Recover
                            </button>
                          </div>
                        ) : isCharging && activeAsg ? (
                          <div className="space-y-0.5">
                            <div className="flex items-center justify-between">
                              <button
                                onClick={() => onSelectEV(activeAsg.ev_id)}
                                className="font-bold text-[#659287] hover:underline flex items-center gap-1"
                              >
                                {activeAsg.ev_id}
                                <ArrowRight className="w-2.5 h-2.5" />
                              </button>
                              <span className="text-[10px] text-blue-600 font-semibold">
                                ACTIVE
                              </span>
                            </div>
                            <div className="text-[10px] text-[#6B7E76] flex justify-between">
                              <span>Duration:</span>
                              <span className="font-mono text-[#2D3A35]">
                                ~{activeAsg.estimated_charging_duration_minutes} min
                              </span>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between text-[#659287]">
                            <span className="font-semibold flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" /> AVAILABLE
                            </span>
                            <button
                              onClick={() => onFailCharger(ch.id)}
                              className="text-[10px] text-[#6B7E76] hover:text-red-500 px-1.5 py-0.5 rounded transition-colors"
                              title="Simulate failure"
                            >
                              Fail
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Queue */}
              <div className="bg-[#F7FAF5] border border-[#B1D3B9]/40 rounded-md p-2">
                <div className="flex items-center justify-between text-xs text-[#6B7E76] mb-1">
                  <span className="flex items-center gap-1 font-semibold">
                    <Users className="w-3 h-3 text-amber-500" />
                    Queue
                  </span>
                  <span className="text-[11px] font-bold text-amber-600">
                    {stQueue.length} {stQueue.length === 1 ? 'vehicle' : 'vehicles'}
                  </span>
                </div>

                {stQueue.length === 0 ? (
                  <div className="text-[10px] text-[#6B7E76] italic py-0.5">
                    No vehicles queued.
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-1 mt-0.5">
                    {stQueue.map((evId, idx) => {
                      const asg = assignments.find((a) => a.ev_id === evId);
                      return (
                        <button
                          key={evId}
                          onClick={() => onSelectEV(evId)}
                          className="flex items-center space-x-1 bg-white border border-amber-200 rounded px-2 py-0.5 text-xs text-amber-700 hover:bg-amber-50 transition-colors"
                        >
                          <span className="font-bold text-[10px]">#{idx + 1}</span>
                          <span className="font-bold">{evId}</span>
                          <span className="text-[10px] text-[#6B7E76]">
                            (~{asg?.estimated_wait_minutes || (idx + 1) * 15}m)
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
