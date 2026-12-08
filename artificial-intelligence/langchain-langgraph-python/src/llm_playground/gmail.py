"""Gmail OAuth y mensajes MIME: sin autenticación ni llamadas al importar."""

import base64
from email.message import EmailMessage
from email.utils import parseaddr
from pathlib import Path


def validate_email(address: str) -> str:
    if any(char in address for char in "\r\n"):
        raise ValueError("La dirección contiene un salto de línea.")
    _, parsed = parseaddr(address)
    if not parsed or "@" not in parsed or parsed.count("@") != 1:
        raise ValueError("Dirección de correo no válida.")
    local, domain = parsed.rsplit("@", 1)
    if not local or "." not in domain or any(char.isspace() for char in parsed):
        raise ValueError("Dirección de correo no válida.")
    return parsed


def encode_message(to: str, subject: str, message: str, *, in_reply_to: str | None = None):
    if not subject.strip() or any(char in subject for char in "\r\n"):
        raise ValueError("El asunto debe ser una sola línea no vacía.")
    mime = EmailMessage()
    mime["To"] = validate_email(to)
    mime["Subject"] = subject
    if in_reply_to:
        if any(char in in_reply_to for char in "\r\n"):
            raise ValueError("Message-ID no válido.")
        mime["In-Reply-To"] = in_reply_to
        mime["References"] = in_reply_to
    mime.set_content(message)
    return base64.urlsafe_b64encode(mime.as_bytes()).decode("ascii")


def reply_draft_payload(
    message: str, to: str, subject: str, thread_id: str, in_reply_to: str | None = None
) -> dict:
    """threadId y cabeceras RFC conservan la respuesta en la conversación original."""
    if not thread_id.strip():
        raise ValueError("Falta el thread_id del mensaje original.")
    if not in_reply_to or not in_reply_to.strip():
        raise ValueError("Falta el Message-ID del mensaje original para responder en su hilo.")
    if not subject.lower().startswith("re:"):
        subject = "Re: " + subject
    return {
        "message": {
            "raw": encode_message(to, subject, message, in_reply_to=in_reply_to),
            "threadId": thread_id,
        }
    }


def build_gmail_service(
    credentials_path: Path, token_path: Path, scopes: list[str], *, interactive: bool = False
):
    """La autorización de escritorio solo se abre si se solicita explícitamente."""
    from google.auth.transport.requests import Request
    from google.oauth2.credentials import Credentials
    from google_auth_oauthlib.flow import InstalledAppFlow
    from googleapiclient.discovery import build

    credentials = (
        Credentials.from_authorized_user_file(str(token_path), scopes)
        if token_path.is_file()
        else None
    )
    if credentials and not credentials.has_scopes(scopes):
        credentials = None
    if credentials and credentials.expired and credentials.refresh_token:
        credentials.refresh(Request())
    if not credentials or not credentials.valid:
        if not interactive:
            raise RuntimeError("Autoriza Gmail primero con el comando --authorize del README.")
        if not credentials_path.is_file():
            raise FileNotFoundError("No existe el archivo OAuth de aplicación de escritorio.")
        credentials = InstalledAppFlow.from_client_secrets_file(
            str(credentials_path),
            scopes,
        ).run_local_server(port=0)
    token_path.parent.mkdir(parents=True, exist_ok=True)
    token_path.write_text(credentials.to_json(), encoding="utf-8")
    return build("gmail", "v1", credentials=credentials, cache_discovery=False)


def read_message(service, message_id: str) -> dict:
    response = service.users().messages().get(userId="me", id=message_id, format="full").execute()
    payload = response.get("payload", {})
    headers = {item["name"].lower(): item["value"] for item in payload.get("headers", [])}

    def plain_text(part):
        content = part.get("body", {}).get("data", "")
        if part.get("mimeType") == "text/plain" and content:
            return base64.urlsafe_b64decode(content + "=" * (-len(content) % 4)).decode(
                "utf-8",
                errors="replace",
            )
        return "\n".join(plain_text(child) for child in part.get("parts", []))

    return {
        "id": response["id"],
        "thread_id": response["threadId"],
        "sender": validate_email(headers.get("reply-to", headers.get("from", ""))),
        "subject": headers.get("subject", "Sin asunto"),
        "message_id": headers.get("message-id"),
        "body": (plain_text(payload) or response.get("snippet", ""))[:12000],
    }
