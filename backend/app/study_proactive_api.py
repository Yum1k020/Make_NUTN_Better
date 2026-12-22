"""Week 13: opt-in, read-only proactive study suggestions using SQLite."""
from collections import Counter
from datetime import datetime, timedelta
from hashlib import sha256

from flask import current_app
from flask_smorest import Blueprint

from .planner import endpoint, transaction
from .planner_core import TZ, at, day, moment, query, records, course_snapshot, study_end_date
from .planner_logic import plan_sessions, summary
from .planner_schedule import available, check, minutes, plan_windows

routes = Blueprint("study-proactive", __name__, url_prefix="/api/v1/study-proactive")


def decision(db, now):
    now = now.astimezone(TZ)
    result = {
        "version": "week13-proactive-v1",
        "observedAt": now.isoformat(),
        "trigger": "foreground-poll",
        "decision": "silent",
        "reason": "no_saved_plan",
        "writesSchedule": False,
        "modelCalls": 0,
        "requiresUserAction": True,
        "source": "sqlite:study-plans/study-sessions/timetable/personal-events",
    }
    plans = records(db, "study-plans")
    if not plans:
        return result
    plan = max(plans, key=lambda p: (p["updated_at"], p["plan_id"]))
    cutoff = study_end_date(plan.get("exam_date"), plan.get("finish_by"))
    is_exam = plan.get("exam_date") == cutoff.isoformat()
    deadline = cutoff if is_exam else day(plan["finish_by"])
    days_left = (deadline - now.date()).days
    result["deadlineType"] = "exam" if is_exam else "reading"
    result["deadlineDate"] = deadline.isoformat()
    result["daysLeft"] = days_left
    if now.date() >= cutoff or days_left > 7:
        result["reason"] = "outside_reminder_window"
        return result
    if not 8 <= now.hour < 22:
        result["reason"] = "quiet_hours"
        return result

    sessions = plan_sessions(db, plan["plan_id"])
    totals = summary(plan, sessions)
    gap = totals["remaining_minutes"]
    conflicts = 0
    incomplete = False
    for session in sessions:
        start, end = moment(session["starts_at"]), moment(session["ends_at"])
        if end <= now:
            continue
        checked = check(db, max(start, now), end, ignore_plan=plan["plan_id"])
        conflicts += int(checked["has_conflict"])
        incomplete |= not checked["check_complete"]

    start = max(now, at(day(plan["start_date"])))
    end = at(cutoff)
    windows = [(max(a, start), b) for a, b in plan_windows(plan) if b > start]
    free = available(db, start, end, windows)
    incomplete |= not free["check_complete"]
    result["observation"] = {
        "targetMinutes": plan["target_minutes"],
        "scheduledMinutes": totals["scheduled_minutes"],
        "unscheduledMinutes": gap,
        "conflictingSessions": conflicts,
        "availableMinutes": free["total_free_minutes"],
        "calendarComplete": not incomplete,
        "completionKnown": False,
        "sessionMinutes": plan["session_minutes"],
    }
    # This is an explicit heuristic, not a calibrated probability.
    probability = 0.9 if conflicts or incomplete else (0.8 if gap and days_left <= 3 else (0.65 if gap else 0.1))
    benefit, false_positive, false_negative = 2, 4, 2
    interrupt = probability * benefit - (1 - probability) * false_positive
    wait = -probability * false_negative
    result["utility"] = {
        "heuristicProbability": probability,
        "benefit": benefit,
        "falsePositiveCost": false_positive,
        "falseNegativeCost": false_negative,
        "interrupt": round(interrupt, 3),
        "wait": round(wait, 3),
        "calibrated": False,
    }
    if interrupt <= wait:
        result["reason"] = "no_intervention_needed"
        return result

    reason = "unknown_class_time" if incomplete else ("schedule_conflict" if conflicts else "unscheduled_minutes")
    slot = None
    if not incomplete and gap > 0:
        daily = Counter()
        for saved in sessions:
            a, b = moment(saved["starts_at"]), moment(saved["ends_at"])
            daily[a.date()] += minutes(a, b)
        limit = plan.get("daily_limit_minutes")
        for candidate in free["free_slots"]:
            finish = moment(candidate["starts_at"])
            duration = min(gap, plan["session_minutes"])
            if limit:
                duration = min(duration, limit - daily[finish.date()])
            if 0 < duration <= candidate["duration_minutes"]:
                slot = {
                    "startsAt": candidate["starts_at"],
                    "endsAt": (finish + timedelta(minutes=duration)).isoformat(),
                    "minutes": duration,
                }
                break
    identity = f"{plan['plan_id']}|{plan['plan_version']}|{now.date()}|{reason}|{gap}|{conflicts}"
    result.update({
        "decision": "suggest",
        "reason": reason,
        "suggestionId": sha256(identity.encode()).hexdigest()[:24],
        "courseName": course_snapshot(db, plan["course_id"])["name"],
        "examDate": plan["exam_date"],
        "suggestedSlot": slot,
    })
    return result


@routes.get("/check")
@endpoint
def proactive_check():
    query({})
    db = transaction()
    # Test clock is configuration-only and cannot be supplied through HTTP.
    clock = current_app.config.get("PROACTIVE_TEST_NOW") if current_app.testing else None
    return {"data": decision(db, moment(clock) if clock else datetime.now(TZ))}
