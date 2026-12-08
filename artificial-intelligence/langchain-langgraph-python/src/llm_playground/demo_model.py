"""Modelo guionizado para recorrer grafos reales sin usar un proveedor externo."""

from typing import Any

from langchain_core.language_models.chat_models import BaseChatModel
from langchain_core.messages import AIMessage, BaseMessage
from langchain_core.outputs import ChatGeneration, ChatResult
from pydantic import Field


class ScriptedChatModel(BaseChatModel):
    """No razona ni busca: reproduce respuestas y tool calls etiquetadas como demo."""

    responses: list[AIMessage]
    cursor: int = Field(default=0, exclude=True)

    @property
    def _llm_type(self) -> str:
        return "scripted-course-demo"

    def bind_tools(self, tools, **kwargs: Any):
        return self

    def _generate(self, messages: list[BaseMessage], stop=None, run_manager=None, **kwargs):
        if self.cursor >= len(self.responses):
            raise RuntimeError("Se agotó el guion de la demo; el grafo pidió un paso inesperado.")
        response = self.responses[self.cursor].model_copy(deep=True)
        self.cursor += 1
        return ChatResult(generations=[ChatGeneration(message=response)])


def tool_response(name: str, arguments: dict, identity: str) -> AIMessage:
    return AIMessage(
        content="",
        tool_calls=[
            {
                "name": name,
                "args": arguments,
                "id": identity,
                "type": "tool_call",
            }
        ],
    )
