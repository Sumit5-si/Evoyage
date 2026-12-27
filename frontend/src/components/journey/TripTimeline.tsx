import React from 'react';
import { CheckCircle2, Clock, AlertTriangle, ArrowRight, Zap } from 'lucide-react';
import { ConsumerTrip } from '../../types';

interface TripTimelineProps {
  trip: ConsumerTrip;
}

export const TripTimeline: React.FC<TripTimelineProps> = ({ trip }) => {
  const plannedStation = trip.demo_state.planned_station;
  const isRerouted = plannedStation === 'ST-B';

  const milestones = [
    { label: 'Indore', sub: 'Corridor Start', active: true, completed: trip.corridor_progress.progress_km > 0 },
    { label: 'Driving Leg 1', sub: isRerouted ? 'Express bypass' : 'NH46 Highway', active: trip.status === 'RUNNING', completed: trip.corridor_progress.progress_km >= (isRerouted ? 128 : 58) },
    {
      label: isRerouted ? 'EVoyage Station B' : 'EVoyage Station A',
      sub: isRerouted ? 'Bay CH-B1 (18% reserve)' : 'Bay CH-A1 (58 km)',
      active: trip.status === 'AT_CHARGER' || trip.status === 'CHARGING',
      completed: trip.corridor_progress.progress_km > (isRerouted ? 128 : 58)
    },
    { label: 'Driving Leg 2', sub: 'Corridor finish', active: trip.corridor_progress.progress_km > (isRerouted ? 128 : 58), completed: trip.status === 'COMPLETED' },
    { label: 'Bhopal', sub: 'Destination Hub (195 km)', active: trip.status === 'COMPLETED', completed: trip.status === 'COMPLETED' }
  ];

  return (
    <div className="bg-white/95 backdrop-blur-md border border-[#B1D3B9] rounded-2xl p-4 shadow-md space-y-3">
      <div className="flex justify-between items-center border-b border-[#E6F2DD] pb-2">
        <span className="text-xs font-bold text-[#1F2925] uppercase tracking-wider">JOURNEY TIMELINE</span>
        {isRerouted && (
          <span className="px-2 py-0.5 text-[10px] font-bold bg-[#E6F2DD] text-[#659287] rounded border border-[#B1D3B9]">
            Rerouted to Station B
          </span>
        )}
      </div>

      {/* Horizontal Steps */}
      <div className="flex items-center justify-between text-xs pt-1">
        {milestones.map((m, idx) => (
          <React.Fragment key={idx}>
            <div className="flex flex-col items-center text-center max-w-[70px]">
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold transition-all ${
                  m.completed
                    ? 'bg-[#659287] text-white'
                    : m.active
                    ? 'bg-white border-2 border-[#659287] text-[#659287] ring-2 ring-[#88BDA4]/30'
                    : 'bg-gray-100 text-gray-400 border border-gray-200'
                }`}
              >
                {m.completed ? '✓' : idx + 1}
              </div>
              <div className="text-[11px] font-semibold text-[#1F2925] mt-1 truncate w-full">{m.label}</div>
              <div className="text-[9px] text-[#6B7E76] leading-tight truncate w-full">{m.sub}</div>
            </div>

            {idx < milestones.length - 1 && (
              <div
                className={`flex-1 h-0.5 mx-1.5 transition-colors ${
                  m.completed ? 'bg-[#659287]' : 'bg-[#B1D3B9]/50'
                }`}
              />
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Recent Journey Event Banner */}
      {trip.timeline.length > 0 && (
        <div className="p-2.5 bg-[#E6F2DD]/40 rounded-xl border border-[#B1D3B9] text-xs flex items-center space-x-2">
          <Clock className="w-3.5 h-3.5 text-[#659287] flex-shrink-0" />
          <div className="truncate text-[#2D3A35]">
            <span className="font-semibold text-[#1F2925]">{trip.timeline[0].title}: </span>
            <span>{trip.timeline[0].desc}</span>
          </div>
        </div>
      )}
    </div>
  );
};
