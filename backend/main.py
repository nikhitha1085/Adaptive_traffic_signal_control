import os
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from typing import Dict, Any, List

from backend.ai.optimizer import AdaptiveSignalOptimizer
from backend.simulation.sumo_traci import SumoTraCiSimulation
from backend.v2i.broadcaster import V2IBroadcaster
from backend.security.validator import V2ISecurityValidator
from backend.hardware.raspberry_pi import RaspberryPiController
from backend.database.sqlite_db import TrafficDatabase

app = FastAPI(
    title="Adaptive Traffic Signal Communication System for Autonomous Vehicles",
    description="Intelligent Traffic Management Platform with AI-based Dynamic Signal Optimization & V2I Communication",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

optimizer = AdaptiveSignalOptimizer()
simulator = SumoTraCiSimulation()
broadcaster = V2IBroadcaster()
security = V2ISecurityValidator()
hardware = RaspberryPiController()
db = TrafficDatabase()

@app.get("/")
def read_root():
    return {
        "system": "Adaptive Traffic Signal & V2I Control Center",
        "simulation_mode": "SUMO" if simulator.is_sumo_available else "MOCK",
        "status": "online"
    }

@app.get("/api/traffic/current")
def get_current_traffic():
    return {
        "simulation_engine": "SUMO" if simulator.is_sumo_available else "MOCK",
        "directions": {
            "NORTH": {"vehicle_count": 42, "queue_length": 18, "average_speed": 31.4, "demand_score": 91.4, "signal": "GREEN"},
            "SOUTH": {"vehicle_count": 18, "queue_length": 9, "average_speed": 38.2, "demand_score": 43.2, "signal": "GREEN"},
            "EAST": {"vehicle_count": 9, "queue_length": 5, "average_speed": 44.0, "demand_score": 24.8, "signal": "RED"},
            "WEST": {"vehicle_count": 6, "queue_length": 3, "average_speed": 46.1, "demand_score": 17.1, "signal": "RED"}
        }
    }

@app.post("/api/signals/optimize")
def optimize_signals(data: Dict[str, Any]):
    axis, duration, reason = optimizer.optimize_green_split(data.get("directions", {}))
    return {
        "selected_axis": axis,
        "green_duration": duration,
        "reason": reason
    }

@app.get("/api/hardware/status")
def get_hardware_status():
    return hardware.get_status()

@app.get("/api/runs")
def get_simulation_runs():
    return db.get_runs()
