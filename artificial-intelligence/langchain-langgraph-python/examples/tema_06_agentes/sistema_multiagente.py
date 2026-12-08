"""Dos especialistas, investigación y matemáticas, coordinados por un supervisor."""

import argparse

from langchain_core.messages import AIMessage
from langchain_core.tools import tool

from llm_playground.demo_model import ScriptedChatModel, tool_response
from llm_playground.models import create_chat_model
from llm_playground.safe_math import calculate


@tool
def buscar_web(query: str) -> str:
    """Búsqueda SIMULADA para estudiar la delegación; no consulta información actual."""
    return f"DEMO para {query}: los agentes combinan modelos, herramientas y estado."


@tool
def calcular(expresion: str) -> str:
    """Evalúa aritmética acotada; no admite código, nombres ni llamadas a funciones."""
    return str(calculate(expresion))


def build_multiagent(supervisor_model, research_model, math_model):
    from langchain.agents import create_agent
    from langgraph_supervisor import create_supervisor

    researcher = create_agent(
        research_model,
        [buscar_web],
        name="investigador",
        system_prompt="Investiga con buscar_web. Indica siempre que es una búsqueda simulada.",
    )
    mathematician = create_agent(
        math_model,
        [calcular],
        name="matematico",
        system_prompt="Resuelve cálculos con calcular. No inventes resultados.",
    )
    return create_supervisor(
        [mathematician, researcher],
        model=supervisor_model,
        output_mode="full_history",
        prompt="Delega investigación a investigador y cálculos a matematico. "
        "Resume sus resultados y termina. La búsqueda disponible es simulada, no actualidad real.",
    ).compile()


def demo_models():
    supervisor = ScriptedChatModel(
        responses=[
            tool_response("transfer_to_investigador", {}, "research"),
            tool_response("transfer_to_matematico", {}, "math"),
            AIMessage(content="DEMO: investigación simulada completada; (12 + 8) * 3 = 60."),
        ]
    )
    research = ScriptedChatModel(
        responses=[
            tool_response("buscar_web", {"query": "agentes de IA"}, "search"),
            AIMessage(content="DEMO: un agente combina modelo, herramientas y estado."),
        ]
    )
    math = ScriptedChatModel(
        responses=[
            tool_response("calcular", {"expresion": "(12 + 8) * 3"}, "calculate"),
            AIMessage(content="El resultado del cálculo es 60."),
        ]
    )
    return supervisor, research, math


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--live", action="store_true", help="Usa un LLM real; la búsqueda sigue simulada."
    )
    parser.add_argument(
        "--question", default="Investiga qué es un agente de IA y calcula (12 + 8) * 3."
    )
    args = parser.parse_args()
    models = [create_chat_model() for _ in range(3)] if args.live else demo_models()
    if not args.live:
        print("DEMO: consulta guionizada; usa --live --question para una consulta libre.")
    result = build_multiagent(*models).invoke(
        {"messages": [("human", args.question)]},
        {"recursion_limit": 30},
    )
    for message in result["messages"]:
        if message.type == "ai" and message.content:
            print(f"{message.name or 'supervisor'}: {message.content}")


if __name__ == "__main__":
    main()
