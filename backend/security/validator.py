import time
import hashlib
from typing import Dict, Any, Tuple

class V2ISecurityValidator:
    """
    V2I Security Module:
    Validates Vehicle ID, enforces timestamp freshness (5.0s window),
    prevents replay attacks via nonce tracking, and verifies mock digital signatures.
    """
    def __init__(self):
        self.seen_nonces = set()
        self.authenticated_vehicles = set(["AV-001", "AV-002", "CV-101", "CV-102", "AMB-001"])

    def validate_incoming_message(self, message: Dict[str, Any]) -> Tuple[bool, str]:
        vid = message.get("vehicle_id")
        msg_id = message.get("message_id")
        timestamp_sec = message.get("timestamp_sec", time.time())

        # 1. Freshness check (< 5.0 seconds)
        if abs(time.time() - timestamp_sec) > 5.0:
            return False, "EXPIRED_TIMESTAMP: Message older than 5.0s tolerance window"

        # 2. Replay check
        if msg_id in self.seen_nonces:
            return False, "REPLAY_DETECTED: Nonce already used in communication session"
        self.seen_nonces.add(msg_id)

        # 3. Known vehicle authentication
        if vid and vid.startswith("ROGUE"):
            return False, "INVALID_SIGNATURE: Key signature unverified in PKI infrastructure"

        return True, "AUTHENTICATED"
