import base64
from email import policy
from email.parser import BytesParser

import pytest
from langchain_core.messages import AIMessage

from examples.tema_06_agentes.agente_ia_langgraph import (
    DemoMailbox,
    DemoRequest,
    build_email_agent,
    demo_model,
)
from examples.tema_06_agentes.sistema_multiagente import build_multiagent, demo_models
from llm_playground.demo_model import ScriptedChatModel, tool_response
from llm_playground.gmail import reply_draft_payload
from llm_playground.safe_math import calculate


def test_email_agent_creates_one_reply_in_original_thread():
    mailbox = DemoMailbox()
    result = build_email_agent(demo_model(), mailbox).invoke(
        {"messages": [("human", "Prepara una respuesta.")]},
        {"configurable": {"thread_id": "test"}, "recursion_limit": 16},
    )
    assert len(mailbox.created) == 1
    payload = mailbox.created[0]["message"]
    assert payload["threadId"] == "demo-thread"
    message = BytesParser(policy=policy.default).parsebytes(
        base64.urlsafe_b64decode(payload["raw"])
    )
    assert str(message["To"]) == "alex@example.com"
    assert str(message["Subject"]) == "Re: Reunión de proyecto"
    assert message["In-Reply-To"] == "<demo-message@example.com>"
    assert message["References"] == "<demo-message@example.com>"
    assert "No se ha enviado" in result["messages"][-1].content


def test_empty_mailbox_creates_no_draft():
    class EmptyMailbox(DemoMailbox):
        def list(self, **kwargs):
            return DemoRequest({"messages": []})

    mailbox = EmptyMailbox()
    model = ScriptedChatModel(
        responses=[
            tool_response("buscar_ultimo_email", {}, "read"),
            AIMessage(content="Bandeja vacía."),
        ]
    )
    result = build_email_agent(model, mailbox).invoke(
        {"messages": [("human", "Procesa el último mensaje.")]},
        {"configurable": {"thread_id": "empty"}},
    )
    assert not mailbox.created
    assert "vacía" in result["messages"][-1].content


@pytest.mark.parametrize(
    "to,subject,thread",
    [
        ("alex@example.com", "Asunto", ""),
        ("alex@example.com\r\nBcc: other@example.com", "Asunto", "thread"),
        ("alex@example.com", "Asunto\nBcc: other@example.com", "thread"),
    ],
)
def test_invalid_reply_headers_are_rejected(to, subject, thread):
    with pytest.raises(ValueError):
        reply_draft_payload("Texto", to, subject, thread, "<original@example.com>")


def test_supervisor_delegates_to_both_specialists():
    result = build_multiagent(*demo_models()).invoke(
        {"messages": [("human", "Investiga y calcula (12+8)*3.")]},
        {"recursion_limit": 30},
    )
    tool_names = {message.name for message in result["messages"] if message.type == "tool"}
    assert "buscar_web" in tool_names
    assert "calcular" in tool_names
    assert "60" in result["messages"][-1].content


@pytest.mark.parametrize(
    "expression,expected",
    [
        ("(12 + 8) * 3", 60),
        ("-2**3 + 10/2", -3),
        ("10 % 3", 1),
        ("2**-2", 0.25),
    ],
)
def test_arithmetic(expression, expected):
    assert calculate(expression) == expected


@pytest.mark.parametrize(
    "expression",
    [
        "__import__('os').getcwd()",
        "open('secret')",
        "(1).__class__",
        "True + 1",
        "2 ** 1000000",
        "1 / 0",
        "1e999",
        "(-1)**0.5",
        "1+" * 101,
    ],
)
def test_calculator_never_executes_code_or_unbounded_operations(expression):
    with pytest.raises(ValueError):
        calculate(expression)


def test_reply_requires_original_message_id():
    with pytest.raises(ValueError, match="Message-ID"):
        reply_draft_payload("Texto", "alex@example.com", "Asunto", "thread")
