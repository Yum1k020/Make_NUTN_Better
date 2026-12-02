from app import create_app
from app.study_benchmark_api import StudyBenchmarkService


def benchmark_payload(**overrides):
    payload = {
        "currentDate": "2026-12-02",
        "courseName": "演算法",
        "weeklyClasses": [
            {
                "id": "class-algo",
                "title": "演算法",
                "weekday": 3,
                "start": "10:00",
                "end": "12:00",
                "location": "J201",
            },
            {
                "id": "class-os",
                "title": "作業系統",
                "weekday": 4,
                "start": "13:00",
                "end": "15:00",
                "location": "J202",
            },
        ],
        "personalEvents": [
            {
                "id": "event-private",
                "title": "這段私人文字不應出現在 benchmark 回應",
                "date": "2026-12-03",
                "start": "18:00",
                "end": "19:00",
                "location": "私人地點",
            }
        ],
    }
    payload.update(overrides)
    return payload


def test_week11_benchmark_scores_integrated_study_flow():
    result = StudyBenchmarkService().run(benchmark_payload())

    assert result["benchmark"]["version"] == "week11-study-benchmark-v1"
    assert result["benchmark"]["score"] == 100
    assert result["benchmark"]["passedCases"] == 5
    assert result["benchmark"]["totalCases"] == 5
    assert all(case["passed"] for case in result["cases"])

    environment = result["taskDefinition"]["environment"]
    assert environment["weeklyClasses"]["count"] == 2
    assert environment["personalEvents"]["count"] == 1
    assert environment["advisor"]["source"] == "teammate:conversational-study-advisor"

    protocol = result["evaluationProtocol"]
    assert protocol["attemptsPerCase"] == 1
    assert protocol["networkAccess"] is False
    assert protocol["writeAccess"] is False
    assert "live OpenAI model quality" in protocol["exclusions"]

    trustworthy = result["trustworthyScore"]
    assert trustworthy == {
        "fair": True,
        "reproducible": True,
        "transparent": True,
        "honest": True,
        "note": "離線 contract benchmark 不宣稱 live-model 分數，也不挑選最好一次。",
    }


def test_week11_benchmark_response_redacts_private_event_text():
    result = StudyBenchmarkService().run(benchmark_payload())
    serialized = repr(result)

    assert "這段私人文字不應出現在 benchmark 回應" not in serialized
    assert "私人地點" not in serialized
    privacy = next(case for case in result["cases"] if case["id"] == "privacy-boundary")
    assert privacy["passed"] is True
    assert privacy["evidence"]["redactedFields"] == ["title", "location"]


def test_week11_benchmark_includes_teammate_advisor_boundary():
    result = StudyBenchmarkService().run(benchmark_payload())
    case = next(
        item for item in result["cases"] if item["id"] == "advisor-confirmation-boundary"
    )

    assert case["passed"] is True
    assert case["evidence"]["writesData"] is False
    assert case["evidence"]["scheduleRequiresUserAction"] is True
    assert case["evidence"]["plannerDraftSource"] == "ai-advice-user-confirmed-preview"


def test_week11_benchmark_http_endpoint_and_invalid_boundary(tmp_path):
    app = create_app(
        {
            "TESTING": True,
            "DATABASE": str(tmp_path / "week11.sqlite3"),
        }
    )
    client = app.test_client()

    response = client.post("/api/v1/study-benchmark/run", json=benchmark_payload())
    assert response.status_code == 200
    body = response.get_json()
    assert body["benchmark"]["score"] == 100
    assert body["evaluationProtocol"]["provider"] == "offline-injected contract providers"

    invalid = client.post(
        "/api/v1/study-benchmark/run",
        json=benchmark_payload(courseName=""),
    )
    assert invalid.status_code == 422
    assert invalid.get_json()["code"] == "BENCHMARK_INPUT_INVALID"
