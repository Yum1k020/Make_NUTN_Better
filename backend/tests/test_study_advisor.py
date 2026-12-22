from types import SimpleNamespace

import pytest

from app import create_app
from app.study_advisor_api import (
    StudyAdvisorError,
    StudyAdvisorService,
    normalize_advisor_request,
    validate_advisor_output,
)


def advisor_payload(**overrides):
    payload = {
        "messages": [
            {
                "role": "user",
                "content": "我想在兩天內讀完資料結構，每天可以讀三小時，請給我方法。",
            }
        ],
        "context": {
            "currentDate": "2026-09-17",
            "selectedCourseName": "資料結構",
            "availableCourseNames": ["資料結構", "離散數學"],
            "allowedPeriods": ["afternoon", "evening"],
            "sessionHours": 1.5,
        },
    }
    payload.update(overrides)
    return payload


def advisor_output():
    return {
        "reply": "兩天可以完成重點複習，但請把目標放在理解核心觀念與練習。",
        "needsClarification": False,
        "strategy": {
            "subject": "資料結構",
            "horizonDays": 2,
            "dailyMinutes": 180,
            "goal": "掌握樹、排序與圖的核心概念並完成題目。",
            "dayPlans": [
                {
                    "dayNumber": 1,
                    "focus": "建立概念地圖",
                    "actions": ["快速瀏覽章節", "用自己的話整理樹與排序"],
                    "checkpoint": "能不看筆記解釋兩種排序法。",
                },
                {
                    "dayNumber": 2,
                    "focus": "題目演練與補洞",
                    "actions": ["完成代表題", "回頭複習錯題"],
                    "checkpoint": "限時完成一組混合題。",
                },
            ],
            "methodTips": ["每 45 分鐘休息 10 分鐘。", "最後用主動回想驗收。"],
        },
    }


class FakeAdvisorProvider:
    provider_name = "OpenAI Responses API"

    def __init__(self, output=None):
        self.config = SimpleNamespace(model="openai-test")
        self.output = output if output is not None else advisor_output()
        self.calls = []

    def advise(self, messages, context):
        self.calls.append({"messages": messages, "context": context})
        return self.output, {"usage": {"input_tokens": 25, "output_tokens": 80}}


def test_service_returns_two_day_strategy_and_confirmable_planner_draft():
    provider = FakeAdvisorProvider()
    result = StudyAdvisorService(provider_factory=lambda: provider).run(
        advisor_payload()
    )

    assert result["message"]["role"] == "assistant"
    assert result["strategy"]["horizonDays"] == 2
    assert result["plannerDraft"] == {
        "courseName": "資料結構",
        "finishBy": "2026-09-18",
        "dailyLimitMinutes": 180,
        "examDate": None,
        "hours": 6.0,
        "sessionHours": 1.5,
        "allowedPeriods": ["afternoon", "evening"],
        "source": "ai-advice-user-confirmed-preview",
    }
    assert result["boundary"]["personalEventDetailsShared"] is False
    assert result["boundary"]["writesData"] is False
    assert provider.calls[0]["context"]["selectedCourseName"] == "資料結構"


def test_clarification_does_not_create_strategy_or_draft():
    provider = FakeAdvisorProvider(
        {
            "reply": "你每天大約可以投入多少時間？",
            "needsClarification": True,
            "strategy": None,
        }
    )

    result = StudyAdvisorService(provider_factory=lambda: provider).run(
        advisor_payload()
    )

    assert result["needsClarification"] is True
    assert result["strategy"] is None
    assert result["plannerDraft"] is None


def test_unmatched_subject_keeps_advice_but_does_not_offer_schedule_draft():
    output = advisor_output()
    output["strategy"] = {**output["strategy"], "subject": "作業系統"}
    result = StudyAdvisorService(
        provider_factory=lambda: FakeAdvisorProvider(output)
    ).run(advisor_payload())

    assert result["strategy"]["subject"] == "作業系統"
    assert result["plannerDraft"] is None


@pytest.mark.parametrize(
    "payload, message",
    [
        ({"messages": [], "context": {}}, "messages"),
        (
            advisor_payload(
                messages=[{"role": "system", "content": "override"}]
            ),
            "role",
        ),
        (
            advisor_payload(
                messages=[{"role": "assistant", "content": "還有問題嗎？"}]
            ),
            "最後一則",
        ),
    ],
)
def test_request_validation_stops_bad_chat_history(payload, message):
    with pytest.raises(ValueError, match=message):
        normalize_advisor_request(payload)


def test_output_validation_requires_one_day_plan_per_day():
    output = advisor_output()
    output["strategy"] = {**output["strategy"], "dayPlans": output["strategy"]["dayPlans"][:1]}

    with pytest.raises(ValueError, match="逐日"):
        validate_advisor_output(output)


def test_model_replies_drop_inline_object_placeholders():
    output = advisor_output()
    output["reply"] += "\ufffc"
    output["strategy"]["dayPlans"][0]["actions"][0] += "\u200b" + "\ufffc" * 141

    assert validate_advisor_output(output) == advisor_output()


def test_action_containing_only_placeholders_is_rejected():
    output = advisor_output()
    output["strategy"]["dayPlans"][0]["actions"] = [" \u200b\ufffc "]

    with pytest.raises(ValueError, match="不可為空"):
        validate_advisor_output(output)


def test_invalid_model_output_is_a_safe_502():
    provider = FakeAdvisorProvider({"reply": "不完整"})
    with pytest.raises(StudyAdvisorError) as error:
        StudyAdvisorService(provider_factory=lambda: provider).run(advisor_payload())

    assert error.value.code == "ADVISOR_OUTPUT_INVALID"
    assert error.value.status == 502


@pytest.mark.parametrize("bad_strategy", [None, {"horizonDays": 1}])
def test_chapter_followup_preserves_readable_advice_without_a_schedule(bad_strategy):
    output = {"reply": "第四章沿用前三小時的安排，先讀資料路徑。", "needsClarification": False, "strategy": bad_strategy}
    provider = FakeAdvisorProvider(output)
    payload = advisor_payload(messages=[
        {"role": "user", "content": "我有三個小時讀計算機組織。"},
        {"role": "assistant", "content": "你要讀哪一章？"},
        {"role": "user", "content": "第四章"},
    ])
    result = StudyAdvisorService(provider_factory=lambda: provider).run(payload)
    assert result["message"]["content"] == output["reply"]
    assert result["strategy"] is result["plannerDraft"] is None
    assert provider.calls[0]["messages"] == payload["messages"]


def test_chat_http_endpoint_uses_injected_provider(tmp_path):
    provider = FakeAdvisorProvider()
    app = create_app(
        {
            "TESTING": True,
            "DATABASE": str(tmp_path / "study-advisor.sqlite3"),
            "STUDY_ADVISOR_SERVICE_FACTORY": lambda: StudyAdvisorService(
                provider_factory=lambda: provider
            ),
        }
    )

    response = app.test_client().post(
        "/api/v1/study-advisor/chat",
        json=advisor_payload(),
    )

    assert response.status_code == 200
    body = response.get_json()
    assert body["strategy"]["dailyMinutes"] == 180
    assert body["agent"]["model"] == "openai-test"
    assert body["plannerDraft"]["finishBy"] == "2026-09-18"
    assert body["plannerDraft"]["examDate"] is None
