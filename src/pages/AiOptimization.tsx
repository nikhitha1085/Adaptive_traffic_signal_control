import React, { useState } from 'react';
import {
  Cpu,
  Sliders,
  CheckCircle,
  HelpCircle,
  Clock,
  Car,
  TrendingUp,
  RefreshCw,
  Sparkles
} from 'lucide-react';
import { AiWeights, Direction, TrafficSnapshot } from '../types/traffic.js';
import { api } from '../services/api.js';

interface AiOptimizationProps {
  snapshot: TrafficSnapshot | null;
}

export const AiOptimization: React.FC<AiOptimizationProps> = ({ snapshot }) => {
  const [weights, setWeights] = useState<AiWeights>(
    snapshot?.aiWeights || {
      w1_vehicleCount: 0.35,
      w2_queueLength: 0.30,
      w3_waitingTime: 0.20,
      w4_density: 0.15,
      emergencyPriority: 100.0
    }
  );
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateMessage, setUpdateMessage] = useState<string | null>(null);

  if (!snapshot) return null;

  const { directions, aiDecisions, mode } = snapshot;
  const latestDecision = aiDecisions[0];

  const handleWeightChange = (key: keyof AiWeights, val: number) => {
    setWeights(prev => ({ ...prev, [key]: val }));
  };

  const handleSaveWeights = async () => {
    setIsUpdating(true);
    await api.updateAiWeights(weights);
    setIsUpdating(false);
    setUpdateMessage('Weights updated successfully in optimization engine.');
    setTimeout(() => setUpdateMessage(null), 3000);
  };

  const handleResetDefaults = async () => {
    const defaults: AiWeights = {
      w1_vehicleCount: 0.35,
      w2_queueLength: 0.30,
      w3_waitingTime: 0.20,
      w4_density: 0.15,
      emergencyPriority: 100.0
    };
    setWeights(defaults);
    await api.updateAiWeights(defaults);
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded-2xl bg-slate-900 border border-slate-800">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Cpu className="w-5 h-5 text-cyan-400" />
            <span>AI Dynamic Signal Optimization Engine</span>
          </h2>
          <p className="text-xs text-slate-400 font-mono mt-0.5">
            Multi-Objective Reinforcement / Demand Equilibrium Formulation
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-mono px-3 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">
            {mode === 'ADAPTIVE_AI' ? 'ADAPTIVE AI ENGAGED' : 'FIXED-TIME MODE (OVERRIDE)'}
          </span>
        </div>
      </div>

      {/* AI Decision Explanation Box (Section 6 & 16) */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900/90 to-slate-950 border border-slate-800 space-y-3">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-white">Live AI Decision Explanation Rationale</h3>
          </div>
          <span className="text-[11px] font-mono text-slate-400">
            Recorded at: {latestDecision?.timestamp || 'Waiting...'}
          </span>
        </div>

        {latestDecision ? (
          <div className="space-y-3 font-mono">
            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800/80 text-xs text-slate-200 leading-relaxed">
              <span className="text-cyan-400 font-bold block mb-1">DECISION JUSTIFICATION:</span>
              <p>{latestDecision.reason}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-500 block">Corridor Granted</span>
                <strong className="text-white text-sm">{latestDecision.selectedDirection}</strong>
              </div>
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-500 block">Peak Demand Score</span>
                <strong className="text-emerald-400 text-sm">
                  {(latestDecision.demandScore ?? (latestDecision.demandScores ? latestDecision.demandScores[latestDecision.selectedDirection as Direction] : 0) ?? 0).toFixed(1)}
                </strong>
              </div>
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-500 block">Allocated Green Duration</span>
                <strong className="text-cyan-300 text-sm">{latestDecision.greenDuration}s</strong>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-xs text-slate-400 font-mono py-4">Waiting for first cycle demand evaluation...</p>
        )}
      </div>

      {/* Demand Score Breakdown Table (Section 6) */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <span>Directional Demand Scoring Matrix</span>
          </h3>
          <span className="text-xs font-mono text-cyan-400">Real-Time Evaluation</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-xs">
            <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800 text-[11px]">
              <tr>
                <th className="py-2.5 px-3">Direction</th>
                <th className="py-2.5 px-3">Vehicle Count (w1)</th>
                <th className="py-2.5 px-3">Queue Length (w2)</th>
                <th className="py-2.5 px-3">Avg Waiting Time (w3)</th>
                <th className="py-2.5 px-3">Density (w4)</th>
                <th className="py-2.5 px-3">Calculated Demand Score</th>
                <th className="py-2.5 px-3">Signal State</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300 text-[11px]">
              {(['NORTH', 'SOUTH', 'EAST', 'WEST'] as Direction[]).map(dir => {
                const d = directions[dir];
                return (
                  <tr key={dir} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-2.5 px-3 text-white font-bold">{dir}</td>
                    <td className="py-2.5 px-3">{d.vehicleCount} veh</td>
                    <td className="py-2.5 px-3 text-amber-300">{d.queueLength} veh</td>
                    <td className="py-2.5 px-3 text-slate-200">{d.averageWaitingTime} s</td>
                    <td className="py-2.5 px-3 text-slate-200">{d.density.toFixed(1)}%</td>
                    <td className="py-2.5 px-3 text-emerald-400 font-bold text-sm">
                      {d.demandScore.toFixed(1)}
                    </td>
                    <td className="py-2.5 px-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${d.signalColor === 'GREEN' ? 'bg-emerald-500/20 text-emerald-300' : d.signalColor === 'YELLOW' ? 'bg-amber-500/20 text-amber-300' : 'bg-rose-500/20 text-rose-300'}`}>
                        {d.signalColor}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Interactive Weight Adjustment Sliders (Section 6 & 16) */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Sliders className="w-4 h-4 text-cyan-400" />
              <span>Multi-Factor Demand Score Weights Customization</span>
            </h3>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Tune optimization trade-offs between queue clearance and waiting times
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleResetDefaults}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-mono font-medium"
            >
              Reset Defaults
            </button>
            <button
              onClick={handleSaveWeights}
              disabled={isUpdating}
              className="px-4 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-mono font-bold transition-all shadow-md"
            >
              {isUpdating ? 'Saving...' : 'Apply Weights'}
            </button>
          </div>
        </div>

        {updateMessage && (
          <div className="p-2.5 rounded-lg bg-emerald-500/20 text-emerald-300 text-xs font-mono border border-emerald-500/40">
            {updateMessage}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 font-mono text-xs">
          {/* w1: Vehicle Count */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-400">w1 (Vehicle Count):</span>
              <strong className="text-white">{weights.w1_vehicleCount.toFixed(2)}</strong>
            </div>
            <input
              type="range"
              min="0.05"
              max="1.0"
              step="0.05"
              value={weights.w1_vehicleCount}
              onChange={e => handleWeightChange('w1_vehicleCount', parseFloat(e.target.value))}
              className="w-full accent-cyan-400"
            />
          </div>

          {/* w2: Queue Length */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-400">w2 (Queue Length):</span>
              <strong className="text-white">{weights.w2_queueLength.toFixed(2)}</strong>
            </div>
            <input
              type="range"
              min="0.05"
              max="1.0"
              step="0.05"
              value={weights.w2_queueLength}
              onChange={e => handleWeightChange('w2_queueLength', parseFloat(e.target.value))}
              className="w-full accent-cyan-400"
            />
          </div>

          {/* w3: Waiting Time */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-400">w3 (Waiting Time):</span>
              <strong className="text-white">{weights.w3_waitingTime.toFixed(2)}</strong>
            </div>
            <input
              type="range"
              min="0.05"
              max="1.0"
              step="0.05"
              value={weights.w3_waitingTime}
              onChange={e => handleWeightChange('w3_waitingTime', parseFloat(e.target.value))}
              className="w-full accent-cyan-400"
            />
          </div>

          {/* w4: Density */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-400">w4 (Approach Density):</span>
              <strong className="text-white">{weights.w4_density.toFixed(2)}</strong>
            </div>
            <input
              type="range"
              min="0.05"
              max="1.0"
              step="0.05"
              value={weights.w4_density}
              onChange={e => handleWeightChange('w4_density', parseFloat(e.target.value))}
              className="w-full accent-cyan-400"
            />
          </div>
        </div>
      </div>

      {/* Historical AI Decisions Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-cyan-400" />
            <span>AI Optimization Decision History</span>
          </h3>
          <span className="text-xs font-mono text-slate-400">
            Total Logged: <strong className="text-white">{aiDecisions.length}</strong>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-xs">
            <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800 text-[11px]">
              <tr>
                <th className="py-2.5 px-3">Timestamp</th>
                <th className="py-2.5 px-3">Selected Direction</th>
                <th className="py-2.5 px-3">Demand Score</th>
                <th className="py-2.5 px-3">Green Time Granted</th>
                <th className="py-2.5 px-3">Decision Explanation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300 text-[11px]">
              {aiDecisions.map((dec) => (
                <tr key={dec.id} className="hover:bg-slate-800/30">
                  <td className="py-2.5 px-3 text-slate-400">{dec.timestamp}</td>
                  <td className="py-2.5 px-3 text-cyan-300 font-bold">{dec.selectedDirection}</td>
                  <td className="py-2.5 px-3 text-emerald-400 font-bold">
                    {(dec.demandScore ?? (dec.demandScores ? dec.demandScores[dec.selectedDirection as Direction] : 0) ?? 0).toFixed(1)}
                  </td>
                  <td className="py-2.5 px-3 text-white">{dec.greenDuration}s</td>
                  <td className="py-2.5 px-3 text-slate-300 max-w-md truncate">{dec.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
