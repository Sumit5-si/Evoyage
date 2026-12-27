import React, { useState, useEffect } from 'react';
import { Navigation, MapPin, Zap, ArrowRight, Crosshair, AlertCircle, CheckCircle2 } from 'lucide-react';
import { VehicleProfile } from '../../types';

interface TripPlannerCardProps {
  vehicles: VehicleProfile[];
  selectedVehicleId: string;
  onSelectVehicle: (id: string) => void;
  onEditVehicle: () => void;
  onStartTrip: (params: {
    origin_name: string;
    origin_lat: number;
    origin_lng: number;
    dest_name: string;
    dest_lat: number;
    dest_lng: number;
    vehicle_id: string;
    soc_percent: number;
  }) => void;
  loading: boolean;
  onUserCoordsDetected?: (coords: { lat: number; lng: number }) => void;
  onSelectionChange?: (origin: string, destination: string) => void;
}

export const TripPlannerCard: React.FC<TripPlannerCardProps> = ({
  vehicles,
  selectedVehicleId,
  onSelectVehicle,
  onEditVehicle,
  onStartTrip,
  loading,
  onUserCoordsDetected,
  onSelectionChange
}) => {
  // Options: starting must be Indore, ending must be Bhopal
  const [origin, setOrigin] = useState<string>('');
  const [destination, setDestination] = useState<string>('');
  const [soc, setSoc] = useState<number>(32);

  const selectedVehicle = vehicles.find((v) => v.vehicle_id === selectedVehicleId) || vehicles[0];

  const handleOriginChange = (val: string) => {
    setOrigin(val);
    if (onSelectionChange) {
      onSelectionChange(val, destination);
    }
  };

  const handleDestinationChange = (val: string) => {
    setDestination(val);
    if (onSelectionChange) {
      onSelectionChange(origin, val);
    }
  };

  const handleQuickSelectBoth = () => {
    setOrigin('Indore');
    setDestination('Bhopal');
    if (onSelectionChange) {
      onSelectionChange('Indore', 'Bhopal');
    }
  };

  const isReadyToStart = Boolean(origin && destination);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isReadyToStart) return;

    onStartTrip({
      origin_name: origin === 'Indore' ? 'Indore (NH46 Origin)' : origin,
      origin_lat: 22.7196,
      origin_lng: 75.8577,
      dest_name: destination === 'Bhopal' ? 'Bhopal (NH46 Destination)' : destination,
      dest_lat: 23.2599,
      dest_lng: 77.4126,
      vehicle_id: selectedVehicle?.vehicle_id || 'EV-01',
      soc_percent: soc
    });
  };

  return (
    <div className="w-full bg-white/95 backdrop-blur-md border border-[#B1D3B9] rounded-2xl shadow-sm p-5 space-y-4">
      {/* Box 1 Header */}
      <div className="flex items-start justify-between border-b border-[#E6F2DD] pb-3">
        <div className="flex items-center space-x-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#659287]/15 border border-[#659287]/30 flex items-center justify-center text-[#659287]">
            <Zap className="w-5 h-5 fill-current" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#1F2925] tracking-tight">EVoyage AI</h2>
            <p className="text-[11px] text-[#6B7E76]">Plan your EV journey intelligently</p>
          </div>
        </div>
        <span className="text-[10px] font-bold tracking-wider text-[#659287] bg-[#E6F2DD] px-2 py-0.5 rounded-full border border-[#B1D3B9]">
          CORRIDOR READY
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        
        {/* 1. STARTING POINT (FROM) DROPDOWN OPTION */}
        <div className="space-y-1">
          <div className="flex justify-between items-center text-xs">
            <span className="font-bold text-[11px] text-[#2D3A35] flex items-center space-x-1 uppercase tracking-wide">
              <MapPin className="w-3.5 h-3.5 text-[#659287]" />
              <span>STARTING POINT (FROM)</span>
            </span>
            {origin && (
              <span className="text-[10px] text-emerald-700 font-semibold flex items-center space-x-0.5">
                <CheckCircle2 className="w-3 h-3" />
                <span>Selected</span>
              </span>
            )}
          </div>
          <select
            value={origin}
            onChange={(e) => handleOriginChange(e.target.value)}
            required
            className={`w-full px-3 py-2 text-xs bg-white border rounded-xl font-semibold focus:outline-none focus:ring-1 focus:ring-[#659287] transition-all ${
              origin ? 'border-[#659287] text-[#1F2925] bg-[#F7FAF5]' : 'border-[#B1D3B9] text-gray-500'
            }`}
          >
            <option value="">-- Select Starting Location --</option>
            <option value="Indore">Indore (Origin Hub - NH46 Highway)</option>
          </select>
        </div>

        {/* 2. ENDING DESTINATION (TO) DROPDOWN OPTION */}
        <div className="space-y-1">
          <div className="flex justify-between items-center text-xs">
            <span className="font-bold text-[11px] text-[#2D3A35] flex items-center space-x-1 uppercase tracking-wide">
              <Navigation className="w-3.5 h-3.5 text-[#88BDA4]" />
              <span>ENDING DESTINATION (TO)</span>
            </span>
            {destination && (
              <span className="text-[10px] text-emerald-700 font-semibold flex items-center space-x-0.5">
                <CheckCircle2 className="w-3 h-3" />
                <span>Selected</span>
              </span>
            )}
          </div>
          <select
            value={destination}
            onChange={(e) => handleDestinationChange(e.target.value)}
            required
            className={`w-full px-3 py-2 text-xs bg-white border rounded-xl font-semibold focus:outline-none focus:ring-1 focus:ring-[#659287] transition-all ${
              destination ? 'border-[#659287] text-[#1F2925] bg-[#F7FAF5]' : 'border-[#B1D3B9] text-gray-500'
            }`}
          >
            <option value="">-- Select Destination --</option>
            <option value="Bhopal">Bhopal (Destination Hub - NH46 Highway)</option>
          </select>
        </div>

        {/* Quick 1-Click Select Pill */}
        {(!origin || !destination) && (
          <div className="p-2 bg-[#E6F2DD]/60 border border-[#B1D3B9] rounded-xl flex items-center justify-between text-[11px]">
            <span className="text-[#6B7E76]">Quick Route Preset:</span>
            <button
              type="button"
              onClick={handleQuickSelectBoth}
              className="px-2.5 py-1 bg-white hover:bg-[#659287] text-[#659287] hover:text-white rounded-lg font-bold border border-[#B1D3B9] shadow-2xs transition-colors"
            >
              Indore ➔ Bhopal (NH46)
            </button>
          </div>
        )}

        {/* Route status feedback */}
        <div className="text-[11px] text-[#6B7E76] flex items-center space-x-1.5 pt-0.5">
          <span className={`w-2 h-2 rounded-full inline-block ${isReadyToStart ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'}`}></span>
          <span>
            {isReadyToStart
              ? 'Indore ➔ Bhopal route connected! Ready to start.'
              : 'Showing highway charging stations on map. Select Indore & Bhopal to connect route.'}
          </span>
        </div>

        {/* 3. VEHICLE Selection Dropdown */}
        <div className="space-y-1 pt-1 border-t border-[#E6F2DD]">
          <div className="flex justify-between items-center text-xs">
            <span className="font-bold text-[11px] text-[#2D3A35] flex items-center space-x-1 uppercase tracking-wide">
              <Zap className="w-3.5 h-3.5 text-[#659287]" />
              <span>VEHICLE</span>
            </span>
            {selectedVehicle && (
              <span className="text-[11px] text-[#6B7E76] font-medium">
                {selectedVehicle.battery_capacity_kwh} kWh • {selectedVehicle.connector_type}
              </span>
            )}
          </div>
          <select
            value={selectedVehicleId}
            onChange={(e) => onSelectVehicle(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-white border border-[#B1D3B9] rounded-xl text-[#1F2925] font-semibold focus:outline-none focus:ring-1 focus:ring-[#659287]"
          >
            {vehicles.map((v) => (
              <option key={v.vehicle_id} value={v.vehicle_id}>
                {v.manufacturer} {v.model} ({v.battery_capacity_kwh} kWh)
              </option>
            ))}
          </select>
        </div>

        {/* 4. CURRENT BATTERY (SOC) Slider */}
        <div className="space-y-1.5 pt-1">
          <div className="flex justify-between items-center text-xs">
            <span className="font-bold text-[11px] text-[#2D3A35] uppercase tracking-wide">
              CURRENT BATTERY (SOC)
            </span>
            <span className="font-bold text-xs text-[#659287] px-2 py-0.5 bg-[#E6F2DD] rounded-lg border border-[#B1D3B9]">
              {soc}%
            </span>
          </div>
          
          <input
            type="range"
            min="10"
            max="100"
            step="1"
            value={soc}
            onChange={(e) => setSoc(Number(e.target.value))}
            className="w-full accent-[#659287] cursor-pointer"
          />

          <div className="flex justify-between text-[10px] font-semibold">
            <span className="text-[#6B7E76]">Min 10%</span>
            <span className="text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
              15% Safety Buffer
            </span>
            <span className="text-[#6B7E76]">100%</span>
          </div>
        </div>

        {/* 5. START JOURNEY BUTTON (Enabled when Indore and Bhopal are selected) */}
        <button
          type="submit"
          disabled={loading || !isReadyToStart}
          className={`w-full py-3 px-4 text-xs font-bold rounded-xl shadow-sm transition-all flex items-center justify-center space-x-2 mt-2 group ${
            !isReadyToStart
              ? 'bg-gray-200 text-gray-500 cursor-not-allowed border border-gray-300'
              : 'bg-[#659287] hover:bg-[#52796F] text-white cursor-pointer shadow-md'
          }`}
        >
          {loading ? (
            <span>Planning & Locking Charging Slot...</span>
          ) : !isReadyToStart ? (
            <span>Select Indore & Bhopal to Start</span>
          ) : (
            <>
              <span>Plan & Start Trip</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </>
          )}
        </button>
      </form>
    </div>
  );
};
