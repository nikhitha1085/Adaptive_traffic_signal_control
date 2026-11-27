import math
from typing import Dict, Any, Tuple

class AdaptiveSignalOptimizer:
    """
    Adaptive Traffic Signal Optimization using Multi-Factor Demand Scoring.
    Demand Score = w1 * vehicle_count + w2 * queue_length + w3 * waiting_time + w4 * density + emergency_priority
    """
    def __init__(self, w1=0.35, w2=0.30, w3=0.20, w4=0.15, emergency_priority=100.0):
        self.w1 = w1
        self.w2 = w2
        self.w3 = w3
        self.w4 = w4
        self.emergency_priority = emergency_priority

    def calculate_demand_score(self, vehicle_count: int, queue_length: int,
                               avg_waiting_time: float, density: float,
                               is_emergency: bool = False) -> float:
        score = (
            self.w1 * vehicle_count +
            self.w2 * queue_length +
            self.w3 * (avg_waiting_time * 0.5) +
            self.w4 * density +
            (self.emergency_priority if is_emergency else 0.0)
        )
        return round(score, 1)

    def optimize_green_split(self, directional_data: Dict[str, Dict[str, Any]]) -> Tuple[str, int, str]:
        """
        Evaluates North-South vs East-West approaches, computes demand scores,
        selects the axis with higher combined demand and calculates dynamic green duration.
        """
        scores = {}
        for direction, data in directional_data.items():
            scores[direction] = self.calculate_demand_score(
                vehicle_count=data.get("vehicle_count", 0),
                queue_length=data.get("queue_length", 0),
                avg_waiting_time=data.get("avg_waiting_time", 0.0),
                density=data.get("density", 0.0),
                is_emergency=data.get("is_emergency", False)
            )

        ns_score = scores.get("NORTH", 0) + scores.get("SOUTH", 0)
        ew_score = scores.get("EAST", 0) + scores.get("WEST", 0)

        if ns_score >= ew_score:
            selected_axis = "NORTH_SOUTH"
            primary_dir = "NORTH" if scores.get("NORTH", 0) >= scores.get("SOUTH", 0) else "SOUTH"
            total = ns_score + ew_score + 0.001
            ratio = ns_score / total
            duration = int(max(15, min(60, 15 + ratio * 45)))
            top_score = scores.get(primary_dir, 0)
            reason = f"{primary_dir} selected due to highest combined demand score ({top_score})."
        else:
            selected_axis = "EAST_WEST"
            primary_dir = "EAST" if scores.get("EAST", 0) >= scores.get("WEST", 0) else "WEST"
            total = ns_score + ew_score + 0.001
            ratio = ew_score / total
            duration = int(max(15, min(60, 15 + ratio * 45)))
            top_score = scores.get(primary_dir, 0)
            reason = f"{primary_dir} selected due to highest combined demand score ({top_score})."

        return selected_axis, duration, reason
