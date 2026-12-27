import React from 'react';
import { AlertTriangle, Zap, CheckCircle2, ArrowRight } from 'lucide-react';
import { AlternativePlan, PlanRisk } from '../../types';

interface AlternativeCardProps {
  alternative: AlternativePlan;
  risk: PlanRisk;
  onAcceptAlternative: (alternativeId: string) => void;
  loading?: boolean;
}

export const AlternativeCard: React.FC<AlternativeCardProps> = ({
  alternative,
  risk,
  onAcceptAlternative,
  loading = false
}) => {
  return (
    <div className="w-full bg-white/95 backdrop-blur-md border-2 border-amber-400 rounded-2xl shadow-xl p-5 space-y-4 animate-in slide-in-from-top-4 duration-300">
      
      {/* Warning Header */}
      <div className="flex items-start space-x-3">
        <div className="p-2 bg-amber-100 text-amber-800 rounded-xl">
          <AlertTriangle className="w-5 h-5 animate-pulse" />
        </div>
        <div className="flex-1">
          <div className="flex items-center space-x-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
              Risk: {risk.level} ({risk.score}/100)
            </span>
          </div>
          <h3 className="text-sm font-bold text-[#1F2925] mt-1">PLAN UPDATE RECOMMENDED</h3>
          <p className="text-xs text-[#6B7E76]">
            Your current charging plan via Station A is becoming unreliable.
          </p>
        </div>
      </div>

      {/* Why Bullet Points */}
      <div className="p-3 bg-amber-50/60 rounded-xl border border-amber-200 text-xs space-y-1.5 text-[#2D3A35]">
        <div className="font-semibold text-amber-900 text-[11px]">Why is replanning advised?</div>
        {risk.factors.length > 0 ? (
          risk.factors.map((f, idx) => (
            <div key={idx} className="flex items-start space-x-1.5">
              <span className="text-amber-700 font-bold">•</span>
              <span>{f.description}</span>
            </div>
          ))
        ) : (
          <>
            <div className="flex items-start space-x-1.5">
              <span className="text-amber-700 font-bold">•</span>
              <span>Corridor traffic delay compounded auxiliary energy draw</span>
            </div>
            <div className="flex items-start space-x-1.5">
              <span className="text-amber-700 font-bold">•</span>
              <span>Station A predicted wait surged to 23 mins</span>
            </div>
          </>
        )}
      </div>

      {/* Recommended Alternative Box */}
      <div className="border border-[#B1D3B9] rounded-xl p-3.5 bg-[#E6F2DD]/30 space-y-2.5">
        <div className="flex justify-between items-center text-xs">
          <span className="font-bold text-[#659287] uppercase tracking-wide text-[10px]">
            RECOMMENDED ALTERNATIVE
          </span>
          <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-100 text-emerald-800 rounded">
            Risk: LOW (22/100)
          </span>
        </div>

        <div>
          <h4 className="text-sm font-bold text-[#1F2925]">{alternative.station_name}</h4>
          <p className="text-[11px] text-[#6B7E76]">{alternative.route_name}</p>
        </div>

        {/* Metrics Comparison Grid */}
        <div className="grid grid-cols-3 gap-2 text-xs pt-1">
          <div className="p-2 bg-white rounded-lg border border-[#B1D3B9] text-center">
            <div className="text-[10px] text-[#6B7E76]">Extra Travel</div>
            <div className="font-bold text-[#1F2925]">+{alternative.additional_travel_time_minutes} min</div>
          </div>
          <div className="p-2 bg-white rounded-lg border border-[#B1D3B9] text-center">
            <div className="text-[10px] text-[#6B7E76]">Bay Queue</div>
            <div className="font-bold text-emerald-700">{alternative.predicted_wait_minutes} min wait</div>
          </div>
          <div className="p-2 bg-white rounded-lg border border-[#B1D3B9] text-center">
            <div className="text-[10px] text-[#6B7E76]">Safety Reserve</div>
            <div className="font-bold text-emerald-700">{alternative.reserve_soc}% SOC</div>
          </div>
        </div>

        <div className="text-[11px] text-[#2D3A35] bg-white p-2 rounded-lg border border-[#B1D3B9]/60">
          <span className="font-semibold text-[#659287]">Advantage: </span>
          <span>{alternative.reason}</span>
        </div>
      </div>

      {/* CTA Button */}
      <button
        onClick={() => onAcceptAlternative(alternative.alternative_id)}
        disabled={loading}
        className="w-full py-2.5 text-xs font-bold text-white bg-[#659287] hover:bg-[#52796F] rounded-xl shadow-md transition-all flex items-center justify-center space-x-2"
      >
        <CheckCircle2 className="w-4 h-4" />
        <span>{loading ? 'Confirming with Reservation Manager...' : 'USE ALTERNATIVE (SWITCH TO STATION B)'}</span>
      </button>

    </div>
  );
};
