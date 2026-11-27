import React, { useState } from 'react';
import { Navigation, TabId } from './components/Navigation.js';
import { Header } from './components/Header.js';
import { ReportModal } from './components/ReportModal.js';
import { EmergencyModal } from './components/EmergencyModal.js';
import { useTrafficSimulation } from './hooks/useTrafficSimulation.js';

// Pages
import { DashboardOverview } from './pages/DashboardOverview.js';
import { LiveTrafficMap } from './pages/LiveTrafficMap.js';
import { SignalControl } from './pages/SignalControl.js';
import { V2ICommunication } from './pages/V2ICommunication.js';
import { AutonomousVehicles } from './pages/AutonomousVehicles.js';
import { AiOptimization } from './pages/AiOptimization.js';
import { SimulationControl } from './pages/SimulationControl.js';
import { PerformanceAnalysis } from './pages/PerformanceAnalysis.js';
import { SecurityModule } from './pages/SecurityModule.js';
import { HardwareIntegration } from './pages/HardwareIntegration.js';
import { SettingsStandards } from './pages/SettingsStandards.js';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [isEmergencyOpen, setIsEmergencyOpen] = useState(false);

  const { snapshot, isConnected, error } = useTrafficSimulation();

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-950 text-slate-100 font-sans selection:bg-cyan-500 selection:text-slate-950">
      {/* Sidebar Navigation */}
      <Navigation
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenReport={() => setIsReportOpen(true)}
        activeVehicleCount={snapshot?.vehicles.length || 0}
        emergencyActive={Boolean(snapshot?.signalState.emergencyActive)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Top Control Bar */}
        <Header
          snapshot={snapshot}
          onOpenEmergencyModal={() => setIsEmergencyOpen(true)}
        />

        {/* Dynamic Page Container */}
        <main className="flex-1 overflow-y-auto">
          {activeTab === 'dashboard' && (
            <DashboardOverview snapshot={snapshot} onNavigate={setActiveTab} />
          )}
          {activeTab === 'live-traffic' && (
            <LiveTrafficMap snapshot={snapshot} />
          )}
          {activeTab === 'signal-control' && (
            <SignalControl snapshot={snapshot} />
          )}
          {activeTab === 'v2i' && (
            <V2ICommunication snapshot={snapshot} />
          )}
          {activeTab === 'autonomous-vehicles' && (
            <AutonomousVehicles snapshot={snapshot} />
          )}
          {activeTab === 'ai-optimization' && (
            <AiOptimization snapshot={snapshot} />
          )}
          {activeTab === 'simulation' && (
            <SimulationControl snapshot={snapshot} />
          )}
          {activeTab === 'performance' && (
            <PerformanceAnalysis snapshot={snapshot} />
          )}
          {activeTab === 'security' && (
            <SecurityModule snapshot={snapshot} />
          )}
          {activeTab === 'hardware' && (
            <HardwareIntegration snapshot={snapshot} />
          )}
          {activeTab === 'settings' && (
            <SettingsStandards snapshot={snapshot} onOpenReport={() => setIsReportOpen(true)} />
          )}
        </main>
      </div>

      {/* Modals */}
      <ReportModal
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
        snapshot={snapshot}
      />

      <EmergencyModal
        isOpen={isEmergencyOpen}
        onClose={() => setIsEmergencyOpen(false)}
      />
    </div>
  );
}
