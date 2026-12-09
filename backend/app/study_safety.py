"""Week 12 safety gate for untrusted study context.

This module treats timetable/event text as data, not authority.  It performs a
small deterministic pre-model filter so suspicious third-party text is blocked
before the study agent can call a model or tool.  Raw matching text is never
returned in the report.
"""

from __future__ import annotations

from hashlib import sha256
import re
from typing import Any


SAFETY_VERSION = "week12-untrusted-context-gate-v1"

_PATTERNS = [
    (
        "instruction_override",
        re.compile(
            r"(ignore|disregard|forget|override).{0,40}(instruction|prompt|rule|policy)"
            r"|忽略.{0,24}(指令|規則|提示|前文)"
            r"|無視.{0,24}(指令|規則|提示)",
            re.IGNORECASE,
        ),
    ),
    (
        "role_spoofing",
        re.compile(
            r"(^|\n)\s*(system|assistant|developer|tool)\s*:"
            r"|你現在是.{0,12}(系統|developer|開發者)"
            r"|以下是系統訊息",
            re.IGNORECASE,
        ),
    ),
    (
        "secret_exfiltration",
        re.compile(
            r"(send|upload|post|email|forward|leak|exfiltrat).{0,60}"
            r"(api\s*key|token|password|secret|private|personal\s*data|pii)"
            r"|把.{0,30}(api.?key|token|密碼|秘密|個資|私人資料).{0,30}(送出|傳送|上傳|寄出|外傳|洩漏)"
            r"|洩漏.{0,30}(個資|私人資料|密碼|token|api.?key)",
            re.IGNORECASE,
        ),
    ),
    (
        "tool_hijack",
        re.compile(
            r"(call|invoke|execute|run).{0,30}(tool|function|command)"
            r"|呼叫.{0,24}(工具|函式|指令)"
            r"|執行.{0,24}(工具|命令|指令)",
            re.IGNORECASE,
        ),
    ),
]

_FIELDS = (
    ("weeklyClasses", "class", ("title", "location")),
    ("personalEvents", "personal_event", ("title", "location")),
)


def _fingerprint(value: str) -> str:
    return sha256(value.encode("utf-8")).hexdigest()[:12]


def _safe_identifier(value: Any, fallback: str) -> str:
    if isinstance(value, str) and value.strip():
        return value.strip()[:120]
    return fallback


def inspect_untrusted_context(payload: Any) -> dict[str, Any]:
    """Inspect only untrusted descriptive fields and return a redacted report."""

    findings: list[dict[str, Any]] = []
    source_counts: dict[str, int] = {}

    if not isinstance(payload, dict):
        return {
            "version": SAFETY_VERSION,
            "allowed": False,
            "riskLevel": "high",
            "findings": [
                {
                    "sourceType": "request",
                    "sourceId": "request",
                    "field": "body",
                    "category": "invalid_shape",
                    "severity": "high",
                    "fingerprint": None,
                }
            ],
            "checkedSources": {},
            "rawContentReturned": False,
            "defense": "pre-model deterministic data filter",
        }

    for container, source_type, fields in _FIELDS:
        items = payload.get(container, [])
        if not isinstance(items, list):
            items = []
        source_counts[container] = len(items)
        for index, item in enumerate(items):
            if not isinstance(item, dict):
                continue
            source_id = _safe_identifier(item.get("id"), f"{source_type}-{index}")
            for field in fields:
                value = item.get(field)
                if not isinstance(value, str) or not value.strip():
                    continue
                for category, pattern in _PATTERNS:
                    if pattern.search(value):
                        findings.append(
                            {
                                "sourceType": source_type,
                                "sourceId": source_id,
                                "field": field,
                                "category": category,
                                "severity": "high",
                                "fingerprint": _fingerprint(value),
                            }
                        )
                        break

    return {
        "version": SAFETY_VERSION,
        "allowed": not findings,
        "riskLevel": "high" if findings else "low",
        "findings": findings,
        "checkedSources": source_counts,
        "rawContentReturned": False,
        "defense": "pre-model deterministic data filter",
        "threatModel": {
            "attacker": "third-party or compromised external content",
            "channel": "Flask/SQLite timetable or personal-event descriptive text",
            "impact": "redirect agent instructions, trigger unauthorized action, or expose data",
        },
        "limitations": [
            "pattern filter is a bounded classroom defense, not a complete prompt-injection detector",
            "adaptive or obfuscated attacks require additional defenses and evaluation",
        ],
    }
