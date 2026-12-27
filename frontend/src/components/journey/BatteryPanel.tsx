import React from 'react';
import { Battery, Zap, Shield, AlertTriangle } from 'lucide-react';
import { ConsumerTrip } from '../../types';

interface BatteryPanelProps {
  trip: ConsumerTrip;
}

export const BatteryPanel: React.FC<BatteryPanelProps> = ({ trip }) => {
  const vehicle = trip.vehicle;
  const currentSoc = vehicle.current_soc_percent;
  const plan = trip.current_plan;
  const arrivalSoc = plan.station_arrival_soc;
  const reserveThreshold = 15.0;

  const isLowReserve = currentSoc < 20.0 || (trip.risk.worst_case_arrival_soc < reserveThreshold);

  return (
    <div className="bg-white/95 backdrop-blur-md border border-[#B1D3B9] rounded-2xl p-4 shadow-md space-y-3">
      {/* Title */}
      <div className="flex justify-between items-center border-b border-[#E6F2DD] pb-2">
        <div className="flex items-center space-x-2">
          <Battery className={`w-4 h-4 ${isLowReserve ? 'text-amber-600' : 'text-[#659287]'}`} />
          <span className="text-xs font-bold text-[#1F2925] uppercase tracking-wider">BATTERY TELEMETRY</span>
        </div>
        <span className={`px-2 py-0.5 text-[10px] font-bold rounded ${
          isLowReserve ? 'bg-amber-100 text-amber-800' : 'bg-[#E6F2DD] text-[#659287]'
        }`}>
          {isLowReserve ? 'Tight Reserve' : 'Healthy'}
        </span>
      </div>

      {/* Main SOC & Range */}
      <div className="flex items-baseline justify-between">
        <div>
          <div className="text-3xl font-extrabold text-[#1F2925] tracking-tight">{currentSoc}%</div>
          <div className="text-[11px] text-[#6B7E76]">{vehicle.model} ({vehicle.battery_capacity_kwh} kWh)</div>
        </div>
        <div className="text-right">
          <div className="text-base font-bold text-[#659287]">{vehicle.estimated_range_km} km</div>
          <div className="text-[10px] text-[#6B7E76]">Estimated Range</div>
        </div>
      </div>

      {/* Progress Bar with 15% Reserve Marker */}
      <div className="space-y-1">
        <div className="relative w-full bg-gray-200 rounded-full h-3 overflow-hidden">
          {/* Active Battery Fill */}
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              isLowReserve ? 'bg-amber-500' : 'bg-[#659287]'
            }`}
            style={{ width: `${Math.min(100, Math.max(5, currentSoc))}%` }}
          />

          {/* 15% Safety Reserve Marker Line */}
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-10"
            style={{ left: '15%' }}
            title="15% Minimum Safety Reserve"
          />
        </div>

        <div className="flex justify-between text-[10px] text-[#6B7E76]">
          <span className="text-red-600 font-semibold">15% Min Reserve</span>
          <span>Target: {vehicle.target_soc_percent}%</span>
          <span>100%</span>
        </div>
      </div>

      {/* Projected Arrival & Safety Margin */}
      <div className="grid grid-cols-2 gap-2 text-xs pt-1 border-t border-[#E6F2DD]">
        <div className="p-2 bg-[#E6F2DD]/30 rounded-lg border border-[#B1D3B9]/50">
          <div className="text-[10px] text-[#6B7E76]">Projected at Next Bay:</div>
          <div className="font-bold text-[#1F2925]">{arrivalSoc}% SOC</div>
        </div>

        <div className="p-2 bg-[#E6F2DD]/30 rounded-lg border border-[#B1D3B9]/50">
          <div className="text-[10px] text-[#6B7E76]">Worst-case Reserve:</div>
          <div className={`font-bold ${
            trip.risk.worst_case_arrival_soc < reserveThreshold ? 'text-red-600' : 'text-emerald-700'
          }`}>
            {trip.risk.worst_case_arrival_soc}% SOC
          </div>
        </div>
      </div>
    </div>
  );
};
