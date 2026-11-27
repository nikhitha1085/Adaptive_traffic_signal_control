import React from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  AlertTriangle,
  Siren,
  Cpu,
  Clock,
  Activity,
  Layers
} from 'lucide-react';
import { SignalMode, TrafficSnapshot } from '../types/traffic.js';
import { api } from '../services/api.js';

interface HeaderProps {
  snapshot: TrafficSnapshot | null;
  onOpenEmergencyModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({ snapshot, onOpenEmergencyModal }) => {
  const isRunning = snapshot?.status === 'RUNNING';
  const mode = snapshot?.mode || 'ADAPTIVE_AI';
  const emergencyActive = snapshot?.signalState.emergencyActive;
  const emergencyDir = snapshot?.signalState.emergencyDirection;
  const emergencyVeh = snapshot?.signalState.emergencyVehicleId;

  const handleTogglePlay = async () => {
    if (isRunning) {
      await api.pauseSimulation();
    } else {
      await api.startSimulation();
    }
  };

  const handleToggleMode = async () => {
    const nextMode: SignalMode = mode === 'ADAPTIVE_AI' ? 'FIXED_TIME' : 'ADAPTIVE_AI';
    await api.setSignalMode(nextMode);
  };

  const handleReset = async () => {
    await api.resetSimulation(snapshot?.scenario || 'Demo: 50-25-15-10');
  };

  return (
    <header className="bg-slate-950/95 border-b border-slate-800/80 px-5 py-3 sticky top-0 z-30 backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Title & Engine Mode */}
        <div className="flex items-center gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <span>Adaptive Traffic Signal & V2I Control Center</span>
            </h2>
            <div className="flex items-center gap-2 mt-0.5 text-[11px] font-mono">
              <span className="text-slate-400">Intersection:</span>
              <span className="text-cyan-400 font-semibold">INT-001 (4-Way Urban)</span>
              <span className="text-slate-600">•</span>
              <span className="text-slate-400">Engine:</span>
              <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded bg-amber-500/10 border border-amber-500/20 text-amber-400 font-semibold text-[10px]">
                <Layers className="w-2.5 h-2.5" />
                SIMULATION MODE: MOCK (Physics Active)
              </span>
            </div>
          </div>
        </div>

        {/* Live Status Indicators & Controls */}
        <div className="flex items-center gap-3">
          {/* Signal Mode Toggle */}
          <button
            id="btn-header-mode-toggle"
            onClick={handleToggleMode}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold font-mono flex items-center gap-1.5 border transition-all ${
              mode === 'ADAPTIVE_AI'
                ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300 shadow-sm shadow-emerald-500/10'
                : 'bg-indigo-500/15 border-indigo-500/30 text-indigo-300 shadow-sm shadow-indigo-500/10'
            }`}
            title="Click to toggle between Adaptive AI and Fixed-Time Signal Mode"
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>MODE: {mode === 'ADAPTIVE_AI' ? 'ADAPTIVE AI' : 'FIXED-TIME'}</span>
          </button>

          {/* Simulation Time */}
          <div className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-slate-300 flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            <span>Sim Time: <strong className="text-white">{snapshot ? `${snapshot.simulationTime.toFixed(1)}s` : '0.0s'}</strong></span>
          </div>

          {/* Quick Play/Pause & Reset */}
          <div className="flex items-center bg-slate-900 rounded-lg border border-slate-800 p-0.5">
            <button
              id="btn-header-play-pause"
              onClick={handleTogglePlay}
              className={`p-1.5 rounded-md text-xs font-medium transition-all ${
                isRunning
                  ? 'bg-amber-500/20 text-amber-300 hover:bg-amber-500/30'
                  : 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30'
              }`}
              title={isRunning ? 'Pause Simulation' : 'Start Simulation'}
            >
              {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
            <button
              id="btn-header-reset"
              onClick={handleReset}
              className="p-1.5 rounded-md text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-all"
              title="Reset Simulation"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Emergency Vehicle Dispatch Button */}
          <button
            id="btn-header-dispatch-emergency"
            onClick={onOpenEmergencyModal}
            className="px-3 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm shadow-rose-500/10 active:scale-95"
          >
            <Siren className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
            <span>Emergency Priority</span>
          </button>
        </div>
      </div>

      {/* Emergency Active Alert Banner */}
      {emergencyActive && (
        <div className="mt-2.5 px-3 py-1.5 rounded-lg bg-rose-500/20 border border-rose-500/40 text-rose-200 text-xs font-medium flex items-center justify-between animate-pulse">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>
              <strong>EMERGENCY PREEMPTION ACTIVE:</strong> {emergencyVeh || 'Ambulance'} approaching from{' '}
              <span className="font-bold underline uppercase">{emergencyDir}</span>. Priority signal clearance granted.
            </span>
          </div>
          <span className="text-[10px] font-mono uppercase tracking-wider bg-rose-600 text-white px-2 py-0.5 rounded font-bold">
            HIGH PRIORITY
          </span>
        </div>
      )}
    </header>
  );
};
