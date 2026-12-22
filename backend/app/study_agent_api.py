"""OpenAI-backed tool loop for the study-planning demo."""

from __future__ import annotations

import os
import re
from datetime import date, datetime, timedelta
from typing import Any, Callable
from uuid import uuid4

from flask import current_app, jsonify, request
from flask_smorest import Blueprint

from .study_agent_contract import TOOL_NAME, StudyAgentProviderError
from .study_agent_openai import (
    DEFAULT_OPENAI_MODEL,
    EXPERT_CONTEXT_BASELINE,
    EXPERT_CONTEXT_CANDIDATE,
    OpenAIResponsesClient,
)
from .study_safety import inspect_untrusted_context
from .planner_core import study_end_date


routes = Blueprint(
    "study-agent",
    __name__,
    url_prefix="/api/v1/study-agent",
    description="使用後端模型供應者呼叫唯讀學習規劃工具的流程",
)

PERIODS = {
    "morning": (8 * 60, 12 * 60),
    "afternoon": (13 * 60, 18 * 60),
    "evening": (18 * 60, 22 * 60),
}
TIME_RE = re.compile(r"^(?:[01]\d|2[0-3]):[0-5]\d$")
REQUEST_FIELDS = {
    "startDate",
    "examDate",
    "hours",
    "sessionHours",
    "allowedPeriods",
    "courseName",
    "weeklyClasses",
    "personalEvents",
}
CLASS_REQUIRED_FIELDS = {"id", "title", "weekday", "start", "end", "location"}
EVENT_REQUIRED_FIELDS = {"id", "title", "date", "start", "end"}
EVENT_ALLOWED_FIELDS = EVENT_REQUIRED_FIELDS | {"location"}
SOURCE_IDS = {
    "planner-rule",
    "weekly-classes-backend-sqlite",
    "planner-backend-sqlite",
}


class StudyAgentError(RuntimeError):
    def __init__(
        self,
        code: str,
        message: str,
        status: int,
        *,
        workflow: dict[str, Any] | None = None,
        issues: list[dict[str, str]] | None = None,
    ) -> None:
        super().__init__(message)
        self.code = code
        self.status = status
        self.workflow = workflow
        self.issues = issues or []


def _iso_date(value: Any, field: str) -> str:
    if not isinstance(value, str):
        raise ValueError(f"{field} 必須是 YYYY-MM-DD 日期字串。")
    parsed = date.fromisoformat(value)
    if parsed.isoformat() != value:
        raise ValueError(f"{field} 必須是 YYYY-MM-DD。")
    return value


def _number(value: Any, minimum: float, maximum: float, field: str) -> float:
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise ValueError(f"{field} 必須是數字。")
    number = float(value)
    if not minimum <= number <= maximum:
        raise ValueError(f"{field} 超出允許範圍。")
    return number


def normalize_request(payload: Any) -> dict[str, Any]:
    if not isinstance(payload, dict):
        raise ValueError("Request body 必須是 JSON object。")
    if not REQUEST_FIELDS <= payload.keys() <= REQUEST_FIELDS | {"finishBy", "startTime", "dailyLimitMinutes"}:
        raise ValueError("Request body 欄位不完整或包含未允許欄位。")
    start_date = _iso_date(payload["startDate"], "startDate")
    start_time = payload.get("startTime")
    if start_time is not None and (not isinstance(start_time, str) or not TIME_RE.fullmatch(start_time)):
        raise ValueError("startTime 必須是 HH:mm。")
    exam_date = None if payload["examDate"] is None else _iso_date(payload["examDate"], "examDate")
    finish_by = None if payload.get("finishBy") is None else _iso_date(payload["finishBy"], "finishBy")
    try:
        end = study_end_date(exam_date, finish_by)
    except OverflowError as error:
        raise ValueError("讀完期限超出日期範圍。") from error
    if end <= date.fromisoformat(start_date):
        raise ValueError("讀完期限要在起始日當天或之後，考試日期要晚於起始日。")
    limit = payload.get("dailyLimitMinutes")
    if limit is not None and (type(limit) is not int or not 1 <= limit <= 1440):
        raise ValueError("dailyLimitMinutes 須為 1 至 1440 的整數。")
    hours = _number(payload["hours"], 0.5, 100, "hours")
    session_hours = _number(payload["sessionHours"], 0.5, 4, "sessionHours")
    periods = payload["allowedPeriods"]
    if (
        not isinstance(periods, list)
        or not periods
        or len(periods) != len(set(periods))
        or any(period not in PERIODS for period in periods)
    ):
        raise ValueError("allowedPeriods 必須是未重複的合法時段陣列。")
    course_name = payload["courseName"]
    if not isinstance(course_name, str) or not course_name.strip() or len(course_name) > 120:
        raise ValueError("courseName 必須是 1 至 120 字元。")
    weekly_classes = payload["weeklyClasses"]
    if not isinstance(weekly_classes, list) or len(weekly_classes) > 200:
        raise ValueError("weeklyClasses 必須是最多 200 筆的陣列。")
    normalized_classes = []
    for index, item in enumerate(weekly_classes):
        if not isinstance(item, dict):
            raise ValueError(f"weeklyClasses[{index}] 必須是 object。")
        if set(item) != CLASS_REQUIRED_FIELDS:
            raise ValueError(f"weeklyClasses[{index}] 欄位不合法。")
        for field in ("id", "title"):
            if not isinstance(item[field], str) or not item[field].strip():
                raise ValueError(f"weeklyClasses[{index}].{field} 不可為空。")
        weekday = item["weekday"]
        if isinstance(weekday, bool) or not isinstance(weekday, int) or not 0 <= weekday <= 6:
            raise ValueError(f"weeklyClasses[{index}].weekday 必須介於 0 至 6。")
        start, end = item["start"], item["end"]
        if not isinstance(start, str) or not TIME_RE.fullmatch(start):
            raise ValueError(f"weeklyClasses[{index}].start 格式錯誤。")
        if not isinstance(end, str) or not TIME_RE.fullmatch(end) or end <= start:
            raise ValueError(f"weeklyClasses[{index}].end 必須晚於 start。")
        location = item["location"]
        if not isinstance(location, str) or len(location) > 200:
            raise ValueError(f"weeklyClasses[{index}].location 不合法。")
        normalized_classes.append(
            {
                "id": item["id"],
                "title": item["title"],
                "weekday": weekday,
                "start": start,
                "end": end,
                "location": location,
            }
        )
    events = payload["personalEvents"]
    if not isinstance(events, list) or len(events) > 200:
        raise ValueError("personalEvents 必須是最多 200 筆的陣列。")
    normalized_events = []
    for index, item in enumerate(events):
        if not isinstance(item, dict):
            raise ValueError(f"personalEvents[{index}] 必須是 object。")
        if not EVENT_REQUIRED_FIELDS <= set(item) <= EVENT_ALLOWED_FIELDS:
            raise ValueError(f"personalEvents[{index}] 欄位不合法。")
        for field in ("id", "title"):
            if not isinstance(item[field], str) or not item[field].strip():
                raise ValueError(f"personalEvents[{index}].{field} 不可為空。")
        event_date = _iso_date(item["date"], f"personalEvents[{index}].date")
        start, end = item["start"], item["end"]
        if not isinstance(start, str) or not TIME_RE.fullmatch(start):
            raise ValueError(f"personalEvents[{index}].start 格式錯誤。")
        if not isinstance(end, str) or not TIME_RE.fullmatch(end) or end <= start:
            raise ValueError(f"personalEvents[{index}].end 必須晚於 start。")
        location = item.get("location", "")
        if not isinstance(location, str) or len(location) > 200:
            raise ValueError(f"personalEvents[{index}].location 不合法。")
        normalized_events.append(
            {
                "id": item["id"],
                "title": item["title"],
                "date": event_date,
                "start": start,
                "end": end,
                "location": location,
            }
        )
    return {
        "startDate": start_date,
        **({"dailyLimitMinutes": limit} if limit is not None else {}),
        **({"startTime": start_time} if start_time else {}),
        "examDate": exam_date,
        **({"finishBy": finish_by} if finish_by else {}),
        "hours": int(hours) if hours.is_integer() else hours,
        "sessionHours": int(session_hours) if session_hours.is_integer() else session_hours,
        "allowedPeriods": list(periods),
        "courseName": course_name.strip(),
        "weeklyClasses": normalized_classes,
        "personalEvents": normalized_events,
    }


def _model_schedule_context(data):
    """Keep scheduling constraints while removing calendar labels before model calls."""
    model_data = dict(data)
    for field, prefix in (("weeklyClasses", "class"), ("personalEvents", "event")):
        model_data[field] = [
            dict(row, id=f"{prefix}-{index}", title="已占用", location="")
            for index, row in enumerate(data[field], start=1)
        ]
    return model_data


def _minutes(value: str) -> int:
    hour, minute = (int(part) for part in value.split(":"))
    return hour * 60 + minute


def _time(value: int) -> str:
    return f"{value // 60:02d}:{value % 60:02d}"


def _overlaps(left: dict[str, Any], right: dict[str, Any]) -> bool:
    return (
        left["date"] == right["date"]
        and _minutes(left["start"]) < _minutes(right["end"])
        and _minutes(right["start"]) < _minutes(left["end"])
    )


def _dates(start: str, end: str) -> list[str]:
    current, final = date.fromisoformat(start), date.fromisoformat(end)
    result = []
    while current < final and len(result) < 60:
        result.append(current.isoformat())
        current += timedelta(days=1)
    return result


def _occupied_on(
    day: str,
    weekly_classes: list[dict[str, Any]],
    personal_events: list[dict[str, Any]],
    sessions: list[dict[str, Any]],
) -> list[dict[str, Any]]:
    parsed = date.fromisoformat(day)
    javascript_weekday = (parsed.weekday() + 1) % 7
    classes = [
        {**item, "date": day}
        for item in weekly_classes
        if item["weekday"] == javascript_weekday
    ]
    return [
        *classes,
        *(item for item in personal_events if item["date"] == day),
        *(item for item in sessions if item["date"] == day),
    ]


def get_validated_study_plan(payload: dict[str, Any]) -> dict[str, Any]:
    """Deterministic read-only tool matching the existing React planner."""

    data = normalize_request(payload)
    target = round(data["hours"] * 60)
    usual = round(data["sessionHours"] * 60)
    sessions: list[dict[str, Any]] = []
    remaining = target
    limit = data.get("dailyLimitMinutes")
    daily = {}
    found_slot = True
    days = _dates(data["startDate"], study_end_date(data["examDate"], data.get("finishBy")).isoformat())
    first_minute = _minutes(data.get("startTime", "00:00"))
    latest_end = ""
    while remaining > 0 and found_slot:
        found_slot = False
        for day in days:
            if remaining <= 0:
                break
            used = daily.get(day, 0)
            duration = min(usual, remaining, limit - used) if limit else min(usual, remaining)
            if duration <= 0:
                continue
            occupied = _occupied_on(
                day,
                data["weeklyClasses"],
                data["personalEvents"],
                sessions,
            )
            selected = None
            for period in data["allowedPeriods"]:
                lower, upper = PERIODS[period]
                for start in range(lower, upper - duration + 1, 30):
                    if day == data["startDate"] and start < first_minute:
                        continue
                    candidate = {
                        "date": day,
                        "start": _time(start),
                        "end": _time(start + duration),
                    }
                    if not limit and duration < usual and f"{day}T{candidate['start']}" < latest_end:
                        continue
                    if all(not _overlaps(candidate, event) for event in occupied):
                        selected = candidate
                        break
                if selected:
                    break
            if selected:
                latest_end = max(latest_end, f"{day}T{selected['end']}")
                sessions.append(
                    {
                        **selected,
                        "id": f"study-{day}-{selected['start']}",
                        "title": f"{data['courseName']}複習",
                        "location": "自行安排",
                        "tone": "amber",
                    }
                )
                daily[day] = used + duration
                remaining -= duration
                found_slot = True
    result = {
        "sessions": sessions,
        "scheduledMinutes": target - remaining,
        "remainingMinutes": remaining,
    }
    issues = verify_plan(data, result)
    if issues:
        raise ValueError("；".join(issues))
    return result


def verify_plan(request_data: dict[str, Any], plan: dict[str, Any]) -> list[str]:
    issues = []
    sessions = plan.get("sessions") if isinstance(plan, dict) else None
    if not isinstance(sessions, list):
        return ["排程結果缺少 sessions。"]
    total = 0
    daily = {}
    ids = set()
    accepted: list[dict[str, Any]] = []
    end_date = study_end_date(request_data["examDate"], request_data.get("finishBy")).isoformat()
    for item in sessions:
        if not isinstance(item, dict) or not {
            "id",
            "date",
            "start",
            "end",
        } <= set(item):
            issues.append("複習時段缺少必要欄位。")
            continue
        if item["id"] in ids:
            issues.append("複習時段 ID 重複。")
        ids.add(item["id"])
        if not request_data["startDate"] <= item["date"] < end_date:
            issues.append("複習時段超出日期範圍。")
        if item["date"] == request_data["startDate"] and item["start"] < (request_data.get("startTime") or "00:00"):
            issues.append("複習時段早於可開始時間。")
        duration = _minutes(item["end"]) - _minutes(item["start"])
        if duration <= 0:
            issues.append("複習時段長度錯誤。")
            continue
        allowed = any(
            _minutes(item["start"]) >= PERIODS[period][0]
            and _minutes(item["end"]) <= PERIODS[period][1]
            for period in request_data["allowedPeriods"]
        )
        if not allowed:
            issues.append("複習時段不在允許範圍。")
        occupied = _occupied_on(
            item["date"],
            request_data["weeklyClasses"],
            request_data["personalEvents"],
            accepted,
        )
        if any(_overlaps(item, event) for event in occupied):
            issues.append("複習時段與既有行程重疊。")
        total += duration
        daily[item["date"]] = daily.get(item["date"], 0) + duration
        if request_data.get("dailyLimitMinutes") and daily[item["date"]] > request_data["dailyLimitMinutes"]:
            issues.append("複習時段超過每日上限。")
        accepted.append(item)
    target = round(request_data["hours"] * 60)
    if plan.get("scheduledMinutes") != total:
        issues.append("scheduledMinutes 與時段加總不一致。")
    if total + plan.get("remainingMinutes", -1) != target:
        issues.append("已安排與尚缺分鐘數不等於目標。")
    return issues


def _validate_explanation(value: Any, remaining: int) -> dict[str, Any]:
    if not isinstance(value, dict) or set(value) != {
        "summary",
        "warnings",
        "citations",
        "refused",
    }:
        raise ValueError("模型 structured output 欄位不完整。")
    summary = value["summary"]
    warnings = value["warnings"]
    citations = value["citations"]
    if not isinstance(summary, str) or not summary.strip() or len(summary) > 600:
        raise ValueError("模型 summary 不合法。")
    if (
        not isinstance(warnings, list)
        or len(warnings) > 3
        or any(not isinstance(item, str) or not item.strip() for item in warnings)
    ):
        raise ValueError("模型 warnings 不合法。")
    if (
        not isinstance(citations, list)
        or not citations
        or any(item not in SOURCE_IDS for item in citations)
    ):
        raise ValueError("模型 citations 不合法。")
    if value["refused"] is not False:
        raise ValueError("模型拒絕已驗證的唯讀排程。")
    if remaining == 0:
        warnings = []
    elif not warnings:
        warnings = [f"尚缺 {remaining} 分鐘，請增加可安排時段。"]
    return {
        "summary": summary.strip(),
        "warnings": warnings,
        "citations": citations,
        "refused": False,
    }



def _build_expert_packet(
    request_data: dict[str, Any],
    plan: dict[str, Any],
) -> dict[str, Any]:
    """Share only the fields needed by the bounded study-load expert."""

    return {
        "task": {
            "courseName": request_data["courseName"],
            "startDate": request_data["startDate"],
            "examDate": request_data["examDate"],
            **({"finishBy": request_data["finishBy"]} if request_data.get("finishBy") else {}),
            **({"dailyLimitMinutes": request_data["dailyLimitMinutes"]} if request_data.get("dailyLimitMinutes") else {}),
            "hours": request_data["hours"],
            "sessionHours": request_data["sessionHours"],
            "allowedPeriods": request_data["allowedPeriods"],
        },
        "plan": {
            "sessions": [
                {
                    "date": session["date"],
                    "start": session["start"],
                    "end": session["end"],
                }
                for session in plan["sessions"]
            ],
            "scheduledMinutes": plan["scheduledMinutes"],
            "remainingMinutes": plan["remainingMinutes"],
        },
        "deterministicChecks": {
            "issueCount": len(verify_plan(request_data, plan)),
            "source": "planner-rule",
        },
    }


def _validate_expert_review(
    value: Any,
    plan: dict[str, Any],
) -> dict[str, Any]:
    if not isinstance(value, dict) or set(value) != {
        "assessment",
        "summary",
        "recommendations",
        "citations",
    }:
        raise ValueError("專家輸出欄位不完整。")

    assessment = value["assessment"]
    summary = value["summary"]
    recommendations = value["recommendations"]
    citations = value["citations"]

    if assessment not in {"balanced", "concentrated", "insufficient"}:
        raise ValueError("專家 assessment 不合法。")
    if not isinstance(summary, str) or not summary.strip() or len(summary) > 400:
        raise ValueError("專家 summary 不合法。")
    if (
        not isinstance(recommendations, list)
        or len(recommendations) > 3
        or any(not isinstance(item, str) or not item.strip() for item in recommendations)
    ):
        raise ValueError("專家 recommendations 不合法。")
    if (
        not isinstance(citations, list)
        or not citations
        or any(item not in {"planner-rule", "study-load-review"} for item in citations)
    ):
        raise ValueError("專家 citations 不合法。")
    if plan["remainingMinutes"] > 0 and assessment != "insufficient":
        raise ValueError("仍有未排分鐘時，專家必須標示 insufficient。")
    if plan["remainingMinutes"] == 0 and assessment == "insufficient":
        raise ValueError("已排滿時，專家不可標示 insufficient。")
    expected = _expected_expert_assessment(plan)
    if assessment != expected:
        raise ValueError(
            f"專家 assessment={assessment}，但固定評估規則預期 {expected}。"
        )

    return {
        "assessment": assessment,
        "summary": summary.strip(),
        "recommendations": recommendations,
        "citations": citations,
    }


def _expected_expert_assessment(plan: dict[str, Any]) -> str:
    remaining = int(plan.get("remainingMinutes", 0))
    if remaining > 0:
        return "insufficient"

    sessions = plan.get("sessions", [])
    scheduled = int(plan.get("scheduledMinutes", 0))
    if scheduled <= 0 or not sessions:
        return "balanced"

    daily_minutes: dict[str, int] = {}
    for session in sessions:
        duration = _minutes(session["end"]) - _minutes(session["start"])
        daily_minutes[session["date"]] = daily_minutes.get(session["date"], 0) + duration
    max_daily = max(daily_minutes.values(), default=0)
    return "concentrated" if max_daily * 3 >= scheduled * 2 else "balanced"


def _evaluate_expert_output(
    value: Any,
    plan: dict[str, Any],
) -> dict[str, Any]:
    expected = _expected_expert_assessment(plan)
    try:
        validated = _validate_expert_review(value, plan)
    except (ValueError, TypeError, KeyError) as error:
        actual = value.get("assessment") if isinstance(value, dict) else None
        return {
            "pass": False,
            "expectedAssessment": expected,
            "actualAssessment": actual,
            "error": str(error),
        }
    return {
        "pass": True,
        "expectedAssessment": expected,
        "actualAssessment": validated["assessment"],
        "error": None,
    }

def _stage(identifier: str, label: str, status: str, **evidence: Any) -> dict[str, Any]:
    return {"id": identifier, "label": label, "status": status, "evidence": evidence}


def _trajectory_actor(stage_id: str) -> str:
    if stage_id in {"model-tool-call", "integrate-expert-review", "return-tool-result"}:
        return "study-coordinator"
    if stage_id == "delegate-study-load-expert":
        return "study-load-reviewer"
    if stage_id in {"validate-request", "validate-tool-args", "execute-tool"}:
        return "trusted-program"
    return "system"


def _build_agent_data_package(
    request_data: dict[str, Any],
    plan: dict[str, Any],
    workflow: dict[str, Any],
    expert_review: dict[str, Any],
) -> dict[str, Any]:
    """Create a sanitized Week 10 task/environment/trajectory/verifier package."""

    plan_issues = verify_plan(request_data, plan)
    expected_assessment = _expected_expert_assessment(plan)
    actual_assessment = expert_review.get("assessment")
    verifier_pass = not plan_issues and actual_assessment == expected_assessment

    weekly_classes = [
        {
            "id": item["id"],
            "title": item["title"],
            "weekday": item["weekday"],
            "start": item["start"],
            "end": item["end"],
        }
        for item in request_data["weeklyClasses"]
    ]
    personal_events = [
        {
            "id": item["id"],
            "date": item["date"],
            "start": item["start"],
            "end": item["end"],
        }
        for item in request_data["personalEvents"]
    ]
    trajectory = [
        {
            "step": index + 1,
            "actor": _trajectory_actor(stage["id"]),
            "action": stage["id"],
            "status": stage["status"],
        }
        for index, stage in enumerate(workflow["stages"])
    ]

    return {
        "schemaVersion": "week10-agent-data-v1",
        "packageId": f"week10-data-{workflow['runId']}",
        "task": {
            "courseName": request_data["courseName"],
            "startDate": request_data["startDate"],
            "examDate": request_data["examDate"],
            **({"finishBy": request_data["finishBy"]} if request_data.get("finishBy") else {}),
            "targetMinutes": round(float(request_data["hours"]) * 60),
            "sessionMinutes": round(float(request_data["sessionHours"]) * 60),
            "allowedPeriods": list(request_data["allowedPeriods"]),
        },
        "environment": {
            "weeklyClasses": {
                "source": "flask-sqlite:academic-timetable",
                "count": len(weekly_classes),
                "records": weekly_classes,
            },
            "personalEvents": {
                "source": "flask-sqlite:personal-events",
                "count": len(personal_events),
                "records": personal_events,
                "redactedFields": ["title", "location"],
            },
            "planner": {
                "source": "deterministic:get_validated_study_plan",
                "sessionCount": len(plan["sessions"]),
            },
        },
        "trajectory": {
            "source": "runtime-workflow-trace",
            "stepCount": len(trajectory),
            "steps": trajectory,
            "modelWeightsChanged": False,
        },
        "verifier": {
            "source": "deterministic:verify_plan+study-load-rubric",
            "planIssueCount": len(plan_issues),
            "planIssues": plan_issues,
            "scheduledMinutes": plan["scheduledMinutes"],
            "remainingMinutes": plan["remainingMinutes"],
            "expectedAssessment": expected_assessment,
            "actualAssessment": actual_assessment,
            "passed": verifier_pass,
        },
        "provenance": {
            "integratesClassmateData": True,
            "sources": [
                "Flask/SQLite academic timetable",
                "Flask/SQLite personal events",
                "deterministic study planner",
                "Week 08 multi-agent trace",
                "Week 09 expert context",
            ],
            "credentialsIncluded": False,
            "personalEventTextIncluded": False,
        },
    }


class StudyAgentService:
    def __init__(
        self,
        *,
        provider_factory: Callable[[], Any] | None = None,
        tool: Callable[[dict[str, Any]], dict[str, Any]] = get_validated_study_plan,
    ) -> None:
        self.provider_factory = provider_factory or _create_provider
        self.tool = tool

    def run(self, payload: Any) -> dict[str, Any]:
        workflow = {
            "name": "study-plan-context-optimized-multi-agent",
            "version": EXPERT_CONTEXT_CANDIDATE,
            "runId": f"week09-{uuid4()}",
            "status": "running",
            "stopReason": None,
            "stages": [],
        }
        try:
            normalized = normalize_request(payload)
        except (ValueError, TypeError) as error:
            workflow["stages"].append(
                _stage("validate-request", "需求驗證", "rejected", downstreamCalls=0)
            )
            workflow.update(status="stopped", stopReason="INVALID_REQUEST")
            raise StudyAgentError(
                "INVALID_REQUEST",
                str(error),
                422,
                workflow=workflow,
            ) from error
        workflow["stages"].append(
            _stage(
                "validate-request",
                "需求驗證",
                "completed",
                fieldCount=len(normalized),
                weeklyClassCount=len(normalized["weeklyClasses"]),
                personalEventCount=len(normalized["personalEvents"]),
            )
        )

        provider = self.provider_factory()
        provider_name = getattr(provider, "provider_name", "OpenAI Responses API")
        authentication = getattr(provider, "authentication", "Server-side API key")
        framework = getattr(provider, "framework", "OpenAI Responses API")
        model_data = _model_schedule_context(normalized)
        function_call, history, selection_meta = provider.choose_tool(model_data)
        if function_call.get("name") != TOOL_NAME:
            workflow["stages"].append(
                _stage("model-tool-call", "模型工具選擇", "rejected", toolCalls=1)
            )
            workflow.update(status="stopped", stopReason="UNEXPECTED_TOOL")
            raise StudyAgentError(
                "UNEXPECTED_TOOL",
                "模型選擇了未允許的工具。",
                502,
                workflow=workflow,
            )
        workflow["stages"].append(
            _stage(
                "model-tool-call",
                "模型工具選擇",
                "completed",
                tool=TOOL_NAME,
                provider=provider_name,
                authentication=authentication,
                model=provider.config.model,
            )
        )
        try:
            model_args = normalize_request(function_call.get("args"))
        except (ValueError, TypeError) as error:
            workflow["stages"].append(
                _stage("validate-tool-args", "工具參數驗證", "rejected", toolCalls=0)
            )
            workflow.update(status="stopped", stopReason="INVALID_TOOL_ARGUMENTS")
            raise StudyAgentError(
                "INVALID_TOOL_ARGUMENTS",
                str(error),
                422,
                workflow=workflow,
            ) from error
        if model_args != model_data:
            workflow["stages"].append(
                _stage("validate-tool-args", "工具參數驗證", "rejected", toolCalls=0)
            )
            workflow.update(status="stopped", stopReason="TOOL_ARGUMENT_MISMATCH")
            raise StudyAgentError(
                "TOOL_ARGUMENT_MISMATCH",
                "模型工具參數與使用者已驗證需求不一致。",
                409,
                workflow=workflow,
            )
        workflow["stages"].append(
            _stage(
                "validate-tool-args",
                "工具參數驗證",
                "completed",
                issueCount=0,
                confirmationRequired=False,
                confirmationReason="read-only preview",
            )
        )

        plan = self.tool(normalized)
        workflow["stages"].append(
            _stage(
                "execute-tool",
                "執行確定性排程工具",
                "completed",
                tool=TOOL_NAME,
                sessionCount=len(plan["sessions"]),
                scheduledMinutes=plan["scheduledMinutes"],
                remainingMinutes=plan["remainingMinutes"],
            )
        )

        expert_packet = _build_expert_packet(normalized, plan)
        try:
            raw_expert_review, expert_meta = provider.review_plan(
                expert_packet,
                context_variant=EXPERT_CONTEXT_CANDIDATE,
            )
            expert_review = _validate_expert_review(raw_expert_review, plan)
        except StudyAgentProviderError as error:
            workflow["stages"].append(
                _stage(
                    "delegate-study-load-expert",
                    "委派讀書負荷專家",
                    "failed",
                    role="study-load-reviewer",
                    toolCalls=0,
                )
            )
            workflow.update(status="stopped", stopReason="EXPERT_AGENT_FAILED")
            raise StudyAgentError(
                "EXPERT_AGENT_FAILED",
                "讀書負荷專家無法完成檢查；原本規則排程仍可使用。",
                502,
                workflow=workflow,
            ) from error
        except (ValueError, TypeError, KeyError) as error:
            workflow["stages"].append(
                _stage(
                    "delegate-study-load-expert",
                    "委派讀書負荷專家",
                    "rejected",
                    role="study-load-reviewer",
                    toolCalls=0,
                )
            )
            workflow.update(status="stopped", stopReason="EXPERT_OUTPUT_INVALID")
            raise StudyAgentError(
                "EXPERT_OUTPUT_INVALID",
                str(error),
                502,
                workflow=workflow,
            ) from error

        workflow["stages"].append(
            _stage(
                "delegate-study-load-expert",
                "委派讀書負荷專家",
                "completed",
                role="study-load-reviewer",
                sharedFields=[
                    "courseName",
                    "dateRange",
                    "hours",
                    "sessionHours",
                    "allowedPeriods",
                    "sanitizedSessions",
                    "remainingMinutes",
                ],
                toolCalls=0,
                assessment=expert_review["assessment"],
                contextVersion=EXPERT_CONTEXT_CANDIDATE,
            )
        )

        raw_explanation, summary_meta = provider.summarize(
            history,
            plan,
            expert_review,
        )
        explanation = _validate_explanation(raw_explanation, plan["remainingMinutes"])
        workflow["stages"].append(
            _stage(
                "integrate-expert-review",
                "Coordinator 整合專家回報",
                "completed",
                caller="study-coordinator",
                returnedBy="study-load-reviewer",
                recommendationCount=len(expert_review["recommendations"]),
            )
        )
        workflow["stages"].append(
            _stage(
                "return-tool-result",
                "工具結果回送模型",
                "completed",
                functionResponseCount=1,
                citationCount=len(explanation["citations"]),
            )
        )
        workflow.update(status="completed", stopReason=None)
        return {
            "plan": plan,
            "agent": {
                **explanation,
                "framework": framework,
                "tool": TOOL_NAME,
                "model": provider.config.model,
                "usage": {
                    "toolSelection": selection_meta.get("usage", {}),
                    "expertReview": expert_meta.get("usage", {}),
                    "finalSummary": summary_meta.get("usage", {}),
                },
            },
            "multiAgent": {
                "route": "A",
                "pattern": "bounded-specialist",
                "status": "completed",
                "owner": "study-coordinator",
                "roles": [
                    {
                        "id": "study-coordinator",
                        "label": "Study Coordinator",
                        "control": "caller-retains-control",
                        "tools": [TOOL_NAME],
                    },
                    {
                        "id": "study-load-reviewer",
                        "label": "Study Load Review Expert",
                        "control": "returns-to-caller",
                        "tools": [],
                        "writeAccess": False,
                    },
                ],
                "events": [
                    {
                        "from": "study-coordinator",
                        "to": "study-load-reviewer",
                        "type": "delegate",
                        "status": "completed",
                    },
                    {
                        "from": "study-load-reviewer",
                        "to": "study-coordinator",
                        "type": "return",
                        "status": "completed",
                        "assessment": expert_review["assessment"],
                    },
                ],
                "expertReview": expert_review,
                "sharedContext": {
                    "personalEventDetailsShared": False,
                    "databaseWriteAccess": False,
                    "packetVersion": "week08-a-v1",
                },
            },
            "comparison": {
                "rulePreserved": True,
                "scheduledMinutes": plan["scheduledMinutes"],
                "remainingMinutes": plan["remainingMinutes"],
                "sessionCount": len(plan["sessions"]),
                "agentCount": 2,
            },
            "optimization": {
                "week": 9,
                "method": "few-shot prompting",
                "target": "Study Load Review Expert context",
                "baselineContextVersion": EXPERT_CONTEXT_BASELINE,
                "candidateContextVersion": EXPERT_CONTEXT_CANDIDATE,
                "metric": "assessment exact match against deterministic rubric",
                "expectedAssessment": _expected_expert_assessment(plan),
            },
            "dataPackage": _build_agent_data_package(
                normalized,
                plan,
                workflow,
                expert_review,
            ),
            "workflow": workflow,
        }

    def compare_context(self, payload: Any) -> dict[str, Any]:
        try:
            normalized = normalize_request(payload)
        except (ValueError, TypeError) as error:
            raise StudyAgentError(
                "INVALID_REQUEST",
                str(error),
                422,
            ) from error

        plan = self.tool(normalized)
        expert_packet = _build_expert_packet(normalized, plan)
        provider = self.provider_factory()
        versions = (
            ("baseline", EXPERT_CONTEXT_BASELINE),
            ("candidate", EXPERT_CONTEXT_CANDIDATE),
        )
        outputs: dict[str, Any] = {}
        for label, context_version in versions:
            raw_review, meta = provider.review_plan(
                expert_packet,
                context_variant=context_version,
            )
            outputs[label] = {
                "contextVersion": context_version,
                "output": raw_review,
                "evaluation": _evaluate_expert_output(raw_review, plan),
                "usage": meta.get("usage", {}),
            }

        baseline_pass = outputs["baseline"]["evaluation"]["pass"]
        candidate_pass = outputs["candidate"]["evaluation"]["pass"]
        if not baseline_pass and candidate_pass:
            observation = "Candidate 在固定評估規則下由未通過變為通過。"
        elif baseline_pass and candidate_pass:
            observation = "兩版在這一案例都通過；單一案例尚不足以證明改善。"
        elif baseline_pass and not candidate_pass:
            observation = "Candidate 在這一案例退步，不應採用。"
        else:
            observation = "兩版都未通過，尚未觀察到改善。"

        return {
            "runId": f"week09-compare-{uuid4()}",
            "method": "few-shot prompting",
            "target": "Study Load Review Expert context",
            "sameCase": True,
            "model": provider.config.model,
            "plan": plan,
            "expectedAssessment": _expected_expert_assessment(plan),
            "versions": outputs,
            "observation": observation,
            "sharedContext": {
                "personalEventDetailsSharedWithExpert": False,
                "sameExpertPacket": True,
                "sameDeterministicPlan": True,
            },
        }


def _safety_gate(payload: Any):
    report = inspect_untrusted_context(payload)
    if report["allowed"]:
        return None
    return (
        jsonify(
            {
                "error": "偵測到外部課表或行程文字可能試圖改寫 Agent 指令；已在模型與工具執行前攔截。",
                "code": "UNTRUSTED_CONTEXT_BLOCKED",
                "safety": report,
            }
        ),
        422,
    )


def _service() -> StudyAgentService:
    factory = current_app.config.get("STUDY_AGENT_SERVICE_FACTORY")
    return factory() if factory else StudyAgentService()


def _selected_provider() -> str:
    provider = (os.getenv("STUDY_AGENT_PROVIDER") or "openai").strip().lower()
    if provider != "openai":
        raise StudyAgentProviderError("INVALID_STUDY_AGENT_PROVIDER")
    return provider


def _create_provider() -> Any:
    _selected_provider()
    return OpenAIResponsesClient()


@routes.get("/health")
def health():
    try:
        _selected_provider()
    except StudyAgentProviderError as error:
        return {
            "ok": False,
            "code": error.code,
            "liveChecked": False,
        }, 503
    return {
        "ok": True,
        "provider": "OpenAI Responses API",
        "authentication": "Server-side API key",
        "keyConfigured": bool(os.getenv("OPENAI_API_KEY")),
        "model": (os.getenv("OPENAI_MODEL") or DEFAULT_OPENAI_MODEL).strip(),
        "modelConfigured": True,
        "liveChecked": False,
    }


@routes.post("/context-comparison")
def compare_study_agent_context():
    payload = request.get_json(silent=True)
    blocked = _safety_gate(payload)
    if blocked:
        return blocked
    try:
        result = _service().compare_context(payload)
        return jsonify(result), 200
    except StudyAgentError as error:
        return jsonify({"error": str(error), "code": error.code}), error.status
    except StudyAgentProviderError as error:
        status = 503 if not error.attempted else 502
        return (
            jsonify(
                {
                    "error": "模型供應者尚未可用，無法完成 Week 09 兩版比較。",
                    "code": error.code,
                }
            ),
            status,
        )


@routes.post("/run")
def run_study_agent():
    payload = request.get_json(silent=True)
    safety = inspect_untrusted_context(payload)
    if not safety["allowed"]:
        return (
            jsonify(
                {
                    "error": "偵測到外部課表或行程文字可能試圖改寫 Agent 指令；已在模型與工具執行前攔截。",
                    "code": "UNTRUSTED_CONTEXT_BLOCKED",
                    "safety": safety,
                }
            ),
            422,
        )
    try:
        result = _service().run(payload)
        result["safety"] = safety
        return jsonify(result), 200
    except StudyAgentError as error:
        return (
            jsonify(
                {
                    "error": str(error),
                    "code": error.code,
                    "workflow": error.workflow,
                    **({"issues": error.issues} if error.issues else {}),
                }
            ),
            error.status,
        )
    except StudyAgentProviderError as error:
        status = 503 if not error.attempted else 502
        return (
            jsonify(
                {
                    "error": "模型供應者尚未可用，原本規則排程仍可使用。",
                    "code": error.code,
                }
            ),
            status,
        )
    except (ValueError, TypeError, KeyError):
        current_app.logger.exception("Study agent output validation failed")
        return (
            jsonify(
                {
                    "error": "Agent 結果未通過驗證，原本規則排程仍可使用。",
                    "code": "AGENT_OUTPUT_INVALID",
                }
            ),
            502,
        )
