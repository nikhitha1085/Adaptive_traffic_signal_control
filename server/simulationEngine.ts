import {
  AiDecisionRecord,
  AiWeights,
  CongestionLevel,
  Direction,
  DirectionState,
  EmergencyVehicleSubtype,
  HardwareStatus,
  PerformanceMetrics,
  SecurityEvent,
  SignalColor,
  SignalMode,
  SignalState,
  TrafficSnapshot,
  Vehicle,
  VehicleType,
  V2IMessage
} from '../src/types/traffic.js';
import { dbService } from './database.js';

export class SimulationEngine {
  private status: 'RUNNING' | 'PAUSED' | 'STOPPED' = 'RUNNING';
  private mode: SignalMode = 'ADAPTIVE_AI';
  private simulationEngineType: 'SUMO' | 'MOCK' = 'MOCK';
  private scenario: string = 'Demo: 50-25-15-10';
  private simulationTime: number = 0;
  private speedMultiplier: number = 1.0;

  // Signal State
  private signalState: SignalState = {
    currentPhase: 'NORTH_SOUTH_GREEN',
    activeDirection: 'NORTH_SOUTH',
    nextPhase: 'NORTH_SOUTH_YELLOW',
    remainingTime: 35,
    cycleTime: 70,
    mode: 'ADAPTIVE_AI',
    signals: {
      NORTH: 'GREEN',
      SOUTH: 'GREEN',
      EAST: 'RED',
      WEST: 'RED'
    },
    emergencyActive: false
  };

  private currentPhaseElapsed: number = 0;
  private currentPhaseTotalAllocated: number = 35;

  // AI Weights
  private aiWeights: AiWeights = {
    w1_vehicleCount: 0.35,
    w2_queueLength: 0.30,
    w3_waitingTime: 0.20,
    w4_density: 0.15,
    emergencyPriority: 100.0
  };

  // Vehicles
  private vehicles: Vehicle[] = [];
  private completedVehiclesCount: number = 0;
  private totalCompletedTravelTime: number = 0;
  private totalCompletedWaitingTime: number = 0;
  private totalCompletedStops: number = 0;

  // Logs & History
  private aiDecisions: AiDecisionRecord[] = [];
  private recentV2IMessages: V2IMessage[] = [];
  private recentSecurityEvents: SecurityEvent[] = [];
  private metricsHistory: PerformanceMetrics[] = [];
  private messageCounter: number = 1000;

  // Direction aggregates
  private directionStates: Record<Direction, DirectionState> = {
    NORTH: this.initDirectionState('NORTH'),
    SOUTH: this.initDirectionState('SOUTH'),
    EAST: this.initDirectionState('EAST'),
    WEST: this.initDirectionState('WEST')
  };

  // Hardware Status
  private hardwareStatus: HardwareStatus = {
    raspberryPiConnected: true,
    cameraConnected: true,
    trafficLightControllerConnected: true,
    vehicleDetectionActive: true,
    ipAddress: '192.168.1.140',
    cpuTemperature: 43.8,
    gpioStatus: {
      NORTH: { RED: false, YELLOW: false, GREEN: true },
      SOUTH: { RED: false, YELLOW: false, GREEN: true },
      EAST: { RED: true, YELLOW: false, GREEN: false },
      WEST: { RED: true, YELLOW: false, GREEN: false }
    },
    lastHeartbeat: new Date().toISOString()
  };

  constructor() {
    this.resetSimulation();
  }

  private initDirectionState(dir: Direction): DirectionState {
    return {
      direction: dir,
      signalColor: (dir === 'NORTH' || dir === 'SOUTH') ? 'GREEN' : 'RED',
      remainingTime: 35,
      vehicleCount: 0,
      queueLength: 0,
      averageSpeed: 45,
      averageWaitingTime: 0,
      density: 0,
      allocatedGreenTime: 30,
      demandScore: 0,
      congestionLevel: 'LOW'
    };
  }

  public resetSimulation(scenarioName?: string) {
    if (scenarioName) {
      this.scenario = scenarioName;
    }
    this.simulationTime = 0;
    this.vehicles = [];
    this.completedVehiclesCount = 0;
    this.totalCompletedTravelTime = 0;
    this.totalCompletedWaitingTime = 0;
    this.totalCompletedStops = 0;
    this.currentPhaseElapsed = 0;
    this.aiDecisions = [];
    this.recentV2IMessages = [];
    this.recentSecurityEvents = [];
    this.metricsHistory = [];

    // Seed initial scenario traffic
    this.applyScenario(this.scenario);

    // Initial signal setup
    this.setPhase('NORTH_SOUTH_GREEN', 30);
    this.updateAggregates();

    // Log initial security event
    this.logSecurityEvent({
      id: `SEC-${Date.now()}-INIT`,
      timestamp: new Date().toLocaleTimeString(),
      vehicleId: 'SYSTEM-RPI',
      eventType: 'AUTHENTICATED',
      details: 'V2I Key Store initialized. Elliptic-curve ECDSA verified.',
      status: 'SUCCESS'
    });
  }

  public applyScenario(scenario: string) {
    this.scenario = scenario;
    this.vehicles = [];

    let counts = { NORTH: 20, SOUTH: 20, EAST: 20, WEST: 20 };
    let cvPercent = 0.5;
    let avPercent = 0.3;

    if (scenario === 'Demo: 50-25-15-10') {
      counts = { NORTH: 50, SOUTH: 25, EAST: 15, WEST: 10 };
      cvPercent = 0.6;
      avPercent = 0.4;
    } else if (scenario === 'Low Traffic') {
      counts = { NORTH: 5, SOUTH: 4, EAST: 4, WEST: 3 };
      cvPercent = 0.5;
      avPercent = 0.3;
    } else if (scenario === 'Normal Traffic') {
      counts = { NORTH: 15, SOUTH: 15, EAST: 12, WEST: 12 };
      cvPercent = 0.6;
      avPercent = 0.35;
    } else if (scenario === 'Heavy Traffic') {
      counts = { NORTH: 35, SOUTH: 30, EAST: 25, WEST: 25 };
      cvPercent = 0.6;
      avPercent = 0.4;
    } else if (scenario === 'Rush Hour') {
      counts = { NORTH: 45, SOUTH: 40, EAST: 30, WEST: 30 };
      cvPercent = 0.7;
      avPercent = 0.5;
    } else if (scenario === 'Emergency Vehicle Priority') {
      counts = { NORTH: 25, SOUTH: 20, EAST: 15, WEST: 15 };
      cvPercent = 0.6;
      avPercent = 0.4;
    } else if (scenario === 'Autonomous Vehicle Heavy') {
      counts = { NORTH: 25, SOUTH: 25, EAST: 20, WEST: 20 };
      cvPercent = 0.95;
      avPercent = 0.85;
    }

    // Generate vehicles for each direction
    (Object.keys(counts) as Direction[]).forEach(dir => {
      const count = counts[dir];
      for (let i = 0; i < count; i++) {
        const isEmergency = (scenario === 'Emergency Vehicle Priority' && dir === 'NORTH' && i === 0);
        this.spawnVehicle(dir, i * 14 + 18, cvPercent, avPercent, isEmergency ? 'AMBULANCE' : undefined);
      }
    });
  }

  public spawnVehicle(
    dir: Direction,
    startDistance?: number,
    cvRatio = 0.6,
    avRatio = 0.4,
    emergencySubtype?: EmergencyVehicleSubtype
  ) {
    const idNum = Math.floor(Math.random() * 900) + 100;
    const distance = startDistance !== undefined ? startDistance : Math.floor(Math.random() * 150) + 120;
    const rand = Math.random();

    let type: VehicleType = 'NORMAL';
    let connected = false;
    let autonomous = false;

    if (emergencySubtype) {
      type = 'EMERGENCY';
      connected = true;
      autonomous = false;
    } else if (rand < avRatio) {
      type = 'AUTONOMOUS';
      connected = true;
      autonomous = true;
    } else if (rand < cvRatio) {
      type = 'CONNECTED';
      connected = true;
      autonomous = false;
    }

    const lane = Math.floor(Math.random() * 3); // 0: left, 1: straight, 2: right
    let targetDir: Direction = 'SOUTH';
    if (dir === 'NORTH') targetDir = lane === 0 ? 'EAST' : lane === 2 ? 'WEST' : 'SOUTH';
    if (dir === 'SOUTH') targetDir = lane === 0 ? 'WEST' : lane === 2 ? 'EAST' : 'NORTH';
    if (dir === 'EAST') targetDir = lane === 0 ? 'NORTH' : lane === 2 ? 'SOUTH' : 'WEST';
    if (dir === 'WEST') targetDir = lane === 0 ? 'SOUTH' : lane === 2 ? 'NORTH' : 'EAST';

    const coords = this.calculateCoordinates(dir, distance, lane);

    const vehicle: Vehicle = {
      id: emergencySubtype ? `EMG-${emergencySubtype.slice(0, 3)}-${idNum}` : autonomous ? `AV-${idNum}` : connected ? `CV-${idNum}` : `VH-${idNum}`,
      type,
      emergencySubtype,
      direction: dir,
      targetDirection: targetDir,
      distance,
      speed: 40 + Math.random() * 10,
      targetSpeed: 45,
      waitingTime: 0,
      travelTime: 0,
      stopsCount: 0,
      lane,
      x: coords.x,
      y: coords.y,
      connected,
      autonomous,
      eta: Math.round(distance / 12)
    };

    this.vehicles.push(vehicle);

    if (emergencySubtype) {
      this.handleEmergencyTrigger(vehicle);
    }
  }

  public handleEmergencyTrigger(vehicle: Vehicle) {
    this.signalState.emergencyActive = true;
    this.signalState.emergencyDirection = vehicle.direction;
    this.signalState.emergencyVehicleId = vehicle.id;

    dbService.logEmergencyEvent(
      `EMG-${Date.now()}`,
      vehicle.id,
      vehicle.emergencySubtype || 'AMBULANCE',
      vehicle.direction,
      'PRIORITY_GRANTED'
    );

    // Fast track signal to green for emergency direction
    if (this.signalState.signals[vehicle.direction] !== 'GREEN') {
      this.setPhase(
        vehicle.direction === 'NORTH' || vehicle.direction === 'SOUTH' ? 'NORTH_SOUTH_GREEN' : 'EAST_WEST_GREEN',
        40
      );
    }

    // Broadcast V2I emergency priority
    this.broadcastV2IMessage({
      id: `V2I-EMG-${Date.now()}`,
      message_id: `MSG-${++this.messageCounter}`,
      timestamp: new Date().toLocaleTimeString(),
      vehicle_id: 'ALL_BROADCAST',
      intersection_id: 'INT-001',
      message_type: 'EMERGENCY_PRIORITY',
      signal_phase: 'GREEN',
      remaining_time: 40,
      next_phase: 'GREEN',
      recommended_speed: 0,
      status: 'AUTHENTICATED',
      signature_verified: true
    });
  }

  private calculateCoordinates(dir: Direction, distance: number, lane: number): { x: number; y: number } {
    // Canvas dimensions center at (0, 0)
    // Positive distance means approaching intersection stop line (stop line at 15m)
    // Lane offset: -6 (left), 0 (center), +6 (right)
    const laneOffset = (lane - 1) * 7;
    let x = 0;
    let y = 0;

    switch (dir) {
      case 'NORTH':
        x = -10 + laneOffset;
        y = -(distance + 15);
        break;
      case 'SOUTH':
        x = 10 - laneOffset;
        y = distance + 15;
        break;
      case 'EAST':
        x = distance + 15;
        y = 10 - laneOffset;
        break;
      case 'WEST':
        x = -(distance + 15);
        y = -10 + laneOffset;
        break;
    }
    return { x, y };
  }

  public step(deltaTimeSeconds: number) {
    if (this.status !== 'RUNNING') return;

    const dt = deltaTimeSeconds * this.speedMultiplier;
    this.simulationTime += dt;
    this.currentPhaseElapsed += dt;

    // Update Phase & Timers
    this.updateSignals(dt);

    // Update Vehicles Physics & V2I Reaction
    this.updateVehicles(dt);

    // Periodic traffic influx to keep continuous simulation
    if (Math.random() < 0.25 * dt) {
      const directions: Direction[] = ['NORTH', 'SOUTH', 'EAST', 'WEST'];
      const dir = directions[Math.floor(Math.random() * directions.length)];
      if (this.vehicles.filter(v => v.direction === dir && v.distance > 120).length < 8) {
        this.spawnVehicle(dir, 180 + Math.random() * 40);
      }
    }

    // Update directional metrics
    this.updateAggregates();

    // Check emergency vehicle clearance
    if (this.signalState.emergencyActive && this.signalState.emergencyVehicleId) {
      const emgVehicle = this.vehicles.find(v => v.id === this.signalState.emergencyVehicleId);
      if (!emgVehicle || emgVehicle.distance <= -20) {
        this.signalState.emergencyActive = false;
        this.signalState.emergencyDirection = undefined;
        this.signalState.emergencyVehicleId = undefined;
      }
    }

    // Hardware GPIO synchronization
    this.syncHardwareGpio();
  }

  private updateSignals(dt: number) {
    const remaining = Math.max(0, Math.ceil(this.currentPhaseTotalAllocated - this.currentPhaseElapsed));
    this.signalState.remainingTime = remaining;

    // Phase transition condition
    if (this.currentPhaseElapsed >= this.currentPhaseTotalAllocated) {
      this.transitionToNextPhase();
    }
  }

  private transitionToNextPhase() {
    this.currentPhaseElapsed = 0;

    const current = this.signalState.currentPhase;

    if (current === 'NORTH_SOUTH_GREEN') {
      this.setPhase('NORTH_SOUTH_YELLOW', 5);
      dbService.logSignalEvent('NORTH_SOUTH_YELLOW', 'NORTH_SOUTH', 5, this.mode, 'Yellow clearance');
    } else if (current === 'NORTH_SOUTH_YELLOW') {
      if (this.mode === 'FIXED_TIME') {
        this.setPhase('EAST_WEST_GREEN', 30);
      } else {
        // AI Optimization calculation for East-West green time
        const allocatedGreen = this.calculateAiGreenTime('EAST_WEST');
        this.setPhase('EAST_WEST_GREEN', allocatedGreen.duration, allocatedGreen.decision);
      }
    } else if (current === 'EAST_WEST_GREEN') {
      this.setPhase('EAST_WEST_YELLOW', 5);
      dbService.logSignalEvent('EAST_WEST_YELLOW', 'EAST_WEST', 5, this.mode, 'Yellow clearance');
    } else if (current === 'EAST_WEST_YELLOW') {
      if (this.mode === 'FIXED_TIME') {
        this.setPhase('NORTH_SOUTH_GREEN', 30);
      } else {
        // AI Optimization calculation for North-South green time
        const allocatedGreen = this.calculateAiGreenTime('NORTH_SOUTH');
        this.setPhase('NORTH_SOUTH_GREEN', allocatedGreen.duration, allocatedGreen.decision);
      }
    }
  }

  private setPhase(phase: SignalState['currentPhase'], duration: number, aiDecision?: AiDecisionRecord) {
    this.signalState.currentPhase = phase;
    this.currentPhaseTotalAllocated = duration;
    this.currentPhaseElapsed = 0;
    this.signalState.remainingTime = duration;

    switch (phase) {
      case 'NORTH_SOUTH_GREEN':
        this.signalState.activeDirection = 'NORTH_SOUTH';
        this.signalState.nextPhase = 'NORTH_SOUTH_YELLOW';
        this.signalState.signals.NORTH = 'GREEN';
        this.signalState.signals.SOUTH = 'GREEN';
        this.signalState.signals.EAST = 'RED';
        this.signalState.signals.WEST = 'RED';
        break;
      case 'NORTH_SOUTH_YELLOW':
        this.signalState.activeDirection = 'NORTH_SOUTH';
        this.signalState.nextPhase = 'EAST_WEST_GREEN';
        this.signalState.signals.NORTH = 'YELLOW';
        this.signalState.signals.SOUTH = 'YELLOW';
        this.signalState.signals.EAST = 'RED';
        this.signalState.signals.WEST = 'RED';
        break;
      case 'EAST_WEST_GREEN':
        this.signalState.activeDirection = 'EAST_WEST';
        this.signalState.nextPhase = 'EAST_WEST_YELLOW';
        this.signalState.signals.NORTH = 'RED';
        this.signalState.signals.SOUTH = 'RED';
        this.signalState.signals.EAST = 'GREEN';
        this.signalState.signals.WEST = 'GREEN';
        break;
      case 'EAST_WEST_YELLOW':
        this.signalState.activeDirection = 'EAST_WEST';
        this.signalState.nextPhase = 'NORTH_SOUTH_GREEN';
        this.signalState.signals.NORTH = 'RED';
        this.signalState.signals.SOUTH = 'RED';
        this.signalState.signals.EAST = 'YELLOW';
        this.signalState.signals.WEST = 'YELLOW';
        break;
    }

    if (aiDecision) {
      this.aiDecisions.unshift(aiDecision);
      if (this.aiDecisions.length > 50) this.aiDecisions.pop();
    }

    // Broadcast SPAT (Signal Phase and Timing) V2I message
    this.broadcastSpatMessage();
  }

  private calculateAiGreenTime(nextAxis: 'NORTH_SOUTH' | 'EAST_WEST'): { duration: number; decision: AiDecisionRecord } {
    const scores = this.calculateDemandScores();

    let primaryDir: Direction = 'NORTH';
    let highestScore = 0;

    if (nextAxis === 'NORTH_SOUTH') {
      primaryDir = scores.NORTH >= scores.SOUTH ? 'NORTH' : 'SOUTH';
      highestScore = Math.max(scores.NORTH, scores.SOUTH);
    } else {
      primaryDir = scores.EAST >= scores.WEST ? 'EAST' : 'WEST';
      highestScore = Math.max(scores.EAST, scores.WEST);
    }

    const totalAxisScore = nextAxis === 'NORTH_SOUTH' ? scores.NORTH + scores.SOUTH : scores.EAST + scores.WEST;
    const opposingAxisScore = nextAxis === 'NORTH_SOUTH' ? scores.EAST + scores.WEST : scores.NORTH + scores.SOUTH;

    // Minimum green: 15s, maximum green: 60s
    // Dynamically scaled by demand ratio
    const ratio = totalAxisScore / (totalAxisScore + opposingAxisScore + 0.001);
    let calculatedDuration = Math.round(15 + ratio * 45);
    calculatedDuration = Math.max(15, Math.min(60, calculatedDuration));

    // Construct clear explanation
    const dirState = this.directionStates[primaryDir];
    const reason = `${primaryDir} has highest traffic demand score (${highestScore.toFixed(1)}): ${dirState.vehicleCount} vehicles, queue length ${dirState.queueLength}, avg wait ${dirState.averageWaitingTime.toFixed(0)}s.`;

    const decisionRecord: AiDecisionRecord = {
      id: `DEC-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString(),
      selectedDirection: nextAxis,
      reason,
      greenDuration: calculatedDuration,
      demandScores: scores,
      vehicleCounts: {
        NORTH: this.directionStates.NORTH.vehicleCount,
        SOUTH: this.directionStates.SOUTH.vehicleCount,
        EAST: this.directionStates.EAST.vehicleCount,
        WEST: this.directionStates.WEST.vehicleCount
      },
      queueLengths: {
        NORTH: this.directionStates.NORTH.queueLength,
        SOUTH: this.directionStates.SOUTH.queueLength,
        EAST: this.directionStates.EAST.queueLength,
        WEST: this.directionStates.WEST.queueLength
      },
      waitingTimes: {
        NORTH: Math.round(this.directionStates.NORTH.averageWaitingTime),
        SOUTH: Math.round(this.directionStates.SOUTH.averageWaitingTime),
        EAST: Math.round(this.directionStates.EAST.averageWaitingTime),
        WEST: Math.round(this.directionStates.WEST.averageWaitingTime)
      }
    };

    dbService.logSignalEvent(
      nextAxis === 'NORTH_SOUTH' ? 'NORTH_SOUTH_GREEN' : 'EAST_WEST_GREEN',
      nextAxis,
      calculatedDuration,
      'ADAPTIVE_AI',
      reason
    );

    return { duration: calculatedDuration, decision: decisionRecord };
  }

  public calculateDemandScores(): Record<Direction, number> {
    const directions: Direction[] = ['NORTH', 'SOUTH', 'EAST', 'WEST'];
    const scores: Record<Direction, number> = { NORTH: 0, SOUTH: 0, EAST: 0, WEST: 0 };

    directions.forEach(dir => {
      const state = this.directionStates[dir];
      const hasEmergency = this.signalState.emergencyActive && this.signalState.emergencyDirection === dir;

      // Demand score formula: w1*vehicleCount + w2*queueLength + w3*waitingTime + w4*density + emergency
      const score =
        this.aiWeights.w1_vehicleCount * state.vehicleCount +
        this.aiWeights.w2_queueLength * state.queueLength +
        this.aiWeights.w3_waitingTime * (state.averageWaitingTime * 0.5) +
        this.aiWeights.w4_density * state.density +
        (hasEmergency ? this.aiWeights.emergencyPriority : 0);

      scores[dir] = Math.round(score * 10) / 10;
      this.directionStates[dir].demandScore = scores[dir];
    });

    return scores;
  }

  private updateVehicles(dt: number) {
    const remainingVehicles: Vehicle[] = [];

    // Sort by distance ascending so vehicles ahead are processed first
    const sorted = [...this.vehicles].sort((a, b) => a.distance - b.distance);

    for (let i = 0; i < sorted.length; i++) {
      const v = sorted[i];
      v.travelTime += dt;

      const signal = this.signalState.signals[v.direction];
      const stopLineDistance = 12; // meters from center
      const distToStopLine = v.distance - stopLineDistance;

      // Check vehicle directly ahead in same lane & direction
      const leader = sorted.slice(0, i).reverse().find(other => other.direction === v.direction && other.lane === v.lane && other.distance < v.distance);

      let targetSpeed = 45; // default speed km/h
      let canPass = true;

      // Traffic signal constraint
      if (signal === 'RED' || (signal === 'YELLOW' && distToStopLine > 15)) {
        if (distToStopLine > 0 && distToStopLine < 80) {
          canPass = false;
        }
      }

      // V2I Recommended Speed calculation (Green Wave)
      if (v.connected) {
        if (signal === 'GREEN') {
          // If green, calculate recommended speed to cross cleanly
          const remainingGreen = Math.max(1, this.signalState.remainingTime);
          const distanceToPass = v.distance + 15;
          // Speed in m/s = distance / time -> km/h = (m/s) * 3.6
          let recSpeed = Math.round((distanceToPass / remainingGreen) * 3.6);
          recSpeed = Math.max(20, Math.min(50, recSpeed));
          v.recommendedSpeed = recSpeed;

          if (v.autonomous) {
            targetSpeed = recSpeed;
            v.v2iReaction = 'MAINTAINING_SPEED';
          }
        } else if (signal === 'RED') {
          // If red, slow down in advance to time arrival with next green
          const remainingRed = Math.max(1, this.signalState.remainingTime + 5);
          if (distToStopLine > 40) {
            let recSpeed = Math.round((v.distance / remainingRed) * 3.6);
            recSpeed = Math.max(15, Math.min(35, recSpeed));
            v.recommendedSpeed = recSpeed;
            if (v.autonomous) {
              targetSpeed = recSpeed;
              v.v2iReaction = 'SLOWING_DOWN';
            }
          } else {
            v.recommendedSpeed = 0;
            if (v.autonomous) v.v2iReaction = 'STOPPED_AT_RED';
          }
        }
      }

      // Emergency yield reaction
      if (this.signalState.emergencyActive && v.type !== 'EMERGENCY') {
        if (v.direction === this.signalState.emergencyDirection) {
          targetSpeed = Math.min(targetSpeed, 15);
          v.v2iReaction = 'YIELDING_EMERGENCY';
        }
      }

      // Distance headway to vehicle ahead
      let desiredHeadway = 8; // meters safe spacing
      if (leader) {
        const gap = v.distance - leader.distance - 4.5;
        if (gap < desiredHeadway) {
          targetSpeed = Math.min(targetSpeed, Math.max(0, leader.speed - 5));
        } else if (gap < desiredHeadway * 2.5) {
          targetSpeed = Math.min(targetSpeed, leader.speed);
        }
      }

      if (!canPass && distToStopLine > 0 && distToStopLine < 40) {
        // Decelerate toward stop line
        const stoppingSpeed = Math.max(0, (distToStopLine / 35) * 30);
        targetSpeed = Math.min(targetSpeed, stoppingSpeed);
      }

      // Acceleration / deceleration model
      const accelRate = 4.0; // m/s^2 equivalent in km/h steps
      if (v.speed < targetSpeed) {
        v.speed = Math.min(targetSpeed, v.speed + accelRate * dt * 3.6);
      } else if (v.speed > targetSpeed) {
        v.speed = Math.max(targetSpeed, v.speed - accelRate * 1.5 * dt * 3.6);
      }

      // Stop & waiting time tracking
      if (v.speed < 2.0 && distToStopLine > -5) {
        v.waitingTime += dt;
        if (v.stopsCount === 0 || v.speed === 0) {
          v.stopsCount = Math.max(1, v.stopsCount);
        }
      }

      // Advance distance: speed in km/h to m/s is (speed / 3.6)
      const moveDistanceMeters = (v.speed / 3.6) * dt;
      v.distance -= moveDistanceMeters;

      // Update ETA
      v.eta = Math.max(0, Math.round(v.distance / Math.max(1, v.speed / 3.6)));

      // Update visual x, y coordinates
      const coords = this.calculateCoordinates(v.direction, v.distance, v.lane);
      v.x = coords.x;
      v.y = coords.y;

      // Retain or complete vehicle
      if (v.distance > -60) {
        remainingVehicles.push(v);
      } else {
        // Vehicle successfully cleared intersection
        this.completedVehiclesCount++;
        this.totalCompletedTravelTime += v.travelTime;
        this.totalCompletedWaitingTime += v.waitingTime;
        this.totalCompletedStops += v.stopsCount;
      }
    }

    this.vehicles = remainingVehicles;
  }

  private updateAggregates() {
    const directions: Direction[] = ['NORTH', 'SOUTH', 'EAST', 'WEST'];

    directions.forEach(dir => {
      const dirVehicles = this.vehicles.filter(v => v.direction === dir && v.distance > 0);
      const queueVehicles = dirVehicles.filter(v => v.speed < 5.0 && v.distance < 75);

      const totalSpeed = dirVehicles.reduce((acc, v) => acc + v.speed, 0);
      const totalWait = dirVehicles.reduce((acc, v) => acc + v.waitingTime, 0);

      const count = dirVehicles.length;
      const queue = queueVehicles.length;
      const avgSpeed = count > 0 ? totalSpeed / count : 45;
      const avgWait = count > 0 ? totalWait / count : 0;
      const density = Math.min(100, Math.round((count / 30) * 100));

      let congestion: CongestionLevel = 'LOW';
      if (queue >= 18 || density > 80 || avgWait > 35) {
        congestion = 'CRITICAL';
      } else if (queue >= 10 || density > 55 || avgWait > 20) {
        congestion = 'HIGH';
      } else if (queue >= 4 || density > 30 || avgWait > 10) {
        congestion = 'MEDIUM';
      }

      this.directionStates[dir] = {
        direction: dir,
        signalColor: this.signalState.signals[dir],
        remainingTime: this.signalState.remainingTime,
        vehicleCount: count,
        queueLength: queue,
        averageSpeed: Math.round(avgSpeed * 10) / 10,
        averageWaitingTime: Math.round(avgWait * 10) / 10,
        density,
        allocatedGreenTime: this.currentPhaseTotalAllocated,
        demandScore: this.directionStates[dir].demandScore,
        congestionLevel: congestion
      };
    });

    // Record snapshot every ~3 simulation seconds
    if (Math.floor(this.simulationTime) % 3 === 0 && Math.floor(this.simulationTime) > 0) {
      const currentMetrics = this.getPerformanceMetrics();
      if (!this.metricsHistory.some(m => m.timestamp === currentMetrics.timestamp)) {
        this.metricsHistory.push(currentMetrics);
        if (this.metricsHistory.length > 60) this.metricsHistory.shift();
        dbService.logTrafficSnapshot(this.simulationTime, currentMetrics);
      }
    }
  }

  private broadcastSpatMessage() {
    const activeSignal = this.signalState.signals.NORTH;
    const msg: V2IMessage = {
      id: `V2I-SPAT-${Date.now()}`,
      message_id: `V2I-${++this.messageCounter}`,
      timestamp: new Date().toLocaleTimeString(),
      vehicle_id: 'BROADCAST_ALL',
      intersection_id: 'INT-001',
      message_type: 'SPAT',
      signal_phase: activeSignal,
      remaining_time: this.signalState.remainingTime,
      next_phase: this.signalState.nextPhase,
      recommended_speed: 38,
      status: 'AUTHENTICATED',
      signature_verified: true
    };

    this.broadcastV2IMessage(msg);
  }

  public broadcastV2IMessage(msg: V2IMessage) {
    this.recentV2IMessages.unshift(msg);
    if (this.recentV2IMessages.length > 50) this.recentV2IMessages.pop();
    dbService.logV2IMessage(msg);
  }

  public logSecurityEvent(event: SecurityEvent) {
    this.recentSecurityEvents.unshift(event);
    if (this.recentSecurityEvents.length > 40) this.recentSecurityEvents.pop();
    dbService.logSecurityEvent(event);
  }

  private syncHardwareGpio() {
    const sig = this.signalState.signals;
    this.hardwareStatus.gpioStatus = {
      NORTH: { RED: sig.NORTH === 'RED', YELLOW: sig.NORTH === 'YELLOW', GREEN: sig.NORTH === 'GREEN' },
      SOUTH: { RED: sig.SOUTH === 'RED', YELLOW: sig.SOUTH === 'YELLOW', GREEN: sig.SOUTH === 'GREEN' },
      EAST: { RED: sig.EAST === 'RED', YELLOW: sig.EAST === 'YELLOW', GREEN: sig.EAST === 'GREEN' },
      WEST: { RED: sig.WEST === 'RED', YELLOW: sig.WEST === 'YELLOW', GREEN: sig.WEST === 'GREEN' }
    };
    this.hardwareStatus.lastHeartbeat = new Date().toISOString();
  }

  public getPerformanceMetrics(): PerformanceMetrics {
    const activeVehicles = this.vehicles.length;
    const totalQueueLength = Object.values(this.directionStates).reduce((acc, d) => acc + d.queueLength, 0);

    const totalActiveSpeed = this.vehicles.reduce((acc, v) => acc + v.speed, 0);
    const avgSpeed = activeVehicles > 0 ? Math.round((totalActiveSpeed / activeVehicles) * 10) / 10 : 45.0;

    const totalActiveWaiting = this.vehicles.reduce((acc, v) => acc + v.waitingTime, 0);
    const avgWait = (this.completedVehiclesCount + activeVehicles) > 0
      ? Math.round(((this.totalCompletedWaitingTime + totalActiveWaiting) / (this.completedVehiclesCount + activeVehicles)) * 10) / 10
      : 0;

    const avgTravel = (this.completedVehiclesCount + activeVehicles) > 0
      ? Math.round(((this.totalCompletedTravelTime + this.vehicles.reduce((acc, v) => acc + v.travelTime, 0)) / (this.completedVehiclesCount + activeVehicles)) * 10) / 10
      : 0;

    const throughputPerHour = this.simulationTime > 5
      ? Math.round((this.completedVehiclesCount / (this.simulationTime / 3600)))
      : Math.round(this.completedVehiclesCount * 30);

    let congestion: CongestionLevel = 'LOW';
    if (totalQueueLength > 35 || avgWait > 30) congestion = 'CRITICAL';
    else if (totalQueueLength > 20 || avgWait > 18) congestion = 'HIGH';
    else if (totalQueueLength > 8 || avgWait > 8) congestion = 'MEDIUM';

    // Efficiency index based on delay vs free flow (45km/h baseline)
    const efficiency = Math.max(20, Math.min(98, Math.round(100 - (avgWait * 1.5) - (totalQueueLength * 0.4))));

    // Proxies for Fuel & CO2 based on stops and waiting idling
    const fuelProxy = Math.round((this.completedVehiclesCount * 0.08 + (totalActiveWaiting * 0.001) + (this.totalCompletedStops * 0.02)) * 10) / 10;
    const co2Proxy = Math.round(fuelProxy * 2390); // ~2390g CO2 per liter gasoline

    return {
      timestamp: new Date().toLocaleTimeString(),
      mode: this.mode,
      activeVehicles,
      totalCompletedVehicles: this.completedVehiclesCount,
      averageWaitingTime: avgWait,
      averageTravelTime: avgTravel,
      totalQueueLength,
      averageSpeed: avgSpeed,
      throughputPerHour,
      totalStops: this.totalCompletedStops + this.vehicles.reduce((acc, v) => acc + v.stopsCount, 0),
      congestionLevel: congestion,
      signalEfficiency: efficiency,
      fuelProxyIndex: fuelProxy,
      emissionsCO2Proxy: co2Proxy
    };
  }

  public getSnapshot(): TrafficSnapshot {
    return {
      simulationTime: Math.round(this.simulationTime * 10) / 10,
      status: this.status,
      speedMultiplier: this.speedMultiplier,
      mode: this.mode,
      simulationEngine: this.simulationEngineType,
      scenario: this.scenario,
      signalState: this.signalState,
      directions: this.directionStates,
      vehicles: this.vehicles,
      recentV2IMessages: this.recentV2IMessages.slice(0, 20),
      aiDecisions: this.aiDecisions.slice(0, 15),
      latestMetrics: this.getPerformanceMetrics(),
      recentSecurityEvents: this.recentSecurityEvents.slice(0, 15),
      hardwareStatus: this.hardwareStatus,
      aiWeights: this.aiWeights,
      metricsHistory: this.metricsHistory.slice(-30)
    };
  }

  // Controls API
  public start() { this.status = 'RUNNING'; }
  public pause() { this.status = 'PAUSED'; }
  public stop() { this.status = 'STOPPED'; }
  public setSpeedMultiplier(mult: number) { this.speedMultiplier = Math.max(0.5, Math.min(10, mult)); }
  public setMode(mode: SignalMode) {
    this.mode = mode;
    this.signalState.mode = mode;
  }
  public updateWeights(weights: Partial<AiWeights>) {
    this.aiWeights = { ...this.aiWeights, ...weights };
  }
}
