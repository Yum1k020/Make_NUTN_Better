"""Conversation API for bounded, short-term study advice."""

from __future__ import annotations

import os
import re
from datetime import date, timedelta
from typing import Any, Callable

from flask import current_app, jsonify, request
from flask_smorest import Blueprint
from werkzeug.exceptions import RequestEntityTooLarge

from .study_agent_contract import StudyAgentProviderError
from .study_agent_openai import OpenAIResponsesClient
from .study_material import MAX_FILE_BYTES, MaterialError, extract_material, material_excerpt


routes = Blueprint(
    "study-advisor",
    __name__,
    url_prefix="/api/v1/study-advisor",
    description="使用後端模型提供短期讀書方法；排程與寫入仍交由既有規則流程",
)

REQUEST_FIELDS = {"messages", "context"}
MESSAGE_FIELDS = {"role", "content"}
CONTEXT_FIELDS = {
    "currentDate",
    "selectedCourseName",
    "availableCourseNames",
    "allowedPeriods",
    "sessionHours",
}
STRATEGY_FIELDS = {
    "subject",
    "horizonDays",
    "dailyMinutes",
    "goal",
    "dayPlans",
    "methodTips",
}
DAY_PLAN_FIELDS = {"dayNumber", "focus", "actions", "checkpoint"}
ALLOWED_PERIODS = {"morning", "afternoon", "evening"}


class StudyAdvisorError(RuntimeError):
    def __init__(self, code: str, message: str, status: int) -> None:
        super().__init__(message)
        self.code = code
        self.status = status


def _clean_text(
    value: Any,
    field: str,
    *,
    maximum: int,
    allow_empty: bool = False,
) -> str:
    if not isinstance(value, str):
        raise ValueError(f"{field} 必須是字串。")
    cleaned = value.strip()
    if not allow_empty and not cleaned:
        raise ValueError(f"{field} 不可為空。")
    if len(cleaned) > maximum:
        raise ValueError(f"{field} 超過 {maximum} 字元。")
    return cleaned


def _iso_date(value: Any, field: str) -> str:
    cleaned = _clean_text(value, field, maximum=10)
    parsed = date.fromisoformat(cleaned)
    if parsed.isoformat() != cleaned:
        raise ValueError(f"{field} 必須是 YYYY-MM-DD。")
    return cleaned


def normalize_advisor_request(payload: Any) -> dict[str, Any]:
    """Validate the browser payload before any model call is attempted."""

    if not isinstance(payload, dict) or set(payload) not in (REQUEST_FIELDS, REQUEST_FIELDS | {"material"}):
        raise ValueError("Request body 欄位不完整或包含未允許欄位。")

    messages = payload["messages"]
    if not isinstance(messages, list) or not 1 <= len(messages) <= 12:
        raise ValueError("messages 必須包含 1 至 12 則對話。")
    normalized_messages = []
    total_characters = 0
    for index, message in enumerate(messages):
        if not isinstance(message, dict) or set(message) != MESSAGE_FIELDS:
            raise ValueError(f"messages[{index}] 欄位不合法。")
        role = message["role"]
        if role not in {"user", "assistant"}:
            raise ValueError(f"messages[{index}].role 不合法。")
        content = _clean_text(
            message["content"],
            f"messages[{index}].content",
            maximum=1000,
        )
        total_characters += len(content)
        normalized_messages.append({"role": role, "content": content})
    if normalized_messages[-1]["role"] != "user":
        raise ValueError("最後一則對話必須由使用者提出。")
    if total_characters > 6000:
        raise ValueError("對話內容總長度不可超過 6000 字元。")

    context = payload["context"]
    if not isinstance(context, dict) or set(context) != CONTEXT_FIELDS:
        raise ValueError("context 欄位不完整或包含未允許欄位。")
    current_date = _iso_date(context["currentDate"], "context.currentDate")
    selected_course = _clean_text(
        context["selectedCourseName"],
        "context.selectedCourseName",
        maximum=120,
        allow_empty=True,
    )
    available_courses = context["availableCourseNames"]
    if not isinstance(available_courses, list) or len(available_courses) > 100:
        raise ValueError("context.availableCourseNames 必須是最多 100 筆的陣列。")
    cleaned_courses = [
        _clean_text(item, f"context.availableCourseNames[{index}]", maximum=120)
        for index, item in enumerate(available_courses)
    ]
    if len({item.casefold() for item in cleaned_courses}) != len(cleaned_courses):
        raise ValueError("context.availableCourseNames 不可包含重複課名。")

    periods = context["allowedPeriods"]
    if (
        not isinstance(periods, list)
        or not periods
        or len(periods) != len(set(periods))
        or any(period not in ALLOWED_PERIODS for period in periods)
    ):
        raise ValueError("context.allowedPeriods 必須是未重複的合法時段陣列。")
    session_hours = context["sessionHours"]
    if (
        isinstance(session_hours, bool)
        or not isinstance(session_hours, (int, float))
        or not 0.5 <= float(session_hours) <= 4
    ):
        raise ValueError("context.sessionHours 必須介於 0.5 至 4。")

    normalized = {
        "messages": normalized_messages,
        "context": {
            "currentDate": current_date,
            "selectedCourseName": selected_course,
            "availableCourseNames": cleaned_courses,
            "allowedPeriods": list(periods),
            "sessionHours": float(session_hours),
        },
    }
    if "material" in payload:
        normalized["context"]["material"] = material_excerpt(payload["material"])
    return normalized


def _clean_model_text(value: Any, field: str, *, maximum: int) -> str:
    text = _clean_text(value, field, maximum=maximum)
    # Plain-text advice has no embedded objects for U+FFFC to represent.
    text = re.sub(r"\u200b*\ufffc[\u200b\ufffc]*", "", text).strip()
    if not text:
        raise ValueError(f"{field} 不可為空。")
    return text


def _validate_string_list(
    value: Any,
    field: str,
    *,
    minimum: int,
    maximum: int,
    item_maximum: int,
) -> list[str]:
    if not isinstance(value, list) or not minimum <= len(value) <= maximum:
        raise ValueError(f"{field} 筆數不合法。")
    return [
        _clean_model_text(item, f"{field}[{index}]", maximum=item_maximum)
        for index, item in enumerate(value)
    ]


def validate_advisor_output(value: Any) -> dict[str, Any]:
    """Reject malformed model output before it reaches the browser."""

    if not isinstance(value, dict) or set(value) != {
        "reply",
        "needsClarification",
        "strategy",
    }:
        raise ValueError("模型回覆欄位不完整。")
    reply = _clean_model_text(value["reply"], "reply", maximum=1600)
    needs_clarification = value["needsClarification"]
    if not isinstance(needs_clarification, bool):
        raise ValueError("needsClarification 必須是布林值。")
    strategy = value["strategy"]
    if needs_clarification or strategy is None:
        if strategy is not None:
            raise ValueError("需要澄清時不可同時回傳讀書策略。")
        return {
            "reply": reply,
            "needsClarification": needs_clarification,
            "strategy": None,
        }

    if not isinstance(strategy, dict) or set(strategy) != STRATEGY_FIELDS:
        raise ValueError("strategy 欄位不完整。")
    subject = _clean_model_text(strategy["subject"], "strategy.subject", maximum=120)
    horizon_days = strategy["horizonDays"]
    daily_minutes = strategy["dailyMinutes"]
    if isinstance(horizon_days, bool) or not isinstance(horizon_days, int):
        raise ValueError("strategy.horizonDays 必須是整數。")
    if not 1 <= horizon_days <= 7:
        raise ValueError("strategy.horizonDays 必須介於 1 至 7。")
    if isinstance(daily_minutes, bool) or not isinstance(daily_minutes, int):
        raise ValueError("strategy.dailyMinutes 必須是整數。")
    if not 30 <= daily_minutes <= 480 or daily_minutes % 15:
        raise ValueError("strategy.dailyMinutes 必須是 30 至 480 的 15 分鐘倍數。")

    day_plans = strategy["dayPlans"]
    if not isinstance(day_plans, list) or len(day_plans) != horizon_days:
        raise ValueError("strategy.dayPlans 必須逐日對應規劃天數。")
    normalized_days = []
    for index, day_plan in enumerate(day_plans):
        if not isinstance(day_plan, dict) or set(day_plan) != DAY_PLAN_FIELDS:
            raise ValueError(f"strategy.dayPlans[{index}] 欄位不合法。")
        day_number = day_plan["dayNumber"]
        if isinstance(day_number, bool) or day_number != index + 1:
            raise ValueError("strategy.dayPlans.dayNumber 必須由 1 連續編號。")
        normalized_days.append(
            {
                "dayNumber": day_number,
                "focus": _clean_model_text(
                    day_plan["focus"],
                    f"strategy.dayPlans[{index}].focus",
                    maximum=160,
                ),
                "actions": _validate_string_list(
                    day_plan["actions"],
                    f"strategy.dayPlans[{index}].actions",
                    minimum=1,
                    maximum=4,
                    item_maximum=180,
                ),
                "checkpoint": _clean_model_text(
                    day_plan["checkpoint"],
                    f"strategy.dayPlans[{index}].checkpoint",
                    maximum=180,
                ),
            }
        )

    return {
        "reply": reply,
        "needsClarification": False,
        "strategy": {
            "subject": subject,
            "horizonDays": horizon_days,
            "dailyMinutes": daily_minutes,
            "goal": _clean_model_text(strategy["goal"], "strategy.goal", maximum=300),
            "dayPlans": normalized_days,
            "methodTips": _validate_string_list(
                strategy["methodTips"],
                "strategy.methodTips",
                minimum=1,
                maximum=4,
                item_maximum=180,
            ),
        },
    }


def _planner_draft(
    strategy: dict[str, Any] | None,
    context: dict[str, Any],
) -> dict[str, Any] | None:
    if strategy is None:
        return None
    course_by_name = {
        name.casefold(): name for name in context["availableCourseNames"]
    }
    course_name = course_by_name.get(strategy["subject"].casefold())
    if course_name is None:
        return None
    total_minutes = strategy["horizonDays"] * strategy["dailyMinutes"]
    if total_minutes % 30:
        return None
    hours = total_minutes / 60
    if hours > 100:
        return None
    finish_by = (
        date.fromisoformat(context["currentDate"])
        + timedelta(days=strategy["horizonDays"] - 1)
    ).isoformat()
    return {
        "courseName": course_name,
        "finishBy": finish_by,
        "dailyLimitMinutes": strategy["dailyMinutes"],
        "examDate": None,
        "hours": hours,
        "sessionHours": context["sessionHours"],
        "allowedPeriods": context["allowedPeriods"],
        "source": "ai-advice-user-confirmed-preview",
    }


class StudyAdvisorService:
    def __init__(
        self,
        *,
        provider_factory: Callable[[], Any] | None = None,
    ) -> None:
        self.provider_factory = provider_factory or _create_provider

    def run(self, payload: Any) -> dict[str, Any]:
        try:
            normalized = normalize_advisor_request(payload)
        except (ValueError, TypeError) as error:
            raise StudyAdvisorError("INVALID_REQUEST", str(error), 422) from error

        provider = self.provider_factory()
        raw_output, meta = provider.advise(
            normalized["messages"],
            normalized["context"],
        )
        try:
            output = validate_advisor_output(raw_output)
        except (ValueError, TypeError, KeyError):
            # A readable answer can stand on its own. Never offer a draft from
            # a malformed strategy, even if the model named an enrolled course.
            try:
                output = validate_advisor_output({**raw_output, "strategy": None})
            except (ValueError, TypeError, KeyError) as error:
                raise StudyAdvisorError(
                    "ADVISOR_OUTPUT_INVALID", "AI 未產生可讀取的答覆。", 502,
                ) from error

        return {
            "message": {"role": "assistant", "content": output["reply"]},
            "needsClarification": output["needsClarification"],
            "strategy": output["strategy"],
            "plannerDraft": _planner_draft(output["strategy"], normalized["context"]),
            "agent": {
                "provider": getattr(provider, "provider_name", "OpenAI Responses API"),
                "model": provider.config.model,
                "usage": meta.get("usage", {}),
            },
            "boundary": {
                "personalEventDetailsShared": False,
                "writesData": False,
                "scheduleRequiresUserAction": True,
            },
        }


def _create_provider() -> OpenAIResponsesClient:
    selected = (os.getenv("STUDY_AGENT_PROVIDER") or "openai").strip().lower()
    if selected != "openai":
        raise StudyAgentProviderError("INVALID_STUDY_AGENT_PROVIDER")
    return OpenAIResponsesClient()


def _service() -> StudyAdvisorService:
    factory = current_app.config.get("STUDY_ADVISOR_SERVICE_FACTORY")
    return factory() if factory else StudyAdvisorService()


@routes.post("/material")
def upload_study_material():
    # Other routes keep the application's smaller JSON request limit.
    request.max_content_length = MAX_FILE_BYTES + 64 * 1024
    try:
        files = request.files.getlist("file")
        if len(files) != 1 or set(request.files) != {"file"}:
            raise MaterialError("請一次選擇一份簡報。", 400)
        return jsonify(extract_material(files[0]))
    except RequestEntityTooLarge:
        return jsonify(error="簡報超過 25 MB，請分章上傳。"), 413
    except MaterialError as error:
        return jsonify(error=str(error)), error.status


@routes.post("/chat")
def chat_with_study_advisor():
    try:
        return jsonify(_service().run(request.get_json(silent=True))), 200
    except StudyAdvisorError as error:
        return jsonify({"error": str(error), "code": error.code}), error.status
    except StudyAgentProviderError as error:
        status = 503 if not error.attempted else 502
        return (
            jsonify(
                {
                    "error": "AI 學習顧問目前無法連線；既有修課與規則排程仍可使用。",
                    "code": error.code,
                }
            ),
            status,
        )
