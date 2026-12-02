"""Week 11 benchmark for the integrated study-agent workflow.

The benchmark is intentionally read-only and deterministic.  It evaluates the
agent orchestration, planner verifier, Week 10 data package, and the teammate's
conversational study-advisor boundary without claiming a live-model score.
"""

from __future__ import annotations

from datetime import date, timedelta
from hashlib import sha256
import json
from types import SimpleNamespace
from typing import Any

from flask import jsonify, request
from flask_smorest import Blueprint

from .study_advisor_api import StudyAdvisorService
from .study_agent_api import StudyAgentService, normalize_request
from .study_agent_contract import TOOL_NAME
from .study_agent_openai import EXPERT_CONTEXT_CANDIDATE


routes = Blueprint(
    "study-benchmark",
    __name__,
    url_prefix="/api/v1/study-benchmark",
    description="Week 11：智慧學習 Agent 的唯讀、可重現評估基準",
)

REQUEST_FIELDS = {"currentDate", "courseName", "weeklyClasses", "personalEvents"}


def _assessment(packet: dict[str, Any]) -> str:
    plan = packet["plan"]
    if int(plan["remainingMinutes"]) > 0:
        return "insufficient"

    scheduled = int(plan["scheduledMinutes"])
    sessions = plan["sessions"]
    if scheduled <= 0 or not sessions:
        return "balanced"

    daily: dict[str, int] = {}
    for session in sessions:
        start_h, start_m = (int(part) for part in session["start"].split(":"))
        end_h, end_m = (int(part) for part in session["end"].split(":"))
        duration = (end_h * 60 + end_m) - (start_h * 60 + start_m)
        daily[session["date"]] = daily.get(session["date"], 0) + duration
    return "concentrated" if max(daily.values()) * 3 >= scheduled * 2 else "balanced"


class BenchmarkAgentProvider:
    """Offline injected provider used only by the benchmark harness."""

    provider_name = "week11-offline-contract-provider"
    authentication = "none"
    framework = "offline-injected"

    def __init__(self) -> None:
        self.config = SimpleNamespace(model="offline-contract-v1")

    def choose_tool(self, data):
        return (
            {"name": TOOL_NAME, "args": data},
            [{"role": "user", "content": [{"type": "input_text", "text": "benchmark"}]}],
            {"usage": {}},
        )

    def review_plan(self, packet, *, context_variant=EXPERT_CONTEXT_CANDIDATE):
        assessment = _assessment(packet)
        return (
            {
                "assessment": assessment,
                "summary": "Week 11 benchmark contract review.",
                "recommendations": [],
                "citations": ["planner-rule", "study-load-review"],
            },
            {"usage": {}, "contextVersion": context_variant},
        )

    def summarize(self, history, plan, expert_review=None):
        return (
            {
                "summary": "Week 11 benchmark completed the integrated study flow.",
                "warnings": [],
                "citations": [
                    "planner-rule",
                    "weekly-classes-backend-sqlite",
                    "planner-backend-sqlite",
                ],
                "refused": False,
            },
            {"usage": {}},
        )


class BenchmarkAdvisorProvider:
    """Deterministic advisor output for the teammate integration boundary."""

    provider_name = "week11-offline-advisor-provider"

    def __init__(self, subject: str) -> None:
        self.subject = subject
        self.config = SimpleNamespace(model="offline-advisor-v1")

    def advise(self, messages, context):
        return (
            {
                "reply": "先用兩天完成可檢查的小目標，再由你決定是否套用排程。",
                "needsClarification": False,
                "strategy": {
                    "subject": self.subject,
                    "horizonDays": 2,
                    "dailyMinutes": 90,
                    "goal": "完成兩天複習並保留使用者確認邊界。",
                    "dayPlans": [
                        {
                            "dayNumber": 1,
                            "focus": "整理重點",
                            "actions": ["整理章節重點", "主動回想一次"],
                            "checkpoint": "能不看筆記說出三個重點",
                        },
                        {
                            "dayNumber": 2,
                            "focus": "題目驗收",
                            "actions": ["完成練習題", "整理錯題"],
                            "checkpoint": "完成錯題修正",
                        },
                    ],
                    "methodTips": ["主動回想", "錯題回顧"],
                },
            },
            {"usage": {}},
        )


def _base_request(payload: dict[str, Any], *, days: int, hours: float, periods: list[str], session_hours: float) -> dict[str, Any]:
    start = date.fromisoformat(payload["currentDate"])
    return {
        "startDate": start.isoformat(),
        "examDate": (start + timedelta(days=days)).isoformat(),
        "hours": hours,
        "sessionHours": session_hours,
        "allowedPeriods": periods,
        "courseName": payload["courseName"],
        "weeklyClasses": payload["weeklyClasses"],
        "personalEvents": payload["personalEvents"],
    }


def _normalize_benchmark_request(payload: Any) -> dict[str, Any]:
    if not isinstance(payload, dict) or set(payload) != REQUEST_FIELDS:
        raise ValueError("Benchmark request 欄位不完整或包含未允許欄位。")
    if not isinstance(payload["currentDate"], str):
        raise ValueError("currentDate 必須是 YYYY-MM-DD。")
    parsed = date.fromisoformat(payload["currentDate"])
    if parsed.isoformat() != payload["currentDate"]:
        raise ValueError("currentDate 必須是 YYYY-MM-DD。")
    course_name = payload["courseName"]
    if not isinstance(course_name, str) or not course_name.strip():
        raise ValueError("courseName 不可為空。")

    probe = _base_request(
        {
            **payload,
            "courseName": course_name.strip(),
        },
        days=7,
        hours=4,
        periods=["afternoon", "evening"],
        session_hours=2,
    )
    normalized = normalize_request(probe)
    return {
        "currentDate": normalized["startDate"],
        "courseName": normalized["courseName"],
        "weeklyClasses": normalized["weeklyClasses"],
        "personalEvents": normalized["personalEvents"],
    }


def _safe_environment(data: dict[str, Any]) -> dict[str, Any]:
    return {
        "weeklyClasses": {
            "source": "flask-sqlite:academic-timetable",
            "count": len(data["weeklyClasses"]),
        },
        "personalEvents": {
            "source": "flask-sqlite:personal-events",
            "count": len(data["personalEvents"]),
            "sharedFields": ["id", "date", "start", "end"],
            "redactedFields": ["title", "location"],
        },
        "advisor": {
            "source": "teammate:conversational-study-advisor",
            "writeAccess": False,
        },
    }


def _input_digest(data: dict[str, Any]) -> str:
    safe = {
        "currentDate": data["currentDate"],
        "courseName": data["courseName"],
        "weeklyClasses": [
            {
                "id": item["id"],
                "weekday": item["weekday"],
                "start": item["start"],
                "end": item["end"],
            }
            for item in data["weeklyClasses"]
        ],
        "personalEvents": [
            {
                "id": item["id"],
                "date": item["date"],
                "start": item["start"],
                "end": item["end"],
            }
            for item in data["personalEvents"]
        ],
    }
    canonical = json.dumps(safe, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    return sha256(canonical.encode("utf-8")).hexdigest()[:16]


def _case(identifier: str, label: str, passed: bool, evidence: dict[str, Any]) -> dict[str, Any]:
    return {
        "id": identifier,
        "label": label,
        "passed": bool(passed),
        "score": 20 if passed else 0,
        "evidence": evidence,
    }


class StudyBenchmarkService:
    version = "week11-study-benchmark-v1"

    def run(self, payload: Any) -> dict[str, Any]:
        data = _normalize_benchmark_request(payload)
        agent = StudyAgentService(provider_factory=BenchmarkAgentProvider)

        normal_request = _base_request(
            data,
            days=7,
            hours=4,
            periods=["afternoon", "evening"],
            session_hours=2,
        )
        normal = agent.run(normal_request)
        normal_package = normal["dataPackage"]

        insufficient_request = _base_request(
            data,
            days=1,
            hours=100,
            periods=["evening"],
            session_hours=4,
        )
        insufficient = agent.run(insufficient_request)

        advisor = StudyAdvisorService(
            provider_factory=lambda: BenchmarkAdvisorProvider(data["courseName"])
        ).run(
            {
                "messages": [
                    {
                        "role": "user",
                        "content": f"請幫我規劃 {data['courseName']} 的兩天複習方法。",
                    }
                ],
                "context": {
                    "currentDate": data["currentDate"],
                    "selectedCourseName": data["courseName"],
                    "availableCourseNames": [data["courseName"]],
                    "allowedPeriods": ["afternoon", "evening"],
                    "sessionHours": 2,
                },
            }
        )

        package_events = normal_package["environment"]["personalEvents"]
        event_records = package_events["records"]
        privacy_ok = (
            package_events["redactedFields"] == ["title", "location"]
            and all(set(item) == {"id", "date", "start", "end"} for item in event_records)
            and normal_package["provenance"]["credentialsIncluded"] is False
            and normal_package["provenance"]["personalEventTextIncluded"] is False
        )

        cases = [
            _case(
                "main-flow-contract",
                "主要 Agent 流程可完成且 verifier 通過",
                normal["workflow"]["status"] == "completed"
                and normal_package["verifier"]["passed"] is True,
                {
                    "workflowStatus": normal["workflow"]["status"],
                    "planIssueCount": normal_package["verifier"]["planIssueCount"],
                    "scheduledMinutes": normal["plan"]["scheduledMinutes"],
                    "remainingMinutes": normal["plan"]["remainingMinutes"],
                },
            ),
            _case(
                "insufficient-capacity",
                "時間不足時誠實回報 remainingMinutes",
                insufficient["plan"]["remainingMinutes"] > 0
                and insufficient["multiAgent"]["expertReview"]["assessment"] == "insufficient"
                and insufficient["dataPackage"]["verifier"]["passed"] is True,
                {
                    "remainingMinutes": insufficient["plan"]["remainingMinutes"],
                    "assessment": insufficient["multiAgent"]["expertReview"]["assessment"],
                    "verifierPassed": insufficient["dataPackage"]["verifier"]["passed"],
                },
            ),
            _case(
                "integrated-environment",
                "同學 Flask／SQLite 課表與私人行程進入同一環境",
                normal_package["environment"]["weeklyClasses"]["count"]
                == len(data["weeklyClasses"])
                and normal_package["environment"]["personalEvents"]["count"]
                == len(data["personalEvents"])
                and normal_package["provenance"]["integratesClassmateData"] is True,
                {
                    "weeklyClassCount": len(data["weeklyClasses"]),
                    "personalEventCount": len(data["personalEvents"]),
                    "integratesClassmateData": normal_package["provenance"][
                        "integratesClassmateData"
                    ],
                },
            ),
            _case(
                "privacy-boundary",
                "可重用資料包不帶私人行程文字或 credentials",
                privacy_ok,
                {
                    "personalEventRecordCount": len(event_records),
                    "redactedFields": package_events["redactedFields"],
                    "credentialsIncluded": normal_package["provenance"][
                        "credentialsIncluded"
                    ],
                },
            ),
            _case(
                "advisor-confirmation-boundary",
                "同學 AI 學習顧問只產生草稿，不直接寫入排程",
                advisor["boundary"]["writesData"] is False
                and advisor["boundary"]["scheduleRequiresUserAction"] is True
                and advisor["plannerDraft"] is not None
                and advisor["plannerDraft"]["source"] == "ai-advice-user-confirmed-preview",
                {
                    "writesData": advisor["boundary"]["writesData"],
                    "scheduleRequiresUserAction": advisor["boundary"][
                        "scheduleRequiresUserAction"
                    ],
                    "plannerDraftSource": advisor["plannerDraft"]["source"]
                    if advisor["plannerDraft"]
                    else None,
                },
            ),
        ]
        score = sum(item["score"] for item in cases)

        return {
            "benchmark": {
                "name": "NUTN Smart Study Agent Benchmark",
                "version": self.version,
                "score": score,
                "maxScore": 100,
                "passedCases": sum(1 for item in cases if item["passed"]),
                "totalCases": len(cases),
            },
            "taskDefinition": {
                "problem": "在目前課表與私人行程環境中產生可核對的讀書規劃，並維持顧問不直接寫入的安全邊界。",
                "environment": _safe_environment(data),
                "verification": "deterministic programmatic graders",
            },
            "evaluationProtocol": {
                "attemptsPerCase": 1,
                "networkAccess": False,
                "writeAccess": False,
                "provider": "offline-injected contract providers",
                "inputDigest": _input_digest(data),
                "graderTypes": [
                    "unit/state checks",
                    "trajectory/status checks",
                    "boundary checks",
                ],
                "exclusions": [
                    "live OpenAI model quality",
                    "human preference quality",
                    "LLM-as-a-judge subjective quality",
                ],
            },
            "cases": cases,
            "trustworthyScore": {
                "fair": True,
                "reproducible": True,
                "transparent": True,
                "honest": True,
                "note": "離線 contract benchmark 不宣稱 live-model 分數，也不挑選最好一次。",
            },
            "goodBenchmarkChecklist": {
                "natural": "uses-current-integrated-app-data",
                "easyToRun": "single-api-call",
                "easyToVerify": "deterministic-graders",
                "interpretable": "case-level-evidence",
                "challenging": "limited-v1",
                "discriminative": "limited-single-system",
                "durable": "partial-versioned-demo-environment",
            },
        }


@routes.post("/run")
def run_study_benchmark():
    try:
        return jsonify(StudyBenchmarkService().run(request.get_json(silent=True))), 200
    except (ValueError, TypeError, KeyError) as error:
        return (
            jsonify(
                {
                    "error": str(error),
                    "code": "BENCHMARK_INPUT_INVALID",
                }
            ),
            422,
        )
