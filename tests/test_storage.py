import json
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import pytest

from game import new_game
from storage import GameStorage, MissingGame, StaleRevision, StorageError


def test_save_is_json_and_can_be_reopened(tmp_path):
    store = GameStorage(tmp_path / "saves")
    saved = store.create(None, new_game())
    path = tmp_path / "saves" / f"{saved['session_id']}.json"
    assert json.loads(path.read_text(encoding="utf-8")) == saved
    assert GameStorage(path.parent).load(saved["session_id"]) == saved
    assert saved["updated_at"].endswith("+00:00")


def test_missing_and_invalid_sessions(tmp_path):
    store = GameStorage(tmp_path)
    assert store.load("f" * 32) is None
    assert store.load("../outside") is None
    assert store.load(None) is None
    with pytest.raises(MissingGame):
        store.update("f" * 32, 0, lambda state: None)


def test_corrupt_json_is_not_silently_overwritten(tmp_path):
    store = GameStorage(tmp_path)
    saved = store.create(None, new_game())
    path = tmp_path / f"{saved['session_id']}.json"
    path.write_text("{", encoding="utf-8")
    with pytest.raises(StorageError, match="read"):
        store.load(saved["session_id"])
    replacement = store.create(saved["session_id"], new_game())
    assert replacement["session_id"] != saved["session_id"]
    assert path.read_text(encoding="utf-8") == "{"


def test_update_reset_and_session_isolation(tmp_path):
    store = GameStorage(tmp_path)
    first = store.create(None, new_game())
    second = store.create(None, new_game())
    updated = store.update(first["session_id"], 0, lambda state: state.update(budget=900))
    assert updated["revision"] == 1
    assert store.load(first["session_id"])["budget"] == 900
    assert store.load(second["session_id"]) == second
    with pytest.raises(StaleRevision):
        store.delete(first["session_id"], 0)
    store.delete(first["session_id"], 1)
    assert store.load(first["session_id"]) is None
    assert store.load(second["session_id"]) == second


def test_only_one_concurrent_update_of_the_same_revision_commits(tmp_path):
    store = GameStorage(tmp_path)
    first = store.create(None, new_game())

    def adjust_balance():
        try:
            store.update(first["session_id"], 0, lambda state: state.update(budget=850))
            return True
        except StaleRevision:
            return False

    with ThreadPoolExecutor(max_workers=2) as workers:
        results = [workers.submit(adjust_balance) for _ in range(2)]
        assert sum(result.result() for result in results) == 1
    state = store.load(first["session_id"])
    assert (state["budget"], state["revision"]) == (850, 1)


def test_failed_atomic_replacement_keeps_previous_save(tmp_path, monkeypatch):
    store = GameStorage(tmp_path)
    first = store.create(None, new_game())

    def denied(_path, _destination):
        raise PermissionError("test filesystem error")

    monkeypatch.setattr(Path, "replace", denied)
    with pytest.raises(StorageError, match="write"):
        store.update(first["session_id"], 0, lambda state: state.update(budget=850))
    assert store.load(first["session_id"]) == first
    assert list(tmp_path.glob("*.tmp")) == []
