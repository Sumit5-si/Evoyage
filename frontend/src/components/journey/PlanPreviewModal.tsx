import React from 'react';
import { BatteryCharging, Clock, Route, ShieldCheck, ArrowRight, X } from 'lucide-react';
import { ConsumerTrip } from '../../types';

interface PlanPreviewModalProps {
  trip: ConsumerTrip;
  onConfirmStart: () => void;
  onClose: () => void;
}

export const PlanPreviewModal: React.FC<PlanPreviewModalProps> = ({
  trip,
  onConfirmStart,
  onClose
}) => {
  const plan = trip.current_plan;
  const nextStop = plan.next_charging_stop;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-[#B1D3B9] rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="bg-[#E6F2DD] px-5 py-4 border-b border-[#B1D3B9] flex justify-between items-center">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#659287]">EVoyage Coordinated Plan</div>
            <h2 className="text-base font-bold text-[#1F2925]">
              {plan.origin} → {plan.destination}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-white/70 hover:bg-white text-[#6B7E76] flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4">
          
          {/* Key Metrics Ribbon */}
          <div className="grid grid-cols-3 gap-2">
            <div className="p-2.5 bg-[#E6F2DD]/40 border border-[#B1D3B9] rounded-xl text-center">
              <div className="text-[10px] text-[#6B7E76] flex items-center justify-center space-x-1">
                <Route className="w-3 h-3 text-[#659287]" />
                <span>Distance</span>
              </div>
              <div className="text-sm font-bold text-[#1F2925] mt-0.5">{plan.total_distance_km} km</div>
            </div>

            <div className="p-2.5 bg-[#E6F2DD]/40 border border-[#B1D3B9] rounded-xl text-center">
              <div className="text-[10px] text-[#6B7E76] flex items-center justify-center space-x-1">
                <Clock className="w-3 h-3 text-[#659287]" />
                <span>Travel Time</span>
              </div>
              <div className="text-sm font-bold text-[#1F2925] mt-0.5">{plan.total_travel_time_minutes} min</div>
            </div>

            <div className="p-2.5 bg-[#E6F2DD]/40 border border-[#B1D3B9] rounded-xl text-center">
              <div className="text-[10px] text-[#6B7E76] flex items-center justify-center space-x-1">
                <BatteryCharging className="w-3 h-3 text-[#659287]" />
                <span>Current SOC</span>
              </div>
              <div className="text-sm font-bold text-[#659287] mt-0.5">{plan.current_soc}%</div>
            </div>
          </div>

          {/* Planned Charging Stop Card */}
          <div className="border border-[#B1D3B9] rounded-xl p-3.5 bg-white space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-[#1F2925] flex items-center space-x-1.5">
                <span className="w-2 h-2 rounded-full bg-[#659287]" />
                <span>Next Charging Stop</span>
              </span>
              <span className="px-2 py-0.5 text-[10px] font-semibold bg-[#E6F2DD] text-[#659287] rounded border border-[#B1D3B9]">
                1 Stop Needed
              </span>
            </div>

            <div className="text-xs space-y-1 text-[#2D3A35]">
              <div className="font-medium text-sm text-[#1F2925]">{nextStop.station_name}</div>
              <div className="text-[11px] text-[#6B7E76]">
                Distance: {nextStop.distance_km} km • ETA: {nextStop.eta_minutes} min
              </div>
              <div className="flex justify-between text-xs pt-1 border-t border-[#E6F2DD]">
                <span>Est. Charging Duration:</span>
                <span className="font-bold text-[#659287]">{nextStop.charging_duration_minutes} min (to 80%)</span>
              </div>
              <div className="flex justify-between text-xs">
                <span>Arrival SOC at Station:</span>
                <span className="font-semibold text-[#1F2925]">{plan.station_arrival_soc}%</span>
              </div>
              <div className="flex justify-between text-xs">
                <span>Safety Reserve:</span>
                <span className="font-semibold text-emerald-700">15.0% (Guaranteed)</span>
              </div>
            </div>
          </div>

          {/* Smart Coordinator Confirmation */}
          <div className="p-3 bg-[#E6F2DD]/30 border border-[#B1D3B9] rounded-xl flex items-start space-x-2 text-[11px] text-[#2D3A35]">
            <ShieldCheck className="w-4 h-4 text-[#659287] flex-shrink-0 mt-0.5" />
            <div>
              <strong className="text-[#1F2925]">Smart Coordinator Verified:</strong>
              <div>Bay CH-A1 at Station A reserved with zero double-booking lock. Queue wait is 2 mins.</div>
            </div>
          </div>

          {/* Action Button */}
          <button
            onClick={onConfirmStart}
            className="w-full py-3 text-xs font-bold text-white bg-[#659287] hover:bg-[#52796F] rounded-xl shadow-sm transition-all flex items-center justify-center space-x-1.5"
          >
            <span>START JOURNEY</span>
            <ArrowRight className="w-4 h-4" />
          </button>

        </div>
      </div>
    </div>
  );
};
