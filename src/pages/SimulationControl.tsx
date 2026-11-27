import React, { useState } from 'react';
import {
  Play,
  Pause,
  Square,
  RotateCcw,
  Zap,
  Layers,
  Sliders,
  CheckCircle,
  AlertTriangle,
  Car
} from 'lucide-react';
import { TrafficSnapshot } from '../types/traffic.js';
import { api } from '../services/api.js';

interface SimulationControlProps {
  snapshot: TrafficSnapshot | null;
}

export const SimulationControl: React.FC<SimulationControlProps> = ({ snapshot }) => {
  const [selectedScenario, setSelectedScenario] = useState<string>(
    snapshot?.scenario || 'Demo: 50-25-15-10'
  );
  const [speed, setSpeed] = useState<number>(snapshot?.speedMultiplier || 1);
  const [isLoading, setIsLoading] = useState(false);

  // Custom simulation sliders
  const [vehicleCountSlider, setVehicleCountSlider] = useState(80);
  const [avRatio, setAvRatio] = useState(30);
  const [cvRatio, setCvRatio] = useState(40);

  if (!snapshot) return null;

  const isRunning = snapshot.status === 'RUNNING';

  const handleStart = async () => {
    setIsLoading(true);
    await api.startSimulation();
    setIsLoading(false);
  };

  const handlePause = async () => {
    setIsLoading(true);
    await api.pauseSimulation();
    setIsLoading(false);
  };

  const handleStop = async () => {
    setIsLoading(true);
    await api.stopSimulation();
    setIsLoading(false);
  };

  const handleReset = async (scenarioName = selectedScenario) => {
    setIsLoading(true);
    await api.resetSimulation(scenarioName);
    setIsLoading(false);
  };

  const handleSpeedChange = async (multiplier: number) => {
    setSpeed(multiplier);
    await api.setSpeedMultiplier(multiplier);
  };

  const scenarios = [
    {
      id: 'Demo: 50-25-15-10',
      title: 'Demo Scenario (North 50, South 25, East 15, West 10)',
      desc: 'Benchmark scenario explicitly highlighting demand imbalance and adaptive green wave allocation.'
    },
    {
      id: 'Normal Traffic',
      title: 'Normal Urban Traffic',
      desc: 'Balanced 15-20 vehicles per corridor with steady clearance flows.'
    },
    {
      id: 'Heavy Traffic',
      title: 'Heavy Uniform Density',
      desc: 'Near-capacity saturation on all 4 directions requiring dynamic phase optimization.'
    },
    {
      id: 'Rush Hour',
      title: 'Rush Hour Commute',
      desc: 'Severe directional tidal flows with critical queues on primary arterials.'
    },
    {
      id: 'Low Traffic',
      title: 'Low Night Traffic',
      desc: 'Minimal vehicles, allowing responsive instant green call on approach.'
    },
    {
      id: 'Emergency Scenario',
      title: 'Emergency Priority Preemption',
      desc: 'Simulates active ambulance/fire corridor clearance overriding general flow.'
    },
    {
      id: 'AV Heavy Scenario',
      title: '80% Autonomous Vehicle Fleet',
      desc: 'High connected & autonomous fleet compliance demonstrating precision green-wave harmonization.'
    }
  ];

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded-2xl bg-slate-900 border border-slate-800">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-400" />
            <span>Simulation Execution & Scenario Controller</span>
          </h2>
          <p className="text-xs text-slate-400 font-mono mt-0.5">
            Physics Loop • Time Compression • Traffic Demands
          </p>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs">
          <span className="text-slate-400">Current Status:</span>
          <span
            className={`px-3 py-1 rounded-lg font-bold border ${
              isRunning
                ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                : 'bg-amber-500/15 border-amber-500/30 text-amber-400'
            }`}
          >
            {snapshot.status}
          </span>
        </div>
      </div>

      {/* Control Deck: Play/Pause/Stop/Reset & Speed Multipliers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Playback Action Buttons */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <h3 className="text-sm font-bold text-white">Playback State Actions</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <button
              onClick={handleStart}
              disabled={isRunning || isLoading}
              className="py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 font-bold text-xs flex flex-col items-center gap-1.5 transition-all shadow-md active:scale-95"
            >
              <Play className="w-4 h-4" />
              <span>START</span>
            </button>

            <button
              onClick={handlePause}
              disabled={!isRunning || isLoading}
              className="py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 font-bold text-xs flex flex-col items-center gap-1.5 transition-all shadow-md active:scale-95"
            >
              <Pause className="w-4 h-4" />
              <span>PAUSE</span>
            </button>

            <button
              onClick={handleStop}
              disabled={!isRunning || isLoading}
              className="py-3 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-40 text-white font-bold text-xs flex flex-col items-center gap-1.5 transition-all shadow-md active:scale-95"
            >
              <Square className="w-4 h-4" />
              <span>STOP</span>
            </button>

            <button
              onClick={() => handleReset()}
              disabled={isLoading}
              className="py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex flex-col items-center gap-1.5 transition-all active:scale-95"
            >
              <RotateCcw className="w-4 h-4" />
              <span>RESET</span>
            </button>
          </div>
        </div>

        {/* Speed Multiplier Selectors (0.5x, 1x, 2x, 5x, 10x) */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">Simulation Time Compression</h3>
            <span className="text-xs font-mono text-cyan-400 font-bold">{speed}x Realtime</span>
          </div>

          <div className="grid grid-cols-5 gap-2 font-mono">
            {[0.5, 1, 2, 5, 10].map(s => (
              <button
                key={s}
                onClick={() => handleSpeedChange(s)}
                className={`py-3 rounded-xl border text-xs font-bold transition-all ${
                  speed === s
                    ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-md shadow-cyan-500/20'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                }`}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Traffic Scenarios List */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Layers className="w-4 h-4 text-cyan-400" />
          <span>Preset Simulation Scenarios</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {scenarios.map(sc => {
            const isSelected = selectedScenario === sc.id;
            return (
              <div
                key={sc.id}
                onClick={() => {
                  setSelectedScenario(sc.id);
                  handleReset(sc.id);
                }}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-cyan-950/20 border-cyan-500/50 shadow-md shadow-cyan-500/10'
                    : 'bg-slate-950 border-slate-800/80 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <h4 className="text-xs font-bold text-white font-mono">{sc.title}</h4>
                  {isSelected && (
                    <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 text-[10px] font-mono font-bold">
                      ACTIVE
                    </span>
                  )}
                </div>
                <p className="text-slate-400 text-xs leading-relaxed">{sc.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Custom Configuration Sliders */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Sliders className="w-4 h-4 text-emerald-400" />
          <span>Custom Traffic Generation Parameters</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-mono text-xs">
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-400">Total Vehicle Rate:</span>
              <strong className="text-white">{vehicleCountSlider} veh</strong>
            </div>
            <input
              type="range"
              min="20"
              max="200"
              step="10"
              value={vehicleCountSlider}
              onChange={e => setVehicleCountSlider(Number(e.target.value))}
              className="w-full accent-cyan-400"
            />
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-400">Autonomous Ratio (% AV):</span>
              <strong className="text-emerald-400">{avRatio}%</strong>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={avRatio}
              onChange={e => setAvRatio(Number(e.target.value))}
              className="w-full accent-emerald-400"
            />
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-400">Connected Ratio (% CV):</span>
              <strong className="text-cyan-400">{cvRatio}%</strong>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={cvRatio}
              onChange={e => setCvRatio(Number(e.target.value))}
              className="w-full accent-cyan-400"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
