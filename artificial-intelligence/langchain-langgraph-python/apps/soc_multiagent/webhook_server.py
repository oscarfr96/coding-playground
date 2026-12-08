"""API local: acepta trabajos, procesa fuera de la petición y conserva sus estados."""

import argparse
import logging
from contextlib import asynccontextmanager

from fastapi import BackgroundTasks, FastAPI, HTTPException, Query

from apps.soc_multiagent.config import SocSettings, get_soc_settings
from apps.soc_multiagent.models import SecurityAlert
from apps.soc_multiagent.storage import IncidentStore
from apps.soc_multiagent.supervisor import process_security_alert

logger = logging.getLogger(__name__)


def create_app(settings: SocSettings | None = None, *, processor=None) -> FastAPI:
    @asynccontextmanager
    async def lifespan(app):
        selected = settings or get_soc_settings()
        selected.validate()
        app.state.settings = selected
        app.state.store = IncidentStore(selected.data_dir / "incidents.db")
        app.state.store.recover_interrupted()
        app.state.processor = processor or process_security_alert
        yield

    app = FastAPI(title="SOC Multi-Agent · práctica final", version="1.0.0", lifespan=lifespan)

    def process_job(identity: str, alert: SecurityAlert):
        try:
            result = app.state.processor(alert, app.state.settings)
            app.state.store.finish(identity, result=result)
        except Exception as error:
            logger.exception("Error al procesar el incidente %s", identity)
            app.state.store.finish(identity, error=f"El análisis falló ({type(error).__name__}).")

    @app.post("/webhook/alert", status_code=202)
    def receive_alert(alert: SecurityAlert, background: BackgroundTasks):
        identity = app.state.store.create(alert)
        background.add_task(process_job, identity, alert)
        return {
            "incident_id": identity,
            "status": "processing",
            "mode": app.state.settings.mode,
            "status_url": f"/incidents/{identity}",
        }

    @app.get("/incidents")
    def get_incidents(limit: int = Query(default=100, ge=1, le=200)):
        records = app.state.store.list(limit=limit)
        return {"incidents": records, "returned": len(records)}

    @app.get("/incidents/{identity}")
    def get_incident(identity: str):
        record = app.state.store.get(identity)
        if record is None:
            raise HTTPException(status_code=404, detail="Incidente no encontrado.")
        return record

    @app.get("/health")
    def health():
        return {
            "status": "ready",
            "mode": app.state.settings.mode,
            "notifications": "enabled"
            if app.state.settings.email_enabled and app.state.settings.mode == "live"
            else "preview",
        }

    @app.get("/api-status")
    def api_status():
        selected = app.state.settings
        return {
            "mode": selected.mode,
            "apis": {
                "tavily_configured": bool(selected.tavily_key),
                "virustotal_configured": bool(selected.virustotal_key),
                "gmail_token_present": selected.gmail_token.is_file(),
                "email_enabled": selected.email_enabled and selected.mode == "live",
            },
            "note": "Configurado no equivale a conexión o credenciales verificadas.",
        }

    return app


app = create_app()


def main() -> None:
    import uvicorn

    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--live", action="store_true", help="Activa las APIs externas configuradas."
    )
    parser.add_argument("--port", type=int, default=8000)
    args = parser.parse_args()
    settings = get_soc_settings(mode="live" if args.live else "demo")
    # Un solo worker: los trabajos de esta demo se ejecutan en el propio proceso.
    uvicorn.run(create_app(settings), host="127.0.0.1", port=args.port)


if __name__ == "__main__":
    main()
