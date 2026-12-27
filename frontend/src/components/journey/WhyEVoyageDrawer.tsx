import React, { useState } from 'react';
import { Sparkles, ChevronDown, ChevronUp, X, ShieldCheck } from 'lucide-react';
import { ExplainablePayload } from '../../types';

interface WhyEVoyageDrawerProps {
  explanation: ExplainablePayload;
  onClose: () => void;
}

export const WhyEVoyageDrawer: React.FC<WhyEVoyageDrawerProps> = ({
  explanation,
  onClose
}) => {
  const [showTechnical, setShowTechnical] = useState(false);

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white border border-[#B1D3B9] rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="bg-[#E6F2DD] px-5 py-4 border-b border-[#B1D3B9] flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-[#659287] text-white flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#659287]">Explainable AI Architecture</div>
              <h2 className="text-sm font-bold text-[#1F2925]">Why EVoyage?</h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-white/70 hover:bg-white text-[#6B7E76] flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          
          {/* Headline & Summary */}
          <div className="p-3.5 bg-[#E6F2DD]/40 border border-[#B1D3B9] rounded-xl space-y-1">
            <h3 className="text-xs font-bold text-[#1F2925]">{explanation.headline}</h3>
            <p className="text-xs text-[#2D3A35] leading-relaxed">
              {explanation.consumer_summary}
            </p>
          </div>

          {/* 4-Part Structured Explanation */}
          <div className="space-y-2.5 text-xs divide-y divide-[#E6F2DD]">
            <div className="pt-2">
              <span className="font-bold text-[#659287] text-[11px] uppercase tracking-wider">What happened?</span>
              <p className="text-[#2D3A35] mt-0.5">{explanation.what_happened}</p>
            </div>

            <div className="pt-2">
              <span className="font-bold text-[#659287] text-[11px] uppercase tracking-wider">Why is this relevant?</span>
              <p className="text-[#2D3A35] mt-0.5">{explanation.why}</p>
            </div>

            <div className="pt-2">
              <span className="font-bold text-[#659287] text-[11px] uppercase tracking-wider">What changed?</span>
              <p className="text-[#2D3A35] mt-0.5">{explanation.what_changed}</p>
            </div>

            <div className="pt-2">
              <span className="font-bold text-[#659287] text-[11px] uppercase tracking-wider">What did EVoyage do?</span>
              <p className="text-[#2D3A35] mt-0.5">{explanation.what_evoyage_did}</p>
            </div>

            <div className="pt-2">
              <span className="font-bold text-[#659287] text-[11px] uppercase tracking-wider">Why this station?</span>
              <p className="text-[#2D3A35] mt-0.5">{explanation.why_this_station}</p>
            </div>
          </div>

          {/* Technical Details Accordion */}
          <div className="pt-2 border-t border-[#E6F2DD]">
            <button
              onClick={() => setShowTechnical(!showTechnical)}
              className="w-full flex items-center justify-between text-xs font-semibold text-[#659287] hover:text-[#52796F] py-1"
            >
              <span>{showTechnical ? 'Hide Technical Parameters' : 'View Technical Parameters & Metrics'}</span>
              {showTechnical ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {showTechnical && (
              <div className="mt-2 p-3 bg-gray-50 border border-gray-200 rounded-xl space-y-1.5 text-[11px] font-mono text-[#2D3A35]">
                {Object.entries(explanation.technical_details || {}).map(([key, val]) => (
                  <div key={key} className="flex justify-between border-b border-gray-200/60 pb-1">
                    <span className="text-[#6B7E76]">{key}:</span>
                    <span className="font-bold text-[#1F2925]">{String(val)}</span>
                  </div>
                ))}
                <div className="pt-1 text-[10px] text-[#6B7E76] italic font-sans flex items-center space-x-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#659287]" />
                  <span>Verified with Atomic Reservation Manager Lock</span>
                </div>
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};
