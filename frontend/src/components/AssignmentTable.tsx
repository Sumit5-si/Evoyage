import React from 'react';
import { Car, Clock, Zap } from 'lucide-react';
import { EV, Assignment, Station } from '../types';

interface AssignmentTableProps {
  evs: EV[];
  assignments: Assignment[];
  stations: Station[];
  selectedEvId: string | null;
  onSelectEV: (evId: string) => void;
}

export const AssignmentTable: React.FC<AssignmentTableProps> = ({
  evs,
  assignments,
  stations,
  selectedEvId,
  onSelectEV
}) => {
  return (
    <div className="bg-white border border-[#B1D3B9]/60 rounded-lg overflow-hidden">
      <div className="px-4 py-3 border-b border-[#E6F2DD] flex items-center justify-between">
        <h3 className="text-xs font-bold tracking-wider uppercase text-[#2D3A35] flex items-center gap-2">
          <Car className="w-3.5 h-3.5 text-[#659287]" />
          Fleet Assignment & Status
        </h3>
        <span className="text-[10px] text-[#6B7E76]">
          Click any row to inspect
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F7FAF5] text-[#6B7E76] uppercase font-semibold text-[10px] tracking-wider border-b border-[#E6F2DD]">
            <tr>
              <th className="py-2 px-3">Vehicle</th>
              <th className="py-2 px-3">Model</th>
              <th className="py-2 px-3">Battery SOC</th>
              <th className="py-2 px-3">Destination</th>
              <th className="py-2 px-3">Arrival</th>
              <th className="py-2 px-3">Deadline</th>
              <th className="py-2 px-3">Station</th>
              <th className="py-2 px-3">Bay</th>
              <th className="py-2 px-3 text-center">Queue</th>
              <th className="py-2 px-3">Duration</th>
              <th className="py-2 px-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E6F2DD]">
            {evs.map((ev) => {
              const asg = assignments.find((a) => a.ev_id === ev.id);
              const isSelected = selectedEvId === ev.id;
              const stationObj = stations.find((s) => s.id === asg?.station_id);

              const socColor =
                ev.soc_percent < 25
                  ? 'bg-red-500'
                  : ev.soc_percent < 50
                  ? 'bg-amber-500'
                  : 'bg-[#88BDA4]';

              const statusColor =
                asg?.status === 'CHARGING'
                  ? 'text-blue-600 bg-blue-50 border-blue-200'
                  : asg?.status === 'QUEUED'
                  ? 'text-amber-600 bg-amber-50 border-amber-200'
                  : asg?.status === 'ASSIGNED'
                  ? 'text-[#659287] bg-[#E6F2DD] border-[#B1D3B9]'
                  : 'text-[#6B7E76] bg-gray-50 border-gray-200';

              return (
                <tr
                  key={ev.id}
                  onClick={() => onSelectEV(ev.id)}
                  className={`cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-[#E6F2DD] border-l-3 border-l-[#659287]'
                      : 'hover:bg-[#F7FAF5]'
                  }`}
                >
                  <td className="py-2 px-3 font-mono font-bold text-[#2D3A35] flex items-center gap-1.5">
                    <span className="text-[#659287]">•</span>
                    {ev.id}
                  </td>
                  <td className="py-2 px-3 text-[#3D4F48]">{ev.vehicle_model}</td>
                  <td className="py-2 px-3 min-w-[110px]">
                    <div className="flex items-center space-x-2">
                      <div className="w-14 h-1.5 bg-[#E6F2DD] rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${socColor}`}
                          style={{ width: `${ev.soc_percent}%` }}
                        ></div>
                      </div>
                      <span className="font-mono font-bold text-[#2D3A35]">{ev.soc_percent}%</span>
                    </div>
                  </td>
                  <td className="py-2 px-3 text-[#6B7E76]">Bhopal</td>
                  <td className="py-2 px-3 font-mono text-[#3D4F48]">{ev.arrival_time}</td>
                  <td className="py-2 px-3 font-mono text-[#3D4F48]">{ev.departure_deadline}</td>
                  <td className="py-2 px-3 text-[#2D3A35] font-semibold">
                    {stationObj ? stationObj.name : (asg?.station_id || '—')}
                  </td>
                  <td className="py-2 px-3 font-mono font-bold text-[#659287]">
                    {asg?.charger_id || 'Waiting'}
                  </td>
                  <td className="py-2 px-3 text-center">
                    {asg && asg.queue_position > 0 ? (
                      <span className="font-mono font-bold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                        #{asg.queue_position}
                      </span>
                    ) : (
                      <span className="text-[#6B7E76] font-mono">0</span>
                    )}
                  </td>
                  <td className="py-2 px-3 font-mono text-[#3D4F48]">
                    {asg?.estimated_charging_duration_minutes
                      ? `~${asg.estimated_charging_duration_minutes} min`
                      : '—'}
                  </td>
                  <td className="py-2 px-3">
                    <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold border ${statusColor}`}>
                      {asg?.status || ev.status}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
