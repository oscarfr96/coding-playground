"""Adaptadores de solo consulta a inteligencia y envío explícito, sin efectos al importar."""

import base64
import ipaddress
from urllib.parse import quote

import httpx
from langchain_core.tools import tool

from apps.soc_multiagent.config import SocSettings
from apps.soc_multiagent.models import (
    Indicator,
    IntelReport,
    NotificationDraft,
    NotificationResult,
)
from llm_playground.gmail import build_gmail_service, encode_message, validate_email

GMAIL_SEND_SCOPE = ["https://www.googleapis.com/auth/gmail.send"]


class SocTools:
    """Registra las consultas realmente realizadas; los IOC nunca se visitan directamente."""

    def __init__(self, settings: SocSettings, *, transport=None):
        self.settings = settings
        self.transport = transport
        self.audit: list[dict] = []

    def lookup(self, indicator: Indicator) -> IntelReport:
        if self.settings.mode == "demo":
            report = IntelReport(
                indicator=indicator,
                provider="demo",
                status="available",
                malicious=8,
                suspicious=1,
                total=70,
                detail="Fixture ficticia de práctica, no inteligencia real.",
            )
        elif indicator.kind == "ip" and not ipaddress.ip_address(indicator.value).is_global:
            report = IntelReport(
                indicator=indicator,
                provider="virustotal",
                status="not_applicable",
                detail="IP no global: no se consulta al proveedor público.",
            )
        else:
            value = indicator.value
            if indicator.kind == "url":
                value = base64.urlsafe_b64encode(value.encode()).decode().rstrip("=")
            resource = {"url": "urls", "ip": "ip_addresses", "hash": "files", "domain": "domains"}
            url = (
                f"https://www.virustotal.com/api/v3/{resource[indicator.kind]}/"
                f"{quote(value, safe='')}"
            )
            try:
                with httpx.Client(timeout=20, transport=self.transport) as client:
                    response = client.get(url, headers={"x-apikey": self.settings.virustotal_key})
                if response.status_code == 404:
                    report = IntelReport(
                        indicator=indicator,
                        provider="virustotal",
                        status="not_found",
                        detail="Sin informe: no equivale a indicador benigno.",
                    )
                else:
                    response.raise_for_status()
                    stats = response.json()["data"]["attributes"]["last_analysis_stats"]
                    total = sum(stats.values())
                    report = IntelReport(
                        indicator=indicator,
                        provider="virustotal",
                        status="available" if total else "not_found",
                        total=total,
                        malicious=stats.get("malicious", 0),
                        suspicious=stats.get("suspicious", 0),
                        detail="Detecciones del proveedor; no certifican benignidad ni compromiso.",
                    )
            except (httpx.HTTPError, KeyError, TypeError, ValueError):
                report = IntelReport(
                    indicator=indicator,
                    provider="virustotal",
                    status="error",
                    detail="No se pudo obtener un informe válido de VirusTotal.",
                )
        self.audit.append(
            {
                "tool": "virustotal_lookup" if self.settings.mode == "live" else "demo_lookup",
                "status": report.status,
                "indicator": indicator.model_dump(),
            }
        )
        return report

    def search(self, query: str) -> dict:
        if self.settings.mode == "demo":
            result = {
                "status": "demo",
                "results": [
                    {
                        "title": "Contexto ficticio del laboratorio",
                        "content": "Revisar el activo y preservar evidencias antes de actuar.",
                        "url": "https://example.com/soc-demo",
                    }
                ],
            }
        else:
            try:
                with httpx.Client(timeout=20, transport=self.transport) as client:
                    response = client.post(
                        "https://api.tavily.com/search",
                        headers={"Authorization": f"Bearer {self.settings.tavily_key}"},
                        json={"query": query[:1000], "max_results": 3, "include_answer": False},
                    )
                response.raise_for_status()
                result = {
                    "status": "available",
                    "results": [
                        {key: item.get(key, "") for key in ["title", "url", "content"]}
                        for item in response.json()["results"][:3]
                    ],
                }
            except (httpx.HTTPError, KeyError, TypeError, ValueError):
                result = {"status": "error", "results": [], "detail": "Tavily no está disponible."}
        self.audit.append(
            {
                "tool": "tavily_search" if self.settings.mode == "live" else "demo_search",
                "status": result["status"],
            }
        )
        return result

    def search_tool(self):
        @tool
        def buscar_contexto(query: str) -> dict:
            """Consulta contexto de amenazas; el resultado indica si es demo o una consulta real."""
            return self.search(query)

        return buscar_contexto

    def notify(self, draft: NotificationDraft, *, service=None) -> NotificationResult:
        recipient = self.settings.email_recipient or None
        if self.settings.mode == "demo" or not self.settings.email_enabled:
            return NotificationResult(
                status="preview",
                draft=draft,
                recipient=recipient,
                detail="Vista previa: no se ha enviado ningún correo.",
            )
        try:
            recipient = validate_email(recipient or "")
            gmail = service or build_gmail_service(
                self.settings.gmail_credentials, self.settings.gmail_token, GMAIL_SEND_SCOPE
            )
            response = (
                gmail.users()
                .messages()
                .send(
                    userId="me",
                    body={
                        "raw": encode_message(recipient, draft.subject, draft.body),
                    },
                )
                .execute()
            )
            provider_id = response.get("id")
            if not provider_id:
                raise ValueError("Gmail no devolvió identificador.")
            self.audit.append({"tool": "gmail_send", "status": "sent"})
            return NotificationResult(
                status="sent",
                draft=draft,
                recipient=recipient,
                provider_id=provider_id,
                detail="Gmail aceptó el mensaje; no confirma su lectura.",
            )
        except Exception:
            self.audit.append({"tool": "gmail_send", "status": "error"})
            return NotificationResult(
                status="error",
                draft=draft,
                recipient=recipient,
                detail="No se confirmó el envío. "
                "No se reintenta automáticamente para evitar duplicados.",
            )
