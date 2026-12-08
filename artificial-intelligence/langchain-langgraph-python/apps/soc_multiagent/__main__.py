"""Recorre la práctica completa con una alerta ficticia o autoriza Gmail explícitamente."""

import argparse
import json

from apps.soc_multiagent.config import get_soc_settings
from apps.soc_multiagent.models import SecurityAlert
from apps.soc_multiagent.supervisor import process_security_alert
from apps.soc_multiagent.tools import GMAIL_SEND_SCOPE
from llm_playground.gmail import build_gmail_service


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--authorize-gmail", action="store_true")
    args = parser.parse_args()
    settings = get_soc_settings(mode="demo")
    if args.authorize_gmail:
        build_gmail_service(
            settings.gmail_credentials, settings.gmail_token, GMAIL_SEND_SCOPE, interactive=True
        )
        print("Gmail autorizado para enviar. No se ha enviado ningún mensaje.")
        return
    alert = SecurityAlert(
        source="course-demo",
        alert_type="Malware Detection",
        severity="High",
        message="Escenario ficticio para recorrer el grafo.",
        domain="example.com",
    )
    result = process_security_alert(alert, settings)
    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
