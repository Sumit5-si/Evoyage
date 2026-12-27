import React from 'react';
import { Zap, Clock, AlertTriangle, CheckCircle, Navigation, Shield, Users } from 'lucide-react';
import { Station, Charger, Assignment, ConsumerTrip } from '../../types';

interface LiveStationsPanelProps {
  trip: ConsumerTrip | null;
  stations: Station[];
  chargers: Charger[];
  assignments: Assignment[];
  queues: Record<string, string[]>;
}

export const LiveStationsPanel: React.FC<LiveStationsPanelProps> = ({
  trip,
  stations,
  chargers,
  assignments,
  queues
}) => {
  const plannedStationId = trip?.demo_state?.planned_station || 'ST-A';

  // Ensure default fallback stations if state stations is empty
  const displayStations = stations.length > 0 ? stations : [
    {
      id: 'ST-A',
      name: 'EVoyage Station A (Dewas Bypass)',
      location: 'NH46 Highway km 58',
      charging_points: 4,
      site_power_limit_kw: 300,
      current_power_load_kw: 210,
      status: 'ONLINE' as const,
      created_at: new Date().toISOString()
    },
    {
      id: 'ST-B',
      name: 'EVoyage Station B (Ashta Corridor)',
      location: 'NH46 Highway km 128',
      charging_points: 4,
      site_power_limit_kw: 350,
      current_power_load_kw: 60,
      status: 'ONLINE' as const,
      created_at: new Date().toISOString()
    }
  ];

  return (
    <div className="bg-white/95 backdrop-blur-md border border-[#B1D3B9] rounded-2xl shadow-sm p-4 space-y-3">
      {/* Panel Header */}
      <div className="flex items-center justify-between border-b border-[#E6F2DD] pb-2">
        <div className="flex items-center space-x-2">
          <Zap className="w-4 h-4 text-[#659287]" />
          <h3 className="font-bold text-xs uppercase tracking-wider text-[#1F2925]">
            Highway Corridor Charging Hubs
          </h3>
        </div>
        <span className="text-[10px] font-semibold text-[#659287] bg-[#E6F2DD] px-2 py-0.5 rounded-full border border-[#B1D3B9]">
          Live AI Coordination
        </span>
      </div>

      {/* Stations List */}
      <div className="space-y-3">
        {displayStations.map((st) => {
          const isTarget = st.id === plannedStationId;
          const stChargers = chargers.filter((c) => c.station_id === st.id);
          const queueList = queues[st.id] || (st.id === 'ST-A' && (trip?.risk?.level === 'HIGH' || trip?.risk?.level === 'CRITICAL') ? ['EV-04', 'EV-05'] : []);
          const isCrowded = queueList.length > 0;

          return (
            <div
              key={st.id}
              className={`rounded-xl p-3 border transition-all ${
                isTarget
                  ? 'bg-[#F7FAF5] border-[#659287] ring-1 ring-[#659287]/30 shadow-xs'
                  : 'bg-white border-[#B1D3B9]/70 hover:border-[#88BDA4]'
              }`}
            >
              {/* Station Card Header */}
              <div className="flex items-start justify-between mb-2">
                <div>
                  <div className="flex items-center space-x-1.5">
                    <span className="font-bold text-xs text-[#1F2925]">{st.name}</span>
                    {isTarget && (
                      <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-[#659287] text-white">
                        Planned Stop
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-[#6B7E76] flex items-center space-x-2 mt-0.5">
                    <span>{st.id === 'ST-A' ? 'NH46 km 58' : 'NH46 km 128'}</span>
                    <span>•</span>
                    <span>{st.charging_points || 4} Fast Bays</span>
                  </div>
                </div>

                {/* Queue Badge */}
                <div>
                  {isCrowded ? (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300 flex items-center space-x-1">
                      <Clock className="w-3 h-3 text-amber-600" />
                      <span>{queueList.length} queued</span>
                    </span>
                  ) : (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center space-x-1">
                      <CheckCircle className="w-3 h-3 text-emerald-600" />
                      <span>0 queued (No wait)</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Bay Statuses Grid */}
              <div className="grid grid-cols-4 gap-1.5 pt-1.5 border-t border-[#E6F2DD]">
                {(stChargers.length > 0 ? stChargers : [
                  { id: `${st.id}-1`, max_power_kw: 120, status: st.id === 'ST-A' ? 'CHARGING' : 'AVAILABLE' },
                  { id: `${st.id}-2`, max_power_kw: 120, status: st.id === 'ST-A' ? 'CHARGING' : 'AVAILABLE' },
                  { id: `${st.id}-3`, max_power_kw: 60, status: isTarget ? 'RESERVED' : 'AVAILABLE' },
                  { id: `${st.id}-4`, max_power_kw: 60, status: 'AVAILABLE' }
                ]).map((ch) => {
                  const isChg = ch.status === 'CHARGING';
                  const isOff = ch.status === 'OFFLINE';
                  const isRes = isTarget && (ch.status === 'RESERVED' || ch.id.includes('3'));

                  return (
                    <div
                      key={ch.id}
                      className={`p-1.5 rounded-lg border text-center transition-all ${
                        isOff
                          ? 'bg-red-50 border-red-200 text-red-700'
                          : isChg
                          ? 'bg-blue-50 border-blue-200 text-blue-800'
                          : isRes
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                          : 'bg-white border-[#B1D3B9]/60 text-[#2D3A35]'
                      }`}
                    >
                      <div className="text-[10px] font-mono font-bold leading-tight">
                        {ch.id.replace('CH-', '')}
                      </div>
                      <div className="text-[9px] text-[#6B7E76] font-medium leading-tight">
                        {ch.max_power_kw}kW
                      </div>
                      <div className="text-[8px] font-bold uppercase mt-0.5">
                        {isOff ? 'OFF' : isChg ? 'BUSY' : isRes ? 'LOCK' : 'OPEN'}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Guaranteed Reservation Pill for Target Station */}
              {isTarget && (
                <div className="mt-2 text-[10px] text-[#659287] bg-white rounded-lg px-2 py-1 border border-[#B1D3B9] flex items-center justify-between">
                  <span className="flex items-center space-x-1 font-semibold">
                    <Shield className="w-3 h-3 text-[#659287]" />
                    <span>Active Slot Lock: Bay CH-A3 (60 kW)</span>
                  </span>
                  <span className="text-[#6B7E76]">ETA: ~{trip?.current_plan?.next_charging_stop?.eta_minutes || 28}m</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
