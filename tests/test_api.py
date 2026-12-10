import random

import pytest

from app import create_app
from config import COOKIE_NAME


CHANGE_HEADERS = {"X-Green-Horizon": "1"}


@pytest.fixture
def application(tmp_path):
    return create_app({"TESTING": True, "DATA_DIR": tmp_path, "GAME_RNG": random.Random(23)})


@pytest.fixture
def client(application):
    return application.test_client()


def post(client, route, payload):
    return client.post(f"/api/game/{route}", json=payload, headers=CHANGE_HEADERS)


def start(client):
    response = post(client, "new", {})
    assert response.status_code == 201
    return response.json["game"]


def test_health_and_new_game(client):
    assert client.get("/api/health").json == {"success": True, "status": "ok"}
    assert client.get("/api/game").json == {"success": True, "game": None}
    response = post(client, "new", {})
    assert response.status_code == 201
    assert response.headers["Cache-Control"] == "no-store"
    assert "HttpOnly" in response.headers["Set-Cookie"]
    assert "SameSite=Lax" in response.headers["Set-Cookie"]
    assert response.json["game"]["budget"] == 10_000
    assert "session_id" not in response.json["game"]


def test_secure_cookie_configuration(tmp_path):
    app = create_app({"TESTING": True, "DATA_DIR": tmp_path, "SESSION_COOKIE_SECURE": True})
    response = post(app.test_client(), "new", {})
    assert "Secure" in response.headers["Set-Cookie"]


def test_action_end_turn_and_restore(client, application):
    state = start(client)
    action = post(client, "action", {"action": "solar", "revision": state["revision"]})
    assert action.status_code == 200
    assert action.json["game"]["energy"] == 68
    turn = post(client, "end-turn", {"revision": action.json["game"]["revision"]})
    assert turn.status_code == 200
    assert turn.json["game"]["turn"] == 2
    cookie = client.get_cookie(COOKIE_NAME)
    new_app = create_app(application.config.copy())
    reloaded = new_app.test_client()
    reloaded.set_cookie(COOKIE_NAME, cookie.value)
    assert reloaded.get("/api/game").json == turn.json


def test_action_catalog_and_isolation(client, application):
    empty_actions = client.get("/api/game/actions").json["actions"]
    assert len(empty_actions) == 7
    assert not any(action["available"] for action in empty_actions)
    first = start(client)
    second = application.test_client()
    assert second.get("/api/game").json["game"] is None
    start(second)
    assert post(client, "action", {"action": "park", "revision": first["revision"]}).status_code == 200
    assert second.get("/api/game").json["game"]["budget"] == 10_000
    assert all(action["available"] for action in second.get("/api/game/actions").json["actions"])


def test_reset_replay_and_stale_saved_action(client):
    first = start(client)
    updated = post(client, "action", {"action": "park", "revision": first["revision"]}).json["game"]
    assert post(client, "reset", {"revision": first["revision"]}).status_code == 409
    assert post(client, "reset", {"revision": updated["revision"]}).json["game"] is None
    assert client.get("/api/game").json["game"] is None
    assert post(client, "action", {"action": "park", "revision": updated["revision"]}).status_code == 404
    fresh = start(client)
    assert fresh["budget"] == 10_000
    assert fresh["action_counts"]["park"] == 0


def test_start_replaces_current_save_and_invalidates_old_revision(client):
    first = start(client)
    second = start(client)
    assert second["revision"] > first["revision"]
    result = post(client, "action", {"action": "park", "revision": first["revision"]})
    assert result.status_code == 409
    assert result.json["error"]["code"] == "stale_revision"


@pytest.mark.parametrize(
    "payload",
    [[], {}, {"action": "park"}, {"revision": 0}, {"action": 5, "revision": 0},
     {"action": "solar", "revision": False}, {"action": "solar", "revision": -1},
     {"action": "park", "revision": 0, "budget": 999_999}],
)
def test_payload_validation(client, payload):
    state = start(client)
    response = post(client, "action", payload)
    assert response.status_code == 400
    assert response.json["success"] is False
    assert client.get("/api/game").json["game"] == state


def test_malformed_json_wrong_content_type_and_missing_header(client):
    assert client.post("/api/game/new", json={}).status_code == 403
    assert client.post("/api/game/new", data="{}", headers=CHANGE_HEADERS).status_code == 400
    response = client.post(
        "/api/game/new", data="{", content_type="application/json", headers=CHANGE_HEADERS
    )
    assert response.status_code == 400
    assert response.json["error"]["code"] == "invalid_payload"


def test_missing_route_wrong_method_and_size_limit_are_json_errors(client):
    assert client.get("/api/missing").json["success"] is False
    assert client.get("/api/game/action").status_code == 405
    response = post(client, "new", {"oversized": "x" * 4_000})
    assert response.status_code == 413
    assert response.json["success"] is False


def test_unknown_action_does_not_change_revision(client):
    state = start(client)
    response = post(client, "action", {"action": "print_money", "revision": state["revision"]})
    assert response.status_code == 400
    assert response.json["error"]["code"] == "unknown_action"
    assert client.get("/api/game").json["game"]["revision"] == state["revision"]


def test_repeated_mutations_only_apply_once(client):
    initial = start(client)
    payload = {"action": "park", "revision": initial["revision"]}
    first = post(client, "action", payload)
    assert first.status_code == 200
    assert post(client, "action", payload).status_code == 409
    saved = client.get("/api/game").json["game"]
    assert saved["action_counts"]["park"] == 1
    assert saved["budget"] == 8_800


def test_defeat_disallows_more_gameplay(client):
    state = start(client)
    for _ in range(12):
        response = post(client, "end-turn", {"revision": state["revision"]})
        assert response.status_code == 200
        state = response.json["game"]
    assert state["status"] == "defeat"
    assert state["score"] is not None
    assert post(client, "end-turn", {"revision": state["revision"]}).status_code == 409
    assert post(client, "action", {"revision": state["revision"], "action": "park"}).status_code == 409
