import React from 'react';
import {
  Settings,
  Shield,
  FileText,
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Sliders,
  Scale
} from 'lucide-react';
import { TrafficSnapshot } from '../types/traffic.js';

interface SettingsStandardsProps {
  snapshot: TrafficSnapshot | null;
  onOpenReport: () => void;
}

export const SettingsStandards: React.FC<SettingsStandardsProps> = ({ snapshot, onOpenReport }) => {
  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto font-mono text-xs">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded-2xl bg-slate-900 border border-slate-800">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Settings className="w-5 h-5 text-cyan-400" />
            <span>Standards Compliance & System Parameters</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            IEEE 802.11p • ISO 26262 ASIL Hazard Architecture • Geometric Constants
          </p>
        </div>

        <button
          onClick={onOpenReport}
          className="py-2 px-4 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-2 transition-all shadow-md active:scale-95"
        >
          <FileText className="w-4 h-4" />
          <span>Generate Full Engineering Report</span>
        </button>
      </div>

      {/* Mandatory Academic Prototype Disclosure (Section 15 & 28) */}
      <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 space-y-2">
        <div className="flex items-center gap-2 font-bold text-amber-400 text-sm">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <span>ACADEMIC & EDUCATIONAL PROTOTYPE DISCLOSURE</span>
        </div>
        <p className="leading-relaxed text-xs text-amber-300/90 font-sans">
          This software application is an advanced simulation, telematics, and decision-support prototype developed for academic research in intelligent transportation systems (ITS) and connected autonomous vehicles (CAVs). While inspired by ISO 26262 automotive functional safety considerations and IEEE 802.11p WAVE communication protocols, it is not certified for direct physical control of life-critical municipal infrastructure without certified redundant hardware interlocks.
        </p>
      </div>

      {/* Standards Architecture Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* IEEE 802.11p Standard */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-cyan-400" />
              <span>IEEE 802.11p / DSRC Telematics</span>
            </h3>
            <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 font-bold">
              5.9 GHz Band
            </span>
          </div>

          <div className="space-y-2 text-slate-300 leading-relaxed font-sans text-xs">
            <p>
              Dedicated Short-Range Communications (DSRC) operates on allocated 5.850–5.925 GHz spectrum. The system broadcasts <strong>SPAT (Signal Phase and Timing)</strong> and <strong>MAP (Geometric Intersection Description)</strong> messages at up to 10 Hz with low latency (&lt;20ms) directly to approaching onboard units (OBUs).
            </p>
            <div className="p-3 rounded-lg bg-slate-950 font-mono text-[11px] text-cyan-300 border border-slate-800">
              Broadcast Spec: 10 Hz nominal, BPSK modulation, 200m line-of-sight range.
            </div>
          </div>
        </div>

        {/* ISO 26262 Safety Consideration */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Scale className="w-4 h-4 text-emerald-400" />
              <span>ISO 26262 Functional Safety Analysis</span>
            </h3>
            <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 font-bold">
              ASIL-B Guideline
            </span>
          </div>

          <div className="space-y-2 text-slate-300 leading-relaxed font-sans text-xs">
            <p>
              Automotive Safety Integrity Level (ASIL) principles dictate that any signal transition must enforce strict clearance boundaries: a mandatory <strong>3.0-second yellow change interval</strong> and <strong>1.0-second all-red clearance interval</strong> preventing conflicting movements under all dynamic AI requests.
            </p>
            <div className="p-3 rounded-lg bg-slate-950 font-mono text-[11px] text-emerald-400 border border-slate-800">
              Interlock Guard: Hard minimum 15s green, 3s yellow, zero concurrent green phases.
            </div>
          </div>
        </div>
      </div>

      {/* Intersection Physical Geometry Parameters */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Sliders className="w-4 h-4 text-cyan-400" />
          <span>Geometric & Physics Simulation Parameters</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
            <span className="text-slate-400 text-[10px] block">Legal Speed Limit</span>
            <strong className="text-white text-sm">50 km/h (13.89 m/s)</strong>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
            <span className="text-slate-400 text-[10px] block">Approach Corridor Length</span>
            <strong className="text-white text-sm">300.0 meters</strong>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
            <span className="text-slate-400 text-[10px] block">Number of Approach Lanes</span>
            <strong className="text-white text-sm">2 Inbound / 1 Outbound per Leg</strong>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
            <span className="text-slate-400 text-[10px] block">Minimum Green Interval</span>
            <strong className="text-emerald-400 text-sm">15.0 seconds</strong>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
            <span className="text-slate-400 text-[10px] block">Maximum Adaptive Green</span>
            <strong className="text-emerald-400 text-sm">60.0 seconds</strong>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
            <span className="text-slate-400 text-[10px] block">Yellow Clearance Duration</span>
            <strong className="text-amber-400 text-sm">3.0 seconds</strong>
          </div>
        </div>
      </div>
    </div>
  );
};
