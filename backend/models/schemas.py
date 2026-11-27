from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Literal
from datetime import datetime

class VehicleSchema(BaseModel):
    id: str
    type: Literal["NORMAL", "CONNECTED", "AUTONOMOUS", "EMERGENCY"]
    emergency_subtype: Optional[str] = None
    direction: Literal["NORTH", "SOUTH", "EAST", "WEST"]
    speed: float
    distance: float
    waiting_time: float
    connected: bool
    autonomous: bool
    recommended_speed: Optional[float] = None
    eta: float

class DirectionStateSchema(BaseModel):
    direction: str
    signal_color: Literal["RED", "YELLOW", "GREEN"]
    remaining_time: int
    vehicle_count: int
    queue_length: int
    average_speed: float
    average_waiting_time: float
    density: float
    demand_score: float

class AiDecisionSchema(BaseModel):
    id: str
    timestamp: str
    selected_direction: str
    reason: str
    green_duration: int
    demand_scores: Dict[str, float]

class V2IMessageSchema(BaseModel):
    message_id: str
    timestamp: str
    vehicle_id: str
    intersection_id: str
    message_type: str
    signal_phase: str
    remaining_time: int
    recommended_speed: float
    status: str
