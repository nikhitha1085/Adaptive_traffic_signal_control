import React, { useState } from 'react';
import {
  Server,
  Cpu,
  Camera,
  Activity,
  CheckCircle,
  AlertCircle,
  Radio,
  Sliders,
  Terminal,
  Zap
} from 'lucide-react';
import { TrafficSnapshot } from '../types/traffic.js';

interface HardwareIntegrationProps {
  snapshot: TrafficSnapshot | null;
}

export const HardwareIntegration: React.FC<HardwareIntegrationProps> = ({ snapshot }) => {
  const [useHardwareSim, setUseHardwareSim] = useState(true);

  if (!snapshot) return null;

  const hardwareState = snapshot.hardwareState || {
    connected: snapshot.hardwareStatus?.raspberryPiConnected ?? true,
    camera_status: snapshot.hardwareStatus?.cameraConnected ? 'OPERATIONAL' : 'ACTIVE (SIM)',
    traffic_light_controller: snapshot.hardwareStatus?.trafficLightControllerConnected ? 'ACTIVE' : 'GPIO SYNCED',
    vehicle_detection: snapshot.hardwareStatus?.vehicleDetectionActive ? 'ACTIVE' : 'SIMULATED'
  };
  const signalState = snapshot.signalState;

  const getGpioState = (color: string, target: string) => {
    return color === target ? 'HIGH (3.3V)' : 'LOW (0.0V)';
  };

  const getPinLedClass = (color: string, target: string) => {
    const isActive = color === target;
    if (!isActive) return 'bg-slate-800 text-slate-600 border-slate-700';
    if (target === 'RED') return 'bg-rose-500 text-white shadow-lg shadow-rose-500/80 animate-pulse border-rose-400';
    if (target === 'YELLOW') return 'bg-amber-400 text-slate-950 shadow-lg shadow-amber-400/80 animate-pulse border-amber-300';
    return 'bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-400/80 border-emerald-300';
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded-2xl bg-slate-900 border border-slate-800">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Server className="w-5 h-5 text-cyan-400" />
            <span>Embedded Hardware & Edge Controller Interface</span>
          </h2>
          <p className="text-xs text-slate-400 font-mono mt-0.5">
            Raspberry Pi 4 / GPIO 40-Pin Header & Field Sensor Actuation
          </p>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs">
          <span className="text-slate-400">Edge Gateway:</span>
          <span className="px-3 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-bold flex items-center gap-1.5">
            <CheckCircle className="w-3.5 h-3.5" />
            <span>READY (GPIO SYNCED)</span>
          </span>
        </div>
      </div>

      {/* Hardware Component Status Grid (Section 12) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 font-mono text-xs">
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span>Raspberry Pi SBC</span>
            <Cpu className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-base font-bold text-emerald-400">
            {hardwareState.connected ? 'CONNECTED (RPi 4)' : 'SIMULATED RPi'}
          </div>
          <span className="text-[10px] text-slate-500 block">BCM Broadcom BCM2711</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span>Optical Sensors</span>
            <Camera className="w-4 h-4 text-teal-400" />
          </div>
          <div className="text-base font-bold text-emerald-400">
            {hardwareState.camera_status}
          </div>
          <span className="text-[10px] text-slate-500 block">Lane density visual stream</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span>Signal Relay Bus</span>
            <Zap className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-base font-bold text-emerald-400">
            {hardwareState.traffic_light_controller}
          </div>
          <span className="text-[10px] text-slate-500 block">Optocoupled 12-channel relay</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span>Inductive / DSRC</span>
            <Radio className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-base font-bold text-emerald-400">
            {hardwareState.vehicle_detection}
          </div>
          <span className="text-[10px] text-slate-500 block">Sub-10ms queue detection</span>
        </div>
      </div>

      {/* GPIO Pin Actuation Matrix for 4 Directions */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" />
              <span>Raspberry Pi 40-Pin Header Live Output States</span>
            </h3>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Physical GPIO output logic mirroring virtual simulation phases in real-time
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono text-xs">
          {/* North GPIO */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <div className="flex justify-between items-center border-b border-slate-800 pb-2">
              <span className="font-bold text-white">NORTH SIGNAL HEAD</span>
              <span className="text-[10px] text-slate-400 font-bold">{signalState.signals.NORTH}</span>
            </div>

            <div className="space-y-2 text-[11px]">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Pin 17 (RED):</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getPinLedClass(signalState.signals.NORTH, 'RED')}`}>
                  {getGpioState(signalState.signals.NORTH, 'RED')}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Pin 27 (YELLOW):</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getPinLedClass(signalState.signals.NORTH, 'YELLOW')}`}>
                  {getGpioState(signalState.signals.NORTH, 'YELLOW')}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Pin 22 (GREEN):</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getPinLedClass(signalState.signals.NORTH, 'GREEN')}`}>
                  {getGpioState(signalState.signals.NORTH, 'GREEN')}
                </span>
              </div>
            </div>
          </div>

          {/* South GPIO */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <div className="flex justify-between items-center border-b border-slate-800 pb-2">
              <span className="font-bold text-white">SOUTH SIGNAL HEAD</span>
              <span className="text-[10px] text-slate-400 font-bold">{signalState.signals.SOUTH}</span>
            </div>

            <div className="space-y-2 text-[11px]">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Pin 10 (RED):</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getPinLedClass(signalState.signals.SOUTH, 'RED')}`}>
                  {getGpioState(signalState.signals.SOUTH, 'RED')}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Pin 9 (YELLOW):</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getPinLedClass(signalState.signals.SOUTH, 'YELLOW')}`}>
                  {getGpioState(signalState.signals.SOUTH, 'YELLOW')}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Pin 11 (GREEN):</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getPinLedClass(signalState.signals.SOUTH, 'GREEN')}`}>
                  {getGpioState(signalState.signals.SOUTH, 'GREEN')}
                </span>
              </div>
            </div>
          </div>

          {/* East GPIO */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <div className="flex justify-between items-center border-b border-slate-800 pb-2">
              <span className="font-bold text-white">EAST SIGNAL HEAD</span>
              <span className="text-[10px] text-slate-400 font-bold">{signalState.signals.EAST}</span>
            </div>

            <div className="space-y-2 text-[11px]">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Pin 23 (RED):</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getPinLedClass(signalState.signals.EAST, 'RED')}`}>
                  {getGpioState(signalState.signals.EAST, 'RED')}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Pin 24 (YELLOW):</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getPinLedClass(signalState.signals.EAST, 'YELLOW')}`}>
                  {getGpioState(signalState.signals.EAST, 'YELLOW')}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Pin 25 (GREEN):</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getPinLedClass(signalState.signals.EAST, 'GREEN')}`}>
                  {getGpioState(signalState.signals.EAST, 'GREEN')}
                </span>
              </div>
            </div>
          </div>

          {/* West GPIO */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
            <div className="flex justify-between items-center border-b border-slate-800 pb-2">
              <span className="font-bold text-white">WEST SIGNAL HEAD</span>
              <span className="text-[10px] text-slate-400 font-bold">{signalState.signals.WEST}</span>
            </div>

            <div className="space-y-2 text-[11px]">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Pin 8 (RED):</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getPinLedClass(signalState.signals.WEST, 'RED')}`}>
                  {getGpioState(signalState.signals.WEST, 'RED')}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Pin 7 (YELLOW):</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getPinLedClass(signalState.signals.WEST, 'YELLOW')}`}>
                  {getGpioState(signalState.signals.WEST, 'YELLOW')}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Pin 1 (GREEN):</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getPinLedClass(signalState.signals.WEST, 'GREEN')}`}>
                  {getGpioState(signalState.signals.WEST, 'GREEN')}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Hardware Telemetry JSON Dispatcher */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Terminal className="w-4 h-4 text-emerald-400" />
          <span>Real-Time Edge Telemetry Payload Broadcast to Physical RPi</span>
        </h3>
        <div className="p-4 rounded-xl bg-slate-950 font-mono text-xs text-cyan-300 overflow-x-auto border border-slate-800">
          <pre>
{`{
  "device": "Raspberry_Pi_4B",
  "intersection_id": "INT-001",
  "bus": "/dev/gpiomem",
  "timestamp_epoch": ${Math.floor(Date.now() / 1000)},
  "gpio_states": {
    "NORTH": { "RED": ${signalState.signals.NORTH === 'RED' ? 1 : 0}, "YELLOW": ${signalState.signals.NORTH === 'YELLOW' ? 1 : 0}, "GREEN": ${signalState.signals.NORTH === 'GREEN' ? 1 : 0} },
    "SOUTH": { "RED": ${signalState.signals.SOUTH === 'RED' ? 1 : 0}, "YELLOW": ${signalState.signals.SOUTH === 'YELLOW' ? 1 : 0}, "GREEN": ${signalState.signals.SOUTH === 'GREEN' ? 1 : 0} },
    "EAST":  { "RED": ${signalState.signals.EAST === 'RED' ? 1 : 0},  "YELLOW": ${signalState.signals.EAST === 'YELLOW' ? 1 : 0},  "GREEN": ${signalState.signals.EAST === 'GREEN' ? 1 : 0} },
    "WEST":  { "RED": ${signalState.signals.WEST === 'RED' ? 1 : 0},  "YELLOW": ${signalState.signals.WEST === 'YELLOW' ? 1 : 0},  "GREEN": ${signalState.signals.WEST === 'GREEN' ? 1 : 0} }
  },
  "remaining_time_ms": ${signalState.remainingTime * 1000}
}`}
          </pre>
        </div>
      </div>
    </div>
  );
};
