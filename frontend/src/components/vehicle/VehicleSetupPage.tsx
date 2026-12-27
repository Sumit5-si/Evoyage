import React, { useState } from 'react';
import { BatteryCharging, Check, Sliders, Shield, Zap, ArrowRight } from 'lucide-react';
import { VehicleProfile } from '../../types';

interface VehicleSetupPageProps {
  initialVehicle?: VehicleProfile | null;
  onSaveVehicle: (vehicle: VehicleProfile) => void;
  onCancel?: () => void;
}

const INDIAN_PRESETS = [
  {
    manufacturer: 'Tata',
    model: 'Nexon EV',
    variant: 'Long Range',
    battery_capacity_kwh: 40.5,
    usable_capacity_kwh: 38.0,
    soc_percent: 32.0,
    battery_health_percent: 96.0,
    connector_type: 'CCS2',
    max_dc_power_kw: 50.0,
    max_ac_power_kw: 7.2,
    consumption_kwh_per_100km: 15.0
  },
  {
    manufacturer: 'MG',
    model: 'ZS EV',
    variant: 'Excite',
    battery_capacity_kwh: 50.3,
    usable_capacity_kwh: 47.5,
    soc_percent: 48.0,
    battery_health_percent: 98.0,
    connector_type: 'CCS2',
    max_dc_power_kw: 50.0,
    max_ac_power_kw: 7.4,
    consumption_kwh_per_100km: 16.0
  },
  {
    manufacturer: 'Tata',
    model: 'Punch EV',
    variant: 'Empowered+',
    battery_capacity_kwh: 35.0,
    usable_capacity_kwh: 33.0,
    soc_percent: 31.0,
    battery_health_percent: 97.0,
    connector_type: 'CCS2',
    max_dc_power_kw: 50.0,
    max_ac_power_kw: 7.2,
    consumption_kwh_per_100km: 14.0
  },
  {
    manufacturer: 'Mahindra',
    model: 'XUV400',
    variant: 'EL Pro',
    battery_capacity_kwh: 39.4,
    usable_capacity_kwh: 37.5,
    soc_percent: 67.0,
    battery_health_percent: 99.0,
    connector_type: 'CCS2',
    max_dc_power_kw: 50.0,
    max_ac_power_kw: 7.2,
    consumption_kwh_per_100km: 15.5
  },
  {
    manufacturer: 'Hyundai',
    model: 'Kona Electric',
    variant: 'Premium',
    battery_capacity_kwh: 39.2,
    usable_capacity_kwh: 37.0,
    soc_percent: 25.0,
    battery_health_percent: 95.0,
    connector_type: 'CCS2',
    max_dc_power_kw: 50.0,
    max_ac_power_kw: 7.2,
    consumption_kwh_per_100km: 14.8
  }
];

export const VehicleSetupPage: React.FC<VehicleSetupPageProps> = ({
  initialVehicle,
  onSaveVehicle,
  onCancel
}) => {
  const [manufacturer, setManufacturer] = useState(initialVehicle?.manufacturer || 'Tata');
  const [model, setModel] = useState(initialVehicle?.model || 'Nexon EV');
  const [variant, setVariant] = useState(initialVehicle?.variant || 'Long Range');
  const [batteryCapacity, setBatteryCapacity] = useState(initialVehicle?.battery_capacity_kwh || 40.5);
  const [usableCapacity, setUsableCapacity] = useState(initialVehicle?.usable_capacity_kwh || 38.0);
  const [soc, setSoc] = useState(initialVehicle?.soc_percent || 32.0);
  const [health, setHealth] = useState(initialVehicle?.battery_health_percent || 96.0);
  const [healthAvailable, setHealthAvailable] = useState(true);
  const [connector, setConnector] = useState(initialVehicle?.connector_type || 'CCS2');
  const [maxDcPower, setMaxDcPower] = useState(initialVehicle?.max_dc_power_kw || 50.0);
  const [maxAcPower, setMaxAcPower] = useState(initialVehicle?.max_ac_power_kw || 7.2);
  const [consumption, setConsumption] = useState(initialVehicle?.consumption_kwh_per_100km || 15.0);
  const [minReserve, setMinReserve] = useState(initialVehicle?.minimum_reserve_percent || 15.0);
  const [preference, setPreference] = useState(initialVehicle?.charging_preference || 'Balanced');

  const handlePresetSelect = (preset: typeof INDIAN_PRESETS[0]) => {
    setManufacturer(preset.manufacturer);
    setModel(preset.model);
    setVariant(preset.variant);
    setBatteryCapacity(preset.battery_capacity_kwh);
    setUsableCapacity(preset.usable_capacity_kwh);
    setSoc(preset.soc_percent);
    setHealth(preset.battery_health_percent);
    setConnector(preset.connector_type);
    setMaxDcPower(preset.max_dc_power_kw);
    setMaxAcPower(preset.max_ac_power_kw);
    setConsumption(preset.consumption_kwh_per_100km);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const profile: VehicleProfile = {
      vehicle_id: initialVehicle?.vehicle_id || 'EV-01',
      manufacturer,
      model,
      variant,
      battery_capacity_kwh: Number(batteryCapacity),
      usable_capacity_kwh: Number(usableCapacity),
      soc_percent: Number(soc),
      battery_health_percent: healthAvailable ? Number(health) : 95.0,
      connector_type: connector,
      max_dc_power_kw: Number(maxDcPower),
      max_ac_power_kw: Number(maxAcPower),
      consumption_kwh_per_100km: Number(consumption),
      minimum_reserve_percent: Number(minReserve),
      charging_preference: preference
    };
    onSaveVehicle(profile);
  };

  // Estimated driving range based on current SOC and battery capacity
  const estimatedRangeKm = Math.round((soc / 100) * (batteryCapacity / (consumption / 100)));

  return (
    <div className="min-h-screen bg-[#E6F2DD] py-8 px-4 flex flex-col items-center">
      <div className="w-full max-w-4xl space-y-6">
        
        {/* Progress Stepper */}
        <div className="flex items-center justify-center space-x-3 text-xs font-semibold">
          <span className="text-[#6B7E76] flex items-center space-x-1">
            <span className="w-5 h-5 rounded-full bg-white border border-[#B1D3B9] text-[#659287] flex items-center justify-center text-[10px]">âœ“</span>
            <span>01 ACCOUNT</span>
          </span>
          <span className="text-[#B1D3B9]">â”€â”€â–º</span>
          <span className="text-[#659287] flex items-center space-x-1">
            <span className="w-5 h-5 rounded-full bg-[#659287] text-white flex items-center justify-center text-[10px]">2</span>
            <span>02 VEHICLE SETUP</span>
          </span>
          <span className="text-[#B1D3B9]">â”€â”€â–º</span>
          <span className="text-[#6B7E76] flex items-center space-x-1">
            <span className="w-5 h-5 rounded-full bg-white border border-[#B1D3B9] flex items-center justify-center text-[10px]">3</span>
            <span>03 PLAN JOURNEY</span>
          </span>
        </div>

        {/* Title */}
        <div className="text-center space-y-1">
          <h1 className="text-2xl font-bold text-[#1F2925]">Set up your EV</h1>
          <p className="text-xs text-[#6B7E76]">
            Configure your electric vehicle to power precision routing, battery prediction, and charging coordination.
          </p>
        </div>

        {/* Preset Quick Selection */}
        <div className="bg-white border border-[#B1D3B9] rounded-xl p-4 shadow-sm space-y-2">
          <div className="text-xs font-semibold text-[#1F2925]">Choose a popular Indian EV demo profile:</div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {INDIAN_PRESETS.map((p) => {
              const active = model === p.model;
              return (
                <button
                  key={p.model}
                  type="button"
                  onClick={() => handlePresetSelect(p)}
                  className={`px-3 py-2 text-xs rounded-lg border text-left transition-all ${
                    active
                      ? 'border-[#659287] bg-[#E6F2DD] font-semibold text-[#1F2925]'
                      : 'border-gray-200 bg-gray-50/50 hover:bg-gray-100/60 text-[#2D3A35]'
                  }`}
                >
                  <div className="truncate">{p.manufacturer} {p.model}</div>
                  <div className="text-[10px] text-[#6B7E76]">{p.battery_capacity_kwh} kWh â€¢ {p.soc_percent}%</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Configuration Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Form Column */}
          <form onSubmit={handleSave} className="lg:col-span-8 bg-white border border-[#B1D3B9] rounded-2xl p-6 shadow-sm space-y-5">
            
            {/* Section A: Vehicle Identity */}
            <div className="space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#659287] flex items-center space-x-1.5 border-b border-[#E6F2DD] pb-1.5">
                <span>Section A â€¢ Vehicle Identity</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#2D3A35]">Manufacturer</label>
                  <input
                    type="text"
                    value={manufacturer}
                    onChange={(e) => setManufacturer(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-white border border-[#B1D3B9] rounded-lg text-[#1F2925]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#2D3A35]">Model</label>
                  <input
                    type="text"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-white border border-[#B1D3B9] rounded-lg text-[#1F2925]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#2D3A35]">Variant</label>
                  <input
                    type="text"
                    value={variant}
                    onChange={(e) => setVariant(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-white border border-[#B1D3B9] rounded-lg text-[#1F2925]"
                  />
                </div>
              </div>
            </div>

            {/* Section B: Battery Information */}
            <div className="space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#659287] flex items-center space-x-1.5 border-b border-[#E6F2DD] pb-1.5">
                <span>Section B â€¢ Battery Information</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#2D3A35]">Battery Capacity (kWh)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={batteryCapacity}
                    onChange={(e) => setBatteryCapacity(Number(e.target.value))}
                    className="w-full px-3 py-1.5 text-xs bg-white border border-[#B1D3B9] rounded-lg text-[#1F2925]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#2D3A35]">Usable Capacity (kWh)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={usableCapacity}
                    onChange={(e) => setUsableCapacity(Number(e.target.value))}
                    className="w-full px-3 py-1.5 text-xs bg-white border border-[#B1D3B9] rounded-lg text-[#1F2925]"
                  />
                </div>
              </div>

              {/* Current SOC Slider */}
              <div className="p-3 bg-[#E6F2DD]/40 border border-[#B1D3B9] rounded-xl space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-[#1F2925]">Current State of Charge (SOC)</span>
                  <span className="font-bold text-sm text-[#659287] px-2 py-0.5 bg-white rounded border border-[#B1D3B9]">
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
                <div className="flex justify-between text-[10px] text-[#6B7E76]">
                  <span>10% (Low)</span>
                  <span>50%</span>
                  <span>100% (Full)</span>
                </div>
              </div>

              {/* Battery Health */}
              <div className="flex items-center justify-between text-xs pt-1">
                <div className="flex items-center space-x-2">
                  <span className="font-medium text-[#2D3A35]">Battery Health:</span>
                  {healthAvailable ? (
                    <input
                      type="number"
                      step="1"
                      min="60"
                      max="100"
                      value={health}
                      onChange={(e) => setHealth(Number(e.target.value))}
                      className="w-16 px-2 py-1 text-xs border border-[#B1D3B9] rounded text-center"
                    />
                  ) : (
                    <span className="text-xs text-[#6B7E76] italic">Estimated 95%</span>
                  )}
                  {healthAvailable && <span>%</span>}
                </div>
                <label className="flex items-center space-x-1.5 text-[11px] text-[#6B7E76] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={!healthAvailable}
                    onChange={(e) => setHealthAvailable(!e.target.checked)}
                    className="accent-[#659287]"
                  />
                  <span>Not available</span>
                </label>
              </div>
            </div>

            {/* Section C: Charging Information */}
            <div className="space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#659287] flex items-center space-x-1.5 border-b border-[#E6F2DD] pb-1.5">
                <span>Section C â€¢ Charging Specifications</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#2D3A35]">Connector Type</label>
                  <select
                    value={connector}
                    onChange={(e) => setConnector(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-white border border-[#B1D3B9] rounded-lg text-[#1F2925]"
                  >
                    <option value="CCS2">CCS2 (Recommended in India)</option>
                    <option value="Type 2">Type 2</option>
                    <option value="CHAdeMO">CHAdeMO</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#2D3A35]">Max DC Power (kW)</label>
                  <input
                    type="number"
                    value={maxDcPower}
                    onChange={(e) => setMaxDcPower(Number(e.target.value))}
                    className="w-full px-3 py-1.5 text-xs bg-white border border-[#B1D3B9] rounded-lg text-[#1F2925]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#2D3A35]">Max AC Power (kW)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={maxAcPower}
                    onChange={(e) => setMaxAcPower(Number(e.target.value))}
                    className="w-full px-3 py-1.5 text-xs bg-white border border-[#B1D3B9] rounded-lg text-[#1F2925]"
                  />
                </div>
              </div>
            </div>

            {/* Section D & E: Consumption & Preferences */}
            <div className="space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#659287] flex items-center space-x-1.5 border-b border-[#E6F2DD] pb-1.5">
                <span>Section D & E â€¢ Consumption & Safety Preferences</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#2D3A35]">Consumption (kWh/100km)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={consumption}
                    onChange={(e) => setConsumption(Number(e.target.value))}
                    className="w-full px-3 py-1.5 text-xs bg-white border border-[#B1D3B9] rounded-lg text-[#1F2925]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#2D3A35]">Minimum Reserve (%)</label>
                  <input
                    type="number"
                    step="1"
                    min="10"
                    max="25"
                    value={minReserve}
                    onChange={(e) => setMinReserve(Number(e.target.value))}
                    className="w-full px-3 py-1.5 text-xs bg-white border border-[#B1D3B9] rounded-lg text-[#1F2925]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#2D3A35]">Charging Preference</label>
                  <select
                    value={preference}
                    onChange={(e) => setPreference(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-white border border-[#B1D3B9] rounded-lg text-[#1F2925]"
                  >
                    <option value="Balanced">Balanced</option>
                    <option value="Fastest arrival">Fastest arrival</option>
                    <option value="Lower waiting time">Lower waiting time</option>
                    <option value="Maximum battery reserve">Maximum battery reserve</option>
                  </select>
                </div>
              </div>
            </div>

            
            {/* Next Step Preview Banner */}
            <div className="mb-3 px-3 py-2.5 bg-[#E6F2DD] border border-[#659287]/40 rounded-xl flex items-start space-x-2.5">
              <div className="w-7 h-7 rounded-lg bg-[#659287]/20 border border-[#659287]/30 flex items-center justify-center text-[#659287] flex-shrink-0 text-xs font-bold">3</div>
              <div>
                <p className="text-[11px] font-bold text-[#1F2925]">Next: Plan Your Journey</p>
                <p className="text-[10px] text-[#6B7E76]">Select Indore (start) and Bhopal (end), set battery, click Start Journey to see live simulation on the satellite map.</p>
              </div>
            </div>
            {/* Action Buttons */}
            <div className="pt-3 flex items-center justify-end space-x-3 border-t border-[#E6F2DD]">
              {onCancel && (
                <button
                  type="button"
                  onClick={onCancel}
                  className="px-4 py-2 text-xs font-semibold text-[#6B7E76] bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                className="px-6 py-2.5 text-xs font-bold text-white bg-[#659287] hover:bg-[#52796F] rounded-xl shadow-sm flex items-center space-x-1.5 transition-colors"
              >
                <span>Save Vehicle & Go to Journey Planner  ?</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

          </form>

          {/* Right Summary Column */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white border border-[#B1D3B9] rounded-2xl p-5 shadow-sm space-y-4">
              <div className="border-b border-[#E6F2DD] pb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B7E76]">Profile Summary</span>
                <h3 className="text-base font-bold text-[#1F2925]">{manufacturer} {model}</h3>
                <p className="text-xs text-[#6B7E76]">{variant}</p>
              </div>

              {/* Battery Badge */}
              <div className="p-3 bg-[#E6F2DD]/50 border border-[#B1D3B9] rounded-xl space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-[#6B7E76]">Battery Status</span>
                  <span className="font-bold text-[#659287]">{soc}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-[#659287] h-full rounded-full transition-all duration-300"
                    style={{ width: `${soc}%` }}
                  />
                </div>
                <div className="text-[11px] text-[#2D3A35] flex justify-between">
                  <span>Est. Highway Range:</span>
                  <span className="font-semibold">{estimatedRangeKm} km</span>
                </div>
              </div>

              {/* Specs Table */}
              <div className="text-xs space-y-2 divide-y divide-[#E6F2DD]">
                <div className="flex justify-between pt-1 text-[#2D3A35]">
                  <span className="text-[#6B7E76]">Capacity:</span>
                  <span className="font-medium">{batteryCapacity} kWh ({usableCapacity} net)</span>
                </div>
                <div className="flex justify-between pt-1 text-[#2D3A35]">
                  <span className="text-[#6B7E76]">Connector:</span>
                  <span className="font-medium">{connector}</span>
                </div>
                <div className="flex justify-between pt-1 text-[#2D3A35]">
                  <span className="text-[#6B7E76]">Max DC Power:</span>
                  <span className="font-medium">{maxDcPower} kW</span>
                </div>
                <div className="flex justify-between pt-1 text-[#2D3A35]">
                  <span className="text-[#6B7E76]">Health:</span>
                  <span className="font-medium">{healthAvailable ? `${health}%` : 'Estimated'}</span>
                </div>
                <div className="flex justify-between pt-1 text-[#2D3A35]">
                  <span className="text-[#6B7E76]">Safety Reserve:</span>
                  <span className="font-semibold text-[#659287]">{minReserve}%</span>
                </div>
                <div className="flex justify-between pt-1 text-[#2D3A35]">
                  <span className="text-[#6B7E76]">Preference:</span>
                  <span className="font-medium">{preference}</span>
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
