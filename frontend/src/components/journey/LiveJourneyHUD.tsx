import React from 'react';
import { Navigation, Clock, BatteryCharging, AlertTriangle, ShieldCheck } from 'lucide-react';
import { ConsumerTrip } from '../../types';

interface LiveJourneyHUDProps {
  trip: ConsumerTrip;
  onOpenWhyEVoyage: () => void;
}

export const LiveJourneyHUD: React.FC<LiveJourneyHUDProps> = ({ trip, onOpenWhyEVoyage }) => {
  const plan = trip.current_plan;
  const nextStop = plan.next_charging_stop;
  const risk = trip.risk;

  const riskBadgeColor =
    risk.level === 'CRITICAL'
      ? 'bg-red-50 text-red-700 border-red-200'
      : risk.level === 'HIGH'
      ? 'bg-amber-50 text-amber-800 border-amber-300'
      : risk.level === 'MODERATE'
      ? 'bg-[#E6F2DD] text-[#659287] border-[#B1D3B9]'
      : 'bg-emerald-50 text-emerald-700 border-emerald-200';

  return (
    <div className="w-full bg-white/95 backdrop-blur-md border border-[#B1D3B9] rounded-2xl shadow-md p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
      {/* Route & Progress */}
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 rounded-xl bg-[#659287]/15 text-[#659287] flex items-center justify-center font-bold">
          <Navigation className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center space-x-2">
            <h2 className="text-sm font-bold text-[#1F2925]">
              {plan.origin} → {plan.destination}
            </h2>
            <span className="px-2 py-0.5 text-[10px] font-semibold bg-[#E6F2DD] text-[#659287] rounded border border-[#B1D3B9]">
              {trip.status}
            </span>
          </div>
          <div className="text-[11px] text-[#6B7E76] flex items-center space-x-3 mt-0.5">
            <span>Progress: {trip.corridor_progress.progress_km} / {trip.corridor_progress.total_km} km</span>
            <span>•</span>
            <span className="flex items-center space-x-1">
              <Clock className="w-3 h-3" />
              <span>Next: {nextStop.station_name.split('(')[0]}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Plan Risk Badge & Why EVoyage Trigger */}
      <div className="flex items-center space-x-3">
        {/* Risk Badge */}
        <div className={`px-3 py-1.5 rounded-xl border text-xs flex items-center space-x-2 ${riskBadgeColor}`}>
          {risk.level === 'HIGH' || risk.level === 'CRITICAL' ? (
            <AlertTriangle className="w-4 h-4 flex-shrink-0 animate-pulse" />
          ) : (
            <ShieldCheck className="w-4 h-4 flex-shrink-0" />
          )}
          <div>
            <div className="font-bold text-[11px] uppercase tracking-wide leading-none">
              Plan Risk: {risk.level} ({risk.score}/100)
            </div>
            <div className="text-[10px] opacity-80 mt-0.5">
              {risk.level === 'LOW' ? 'Corridor parameters optimal' : 'Dynamic variance detected'}
            </div>
          </div>
        </div>

        {/* Explainable AI Button */}
        <button
          onClick={onOpenWhyEVoyage}
          className="px-3 py-1.5 bg-white border border-[#659287] hover:bg-[#E6F2DD] text-[#659287] text-xs font-semibold rounded-xl transition-colors shadow-sm flex items-center space-x-1"
        >
          <span>Why EVoyage?</span>
        </button>
      </div>
    </div>
  );
};
