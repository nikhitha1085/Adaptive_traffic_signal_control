import sqlite3
import json
from typing import Dict, Any, List

class TrafficDatabase:
    def __init__(self, db_path: str = "traffic_system.db"):
        self.db_path = db_path
        self._init_db()

    def _init_db(self):
        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.cursor()
            cursor.execute("""
            CREATE TABLE IF NOT EXISTS simulation_runs (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                mode TEXT NOT NULL,
                scenario TEXT NOT NULL,
                duration_seconds REAL NOT NULL,
                metrics_json TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
            """)
            cursor.execute("""
            CREATE TABLE IF NOT EXISTS signal_events (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                phase TEXT,
                direction TEXT,
                duration REAL,
                mode TEXT,
                reason TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
            """)
            cursor.execute("""
            CREATE TABLE IF NOT EXISTS v2i_messages (
                id TEXT PRIMARY KEY,
                message_id TEXT,
                vehicle_id TEXT,
                intersection_id TEXT,
                message_type TEXT,
                signal_phase TEXT,
                remaining_time REAL,
                recommended_speed REAL,
                status TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
            """)
            conn.commit()

    def save_run(self, run_id: str, name: str, mode: str, scenario: str, duration: float, metrics: Dict[str, Any]):
        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.cursor()
            cursor.execute("""
            INSERT OR REPLACE INTO simulation_runs (id, name, mode, scenario, duration_seconds, metrics_json)
            VALUES (?, ?, ?, ?, ?, ?)
            """, (run_id, name, mode, scenario, duration, json.dumps(metrics)))
            conn.commit()

    def get_runs(self) -> List[Dict[str, Any]]:
        with sqlite3.connect(self.db_path) as conn:
            conn.row_factory = sqlite3.Row
            cursor = conn.cursor()
            rows = cursor.execute("SELECT * FROM simulation_runs ORDER BY created_at DESC").fetchall()
            return [dict(r) for r in rows]
