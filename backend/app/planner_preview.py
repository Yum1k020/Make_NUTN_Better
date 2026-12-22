"""Read-only study previews and the explicit, transactional confirmation step."""

from datetime import datetime
from hashlib import sha256

from flask import current_app, session
from itsdangerous import BadSignature, URLSafeSerializer

from .db import DEMO_USER_ID
from .planner_core import (
    TZ, Problem, at, conflict, day, dump, invalid, moment, owned, planner_course, records,
    remove, store_resource, study_end_date,
)
from .planner_logic import (
    exam_matches, generate, output, plan_sessions, save, session_result,
    sessions_valid, summary, validate_plan,
)
from .planner_schedule import occupied


def current_plan(db):
    return max(records(db, "study-plans"), key=lambda p: (p["updated_at"], p["plan_id"]), default=None)


def saved_schedule(db, plan):
    if plan is None:
        return None
    return {"plan": output(db, "study-plans", plan), **session_result(db, plan)}


def _snapshot(db, plan, previous):
    end = study_end_date(plan["exam_date"], plan["finish_by"])
    busy, unknown = occupied(db, at(day(plan["start_date"])), at(end),
                             ignore_plan=previous["plan_id"] if previous else None)
    if unknown:
        conflict("課表包含未知時段，暫時無法完成預覽。", "SCHEDULE_INCOMPLETE")
    return {
        "owner": session.get("workspace", DEMO_USER_ID),
        "previous": [previous["plan_id"], previous["plan_version"]] if previous else None,
        "busy": sha256(dump(busy).encode()).hexdigest(),
    }


def _signer():
    return URLSafeSerializer(current_app.secret_key, salt="study-schedule-preview-v1")


def preview_schedule(db, plan, sessions):
    plan.setdefault("finish_by", None)
    plan.setdefault("daily_limit_minutes", None)
    validate_plan(plan)
    course = planner_course(db, plan["course_id"])
    if plan["exam_task_id"] and not exam_matches(plan, owned(db, "tasks", plan["exam_task_id"])):
        invalid("exam_task_id", "所選考試與日期或課程不一致")
    previous = current_plan(db)
    snapshot = _snapshot(db, plan, previous)
    candidate = dict(plan, plan_id=previous["plan_id"] if previous else None,
                     plan_version=previous["plan_version"] if previous else 0)
    now = datetime.now(TZ)
    try:
        sessions_valid(db, candidate, sessions)
        recalculate = not sessions or any(moment(s["starts_at"]) < now for s in sessions)
    except Problem as error:
        if error.code != "SCHEDULE_CONFLICT":
            raise
        recalculate = True
    if recalculate:
        # A different tab or a plan outside the current UI may occupy the client's candidate.
        sessions = [dict(slot, title=course["name"] + "複習")
                    for slot in generate(db, candidate, not_before=now)["candidates"]]
    token = _signer().dumps({"plan": plan, "sessions": sessions, "snapshot": snapshot}) if sessions else None
    return {"preview_token": token, "sessions": sessions, "previous": saved_schedule(db, previous),
            **summary(plan, sessions)}


def _slot(session):
    return session["title"], session["starts_at"], session["ends_at"]


def confirm_schedule(db, token):
    previous = current_plan(db)
    receipt = sha256(token.encode()).hexdigest()
    if (previous and previous.get("preview_receipt") == receipt
            and previous.get("preview_version") == previous["plan_version"]):
        return saved_schedule(db, previous)
    try:
        draft = _signer().loads(token)
    except BadSignature:
        conflict("預覽已失效，請重新預覽。", "STALE_STUDY_PREVIEW")
    plan, sessions = draft["plan"], draft["sessions"]
    if _snapshot(db, plan, previous) != draft["snapshot"]:
        conflict("課表或已存計畫已變動，請重新預覽。", "STALE_STUDY_PREVIEW")
    if any(moment(s["starts_at"]) < datetime.now(TZ) for s in sessions):
        conflict("預覽內已有時段開始，請重新預覽。", "STALE_STUDY_PREVIEW")

    # Validate everything before changing the selected plan. Other plans are occupied time.
    sessions_valid(db, dict(plan, plan_id=previous["plan_id"] if previous else None), sessions)
    kept = set()
    wanted = {_slot(s) for s in sessions}
    if previous:
        for old in plan_sessions(db, previous["plan_id"]):
            if previous["course_id"] == plan["course_id"] and _slot(old) in wanted:
                kept.add(_slot(old))
            else:
                remove(db, "study-sessions", old["session_id"])
    saved = save(db, "study-plans", plan, previous)
    for session in sessions:
        if _slot(session) not in kept:
            store_resource(db, "study-sessions", dict(session, plan_id=saved["plan_id"]))
    saved = store_resource(db, "study-plans", dict(saved, preview_receipt=receipt,
                           preview_version=saved["plan_version"]), saved)
    return saved_schedule(db, saved)
