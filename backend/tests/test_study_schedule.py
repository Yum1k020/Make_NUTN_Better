import pytest

from app import create_app
from app.db import init_db


@pytest.fixture
def schedule_app(tmp_path):
    path = tmp_path / "schedule.sqlite3"
    app = create_app({"TESTING": True, "DATABASE": str(path)})
    with app.app_context():
        init_db()
    return app, path


def schedule_payload(start="14:00", end="15:00"):
    return {
        "plan": {
            "course_id": "course-demo-001",
            "exam_task_id": None,
            "start_date": "2026-09-17",
            "exam_date": "2026-09-24",
            "target_minutes": 60,
            "session_minutes": 60,
            "allowed_windows": [
                {"weekday": 4, "start_time": "13:00", "end_time": "18:00"}
            ],
        },
        "sessions": [
            {
                "title": "資料結構複習",
                "starts_at": f"2026-09-17T{start}:00+08:00",
                "ends_at": f"2026-09-17T{end}:00+08:00",
            }
        ],
    }


def test_study_schedule_replaces_and_persists_as_one_transaction(schedule_app):
    app, path = schedule_app
    client = app.test_client()
    assert client.get("/api/v1/study-schedule").json == {"data": None}

    saved = client.put("/api/v1/study-schedule", json=schedule_payload())
    assert saved.status_code == 200
    assert saved.json["data"]["plan_version"] == 2
    assert len(saved.json["data"]["sessions"]) == 1

    restarted = create_app({"TESTING": True, "DATABASE": str(path)}).test_client()
    recalled = restarted.get("/api/v1/study-schedule")
    assert recalled.status_code == 200
    assert recalled.json["data"]["sessions"][0]["title"] == "資料結構複習"


def test_failed_schedule_replacement_rolls_back_previous_plan(schedule_app):
    client = schedule_app[0].test_client()
    first = client.put("/api/v1/study-schedule", json=schedule_payload())
    first_plan_id = first.json["data"]["plan_id"]
    event = client.post(
        "/api/v1/personal-events",
        json={
            "title": "後端行程",
            "starts_at": "2026-09-17T15:00:00+08:00",
            "ends_at": "2026-09-17T17:00:00+08:00",
            "location": None,
        },
    )
    assert event.status_code == 201

    failed = client.put(
        "/api/v1/study-schedule", json=schedule_payload("15:30", "16:30")
    )
    assert failed.status_code == 409
    assert failed.json["error"]["code"] == "SCHEDULE_CONFLICT"

    recalled = client.get("/api/v1/study-schedule")
    assert recalled.json["data"]["plan_id"] == first_plan_id
    assert recalled.json["data"]["sessions"][0]["starts_at"].endswith(
        "14:00:00+08:00"
    )


def test_113_frontend_catalog_is_seeded_for_planned_courses(schedule_app):
    response = schedule_app[0].test_client().post(
        "/api/v1/planned-courses",
        json={
            "target_semester_id": "semester-113-2",
            "course_id": "elective-NN1194",
            "offering_id": None,
        },
    )
    assert response.status_code == 201
    assert response.json["data"]["course_id"] == "elective-NN1194"


SCHEDULE = "/api/v1/study-schedule"


def reading_goal():
    return {
        "plan": {
            "course_id": "course-demo-001", "start_date": "2031-01-06",
            "finish_by": "2031-01-06", "exam_date": None,
            "target_minutes": 120, "session_minutes": 60,
            "allowed_windows": [{"weekday": 1, "start_time": "13:00", "end_time": "14:00"}],
        },
        "sessions": [{"title": "資料結構複習", "starts_at": "2031-01-06T13:00:00+08:00",
                      "ends_at": "2031-01-06T14:00:00+08:00"}],
    }


def preview(client, payload):
    response = client.post(SCHEDULE + "/preview", json=payload)
    assert response.status_code == 200, response.json
    return response.json["data"]


def confirm(client, token, accepted=True):
    return client.post(SCHEDULE + "/confirm", json={"preview_token": token, "confirmed": accepted})


def test_reading_goal_preview_is_read_only_then_partial_save_survives_restart(schedule_app):
    app, path = schedule_app
    client = app.test_client()
    payload = reading_goal()
    payload["plan"]["finish_by_source"] = "advisor"
    candidate = preview(client, payload)
    assert (candidate["scheduled_minutes"], candidate["remaining_minutes"]) == (60, 60)
    assert candidate["previous"] is None
    assert client.put(SCHEDULE, json=payload).status_code == 422
    assert confirm(client, candidate["preview_token"], False).status_code == 422
    assert client.get(SCHEDULE).json["data"] is None
    saved = confirm(client, candidate["preview_token"])
    assert saved.status_code == 200, saved.json
    assert saved.json["data"]["plan"]["finish_by"] == "2031-01-06"
    assert saved.json["data"]["plan"]["exam_date"] is None
    assert saved.json["data"]["plan"]["finish_by_source"] == "advisor"
    migration = client.put(SCHEDULE, json=schedule_payload(), headers={"If-None-Match": "*"})
    assert migration.status_code == 412
    assert confirm(client, candidate["preview_token"]).json == saved.json
    other = create_app({"TESTING": True, "DATABASE": str(path)}).test_client()
    assert other.get(SCHEDULE).json == saved.json
    assert confirm(other, candidate["preview_token"]).json == saved.json
    assert other.get("/api/v1/tasks").json["data"] == []


def test_preview_replacement_preserves_unrelated_plans_and_retained_sessions(schedule_app):
    client = schedule_app[0].test_client()
    payload = reading_goal()
    unrelated = client.post("/api/v1/study-plans", json={**schedule_payload()["plan"], "course_id": "course-demo-002"})
    unrelated_id = unrelated.json["data"]["plan_id"]
    old = client.post("/api/v1/study-plans", json=schedule_payload()["plan"]).json["data"]
    original = client.get(SCHEDULE).json["data"]
    assert "finish_by" not in original["plan"]
    candidate = preview(client, payload)
    assert candidate["previous"] == original == client.get(SCHEDULE).json["data"]
    saved = confirm(client, candidate["preview_token"]).json["data"]
    assert saved["plan_id"] == old["plan_id"]
    assert client.get(f"/api/v1/study-plans/{unrelated_id}").status_code == 200
    payload["plan"]["exam_date"] = "2031-01-07"
    updated = confirm(client, preview(client, payload)["preview_token"]).json["data"]
    assert updated["sessions"] == saved["sessions"]
    assert updated["plan"]["exam_date"] == "2031-01-07"
    assert updated["plan"]["finish_by"] == "2031-01-06"


def test_intervening_event_invalidates_preview_and_recalculation_preserves_the_event(schedule_app):
    client = schedule_app[0].test_client()
    payload = reading_goal()
    draft = preview(client, payload)
    event = client.post("/api/v1/personal-events", json=payload["sessions"][0])
    assert event.status_code == 201
    stale = confirm(client, draft["preview_token"])
    assert stale.status_code == 409
    assert client.get(SCHEDULE).json["data"] is None
    empty = preview(client, payload)
    assert empty["preview_token"] is None and empty["sessions"] == []
    assert client.get("/api/v1/personal-events").json["data"] == [event.json["data"]]


def test_competing_previews_cannot_overwrite_and_exam_day_is_excluded(schedule_app):
    client = schedule_app[0].test_client()
    payload = reading_goal()
    first = preview(client, payload)
    payload["plan"].update(exam_date="2031-01-07", finish_by="2031-01-09")
    second = preview(client, payload)
    saved = confirm(client, second["preview_token"])
    assert saved.status_code == 200
    assert confirm(client, first["preview_token"]).status_code == 409
    assert client.get(SCHEDULE).json == saved.json
    payload["plan"]["exam_date"] = "2031-01-06"
    assert client.post(SCHEDULE + "/preview", json=payload).status_code == 422


def test_daily_limit_survives_recalculation_confirmation_and_manual_changes(schedule_app):
    from datetime import datetime
    client = schedule_app[0].test_client()
    payload = reading_goal()
    payload["plan"].update(finish_by="2031-01-07", target_minutes=360, session_minutes=90,
                           daily_limit_minutes=120, allowed_windows=[
                               {"weekday": d, "start_time": "13:00", "end_time": "18:00"} for d in (1, 2)
                           ])
    payload["sessions"] = []
    draft = preview(client, payload)
    assert draft["scheduled_minutes"] == 240 and draft["remaining_minutes"] == 120
    saved = confirm(client, draft["preview_token"]).json["data"]
    daily = {}
    for slot in saved["sessions"]:
        duration = datetime.fromisoformat(slot["ends_at"]) - datetime.fromisoformat(slot["starts_at"])
        date = slot["starts_at"][:10]
        daily[date] = daily.get(date, 0) + int(duration.total_seconds() // 60)
    assert daily == {"2031-01-06": 120, "2031-01-07": 120}
    moved = saved["sessions"][-1]
    response = client.patch("/api/v1/study-sessions/" + moved["session_id"], json={
        "plan_version": saved["plan_version"], "starts_at": "2031-01-06T17:00:00+08:00",
        "ends_at": "2031-01-06T17:30:00+08:00"})
    assert response.status_code == 422
    assert client.get(SCHEDULE).json["data"] == saved


def test_preview_consent_belongs_to_the_students_own_workspace(schedule_app):
    app = schedule_app[0]
    clients = []
    password = "test-password-for-fixtures"
    for name in ("alice", "bob"):
        result = app.test_cli_runner().invoke(args=["add-student", name, "--password", password])
        assert result.exit_code == 0, result.exception
        client = app.test_client()
        tab = client.post("/api/v1/account", json={"name": name, "password": password}).json["tab"]
        client.environ_base["HTTP_X_STUDY_TAB"] = tab
        clients.append(client)
    a, b = clients
    token = preview(a, reading_goal())["preview_token"]
    assert confirm(b, token).status_code == 409
    assert b.get(SCHEDULE).json["data"] is None
    assert confirm(a, token).status_code == 200
    session_id = a.get(SCHEDULE).json["data"]["sessions"][0]["session_id"]
    assert a.put("/api/v1/study-completion", json={"id": session_id, "done": True}).status_code == 200
    assert confirm(a, preview(a, reading_goal())["preview_token"]).status_code == 200
    assert a.get("/api/v1/study-completion").json["ids"] == [session_id]
    assert b.get(SCHEDULE).json["data"] is None
