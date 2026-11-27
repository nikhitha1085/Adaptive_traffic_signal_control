import React, { useState } from 'react';
import {
  Car,
  Filter,
  Radio,
  Sparkles,
  Siren,
  Search,
  CheckCircle,
  Clock,
  Gauge,
  ArrowRight
} from 'lucide-react';
import { TrafficSnapshot, Vehicle, VehicleType } from '../types/traffic.js';

interface AutonomousVehiclesProps {
  snapshot: TrafficSnapshot | null;
}

export const AutonomousVehicles: React.FC<AutonomousVehiclesProps> = ({ snapshot }) => {
  const [filterType, setFilterType] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);

  if (!snapshot) return null;

  const { vehicles, signalState } = snapshot;

  const filteredVehicles = vehicles.filter(v => {
    const matchesFilter = filterType === 'ALL' || v.type === filterType;
    const matchesSearch = v.id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getVehicleBadge = (type: VehicleType) => {
    switch (type) {
      case 'EMERGENCY':
        return <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[10px] font-bold">EMERGENCY</span>;
      case 'AUTONOMOUS':
        return <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold">AUTONOMOUS</span>;
      case 'CONNECTED':
        return <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-[10px] font-bold">CONNECTED</span>;
      default:
        return <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px] font-medium">CONVENTIONAL</span>;
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded-2xl bg-slate-900 border border-slate-800">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Car className="w-5 h-5 text-emerald-400" />
            <span>Autonomous & Connected Vehicles Telematics Fleet</span>
          </h2>
          <p className="text-xs text-slate-400 font-mono mt-0.5">
            Active Vehicle Roster • Real-Time V2I Response Telemetry
          </p>
        </div>

        {/* Filter bar */}
        <div className="flex flex-wrap items-center gap-2">
          {['ALL', 'AUTONOMOUS', 'CONNECTED', 'EMERGENCY', 'NORMAL'].map(type => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
                filterType === type
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm shadow-cyan-500/10'
                  : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-slate-200'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Fleet Summary Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 font-mono">
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <span className="text-xs text-slate-400 block mb-1">Autonomous Vehicles (AVs)</span>
          <span className="text-2xl font-bold text-emerald-400">
            {vehicles.filter(v => v.autonomous).length}
          </span>
          <span className="text-[10px] text-slate-500 block mt-1">Autonomous speed harmonization active</span>
        </div>
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <span className="text-xs text-slate-400 block mb-1">Connected Vehicles (CVs)</span>
          <span className="text-2xl font-bold text-cyan-400">
            {vehicles.filter(v => v.connected).length}
          </span>
          <span className="text-[10px] text-slate-500 block mt-1">Receiving V2I SPAT messages</span>
        </div>
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <span className="text-xs text-slate-400 block mb-1">Conventional Cars</span>
          <span className="text-2xl font-bold text-slate-300">
            {vehicles.filter(v => !v.connected && !v.autonomous && v.type !== 'EMERGENCY').length}
          </span>
          <span className="text-[10px] text-slate-500 block mt-1">Subject to human driver reaction</span>
        </div>
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <span className="text-xs text-slate-400 block mb-1">Emergency Vehicles</span>
          <span className="text-2xl font-bold text-rose-400">
            {vehicles.filter(v => v.type === 'EMERGENCY').length}
          </span>
          <span className="text-[10px] text-slate-500 block mt-1">Preemption beacon active</span>
        </div>
      </div>

      {/* Vehicles Table with requested columns */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-2">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by Vehicle ID..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-1 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-mono w-56"
            />
          </div>
          <span className="text-xs font-mono text-slate-400">
            Displaying: <strong className="text-white">{filteredVehicles.length}</strong> vehicles
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-xs">
            <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800 text-[11px]">
              <tr>
                <th className="py-2.5 px-3">Vehicle ID</th>
                <th className="py-2.5 px-3">Type</th>
                <th className="py-2.5 px-3">Direction</th>
                <th className="py-2.5 px-3">Velocity</th>
                <th className="py-2.5 px-3">Distance to Stop</th>
                <th className="py-2.5 px-3">Signal Ahead</th>
                <th className="py-2.5 px-3">ETA</th>
                <th className="py-2.5 px-3">Connected?</th>
                <th className="py-2.5 px-3">Autonomous?</th>
                <th className="py-2.5 px-3">V2I Adaptive Reaction</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300 text-[11px]">
              {filteredVehicles.map((v) => {
                const signalAhead = signalState.signals[v.direction];
                return (
                  <tr
                    key={v.id}
                    onClick={() => setSelectedVehicle(v)}
                    className="hover:bg-slate-800/40 cursor-pointer transition-colors"
                  >
                    <td className="py-2.5 px-3 text-white font-bold">{v.id}</td>
                    <td className="py-2.5 px-3">{getVehicleBadge(v.type)}</td>
                    <td className="py-2.5 px-3 text-cyan-300">{v.direction}</td>
                    <td className="py-2.5 px-3 text-emerald-400 font-semibold">{v.speed.toFixed(1)} km/h</td>
                    <td className="py-2.5 px-3">{v.distance.toFixed(1)} m</td>
                    <td className="py-2.5 px-3">
                      <span className={signalAhead === 'GREEN' ? 'text-emerald-400 font-bold' : signalAhead === 'YELLOW' ? 'text-amber-400 font-bold' : 'text-rose-400 font-bold'}>
                        {signalAhead}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">{v.eta}s</td>
                    <td className="py-2.5 px-3">
                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${v.connected ? 'bg-cyan-500/20 text-cyan-300' : 'bg-slate-800 text-slate-500'}`}>
                        {v.connected ? 'YES' : 'NO'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${v.autonomous ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-500'}`}>
                        {v.autonomous ? 'YES' : 'NO'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="text-amber-300 font-medium">
                        {v.v2iReaction || 'Maintaining Safe Distance'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
