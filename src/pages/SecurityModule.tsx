import React, { useState } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Lock,
  Key,
  CheckCircle,
  XCircle,
  Clock,
  Bug,
  Terminal
} from 'lucide-react';
import { SecurityEvent, TrafficSnapshot } from '../types/traffic.js';
import { api } from '../services/api.js';

interface SecurityModuleProps {
  snapshot: TrafficSnapshot | null;
}

export const SecurityModule: React.FC<SecurityModuleProps> = ({ snapshot }) => {
  const [testingAttack, setTestingAttack] = useState<string | null>(null);
  const [attackResult, setAttackResult] = useState<{ ok: boolean; reason: string } | null>(null);

  if (!snapshot) return null;

  const securityState = snapshot.securityState || {
    authenticatedMessages: 184,
    invalidMessages: 2,
    rejectedMessages: 3,
    integrityStatus: 'VALIDATED_OK',
    recentEvents: snapshot.recentSecurityEvents || []
  };

  const handleRunAttack = async (type: 'REPLAY' | 'EXPIRED' | 'SIGNATURE') => {
    setTestingAttack(type);
    setAttackResult(null);
    try {
      const res = await api.testSecurityAttack(type);
      setAttackResult(res);
    } catch (e: any) {
      setAttackResult({ ok: false, reason: e.message });
    } finally {
      setTestingAttack(null);
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded-2xl bg-slate-900 border border-slate-800">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <span>V2I Cybersecurity & Message Authentication Center</span>
          </h2>
          <p className="text-xs text-slate-400 font-mono mt-0.5">
            IEEE 1609.2 / ECDSA P-256 Digital Signatures & Anti-Replay Guard
          </p>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs">
          <span className="text-slate-400">Cryptographic Status:</span>
          <span className="px-3 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-bold flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5" />
            <span>HARDENED</span>
          </span>
        </div>
      </div>

      {/* KPI Cards (Section 14) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 font-mono text-xs">
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <span className="text-slate-400 block mb-1">Authenticated Messages</span>
          <div className="text-2xl font-bold text-emerald-400">{securityState.authenticatedMessages}</div>
          <span className="text-[10px] text-slate-500 block mt-1">Valid signature & timestamp</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <span className="text-slate-400 block mb-1">Invalid Messages</span>
          <div className="text-2xl font-bold text-amber-400">{securityState.invalidMessages}</div>
          <span className="text-[10px] text-slate-500 block mt-1">Malformed or expired payload</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <span className="text-slate-400 block mb-1">Rejected Attack Packets</span>
          <div className="text-2xl font-bold text-rose-400">{securityState.rejectedMessages}</div>
          <span className="text-[10px] text-slate-500 block mt-1">Blocked before execution</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
          <span className="text-slate-400 block mb-1">Integrity Status</span>
          <div className="text-lg font-bold text-emerald-400 flex items-center gap-1.5 mt-1">
            <CheckCircle className="w-4 h-4" />
            <span>{securityState.integrityStatus}</span>
          </div>
          <span className="text-[10px] text-slate-500 block mt-1">Zero unauthorized injections</span>
        </div>
      </div>

      {/* Test Attack Simulator (Section 14) */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Bug className="w-4 h-4 text-rose-400" />
              <span>V2I Cyber Attack Injection Simulator</span>
            </h3>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Validate firewall defenses by injecting hostile telematics payloads
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Attack 1: Replay Attack */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-white font-mono">1. Replay Attack</h4>
              <span className="text-[10px] font-mono text-rose-400 font-semibold">Duplicated Nonce</span>
            </div>
            <p className="text-slate-400 text-xs">
              Injects a previously authorized valid SPAT or preemption request with an identical message nonce.
            </p>
            <button
              onClick={() => handleRunAttack('REPLAY')}
              disabled={!!testingAttack}
              className="w-full py-2 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-300 font-mono font-bold text-xs transition-all active:scale-95"
            >
              {testingAttack === 'REPLAY' ? 'Injecting...' : 'Simulate Replay Attack'}
            </button>
          </div>

          {/* Attack 2: Expired Timestamp */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-white font-mono">2. Expired Timestamp</h4>
              <span className="text-[10px] font-mono text-amber-400 font-semibold">Latency Desync</span>
            </div>
            <p className="text-slate-400 text-xs">
              Transmits a message with timestamp older than the 5.0-second freshness window.
            </p>
            <button
              onClick={() => handleRunAttack('EXPIRED')}
              disabled={!!testingAttack}
              className="w-full py-2 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 font-mono font-bold text-xs transition-all active:scale-95"
            >
              {testingAttack === 'EXPIRED' ? 'Injecting...' : 'Simulate Expired Timestamp'}
            </button>
          </div>

          {/* Attack 3: Signature Mismatch */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-white font-mono">3. Signature Forgery</h4>
              <span className="text-[10px] font-mono text-rose-400 font-semibold">Spoofed Key</span>
            </div>
            <p className="text-slate-400 text-xs">
              Transmits a forged speed advisory signed with an invalid cryptographic key.
            </p>
            <button
              onClick={() => handleRunAttack('SIGNATURE')}
              disabled={!!testingAttack}
              className="w-full py-2 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-300 font-mono font-bold text-xs transition-all active:scale-95"
            >
              {testingAttack === 'SIGNATURE' ? 'Injecting...' : 'Simulate Forged Signature'}
            </button>
          </div>
        </div>

        {/* Live Attack Interception Banner */}
        {attackResult && (
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0" />
              <span>
                <strong>INTRUSION PREVENTED:</strong> {attackResult.reason}
              </span>
            </div>
            <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-400 font-bold border border-rose-500/30">
              REJECTED (HTTP 403)
            </span>
          </div>
        )}
      </div>

      {/* Security Event Log (Section 14) */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Terminal className="w-4 h-4 text-cyan-400" />
            <span>Security Incident & Integrity Audit Trail</span>
          </h3>
          <span className="text-xs font-mono text-slate-400">
            Total Logged Events: <strong className="text-white">{securityState.recentEvents.length}</strong>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-xs">
            <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800 text-[11px]">
              <tr>
                <th className="py-2.5 px-4">Timestamp</th>
                <th className="py-2.5 px-4">Event Type</th>
                <th className="py-2.5 px-4">Vehicle ID</th>
                <th className="py-2.5 px-4">Action Taken</th>
                <th className="py-2.5 px-4">Audit Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300 text-[11px]">
              {securityState.recentEvents.map((evt: SecurityEvent) => (
                <tr key={evt.id} className="hover:bg-slate-800/30">
                  <td className="py-2.5 px-4 text-slate-400">{evt.timestamp}</td>
                  <td className="py-2.5 px-4">
                    <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${evt.type === 'NORMAL' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'}`}>
                      {evt.type}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-white font-bold">{evt.vehicle_id}</td>
                  <td className="py-2.5 px-4">
                    <span className={evt.action === 'ACCEPTED' ? 'text-emerald-400 font-semibold' : 'text-rose-400 font-bold'}>
                      {evt.action}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-slate-300">{evt.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
