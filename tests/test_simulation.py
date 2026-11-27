import unittest
from backend.ai.optimizer import AdaptiveSignalOptimizer
from backend.security.validator import V2ISecurityValidator
from backend.v2i.broadcaster import V2IBroadcaster

class TestTrafficSystem(unittest.TestCase):
    def setUp(self):
        self.optimizer = AdaptiveSignalOptimizer()
        self.validator = V2ISecurityValidator()
        self.broadcaster = V2IBroadcaster()

    def test_demand_score_calculation(self):
        # Demo scenario: North has 50 vehicles, queue 20, waiting 30s
        score = self.optimizer.calculate_demand_score(
            vehicle_count=50,
            queue_length=20,
            avg_waiting_time=30.0,
            density=80.0,
            is_emergency=False
        )
        self.assertGreater(score, 30.0)

    def test_emergency_priority_boost(self):
        standard_score = self.optimizer.calculate_demand_score(10, 2, 5.0, 20.0, False)
        emergency_score = self.optimizer.calculate_demand_score(10, 2, 5.0, 20.0, True)
        self.assertGreater(emergency_score, standard_score + 90.0)

    def test_recommended_speed_green_wave(self):
        # Distance = 200m, remaining green = 20s -> 10 m/s -> 36 km/h
        rec_speed = self.broadcaster.calculate_recommended_speed(200.0, 20.0, 50.0)
        self.assertEqual(rec_speed, 36.0)

    def test_security_replay_attack_detection(self):
        valid_msg = {
            "vehicle_id": "AV-001",
            "message_id": "NONCE-9999",
            "timestamp_sec": 1000.0 # simulated timestamp handled with fresh window
        }
        import time
        valid_msg["timestamp_sec"] = time.time()
        ok, reason = self.validator.validate_incoming_message(valid_msg)
        self.assertTrue(ok)

        # Duplicate message attempt
        ok2, reason2 = self.validator.validate_incoming_message(valid_msg)
        self.assertFalse(ok2)
        self.assertIn("REPLAY_DETECTED", reason2)

if __name__ == '__main__':
    unittest.main()
