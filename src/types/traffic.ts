export type Direction = 'NORTH' | 'SOUTH' | 'EAST' | 'WEST';

export type SignalColor = 'RED' | 'YELLOW' | 'GREEN';

export type SignalMode = 'FIXED_TIME' | 'ADAPTIVE_AI';

export type VehicleType = 'NORMAL' | 'CONNECTED' | 'AUTONOMOUS' | 'EMERGENCY';

export type EmergencyVehicleSubtype = 'AMBULANCE' | 'FIRE_TRUCK' | 'POLICE';

export type CongestionLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface Vehicle {
  id: string;
  type: VehicleType;
  emergencySubtype?: EmergencyVehicleSubtype;
  direction: Direction; // Origin direction approaching intersection
  targetDirection: Direction; // Destination
  distance: number; // meters to stop line (0 = intersection center)
  speed: number; // km/h
  targetSpeed: number; // km/h
  waitingTime: number; // seconds spent stopped (speed < 2 km/h)
  travelTime: number; // total trip time in seconds
  stopsCount: number; // number of times brought to complete stop
  lane: number; // 0 (left turn), 1 (straight), 2 (right turn)
  x: number; // coordinate for visual mapping
  y: number; // coordinate for visual mapping
  connected: boolean;
  autonomous: boolean;
  recommendedSpeed?: number; // km/h recommended by V2I
  eta: number; // seconds to intersection
  v2iReaction?: 'SLOWING_DOWN' | 'MAINTAINING_SPEED' | 'ACCELERATING' | 'STOPPED_AT_RED' | 'YIELDING_EMERGENCY';
}

export interface DirectionState {
  direction: Direction;
  signalColor: SignalColor;
  remainingTime: number; // seconds
  vehicleCount: number;
  queueLength: number;
  averageSpeed: number; // km/h
  averageWaitingTime: number; // seconds
  density: number; // vehicles / km or percentage
  allocatedGreenTime: number;
  demandScore: number;
  congestionLevel: CongestionLevel;
}

export interface SignalState {
  currentPhase: 'NORTH_SOUTH_GREEN' | 'NORTH_SOUTH_YELLOW' | 'EAST_WEST_GREEN' | 'EAST_WEST_YELLOW' | 'EMERGENCY_CLEARANCE';
  activeDirection: Direction | 'NORTH_SOUTH' | 'EAST_WEST' | 'ALL_RED';
  nextPhase: string;
  remainingTime: number;
  cycleTime: number;
  mode: SignalMode;
  signals: Record<Direction, SignalColor>;
  emergencyActive: boolean;
  emergencyDirection?: Direction;
  emergencyVehicleId?: string;
}

export interface AiWeights {
  w1_vehicleCount: number; // weight for count
  w2_queueLength: number;  // weight for queue
  w3_waitingTime: number;  // weight for waiting time
  w4_density: number;      // weight for lane density
  emergencyPriority: number; // boost for emergency vehicle
}

export interface AiDecisionRecord {
  id: string;
  timestamp: string;
  selectedDirection: Direction | 'NORTH_SOUTH' | 'EAST_WEST';
  reason: string;
  greenDuration: number;
  demandScore?: number;
  demandScores: Record<Direction, number>;
  vehicleCounts: Record<Direction, number>;
  queueLengths: Record<Direction, number>;
  waitingTimes: Record<Direction, number>;
}

export interface ComparisonMetrics {
  averageWaitingTime: number;
  averageTravelTime: number;
  averageQueueLength: number;
  averageSpeed: number;
  totalStops: number;
  throughputPerHour: number;
  fuelProxyIndex: number;
  emissionsCO2Proxy: number;
}

export interface ComparisonResult {
  scenario: string;
  durationSeconds: number;
  fixedTime: ComparisonMetrics;
  adaptiveAI: ComparisonMetrics;
  improvement: {
    waitingTimeReductionPercent: number;
    travelTimeReductionPercent: number;
    queueReductionPercent: number;
    speedIncreasePercent: number;
    stopsReductionPercent: number;
    throughputIncreasePercent: number;
    fuelReductionPercent: number;
    emissionsReductionPercent: number;
  };
}

export interface V2IMessage {
  id: string;
  message_id: string;
  timestamp: string;
  vehicle_id: string;
  intersection_id: string;
  message_type: 'SPAT' | 'MAP' | 'SIGNAL_UPDATE' | 'SPEED_RECOMMENDATION' | 'EMERGENCY_PRIORITY' | 'TRAFFIC_WARNING';
  signal_phase: SignalColor;
  remaining_time: number;
  next_phase: SignalColor | string;
  recommended_speed: number;
  current_speed?: number;
  status: 'AUTHENTICATED' | 'DELIVERED' | 'REJECTED' | 'TAMPERED';
  signature_verified: boolean;
}

export interface PerformanceMetrics {
  timestamp: string;
  mode: SignalMode;
  activeVehicles: number;
  totalCompletedVehicles: number;
  averageWaitingTime: number; // seconds
  averageTravelTime: number;  // seconds
  totalQueueLength: number;   // vehicles
  averageSpeed: number;       // km/h
  throughputPerHour: number;  // veh/hour
  totalStops: number;
  congestionLevel: CongestionLevel;
  signalEfficiency: number;   // percentage
  fuelProxyIndex: number;     // liters equivalent
  emissionsCO2Proxy: number;  // grams CO2 equivalent
}

export interface SimulationRunResult {
  id: string;
  name?: string;
  mode: SignalMode;
  scenario: string;
  durationSeconds?: number;
  duration_sec?: number;
  avg_waiting_time?: number;
  avg_queue_length?: number;
  throughput?: number;
  created_at?: string;
  metrics?: {
    averageWaitingTime: number;
    averageTravelTime: number;
    queueLength: number;
    averageSpeed: number;
    throughput: number;
    totalStops: number;
    congestionLevel: CongestionLevel;
    fuelIndex: number;
    co2Emissions: number;
  };
  timestamp?: string;
}

export interface SecurityEvent {
  id: string;
  timestamp: string;
  vehicleId?: string;
  vehicle_id?: string;
  type?: string;
  eventType?: 'AUTHENTICATED' | 'MESSAGE_RECEIVED' | 'REPLAY_DETECTED' | 'INVALID_SIGNATURE' | 'EXPIRED_TIMESTAMP';
  action?: string;
  details: string;
  status?: 'SUCCESS' | 'WARNING' | 'CRITICAL';
}

export interface HardwareStatus {
  connected?: boolean;
  camera_status?: string;
  traffic_light_controller?: string;
  vehicle_detection?: string;
  raspberryPiConnected?: boolean;
  cameraConnected?: boolean;
  trafficLightControllerConnected?: boolean;
  vehicleDetectionActive?: boolean;
  ipAddress?: string;
  cpuTemperature?: number;
  gpioStatus?: Record<Direction, Record<SignalColor, boolean>>;
  lastHeartbeat?: string;
}

export interface TrafficSnapshot {
  simulationTime: number;
  status: 'RUNNING' | 'PAUSED' | 'STOPPED';
  speedMultiplier: number;
  mode: SignalMode;
  simulationEngine: 'SUMO' | 'MOCK';
  scenario: string;
  signalState: SignalState;
  directions: Record<Direction, DirectionState>;
  vehicles: Vehicle[];
  recentV2IMessages: V2IMessage[];
  aiDecisions: AiDecisionRecord[];
  latestMetrics: PerformanceMetrics;
  recentSecurityEvents: SecurityEvent[];
  hardwareStatus: HardwareStatus;
  hardwareState?: {
    connected: boolean;
    camera_status: string;
    traffic_light_controller: string;
    vehicle_detection: string;
  };
  securityState?: {
    authenticatedMessages: number;
    invalidMessages: number;
    rejectedMessages: number;
    integrityStatus: string;
    recentEvents: SecurityEvent[];
  };
  aiWeights: AiWeights;
  metricsHistory: PerformanceMetrics[];
}
