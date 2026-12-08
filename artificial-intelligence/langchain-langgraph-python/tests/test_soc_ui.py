from pathlib import Path

import httpx
from streamlit.testing.v1 import AppTest


def test_soc_dashboard_loads_and_submits_without_external_calls(monkeypatch):
    submitted = []

    def respond(method, url, **kwargs):
        path = httpx.URL(url).path
        if path == "/health":
            data = {"mode": "demo", "notifications": "preview"}
        elif path == "/incidents":
            data = {"incidents": []}
        else:
            submitted.append(kwargs["json"])
            data = {"incident_id": "INC-demo", "status": "processing"}
        return httpx.Response(
            202 if method == "POST" else 200, request=httpx.Request(method, url), json=data
        )

    monkeypatch.setattr(httpx, "request", respond)
    root = Path(__file__).resolve().parents[1]
    app = AppTest.from_file(str(root / "apps/soc_multiagent/dashboard.py")).run(timeout=20)
    assert not app.exception
    next(button for button in app.button if button.label == "Analizar alerta").click().run()
    assert not app.exception
    assert submitted[0]["domain"] == "example.com"
    assert any("INC-demo" in item.value for item in app.success)


def test_soc_dashboard_reports_server_unavailable(monkeypatch):
    def unavailable(*args, **kwargs):
        raise httpx.ConnectError("No server")

    monkeypatch.setattr(httpx, "request", unavailable)
    root = Path(__file__).resolve().parents[1]
    app = AppTest.from_file(str(root / "apps/soc_multiagent/dashboard.py")).run(timeout=20)
    assert not app.exception
    assert any("Servidor no disponible" in item.value for item in app.info)
