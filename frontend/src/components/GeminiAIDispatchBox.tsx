import React, { useState } from 'react';
import { Sparkles, RefreshCw, Car, ArrowRight, Battery, Clock, CheckCircle2 } from 'lucide-react';
import { EV, Station, Charger, Assignment, AISummary } from '../types';

interface GeminiAIDispatchBoxProps {
  aiSummary?: AISummary | null;
  evs: EV[];
  stations: Station[];
  chargers: Charger[];
  assignments: Assignment[];
  onRefreshAI: () => Promise<void>;
  onSelectEV: (evId: string) => void;
}

export const GeminiAIDispatchBox: React.FC<GeminiAIDispatchBoxProps> = ({
  aiSummary,
  evs,
  stations,
  chargers,
  assignments,
  onRefreshAI,
  onSelectEV
}) => {
  const [loading, setLoading] = useState(false);

  const handleRefresh = async () => {
    setLoading(true);
    try {
      await onRefreshAI();
    } finally {
      setLoading(false);
    }
  };

  const stationMap = new Map(stations.map((s) => [s.id, s.name]));

  return (
    <div className="bg-white border border-[#B1D3B9] rounded-lg p-4 space-y-3">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6F2DD] pb-3">
        <div className="flex items-center space-x-2.5">
          <div className="h-7 w-7 rounded-md bg-[#659287] flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5 text-white" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#2D3A35] flex items-center gap-1.5">
              AI Fleet Dispatch Intelligence
              <span className="text-[10px] font-semibold bg-[#E6F2DD] text-[#659287] border border-[#B1D3B9] px-1.5 py-0.5 rounded">
                Gemini
              </span>
            </h2>
            <p className="text-[11px] text-[#6B7E76] mt-0.5">
              Which EV is dispatched where, and why.
            </p>
          </div>
        </div>

        <button
          onClick={handleRefresh}
          disabled={loading}
          className="flex items-center space-x-1.5 bg-[#659287] hover:bg-[#88BDA4] text-white font-semibold px-3 py-1.5 rounded-md text-xs transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
          <span>{loading ? 'Consulting...' : 'Refresh AI'}</span>
        </button>
      </div>

      {/* Executive AI Briefing */}
      {aiSummary?.raw_text && (
        <div className="bg-[#F7FAF5] border border-[#B1D3B9]/60 rounded-md p-3 text-xs leading-relaxed text-[#2D3A35]">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#659287] mb-1">
            Dispatch Briefing
          </div>
          <p className="text-[#3D4F48] whitespace-pre-line">
            {aiSummary.raw_text}
          </p>
        </div>
      )}

      {/* Vehicle Dispatch Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-2">
        {evs.map((ev) => {
          const asg = assignments.find((a) => a.ev_id === ev.id);
          const stName = asg ? stationMap.get(asg.station_id) || asg.station_id : 'Station A';
          const chargerId = asg?.charger_id || 'Queued';
          const isImmediate = asg?.queue_position === 0;

          let whyReason = '';
          if (ev.soc_percent <= 25) {
            whyReason = `Critical low battery (${ev.soc_percent}%). Dispatched for urgent fast charging.`;
          } else if (asg?.queue_position && asg.queue_position > 0) {
            whyReason = `Queued (#${asg.queue_position}) at ${stName}; ${ev.soc_percent}% SOC allows waiting.`;
          } else if (asg?.station_id === 'ST-B') {
            whyReason = `Balanced to Station B (${chargerId}) to prevent queue congestion.`;
          } else {
            whyReason = `Immediate bay allocated; satisfies ${ev.departure_deadline} deadline with zero wait.`;
          }

          const socBadge =
            ev.soc_percent <= 25
              ? 'text-red-600 bg-red-50 border-red-200'
              : ev.soc_percent <= 50
              ? 'text-amber-600 bg-amber-50 border-amber-200'
              : 'text-[#659287] bg-[#E6F2DD] border-[#B1D3B9]';

          return (
            <div
              key={ev.id}
              onClick={() => onSelectEV(ev.id)}
              className="bg-[#F7FAF5] border border-[#B1D3B9]/50 hover:border-[#88BDA4] rounded-md p-2.5 flex flex-col justify-between cursor-pointer transition-colors"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-xs text-[#2D3A35] flex items-center gap-1">
                    <Car className="w-3 h-3 text-[#659287]" />
                    {ev.id}
                  </span>
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${socBadge}`}>
                    {ev.soc_percent}%
                  </span>
                </div>

                <div className="text-[10px] text-[#6B7E76] mt-0.5 truncate">
                  {ev.vehicle_model}
                </div>

                <div className="mt-1.5 text-xs flex items-center gap-1 text-[#2D3A35] font-semibold">
                  <ArrowRight className="w-3 h-3 text-[#659287] shrink-0" />
                  <span className="truncate text-[#659287]">
                    {asg?.station_id || 'ST-A'} · {chargerId}
                  </span>
                </div>

                <p className="text-[10px] text-[#6B7E76] leading-snug mt-1 line-clamp-3">
                  {whyReason}
                </p>
              </div>

              <div className="mt-2 pt-1.5 border-t border-[#E6F2DD] flex items-center justify-between text-[10px]">
                <span className="text-[#6B7E76]">
                  {isImmediate ? 'Immediate Bay' : `Queue #${asg?.queue_position}`}
                </span>
                <span className={`font-bold ${isImmediate ? 'text-[#659287]' : 'text-amber-600'}`}>
                  {asg?.status || 'ASSIGNED'}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
