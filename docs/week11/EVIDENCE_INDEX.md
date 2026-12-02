# Week 11 Evidence Index

Baseline SHA：`44206c03264898c6b98ffd46fce160261dc3ebdf`

| ID | 證據 | 位置 | 狀態 |
| --- | --- | --- | --- |
| W11-01 | Benchmark backend | `backend/app/study_benchmark_api.py` | implemented |
| W11-02 | API registration | `backend/app/__init__.py` | implemented |
| W11-03 | React benchmark panel | `frontend/src/components/StudyPlanner.jsx` | implemented |
| W11-04 | Frontend client | `frontend/src/lib/studyBenchmarkClient.js` | implemented |
| W11-05 | Backend benchmark tests | `backend/tests/test_study_benchmark.py` | CI pending |
| W11-06 | Frontend contract tests | `frontend/tests/studyBenchmarkClient.test.js` | CI pending |
| W11-07 | Offline acceptance | `week11/run_acceptance.py` | CI pending |
| W11-08 | Offline evidence | `week11/evidence/offline_benchmark.json` | CI generated |
| W11-09 | Teammate Study Advisor boundary | `backend/app/study_advisor_api.py` | integrated |

## Required checks

- 5 benchmark cases all PASS.
- Score = 100 / 100 for offline contract benchmark.
- Flask／SQLite timetable and personal-event counts integrated.
- Private event text redacted.
- Study Advisor remains no-write and user-confirmed.
- Network access=false and write access=false in evaluation protocol.
- Existing Week 08–10 behavior remains green.
