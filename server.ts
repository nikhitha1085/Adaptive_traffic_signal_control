import express from 'express';
import http from 'http';
import path from 'path';
import { WebSocketServer, WebSocket } from 'ws';
import { createServer as createViteServer } from 'vite';
import { SimulationEngine } from './server/simulationEngine.js';
import { dbService } from './server/database.js';
import { comparisonService } from './server/comparisonService.js';
import { Direction, EmergencyVehicleSubtype, SignalMode, V2IMessage } from './src/types/traffic.js';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws/traffic' });

  // Simulation Engine singleton
  const engine = new SimulationEngine();

  // Connected WebSocket clients
  const clients = new Set<WebSocket>();

  wss.on('connection', (ws) => {
    clients.add(ws);
    // Send immediate snapshot on connect
    ws.send(JSON.stringify({ type: 'SNAPSHOT', data: engine.getSnapshot() }));

    ws.on('message', (msg) => {
      try {
        const parsed = JSON.parse(msg.toString());
        if (parsed.action === 'STEP') {
          engine.step(0.2);
          ws.send(JSON.stringify({ type: 'SNAPSHOT', data: engine.getSnapshot() }));
        }
      } catch (err) {
        // ignore parse error
      }
    });

    ws.on('close', () => clients.delete(ws));
    ws.on('error', () => clients.delete(ws));
  });

  // Background simulation tick (runs at ~5Hz / 200ms)
  setInterval(() => {
    engine.step(0.2);
    const snapshot = engine.getSnapshot();
    const dataString = JSON.stringify({ type: 'SNAPSHOT', data: snapshot });

    for (const client of clients) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(dataString);
      }
    }
  }, 200);

  // ==========================================
  // REST API ENDPOINTS (As specified in spec)
  // ==========================================

  // Health
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', engine: 'Adaptive Traffic Signal System', uptime: process.uptime() });
  });

  // 1. Current Traffic State
  app.get('/api/traffic/current', (req, res) => {
    res.json(engine.getSnapshot());
  });

  // 2. Traffic History
  app.get('/api/traffic/history', (req, res) => {
    res.json(engine.getSnapshot().metricsHistory);
  });

  // 3. Vehicles
  app.get('/api/vehicles', (req, res) => {
    res.json(engine.getSnapshot().vehicles);
  });

  // 4. Traffic Signals
  app.get('/api/signals', (req, res) => {
    res.json({
      signalState: engine.getSnapshot().signalState,
      directions: engine.getSnapshot().directions
    });
  });

  // 5. Optimize Signals (AI Demand calculation trigger)
  app.post('/api/signals/optimize', (req, res) => {
    const demandScores = engine.calculateDemandScores();
    res.json({
      success: true,
      demandScores,
      mode: engine.getSnapshot().mode,
      explanation: engine.getSnapshot().aiDecisions[0]?.reason || 'AI continuously optimizes green splits based on real-time vehicle counts, queue lengths, and waiting delays.'
    });
  });

  // 6. Simulation Controls
  app.post('/api/simulation/start', (req, res) => {
    engine.start();
    res.json({ status: 'RUNNING' });
  });

  app.post('/api/simulation/pause', (req, res) => {
    engine.pause();
    res.json({ status: 'PAUSED' });
  });

  app.post('/api/simulation/stop', (req, res) => {
    engine.stop();
    res.json({ status: 'STOPPED' });
  });

  app.post('/api/simulation/reset', (req, res) => {
    const { scenario } = req.body || {};
    engine.resetSimulation(scenario);
    res.json({ status: 'RESET', scenario: scenario || 'Demo: 50-25-15-10' });
  });

  app.post('/api/simulation/speed', (req, res) => {
    const { multiplier } = req.body;
    if (typeof multiplier === 'number') {
      engine.setSpeedMultiplier(multiplier);
    }
    res.json({ speedMultiplier: engine.getSnapshot().speedMultiplier });
  });

  app.post('/api/simulation/mode', (req, res) => {
    const { mode } = req.body as { mode: SignalMode };
    if (mode === 'FIXED_TIME' || mode === 'ADAPTIVE_AI') {
      engine.setMode(mode);
    }
    res.json({ mode: engine.getSnapshot().mode });
  });

  app.get('/api/simulation/status', (req, res) => {
    const snap = engine.getSnapshot();
    res.json({
      status: snap.status,
      simulationTime: snap.simulationTime,
      speedMultiplier: snap.speedMultiplier,
      mode: snap.mode,
      scenario: snap.scenario,
      simulationEngine: snap.simulationEngine
    });
  });

  // 7. Performance Metrics
  app.get('/api/performance', (req, res) => {
    res.json({
      current: engine.getPerformanceMetrics(),
      history: engine.getSnapshot().metricsHistory
    });
  });

  // 8. Experimental Comparison (Fixed-Time vs Adaptive AI)
  app.post('/api/performance/compare-experiment', async (req, res) => {
    const { scenario = 'Demo: 50-25-15-10', duration = 60 } = req.body || {};
    if (comparisonService.isBusy()) {
      res.status(429).json({ error: 'Experiment already running. Please wait.' });
      return;
    }
    try {
      const report = await comparisonService.runExperiment(scenario, duration);
      res.json(report);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  app.get('/api/performance/comparison', (req, res) => {
    const lastReport = comparisonService.getLastReport();
    res.json({ report: lastReport });
  });

  app.get('/api/runs', (req, res) => {
    res.json(dbService.getSimulationRuns());
  });

  // 9. V2I Messages
  app.get('/api/v2i/messages', (req, res) => {
    res.json(dbService.getV2IMessages(50));
  });

  app.post('/api/v2i/message', (req, res) => {
    const body = req.body as Partial<V2IMessage>;
    const msg: V2IMessage = {
      id: `V2I-CUSTOM-${Date.now()}`,
      message_id: `MSG-${Math.floor(Math.random() * 9000) + 1000}`,
      timestamp: new Date().toLocaleTimeString(),
      vehicle_id: body.vehicle_id || 'CV-BROADCAST',
      intersection_id: body.intersection_id || 'INT-001',
      message_type: body.message_type || 'SPAT',
      signal_phase: body.signal_phase || engine.getSnapshot().signalState.signals.NORTH,
      remaining_time: body.remaining_time || engine.getSnapshot().signalState.remainingTime,
      next_phase: body.next_phase || 'YELLOW',
      recommended_speed: body.recommended_speed || 35,
      status: 'AUTHENTICATED',
      signature_verified: true
    };
    engine.broadcastV2IMessage(msg);
    res.json({ success: true, message: msg });
  });

  // 10. Emergency Request
  app.post('/api/emergency/request', (req, res) => {
    const { subtype = 'AMBULANCE', direction = 'NORTH' } = req.body as {
      subtype: EmergencyVehicleSubtype;
      direction: Direction;
    };
    engine.spawnVehicle(direction, 160, 1.0, 0.0, subtype);
    res.json({ success: true, requested: { subtype, direction } });
  });

  // 11. Security Events & Test Attacks
  app.get('/api/security/events', (req, res) => {
    res.json(dbService.getSecurityEvents(50));
  });

  app.post('/api/security/test-attack', (req, res) => {
    const { attackType } = req.body;
    let eventType: 'REPLAY_DETECTED' | 'INVALID_SIGNATURE' | 'EXPIRED_TIMESTAMP' = 'INVALID_SIGNATURE';
    let details = 'Digital signature hash mismatch on V2I payload';

    if (attackType === 'REPLAY') {
      eventType = 'REPLAY_DETECTED';
      details = 'Duplicate message nonce detected. Replay attack blocked.';
    } else if (attackType === 'EXPIRED') {
      eventType = 'EXPIRED_TIMESTAMP';
      details = 'Message timestamp exceeded 5.0s freshness tolerance window.';
    }

    engine.logSecurityEvent({
      id: `SEC-ATK-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString(),
      vehicleId: 'ROGUE-VEHICLE-09',
      eventType,
      details,
      status: 'CRITICAL'
    });

    res.json({ success: true, blockedAttack: eventType });
  });

  // 12. Hardware Status
  app.get('/api/hardware/status', (req, res) => {
    res.json(engine.getSnapshot().hardwareStatus);
  });

  // 13. AI Weights update
  app.post('/api/weights', (req, res) => {
    engine.updateWeights(req.body);
    res.json({ success: true, weights: engine.getSnapshot().aiWeights });
  });

  // ==========================================
  // VITE / STATIC SERVING
  // ==========================================
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Traffic Control Center running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
