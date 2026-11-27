import React from 'react';
import {
  Car,
  Clock,
  Gauge,
  Activity,
  Radio,
  Cpu,
  TrendingDown,
  Layers,
  ShieldCheck,
  AlertCircle,
  ArrowUp,
  ArrowDown,
  ArrowRight,
  ArrowLeft,
  ChevronRight
} from 'lucide-react';
import { TrafficSnapshot } from '../types/traffic.js';
import { TabId } from '../components/Navigation.js';

interface DashboardOverviewProps {
  snapshot: TrafficSnapshot | null;
  onNavigate: (tab: TabId) => void;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({ snapshot, onNavigate }) => {
  if (!snapshot) {
    return (
      <div className="flex-1 p-8 flex items-center justify-center text-slate-400 font-mono text-xs">
        <Activity className="w-5 h-5 animate-spin mr-2 text-cyan-400" />
        Connecting to traffic simulation engine...
      </div>
    );
  }

  const { latestMetrics: m, signalState, directions, vehicles, aiDecisions, recentV2IMessages } = snapshot;
  const connectedCount = vehicles.filter(v => v.connected).length;
  const autonomousCount = vehicles.filter(v => v.autonomous).length;
  const latestAiDecision = aiDecisions[0];

  const getCongestionBadgeColor = (level: string) => {
    switch (level) {
      case 'CRITICAL': return 'bg-rose-500/20 text-rose-400 border-rose-500/30';
      case 'HIGH': return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
      case 'MEDIUM': return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30';
      default: return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
    }
  };

  const getSignalDot = (color: string) => {
    switch (color) {
      case 'GREEN': return 'bg-emerald-500 shadow-emerald-500/50';
      case 'YELLOW': return 'bg-amber-400 shadow-amber-400/50';
      default: return 'bg-rose-500 shadow-rose-500/50';
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Top Banner / System Status */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900/90 to-slate-950 border border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
            <h2 className="text-base font-bold text-white tracking-tight">Real-Time Traffic & V2I Telemetry</h2>
          </div>
          <p className="text-xs text-slate-400 font-mono mt-0.5">
            Scenario: <span className="text-cyan-400 font-semibold">{snapshot.scenario}</span> • Mode: <span className="text-emerald-400 font-semibold">{snapshot.mode}</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right font-mono">
            <div className="text-[10px] text-slate-400 uppercase tracking-wider">Overall Congestion</div>
            <span className={`inline-block px-2 py-0.5 rounded text-xs font-bold border ${getCongestionBadgeColor(m.congestionLevel)}`}>
              {m.congestionLevel}
            </span>
          </div>

          <div className="text-right font-mono pl-3 border-l border-slate-800">
            <div className="text-[10px] text-slate-400 uppercase tracking-wider">Signal Efficiency</div>
            <span className="text-sm font-bold text-emerald-400">{m.signalEfficiency}%</span>
          </div>
        </div>
      </div>

      {/* Primary KPI Grid (12 key telemetry indicators) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* Active Vehicles */}
        <div className="bg-slate-900/90 border border-slate-800/80 rounded-xl p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-medium">Active Vehicles</span>
            <Car className="w-4 h-4 text-cyan-400" />
          </div>
          <div>
            <div className="text-2xl font-bold font-mono text-white">{m.activeVehicles}</div>
            <div className="text-[10px] text-slate-500 font-mono mt-0.5">Total completed: {m.totalCompletedVehicles}</div>
          </div>
        </div>

        {/* Average Speed */}
        <div className="bg-slate-900/90 border border-slate-800/80 rounded-xl p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-medium">Average Speed</span>
            <Gauge className="w-4 h-4 text-teal-400" />
          </div>
          <div>
            <div className="text-2xl font-bold font-mono text-cyan-300">{m.averageSpeed} <span className="text-xs font-normal text-slate-400">km/h</span></div>
            <div className="text-[10px] text-slate-500 font-mono mt-0.5">Speed limit: 50 km/h</div>
          </div>
        </div>

        {/* Average Waiting Time */}
        <div className="bg-slate-900/90 border border-slate-800/80 rounded-xl p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-medium">Avg Waiting Time</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div>
            <div className="text-2xl font-bold font-mono text-amber-300">{m.averageWaitingTime} <span className="text-xs font-normal text-slate-400">s</span></div>
            <div className="text-[10px] text-slate-500 font-mono mt-0.5">Total stops: {m.totalStops}</div>
          </div>
        </div>

        {/* Total Queue Length */}
        <div className="bg-slate-900/90 border border-slate-800/80 rounded-xl p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-medium">Total Queue</span>
            <TrendingDown className="w-4 h-4 text-rose-400" />
          </div>
          <div>
            <div className="text-2xl font-bold font-mono text-rose-300">{m.totalQueueLength} <span className="text-xs font-normal text-slate-400">veh</span></div>
            <div className="text-[10px] text-slate-500 font-mono mt-0.5">Across 4 approaches</div>
          </div>
        </div>

        {/* Throughput */}
        <div className="bg-slate-900/90 border border-slate-800/80 rounded-xl p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-medium">Throughput</span>
            <Activity className="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <div className="text-2xl font-bold font-mono text-emerald-300">{m.throughputPerHour} <span className="text-xs font-normal text-slate-400">v/h</span></div>
            <div className="text-[10px] text-slate-500 font-mono mt-0.5">Vehicles per hour</div>
          </div>
        </div>

        {/* V2I & Connected */}
        <div className="bg-slate-900/90 border border-slate-800/80 rounded-xl p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-medium">Connected / AVs</span>
            <Radio className="w-4 h-4 text-cyan-400" />
          </div>
          <div>
            <div className="text-2xl font-bold font-mono text-cyan-300">{connectedCount} <span className="text-xs font-normal text-slate-400">({autonomousCount} AV)</span></div>
            <div className="text-[10px] text-slate-500 font-mono mt-0.5">V2I messages: {recentV2IMessages.length}</div>
          </div>
        </div>
      </div>

      {/* Middle Section: Active Intersection State + AI Decision Rationale */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Signal Status & 4-Way Approach Cards */}
        <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <span>Intersection Signal Status: INT-001</span>
              </h3>
              <p className="text-[11px] font-mono text-slate-400">
                Phase: <span className="text-cyan-300 font-semibold">{signalState.currentPhase.replace(/_/g, ' ')}</span> • Active Axis: <span className="text-white font-semibold">{signalState.activeDirection}</span>
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right font-mono">
                <span className="text-[10px] text-slate-500 uppercase">Phase Timer</span>
                <div className="text-xl font-bold text-white">{signalState.remainingTime}s</div>
              </div>
              <button
                onClick={() => onNavigate('signal-control')}
                className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1 transition-all"
              >
                <span>Control</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 4 Direction Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {(['NORTH', 'SOUTH', 'EAST', 'WEST'] as const).map(dir => {
              const d = directions[dir];
              const Icon = dir === 'NORTH' ? ArrowUp : dir === 'SOUTH' ? ArrowDown : dir === 'EAST' ? ArrowRight : ArrowLeft;
              return (
                <div key={dir} className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5 font-mono">
                      <Icon className="w-3.5 h-3.5 text-cyan-400" />
                      {dir}
                    </span>
                    <span className={`w-3 h-3 rounded-full shadow-lg ${getSignalDot(d.signalColor)}`} />
                  </div>

                  <div className="space-y-1 font-mono text-[11px] text-slate-300">
                    <div className="flex justify-between text-slate-400">
                      <span>Vehicles:</span>
                      <strong className="text-white">{d.vehicleCount}</strong>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Queue:</span>
                      <strong className={d.queueLength > 8 ? 'text-rose-400' : 'text-slate-300'}>{d.queueLength}</strong>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Avg Speed:</span>
                      <strong className="text-cyan-300">{d.averageSpeed} km/h</strong>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Wait Time:</span>
                      <strong className={d.averageWaitingTime > 20 ? 'text-amber-400' : 'text-slate-300'}>{d.averageWaitingTime}s</strong>
                    </div>
                    <div className="pt-1.5 border-t border-slate-800 flex justify-between text-slate-400">
                      <span>Demand Score:</span>
                      <strong className="text-emerald-400 font-bold">{d.demandScore.toFixed(1)}</strong>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* AI Decision Explanation Box */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Cpu className="w-4 h-4 text-cyan-400" />
                <span>AI Signal Decision</span>
              </h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold">
                ACTIVE
              </span>
            </div>

            {latestAiDecision ? (
              <div className="space-y-3 font-mono">
                <div>
                  <div className="text-[10px] text-slate-400 uppercase tracking-wider">Selected Direction</div>
                  <div className="text-lg font-bold text-white mt-0.5">
                    {latestAiDecision.selectedDirection}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 text-xs text-slate-300 leading-relaxed">
                  <div className="text-[10px] text-cyan-400 font-semibold uppercase mb-1">Reason:</div>
                  <p>{latestAiDecision.reason}</p>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800">
                    <span className="text-[10px] text-slate-500 block">Allocated Green</span>
                    <strong className="text-emerald-400 text-sm">{latestAiDecision.greenDuration}s</strong>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800">
                    <span className="text-[10px] text-slate-500 block">Decision Time</span>
                    <strong className="text-slate-300 text-xs">{latestAiDecision.timestamp}</strong>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-xs text-slate-400 font-mono py-8 text-center">
                Waiting for first AI phase cycle evaluation...
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-slate-800/80 mt-4">
            <button
              onClick={() => onNavigate('ai-optimization')}
              className="w-full py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-cyan-300 flex items-center justify-center gap-1.5 transition-all"
            >
              <span>View Demand Scoring Model</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Section: Recent V2I Broadcasts preview & Quick Navigation Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* V2I Live Broadcast Panel */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Radio className="w-4 h-4 text-cyan-400" />
              <span>Recent V2I Communication Messages</span>
            </h3>
            <button
              onClick={() => onNavigate('v2i')}
              className="text-xs text-cyan-400 hover:text-cyan-300 font-mono flex items-center gap-1"
            >
              <span>Full Panel</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2 overflow-hidden">
            {recentV2IMessages.slice(0, 4).map((msg) => (
              <div
                key={msg.id}
                className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800/70 font-mono text-[11px] flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                  <span className="text-slate-400">{msg.timestamp}</span>
                  <span className="text-white font-semibold">{msg.message_id}</span>
                  <span className="px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-300 text-[10px] font-bold">
                    {msg.message_type}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-slate-300">Phase: <strong className="text-emerald-400">{msg.signal_phase}</strong></span>
                  <span className="text-slate-300">Rec Speed: <strong className="text-cyan-300">{msg.recommended_speed} km/h</strong></span>
                  <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 text-[9px] font-bold">
                    {msg.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Links / Simulation Summary */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800/80 pb-3">
              <Layers className="w-4 h-4 text-emerald-400" />
              <span>Experiment & Analysis Fast Access</span>
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Compare <strong>Fixed-Time</strong> vs <strong>Adaptive AI</strong> under identical urban conditions. Quantify reductions in waiting time, queue lengths, vehicle stops, and emissions.
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
                <span className="text-slate-500 text-[10px] block">Travel Time Avg</span>
                <span className="text-emerald-400 font-bold text-base">{m.averageTravelTime}s</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
                <span className="text-slate-500 text-[10px] block">CO2 Proxy Est</span>
                <span className="text-cyan-400 font-bold text-base">{m.emissionsCO2Proxy}g</span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800/80 mt-4 flex items-center gap-3">
            <button
              onClick={() => onNavigate('performance')}
              className="flex-1 py-2 px-3 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-xs font-semibold text-emerald-300 flex items-center justify-center gap-1.5 transition-all"
            >
              <span>Comparative Performance</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onNavigate('live-traffic')}
              className="flex-1 py-2 px-3 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-xs font-semibold text-cyan-300 flex items-center justify-center gap-1.5 transition-all"
            >
              <span>Live Simulation Map</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
