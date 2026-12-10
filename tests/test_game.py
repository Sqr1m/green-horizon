import random

import pytest

from config import STARTING_METRICS, TARGETS
from game import ACTIONS, EVENTS, GameRuleError, apply_action, calculate_score, end_turn, new_game


WINNING_MOVES = (
    ("solar", "recycling"),
    ("transport", "park"),
    ("efficiency",),
    ("park",),
    ("community",),
    ("efficiency",),
    ("recycling",),
    (),
    ("efficiency",),
    (),
    (),
    ("efficiency", "community"),
)


def test_initial_city():
    state = new_game()
    assert {metric: state[metric] for metric in STARTING_METRICS} == STARTING_METRICS
    assert state["turn"] == 1
    assert state["max_turns"] == 12
    assert state["status"] == "playing"
    assert state["actions_remaining"] == 2
    assert state["buildings"] == dict.fromkeys(ACTIONS, 0)
    assert state["trend"] == [{"turn": 0, **STARTING_METRICS}]


@pytest.mark.parametrize("action_id", ACTIONS)
def test_project_cost_and_effects(action_id):
    state = new_game()
    action = ACTIONS[action_id]
    apply_action(state, action_id)
    assert state["budget"] == STARTING_METRICS["budget"] - action["cost"] + action["effects"].get("budget", 0)
    for metric in ("energy", "environment", "happiness", "pollution"):
        assert state[metric] == STARTING_METRICS[metric] + action["effects"].get(metric, 0)
    assert state["actions_remaining"] == 1
    assert state["action_counts"][action_id] == state["buildings"][action_id] == 1
    assert state["history"][-1]["type"] == "action"


def test_insufficient_budget_leaves_city_unchanged():
    state = new_game()
    state["budget"] = 100
    before = state.copy()
    with pytest.raises(GameRuleError, match="cannot cover"):
        apply_action(state, "solar")
    assert state == before


def test_unknown_project_is_rejected():
    state = new_game()
    with pytest.raises(GameRuleError) as error:
        apply_action(state, "increase_money")
    assert error.value.code == "unknown_action"
    assert state["actions_remaining"] == 2


def test_two_projects_per_turn_and_actions_reset():
    state = new_game()
    apply_action(state, "park")
    apply_action(state, "recycling")
    with pytest.raises(GameRuleError) as error:
        apply_action(state, "community")
    assert error.value.code == "action_limit"
    end_turn(state, random.Random(0))
    assert state["actions_remaining"] == 2
    assert state["turn"] == 2
    assert state["trend"][-1]["turn"] == 1


def test_industry_cannot_generate_money_twice_in_one_turn():
    state = new_game()
    apply_action(state, "industry")
    with pytest.raises(GameRuleError) as error:
        apply_action(state, "industry")
    assert error.value.code == "industry_limit"
    end_turn(state, random.Random(0))
    apply_action(state, "industry")
    assert state["buildings"]["industry"] == 2


def test_clamps_percentages_and_never_overspends():
    state = new_game()
    state.update(energy=99, environment=99, pollution=1, budget=2350)
    apply_action(state, "solar")
    assert [state[key] for key in ("energy", "environment", "pollution", "budget")] == [100, 100, 0, 0]
    assert state["history"][-1]["effects"]["pollution"] == -1


def test_applies_predictable_random_event():
    state = new_game()
    end_turn(state, random.Random(23))
    assert not any(entry["type"] == "event" for entry in state["history"])
    end_turn(state, random.Random(1))
    event = state["history"][-1]
    assert event["type"] == "event"
    assert event["turn"] == 2
    assert event["title"] in {name for name, _, _ in EVENTS}
    assert event["effects"]


@pytest.mark.parametrize("seed", [0, 1, 23, 100, 221, 997])
def test_repeatable_victory(seed):
    state = new_game()
    rng = random.Random(seed)
    for moves in WINNING_MOVES:
        for move in moves:
            apply_action(state, move)
        end_turn(state, rng)
    assert state["status"] == "victory"
    assert state["turn"] == 12
    assert state["reason"]
    assert state["score"] == calculate_score(state)
    for metric in ("environment", "happiness", "energy", "budget"):
        assert state[metric] >= TARGETS[metric]
    assert state["pollution"] <= TARGETS["pollution"]


def test_deliberate_inaction_leads_to_defeat():
    state = new_game()
    rng = random.Random(23)
    for _ in range(12):
        end_turn(state, rng)
    assert state["turn"] == 12
    assert state["status"] == "defeat"
    assert "fell short" in state["reason"]
    assert 0 <= state["score"] < 500


def test_critical_metrics_trigger_early_defeat():
    state = new_game()
    state["energy"] = 7
    end_turn(state, random.Random(0))
    assert state["turn"] == 1
    assert state["status"] == "defeat"
    assert "Energy" in state["reason"]


def test_score_is_bounded_and_includes_budget_and_victory():
    state = new_game()
    assert calculate_score(state) == 300
    state.update(budget=250_000, environment=100, happiness=100, energy=100, pollution=0, status="victory")
    assert calculate_score(state) == 600


def test_finished_term_rejects_projects_and_turns():
    state = new_game()
    state["status"] = "defeat"
    for move in (lambda: end_turn(state), lambda: apply_action(state, "park")):
        with pytest.raises(GameRuleError) as error:
            move()
        assert error.value.code == "game_finished"
