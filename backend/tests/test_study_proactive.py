import pytest

from app import create_app
from app.db import init_db


@pytest.fixture
def client(tmp_path):
    app = create_app({
        "TESTING": True,
        "DATABASE": str(tmp_path / "proactive.sqlite3"),
        "PROACTIVE_TEST_NOW": "2026-09-17T10:00:00+08:00",
    })
    with app.app_context():
        init_db()
    return app.test_client()


def save_plan(client, target=120):
    response = client.put("/api/v1/study-schedule", json={
        "plan": {
            "course_id": "course-demo-001",
            "exam_task_id": None,
            "start_date": "2026-09-17",
            "exam_date": "2026-09-19",
            "target_minutes": target,
            "session_minutes": 60,
            "allowed_windows": [
                {"weekday": 4, "start_time": "13:00", "end_time": "18:00"},
            ],
        },
        "sessions": [{
            "title": "資料結構複習",
            "starts_at": "2026-09-17T14:00:00+08:00",
            "ends_at": "2026-09-17T15:00:00+08:00",
        }],
    })
    assert response.status_code == 200, response.json


def inspect(client):
    response = client.get("/api/v1/study-proactive/check")
    assert response.status_code == 200, response.json
    return response.json["data"]


def test_no_plan_and_full_plan_stay_silent(client):
    assert inspect(client)["reason"] == "no_saved_plan"
    save_plan(client, target=60)
    assert inspect(client)["decision"] == "silent"


def test_missing_minutes_suggests_from_real_database_without_writes(client, evidence):
    save_plan(client)
    before = client.get("/api/v1/study-schedule").json
    event = client.post("/api/v1/personal-events", json={
        "title": "synthetic private text",
        "starts_at": "2026-09-17T13:00:00+08:00",
        "ends_at": "2026-09-17T14:00:00+08:00",
        "location": None,
    })
    assert event.status_code == 201
    result = inspect(client)
    assert result["decision"] == "suggest"
    assert result["observation"]["unscheduledMinutes"] == 60
    assert result["utility"]["interrupt"] > result["utility"]["wait"]
    assert result["suggestedSlot"]["startsAt"].endswith("15:00:00+08:00")
    assert result["writesSchedule"] is False
    assert result["modelCalls"] == 0
    assert "synthetic private text" not in repr(result)
    assert inspect(client)["suggestionId"] == result["suggestionId"]
    assert client.get("/api/v1/study-schedule").json == before
    evidence.append({"case": "sqlite_read_only", "result": result})


def test_quiet_hours_and_expired_exam(client):
    save_plan(client)
    client.application.config["PROACTIVE_TEST_NOW"] = "2026-09-17T23:00:00+08:00"
    assert inspect(client)["reason"] == "quiet_hours"
    client.application.config["PROACTIVE_TEST_NOW"] = "2026-09-19T10:00:00+08:00"
    assert inspect(client)["reason"] == "outside_reminder_window"


def test_no_client_clock_override(client):
    response = client.get("/api/v1/study-proactive/check?now=2026-09-17")
    assert response.status_code == 422


def test_reading_deadline_includes_today_and_only_suggests_within_the_daily_limit(client):
    data = {"course_id": "course-demo-001", "start_date": "2026-09-17", "exam_date": None,
            "finish_by": "2026-09-17", "session_minutes": 60, "daily_limit_minutes": 60,
            "target_minutes": 120, "allowed_windows": [
                {"weekday": 4, "start_time": "13:00", "end_time": "18:00"}]}
    saved = client.post("/api/v1/study-plans", json=data).json["data"]
    path = "/api/v1/study-plans/" + saved["plan_id"] + "/sessions"
    assert client.put(path, json={"plan_version": saved["plan_version"], "sessions": [{
        "title": "複習", "starts_at": "2026-09-17T13:00:00+08:00",
        "ends_at": "2026-09-17T14:00:00+08:00"}]}).status_code == 200
    result = inspect(client)
    assert (result["decision"], result["deadlineType"], result["daysLeft"]) == ("suggest", "reading", 0)
    assert result["observation"]["unscheduledMinutes"] == 60
    assert result["suggestedSlot"] is None
