import React, { useState, useRef, useEffect } from 'react';
import { Zap, Play, Pause, RotateCcw, Navigation, Server, User, Car, LogOut, ChevronDown } from 'lucide-react';
import { SimulationState, UserProfile, VehicleProfile } from '../types';

interface HeaderProps {
  simulation: SimulationState;
  wsConnected: boolean;
  viewMode: 'JOURNEY' | 'SYSTEM';
  onViewModeChange: (mode: 'JOURNEY' | 'SYSTEM') => void;
  currentUser?: UserProfile | null;
  currentVehicle?: VehicleProfile | null;
  onEditVehicle?: () => void;
  onLogout?: () => void;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  onSpeedChange: (speed: number) => void;
}

export const Header: React.FC<HeaderProps> = ({
  simulation,
  wsConnected,
  viewMode,
  onViewModeChange,
  currentUser,
  currentVehicle,
  onEditVehicle,
  onLogout,
  onStart,
  onPause,
  onReset,
  onSpeedChange
}) => {
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  // Close profile dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="bg-white border-b border-[#B1D3B9] px-6 py-2.5 flex flex-wrap items-center justify-between gap-4 sticky top-0 z-30 shadow-xs">
      
      {/* Brand & Clean Logo (Removed Corridor subtitle to keep logo clean) */}
      <div className="flex items-center space-x-3">
        <div className="h-9 w-9 rounded-xl bg-[#659287] flex items-center justify-center shadow-xs">
          <Zap className="h-5 w-5 text-white" />
        </div>
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-base font-bold tracking-tight text-[#1F2925]">
              EVoyage <span className="text-[#659287] text-xs font-black tracking-wider uppercase">AI</span>
            </h1>
            <span className="text-[10px] bg-[#E6F2DD] text-[#659287] font-semibold px-2 py-0.5 rounded border border-[#B1D3B9]">
              {viewMode === 'JOURNEY' ? 'Consumer Experience' : 'Coordinator Engine'}
            </span>
          </div>
        </div>
      </div>

      {/* Primary Toggle: [ Journey ] [ System ] */}
      <div className="flex items-center bg-[#E6F2DD]/60 border border-[#B1D3B9] p-1 rounded-xl">
        <button
          onClick={() => onViewModeChange('JOURNEY')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition-all ${
            viewMode === 'JOURNEY'
              ? 'bg-[#659287] text-white shadow-xs'
              : 'text-[#2D3A35] hover:text-[#659287]'
          }`}
        >
          <Navigation className="w-3.5 h-3.5" />
          <span>Journey</span>
        </button>

        <button
          onClick={() => onViewModeChange('SYSTEM')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition-all ${
            viewMode === 'SYSTEM'
              ? 'bg-[#659287] text-white shadow-xs'
              : 'text-[#2D3A35] hover:text-[#659287]'
          }`}
        >
          <Server className="w-3.5 h-3.5" />
          <span>System</span>
        </button>
      </div>

      {/* Right Controls Area */}
      <div className="flex items-center space-x-3">
        

        {/* View Mode Specific Actions */}
        {viewMode === 'JOURNEY' ? (
          <div className="flex items-center space-x-2">
            {/* Vehicle Profile Pill */}
            {currentVehicle && (
              <button
                onClick={onEditVehicle}
                className="hidden sm:flex items-center space-x-1.5 px-2.5 py-1 bg-white border border-[#B1D3B9] hover:bg-[#E6F2DD] rounded-lg text-xs text-[#2D3A35] transition-colors"
                title="Edit EV Specifications"
              >
                <Car className="w-3.5 h-3.5 text-[#659287]" />
                <span className="font-semibold">{currentVehicle.manufacturer} {currentVehicle.model}</span>
                <span className="text-[10px] text-[#659287]">({currentVehicle.soc_percent}%)</span>
              </button>
            )}

            {/* User Profile Pill & Dropdown Menu */}
            {currentUser && (
              <div className="relative" ref={profileRef}>
                <button
                  type="button"
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center space-x-1.5 px-2.5 py-1 bg-[#E6F2DD]/60 border border-[#B1D3B9] hover:bg-[#E6F2DD] rounded-lg text-xs text-[#2D3A35] transition-colors cursor-pointer"
                  title="View User Profile & Logout"
                >
                  <div className="w-5 h-5 rounded-full bg-[#659287] text-white flex items-center justify-center font-bold text-[10px]">
                    {currentUser.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="font-semibold text-[#1F2925]">{currentUser.name.split(' ')[0]}</span>
                  <ChevronDown className="w-3 h-3 text-[#6B7E76]" />
                </button>

                {/* Profile Popup with Clear Logout */}
                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-72 bg-white border border-[#B1D3B9] rounded-2xl shadow-xl p-4 z-50 space-y-3 animate-in fade-in slide-in-from-top-2">
                    {/* Header */}
                    <div className="flex items-center space-x-3 pb-3 border-b border-[#E6F2DD]">
                      <div className="w-10 h-10 rounded-full bg-[#659287] text-white flex items-center justify-center font-bold text-sm shadow-xs">
                        {currentUser.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold text-[#1F2925] truncate">{currentUser.name}</div>
                        <div className="text-[11px] text-[#6B7E76] truncate">{currentUser.email}</div>
                        <span className="text-[9px] font-mono text-[#659287] bg-[#E6F2DD] px-1.5 py-0.5 rounded">
                          {currentUser.user_id}
                        </span>
                      </div>
                    </div>

                    {/* Active Vehicle Info */}
                    {currentVehicle && (
                      <div className="bg-[#F7FAF5] border border-[#B1D3B9] rounded-xl p-2.5 text-xs space-y-1">
                        <div className="text-[10px] font-bold text-[#6B7E76] uppercase">Active Vehicle</div>
                        <div className="font-semibold text-[#1F2925] flex items-center justify-between">
                          <span>{currentVehicle.manufacturer} {currentVehicle.model}</span>
                          <span className="text-[10px] font-bold text-[#659287]">{currentVehicle.soc_percent}% SOC</span>
                        </div>
                        <div className="text-[10px] text-[#6B7E76]">Connector: {currentVehicle.connector_type} • {currentVehicle.battery_capacity_kwh} kWh</div>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="space-y-1.5 pt-1">
                      {onEditVehicle && (
                        <button
                          type="button"
                          onClick={() => {
                            setProfileOpen(false);
                            onEditVehicle();
                          }}
                          className="w-full py-1.5 px-3 text-xs font-semibold text-[#2D3A35] hover:bg-[#F7FAF5] border border-[#B1D3B9] rounded-lg transition-colors flex items-center space-x-2 cursor-pointer"
                        >
                          <Car className="w-3.5 h-3.5 text-[#659287]" />
                          <span>Change Vehicle Profile</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          if (onLogout) onLogout();
                        }}
                        className="w-full py-2 px-3 text-xs font-bold text-red-600 hover:text-white bg-red-50 hover:bg-red-600 border border-red-200 hover:border-red-600 rounded-lg transition-colors flex items-center justify-center space-x-2 cursor-pointer shadow-xs"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Log Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          /* System View Controls */
          <div className="flex items-center space-x-2">

            <div className="flex items-center bg-white border border-[#B1D3B9] rounded-lg p-0.5 space-x-0.5">
              {simulation.running ? (
                <button
                  onClick={onPause}
                  title="Pause"
                  className="p-1 rounded hover:bg-amber-50 text-amber-600 transition-colors"
                >
                  <Pause className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  onClick={onStart}
                  title="Start"
                  className="p-1 rounded hover:bg-[#E6F2DD] text-[#659287] transition-colors"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                </button>
              )}
              <button
                onClick={onReset}
                title="Reset deterministic simulation"
                className="p-1 rounded hover:bg-gray-100 text-[#6B7E76] transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

      </div>
    </header>
  );
};
