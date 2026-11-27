import React, { useState } from 'react';
import {
  Radio,
  Send,
  ShieldCheck,
  CheckCircle,
  AlertTriangle,
  ArrowRight,
  Gauge,
  Wifi,
  Terminal,
  Signal
} from 'lucide-react';
import { TrafficSnapshot, V2IMessage } from '../types/traffic.js';
import { api } from '../services/api.js';

interface V2ICommunicationProps {
  snapshot: TrafficSnapshot | null;
}

export const V2ICommunication: React.FC<V2ICommunicationProps> = ({ snapshot }) => {
  const [selectedType, setSelectedType] = useState<V2IMessage['message_type']>('SPEED_RECOMMENDATION');
  const [targetVehicleId, setTargetVehicleId] = useState('AV-001');
  const [customSpeed, setCustomSpeed] = useState(35);
  const [isSending, setIsSending] = useState(false);

  if (!snapshot) return null;

  const { recentV2IMessages, signalState, vehicles } = snapshot;

  // Selected sample vehicle for Green Wave demonstration
  const sampleVehicle = vehicles.find(v => v.autonomous || v.connected) || vehicles[0];
  const activeGreenRemaining = Math.max(1, signalState.remainingTime);
  const sampleDistance = sampleVehicle ? Math.max(10, Math.round(sampleVehicle.distance)) : 180;
  const currentSpeed = sampleVehicle ? Math.round(sampleVehicle.speed) : 42;
  const recommendedSpeed = sampleVehicle?.recommendedSpeed || Math.round(Math.max(20, Math.min(50, (sampleDistance / activeGreenRemaining) * 3.6)));

  let actionText = 'Maintain Current Speed';
  let actionColor = 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';

  if (currentSpeed > recommendedSpeed + 3) {
    actionText = 'Reduce Speed (Green Wave Advisory)';
    actionColor = 'text-amber-300 border-amber-500/30 bg-amber-500/10';
  } else if (currentSpeed < recommendedSpeed - 4) {
    actionText = 'Accelerate to Clear Window';
    actionColor = 'text-cyan-300 border-cyan-500/30 bg-cyan-500/10';
  }

  const handleBroadcastCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);
    await api.sendV2IMessage({
      vehicle_id: targetVehicleId,
      message_type: selectedType,
      recommended_speed: customSpeed,
      signal_phase: signalState.signals.NORTH,
      remaining_time: signalState.remainingTime
    });
    setIsSending(false);
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded-2xl bg-slate-900 border border-slate-800">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Radio className="w-5 h-5 text-cyan-400" />
            <span>V2I (Vehicle-to-Infrastructure) Communication Center</span>
          </h2>
          <p className="text-xs text-slate-400 font-mono mt-0.5">
            DSRC / IEEE 802.11p & C-V2X Telematics Broadcast • Station: RSU-01
          </p>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs">
          <div className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
            <span>Transmission: <strong className="text-white">Active (10 Hz)</strong></span>
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>ECDSA Integrity: Verified</span>
          </div>
        </div>
      </div>

      {/* GREEN WAVE / RECOMMENDED SPEED VISUALIZATION (Section 10) */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900/90 to-slate-950 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Gauge className="w-4 h-4 text-cyan-400" />
              <span>Green Wave / Dynamic Speed Advisory Algorithm</span>
            </h3>
            <p className="text-xs text-slate-400 font-mono">
              Vehicle Target: <strong className="text-cyan-300">{sampleVehicle?.id || 'AV-001'}</strong> ({sampleVehicle?.type || 'AUTONOMOUS'}) • Distance: {sampleDistance}m • Signal Remaining: {activeGreenRemaining}s
            </p>
          </div>

          <span className={`px-3 py-1 rounded-lg text-xs font-mono font-bold border ${actionColor}`}>
            {actionText}
          </span>
        </div>

        {/* Visual Pipeline: CURRENT SPEED → RECOMMENDED SPEED → SIGNAL */}
        <div className="p-6 rounded-xl bg-slate-950/80 border border-slate-800/80 flex flex-wrap items-center justify-between gap-4 font-mono">
          {/* 1. Current Speed */}
          <div className="flex-1 min-w-[140px] text-center p-3 rounded-xl bg-slate-900 border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block mb-1">Current Speed</span>
            <div className="text-2xl font-bold text-white">
              {currentSpeed} <span className="text-xs font-normal text-slate-400">km/h</span>
            </div>
            <span className="text-[10px] text-slate-500">Approaching {sampleVehicle?.direction || 'NORTH'}</span>
          </div>

          <ArrowRight className="w-5 h-5 text-cyan-500 hidden sm:block shrink-0" />

          {/* 2. Recommended Speed (V2I calculation) */}
          <div className="flex-1 min-w-[140px] text-center p-3 rounded-xl bg-cyan-950/30 border border-cyan-500/40 shadow-lg shadow-cyan-500/10">
            <span className="text-[10px] text-cyan-400 uppercase tracking-wider block mb-1 font-bold">Recommended Speed</span>
            <div className="text-2xl font-bold text-cyan-300">
              {recommendedSpeed} <span className="text-xs font-normal text-cyan-400">km/h</span>
            </div>
            <span className="text-[10px] text-cyan-500 font-bold">Optimal Green Wave</span>
          </div>

          <ArrowRight className="w-5 h-5 text-cyan-500 hidden sm:block shrink-0" />

          {/* 3. Signal State */}
          <div className="flex-1 min-w-[140px] text-center p-3 rounded-xl bg-slate-900 border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block mb-1">Active Signal</span>
            <div className="text-xl font-bold text-emerald-400 flex items-center justify-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse" />
              <span>{signalState.signals.NORTH}</span>
            </div>
            <span className="text-[10px] text-slate-500">Remaining: {activeGreenRemaining}s</span>
          </div>
        </div>
      </div>

      {/* Middle Section: Manual Broadcast Injector & Live Telemetry Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Test V2I Packet Injector */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Send className="w-4 h-4 text-cyan-400" />
              <span>Broadcast V2I Message</span>
            </h3>
            <span className="text-[10px] font-mono text-slate-400">Simulated RSU</span>
          </div>

          <form onSubmit={handleBroadcastCustom} className="space-y-3 font-mono text-xs">
            <div>
              <label className="block text-slate-400 text-[11px] mb-1">Message Type</label>
              <select
                value={selectedType}
                onChange={e => setSelectedType(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200 text-xs focus:outline-none focus:border-cyan-500"
              >
                <option value="SPAT">SPAT (Signal Phase and Timing)</option>
                <option value="MAP">MAP (Intersection Geometry)</option>
                <option value="SPEED_RECOMMENDATION">Speed Recommendation</option>
                <option value="SIGNAL_UPDATE">Signal Update</option>
                <option value="EMERGENCY_PRIORITY">Emergency Priority Alert</option>
                <option value="TRAFFIC_WARNING">Traffic Warning</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-400 text-[11px] mb-1">Recipient Vehicle ID</label>
              <input
                type="text"
                value={targetVehicleId}
                onChange={e => setTargetVehicleId(e.target.value)}
                placeholder="e.g. AV-001 or ALL_BROADCAST"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200 text-xs focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-slate-400 text-[11px] mb-1">Speed Advisory: {customSpeed} km/h</label>
              <input
                type="range"
                min="15"
                max="50"
                value={customSpeed}
                onChange={e => setCustomSpeed(Number(e.target.value))}
                className="w-full accent-cyan-400"
              />
            </div>

            <button
              type="submit"
              disabled={isSending}
              className="w-full py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-md active:scale-98"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isSending ? 'Transmitting...' : 'Send V2I Packet'}</span>
            </button>
          </form>
        </div>

        {/* Live Packet Inspector (JSON Format view as requested in section 8) */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Terminal className="w-4 h-4 text-emerald-400" />
              <span>V2I Active Packet Payload (IEEE 802.11p SPAT Schema)</span>
            </h3>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
              Live Serialization
            </span>
          </div>

          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80 font-mono text-[11px] text-cyan-300 overflow-x-auto leading-relaxed">
            <pre>
{`{
  "intersection_id": "INT-001",
  "signal_phase": "${signalState.signals.NORTH}",
  "remaining_time": ${signalState.remainingTime},
  "next_phase": "${signalState.nextPhase}",
  "recommended_speed": ${recommendedSpeed},
  "timestamp": "${new Date().toISOString()}",
  "message_id": "${recentV2IMessages[0]?.message_id || 'V2I-000245'}",
  "dsrc_frequency": "5.9 GHz",
  "security_signature": "ECDSA_NIST_P256_VERIFIED"
}`}
            </pre>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            *This communication is an academic prototype demonstration inspired by IEEE 802.11p vehicular ad-hoc networks and SAE J2735 SPAT/MAP standards.
          </p>
        </div>
      </div>

      {/* Live Communication Log Table (Section 8 Columns) */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Wifi className="w-4 h-4 text-cyan-400" />
            <span>Live Communication Log</span>
          </h3>
          <span className="text-xs font-mono text-slate-400">
            Total Broadcasts: <strong className="text-cyan-300">{recentV2IMessages.length}</strong>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-xs">
            <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800 text-[11px]">
              <tr>
                <th className="py-2.5 px-3">Timestamp</th>
                <th className="py-2.5 px-3">Message ID</th>
                <th className="py-2.5 px-3">Vehicle ID</th>
                <th className="py-2.5 px-3">Intersection</th>
                <th className="py-2.5 px-3">Message Type</th>
                <th className="py-2.5 px-3">Signal State</th>
                <th className="py-2.5 px-3">Remaining Time</th>
                <th className="py-2.5 px-3">Rec Speed</th>
                <th className="py-2.5 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300 text-[11px]">
              {recentV2IMessages.map((msg) => (
                <tr key={msg.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="py-2.5 px-3 text-slate-400">{msg.timestamp}</td>
                  <td className="py-2.5 px-3 text-cyan-400 font-semibold">{msg.message_id}</td>
                  <td className="py-2.5 px-3 text-white font-bold">{msg.vehicle_id}</td>
                  <td className="py-2.5 px-3">{msg.intersection_id}</td>
                  <td className="py-2.5 px-3">
                    <span className="px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 font-semibold text-[10px]">
                      {msg.message_type}
                    </span>
                  </td>
                  <td className="py-2.5 px-3">
                    <span className={msg.signal_phase === 'GREEN' ? 'text-emerald-400 font-bold' : msg.signal_phase === 'YELLOW' ? 'text-amber-400 font-bold' : 'text-rose-400 font-bold'}>
                      {msg.signal_phase}
                    </span>
                  </td>
                  <td className="py-2.5 px-3">{msg.remaining_time}s</td>
                  <td className="py-2.5 px-3 text-cyan-300">{msg.recommended_speed} km/h</td>
                  <td className="py-2.5 px-3">
                    <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold flex items-center gap-1 w-fit">
                      <CheckCircle className="w-3 h-3" />
                      {msg.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
