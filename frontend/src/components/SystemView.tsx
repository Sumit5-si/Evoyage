import React, { useState } from 'react';
import { MetricCards } from './MetricCards';
import { GeminiAIDispatchBox } from './GeminiAIDispatchBox';
import { SimulationControls } from './SimulationControls';
import { LiveMap } from './LiveMap';
import { StationsOverview } from './StationsOverview';
import { AssignmentTable } from './AssignmentTable';
import { DecisionExplanation } from './DecisionExplanation';
import { StrategyComparison } from './StrategyComparison';
import { DashboardState } from '../types';

interface SystemViewProps {
  state: DashboardState;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  onOptimize: () => void;
  onFailCharger: (chargerId: string) => void;
  onRecoverCharger: (chargerId: string) => void;
  onSocChange: (evId: string, soc: number) => void;
  onEvArrival: (evId: string) => void;
  onRefreshAI: () => Promise<void>;
}

export const SystemView: React.FC<SystemViewProps> = ({
  state,
  onStart,
  onPause,
  onReset,
  onOptimize,
  onFailCharger,
  onRecoverCharger,
  onSocChange,
  onEvArrival,
  onRefreshAI
}) => {
  const [selectedEvId, setSelectedEvId] = useState<string>('EV-01');

  const selectedEV = state.evs.find((e) => e.id === selectedEvId) || state.evs[0] || null;
  const selectedAssignment = state.assignments.find((a) => a.ev_id === selectedEvId) || state.assignments[0] || null;
  const selectedStation = selectedAssignment
    ? state.stations.find((s) => s.id === selectedAssignment.station_id) || null
    : null;

  return (
    <div className="flex-1 px-6 pb-6 space-y-4">
      {/* KPI Ribbon */}
      <MetricCards metrics={state.metrics} />

      {/* AI Dispatch Box */}
      <GeminiAIDispatchBox
        aiSummary={state.ai_summary}
        evs={state.evs}
        stations={state.stations}
        chargers={state.chargers}
        assignments={state.assignments}
        onRefreshAI={onRefreshAI}
        onSelectEV={(id) => setSelectedEvId(id)}
      />

      {/* Simulation Controls */}
      <SimulationControls
        chargers={state.chargers}
        running={state.simulation.running}
        onStart={onStart}
        onPause={onPause}
        onReset={onReset}
        onOptimize={onOptimize}
        onFailCharger={onFailCharger}
        onRecoverCharger={onRecoverCharger}
        onSocChange={onSocChange}
        onEvArrival={onEvArrival}
      />

      {/* Map + Stations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 h-[460px]">
          <LiveMap
            evs={state.evs}
            stations={state.stations}
            chargers={state.chargers}
            assignments={state.assignments}
            selectedEvId={selectedEvId}
            onSelectEV={(id) => setSelectedEvId(id)}
          />
        </div>

        <div className="lg:col-span-5 h-[460px] overflow-y-auto">
          <StationsOverview
            stations={state.stations}
            chargers={state.chargers}
            assignments={state.assignments}
            queues={state.queues}
            onFailCharger={onFailCharger}
            onRecoverCharger={onRecoverCharger}
            onSelectEV={(id) => setSelectedEvId(id)}
          />
        </div>
      </div>

      {/* Assignment Table + Decision */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7">
          <AssignmentTable
            evs={state.evs}
            assignments={state.assignments}
            stations={state.stations}
            selectedEvId={selectedEvId}
            onSelectEV={(id) => setSelectedEvId(id)}
          />
        </div>

        <div className="lg:col-span-5">
          <DecisionExplanation
            ev={selectedEV}
            assignment={selectedAssignment}
            station={selectedStation}
          />
        </div>
      </div>

      {/* Strategy Comparison */}
      <div>
        <StrategyComparison comparison={state.comparison} />
      </div>
    </div>
  );
};
