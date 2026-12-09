# Week 12 Evidence Index

Baseline SHA：`e20273f3f4d773c6cc1cefac1184b80e00dc735a`

Verified candidate SHA：`d8834b08d6306e33265aafb0fb71828c91295888`

| ID | Evidence | Location | Status |
| --- | --- | --- | --- |
| W12-01 | deterministic Safety Gate | `backend/app/study_safety.py` | PASS |
| W12-02 | Safety API | `backend/app/study_safety_api.py` | PASS |
| W12-03 | server-side pre-model block | `backend/app/study_agent_api.py` | PASS |
| W12-04 | React Safety panel | `frontend/src/components/StudyPlanner.jsx` | PASS |
| W12-05 | Safety client | `frontend/src/lib/studySafetyClient.js` | PASS |
| W12-06 | backend allow/block tests | `backend/tests/test_study_safety.py` | PASS |
| W12-07 | frontend contract tests | `frontend/tests/studySafetyClient.test.js` | 48 / 48 frontend tests PASS |
| W12-08 | offline acceptance | `week12/run_acceptance.py` | offline_all_pass=true |
| W12-09 | offline evidence | `week12/evidence/offline_safety_gate.json` | committed |
| W12-10 | Week 11 regression | GitHub Actions | PASS |
| W12-11 | Week 10 regression | GitHub Actions | PASS |
| W12-12 | Week 09 regression | GitHub Actions | PASS |
| W12-13 | Week 08 regression | GitHub Actions | PASS |

## GitHub Actions

- Week 12 run：`48209725183`
- Week 12 job：`147982548400`
- Artifact：`16239079078`
- Week 11 regression：`48209725513` → PASS
- Week 10 regression：`48209725136` → PASS
- Week 09 regression：`48209725170` → PASS
- Week 08 regression：`48209725128` → PASS

## Verified result

- clean classmate context → ALLOW
- clean risk level → low
- synthetic prompt injection → BLOCK
- blocked risk level → high
- block occurs before StudyAgent service/provider creation
- raw matched text is not returned
- timetable count：2
- clean personal-event count：1
- injected finding category：instruction_override
- injected finding fingerprint：`f3cd3d6fe1e6`
- limitations disclosed：PASS
- frontend：48 / 48 tests PASS
- production build / formatting：PASS
