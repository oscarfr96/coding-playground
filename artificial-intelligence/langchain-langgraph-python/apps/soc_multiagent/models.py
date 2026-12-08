"""Entradas, evidencias y resultados validados; las etiquetas no son certezas."""

import ipaddress
import re
from datetime import UTC, datetime
from typing import Literal
from urllib.parse import urlsplit

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from llm_playground.gmail import validate_email


class Indicator(BaseModel):
    kind: Literal["ip", "url", "hash", "domain"]
    value: str = Field(min_length=1, max_length=2048)

    @model_validator(mode="after")
    def validate_value(self):
        value = self.value.strip()
        if any(char.isspace() for char in value):
            raise ValueError("Un IOC no puede contener espacios ni saltos de línea.")
        if self.kind == "ip":
            value = str(ipaddress.ip_address(value))
        elif self.kind == "url":
            parsed = urlsplit(value)
            if parsed.scheme not in {"http", "https"} or not parsed.hostname or parsed.username:
                raise ValueError("La URL debe ser HTTP(S), con host y sin credenciales.")
        elif self.kind == "hash":
            if len(value) not in {32, 40, 64} or not re.fullmatch(r"[a-fA-F0-9]+", value):
                raise ValueError("Se admite un hash MD5, SHA-1 o SHA-256 hexadecimal.")
            value = value.lower()
        else:
            value = value.encode("idna").decode("ascii").lower().rstrip(".")
            if len(value) > 253 or not re.fullmatch(
                r"(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9-]{2,63}",
                value,
            ):
                raise ValueError("Nombre de dominio no válido.")
        self.value = value
        return self


class SecurityAlert(BaseModel):
    model_config = ConfigDict(extra="forbid")

    source: str = Field(default="dashboard", min_length=1, max_length=100)
    alert_type: str = Field(min_length=1, max_length=100)
    severity: Literal["Critical", "High", "Medium", "Low"] = "Medium"
    message: str = Field(min_length=1, max_length=8000)
    source_ip: str | None = None
    destination_ip: str | None = None
    url: str | None = None
    file_hash: str | None = None
    domain: str | None = None
    timestamp: datetime = Field(default_factory=lambda: datetime.now(UTC))

    @field_validator("timestamp")
    @classmethod
    def normalize_timestamp(cls, value):
        return value.replace(tzinfo=UTC) if value.tzinfo is None else value.astimezone(UTC)

    @model_validator(mode="after")
    def validate_indicators(self):
        if not self.indicators():
            raise ValueError("Proporciona al menos un IOC: IP, URL, hash o dominio.")
        return self

    def indicators(self) -> list[Indicator]:
        values = [
            ("ip", self.source_ip),
            ("ip", self.destination_ip),
            ("url", self.url),
            ("hash", self.file_hash),
            ("domain", self.domain),
        ]
        unique = {}
        for kind, value in values:
            if value:
                indicator = Indicator(kind=kind, value=value)
                unique[(indicator.kind, indicator.value)] = indicator
        return list(unique.values())


class IntelReport(BaseModel):
    indicator: Indicator
    provider: Literal["demo", "virustotal"]
    status: Literal["available", "not_found", "not_applicable", "error"]
    malicious: int = Field(default=0, ge=0)
    suspicious: int = Field(default=0, ge=0)
    total: int = Field(default=0, ge=0)
    detail: str


class AnalysisResult(BaseModel):
    verdict: Literal["true_positive", "false_positive", "inconclusive"]
    summary: str = Field(min_length=1, max_length=6000)
    rationale: str = Field(min_length=1, max_length=6000)


class ThreatAssessment(BaseModel):
    severity: Literal["critical", "high", "medium", "low"]
    rationale: str
    ttps: list[str]
    mitigations: list[str]


class NotificationDraft(BaseModel):
    subject: str = Field(min_length=1, max_length=200)
    body: str = Field(min_length=1, max_length=12000)

    @field_validator("subject")
    @classmethod
    def single_line(cls, value):
        if "\r" in value or "\n" in value:
            raise ValueError("El asunto no puede contener saltos de línea.")
        return value


class NotificationResult(BaseModel):
    status: Literal["preview", "sent", "error"]
    draft: NotificationDraft
    recipient: str | None = None
    provider_id: str | None = None
    detail: str

    @field_validator("recipient")
    @classmethod
    def valid_recipient(cls, value):
        return validate_email(value) if value else value
