import base64
from datetime import UTC, datetime, timedelta
from email import policy
from email.parser import BytesParser

import httpx
import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError

from apps.soc_multiagent.agents import SocAgents
from apps.soc_multiagent.config import SocSettings
from apps.soc_multiagent.dashboard import filter_incidents
from apps.soc_multiagent.models import Indicator, NotificationDraft, SecurityAlert
from apps.soc_multiagent.storage import IncidentStore
from apps.soc_multiagent.supervisor import process_security_alert
from apps.soc_multiagent.tools import SocTools
from apps.soc_multiagent.webhook_server import create_app


def sample_alert(**kwargs):
    return SecurityAlert(
        alert_type="Malware Detection", message="Prueba ficticia", domain="example.com", **kwargs
    )


class StructuredWorker:
    def __init__(self, value):
        self.value = value
        self.calls = 0

    def invoke(self, payload, config):
        self.calls += 1
        return {"structured_response": self.value}


def stub_agents(verdict="false_positive"):
    return SocAgents(
        StructuredWorker({"verdict": verdict, "summary": "Revisado", "rationale": "Fixture"}),
        StructuredWorker(
            {
                "severity": "medium",
                "rationale": "Revisión",
                "ttps": [],
                "mitigations": ["Revisar el activo"],
            }
        ),
        StructuredWorker({"subject": "Prueba", "body": "Informe de prueba"}),
    )


def test_full_soc_demo_runs_three_real_agent_graphs_without_network():
    result = process_security_alert(sample_alert(), SocSettings())
    assert result["status"] == "completed"
    assert result["mode"] == "demo"
    assert result["steps"] == ["alert_analyzer", "threat_analyzer", "notification_agent"]
    assert result["reports"][0]["provider"] == "demo"
    assert result["notification"]["status"] == "preview"
    assert all(item["tool"].startswith("demo_") for item in result["tool_audit"])


def test_false_positive_skips_threat_worker():
    agents = stub_agents()
    result = process_security_alert(sample_alert(), SocSettings(), agents=agents)
    assert result["steps"] == ["alert_analyzer", "notification_agent"]
    assert agents.threat_analyzer.calls == 0
    assert agents.notification_agent.calls == 1


def test_missing_intelligence_cannot_be_reported_as_false_positive():
    tools = SocTools(SocSettings(mode="live"))
    # Las IP privadas no salen a VirusTotal; no hay una llamada HTTP en este caso.
    alert = SecurityAlert(alert_type="Port Scan", message="Alerta interna", source_ip="10.0.0.1")
    result = process_security_alert(alert, tools.settings, agents=stub_agents(), tools=tools)
    assert result["analysis"]["verdict"] == "inconclusive"
    assert result["reports"][0]["status"] == "not_applicable"
    assert "threat_analyzer" in result["steps"]


@pytest.mark.parametrize(
    "field,value",
    [
        ("source_ip", "999.1.1.1"),
        ("url", "file:///etc/passwd"),
        ("url", "https://user:password@example.com"),
        ("file_hash", "not-a-hash"),
        ("domain", "../../private"),
    ],
)
def test_invalid_iocs_are_rejected(field, value):
    with pytest.raises(ValidationError):
        SecurityAlert(alert_type="Test", message="Alerta", **{field: value})


def test_all_distinct_iocs_are_queried_once():
    alert = sample_alert(source_ip="8.8.8.8", destination_ip="8.8.8.8", file_hash="a" * 64)
    tools = SocTools(SocSettings())
    result = process_security_alert(alert, tools.settings, agents=stub_agents(), tools=tools)
    assert len(result["reports"]) == 3
    assert len([item for item in tools.audit if item["tool"] == "demo_lookup"]) == 3


@pytest.mark.parametrize(
    "kind,value,resource",
    [
        ("ip", "8.8.8.8", "ip_addresses/8.8.8.8"),
        ("domain", "example.com", "domains/example.com"),
        ("hash", "a" * 64, "files/" + "a" * 64),
        (
            "url",
            "https://example.com/a",
            "urls/" + base64.urlsafe_b64encode(b"https://example.com/a").decode().rstrip("="),
        ),
    ],
)
def test_virustotal_contract_uses_fixed_provider_endpoint(kind, value, resource):
    requests = []

    def respond(request):
        requests.append(request)
        return httpx.Response(
            200,
            json={
                "data": {
                    "attributes": {
                        "last_analysis_stats": {"malicious": 2, "harmless": 60},
                    }
                }
            },
        )

    tools = SocTools(
        SocSettings(mode="live", virustotal_key="test-key"), transport=httpx.MockTransport(respond)
    )
    report = tools.lookup(Indicator(kind=kind, value=value))
    assert str(requests[0].url) == "https://www.virustotal.com/api/v3/" + resource
    assert requests[0].headers["x-apikey"] == "test-key"
    assert report.malicious == 2
    assert report.status == "available"


@pytest.mark.parametrize("status,expected", [(404, "not_found"), (429, "error"), (500, "error")])
def test_provider_failure_never_becomes_a_clean_indicator(status, expected):
    tools = SocTools(
        SocSettings(mode="live"),
        transport=httpx.MockTransport(
            lambda request: httpx.Response(status, json={"error": "failure"})
        ),
    )
    assert tools.lookup(Indicator(kind="domain", value="example.com")).status == expected


def test_tavily_contract_and_tool_audit():
    def respond(request):
        assert str(request.url) == "https://api.tavily.com/search"
        assert request.headers["authorization"] == "Bearer test-key"
        return httpx.Response(
            200,
            json={
                "results": [
                    {"title": "Fuente", "url": "https://example.com", "content": "Contexto"}
                ]
            },
        )

    tools = SocTools(
        SocSettings(mode="live", tavily_key="test-key"), transport=httpx.MockTransport(respond)
    )
    assert tools.search("consulta")["status"] == "available"
    assert tools.audit == [{"tool": "tavily_search", "status": "available"}]


def test_notification_is_preview_until_explicitly_enabled():
    tools = SocTools(SocSettings(mode="live", email_recipient="soc@example.com"))
    result = tools.notify(NotificationDraft(subject="Alerta", body="Informe"))
    assert result.status == "preview"
    assert result.provider_id is None


def test_gmail_success_requires_provider_receipt_and_sends_only_once():
    class GmailStub:
        calls = 0
        payload = None

        def users(self):
            return self

        def messages(self):
            return self

        def send(self, **kwargs):
            self.calls += 1
            self.payload = kwargs["body"]
            return self

        def execute(self):
            return {"id": "provider-receipt"}

    service = GmailStub()
    tools = SocTools(
        SocSettings(mode="live", email_enabled=True, email_recipient="soc@example.com")
    )
    result = tools.notify(NotificationDraft(subject="Alerta", body="Informe"), service=service)
    assert result.status == "sent"
    assert result.provider_id == "provider-receipt"
    assert service.calls == 1
    message = BytesParser(policy=policy.default).parsebytes(
        base64.urlsafe_b64decode(service.payload["raw"])
    )
    assert message["To"] == "soc@example.com"


def test_failed_notification_is_partial_not_sent():
    class FailedTools(SocTools):
        def notify(self, draft, **kwargs):
            from apps.soc_multiagent.models import NotificationResult

            return NotificationResult(status="error", draft=draft, detail="No confirmado")

    tools = FailedTools(SocSettings())
    result = process_security_alert(
        sample_alert(), tools.settings, agents=stub_agents(), tools=tools
    )
    assert result["status"] == "partial"
    assert result["notification"]["status"] == "error"


def test_storage_survives_restart_and_marks_interrupted_jobs(tmp_path):
    path = tmp_path / "incidents.db"
    first = IncidentStore(path)
    interrupted = first.create(sample_alert())
    finished = first.create(sample_alert())
    first.finish(finished, result={"status": "completed"})
    second = IncidentStore(path)
    second.recover_interrupted()
    assert second.get(interrupted)["status"] == "error"
    assert second.get(finished)["status"] == "completed"


def test_api_accepts_processes_validates_and_restores_incidents(tmp_path):
    settings = SocSettings(data_dir=tmp_path)
    with TestClient(create_app(settings)) as client:
        assert client.get("/health").json()["mode"] == "demo"
        response = client.post("/webhook/alert", json=sample_alert().model_dump(mode="json"))
        assert response.status_code == 202
        identity = response.json()["incident_id"]
        result = client.get("/incidents/" + identity).json()
        assert result["status"] == "completed"
        assert result["result"]["notification"]["status"] == "preview"
        assert client.get("/incidents").json()["returned"] == 1
        assert client.get("/incidents/unknown").status_code == 404
        assert (
            client.post(
                "/webhook/alert", json={"alert_type": "Test", "message": "No IOC"}
            ).status_code
            == 422
        )
        assert client.get("/incidents?limit=99999").status_code == 422
    with TestClient(create_app(settings)) as client:
        assert client.get("/incidents/" + identity).json()["status"] == "completed"


def test_worker_failure_is_persisted_as_error(tmp_path):
    def fail(alert, settings):
        raise RuntimeError("test failure")

    with TestClient(create_app(SocSettings(data_dir=tmp_path), processor=fail)) as client:
        response = client.post("/webhook/alert", json=sample_alert().model_dump(mode="json"))
        record = client.get(response.json()["status_url"]).json()
        assert record["status"] == "error"
        assert record["result"] is None


def test_dashboard_filters_by_real_timestamp_and_state():
    now = datetime.now(UTC)
    records = [
        {"status": "completed", "timestamp": now.isoformat()},
        {"status": "error", "timestamp": (now - timedelta(days=2)).isoformat()},
    ]
    assert filter_incidents(records, "Todos", 1) == records[:1]
    assert filter_incidents(records, "error", None) == records[1:]


@pytest.mark.parametrize("receipt", [{}, RuntimeError("Gmail unavailable")])
def test_gmail_failure_is_not_reported_as_sent_and_is_not_retried(receipt):
    class FailedGmail:
        calls = 0

        def users(self):
            return self

        def messages(self):
            return self

        def send(self, **kwargs):
            self.calls += 1
            return self

        def execute(self):
            if isinstance(receipt, Exception):
                raise receipt
            return receipt

    service = FailedGmail()
    tools = SocTools(
        SocSettings(mode="live", email_enabled=True, email_recipient="soc@example.com")
    )
    result = tools.notify(NotificationDraft(subject="Prueba", body="Informe"), service=service)
    assert result.status == "error"
    assert result.provider_id is None
    assert service.calls == 1


def test_live_settings_reject_missing_intelligence_keys(monkeypatch):
    monkeypatch.setattr("llm_playground.config.get_settings", lambda: None)
    with pytest.raises(ValueError, match="TAVILY_API_KEY"):
        SocSettings(mode="live").validate()


def test_invalid_notification_address_fails_configuration():
    with pytest.raises(ValueError, match="correo"):
        SocSettings(email_recipient="not-an-address").validate()


def test_credentials_never_appear_in_settings_representation():
    settings = SocSettings(tavily_key="private-tavily", virustotal_key="private-vt")
    assert "private-tavily" not in repr(settings)
    assert "private-vt" not in repr(settings)
