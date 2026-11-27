import os
from typing import Dict, Any

class RaspberryPiController:
    """
    Optional Hardware Integration Layer for Raspberry Pi.
    Maps traffic signal states to physical GPIO pins.
    Falls back gracefully when RPi.GPIO is unavailable.
    """
    def __init__(self):
        self.is_rpi = False
        self.gpio_pins = {
            "NORTH": {"RED": 17, "YELLOW": 27, "GREEN": 22},
            "SOUTH": {"RED": 23, "YELLOW": 24, "GREEN": 25},
            "EAST": {"RED": 5, "YELLOW": 6, "GREEN": 13},
            "WEST": {"RED": 19, "YELLOW": 26, "GREEN": 21}
        }
        self.pin_states = {
            "NORTH": {"RED": False, "YELLOW": False, "GREEN": True},
            "SOUTH": {"RED": False, "YELLOW": False, "GREEN": True},
            "EAST": {"RED": True, "YELLOW": False, "GREEN": False},
            "WEST": {"RED": True, "YELLOW": False, "GREEN": False}
        }
        self._init_gpio()

    def _init_gpio(self):
        try:
            import RPi.GPIO as GPIO
            self.GPIO = GPIO
            self.GPIO.setmode(GPIO.BCM)
            for dir_pins in self.gpio_pins.values():
                for pin in dir_pins.values():
                    self.GPIO.setup(pin, self.GPIO.OUT)
            self.is_rpi = True
        except (ImportError, RuntimeError):
            self.is_rpi = False
            self.GPIO = None

    def update_signal_lights(self, direction: str, color: str):
        if direction in self.pin_states:
            for c in ["RED", "YELLOW", "GREEN"]:
                self.pin_states[direction][c] = (c == color)
                if self.is_rpi and self.GPIO:
                    pin = self.gpio_pins[direction][c]
                    self.GPIO.output(pin, self.GPIO.HIGH if c == color else self.GPIO.LOW)

    def get_status(self) -> Dict[str, Any]:
        return {
            "raspberry_pi_connected": self.is_rpi,
            "camera_connected": False,
            "traffic_light_controller_connected": True,
            "vehicle_detection_active": True,
            "gpio_pins": self.gpio_pins,
            "current_states": self.pin_states
        }
