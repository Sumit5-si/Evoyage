import React from 'react';
import { Car, Fuel, Zap, Clock, Users, BarChart3, ShieldCheck } from 'lucide-react';
import { SystemMetrics } from '../types';

interface MetricCardsProps {
  metrics: SystemMetrics;
}

export const MetricCards: React.FC<MetricCardsProps> = ({ metrics }) => {
  const cards = [
    {
      label: 'Fleet Size',
      value: `${metrics.total_evs} EVs`,
      subtext: 'Seeded Indian EV Models',
      icon: Car,
      iconColor: 'text-[#659287]'
    },
    {
      label: 'Infrastructure',
      value: '2 Stations / 4 Points',
      subtext: 'Station A (2) • Station B (2)',
      icon: Fuel,
      iconColor: 'text-[#659287]'
    },
    {
      label: 'Active Sessions',
      value: `${metrics.active_sessions} / 4 Bays`,
      subtext: `${metrics.available_chargers} Bays Available`,
      icon: Zap,
      iconColor: 'text-[#88BDA4]'
    },
    {
      label: 'Queued Vehicles',
      value: `${metrics.queued_evs} EVs`,
      subtext: metrics.queued_evs > 0 ? 'Managed by Station Queue' : 'No Backlog',
      icon: Users,
      iconColor: metrics.queued_evs > 0 ? 'text-amber-600' : 'text-[#6B7E76]'
    },
    {
      label: 'Average Wait',
      value: `${metrics.average_wait_minutes} min`,
      subtext: `Agg: ${metrics.aggregate_wait_minutes} min fleet-wide`,
      icon: Clock,
      iconColor: 'text-[#659287]'
    },
    {
      label: 'Charger Utilization',
      value: `${metrics.charger_utilization_percent}%`,
      subtext: `Power load: ${metrics.station_utilization_percent}%`,
      icon: BarChart3,
      iconColor: 'text-[#88BDA4]'
    },
    {
      label: 'Reservation Status',
      value: `${metrics.reservation_conflicts} Conflicts`,
      subtext: `${metrics.reassignments} Reassignments`,
      icon: ShieldCheck,
      iconColor: metrics.reservation_conflicts === 0 ? 'text-[#659287]' : 'text-red-500'
    }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-2.5 px-6 py-3">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div
            key={idx}
            className="bg-white border border-[#B1D3B9]/60 rounded-lg p-3 flex flex-col justify-between hover:border-[#88BDA4] transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#6B7E76]">
                {card.label}
              </span>
              <Icon className={`w-3.5 h-3.5 ${card.iconColor}`} />
            </div>
            <div className="mt-2">
              <div className="text-base font-bold text-[#2D3A35] tracking-tight">{card.value}</div>
              <div className="text-[10px] text-[#6B7E76] truncate mt-0.5">{card.subtext}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
