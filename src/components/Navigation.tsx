import React from 'react';
import {
  LayoutDashboard,
  Navigation as NavIcon,
  TrafficCone,
  Radio,
  Car,
  Cpu,
  PlaySquare,
  BarChart3,
  ShieldCheck,
  Server,
  Settings,
  FileText
} from 'lucide-react';

export type TabId =
  | 'dashboard'
  | 'live-traffic'
  | 'signal-control'
  | 'v2i'
  | 'autonomous-vehicles'
  | 'ai-optimization'
  | 'simulation'
  | 'performance'
  | 'security'
  | 'hardware'
  | 'settings';

interface NavigationProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  onOpenReport: () => void;
  activeVehicleCount: number;
  emergencyActive: boolean;
}

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  onSelectTab,
  onOpenReport,
  activeVehicleCount,
  emergencyActive
}) => {
  const menuItems: { id: TabId; label: string; icon: React.ElementType; badge?: string | number; badgeColor?: string }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'live-traffic', label: 'Live Traffic', icon: NavIcon, badge: activeVehicleCount, badgeColor: 'bg-emerald-500/20 text-emerald-400' },
    { id: 'signal-control', label: 'Signal Control', icon: TrafficCone, badge: emergencyActive ? 'EMG' : undefined, badgeColor: 'bg-rose-500 text-white animate-pulse' },
    { id: 'v2i', label: 'V2I Communication', icon: Radio },
    { id: 'autonomous-vehicles', label: 'Autonomous Vehicles', icon: Car },
    { id: 'ai-optimization', label: 'AI Optimization', icon: Cpu },
    { id: 'simulation', label: 'Simulation Control', icon: PlaySquare },
    { id: 'performance', label: 'Performance Analysis', icon: BarChart3 },
    { id: 'security', label: 'Security', icon: ShieldCheck },
    { id: 'hardware', label: 'Hardware (RPi)', icon: Server },
    { id: 'settings', label: 'Settings & Standards', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-slate-950 border-r border-slate-800/80 flex flex-col h-screen shrink-0 select-none">
      {/* Brand Header */}
      <div className="p-4 border-b border-slate-800/80 flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-emerald-500/10">
          <NavIcon className="w-5 h-5 text-slate-950" />
        </div>
        <div>
          <h1 className="text-sm font-bold tracking-tight text-white leading-tight">Adaptive Traffic</h1>
          <p className="text-[11px] font-mono text-cyan-400">V2I Control Center</p>
        </div>
      </div>

      {/* Nav Menu Items */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              id={`nav-tab-${item.id}`}
              onClick={() => onSelectTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-all ${
                isActive
                  ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 shadow-sm shadow-cyan-500/10'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/80 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </div>
              {item.badge !== undefined && (
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-semibold ${
                    item.badgeColor || 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Generate Report Quick Button & System Footer */}
      <div className="p-3 border-t border-slate-800/80 space-y-2">
        <button
          id="btn-generate-report"
          onClick={onOpenReport}
          className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-gradient-to-r from-teal-500 to-cyan-600 hover:from-teal-400 hover:to-cyan-500 text-slate-950 font-semibold text-xs shadow-md transition-all active:scale-[0.98]"
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Generate Report</span>
        </button>

        <div className="px-2 py-1.5 rounded bg-slate-900/60 border border-slate-800/50 text-[10px] text-slate-400 font-mono flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            RPi GPIO Active
          </span>
          <span className="text-slate-500">v1.0.0</span>
        </div>
      </div>
    </aside>
  );
};
