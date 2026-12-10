"""Atomic, per-session JSON storage for a single application worker."""

import json
import os
import re
import threading
from datetime import UTC, datetime
from pathlib import Path
from tempfile import NamedTemporaryFile
from uuid import uuid4


SESSION_ID_PATTERN = re.compile(r"[0-9a-f]{32}")


class StorageError(Exception):
    """The underlying save could not be read, written, or removed."""


class MissingGame(Exception):
    """The current browser session does not have a saved game."""


class StaleRevision(Exception):
    """Another request has already changed the saved game."""


class GameStorage:
    """Serialize a complete read-change-write transaction within one worker."""

    def __init__(self, directory):
        self.directory = Path(directory)
        self.directory.mkdir(parents=True, exist_ok=True)
        self.lock = threading.Lock()

    def _path(self, session_id):
        if not isinstance(session_id, str) or not SESSION_ID_PATTERN.fullmatch(session_id):
            return None
        return self.directory / f"{session_id}.json"

    def _read(self, session_id):
        path = self._path(session_id)
        if path is None:
            return None
        try:
            with path.open(encoding="utf-8") as file:
                state = json.load(file)
            if (
                not isinstance(state, dict)
                or state.get("session_id") != session_id
                or type(state.get("revision")) is not int
            ):
                raise ValueError("Invalid stored session")
            return state
        except FileNotFoundError:
            return None
        except (OSError, ValueError) as error:
            raise StorageError("Unable to read game save.") from error

    def _write(self, state):
        path = self._path(state["session_id"])
        temporary_path = None
        try:
            # Use the same directory so replacement is on the same filesystem.
            with NamedTemporaryFile(
                mode="w", encoding="utf-8", dir=self.directory, suffix=".tmp", delete=False
            ) as file:
                temporary_path = Path(file.name)
                json.dump(state, file, ensure_ascii=False)
                file.flush()
                os.fsync(file.fileno())
            temporary_path.replace(path)
        except OSError as error:
            raise StorageError("Unable to write game save.") from error
        finally:
            if temporary_path is not None:
                temporary_path.unlink(missing_ok=True)

    def _require_revision(self, session_id, revision):
        state = self._read(session_id)
        if state is None:
            raise MissingGame
        if state["revision"] != revision:
            raise StaleRevision
        return state

    def load(self, session_id):
        """Read a validated session ID, returning None when its save is missing."""
        with self.lock:
            return self._read(session_id)

    def create(self, current_id, state):
        """Replace the current session's game or assign a new random identifier."""
        with self.lock:
            try:
                current = self._read(current_id)
            except StorageError:
                # Leave unreadable saves in place so a new game can still start.
                current = None
            state["session_id"] = current_id if current is not None else uuid4().hex
            state["revision"] = current["revision"] + 1 if current is not None else 0
            state["updated_at"] = datetime.now(UTC).isoformat(timespec="seconds")
            self._write(state)
            return state

    def update(self, session_id, revision, change):
        """Apply a change to the expected revision and commit the new revision."""
        with self.lock:
            state = self._require_revision(session_id, revision)
            change(state)
            state["revision"] += 1
            state["updated_at"] = datetime.now(UTC).isoformat(timespec="seconds")
            self._write(state)
            return state

    def delete(self, session_id, revision):
        """Delete only the save matching this browser and expected revision."""
        with self.lock:
            self._require_revision(session_id, revision)
            try:
                self._path(session_id).unlink()
            except OSError as error:
                raise StorageError("Unable to clear game save.") from error
