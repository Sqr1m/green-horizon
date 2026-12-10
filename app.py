"""Flask entry point for the browser game and its same-origin JSON API."""

import os
import random

from flask import Flask, jsonify, request
from werkzeug.exceptions import HTTPException

from config import COOKIE_MAX_AGE, COOKIE_NAME, app_settings
from game import GameRuleError, action_catalog, apply_action, end_turn, new_game, public_game
from storage import GameStorage, MissingGame, StaleRevision, StorageError


def _failure(code, message, status):
    return jsonify(success=False, error={"code": code, "message": message}), status


def _require_json(fields):
    # Cross-origin forms cannot send this header. CORS is intentionally disabled.
    if request.headers.get("X-Green-Horizon") != "1":
        raise GameRuleError("request_header_required", "Reload the game page and try again.", 403)
    if not request.is_json:
        raise GameRuleError("invalid_json", "Send a JSON request body.", 400)
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict) or set(payload) != fields:
        expected = ", ".join(sorted(fields))
        message = f"Send only the fields {expected} in a JSON object." if fields else "Send an empty JSON object."
        raise GameRuleError("invalid_payload", message, 400)
    if "revision" in fields and (type(payload["revision"]) is not int or payload["revision"] < 0):
        raise GameRuleError("invalid_revision", "Revision must be a non-negative integer.", 400)
    if "action" in fields and not isinstance(payload["action"], str):
        raise GameRuleError("invalid_action", "Action must be one of the listed action IDs.", 400)
    return payload


def create_app(test_config=None):
    """Create the Flask app with independent storage and randomness in tests."""
    app = Flask(__name__)
    app.config.from_mapping(app_settings())
    if test_config is not None:
        app.config.update(test_config)
    storage = GameStorage(app.config["DATA_DIR"])
    rng = app.config.get("GAME_RNG", random)

    @app.after_request
    def response_headers(response):
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["Referrer-Policy"] = "same-origin"
        response.headers["X-Frame-Options"] = "DENY"
        if request.path.startswith("/api/"):
            response.headers["Cache-Control"] = "no-store"
        return response

    @app.errorhandler(GameRuleError)
    def invalid_game_request(error):
        return _failure(error.code, str(error), error.status)

    @app.errorhandler(MissingGame)
    def missing_game(_error):
        return _failure("missing_game", "No saved game was found. Start a new game to play.", 404)

    @app.errorhandler(StaleRevision)
    def stale_revision(_error):
        return _failure("stale_revision", "The save changed. Refresh your game state and try again.", 409)

    @app.errorhandler(StorageError)
    def storage_failure(error):
        app.logger.error("Game storage operation failed: %s", error)
        return _failure("storage_error", "The game save is temporarily unavailable.", 500)

    @app.errorhandler(HTTPException)
    def http_error(error):
        if request.path.startswith("/api/"):
            message = "An unexpected server error occurred." if error.code == 500 else error.description
            return _failure(error.name.lower().replace(" ", "_"), message, error.code)
        return error

    @app.get("/")
    def index():
        return app.send_static_file("index.html")

    @app.get("/api/health")
    def health():
        return jsonify(success=True, status="ok")

    @app.get("/api/game")
    def get_game():
        state = storage.load(request.cookies.get(COOKIE_NAME))
        return jsonify(success=True, game=public_game(state))

    @app.get("/api/game/actions")
    def get_actions():
        state = storage.load(request.cookies.get(COOKIE_NAME))
        return jsonify(success=True, actions=action_catalog(state))

    @app.post("/api/game/new")
    def start_game():
        _require_json(set())
        state = storage.create(request.cookies.get(COOKIE_NAME), new_game())
        response = jsonify(success=True, game=public_game(state))
        response.set_cookie(
            COOKIE_NAME,
            state["session_id"],
            max_age=COOKIE_MAX_AGE,
            httponly=True,
            secure=app.config["SESSION_COOKIE_SECURE"],
            samesite="Lax",
        )
        return response, 201

    @app.post("/api/game/action")
    def make_action():
        payload = _require_json({"action", "revision"})
        state = storage.update(
            request.cookies.get(COOKIE_NAME),
            payload["revision"],
            lambda game: apply_action(game, payload["action"]),
        )
        return jsonify(success=True, game=public_game(state))

    @app.post("/api/game/end-turn")
    def advance_turn():
        payload = _require_json({"revision"})
        state = storage.update(request.cookies.get(COOKIE_NAME), payload["revision"], lambda game: end_turn(game, rng))
        return jsonify(success=True, game=public_game(state))

    @app.post("/api/game/reset")
    def reset_game():
        payload = _require_json({"revision"})
        storage.delete(request.cookies.get(COOKIE_NAME), payload["revision"])
        response = jsonify(success=True, game=None)
        response.delete_cookie(
            COOKIE_NAME,
            httponly=True,
            secure=app.config["SESSION_COOKIE_SECURE"],
            samesite="Lax",
        )
        return response

    return app


app = create_app()


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=int(os.getenv("PORT", "3000")))
