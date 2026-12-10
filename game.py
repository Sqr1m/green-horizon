"""The rules for a 12-turn Green Horizon city council term."""

import random

from config import ACTIONS_PER_TURN, EVENT_CHANCE, MAX_TURNS, STARTING_METRICS, TARGETS


ACTIONS = {
    "solar": {
        "name": "Build Solar Power Plant",
        "description": "Supply clean power from rooftops and reduce reliance on fossil fuels.",
        "cost": 2_350,
        "effects": {"energy": 18, "environment": 3, "pollution": -6},
        "sdg": 7,
    },
    "park": {
        "name": "Build Public Park",
        "description": "Give residents a shaded public space and restore urban habitat.",
        "cost": 1_200,
        "effects": {"environment": 8, "happiness": 9, "pollution": -2},
        "sdg": 11,
    },
    "transport": {
        "name": "Improve Public Transport",
        "description": "Make daily trips easier and reduce emissions from private cars.",
        "cost": 1_950,
        "effects": {"pollution": -12, "happiness": 6, "environment": 3},
        "sdg": 11,
    },
    "recycling": {
        "name": "Launch Recycling Program",
        "description": "Keep reusable materials out of landfill and recover some operating income.",
        "cost": 1_400,
        "effects": {"environment": 8, "pollution": -9},
        "sdg": 12,
    },
    "industry": {
        "name": "Develop Local Industry",
        "description": "Create jobs and earn income at the cost of cleaner air and spare energy.",
        "cost": 0,
        "effects": {"budget": 2_000, "environment": -8, "energy": -4, "pollution": 12, "happiness": 3},
        "sdg": 12,
    },
    "efficiency": {
        "name": "Improve Energy Efficiency",
        "description": "Retrofit public buildings so everyday services consume less power.",
        "cost": 1_000,
        "effects": {"energy": 10, "pollution": -4, "environment": 2},
        "sdg": 13,
    },
    "community": {
        "name": "Community Program",
        "description": "Fund neighborhood activities and bring more residents into local decisions.",
        "cost": 800,
        "effects": {"happiness": 13},
        "sdg": 11,
    },
}

EVENTS = (
    ("Heatwave", "Cooling demand rose during an unusually hot week.", {"energy": -6, "happiness": -3}),
    ("Energy Crisis", "Regional supply fell and the city paid for reserve power.", {"energy": -7, "budget": -350}),
    ("Government Environmental Grant", "A grant funded upgrades to municipal green spaces.", {"budget": 700, "environment": 3}),
    ("Community Volunteer Initiative", "Residents restored a shared public space together.", {"happiness": 5, "environment": 2}),
    ("Industrial Accident", "A regional spill required local clean-up crews.", {"pollution": 5, "environment": -3}),
    ("Public Transport Strike", "Service disruption made some residents switch to cars.", {"happiness": -4, "pollution": 3}),
    ("Green Technology Innovation", "A regional pilot improved equipment performance.", {"energy": 6, "pollution": -3}),
    ("Increased Energy Demand", "Peak demand reduced spare capacity across the city.", {"energy": -4}),
    ("Successful Recycling Campaign", "A reuse drive diverted additional waste from landfill.", {"pollution": -6, "budget": 200}),
    ("Water Shortage", "Dry weather put pressure on public water supplies.", {"environment": -5, "happiness": -2}),
)


class GameRuleError(Exception):
    """A rejected action with a stable API error code."""

    def __init__(self, code, message, status=409):
        super().__init__(message)
        self.code = code
        self.status = status


def _record(state, kind, title, description, effects=None):
    state["history"].append(
        {"turn": state["turn"], "type": kind, "title": title, "description": description, "effects": effects or {}}
    )


def _snapshot(state, turn):
    """Keep initial and end-of-turn readings for the trend chart."""
    return {"turn": turn, **{metric: state[metric] for metric in STARTING_METRICS}}


def new_game():
    """Return a fresh city with zero completed projects and its baseline readings."""
    state = {
        **STARTING_METRICS,
        "turn": 1,
        "max_turns": MAX_TURNS,
        "actions_remaining": ACTIONS_PER_TURN,
        "actions_per_turn": ACTIONS_PER_TURN,
        "buildings": dict.fromkeys(ACTIONS, 0),
        "action_counts": dict.fromkeys(ACTIONS, 0),
        "history": [],
        "trend": [],
        "status": "playing",
        "score": None,
        "reason": None,
    }
    state["trend"].append(_snapshot(state, 0))
    _record(state, "turn", "Council term begins", "Your city has twelve turns to meet its sustainability targets.")
    return state


def _unavailable(state, action_id):
    if state is None:
        return "missing_game", "Start a game to use this action."
    if state["status"] != "playing":
        return "game_finished", "This council term has already ended."
    if state["actions_remaining"] == 0:
        return "action_limit", "You have used both actions this turn."
    if action_id == "industry" and state.get("industry_this_turn", False):
        return "industry_limit", "Only one industry project can be approved in a turn."
    if state["budget"] < ACTIONS[action_id]["cost"]:
        return "insufficient_budget", "The city's budget cannot cover this action."
    return None, None


def action_catalog(state=None):
    """Describe each action and the constraints that currently apply to it."""
    actions = []
    for action_id, details in ACTIONS.items():
        _, reason = _unavailable(state, action_id)
        actions.append({"id": action_id, **details, "available": reason is None, "unavailable_reason": reason})
    return actions


def _change_metrics(state, changes):
    applied = {}
    for metric, delta in changes.items():
        prior = state[metric]
        updated = max(0, prior + delta)
        if metric != "budget":
            updated = min(100, updated)
        state[metric] = updated
        if updated != prior:
            applied[metric] = updated - prior
    return applied


def apply_action(state, action_id):
    """Apply one permitted city project and record its actual impact."""
    if action_id not in ACTIONS:
        raise GameRuleError("unknown_action", "Choose one of the listed city actions.", 400)
    code, reason = _unavailable(state, action_id)
    if code:
        raise GameRuleError(code, reason)

    action = ACTIONS[action_id]
    changes = {"budget": -action["cost"], **action["effects"]}
    effects = _change_metrics(state, changes)
    state["actions_remaining"] -= 1
    state["action_counts"][action_id] += 1
    state["buildings"][action_id] += 1
    if action_id == "industry":
        state["industry_this_turn"] = True
    _record(state, "action", action["name"], action["description"], effects)


def _city_report(state):
    projects = state["buildings"]
    income = 1_350 + 175 * projects["industry"] + 65 * projects["recycling"]
    upkeep = 300 + 50 * sum(projects.values())
    emissions = 2 + min(5, 2 * projects["industry"]) - min(4, projects["transport"] + projects["recycling"])
    spare_energy = -3 + min(3, projects["solar"]) + min(2, projects["efficiency"]) - min(3, projects["industry"])
    pollution = state["pollution"]
    environment = -2 if pollution >= 50 else int(pollution <= 30)
    if state["energy"] < 45 or pollution > 65:
        happiness = -2
    else:
        happiness = int(pollution <= 30)
    effects = _change_metrics(
        state,
        {"budget": income - upkeep, "energy": spare_energy, "happiness": happiness, "environment": environment, "pollution": emissions},
    )
    _record(state, "turn", "City report", f"Collected {income:,} credits and owed {upkeep:,} in upkeep.", effects)


def _random_event(state, rng):
    if rng.random() < EVENT_CHANCE:
        title, description, changes = rng.choice(EVENTS)
        _record(state, "event", title, description, _change_metrics(state, changes))


def calculate_score(state):
    """Add four quality metrics, reserve-budget points, and the victory bonus."""
    return (
        state["environment"]
        + state["happiness"]
        + state["energy"]
        + (100 - state["pollution"])
        + min(100, state["budget"] // 100)
        + (100 if state["status"] == "victory" else 0)
    )


def _finish_game(state, status, reason):
    state["status"] = status
    state["reason"] = reason
    state["score"] = calculate_score(state)
    state["actions_remaining"] = 0
    _record(state, "result", "Victory" if status == "victory" else "Game Over", reason)


def _evaluate_result(state):
    critical = [metric.title() for metric in ("environment", "happiness", "energy") if state[metric] <= 5]
    if state["pollution"] >= 95:
        critical.append("Pollution")
    if critical:
        _finish_game(state, "defeat", f"Critical city conditions ended your term early. Check {', '.join(critical)}.")
        return
    if state["turn"] < state["max_turns"]:
        return
    missed = [
        f"{metric.title()} needed at {'most' if metric == 'pollution' else 'least'} {threshold}"
        for metric, threshold in TARGETS.items()
        if (state[metric] > threshold if metric == "pollution" else state[metric] < threshold)
    ]
    if missed:
        _finish_game(state, "defeat", "The city fell short of its targets. " + ". ".join(missed) + ".")
    else:
        _finish_game(state, "victory", "Your city met every sustainability target and balanced its budget.")


def end_turn(state, rng=random):
    """Settle the city ledger, handle an event, and advance or finish the term."""
    if state["status"] != "playing":
        raise GameRuleError("game_finished", "This council term has already ended.")
    _city_report(state)
    if state["turn"] < state["max_turns"]:
        _random_event(state, rng)
    state["trend"].append(_snapshot(state, state["turn"]))
    _evaluate_result(state)
    if state["status"] == "playing":
        state["turn"] += 1
        state["actions_remaining"] = ACTIONS_PER_TURN
        state["industry_this_turn"] = False


def public_game(state):
    """Return the browser's view without exposing the session identifier."""
    if state is None:
        return None
    internal_keys = {"session_id", "industry_this_turn"}
    return {
        **{key: value for key, value in state.items() if key not in internal_keys},
        "targets": TARGETS,
        "actions": action_catalog(state),
    }
