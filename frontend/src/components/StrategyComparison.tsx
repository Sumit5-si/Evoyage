import React from 'react';
import { Scale, TrendingUp, Zap, ShieldCheck } from 'lucide-react';
import { BaselineComparison } from '../types';

interface StrategyComparisonProps {
  comparison: BaselineComparison;
}

export const StrategyComparison: React.FC<StrategyComparisonProps> = ({ comparison }) => {
  if (!comparison) return null;

  const ind = comparison.independent_strategy;
  const coord = comparison.coordinated_strategy;

  return (
    <div className="bg-white border border-[#B1D3B9]/60 rounded-lg p-4 space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#E6F2DD] pb-2.5">
        <div className="flex items-center space-x-2">
          <Scale className="w-3.5 h-3.5 text-[#659287]" />
          <h3 className="text-xs font-bold tracking-wider uppercase text-[#2D3A35] flex items-center gap-2">
            <span>Strategy Benchmark: Independent vs Coordinated</span>
            <span className="text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full bg-[#E2F3E7] text-[#137333] border border-[#A3D9B5]">
              Expected Data
            </span>
          </h3>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
        <div className="bg-[#F7FAF5] border border-[#B1D3B9]/40 rounded-md p-3 flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase font-bold text-[#6B7E76]">Wait Reduction</div>
            <div className="text-xl font-extrabold text-[#659287] mt-0.5">
              -{comparison.wait_reduction_minutes} min
            </div>
            <div className="text-[11px] text-[#88BDA4] font-medium">
              {comparison.wait_improvement_percent}% faster
            </div>
          </div>
          <TrendingUp className="w-5 h-5 text-[#88BDA4]" />
        </div>

        <div className="bg-[#F7FAF5] border border-[#B1D3B9]/40 rounded-md p-3 flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase font-bold text-[#6B7E76]">Utilization Gain</div>
            <div className="text-xl font-extrabold text-[#659287] mt-0.5">
              {comparison.utilization_gain_percent >= 0 ? '+' : ''}{comparison.utilization_gain_percent}%
            </div>
            <div className="text-[11px] text-[#88BDA4] font-medium">
              Balanced occupancy
            </div>
          </div>
          <Zap className="w-5 h-5 text-[#88BDA4]" />
        </div>

        <div className="bg-[#F7FAF5] border border-[#B1D3B9]/40 rounded-md p-3 flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase font-bold text-[#6B7E76]">Conflicts</div>
            <div className="text-xl font-extrabold text-[#2D3A35] mt-0.5">
              {ind.reservation_conflicts} → {coord.reservation_conflicts}
            </div>
            <div className="text-[11px] text-[#6B7E76] font-medium">
              Zero double-booking
            </div>
          </div>
          <ShieldCheck className="w-5 h-5 text-[#88BDA4]" />
        </div>
      </div>

      {/* Side-by-side */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
        {/* Independent */}
        <div className="bg-[#F7FAF5] border border-[#B1D3B9]/30 rounded-md p-3 space-y-1.5">
          <div className="flex items-center justify-between border-b border-[#E6F2DD] pb-1.5">
            <span className="font-bold text-amber-600">Strategy A: Independent</span>
            <span className="text-[10px] bg-amber-50 text-amber-600 border border-amber-200 px-1.5 py-0.5 rounded">
              Greedy
            </span>
          </div>
          <div className="space-y-1 text-[#3D4F48]">
            <div className="flex justify-between">
              <span className="text-[#6B7E76]">Average Wait:</span>
              <span className="font-mono font-bold">{ind.average_wait_minutes} min</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B7E76]">Aggregate Wait:</span>
              <span className="font-mono font-bold">{ind.aggregate_wait_minutes} min</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B7E76]">Utilization:</span>
              <span className="font-mono font-bold">{ind.charger_utilization_percent}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B7E76]">Conflicts:</span>
              <span className="font-mono font-bold text-red-500">{ind.reservation_conflicts}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B7E76]">Deadline Risks:</span>
              <span className="font-mono font-bold text-amber-600">{ind.deadline_risks}</span>
            </div>
          </div>
          <div className="text-[10px] text-[#6B7E76] italic pt-1 border-t border-[#E6F2DD]">
            All vehicles crowd Station A (nearest), leaving B idle.
          </div>
        </div>

        {/* Coordinated */}
        <div className="bg-[#F7FAF5] border border-[#88BDA4]/40 rounded-md p-3 space-y-1.5">
          <div className="flex items-center justify-between border-b border-[#B1D3B9]/40 pb-1.5">
            <span className="font-bold text-[#659287]">Strategy B: EVoyage Coordinated</span>
            <span className="text-[10px] bg-[#E6F2DD] text-[#659287] border border-[#B1D3B9] px-1.5 py-0.5 rounded">
              Global Optimizer
            </span>
          </div>
          <div className="space-y-1 text-[#3D4F48]">
            <div className="flex justify-between">
              <span className="text-[#6B7E76]">Average Wait:</span>
              <span className="font-mono font-bold text-[#659287]">{coord.average_wait_minutes} min</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B7E76]">Aggregate Wait:</span>
              <span className="font-mono font-bold text-[#659287]">{coord.aggregate_wait_minutes} min</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B7E76]">Utilization:</span>
              <span className="font-mono font-bold text-[#659287]">{coord.charger_utilization_percent}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B7E76]">Conflicts:</span>
              <span className="font-mono font-bold text-[#659287]">{coord.reservation_conflicts}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B7E76]">Deadline Risks:</span>
              <span className="font-mono font-bold text-[#659287]">{coord.deadline_risks}</span>
            </div>
          </div>
          <div className="text-[10px] text-[#6B7E76] italic pt-1 border-t border-[#E6F2DD]">
            Distributes traffic by SOC urgency and deadlines.
          </div>
        </div>
      </div>
    </div>
  );
};
