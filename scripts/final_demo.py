"""Run the built student app and seed only its dedicated presentation workspace."""
import argparse
import os
import sys
from contextlib import nullcontext
from datetime import datetime, timedelta
from pathlib import Path
from tempfile import TemporaryDirectory

PROJECT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PROJECT / "backend"))

from app import create_app
from app.db import get_db, init_db
from app.planner_core import TZ
from app.planner_graduation import INTEGRATED_RULE_ID
from app.planner_logic import save


def seed_demo(today):
    init_db()
    db = get_db()
    semester = "semester-115-1"
    structures = "nutn-115-nn1018"
    tomorrow = today + timedelta(days=1)
    with db:
        db.execute("BEGIN IMMEDIATE")
        db.execute("CREATE TABLE IF NOT EXISTS final_demo_seed (day TEXT PRIMARY KEY)")
        if db.execute("SELECT 1 FROM final_demo_seed").fetchone():
            return
        db.execute("""UPDATE user_profiles SET department_id='dept-nutn-csie',
                   admission_year=115, current_semester_id=?, rule_set_id=?""", (semester, INTEGRATED_RULE_ID))
        for course, weekday, start, end, room in [
            (structures, today.isoweekday(), "09:00", "10:50", "J201"),
            ("nutn-115-nn1013", tomorrow.isoweekday(), "10:00", "11:50", "J202"),
        ]:
            save(db, "timetable-entries", {"course_id": course, "semester_id": semester,
                "meetings": [{"weekday": weekday, "start_time": start, "end_time": end,
                              "location": room, "campus_id": "fucheng"}]})
        save(db, "tasks", {"title": "資料結構期末考", "type": "exam", "course_id": structures,
                           "due_date": (today + timedelta(days=4)).isoformat(), "due_time": "09:00"})
        save(db, "tasks", {"title": "整理樹的走訪筆記", "type": "assignment", "course_id": structures,
                           "due_date": today.isoformat(), "due_time": "20:00"})
        save(db, "personal-events", {"title": "專題討論", "starts_at": f"{tomorrow}T13:00:00+08:00",
                                     "ends_at": f"{tomorrow}T14:00:00+08:00", "location": "圖書館"})
        db.execute("INSERT INTO final_demo_seed VALUES (?)", (today.isoformat(),))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--practice", action="store_true", help="使用臨時彩排資料庫")
    parser.add_argument("--online", action="store_true", help="使用自行設定的後端模型")
    parser.add_argument("--port", type=int, default=5175)
    args = parser.parse_args()
    if not args.online:
        os.environ.pop("OPENAI_API_KEY", None)
    today = datetime.now(TZ).date()
    directory = PROJECT / "backend/instance/final-demo" / today.isoformat()
    workspace = TemporaryDirectory(prefix="nutn-rehearsal-") if args.practice else nullcontext(directory)
    with workspace as folder:
        app = create_app({"DATABASE": str(Path(folder) / "presentation.sqlite3"), "PRESENTATION_DEMO": True,
                          "FRONTEND_DIST": PROJECT / "frontend/dist",
                          "PRESENTATION_AI": bool(os.getenv("OPENAI_API_KEY"))})
        with app.app_context():
            seed_demo(today)
        print(f"南大拾光期末展示  http://127.0.0.1:{args.port}", flush=True)
        app.run(host="127.0.0.1", port=args.port, use_reloader=False)


if __name__ == "__main__":
    main()
