import React from 'react';
import { X, Printer, Download, CheckCircle, FileText, Cpu, Radio, Shield } from 'lucide-react';
import { TrafficSnapshot } from '../types/traffic.js';

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  snapshot: TrafficSnapshot | null;
}

export const ReportModal: React.FC<ReportModalProps> = ({ isOpen, onClose, snapshot }) => {
  if (!isOpen || !snapshot) return null;

  const metrics = snapshot.latestMetrics;
  const decisions = snapshot.aiDecisions;
  const v2iMsgs = snapshot.recentV2IMessages;

  const handlePrint = () => {
    window.print();
  };

  const handleExportCsv = () => {
    const csvRows = [
      ['Metric', 'Value', 'Unit'],
      ['Project Title', 'Adaptive Traffic Signal Communication System for Autonomous Vehicles', ''],
      ['Timestamp', new Date().toISOString(), ''],
      ['Simulation Mode', snapshot.mode, ''],
      ['Simulation Time', `${snapshot.simulationTime.toFixed(1)}`, 'seconds'],
      ['Scenario', snapshot.scenario, ''],
      ['Active Vehicles', metrics.activeVehicles, 'vehicles'],
      ['Completed Vehicles', metrics.totalCompletedVehicles, 'vehicles'],
      ['Average Waiting Time', metrics.averageWaitingTime, 'seconds'],
      ['Average Travel Time', metrics.averageTravelTime, 'seconds'],
      ['Total Queue Length', metrics.totalQueueLength, 'vehicles'],
      ['Average Speed', metrics.averageSpeed, 'km/h'],
      ['Throughput', metrics.throughputPerHour, 'vehicles/hour'],
      ['Total Stops', metrics.totalStops, 'stops'],
      ['Signal Efficiency', `${metrics.signalEfficiency}%`, 'percentage'],
      ['Congestion Level', metrics.congestionLevel, 'status'],
      ['Fuel Index Proxy', metrics.fuelProxyIndex, 'liters'],
      ['Estimated CO2 Emissions', metrics.emissionsCO2Proxy, 'grams'],
      ['Total V2I Messages Logged', v2iMsgs.length, 'messages'],
      ['AI Decisions Count', decisions.length, 'events'],
    ];

    const csvContent = 'data:text/csv;charset=utf-8,' + csvRows.map(e => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `traffic_report_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-slate-200">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Traffic Performance Evaluation Report</h3>
              <p className="text-xs text-slate-400 font-mono">Document Generated: {new Date().toLocaleString()}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleExportCsv}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-all"
            >
              <Download className="w-3.5 h-3.5 text-cyan-400" />
              <span>Export CSV</span>
            </button>
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all ml-2"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Report Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs leading-relaxed" id="printable-report">
          {/* Section: Overview */}
          <div className="border border-slate-800 rounded-xl p-4 bg-slate-950/50">
            <h4 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-400" />
              Executive Summary & Project Overview
            </h4>
            <p className="text-slate-300">
              This report evaluates the performance of the <strong>Adaptive Traffic Signal Communication System for Autonomous Vehicles</strong> operating at a four-way urban intersection. The platform utilizes real-time vehicle density monitoring, AI multi-factor demand scoring for signal green-time allocation, and IEEE 802.11p/V2I SPAT messaging to communicate signal timings and speed advisories to connected and autonomous vehicles.
            </p>
          </div>

          {/* Section: Simulation Configuration */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border border-slate-800 rounded-xl p-4 bg-slate-950/40 space-y-2">
              <h5 className="font-bold text-cyan-300 uppercase tracking-wider text-[11px]">Simulation Configuration</h5>
              <div className="space-y-1 text-slate-300 font-mono text-[11px]">
                <div className="flex justify-between"><span>Scenario:</span><strong className="text-white">{snapshot.scenario}</strong></div>
                <div className="flex justify-between"><span>Operating Mode:</span><strong className="text-white">{snapshot.mode}</strong></div>
                <div className="flex justify-between"><span>Sim Engine:</span><strong className="text-white">{snapshot.simulationEngine}</strong></div>
                <div className="flex justify-between"><span>Active Sim Time:</span><strong className="text-white">{snapshot.simulationTime.toFixed(1)}s</strong></div>
                <div className="flex justify-between"><span>Cycle Base Duration:</span><strong className="text-white">{snapshot.signalState.cycleTime}s</strong></div>
              </div>
            </div>

            <div className="border border-slate-800 rounded-xl p-4 bg-slate-950/40 space-y-2">
              <h5 className="font-bold text-cyan-300 uppercase tracking-wider text-[11px]">V2I Communication Statistics</h5>
              <div className="space-y-1 text-slate-300 font-mono text-[11px]">
                <div className="flex justify-between"><span>Intersection ID:</span><strong className="text-white">INT-001</strong></div>
                <div className="flex justify-between"><span>V2I Message Types:</span><strong className="text-white">SPAT, MAP, Speed Advisory</strong></div>
                <div className="flex justify-between"><span>Broadcast Rate:</span><strong className="text-white">10 Hz simulated</strong></div>
                <div className="flex justify-between"><span>Security Protocol:</span><strong className="text-white">ECDSA / Freshness Check</strong></div>
                <div className="flex justify-between"><span>Active Vehicles:</span><strong className="text-white">{metrics.activeVehicles}</strong></div>
              </div>
            </div>
          </div>

          {/* Section: Performance Metrics Table */}
          <div className="border border-slate-800 rounded-xl overflow-hidden">
            <div className="bg-slate-950 px-4 py-2.5 border-b border-slate-800">
              <h5 className="font-bold text-white text-xs">Measured Performance Metrics</h5>
            </div>
            <table className="w-full text-left font-mono text-xs">
              <thead className="bg-slate-950/80 text-slate-400 border-b border-slate-800 text-[11px]">
                <tr>
                  <th className="py-2 px-3">Metric</th>
                  <th className="py-2 px-3">Measured Value</th>
                  <th className="py-2 px-3">Unit / Target</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                <tr><td className="py-2 px-3">Average Waiting Time</td><td className="py-2 px-3 font-semibold text-emerald-400">{metrics.averageWaitingTime} s</td><td className="py-2 px-3 text-slate-400">Minimization target</td></tr>
                <tr><td className="py-2 px-3">Average Travel Time</td><td className="py-2 px-3 font-semibold text-emerald-400">{metrics.averageTravelTime} s</td><td className="py-2 px-3 text-slate-400">Trip duration</td></tr>
                <tr><td className="py-2 px-3">Total Queue Length</td><td className="py-2 px-3 font-semibold text-cyan-400">{metrics.totalQueueLength} vehicles</td><td className="py-2 px-3 text-slate-400">Sum across 4 approaches</td></tr>
                <tr><td className="py-2 px-3">Average Speed</td><td className="py-2 px-3 font-semibold text-cyan-400">{metrics.averageSpeed} km/h</td><td className="py-2 px-3 text-slate-400">Legal limit: 50 km/h</td></tr>
                <tr><td className="py-2 px-3">Intersection Throughput</td><td className="py-2 px-3 font-semibold text-emerald-400">{metrics.throughputPerHour} veh/hr</td><td className="py-2 px-3 text-slate-400">Rate of clearance</td></tr>
                <tr><td className="py-2 px-3">Total Number of Stops</td><td className="py-2 px-3 font-semibold text-amber-400">{metrics.totalStops}</td><td className="py-2 px-3 text-slate-400">Decelerations to 0 km/h</td></tr>
                <tr><td className="py-2 px-3">Signal Efficiency Index</td><td className="py-2 px-3 font-semibold text-emerald-400">{metrics.signalEfficiency}%</td><td className="py-2 px-3 text-slate-400">Free flow capacity proxy</td></tr>
                <tr><td className="py-2 px-3">Fuel Consumption Proxy</td><td className="py-2 px-3 font-semibold text-slate-200">{metrics.fuelProxyIndex} L</td><td className="py-2 px-3 text-slate-400">Idling & acceleration index</td></tr>
                <tr><td className="py-2 px-3">Estimated CO2 Emissions</td><td className="py-2 px-3 font-semibold text-slate-200">{metrics.emissionsCO2Proxy} g</td><td className="py-2 px-3 text-slate-400">Greenhouse gas emission proxy</td></tr>
              </tbody>
            </table>
          </div>

          {/* Section: AI Optimization Algorithm */}
          <div className="border border-slate-800 rounded-xl p-4 bg-slate-950/40 space-y-2">
            <h5 className="font-bold text-cyan-300 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5" />
              Adaptive Signal Optimization Formulation
            </h5>
            <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 font-mono text-[11px] text-cyan-300">
              Demand Score = w1 × vehicle_count + w2 × queue_length + w3 × (waiting_time × 0.5) + w4 × density + emergency_priority
            </div>
            <p className="text-slate-400 text-[11px]">
              Weights configured: w1 (Count) = {snapshot.aiWeights.w1_vehicleCount}, w2 (Queue) = {snapshot.aiWeights.w2_queueLength}, w3 (Waiting) = {snapshot.aiWeights.w3_waitingTime}, w4 (Density) = {snapshot.aiWeights.w4_density}. Emergency preemption boost = {snapshot.aiWeights.emergencyPriority}.
            </p>
          </div>

          {/* Section: Standards and Safety Notice */}
          <div className="border border-slate-800 rounded-xl p-4 bg-slate-950/40 text-[11px] text-slate-400 space-y-1">
            <h5 className="font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-cyan-400" />
              Standards & Safety Disclosure
            </h5>
            <p>
              This software is an educational and research prototype demonstrating the architectural integration of IEEE 802.11p vehicular communication principles and ISO 26262 functional safety hazard considerations. It is not certified for direct physical actuation on public roadways without certified redundant fail-safe interlocking hardware.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
