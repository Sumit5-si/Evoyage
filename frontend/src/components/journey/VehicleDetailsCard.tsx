import React from 'react';
import { BatteryCharging, Shield, Zap, Gauge, Sliders, CheckCircle2, AlertTriangle, Car, Cpu } from 'lucide-react';
import { VehicleProfile } from '../../types';

interface VehicleDetailsCardProps {
  vehicle: VehicleProfile | null;
  currentSoc?: number;
  onEditVehicle?: () => void;
  vehicles?: VehicleProfile[];
  onSelectVehicle?: (id: string) => void;
}

export const VehicleDetailsCard: React.FC<VehicleDetailsCardProps> = ({
  vehicle,
  currentSoc,
  onEditVehicle,
  vehicles = [],
  onSelectVehicle
}) => {
  if (!vehicle) {
    return (
      <div className="bg-white border border-[#B1D3B9] rounded-2xl p-4 text-center text-xs text-[#6B7E76]">
        No active vehicle configured. Please select or add a vehicle.
      </div>
    );
  }

  const effectiveSoc = currentSoc !== undefined ? currentSoc : vehicle.soc_percent;
  const usableKwh = vehicle.usable_capacity_kwh || (vehicle.battery_capacity_kwh * 0.94);
  const storedKwh = ((usableKwh * effectiveSoc) / 100).toFixed(1);
  const consumption = vehicle.consumption_kwh_per_100km || 15.0;
  const estimatedRangeKm = Math.round((usableKwh * (effectiveSoc / 100) / consumption) * 100);
  const fullRangeKm = Math.round((usableKwh / consumption) * 100);
  const reserveFloor = vehicle.minimum_reserve_percent || 15.0;
  const isReserveSafe = effectiveSoc >= reserveFloor;

  return (
    <div className="w-full bg-white/95 backdrop-blur-md border border-[#B1D3B9] rounded-2xl shadow-sm p-4 md:p-5">
      {/* Top Header Bar of Box 3 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E6F2DD] pb-3 mb-3.5">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-[#659287]/15 border border-[#659287]/30 flex items-center justify-center text-[#659287]">
            <Car className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="font-bold text-sm md:text-base text-[#1F2925]">
                {vehicle.manufacturer} {vehicle.model}
              </h3>
              {vehicle.variant && (
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#E6F2DD] text-[#2D3A35] border border-[#B1D3B9]">
                  {vehicle.variant}
                </span>
              )}
              <span className="text-[10px] font-mono text-[#6B7E76] bg-gray-100 px-1.5 py-0.5 rounded">
                {vehicle.vehicle_id}
              </span>
            </div>
            <p className="text-[11px] text-[#6B7E76]">
              Active Electric Vehicle Profile • Configured for NH46 Corridor AI Routing
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-2">
          {vehicles.length > 1 && onSelectVehicle && (
            <select
              value={vehicle.vehicle_id}
              onChange={(e) => onSelectVehicle(e.target.value)}
              className="text-xs bg-[#F7FAF5] border border-[#B1D3B9] text-[#2D3A35] font-medium rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-[#659287]"
            >
              {vehicles.map((v) => (
                <option key={v.vehicle_id} value={v.vehicle_id}>
                  Switch: {v.manufacturer} {v.model}
                </option>
              ))}
            </select>
          )}

          {onEditVehicle && (
            <button
              type="button"
              onClick={onEditVehicle}
              className="px-3 py-1.5 text-xs font-semibold text-[#659287] hover:text-white bg-[#E6F2DD] hover:bg-[#659287] border border-[#B1D3B9] rounded-lg transition-colors flex items-center space-x-1.5"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Edit Specs</span>
            </button>
          )}
        </div>
      </div>

      {/* Grid of Key Vehicle Specs (Box 3 Content) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        
        {/* Metric 1: Battery Capacity */}
        <div className="p-3 bg-[#F7FAF5] border border-[#B1D3B9]/60 rounded-xl">
          <div className="flex items-center justify-between text-[#6B7E76] mb-1">
            <span className="text-[11px] font-medium">Battery Pack</span>
            <BatteryCharging className="w-3.5 h-3.5 text-[#659287]" />
          </div>
          <div className="text-sm md:text-base font-bold text-[#1F2925]">
            {vehicle.battery_capacity_kwh} <span className="text-xs font-normal text-[#6B7E76]">kWh</span>
          </div>
          <div className="text-[10px] text-[#6B7E76] mt-0.5">
            Usable: {usableKwh.toFixed(1)} kWh
          </div>
        </div>

        {/* Metric 2: Current Energy / SOC */}
        <div className="p-3 bg-[#F7FAF5] border border-[#B1D3B9]/60 rounded-xl">
          <div className="flex items-center justify-between text-[#6B7E76] mb-1">
            <span className="text-[11px] font-medium">Current Energy</span>
            <Zap className="w-3.5 h-3.5 text-amber-500" />
          </div>
          <div className="text-sm md:text-base font-bold text-[#1F2925] flex items-baseline space-x-1">
            <span>{effectiveSoc}%</span>
            <span className="text-[10px] font-medium text-[#659287]">({storedKwh} kWh)</span>
          </div>
          <div className="text-[10px] text-[#6B7E76] mt-0.5">
            Est. Range: ~{estimatedRangeKm} km
          </div>
        </div>

        {/* Metric 3: Connector & Fast DC */}
        <div className="p-3 bg-[#F7FAF5] border border-[#B1D3B9]/60 rounded-xl">
          <div className="flex items-center justify-between text-[#6B7E76] mb-1">
            <span className="text-[11px] font-medium">Fast DC Charge</span>
            <Zap className="w-3.5 h-3.5 text-[#659287]" />
          </div>
          <div className="text-sm md:text-base font-bold text-[#1F2925]">
            {vehicle.max_dc_power_kw} <span className="text-xs font-normal text-[#6B7E76]">kW</span>
          </div>
          <div className="text-[10px] text-[#659287] font-semibold mt-0.5 flex items-center space-x-1">
            <CheckCircle2 className="w-3 h-3 text-[#659287]" />
            <span>Port: {vehicle.connector_type}</span>
          </div>
        </div>

        {/* Metric 4: AC Charging & Consumption */}
        <div className="p-3 bg-[#F7FAF5] border border-[#B1D3B9]/60 rounded-xl">
          <div className="flex items-center justify-between text-[#6B7E76] mb-1">
            <span className="text-[11px] font-medium">AC / Wallbox</span>
            <Gauge className="w-3.5 h-3.5 text-[#659287]" />
          </div>
          <div className="text-sm md:text-base font-bold text-[#1F2925]">
            {vehicle.max_ac_power_kw} <span className="text-xs font-normal text-[#6B7E76]">kW</span>
          </div>
          <div className="text-[10px] text-[#6B7E76] mt-0.5">
            Avg: {consumption} kWh/100km
          </div>
        </div>

        {/* Metric 5: Battery Health (SOH) */}
        <div className="p-3 bg-[#F7FAF5] border border-[#B1D3B9]/60 rounded-xl">
          <div className="flex items-center justify-between text-[#6B7E76] mb-1">
            <span className="text-[11px] font-medium">Battery SOH</span>
            <Cpu className="w-3.5 h-3.5 text-[#659287]" />
          </div>
          <div className="text-sm md:text-base font-bold text-[#1F2925]">
            {vehicle.battery_health_percent}%
          </div>
          <div className="text-[10px] text-emerald-700 font-medium mt-0.5 flex items-center space-x-1">
            <CheckCircle2 className="w-3 h-3" />
            <span>Optimal Condition</span>
          </div>
        </div>

        {/* Metric 6: 15% Safety Buffer Reserve */}
        <div className={`p-3 rounded-xl border ${
          isReserveSafe ? 'bg-[#E6F2DD]/60 border-[#B1D3B9]' : 'bg-amber-50 border-amber-300'
        }`}>
          <div className="flex items-center justify-between text-[#2D3A35] mb-1">
            <span className="text-[11px] font-bold">Safety Buffer</span>
            <Shield className="w-3.5 h-3.5 text-[#659287]" />
          </div>
          <div className="text-sm md:text-base font-bold text-[#1F2925]">
            {reserveFloor}% <span className="text-xs font-normal text-[#6B7E76]">Floor</span>
          </div>
          <div className="text-[10px] text-[#659287] font-semibold mt-0.5 flex items-center space-x-1">
            <CheckCircle2 className="w-3 h-3 text-[#659287]" />
            <span>Anti-Strand Lock</span>
          </div>
        </div>

      </div>

      {/* Safety Note footer */}
      <div className="mt-3 pt-2.5 border-t border-[#E6F2DD] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-[#6B7E76]">
        <div className="flex items-center space-x-1.5">
          <Shield className="w-3.5 h-3.5 text-[#659287]" />
          <span>
            EVoyage AI automatically reserves a <strong>15% safety threshold</strong> (~{((usableKwh * 0.15)).toFixed(1)} kWh) to guarantee you never arrive below reserve capacity.
          </span>
        </div>
        <div className="font-medium text-[#2D3A35]">
          Full Range: ~{fullRangeKm} km
        </div>
      </div>
    </div>
  );
};
