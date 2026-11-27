import Database from 'better-sqlite3';
import path from 'path';
import { PerformanceMetrics, SignalMode, SimulationRunResult, V2IMessage, SecurityEvent } from '../src/types/traffic.js';

const dbPath = path.resolve(process.cwd(), 'traffic_system.db');
const db = new Database(dbPath);

// Enable WAL mode for high concurrency and performance
db.pragma('journal_mode = WAL');

// Initialize schema
db.exec(`
  CREATE TABLE IF NOT EXISTS simulation_runs (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    mode TEXT NOT NULL,
    scenario TEXT NOT NULL,
    duration_seconds REAL NOT NULL,
    metrics_json TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS traffic_snapshots (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    simulation_time REAL NOT NULL,
    active_vehicles INTEGER NOT NULL,
    avg_waiting_time REAL NOT NULL,
    queue_length INTEGER NOT NULL,
    avg_speed REAL NOT NULL,
    throughput REAL NOT NULL,
    metrics_json TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS signal_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    phase TEXT NOT NULL,
    direction TEXT NOT NULL,
    duration REAL NOT NULL,
    mode TEXT NOT NULL,
    reason TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS v2i_messages (
    id TEXT PRIMARY KEY,
    message_id TEXT NOT NULL,
    vehicle_id TEXT NOT NULL,
    intersection_id TEXT NOT NULL,
    message_type TEXT NOT NULL,
    signal_phase TEXT NOT NULL,
    remaining_time REAL NOT NULL,
    recommended_speed REAL NOT NULL,
    status TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS emergency_events (
    id TEXT PRIMARY KEY,
    vehicle_id TEXT NOT NULL,
    subtype TEXT NOT NULL,
    direction TEXT NOT NULL,
    status TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS security_events (
    id TEXT PRIMARY KEY,
    vehicle_id TEXT NOT NULL,
    event_type TEXT NOT NULL,
    details TEXT NOT NULL,
    status TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

export const dbService = {
  saveSimulationRun(run: SimulationRunResult) {
    const stmt = db.prepare(`
      INSERT OR REPLACE INTO simulation_runs (id, name, mode, scenario, duration_seconds, metrics_json)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    stmt.run(run.id, run.name, run.mode, run.scenario, run.durationSeconds, JSON.stringify(run.metrics));
  },

  getSimulationRuns(): SimulationRunResult[] {
    const rows = db.prepare('SELECT * FROM simulation_runs ORDER BY created_at DESC').all() as any[];
    return rows.map(r => ({
      id: r.id,
      name: r.name,
      mode: r.mode as SignalMode,
      scenario: r.scenario,
      durationSeconds: r.duration_seconds,
      metrics: JSON.parse(r.metrics_json),
      timestamp: r.created_at
    }));
  },

  logTrafficSnapshot(simTime: number, metrics: PerformanceMetrics) {
    const stmt = db.prepare(`
      INSERT INTO traffic_snapshots (simulation_time, active_vehicles, avg_waiting_time, queue_length, avg_speed, throughput, metrics_json)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    stmt.run(
      simTime,
      metrics.activeVehicles,
      metrics.averageWaitingTime,
      metrics.totalQueueLength,
      metrics.averageSpeed,
      metrics.throughputPerHour,
      JSON.stringify(metrics)
    );
  },

  logSignalEvent(phase: string, direction: string, duration: number, mode: string, reason?: string) {
    const stmt = db.prepare(`
      INSERT INTO signal_events (phase, direction, duration, mode, reason)
      VALUES (?, ?, ?, ?, ?)
    `);
    stmt.run(phase, direction, duration, mode, reason || '');
  },

  logV2IMessage(msg: V2IMessage) {
    const stmt = db.prepare(`
      INSERT OR REPLACE INTO v2i_messages (id, message_id, vehicle_id, intersection_id, message_type, signal_phase, remaining_time, recommended_speed, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    stmt.run(msg.id, msg.message_id, msg.vehicle_id, msg.intersection_id, msg.message_type, msg.signal_phase, msg.remaining_time, msg.recommended_speed, msg.status);
  },

  getV2IMessages(limit = 100): V2IMessage[] {
    const rows = db.prepare('SELECT * FROM v2i_messages ORDER BY created_at DESC LIMIT ?').all(limit) as any[];
    return rows.map(r => ({
      id: r.id,
      message_id: r.message_id,
      timestamp: r.created_at,
      vehicle_id: r.vehicle_id,
      intersection_id: r.intersection_id,
      message_type: r.message_type,
      signal_phase: r.signal_phase,
      remaining_time: r.remaining_time,
      next_phase: 'YELLOW',
      recommended_speed: r.recommended_speed,
      status: r.status,
      signature_verified: r.status === 'AUTHENTICATED'
    }));
  },

  logEmergencyEvent(id: string, vehicleId: string, subtype: string, direction: string, status: string) {
    const stmt = db.prepare(`
      INSERT OR REPLACE INTO emergency_events (id, vehicle_id, subtype, direction, status)
      VALUES (?, ?, ?, ?, ?)
    `);
    stmt.run(id, vehicleId, subtype, direction, status);
  },

  logSecurityEvent(event: SecurityEvent) {
    const stmt = db.prepare(`
      INSERT OR REPLACE INTO security_events (id, vehicle_id, event_type, details, status)
      VALUES (?, ?, ?, ?, ?)
    `);
    stmt.run(event.id, event.vehicleId, event.eventType, event.details, event.status);
  },

  getSecurityEvents(limit = 100): SecurityEvent[] {
    const rows = db.prepare('SELECT * FROM security_events ORDER BY created_at DESC LIMIT ?').all(limit) as any[];
    return rows.map(r => ({
      id: r.id,
      timestamp: r.created_at,
      vehicleId: r.vehicle_id,
      eventType: r.event_type,
      details: r.details,
      status: r.status
    }));
  },

  clearData() {
    db.exec(`
      DELETE FROM traffic_snapshots;
      DELETE FROM signal_events;
      DELETE FROM v2i_messages;
      DELETE FROM emergency_events;
      DELETE FROM security_events;
    `);
  }
};
