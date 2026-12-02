# Week 11 Evidence Index

Baseline SHA：`44206c03264898c6b98ffd46fce160261dc3ebdf`

Verified candidate SHA：`302f441f023ce0ac705b819722ee4fec216236ab`

| ID | 證據 | 位置 | 狀態 |
| --- | --- | --- | --- |
| W11-01 | Benchmark backend | `backend/app/study_benchmark_api.py` | PASS |
| W11-02 | API registration | `backend/app/__init__.py` | PASS |
| W11-03 | React benchmark panel | `frontend/src/components/StudyPlanner.jsx` | PASS |
| W11-04 | Frontend client | `frontend/src/lib/studyBenchmarkClient.js` | PASS |
| W11-05 | Backend benchmark tests | `backend/tests/test_study_benchmark.py` | 25 focused backend tests PASS |
| W11-06 | Frontend contract tests | `frontend/tests/studyBenchmarkClient.test.js` | 46 / 46 frontend tests PASS |
| W11-07 | Offline acceptance | `week11/run_acceptance.py` | offline_all_pass=true |
| W11-08 | Offline evidence | `week11/evidence/offline_benchmark.json` | committed |
| W11-09 | Teammate Study Advisor boundary | `backend/app/study_advisor_api.py` | PASS |
| W11-10 | Week 10 regression | GitHub Actions | PASS |
| W11-11 | Week 09 regression | GitHub Actions | PASS |
| W11-12 | Week 08 regression | GitHub Actions | PASS |

## GitHub Actions

- Week 11 run：`46869717184`
- Week 11 job：`143420355149`
- Artifact：`15598570003`
- Week 10 regression：`46869717283` → PASS
- Week 09 regression：`46869717161` → PASS
- Week 08 regression：`46869717191` → PASS

## Verified result

- Offline contract score：100 / 100
- 5 / 5 benchmark cases PASS
- timetable count：2
- personal-event count：1
- private event text redacted：PASS
- teammate Study Advisor no-write / user-confirmed boundary：PASS
- networkAccess=false
- writeAccess=false
- trustworthyScore fair/reproducible/transparent/honest：all true
