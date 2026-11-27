import time
import uuid
from typing import Dict, Any

class V2IBroadcaster:
    """
    Vehicle-to-Infrastructure (V2I) Broadcast Engine.
    Simulates IEEE 802.11p / DSRC / C-V2X message dissemination for SPAT, MAP,
    speed recommendation (Green Wave advisory), and emergency priority.
    """
    def __init__(self, intersection_id: str = "INT-001"):
        self.intersection_id = intersection_id
        self.msg_seq = 1000

    def generate_spat_message(self, phase: str, remaining_time: int, next_phase: str) -> Dict[str, Any]:
        self.msg_seq += 1
        return {
            "intersection_id": self.intersection_id,
            "message_id": f"V2I-{self.msg_seq}",
            "message_type": "SPAT",
            "signal_phase": phase,
            "remaining_time": remaining_time,
            "next_phase": next_phase,
            "recommended_speed": 35.0,
            "timestamp": time.strftime("%H:%M:%S"),
            "status": "AUTHENTICATED"
        }

    def calculate_recommended_speed(self, distance_meters: float, remaining_green: float, speed_limit: float = 50.0) -> float:
        """
        Green Wave speed advisory calculation:
        Finds speed so vehicle crosses stop line safely during green window.
        """
        if remaining_green <= 0:
            return 0.0
        # Required speed in m/s = distance / time
        # Convert to km/h (* 3.6)
        required_speed_kmh = (distance_meters / remaining_green) * 3.6
        # Clamp between 15 km/h and legal speed limit
        return round(max(15.0, min(speed_limit, required_speed_kmh)), 1)
