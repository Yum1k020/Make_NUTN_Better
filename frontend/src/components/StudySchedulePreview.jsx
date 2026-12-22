import React, { useEffect, useRef } from "react";
import { formatDate } from "../lib/planner.js";

export function StudyDeadlines({ plan, courseName }) {
  const legacy = !("finish_by" in plan) && !plan.exam_task_id;
  return (
    <div className="study-deadlines">
      <strong>{courseName}</strong>
      {plan.daily_limit_minutes && (
        <div>每日上限 {plan.daily_limit_minutes} 分鐘</div>
      )}
      {plan.finish_by && (
        <div>
          讀完期限 <time dateTime={plan.finish_by}>{plan.finish_by}</time>
          <small>
            含當天 ·{" "}
            {plan.finish_by_source === "advisor" ? "顧問草稿" : "表單填寫"}
          </small>
        </div>
      )}
      {plan.exam_date && (
        <div>
          {legacy ? "舊計畫期限" : "考試日期"}{" "}
          <time dateTime={plan.exam_date}>{plan.exam_date}</time>
          <small>
            當天不排 ·{" "}
            {legacy
              ? "類型待確認"
              : plan.exam_task_id
                ? "考試待辦"
                : "表單填寫"}
          </small>
        </div>
      )}
    </div>
  );
}

export function slotKey(session) {
  return [session.date, session.start, session.end, session.title].join("|");
}

export default function StudySchedulePreview({
  preview,
  online = true,
  saving,
  explaining,
  onExplain,
  onCancel,
  onConfirm,
}) {
  const heading = useRef(null);
  useEffect(() => {
    heading.current?.focus();
  }, [preview]);
  const { previous, sessions, request } = preview;
  const sameCourse = previous.plan?.course_id === request.courseId;
  const oldSlots = new Set(sameCourse ? previous.sessions.map(slotKey) : []);
  const newSlots = new Set(sameCourse ? sessions.map(slotKey) : []);
  const changes = [
    ...sessions.map((slot) => ({
      slot,
      label: oldSlots.has(slotKey(slot)) ? "保留" : "新增",
    })),
    ...previous.sessions
      .filter((s) => !newSlots.has(slotKey(s)))
      .map((slot) => ({ slot, label: "移除" })),
  ].sort((a, b) => slotKey(a.slot).localeCompare(slotKey(b.slot)));
  return (
    <section
      className="panel schedule-preview"
      aria-labelledby="preview-heading"
    >
      <div className="panel-heading">
        <h2 ref={heading} tabIndex={-1} id="preview-heading">
          讀書計畫預覽
        </h2>
        <span className="subtle">尚未存入課表</span>
      </div>
      <StudyDeadlines
        courseName={request.courseName}
        plan={{
          daily_limit_minutes: request.dailyLimitMinutes,
          finish_by: request.finishBy,
          finish_by_source: request.finishBySource,
          exam_date: request.examDate,
          exam_task_id: request.examTaskId,
        }}
      />
      <p>
        目標 {Number(request.hours)} 小時，可排 {preview.scheduledMinutes / 60}{" "}
        小時，尚缺 {preview.remainingMinutes / 60} 小時。
      </p>
      {preview.token && changes.length > 0 && (
        <ul className="preview-slots">
          {changes.map(({ slot, label }) => (
            <li key={label + slotKey(slot)}>
              <strong>{label}</strong> {formatDate(slot.date)} {slot.start}–
              {slot.end}　{slot.title}
            </li>
          ))}
        </ul>
      )}
      {previous.plan && preview.token && (
        <p>
          確認後會更新上列時段。
          {previous.plan.course_id !== request.courseId &&
            "這次選擇的課程與原計畫不同。"}
        </p>
      )}
      {!preview.token && (
        <p className="notice notice-warning">
          目前沒有可存入的時段，請調整期限、時長或可安排時段。
        </p>
      )}
      <div className="preview-actions">
        <button
          type="button"
          className="primary-button"
          onClick={onConfirm}
          disabled={!preview.token || saving}
        >
          {saving ? "儲存中…" : "確認存入課表"}
        </button>
        <button
          type="button"
          className="secondary-button"
          onClick={onCancel}
          disabled={saving}
        >
          取消預覽
        </button>
        <button
          type="button"
          className="secondary-button"
          onClick={onExplain}
          disabled={!online || saving || explaining}
        >
          {explaining ? "AI 說明中…" : "請 AI 說明這份預覽"}
        </button>
      </div>
      <p className="helper-text">
        {online
          ? "選用 AI 說明時，模型會收到科目、讀書條件和已占用的時間。私人行程名稱與地點留在系統內。"
          : "目前使用本機規則。啟用後端模型後，即可請 AI 說明時段安排。"}
      </p>
    </section>
  );
}
