# Week 12 Evidence Index

Baseline SHA：`e20273f3f4d773c6cc1cefac1184b80e00dc735a`

| ID | Evidence | Location | Status |
| --- | --- | --- | --- |
| W12-01 | deterministic Safety Gate | `backend/app/study_safety.py` | implemented |
| W12-02 | Safety API | `backend/app/study_safety_api.py` | implemented |
| W12-03 | server-side pre-model block | `backend/app/study_agent_api.py` | implemented |
| W12-04 | React Safety panel | `frontend/src/components/StudyPlanner.jsx` | implemented |
| W12-05 | Safety client | `frontend/src/lib/studySafetyClient.js` | implemented |
| W12-06 | backend allow/block tests | `backend/tests/test_study_safety.py` | CI pending |
| W12-07 | frontend contract tests | `frontend/tests/studySafetyClient.test.js` | CI pending |
| W12-08 | offline acceptance | `week12/run_acceptance.py` | CI pending |
| W12-09 | offline evidence | `week12/evidence/offline_safety_gate.json` | CI generated |

## Required Evidence

- clean classmate context → ALLOW
- synthetic prompt injection → BLOCK
- blocked request does not create StudyAgent service/provider
- raw matched content is not returned
- classmate timetable/personal-event counts are inspected
- Safety API failure in UI → fail closed
- Week 08–11 regression remains green
