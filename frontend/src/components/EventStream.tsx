import React from 'react';
import { Activity, AlertTriangle, CheckCircle, RefreshCw, Zap, ArrowRightLeft } from 'lucide-react';
import { SystemEvent } from '../types';

interface EventStreamProps {
  events: SystemEvent[];
}

export const EventStream: React.FC<EventStreamProps> = ({ events }) => {
  const getEventBadge = (type: string) => {
    switch (type) {
      case 'CHARGER_OFFLINE':
        return {
          icon: AlertTriangle,
          color: 'text-red-500 bg-red-50 border-red-200',
          label: 'OFFLINE'
        };
      case 'CHARGER_ONLINE':
        return {
          icon: CheckCircle,
          color: 'text-[#659287] bg-[#E6F2DD] border-[#B1D3B9]',
          label: 'RECOVERED'
        };
      case 'EV_REASSIGNED':
        return {
          icon: ArrowRightLeft,
          color: 'text-amber-600 bg-amber-50 border-amber-200',
          label: 'REASSIGNED'
        };
      case 'REOPTIMIZATION_STARTED':
      case 'REOPTIMIZATION_COMPLETED':
        return {
          icon: RefreshCw,
          color: 'text-[#659287] bg-[#E6F2DD] border-[#B1D3B9]',
          label: 'OPTIMIZER'
        };
      case 'EV_ARRIVED':
        return {
          icon: Zap,
          color: 'text-blue-600 bg-blue-50 border-blue-200',
          label: 'ARRIVAL'
        };
      default:
        return {
          icon: Activity,
          color: 'text-[#6B7E76] bg-gray-50 border-gray-200',
          label: type
        };
    }
  };

  return (
    <div className="bg-white border border-[#B1D3B9]/60 rounded-lg p-4 flex flex-col h-full max-h-[380px]">
      <div className="flex items-center justify-between border-b border-[#E6F2DD] pb-2.5 mb-2.5">
        <h3 className="text-xs font-bold tracking-wider uppercase text-[#2D3A35] flex items-center gap-2">
          <Activity className="w-3.5 h-3.5 text-[#659287]" />
          Event Stream
        </h3>
        <span className="text-[10px] text-[#6B7E76] font-mono">
          /ws/live
        </span>
      </div>

      <div className="overflow-y-auto space-y-1.5 pr-1 flex-1">
        {events.length === 0 ? (
          <div className="text-xs text-[#6B7E76] italic text-center py-6">
            Listening for events...
          </div>
        ) : (
          events.map((evt) => {
            const badge = getEventBadge(evt.type);
            const Icon = badge.icon;

            return (
              <div
                key={evt.event_id}
                className="bg-[#F7FAF5] border border-[#E6F2DD] rounded-md p-2 flex items-start space-x-2 hover:border-[#B1D3B9] transition-colors"
              >
                <div className={`p-1 rounded border ${badge.color} mt-0.5`}>
                  <Icon className="w-3 h-3" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-bold text-[#2D3A35] truncate">
                      {evt.type.replace(/_/g, ' ')}
                    </span>
                    <span className="text-[10px] font-mono text-[#659287]">
                      {evt.timestamp}
                    </span>
                  </div>

                  <div className="text-[10px] text-[#6B7E76] mt-0.5">
                    <span className="font-medium">Entity:</span>{' '}
                    <span className="font-mono text-[#3D4F48]">{evt.entity_id}</span>
                  </div>

                  {evt.payload && Object.keys(evt.payload).length > 0 && (
                    <div className="text-[9px] text-[#6B7E76] mt-0.5 font-mono bg-white px-1.5 py-0.5 rounded border border-[#E6F2DD] truncate">
                      {JSON.stringify(evt.payload)}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
