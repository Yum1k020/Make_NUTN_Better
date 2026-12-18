import React, { useEffect, useState } from "react";
import {
  isNewSuggestion,
  requestStudyProactive,
} from "../lib/studyProactiveClient.js";

const STORAGE_KEY = "nutn-week13-proactive-feedback";
const ENABLE_KEY = "nutn-week13-proactive-enabled";

function readStored(key, fallback) {
  try {
    return (
      JSON.parse(
        sessionStorage.getItem(key + (window.studyAccount?.name || "")),
      ) ?? fallback
    );
  } catch {
    return fallback;
  }
}

function store(key, value) {
  try {
    sessionStorage.setItem(
      key + (window.studyAccount?.name || ""),
      JSON.stringify(value),
    );
  } catch {
    // The current React session still retains the choice.
  }
}

const reasons = {
  no_saved_plan: "尚未儲存讀書計畫",
  outside_reminder_window: "未進入考前七天的提醒範圍",
  quiet_hours: "目前是安靜時段",
  no_intervention_needed: "目前沒有需要介入的排程缺口",
  unknown_class_time: "課表時間有待確認",
  schedule_conflict: "既有讀書時段與最新行程衝突",
  unscheduled_minutes: "考試接近，仍有複習時數尚未排入",
};

export default function StudyProactivePanel({
  studyPlan,
  studySessions,
  personalEvents,
  weeklyClasses,
  onReview,
}) {
  const [enabled, setEnabled] = useState(() => readStored(ENABLE_KEY, false));
  const [feedback, setFeedback] = useState(() => readStored(STORAGE_KEY, {}));
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    let controller;
    async function check() {
      if (document.hidden || controller) return;
      controller = new AbortController();
      const timeout = setTimeout(() => controller?.abort(), 10000);
      try {
        const next = await requestStudyProactive({
          signal: controller.signal,
        });
        if (active) {
          setResult(next);
          setError("");
        }
      } catch {
        if (active) {
          setResult(null);
          setError("暫時無法檢查，不會顯示舊提醒。");
        }
      } finally {
        clearTimeout(timeout);
        controller = undefined;
      }
    }
    check();
    const timer = setInterval(check, 60000);
    document.addEventListener("visibilitychange", check);
    return () => {
      active = false;
      controller?.abort();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [enabled, studyPlan, studySessions, personalEvents, weeklyClasses]);

  function toggle() {
    const next = !enabled;
    setEnabled(next);
    store(ENABLE_KEY, next);
    setResult(null);
    setError("");
  }

  function respond(value) {
    const next = { ...feedback, [result.suggestionId]: value };
    setFeedback(next);
    store(STORAGE_KEY, next);
    if (value === "accepted") onReview();
  }

  const show = enabled && isNewSuggestion(result, feedback);
  return (
    <section className="panel agent-explanation-panel">
      <div className="panel-heading">
        <div>
          <h2>主動式學習提醒｜Week 13</h2>
          <p className="subtle">
            啟用後在智慧學習頁自動檢查，每分鐘一次；不會自動修改排程。
          </p>
        </div>
        <button type="button" className="secondary-button" onClick={toggle}>
          {enabled ? "暫停提醒" : "啟用提醒"}
        </button>
      </div>
      {enabled && (
        <div className="agent-result" aria-live="polite">
          {error && <p role="alert">{error}</p>}
          {!result && !error && <p>正在讀取已保存的計畫與行程。</p>}
          {result && !show && (
            <p>
              {feedback[result.suggestionId]
                ? "本次建議已回覆，不重複打擾。"
                : reasons[result.reason] || "目前保持安靜。"}
            </p>
          )}
          {show && (
            <>
              <strong>
                {result.courseName}・距考試 {result.daysLeft} 天
              </strong>
              <p>{reasons[result.reason]}</p>
              <p>
                尚未排入 {result.observation.unscheduledMinutes} 分鐘； 衝突時段{" "}
                {result.observation.conflictingSessions} 筆。
              </p>
              {result.suggestedSlot && (
                <p>
                  建議可用時段：{result.suggestedSlot.startsAt.slice(0, 16)} 至{" "}
                  {result.suggestedSlot.endsAt.slice(11, 16)}
                </p>
              )}
              <small>
                介入效用 {result.utility.interrupt}，等待效用{" "}
                {result.utility.wait}。規則估計，非校準模型機率。
              </small>
              <div className="safety-actions">
                <button
                  type="button"
                  className="primary-button"
                  onClick={() => respond("accepted")}
                >
                  查看規劃
                </button>
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => respond("dismissed")}
                >
                  略過本次
                </button>
              </div>
            </>
          )}
          <small>只觀察已排入的時數，不推定實際讀書完成度。</small>
        </div>
      )}
    </section>
  );
}
