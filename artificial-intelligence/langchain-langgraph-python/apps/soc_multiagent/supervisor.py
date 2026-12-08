"""Supervisor explícito: cada especialista se ejecuta una vez y la rama es verificable."""

import json
from typing import TypedDict

from langgraph.graph import END, START, StateGraph

from apps.soc_multiagent.agents import build_agents
from apps.soc_multiagent.config import SocSettings
from apps.soc_multiagent.models import AnalysisResult, SecurityAlert
from apps.soc_multiagent.tools import SocTools


class SocState(TypedDict, total=False):
    alert: dict
    reports: list[dict]
    analysis: dict
    threat: dict | None
    notification: dict
    steps: list[str]


def _run(agent, payload, schema):
    result = agent.invoke(
        {"messages": [("human", json.dumps(payload, ensure_ascii=False))]}, {"recursion_limit": 20}
    )
    structured = result.get("structured_response")
    if structured is None:
        raise ValueError("El especialista terminó sin un resultado estructurado válido.")
    return schema.model_validate(structured).model_dump(mode="json")


def build_soc_workflow(agents, tools):
    from apps.soc_multiagent.models import NotificationDraft, ThreatAssessment

    def analyze(state):
        alert = SecurityAlert.model_validate(state["alert"])
        reports = [tools.lookup(indicator).model_dump() for indicator in alert.indicators()]
        analysis = _run(
            agents.alert_analyzer, {"alert": state["alert"], "reports": reports}, AnalysisResult
        )
        # Ningún fallo o ausencia de informe puede transformarse en falso positivo.
        unavailable = any(report["status"] != "available" for report in reports)
        failed_search = any(item["status"] == "error" for item in tools.audit)
        if analysis["verdict"] == "false_positive" and (unavailable or failed_search):
            analysis["verdict"] = "inconclusive"
            analysis["rationale"] += " Evidencia incompleta: requiere revisión humana."
        return {"analysis": analysis, "reports": reports, "steps": ["alert_analyzer"]}

    def assess(state):
        threat = _run(
            agents.threat_analyzer,
            {"alert": state["alert"], "analysis": state["analysis"], "reports": state["reports"]},
            ThreatAssessment,
        )
        return {"threat": threat, "steps": [*state["steps"], "threat_analyzer"]}

    def notify(state):
        draft = NotificationDraft.model_validate(
            _run(
                agents.notification_agent,
                {
                    "analysis": state["analysis"],
                    "threat": state.get("threat"),
                },
                NotificationDraft,
            )
        )
        notification = tools.notify(draft)
        return {
            "notification": notification.model_dump(mode="json"),
            "steps": [*state["steps"], "notification_agent"],
        }

    graph = StateGraph(SocState)
    graph.add_node("analyze", analyze)
    graph.add_node("assess", assess)
    graph.add_node("notify", notify)
    graph.add_edge(START, "analyze")
    graph.add_conditional_edges(
        "analyze",
        lambda state: "notify" if state["analysis"]["verdict"] == "false_positive" else "assess",
        {"notify": "notify", "assess": "assess"},
    )
    graph.add_edge("assess", "notify")
    graph.add_edge("notify", END)
    return graph.compile()


def process_security_alert(alert: SecurityAlert, settings: SocSettings, *, agents=None, tools=None):
    tools = tools or SocTools(settings)
    agents = agents or build_agents(tools)
    result = build_soc_workflow(agents, tools).invoke(
        {"alert": alert.model_dump(mode="json"), "threat": None},
        {"recursion_limit": 10},
    )
    return {
        "status": "partial" if result["notification"]["status"] == "error" else "completed",
        "mode": settings.mode,
        **result,
        "tool_audit": tools.audit,
    }
