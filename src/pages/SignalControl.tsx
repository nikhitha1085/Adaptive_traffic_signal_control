import React, { useState } from 'react';
import {
  TrafficCone,
  Cpu,
  Clock,
  Zap,
  ArrowUp,
  ArrowDown,
  ArrowRight,
  ArrowLeft,
  Sliders,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { Direction, SignalColor, SignalMode, TrafficSnapshot } from '../types/traffic.js';
import { api } from '../services/api.js';

interface SignalControlProps {
  snapshot: TrafficSnapshot | null;
}

export const SignalControl: React.FC<SignalControlProps> = ({ snapshot }) => {
  const [isSwitching, setIsSwitching] = useState(false);

  if (!snapshot) return null;

  const { signalState, directions, mode } = snapshot;

  const handleModeSwitch = async (newMode: SignalMode) => {
    setIsSwitching(true);
    await api.setSignalMode(newMode);
    setIsSwitching(false);
  };

  const handleTriggerAiOptimize = async () => {
    await api.triggerOptimize();
  };

  const getSignalBulbClass = (activeColor: SignalColor, targetBulb: SignalColor) => {
    const isActive = activeColor === targetBulb;
    if (!isActive) return 'bg-slate-800 opacity-25 border-slate-700';

    switch (targetBulb) {
      case 'RED':
        return 'bg-rose-500 shadow-lg shadow-rose-500/80 border-rose-400 opacity-100 animate-pulse';
      case 'YELLOW':
        return 'bg-amber-400 shadow-lg shadow-amber-400/80 border-amber-300 opacity-100 animate-pulse';
      case 'GREEN':
        return 'bg-emerald-400 shadow-lg shadow-emerald-400/80 border-emerald-300 opacity-100';
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Page Title & Mode Selector */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded-2xl bg-slate-900 border border-slate-800">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <TrafficCone className="w-5 h-5 text-amber-400" />
            <span>Dedicated Traffic Signal Controllers</span>
          </h2>
          <p className="text-xs text-slate-400 font-mono mt-0.5">
            Phase Timing & Signal Actuation • Intersection INT-001
          </p>
        </div>

        {/* Mode Toggle Buttons */}
        <div className="flex items-center gap-2 bg-slate-950 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => handleModeSwitch('FIXED_TIME')}
            disabled={isSwitching}
            className={`px-4 py-2 rounded-lg text-xs font-mono font-bold transition-all ${
              mode === 'FIXED_TIME'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            MODE 1: FIXED-TIME
          </button>
          <button
            onClick={() => handleModeSwitch('ADAPTIVE_AI')}
            disabled={isSwitching}
            className={`px-4 py-2 rounded-lg text-xs font-mono font-bold transition-all ${
              mode === 'ADAPTIVE_AI'
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            MODE 2: ADAPTIVE AI
          </button>
        </div>
      </div>

      {/* Main Signal Heads Grid (North, South, East, West) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {(['NORTH', 'SOUTH', 'EAST', 'WEST'] as Direction[]).map(dir => {
          const dirState = directions[dir];
          const activeSignal = signalState.signals[dir];
          const isGreen = activeSignal === 'GREEN';
          const isYellow = activeSignal === 'YELLOW';
          const isRed = activeSignal === 'RED';

          const Icon = dir === 'NORTH' ? ArrowUp : dir === 'SOUTH' ? ArrowDown : dir === 'EAST' ? ArrowRight : ArrowLeft;

          return (
            <div
              key={dir}
              className={`rounded-2xl border p-5 flex flex-col items-center justify-between transition-all ${
                isGreen
                  ? 'bg-gradient-to-b from-slate-900 to-emerald-950/20 border-emerald-500/40 shadow-xl shadow-emerald-500/10'
                  : isYellow
                  ? 'bg-gradient-to-b from-slate-900 to-amber-950/20 border-amber-500/40 shadow-xl shadow-amber-500/10'
                  : 'bg-slate-900/90 border-slate-800'
              }`}
            >
              {/* Direction Header */}
              <div className="w-full flex items-center justify-between border-b border-slate-800/80 pb-3 mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-slate-800 flex items-center justify-center text-cyan-400">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white font-mono">{dir}</h3>
                    <span className="text-[10px] text-slate-400 font-mono">Approach</span>
                  </div>
                </div>

                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${
                    isGreen
                      ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                      : isYellow
                      ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                      : 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                  }`}
                >
                  {activeSignal}
                </span>
              </div>

              {/* Physical Traffic Signal Enclosure Head */}
              <div className="w-24 bg-slate-950 border-2 border-slate-700/80 rounded-2xl p-3 flex flex-col items-center gap-3 shadow-2xl shadow-black/80 my-2">
                {/* Red Lamp */}
                <div
                  className={`w-14 h-14 rounded-full border-2 transition-all flex items-center justify-center ${getSignalBulbClass(
                    activeSignal,
                    'RED'
                  )}`}
                >
                  {isRed && <span className="text-white text-xs font-mono font-bold">{signalState.remainingTime}s</span>}
                </div>

                {/* Yellow Lamp */}
                <div
                  className={`w-14 h-14 rounded-full border-2 transition-all flex items-center justify-center ${getSignalBulbClass(
                    activeSignal,
                    'YELLOW'
                  )}`}
                >
                  {isYellow && <span className="text-slate-950 text-xs font-mono font-bold">{signalState.remainingTime}s</span>}
                </div>

                {/* Green Lamp */}
                <div
                  className={`w-14 h-14 rounded-full border-2 transition-all flex items-center justify-center ${getSignalBulbClass(
                    activeSignal,
                    'GREEN'
                  )}`}
                >
                  {isGreen && <span className="text-slate-950 text-xs font-mono font-bold">{signalState.remainingTime}s</span>}
                </div>
              </div>

              {/* Approach Demand & Real-Time Stats */}
              <div className="w-full mt-4 pt-3 border-t border-slate-800/80 space-y-1.5 font-mono text-xs text-slate-300">
                <div className="flex justify-between">
                  <span className="text-slate-400">Demand Score:</span>
                  <strong className="text-emerald-400 font-bold">{dirState.demandScore.toFixed(1)}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Vehicle Count:</span>
                  <strong className="text-white">{dirState.vehicleCount}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Queue Length:</span>
                  <strong className={dirState.queueLength > 8 ? 'text-rose-400' : 'text-slate-300'}>
                    {dirState.queueLength} veh
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Avg Wait Time:</span>
                  <strong className={dirState.averageWaitingTime > 20 ? 'text-amber-400' : 'text-slate-300'}>
                    {dirState.averageWaitingTime}s
                  </strong>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Signal Cycle & Timing Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Phase State Machine Overview */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-cyan-400" />
            <span>Cycle Sequence & State Machine</span>
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center font-mono">
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
              <span className="text-[10px] text-slate-500 uppercase block">Current Phase</span>
              <span className="text-xs font-bold text-cyan-300">{signalState.currentPhase.replace(/_/g, ' ')}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
              <span className="text-[10px] text-slate-500 uppercase block">Remaining Time</span>
              <span className="text-xl font-bold text-white">{signalState.remainingTime}s</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
              <span className="text-[10px] text-slate-500 uppercase block">Next Phase</span>
              <span className="text-xs font-bold text-slate-300">{signalState.nextPhase.replace(/_/g, ' ')}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
              <span className="text-[10px] text-slate-500 uppercase block">Nominal Cycle</span>
              <span className="text-base font-bold text-emerald-400">{signalState.cycleTime}s</span>
            </div>
          </div>

          {/* Operational Logic Note */}
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs text-slate-300 space-y-2">
            <h4 className="font-semibold text-white flex items-center gap-1.5 text-xs font-mono">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              {mode === 'ADAPTIVE_AI' ? 'Adaptive AI Allocation Engine Active' : 'Fixed-Time Standard Schedule Active'}
            </h4>
            <p className="text-slate-400 text-xs leading-relaxed">
              {mode === 'ADAPTIVE_AI'
                ? 'Signal durations are dynamically evaluated on every cycle transition based on directional vehicle queues, approach densities, and cumulative waiting delays. Green times expand up to 60s for congested corridors and compress to 15s for low-density approaches.'
                : 'Traffic signals cycle sequentially on a pre-timed 70s schedule (30s green, 5s yellow per axis) regardless of vehicle queues or idling delays.'}
            </p>
          </div>
        </div>

        {/* Manual Trigger & Emergency Overrides */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" />
              <span>Optimization Manual Controls</span>
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Force an immediate re-evaluation of demand scores or cycle through phase splits for demonstration.
            </p>

            <button
              onClick={handleTriggerAiOptimize}
              className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-600 hover:from-teal-400 hover:to-cyan-500 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all shadow-md active:scale-98"
            >
              Re-Calculate AI Demand Splits
            </button>
          </div>

          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] font-mono text-slate-400">
            <span className="text-slate-500 block">Current Operating Axiom:</span>
            <strong className="text-cyan-300">
              {mode === 'ADAPTIVE_AI' ? 'DYNAMIC MULTI-FACTOR EQUILIBRIUM' : 'DETERMINISTIC FIXED TIME'}
            </strong>
          </div>
        </div>
      </div>
    </div>
  );
};
