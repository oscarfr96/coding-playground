"""Dashboard del SOC: estados persistidos y evidencias, sin progreso inferido por tiempo."""

import json
import os
from datetime import UTC, datetime, timedelta

import httpx
import streamlit as st
from dotenv import load_dotenv

from apps.ui import show_error
from llm_playground.config import ROOT_DIR


def request_api(method: str, path: str, *, payload=None):
    base = os.getenv("SOC_API_URL", "http://127.0.0.1:8000").rstrip("/")
    response = httpx.request(method, base + path, json=payload, timeout=10)
    response.raise_for_status()
    return response.json()


def filter_incidents(records: list[dict], status: str, hours: int | None) -> list[dict]:
    cutoff = datetime.now(UTC) - timedelta(hours=hours) if hours else None
    result = []
    for record in records:
        timestamp = datetime.fromisoformat(record["timestamp"].replace("Z", "+00:00"))
        timestamp = timestamp.replace(tzinfo=UTC) if timestamp.tzinfo is None else timestamp
        if (status == "Todos" or record["status"] == status) and (
            cutoff is None or timestamp >= cutoff
        ):
            result.append(record)
    return result


def render_monitor(status: str, hours: int | None):
    try:
        health = request_api("GET", "/health")
        records = request_api("GET", "/incidents")["incidents"]
    except (httpx.HTTPError, KeyError, ValueError):
        st.info("Servidor no disponible. Inícialo con python -m apps.soc_multiagent.webhook_server")
        return
    st.caption(f"Modo: {health['mode']} · Notificaciones: {health['notifications']}")
    columns = st.columns(4)
    for column, state in zip(columns, ["processing", "completed", "partial", "error"], strict=True):
        column.metric(state, sum(record["status"] == state for record in records))
    for record in filter_incidents(records, status, hours):
        with st.expander(f"{record['incident_id']} · {record['status']}"):
            st.write(record["alert"]["alert_type"], record["timestamp"])
            if record.get("error"):
                st.error(record["error"])
            result = record.get("result")
            if result:
                st.caption("Modo del incidente: " + result["mode"])
                analysis = result["analysis"]
                st.write("Clasificación:", analysis["verdict"])
                st.write(analysis["summary"])
                st.write(analysis["rationale"])
                st.subheader("Evidencias por IOC")
                st.json(result["reports"])
                if result.get("threat"):
                    st.subheader("Evaluación y medidas propuestas")
                    st.json(result["threat"])
                notification = result["notification"]
                st.subheader("Notificación: " + notification["status"])
                st.write(notification["detail"])
                st.write(notification["draft"]["subject"])
                st.text(notification["draft"]["body"])
                st.caption("Especialistas ejecutados: " + " → ".join(result["steps"]))
            st.download_button(
                "Descargar reporte JSON",
                json.dumps(record, ensure_ascii=False, indent=2),
                file_name=f"{record['incident_id']}.json",
                mime="application/json",
                key=f"download_{record['incident_id']}",
            )


def main() -> None:
    load_dotenv(ROOT_DIR / ".env", override=False)
    st.set_page_config(page_title="SOC Multi-Agent", page_icon="🛡️", layout="wide")
    st.title("SOC Multi-Agent · práctica final")
    st.caption(
        "El modo demo usa datos ficticios. El modo live se selecciona al iniciar el servidor."
    )
    with st.form("security_alert"):
        alert_type = st.selectbox(
            "Tipo de alerta",
            ["Malware Detection", "Phishing Attempt", "Unauthorized Access", "Port Scan"],
        )
        severity = st.selectbox("Severidad comunicada", ["High", "Critical", "Medium", "Low"])
        message = st.text_area("Descripción", "Escenario de práctica para revisar un indicador.")
        source_ip = st.text_input("IP origen (opcional)")
        destination_ip = st.text_input("IP destino (opcional)")
        url = st.text_input("URL (opcional)")
        file_hash = st.text_input("Hash (opcional)")
        domain = st.text_input("Dominio (opcional)", "example.com")
        submitted = st.form_submit_button("Analizar alerta")
    if submitted:
        try:
            payload = {
                "source": "dashboard",
                "alert_type": alert_type,
                "severity": severity,
                "message": message,
                "source_ip": source_ip or None,
                "destination_ip": destination_ip or None,
                "url": url or None,
                "file_hash": file_hash or None,
                "domain": domain or None,
            }
            from apps.soc_multiagent.models import SecurityAlert

            SecurityAlert.model_validate(payload)
            result = request_api("POST", "/webhook/alert", payload=payload)
            st.success("Trabajo aceptado: " + result["incident_id"])
        except Exception as error:
            show_error(error)
    st.subheader("Incidentes")
    status = st.selectbox("Estado", ["Todos", "processing", "completed", "partial", "error"])
    period = st.selectbox("Período", ["Todo", "Última hora", "Últimas 24 horas", "Última semana"])
    hours = {"Todo": None, "Última hora": 1, "Últimas 24 horas": 24, "Última semana": 168}[period]
    automatic = st.checkbox("Actualizar cada cinco segundos", value=False)
    st.button("Actualizar ahora")
    if automatic:
        st.fragment(run_every=5)(render_monitor)(status, hours)
    else:
        render_monitor(status, hours)


if __name__ == "__main__":
    main()
