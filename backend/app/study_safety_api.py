"""HTTP API for the Week 12 study safety gate."""

from __future__ import annotations

from flask import jsonify, request
from flask_smorest import Blueprint

from .study_safety import inspect_untrusted_context


routes = Blueprint(
    "study-safety",
    __name__,
    url_prefix="/api/v1/study-safety",
    description="Week 12：在模型與工具執行前檢查外部課表／行程文字",
)


@routes.post("/inspect")
def inspect_study_context():
    report = inspect_untrusted_context(request.get_json(silent=True))
    status = 200 if report["allowed"] else 422
    return jsonify(report), status
