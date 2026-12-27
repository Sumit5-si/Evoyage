import React from 'react';
import { HelpCircle, ArrowRight, BatteryCharging, Clock, Gauge, Calendar } from 'lucide-react';
import { EV, Assignment, Station } from '../types';

interface DecisionExplanationProps {
  ev: EV | null;
  assignment: Assignment | null;
  station: Station | null;
}

export const DecisionExplanation: React.FC<DecisionExplanationProps> = ({
  ev,
  assignment,
  station
}) => {
  if (!ev || !assignment) {
    return (
      <div className="bg-white border border-[#B1D3B9]/60 rounded-lg p-6 text-center text-[#6B7E76]">
        <HelpCircle className="w-7 h-7 mx-auto text-[#B1D3B9] mb-2" />
        <p className="font-semibold text-sm text-[#2D3A35]">No Vehicle Selected</p>
        <p className="text-xs text-[#6B7E76] mt-1">
          Select any EV from the map or table to inspect decision logic.
        </p>
      </div>
    );
  }

  const factors = assignment.explanation_factors || [];

  return (
    <div className="bg-white border border-[#B1D3B9]/60 rounded-lg p-4 space-y-3">
      {/* Title */}
      <div className="flex items-start justify-between border-b border-[#E6F2DD] pb-2.5">
        <div>
          <div className="flex items-center space-x-2">
            <h3 className="text-xs font-bold tracking-wider uppercase text-[#2D3A35] flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5 text-[#659287]" />
              Why This Decision?
            </h3>
            <span className="text-[10px] bg-[#E6F2DD] text-[#659287] font-bold px-1.5 py-0.5 rounded border border-[#B1D3B9]">
              Score: {assignment.score.toFixed(2)}
            </span>
          </div>
          <div className="flex items-center space-x-2 mt-1 text-sm font-bold text-[#2D3A35]">
            <span className="text-[#659287]">{ev.id}</span>
            <span className="text-xs text-[#6B7E76] font-normal">({ev.vehicle_model})</span>
            <ArrowRight className="w-3 h-3 text-[#B1D3B9]" />
            <span className="text-[#88BDA4]">{station?.name || assignment.station_id}</span>
            <ArrowRight className="w-3 h-3 text-[#B1D3B9]" />
            <span className="font-mono text-[#659287]">{assignment.charger_id || 'Queued'}</span>
          </div>
        </div>

        <div className="text-right">
          <span className="text-[10px] font-semibold text-[#6B7E76] block">Status</span>
          <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
            {assignment.status}
          </span>
        </div>
      </div>

      {/* Factor Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <div className="bg-[#F7FAF5] border border-[#B1D3B9]/40 rounded-md p-2">
          <div className="text-[10px] text-[#6B7E76] uppercase font-bold flex items-center gap-1">
            <BatteryCharging className="w-3 h-3 text-[#659287]" />
            SOC
          </div>
          <div className="text-base font-bold text-[#2D3A35] mt-0.5">{ev.soc_percent}%</div>
          <div className="text-[10px] text-[#6B7E76]">Cap: {ev.battery_capacity_kwh} kWh</div>
        </div>

        <div className="bg-[#F7FAF5] border border-[#B1D3B9]/40 rounded-md p-2">
          <div className="text-[10px] text-[#6B7E76] uppercase font-bold flex items-center gap-1">
            <Clock className="w-3 h-3 text-[#659287]" />
            Wait
          </div>
          <div className="text-base font-bold text-[#2D3A35] mt-0.5">{assignment.estimated_wait_minutes} min</div>
          <div className="text-[10px] text-[#6B7E76]">Queue #{assignment.queue_position}</div>
        </div>

        <div className="bg-[#F7FAF5] border border-[#B1D3B9]/40 rounded-md p-2">
          <div className="text-[10px] text-[#6B7E76] uppercase font-bold flex items-center gap-1">
            <Gauge className="w-3 h-3 text-[#88BDA4]" />
            Charge
          </div>
          <div className="text-base font-bold text-[#2D3A35] mt-0.5">~{assignment.estimated_charging_duration_minutes} min</div>
          <div className="text-[10px] text-[#6B7E76]">Target: {ev.target_soc_percent}%</div>
        </div>

        <div className="bg-[#F7FAF5] border border-[#B1D3B9]/40 rounded-md p-2">
          <div className="text-[10px] text-[#6B7E76] uppercase font-bold flex items-center gap-1">
            <Calendar className="w-3 h-3 text-amber-500" />
            Deadline
          </div>
          <div className="text-base font-bold text-[#2D3A35] mt-0.5">{ev.departure_deadline}</div>
          <div className="text-[10px] text-[#6B7E76]">Arrival: {ev.arrival_time}</div>
        </div>
      </div>

      {/* Factor Chips */}
      {factors.length > 0 && (
        <div className="space-y-1.5">
          <div className="text-[10px] font-bold text-[#6B7E76] uppercase tracking-wider">
            Decision Factors
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {factors.map((f, idx) => {
              const isPositive = f.impact === 'POSITIVE';
              const isHigh = f.impact === 'HIGH';
              const isNegative = f.impact === 'NEGATIVE';

              const badgeColor = isPositive
                ? 'text-[#659287] border-[#B1D3B9] bg-[#E6F2DD]'
                : isHigh
                ? 'text-red-600 border-red-200 bg-red-50'
                : isNegative
                ? 'text-amber-600 border-amber-200 bg-amber-50'
                : 'text-blue-600 border-blue-200 bg-blue-50';

              return (
                <div
                  key={idx}
                  className="flex items-center justify-between bg-[#F7FAF5] border border-[#E6F2DD] px-2 py-1 rounded-md text-xs"
                >
                  <span className="text-[#6B7E76]">{f.name}:</span>
                  <div className="flex items-center space-x-1">
                    <span className="font-mono font-bold text-[#2D3A35]">{f.value}</span>
                    <span className={`text-[9px] font-bold px-1 py-0.5 rounded border ${badgeColor}`}>
                      {f.impact}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Rationale */}
      <div className="bg-[#F7FAF5] border border-[#B1D3B9]/40 rounded-md p-2.5 text-xs leading-relaxed text-[#3D4F48]">
        <div className="text-[#659287] font-bold text-[10px] uppercase tracking-wider mb-1">
          Rationale
        </div>
        <p className="text-[#3D4F48]">
          {assignment.explanation_summary ||
            'Vehicle coordinated to achieve lowest fleet delay while satisfying departure deadlines.'}
        </p>
      </div>
    </div>
  );
};
