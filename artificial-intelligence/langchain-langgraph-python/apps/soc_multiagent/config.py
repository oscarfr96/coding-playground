"""Configuración explícita de la práctica; demo sin claves por defecto."""

import os
from dataclasses import dataclass, field
from pathlib import Path
from typing import Literal

from dotenv import load_dotenv

from llm_playground.config import DATA_DIR, ROOT_DIR


@dataclass(frozen=True)
class SocSettings:
    mode: Literal["demo", "live"] = "demo"
    data_dir: Path = DATA_DIR / "soc"
    tavily_key: str = field(default="", repr=False)
    virustotal_key: str = field(default="", repr=False)
    email_enabled: bool = False
    email_recipient: str = ""
    gmail_credentials: Path = DATA_DIR / "soc/google/credentials.json"
    gmail_token: Path = DATA_DIR / "soc/google/token.json"

    def validate(self) -> None:
        if self.mode not in {"demo", "live"}:
            raise ValueError("SOC_MODE debe ser demo o live.")
        if self.email_recipient:
            from llm_playground.gmail import validate_email

            validate_email(self.email_recipient)
        if self.mode == "live":
            from llm_playground.config import get_settings

            get_settings()
            missing = [
                name
                for name, value in [
                    ("TAVILY_API_KEY", self.tavily_key),
                    ("VIRUSTOTAL_API_KEY", self.virustotal_key),
                ]
                if not value or value == "replace-me"
            ]
            if missing:
                raise ValueError("Faltan variables: " + ", ".join(missing))
            if self.email_enabled and not self.email_recipient:
                raise ValueError("Configura SOC_EMAIL_RECIPIENT para habilitar envíos.")


def get_soc_settings(*, mode: str | None = None) -> SocSettings:
    load_dotenv(ROOT_DIR / ".env", override=False)
    selected = mode or os.getenv("SOC_MODE", "demo")
    if selected not in {"demo", "live"}:
        raise ValueError("SOC_MODE debe ser demo o live.")
    settings = SocSettings(
        mode=selected,
        data_dir=Path(os.getenv("SOC_DATA_DIR", str(DATA_DIR / "soc"))).expanduser().resolve(),
        tavily_key=os.getenv("TAVILY_API_KEY", ""),
        virustotal_key=os.getenv("VIRUSTOTAL_API_KEY", ""),
        email_enabled=os.getenv("SOC_ENABLE_EMAIL", "false").lower() == "true",
        email_recipient=os.getenv("SOC_EMAIL_RECIPIENT", ""),
        gmail_credentials=Path(
            os.getenv(
                "GOOGLE_APPLICATION_CREDENTIALS", str(DATA_DIR / "soc/google/credentials.json")
            )
        ),
        gmail_token=Path(os.getenv("GMAIL_TOKEN", str(DATA_DIR / "soc/google/token.json"))),
    )
    settings.validate()
    return settings
