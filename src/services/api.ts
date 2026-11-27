import {
  AiWeights,
  Direction,
  EmergencyVehicleSubtype,
  PerformanceMetrics,
  SecurityEvent,
  SignalMode,
  SimulationRunResult,
  TrafficSnapshot,
  V2IMessage
} from '../types/traffic.js';

export const api = {
  async getSnapshot(): Promise<TrafficSnapshot> {
    const res = await fetch('/api/traffic/current');
    if (!res.ok) throw new Error('Failed to fetch snapshot');
    return res.json();
  },

  async getPerformanceHistory(): Promise<PerformanceMetrics[]> {
    const res = await fetch('/api/traffic/history');
    if (!res.ok) throw new Error('Failed to fetch history');
    return res.json();
  },

  async startSimulation() {
    const res = await fetch('/api/simulation/start', { method: 'POST' });
    return res.json();
  },

  async pauseSimulation() {
    const res = await fetch('/api/simulation/pause', { method: 'POST' });
    return res.json();
  },

  async stopSimulation() {
    const res = await fetch('/api/simulation/stop', { method: 'POST' });
    return res.json();
  },

  async resetSimulation(scenario: string) {
    const res = await fetch('/api/simulation/reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ scenario })
    });
    return res.json();
  },

  async setSpeedMultiplier(multiplier: number) {
    const res = await fetch('/api/simulation/speed', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ multiplier })
    });
    return res.json();
  },

  async setSignalMode(mode: SignalMode) {
    const res = await fetch('/api/simulation/mode', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode })
    });
    return res.json();
  },

  async triggerOptimize() {
    const res = await fetch('/api/signals/optimize', { method: 'POST' });
    return res.json();
  },

  async dispatchEmergency(subtype: EmergencyVehicleSubtype, direction: Direction) {
    const res = await fetch('/api/emergency/request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subtype, direction })
    });
    return res.json();
  },

  async sendV2IMessage(msg: Partial<V2IMessage>) {
    const res = await fetch('/api/v2i/message', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(msg)
    });
    return res.json();
  },

  async runComparativeExperiment(scenario: string, duration: number) {
    const res = await fetch('/api/performance/compare-experiment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ scenario, duration })
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Experiment failed');
    }
    return res.json();
  },

  async getSimulationRuns(): Promise<SimulationRunResult[]> {
    const res = await fetch('/api/runs');
    if (!res.ok) throw new Error('Failed to fetch runs');
    return res.json();
  },

  async testSecurityAttack(attackType: 'REPLAY' | 'EXPIRED' | 'SIGNATURE') {
    const res = await fetch('/api/security/test-attack', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ attackType })
    });
    return res.json();
  },

  async updateAiWeights(weights: Partial<AiWeights>) {
    const res = await fetch('/api/weights', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(weights)
    });
    return res.json();
  }
};
