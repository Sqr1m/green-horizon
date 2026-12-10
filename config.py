"""Shared game and application configuration."""

import os
from pathlib import Path


ROOT = Path(__file__).resolve().parent
COOKIE_NAME = "green_horizon_game"
COOKIE_MAX_AGE = 60 * 60 * 24 * 30
MAX_CONTENT_LENGTH = 2_048
MAX_TURNS = 12
ACTIONS_PER_TURN = 2
EVENT_CHANCE = 0.45

STARTING_METRICS = {
    "budget": 10_000,
    "environment": 50,
    "happiness": 50,
    "energy": 50,
    "pollution": 50,
}

TARGETS = {
    "budget": 0,
    "environment": 75,
    "happiness": 70,
    "energy": 65,
    "pollution": 30,
}


def app_settings():
    """Read deployment settings without requiring secrets for local play."""
    secure_cookie = os.getenv("GREEN_HORIZON_SECURE_COOKIE", os.getenv("RENDER", ""))
    return {
        "DATA_DIR": Path(os.getenv("GREEN_HORIZON_DATA_DIR", str(ROOT / "data"))),
        "SESSION_COOKIE_SECURE": secure_cookie.lower() in {"1", "true", "yes"},
        "MAX_CONTENT_LENGTH": MAX_CONTENT_LENGTH,
    }
