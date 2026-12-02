from __future__ import annotations

import json
from pathlib import Path

from backend.app.study_benchmark_api import StudyBenchmarkService

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "week11" / "evidence" / "offline_benchmark.json"


def fixed_payload() -> dict:
    return {
        "currentDate": "2026-12-02",
        "courseName": "演算法",
        "weeklyClasses": [
            {
                "id": "class-algorithm-wed",
                "title": "演算法",
                "weekday": 3,
                "start": "10:00",
                "end": "12:00",
                "location": "J201",
            },
            {
                "id": "class-os-thu",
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
                "title": "不應出現在 evidence 的私人文字",
                "date": "2026-12-03",
                "start": "18:00",
                "end": "19:00",
                "location": "不應出現在 evidence 的私人地點",
            }
        ],
    }


def main() -> None:
    result = StudyBenchmarkService().run(fixed_payload())
    serialized = json.dumps(result, ensure_ascii=False)
    checks = {
        "score_is_100": result["benchmark"]["score"] == 100,
        "all_five_cases_pass": result["benchmark"]["passedCases"] == 5,
        "classmate_timetable_integrated": (
            result["taskDefinition"]["environment"]["weeklyClasses"]["count"] == 2
        ),
        "classmate_personal_events_integrated": (
            result["taskDefinition"]["environment"]["personalEvents"]["count"] == 1
        ),
        "teammate_advisor_boundary_included": any(
            item["id"] == "advisor-confirmation-boundary" and item["passed"]
            for item in result["cases"]
        ),
        "private_text_redacted": (
            "不應出現在 evidence 的私人文字" not in serialized
            and "不應出現在 evidence 的私人地點" not in serialized
        ),
        "protocol_is_read_only": (
            result["evaluationProtocol"]["writeAccess"] is False
            and result["evaluationProtocol"]["networkAccess"] is False
        ),
        "score_is_honest": result["trustworthyScore"]["honest"] is True,
    }
    evidence = {
        "schema_version": "week11-offline-benchmark-evidence-v1",
        "baseline_sha": "44206c03264898c6b98ffd46fce160261dc3ebdf",
        "evidence_kind": "OFFLINE_CONTRACT_BENCHMARK",
        "result": result,
        "checks": checks,
        "offline_all_pass": all(checks.values()),
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(evidence, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(evidence, ensure_ascii=False, indent=2))
    if not evidence["offline_all_pass"]:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
