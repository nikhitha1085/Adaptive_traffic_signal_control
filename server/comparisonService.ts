import { SimulationEngine } from './simulationEngine.js';
import { dbService } from './database.js';
import { SimulationRunResult } from '../src/types/traffic.js';

export interface ComparisonReport {
  scenario: string;
  durationSeconds: number;
  fixedRun: SimulationRunResult;
  adaptiveRun: SimulationRunResult;
  improvements: {
    waitingTimeImprovementPercent: number;
    travelTimeImprovementPercent: number;
    queueLengthImprovementPercent: number;
    speedImprovementPercent: number;
    throughputImprovementPercent: number;
    stopsImprovementPercent: number;
    fuelImprovementPercent: number;
  };
}

export class ComparisonService {
  private lastReport: ComparisonReport | null = null;
  private isRunningExperiment: boolean = false;

  public async runExperiment(scenario = 'Demo: 50-25-15-10', durationSeconds = 60): Promise<ComparisonReport> {
    this.isRunningExperiment = true;

    // 1. Run Fixed-Time simulation
    const fixedEngine = new SimulationEngine();
    fixedEngine.setMode('FIXED_TIME');
    fixedEngine.resetSimulation(scenario);
    fixedEngine.start();

    const stepSize = 0.2; // 200ms step
    const totalSteps = Math.floor(durationSeconds / stepSize);

    for (let step = 0; step < totalSteps; step++) {
      fixedEngine.step(stepSize);
    }
    const fixedMetrics = fixedEngine.getPerformanceMetrics();

    const fixedRun: SimulationRunResult = {
      id: `RUN-FIXED-${Date.now()}`,
      name: `Fixed-Time (${scenario})`,
      mode: 'FIXED_TIME',
      scenario,
      durationSeconds,
      metrics: {
        averageWaitingTime: fixedMetrics.averageWaitingTime,
        averageTravelTime: fixedMetrics.averageTravelTime,
        queueLength: fixedMetrics.totalQueueLength,
        averageSpeed: fixedMetrics.averageSpeed,
        throughput: fixedMetrics.throughputPerHour,
        totalStops: fixedMetrics.totalStops,
        congestionLevel: fixedMetrics.congestionLevel,
        fuelIndex: fixedMetrics.fuelProxyIndex,
        co2Emissions: fixedMetrics.emissionsCO2Proxy
      },
      timestamp: new Date().toLocaleTimeString()
    };
    dbService.saveSimulationRun(fixedRun);

    // 2. Run Adaptive AI simulation under identical initial scenario
    const adaptiveEngine = new SimulationEngine();
    adaptiveEngine.setMode('ADAPTIVE_AI');
    adaptiveEngine.resetSimulation(scenario);
    adaptiveEngine.start();

    for (let step = 0; step < totalSteps; step++) {
      adaptiveEngine.step(stepSize);
    }
    const adaptiveMetrics = adaptiveEngine.getPerformanceMetrics();

    const adaptiveRun: SimulationRunResult = {
      id: `RUN-ADAPTIVE-${Date.now()}`,
      name: `Adaptive AI (${scenario})`,
      mode: 'ADAPTIVE_AI',
      scenario,
      durationSeconds,
      metrics: {
        averageWaitingTime: adaptiveMetrics.averageWaitingTime,
        averageTravelTime: adaptiveMetrics.averageTravelTime,
        queueLength: adaptiveMetrics.totalQueueLength,
        averageSpeed: adaptiveMetrics.averageSpeed,
        throughput: adaptiveMetrics.throughputPerHour,
        totalStops: adaptiveMetrics.totalStops,
        congestionLevel: adaptiveMetrics.congestionLevel,
        fuelIndex: adaptiveMetrics.fuelProxyIndex,
        co2Emissions: adaptiveMetrics.emissionsCO2Proxy
      },
      timestamp: new Date().toLocaleTimeString()
    };
    dbService.saveSimulationRun(adaptiveRun);

    // 3. Compute exact percentage improvements
    // Reductions: ((Fixed - Adaptive) / Fixed) * 100
    // Throughput / Speed: ((Adaptive - Fixed) / Fixed) * 100
    const calcReduction = (fixed: number, adaptive: number) => {
      if (fixed === 0) return 0;
      return Math.round(((fixed - adaptive) / fixed) * 1000) / 10;
    };

    const calcIncrease = (fixed: number, adaptive: number) => {
      if (fixed === 0) return 0;
      return Math.round(((adaptive - fixed) / fixed) * 1000) / 10;
    };

    const report: ComparisonReport = {
      scenario,
      durationSeconds,
      fixedRun,
      adaptiveRun,
      improvements: {
        waitingTimeImprovementPercent: calcReduction(fixedRun.metrics!.averageWaitingTime, adaptiveRun.metrics!.averageWaitingTime),
        travelTimeImprovementPercent: calcReduction(fixedRun.metrics!.averageTravelTime, adaptiveRun.metrics!.averageTravelTime),
        queueLengthImprovementPercent: calcReduction(fixedRun.metrics!.queueLength, adaptiveRun.metrics!.queueLength),
        speedImprovementPercent: calcIncrease(fixedRun.metrics!.averageSpeed, adaptiveRun.metrics!.averageSpeed),
        throughputImprovementPercent: calcIncrease(fixedRun.metrics!.throughput, adaptiveRun.metrics!.throughput),
        stopsImprovementPercent: calcReduction(fixedRun.metrics!.totalStops, adaptiveRun.metrics!.totalStops),
        fuelImprovementPercent: calcReduction(fixedRun.metrics!.fuelIndex, adaptiveRun.metrics!.fuelIndex)
      }
    };

    this.lastReport = report;
    this.isRunningExperiment = false;
    return report;
  }

  public getLastReport(): ComparisonReport | null {
    return this.lastReport;
  }

  public isBusy(): boolean {
    return this.isRunningExperiment;
  }
}

export const comparisonService = new ComparisonService();
