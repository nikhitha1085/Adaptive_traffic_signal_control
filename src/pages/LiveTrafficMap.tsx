import React, { useState, useRef, useEffect } from 'react';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Layers,
  Car,
  Radio,
  Siren,
  Sparkles,
  Info,
  Maximize2
} from 'lucide-react';
import { TrafficSnapshot, Vehicle, Direction } from '../types/traffic.js';

interface LiveTrafficMapProps {
  snapshot: TrafficSnapshot | null;
}

export const LiveTrafficMap: React.FC<LiveTrafficMapProps> = ({ snapshot }) => {
  const [zoom, setZoom] = useState<number>(1.0);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [showHeatmap, setShowHeatmap] = useState<boolean>(false);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  if (!snapshot) return null;

  const { directions, signalState, vehicles } = snapshot;

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
  };

  const handleMouseUp = () => setIsDragging(false);

  const handleResetView = () => {
    setZoom(1.0);
    setPan({ x: 0, y: 0 });
  };

  // Helper colors for vehicles
  const getVehicleColor = (v: Vehicle) => {
    if (v.type === 'EMERGENCY') return '#ef4444'; // Red
    if (v.type === 'AUTONOMOUS') return '#10b981'; // Emerald
    if (v.type === 'CONNECTED') return '#06b6d4'; // Cyan
    return '#94a3b8'; // Slate/Silver
  };

  // Congestion heat color for road segments
  const getCongestionColor = (level: string) => {
    switch (level) {
      case 'CRITICAL': return 'rgba(239, 68, 68, 0.45)';
      case 'HIGH': return 'rgba(245, 158, 11, 0.35)';
      case 'MEDIUM': return 'rgba(234, 179, 8, 0.25)';
      default: return 'rgba(16, 185, 129, 0.15)';
    }
  };

  return (
    <div className="flex-1 flex flex-col h-[calc(100vh-65px)] bg-slate-950 overflow-hidden relative select-none">
      {/* Top Map Toolbar */}
      <div className="p-3 bg-slate-900/90 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3 z-20 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5 font-mono">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            4-Way Urban Intersection Simulation
          </span>
          <span className="text-slate-600">•</span>
          <span className="text-xs text-slate-400 font-mono">
            Active Vehicles on Canvas: <strong className="text-cyan-300">{vehicles.length}</strong>
          </span>
        </div>

        {/* Legend & Controls */}
        <div className="flex items-center gap-3">
          {/* Heatmap toggle */}
          <button
            onClick={() => setShowHeatmap(!showHeatmap)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-medium flex items-center gap-1.5 border transition-all ${
              showHeatmap
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-sm shadow-amber-500/10'
                : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Heatmap {showHeatmap ? 'ON' : 'OFF'}</span>
          </button>

          {/* Zoom & Pan Tools */}
          <div className="flex items-center bg-slate-950 rounded-lg border border-slate-800 p-0.5">
            <button
              onClick={() => setZoom(prev => Math.min(2.5, prev + 0.15))}
              className="p-1.5 text-slate-400 hover:text-white transition-all"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setZoom(prev => Math.max(0.5, prev - 0.15))}
              className="p-1.5 text-slate-400 hover:text-white transition-all"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleResetView}
              className="p-1.5 text-slate-400 hover:text-white transition-all"
              title="Reset View"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Interactive Stage */}
      <div
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        className="flex-1 w-full h-full relative cursor-grab active:cursor-grabbing overflow-hidden flex items-center justify-center bg-[#070b14]"
      >
        {/* SVG Simulation Stage */}
        <svg
          viewBox="-400 -400 800 800"
          className="w-full h-full"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: 'center center',
            transition: isDragging ? 'none' : 'transform 0.1s ease-out'
          }}
        >
          <defs>
            {/* Road Surface Gradients */}
            <linearGradient id="roadSurface" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#131b2e" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>

            {/* Glowing filter for vehicles */}
            <filter id="glow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Background grid */}
          <pattern id="gridPattern" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1e293b" strokeWidth="0.5" opacity="0.35" />
          </pattern>
          <rect x="-400" y="-400" width="800" height="800" fill="url(#gridPattern)" />

          {/* ======================================= */}
          {/* ROADS & INTERSECTION SURFACE            */}
          {/* ======================================= */}

          {/* North-South Road Corridor (Width: 100) */}
          <rect x="-50" y="-400" width="100" height="800" fill="url(#roadSurface)" />
          {/* East-West Road Corridor (Width: 100) */}
          <rect x="-400" y="-50" width="800" height="100" fill="url(#roadSurface)" />

          {/* Central Intersection Box */}
          <rect x="-50" y="-50" width="100" height="100" fill="#1e293b" stroke="#334155" strokeWidth="1" />

          {/* Congestion Heatmap Overlays (if toggled) */}
          {showHeatmap && (
            <g id="congestion-heatmap-layer">
              {/* North corridor */}
              <rect x="-50" y="-380" width="100" height="330" fill={getCongestionColor(directions.NORTH.congestionLevel)} />
              {/* South corridor */}
              <rect x="-50" y="50" width="100" height="330" fill={getCongestionColor(directions.SOUTH.congestionLevel)} />
              {/* East corridor */}
              <rect x="50" y="-50" width="330" height="100" fill={getCongestionColor(directions.EAST.congestionLevel)} />
              {/* West corridor */}
              <rect x="-380" y="-50" width="330" height="100" fill={getCongestionColor(directions.WEST.congestionLevel)} />
            </g>
          )}

          {/* ======================================= */}
          {/* LANE MARKINGS & ROAD DETAILS            */}
          {/* ======================================= */}

          {/* North-South Center Divider (Double Yellow) */}
          <line x1="-0.8" y1="-400" x2="-0.8" y2="-50" stroke="#eab308" strokeWidth="1.2" />
          <line x1="0.8" y1="-400" x2="0.8" y2="-50" stroke="#eab308" strokeWidth="1.2" />
          <line x1="-0.8" y1="50" x2="-0.8" y2="400" stroke="#eab308" strokeWidth="1.2" />
          <line x1="0.8" y1="50" x2="0.8" y2="400" stroke="#eab308" strokeWidth="1.2" />

          {/* East-West Center Divider (Double Yellow) */}
          <line x1="-400" y1="-0.8" x2="-50" y2="-0.8" stroke="#eab308" strokeWidth="1.2" />
          <line x1="-400" y1="0.8" x2="-50" y2="0.8" stroke="#eab308" strokeWidth="1.2" />
          <line x1="50" y1="-0.8" x2="400" y2="-0.8" stroke="#eab308" strokeWidth="1.2" />
          <line x1="50" y1="0.8" x2="400" y2="0.8" stroke="#eab308" strokeWidth="1.2" />

          {/* Dashed White Lane Separators */}
          {/* North Inbound lanes */}
          <line x1="-25" y1="-400" x2="-25" y2="-50" stroke="#64748b" strokeWidth="0.8" strokeDasharray="6,8" />
          {/* North Outbound lanes */}
          <line x1="25" y1="-400" x2="25" y2="-50" stroke="#64748b" strokeWidth="0.8" strokeDasharray="6,8" />
          {/* South Inbound lanes */}
          <line x1="25" y1="50" x2="25" y2="400" stroke="#64748b" strokeWidth="0.8" strokeDasharray="6,8" />
          {/* South Outbound lanes */}
          <line x1="-25" y1="50" x2="-25" y2="400" stroke="#64748b" strokeWidth="0.8" strokeDasharray="6,8" />
          {/* West Inbound lanes */}
          <line x1="-400" y1="-25" x2="-50" y2="-25" stroke="#64748b" strokeWidth="0.8" strokeDasharray="6,8" />
          <line x1="-400" y1="25" x2="-50" y2="25" stroke="#64748b" strokeWidth="0.8" strokeDasharray="6,8" />
          {/* East Inbound lanes */}
          <line x1="50" y1="25" x2="400" y2="25" stroke="#64748b" strokeWidth="0.8" strokeDasharray="6,8" />
          <line x1="50" y1="-25" x2="400" y2="-25" stroke="#64748b" strokeWidth="0.8" strokeDasharray="6,8" />

          {/* Stop Lines (Thick White Bar at -50 / +50) */}
          <line x1="-50" y1="-50" x2="0" y2="-50" stroke="#ffffff" strokeWidth="4" /> {/* North Stop */}
          <line x1="0" y1="50" x2="50" y2="50" stroke="#ffffff" strokeWidth="4" />   {/* South Stop */}
          <line x1="50" y1="0" x2="50" y2="50" stroke="#ffffff" strokeWidth="4" />   {/* East Stop */}
          <line x1="-50" y1="-50" x2="-50" y2="0" stroke="#ffffff" strokeWidth="4" /> {/* West Stop */}

          {/* Pedestrian Crosswalk Hatching */}
          <g opacity="0.3" stroke="#ffffff" strokeWidth="2">
            {/* North Crosswalk */}
            {[-45, -35, -25, -15, -5, 5, 15, 25, 35, 45].map(x => (
              <line key={`nc-${x}`} x1={x} y1="-56" x2={x} y2="-52" />
            ))}
            {/* South Crosswalk */}
            {[-45, -35, -25, -15, -5, 5, 15, 25, 35, 45].map(x => (
              <line key={`sc-${x}`} x1={x} y1="52" x2={x} y2="56" />
            ))}
            {/* East Crosswalk */}
            {[-45, -35, -25, -15, -5, 5, 15, 25, 35, 45].map(y => (
              <line key={`ec-${y}`} x1="52" y1={y} x2="56" y2={y} />
            ))}
            {/* West Crosswalk */}
            {[-45, -35, -25, -15, -5, 5, 15, 25, 35, 45].map(y => (
              <line key={`wc-${y}`} x1="-56" y1={y} x2="-52" y2={y} />
            ))}
          </g>

          {/* ======================================= */}
          {/* TRAFFIC LIGHT GANTRIES & HEADS          */}
          {/* ======================================= */}

          {/* North Signal Head */}
          <g transform="translate(-15, -65)">
            <rect x="-8" y="-18" width="16" height="36" rx="4" fill="#0f172a" stroke="#475569" strokeWidth="1" />
            <circle cx="0" cy="-10" r="4" fill={signalState.signals.NORTH === 'RED' ? '#ef4444' : '#334155'} filter={signalState.signals.NORTH === 'RED' ? 'url(#glow)' : undefined} />
            <circle cx="0" cy="0" r="4" fill={signalState.signals.NORTH === 'YELLOW' ? '#f59e0b' : '#334155'} filter={signalState.signals.NORTH === 'YELLOW' ? 'url(#glow)' : undefined} />
            <circle cx="0" cy="10" r="4" fill={signalState.signals.NORTH === 'GREEN' ? '#10b981' : '#334155'} filter={signalState.signals.NORTH === 'GREEN' ? 'url(#glow)' : undefined} />
          </g>

          {/* South Signal Head */}
          <g transform="translate(15, 65)">
            <rect x="-8" y="-18" width="16" height="36" rx="4" fill="#0f172a" stroke="#475569" strokeWidth="1" />
            <circle cx="0" cy="-10" r="4" fill={signalState.signals.SOUTH === 'RED' ? '#ef4444' : '#334155'} filter={signalState.signals.SOUTH === 'RED' ? 'url(#glow)' : undefined} />
            <circle cx="0" cy="0" r="4" fill={signalState.signals.SOUTH === 'YELLOW' ? '#f59e0b' : '#334155'} filter={signalState.signals.SOUTH === 'YELLOW' ? 'url(#glow)' : undefined} />
            <circle cx="0" cy="10" r="4" fill={signalState.signals.SOUTH === 'GREEN' ? '#10b981' : '#334155'} filter={signalState.signals.SOUTH === 'GREEN' ? 'url(#glow)' : undefined} />
          </g>

          {/* East Signal Head */}
          <g transform="translate(65, 15) rotate(90)">
            <rect x="-8" y="-18" width="16" height="36" rx="4" fill="#0f172a" stroke="#475569" strokeWidth="1" />
            <circle cx="0" cy="-10" r="4" fill={signalState.signals.EAST === 'RED' ? '#ef4444' : '#334155'} filter={signalState.signals.EAST === 'RED' ? 'url(#glow)' : undefined} />
            <circle cx="0" cy="0" r="4" fill={signalState.signals.EAST === 'YELLOW' ? '#f59e0b' : '#334155'} filter={signalState.signals.EAST === 'YELLOW' ? 'url(#glow)' : undefined} />
            <circle cx="0" cy="10" r="4" fill={signalState.signals.EAST === 'GREEN' ? '#10b981' : '#334155'} filter={signalState.signals.EAST === 'GREEN' ? 'url(#glow)' : undefined} />
          </g>

          {/* West Signal Head */}
          <g transform="translate(-65, -15) rotate(90)">
            <rect x="-8" y="-18" width="16" height="36" rx="4" fill="#0f172a" stroke="#475569" strokeWidth="1" />
            <circle cx="0" cy="-10" r="4" fill={signalState.signals.WEST === 'RED' ? '#ef4444' : '#334155'} filter={signalState.signals.WEST === 'RED' ? 'url(#glow)' : undefined} />
            <circle cx="0" cy="0" r="4" fill={signalState.signals.WEST === 'YELLOW' ? '#f59e0b' : '#334155'} filter={signalState.signals.WEST === 'YELLOW' ? 'url(#glow)' : undefined} />
            <circle cx="0" cy="10" r="4" fill={signalState.signals.WEST === 'GREEN' ? '#10b981' : '#334155'} filter={signalState.signals.WEST === 'GREEN' ? 'url(#glow)' : undefined} />
          </g>

          {/* ======================================= */}
          {/* V2I RSU BROADCAST TOWER (Center-Right)  */}
          {/* ======================================= */}
          <g transform="translate(68, -68)">
            {/* Pulse wave ring */}
            <circle cx="0" cy="0" r="28" fill="none" stroke="#06b6d4" strokeWidth="0.8" opacity="0.4">
              <animate attributeName="r" values="10;45" dur="2.5s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.8;0" dur="2.5s" repeatCount="indefinite" />
            </circle>
            {/* Tower icon */}
            <circle cx="0" cy="0" r="8" fill="#0f172a" stroke="#06b6d4" strokeWidth="2" />
            <circle cx="0" cy="0" r="3" fill="#06b6d4" />
            <text x="12" y="4" fill="#06b6d4" fontSize="9" fontFamily="monospace" fontWeight="bold">RSU-01</text>
          </g>

          {/* ======================================= */}
          {/* MOVING VEHICLES ON INTERSECTION         */}
          {/* ======================================= */}
          {vehicles.map((v) => {
            const isSelected = selectedVehicle?.id === v.id;
            const color = getVehicleColor(v);

            // Compute angle of rotation based on direction
            let rotation = 0;
            if (v.direction === 'NORTH') rotation = 180; // moving down (+y)
            if (v.direction === 'SOUTH') rotation = 0;   // moving up (-y)
            if (v.direction === 'EAST') rotation = 270;  // moving left (-x)
            if (v.direction === 'WEST') rotation = 90;   // moving right (+x)

            return (
              <g
                key={v.id}
                transform={`translate(${v.x}, ${v.y}) rotate(${rotation})`}
                onClick={() => setSelectedVehicle(v)}
                className="cursor-pointer"
              >
                {/* Vehicle Selection Ring */}
                {isSelected && (
                  <circle cx="0" cy="0" r="14" fill="none" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="3,3">
                    <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="4s" repeatCount="indefinite" />
                  </circle>
                )}

                {/* Vehicle Chassis */}
                <rect
                  x="-4.5"
                  y="-9"
                  width="9"
                  height="18"
                  rx="2.5"
                  fill={color}
                  stroke="#0f172a"
                  strokeWidth="0.8"
                  filter={v.type === 'EMERGENCY' ? 'url(#glow)' : undefined}
                />

                {/* Windshield */}
                <rect x="-3" y="1" width="6" height="3" rx="0.5" fill="#1e293b" opacity="0.85" />
                {/* Rear Window */}
                <rect x="-3" y="-7" width="6" height="2" rx="0.5" fill="#1e293b" opacity="0.85" />

                {/* Headlights */}
                <circle cx="-3" cy="8" r="1" fill="#fef08a" />
                <circle cx="3" cy="8" r="1" fill="#fef08a" />

                {/* Emergency Flashing Siren Beacon */}
                {v.type === 'EMERGENCY' && (
                  <circle cx="0" cy="0" r="2.5" fill="#ffffff">
                    <animate attributeName="opacity" values="1;0.2;1" dur="0.4s" repeatCount="indefinite" />
                  </circle>
                )}

                {/* Connected / Autonomous V2I communication marker */}
                {v.connected && (
                  <circle cx="0" cy="-4" r="1.5" fill={v.autonomous ? '#10b981' : '#06b6d4'} />
                )}
              </g>
            );
          })}
        </svg>

        {/* Floating Directional HUD Panels (North, South, East, West) */}
        {/* North Direction Info */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-slate-900/90 border border-slate-800 rounded-xl px-3 py-1.5 backdrop-blur-md font-mono text-[11px] shadow-lg flex items-center gap-3">
          <span className="font-bold text-slate-200">NORTH</span>
          <span className="text-slate-400">Vehicles: <strong className="text-white">{directions.NORTH.vehicleCount}</strong></span>
          <span className="text-slate-400">Queue: <strong className={directions.NORTH.queueLength > 8 ? 'text-rose-400' : 'text-slate-200'}>{directions.NORTH.queueLength}</strong></span>
          <span className="text-slate-400">Speed: <strong className="text-cyan-300">{directions.NORTH.averageSpeed} km/h</strong></span>
          <span className={`w-2.5 h-2.5 rounded-full ${directions.NORTH.signalColor === 'GREEN' ? 'bg-emerald-400' : directions.NORTH.signalColor === 'YELLOW' ? 'bg-amber-400' : 'bg-rose-500'}`} />
        </div>

        {/* South Direction Info */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-slate-900/90 border border-slate-800 rounded-xl px-3 py-1.5 backdrop-blur-md font-mono text-[11px] shadow-lg flex items-center gap-3">
          <span className="font-bold text-slate-200">SOUTH</span>
          <span className="text-slate-400">Vehicles: <strong className="text-white">{directions.SOUTH.vehicleCount}</strong></span>
          <span className="text-slate-400">Queue: <strong className={directions.SOUTH.queueLength > 8 ? 'text-rose-400' : 'text-slate-200'}>{directions.SOUTH.queueLength}</strong></span>
          <span className="text-slate-400">Speed: <strong className="text-cyan-300">{directions.SOUTH.averageSpeed} km/h</strong></span>
          <span className={`w-2.5 h-2.5 rounded-full ${directions.SOUTH.signalColor === 'GREEN' ? 'bg-emerald-400' : directions.SOUTH.signalColor === 'YELLOW' ? 'bg-amber-400' : 'bg-rose-500'}`} />
        </div>

        {/* East Direction Info */}
        <div className="absolute right-4 top-1/2 -translate-y-1/2 bg-slate-900/90 border border-slate-800 rounded-xl p-3 backdrop-blur-md font-mono text-[11px] shadow-lg space-y-1">
          <div className="flex items-center justify-between gap-3">
            <span className="font-bold text-slate-200">EAST</span>
            <span className={`w-2.5 h-2.5 rounded-full ${directions.EAST.signalColor === 'GREEN' ? 'bg-emerald-400' : directions.EAST.signalColor === 'YELLOW' ? 'bg-amber-400' : 'bg-rose-500'}`} />
          </div>
          <div>Vehicles: <strong className="text-white">{directions.EAST.vehicleCount}</strong></div>
          <div>Queue: <strong className={directions.EAST.queueLength > 8 ? 'text-rose-400' : 'text-slate-200'}>{directions.EAST.queueLength}</strong></div>
          <div>Speed: <strong className="text-cyan-300">{directions.EAST.averageSpeed} km/h</strong></div>
        </div>

        {/* West Direction Info */}
        <div className="absolute left-4 top-1/2 -translate-y-1/2 bg-slate-900/90 border border-slate-800 rounded-xl p-3 backdrop-blur-md font-mono text-[11px] shadow-lg space-y-1">
          <div className="flex items-center justify-between gap-3">
            <span className="font-bold text-slate-200">WEST</span>
            <span className={`w-2.5 h-2.5 rounded-full ${directions.WEST.signalColor === 'GREEN' ? 'bg-emerald-400' : directions.WEST.signalColor === 'YELLOW' ? 'bg-amber-400' : 'bg-rose-500'}`} />
          </div>
          <div>Vehicles: <strong className="text-white">{directions.WEST.vehicleCount}</strong></div>
          <div>Queue: <strong className={directions.WEST.queueLength > 8 ? 'text-rose-400' : 'text-slate-200'}>{directions.WEST.queueLength}</strong></div>
          <div>Speed: <strong className="text-cyan-300">{directions.WEST.averageSpeed} km/h</strong></div>
        </div>

        {/* Selected Vehicle Telemetry Drawer (Floating) */}
        {selectedVehicle && (
          <div className="absolute bottom-6 right-6 w-80 bg-slate-900/95 border border-cyan-500/40 rounded-2xl p-4 backdrop-blur-md shadow-2xl font-mono text-xs z-30">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
              <div className="flex items-center gap-2">
                <Car className="w-4 h-4 text-cyan-400" />
                <span className="font-bold text-white">{selectedVehicle.id}</span>
              </div>
              <button
                onClick={() => setSelectedVehicle(null)}
                className="text-slate-400 hover:text-white text-xs"
              >
                ✕
              </button>
            </div>

            <div className="space-y-1.5 text-slate-300">
              <div className="flex justify-between">
                <span className="text-slate-400">Class:</span>
                <span className="font-semibold text-white">{selectedVehicle.type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Approach Corridor:</span>
                <span className="font-semibold text-cyan-400">{selectedVehicle.direction} → {selectedVehicle.targetDirection}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Current Velocity:</span>
                <span className="font-semibold text-emerald-400">{selectedVehicle.speed.toFixed(1)} km/h</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Distance to Stop Line:</span>
                <span className="font-semibold text-slate-200">{selectedVehicle.distance.toFixed(1)} m</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Calculated ETA:</span>
                <span className="font-semibold text-slate-200">{selectedVehicle.eta} s</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">V2I Speed Advisory:</span>
                <span className="font-semibold text-cyan-300">{selectedVehicle.recommendedSpeed || 40} km/h</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Vehicle Reaction:</span>
                <span className="font-semibold text-amber-300 text-[10px]">{selectedVehicle.v2iReaction || 'CRUISING'}</span>
              </div>
            </div>
          </div>
        )}

        {/* Map Legend (Bottom-Left) */}
        <div className="absolute bottom-4 left-4 bg-slate-900/90 border border-slate-800 rounded-xl p-3 font-mono text-[10px] backdrop-blur-md shadow-lg space-y-1.5">
          <div className="text-slate-400 font-bold uppercase text-[9px] mb-1">Vehicle Classification</div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#94a3b8]" />
            <span className="text-slate-300">Normal Vehicle</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#06b6d4]" />
            <span className="text-cyan-300 font-semibold">Connected Vehicle (CV)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#10b981]" />
            <span className="text-emerald-300 font-semibold">Autonomous Vehicle (AV)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#ef4444]" />
            <span className="text-rose-400 font-semibold">Emergency Vehicle</span>
          </div>
        </div>
      </div>
    </div>
  );
};
