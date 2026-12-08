"""Incidentes SQLite con conexiones cortas y resultados serializables."""

import json
import sqlite3
from contextlib import closing
from datetime import UTC, datetime
from pathlib import Path
from uuid import uuid4

from apps.soc_multiagent.models import SecurityAlert


class IncidentStore:
    def __init__(self, path: Path):
        path.parent.mkdir(parents=True, exist_ok=True)
        self.path = path
        with closing(sqlite3.connect(path)) as connection, connection:
            connection.execute(
                "CREATE TABLE IF NOT EXISTS incidents ("
                "id TEXT PRIMARY KEY, created TEXT NOT NULL, "
                "status TEXT NOT NULL, payload TEXT NOT NULL)"
            )

    def create(self, alert: SecurityAlert) -> str:
        identity = "INC-" + uuid4().hex[:16]
        now = datetime.now(UTC).isoformat()
        record = {
            "incident_id": identity,
            "timestamp": now,
            "status": "processing",
            "alert": alert.model_dump(mode="json"),
            "result": None,
            "error": None,
        }
        with closing(sqlite3.connect(self.path)) as connection, connection:
            connection.execute(
                "INSERT INTO incidents VALUES (?, ?, ?, ?)",
                (identity, now, "processing", json.dumps(record, ensure_ascii=False)),
            )
        return identity

    def get(self, identity: str) -> dict | None:
        with closing(sqlite3.connect(self.path)) as connection:
            row = connection.execute(
                "SELECT payload FROM incidents WHERE id=?", (identity,)
            ).fetchone()
        return json.loads(row[0]) if row else None

    def finish(self, identity: str, *, result: dict | None = None, error: str | None = None):
        record = self.get(identity)
        if record is None:
            raise KeyError("Incidente no encontrado.")
        status = "error" if error else result["status"]
        if status not in {"completed", "partial", "error"}:
            raise ValueError("Estado final no válido.")
        record.update(status=status, result=result, error=error)
        with closing(sqlite3.connect(self.path)) as connection, connection:
            connection.execute(
                "UPDATE incidents SET status=?, payload=? WHERE id=?",
                (status, json.dumps(record, ensure_ascii=False), identity),
            )

    def list(self, *, limit: int = 100) -> list[dict]:
        with closing(sqlite3.connect(self.path)) as connection:
            rows = connection.execute(
                "SELECT payload FROM incidents ORDER BY created DESC LIMIT ?",
                (max(1, min(limit, 200)),),
            ).fetchall()
        return [json.loads(row[0]) for row in rows]

    def recover_interrupted(self) -> None:
        with closing(sqlite3.connect(self.path)) as connection:
            rows = connection.execute(
                "SELECT id FROM incidents WHERE status='processing'"
            ).fetchall()
        for (identity,) in rows:
            self.finish(identity, error="El servidor se reinició antes de terminar el análisis.")
