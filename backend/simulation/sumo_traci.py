import os
import sys
import time
import math
from typing import Dict, Any, List

class SumoTraCiSimulation:
    """
    SUMO Traffic Simulation Connector via TraCI.
    If TraCI or SUMO binary is not installed, gracefully activates built-in MOCK SIMULATION MODE.
    """
    def __init__(self, config_path: str = "sumo/config/intersection.sumocfg"):
        self.config_path = config_path
        self.traci = None
        self.is_sumo_available = False
        self.simulation_step = 0
        self._check_sumo_installed()

    def _check_sumo_installed(self):
        try:
            if "SUMO_HOME" in os.environ:
                tools = os.path.join(os.environ["SUMO_HOME"], "tools")
                sys.path.append(tools)
            import traci
            self.traci = traci
            self.is_sumo_available = True
        except ImportError:
            self.is_sumo_available = False
            self.traci = None

    def start_simulation(self):
        if self.is_sumo_available and self.traci:
            sumo_binary = "sumo"
            sumo_cmd = [sumo_binary, "-c", self.config_path, "--step-length", "0.2"]
            self.traci.start(sumo_cmd)
        else:
            print("[INFO] SUMO unavailable — running Mock Simulation Mode.")

    def step(self) -> Dict[str, Any]:
        self.simulation_step += 1
        if self.is_sumo_available and self.traci:
            self.traci.simulationStep()
            # Retrieve real vehicle IDs and states from TraCI
            vehicle_ids = self.traci.vehicle.getIDList()
            vehicles = []
            for vid in vehicle_ids:
                speed = self.traci.vehicle.getSpeed(vid) * 3.6 # km/h
                pos = self.traci.vehicle.getPosition(vid)
                waiting = self.traci.vehicle.getWaitingTime(vid)
                vehicles.append({
                    "id": vid,
                    "speed": speed,
                    "x": pos[0],
                    "y": pos[1],
                    "waiting_time": waiting
                })
            return {"step": self.simulation_step, "engine": "SUMO", "vehicles": vehicles}
        else:
            return {"step": self.simulation_step, "engine": "MOCK", "status": "Simulated Physics Active"}

    def set_traffic_light_phase(self, tl_id: str, phase_index: int):
        if self.is_sumo_available and self.traci:
            self.traci.trafficlight.setPhase(tl_id, phase_index)

    def close(self):
        if self.is_sumo_available and self.traci:
            self.traci.close()
