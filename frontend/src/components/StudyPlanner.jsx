import React, { useCallback, useEffect, useRef, useState } from "react";
import AgentExplanationPanel from "./AgentExplanationPanel.jsx";
import StudyProactivePanel from "./StudyProactivePanel.jsx";
import Icon from "./Icon.jsx";
import StudyAdvisorChat from "./StudyAdvisorChat.jsx";
import StudyMemoryPanel from "./StudyMemoryPanel.jsx";
import StudySchedulePreview, {
  StudyDeadlines,
  slotKey,
} from "./StudySchedulePreview.jsx";
import { DEMO_DATE } from "../data/demo.js";
import { previewStudySchedule } from "../lib/plannerApiClient.js";
import {
  addDays,
  eventsOnDate,
  formatDate,
  minutes,
  overlaps,
  planStudySessions,
  studyEndDate,
  weekStart,
  weekdayLabel,
} from "../lib/planner.js";
import {
  requestStudyAgentPlan,
  studyPlansMatch,
} from "../lib/studyAgentClient.js";
import { requestStudySafetyInspection } from "../lib/studySafetyClient.js";

const periodOptions = [
  { id: "morning", label: "上午", start: "08:00", end: "12:00" },
  { id: "afternoon", label: "下午", start: "13:00", end: "18:00" },
  { id: "evening", label: "晚上", start: "18:00", end: "22:00" },
];

export default function StudyPlanner({
  onEvidence,
  initialExam,
  studyPlan,
  personalEvents,
  studySessions,
  courses,
  weeklyClasses,
  onConfirmSchedule,
  onShowCalendar,
  onUpdateSession,
  onDeleteSession,
}) {
  const online = window.studyAccount?.onlineAI !== false;
  const [view, setView] = useState("schedule");
  function showSchedule() {
    setView("schedule");
    requestAnimationFrame(() =>
      document.getElementById("study-course")?.focus(),
    );
  }
  const [courseId, setCourseId] = useState(initialExam?.courseId || "");
  const [examTaskId, setExamTaskId] = useState(
    initialExam?.id || studyPlan?.exam_task_id || null,
  );
  const [examDate, setExamDate] = useState(
    initialExam
      ? initialExam.date
      : studyPlan && ("finish_by" in studyPlan || studyPlan.exam_task_id)
        ? studyPlan.exam_date || ""
        : "",
  );
  const [finishBy, setFinishBy] = useState(
    initialExam ? "" : studyPlan?.finish_by || "",
  );
  const [finishBySource, setFinishBySource] = useState(
    studyPlan?.finish_by_source || "manual",
  );
  const [hours, setHours] = useState(
    studyPlan ? studyPlan.target_minutes / 60 : 6,
  );
  const [dailyLimit, setDailyLimit] = useState(
    studyPlan?.daily_limit_minutes ?? "",
  );
  const [preview, setPreview] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const revision = useRef(0);
  const savingRef = useRef(false);
  const [done, setDone] = useState([]);
  const [completionReady, setCompletionReady] = useState(false);
  const [updatingCompletion, setUpdatingCompletion] = useState(false);
  useEffect(() => {
    let live = true;
    fetch("/api/v1/study-completion")
      .then((r) => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then((x) => {
        if (live) {
          setDone(x.ids || []);
          setCompletionReady(true);
        }
      })
      .catch(() => setPlanMessage("無法讀取完成進度"));
    return () => {
      live = false;
    };
  }, []);
  async function toggleDone(id) {
    if (!completionReady || updatingCompletion) return;
    const previous = done;
    const checked = !done.includes(id);
    setUpdatingCompletion(true);
    setDone(
      checked ? [...previous, id] : previous.filter((saved) => saved !== id),
    );
    try {
      const r = await fetch("/api/v1/study-completion", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, done: checked }),
      });
      if (!r.ok) throw Error();
      setDone((await r.json()).ids);
    } catch {
      setDone(previous);
      setPlanMessage("無法更新完成狀態，請重新整理。");
    } finally {
      setUpdatingCompletion(false);
    }
  }
  const [sessionHours, setSessionHours] = useState(
    studyPlan?.session_minutes ? studyPlan.session_minutes / 60 : 2,
  );
  const [allowedPeriods, setAllowedPeriods] = useState(() => {
    const saved = periodOptions.filter((period) =>
      studyPlan?.allowed_windows?.some(
        (window) =>
          period.start === window.start_time && period.end === window.end_time,
      ),
    );
    return saved.length
      ? saved.map((period) => period.id)
      : ["afternoon", "evening"];
  });
  const [planMessage, setPlanMessage] = useState("");
  const [agentResult, setAgentResult] = useState(null);
  const [agentError, setAgentError] = useState("");
  const [agentWorkflow, setAgentWorkflow] = useState(null);
  const [agentLoading, setAgentLoading] = useState(false);
  const [lastAgentRequest, setLastAgentRequest] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState(null);
  const [editError, setEditError] = useState("");
  const enrolledCourses = courses.filter((course) =>
    ["inProgress", "completed"].includes(course.status),
  );
  const planCourse = courses.find(
    (course) => course.id === studyPlan?.course_id,
  );
  const examCourse =
    initialExam &&
    (courses.find((c) => c.id === initialExam.courseId) || {
      id: initialExam.courseId,
      name: initialExam.course || initialExam.title,
      code: "考試待辦",
    });
  const available = enrolledCourses.length ? enrolledCourses : courses;
  const selectableCourses = [
    ...new Map(
      [...available, planCourse, examCourse]
        .filter(Boolean)
        .map((c) => [c.id, c]),
    ).values(),
  ];
  const activeCourseId = selectableCourses.some(
    (course) => course.id === courseId,
  )
    ? courseId
    : planCourse?.id || selectableCourses[0]?.id || "";
  const courseName =
    selectableCourses.find((course) => course.id === activeCourseId)?.name ||
    "課程";
  const scheduledHours =
    studySessions.reduce(
      (sum, item) => sum + minutes(item.end) - minutes(item.start),
      0,
    ) / 60;
  const upcomingClasses = eventsOnDate(
    DEMO_DATE,
    weeklyClasses,
    personalEvents,
  ).filter((item) => item.kind !== "study");
  const firstDay = weekStart(DEMO_DATE);
  const weekDates = Array.from({ length: 7 }, (_, index) =>
    addDays(firstDay, index),
  );
  const weekEvents = Object.fromEntries(
    weekDates.map((date) => [
      date,
      eventsOnDate(date, weeklyClasses, personalEvents),
    ]),
  );
  const discardPreview = useCallback(() => {
    revision.current++;
    setPreview(null);
    setPreviewLoading(false);
    setAgentLoading(false);
    setAgentResult(null);
    setAgentError("");
    setAgentWorkflow(null);
    setLastAgentRequest(null);
    setPlanMessage("");
  }, []);
  useEffect(
    () => () => {
      revision.current++;
    },
    [],
  );
  const applyRememberedSessionMinutes = useCallback(
    (minutes) => {
      discardPreview();
      setSessionHours(minutes / 60);
    },
    [discardPreview],
  );

  function buildStudyRequest() {
    return {
      startDate: DEMO_DATE,
      examDate: examDate || null,
      finishBy: finishBy || null,
      dailyLimitMinutes: dailyLimit ? Number(dailyLimit) : null,
      hours: Number(hours),
      sessionHours,
      allowedPeriods,
      courseName,
      weeklyClasses: weeklyClasses.map(
        ({ id, title, weekday, start, end, location }) => ({
          id,
          title,
          weekday,
          start,
          end,
          location: location || "",
        }),
      ),
      personalEvents: personalEvents.map(
        ({ id, title, date, start, end, location }) => ({
          id,
          title,
          date,
          start,
          end,
          location: location || "",
        }),
      ),
    };
  }

  function togglePeriod(period) {
    setAllowedPeriods((current) =>
      current.includes(period)
        ? current.filter((item) => item !== period)
        : [...current, period],
    );
  }

  function applyAdvisorDraft(advisorDraft) {
    if (savingRef.current) return;
    discardPreview();
    const matchingCourse = selectableCourses.find(
      (course) => course.name === advisorDraft.courseName,
    );
    if (!matchingCourse) {
      setPlanMessage("請先選擇這份讀書計畫的課程。");
      showSchedule();
      return;
    }
    setCourseId(matchingCourse.id);
    setFinishBy(advisorDraft.finishBy || "");
    setDailyLimit(advisorDraft.dailyLimitMinutes ?? "");
    setFinishBySource("advisor");
    if (matchingCourse.id !== activeCourseId) {
      setExamDate("");
      setExamTaskId(null);
    }
    setHours(advisorDraft.hours);
    setSessionHours(advisorDraft.sessionHours);
    setAllowedPeriods(advisorDraft.allowedPeriods);
    setPlanMessage(
      `已帶入「${advisorDraft.courseName}」的讀完期限。請檢查條件後預覽時段。`,
    );
    showSchedule();
  }

  async function generatePlan(event) {
    event.preventDefault();
    if (savingRef.current) return;
    discardPreview();
    const run = revision.current;
    if (!activeCourseId) return setPlanMessage("請先選擇課程。");
    if (!finishBy && !examDate)
      return setPlanMessage("請至少填寫讀完期限或考試日期。");
    if (
      (finishBy && finishBy < DEMO_DATE) ||
      (examDate && examDate <= DEMO_DATE)
    )
      return setPlanMessage("讀完期限可選今天，考試日期需晚於今天。");
    if (studyEndDate(examDate, finishBy) > addDays(DEMO_DATE, 60))
      return setPlanMessage("請將可安排範圍設在 60 天內。");
    if (!allowedPeriods.length)
      return setPlanMessage("請至少選擇一個可安排時段。");
    const request = buildStudyRequest();
    request.startTime = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Taipei",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).format(new Date(Math.ceil(Date.now() / 60_000) * 60_000));
    setPreviewLoading(true);
    try {
      const safety = await requestStudySafetyInspection({ payload: request });
      if (revision.current !== run) return;
      if (!safety.allowed) {
        setPlanMessage("課表或行程的安全檢查未通過，請檢查資料後重試。");
        return;
      }
      const baseline = planStudySessions(request);
      const input = {
        ...request,
        courseId: activeCourseId,
        finishBySource,
        examTaskId,
      };
      const checked = await previewStudySchedule({
        request: input,
        sessions: baseline.sessions,
      });
      if (revision.current !== run) return;
      setPreview({ ...checked, request: input });
      setLastAgentRequest(request);
      setEditingId(null);
    } catch (error) {
      if (revision.current === run)
        setPlanMessage(`無法預覽。 ${error.message}`);
    } finally {
      if (revision.current === run) setPreviewLoading(false);
    }
  }

  async function explainPreview() {
    if (!preview || !lastAgentRequest) return;
    const run = revision.current;
    setAgentLoading(true);
    setAgentError("");
    try {
      const response = await requestStudyAgentPlan({
        payload: lastAgentRequest,
        signal: globalThis.AbortSignal?.timeout?.(45_000),
      });
      if (revision.current !== run) return;
      const slots = (sessions) => sessions.map(slotKey).sort();
      if (
        !studyPlansMatch(
          slots(preview.sessions),
          slots(response.plan.sessions),
        ) ||
        response.plan.remainingMinutes !== preview.remainingMinutes
      )
        throw new Error(
          "AI 使用的時段與最新課表不同，請參考已驗證的規則預覽。",
        );
      setAgentResult({
        ...response.agent,
        comparison: response.comparison,
        multiAgent: response.multiAgent,
        optimization: response.optimization,
        dataPackage: response.dataPackage,
      });
      setAgentWorkflow(response.workflow);
    } catch (error) {
      if (revision.current !== run) return;
      setAgentError(
        error?.code ? `${error.message}（${error.code}）` : error.message,
      );
      setAgentWorkflow(error?.workflow || null);
    } finally {
      if (revision.current === run) setAgentLoading(false);
    }
  }

  async function confirmPreview() {
    if (!preview?.token || savingRef.current) return;
    savingRef.current = true;
    setSaving(true);
    try {
      await onConfirmSchedule(preview.token);
      revision.current++;
      setPreview(null);
      setAgentLoading(false);
      setPlanMessage("已確認儲存，可在「今日／本週」查看讀書時段。");
    } catch (error) {
      if (error.status === 409) discardPreview();
      setPlanMessage(`未能存入課表。 ${error.message}`);
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  function startEdit(session) {
    setEditingId(session.id);
    setDraft({ date: session.date, start: session.start, end: session.end });
    setEditError("");
  }

  async function saveEdit(session) {
    if (!draft?.date || minutes(draft.end) <= minutes(draft.start))
      return setEditError("請輸入有效的日期與時間。");
    if (
      !studyPlan ||
      draft.date < studyPlan.start_date ||
      draft.date >= studyEndDate(studyPlan.exam_date, studyPlan.finish_by)
    )
      return setEditError("複習時段需在已存計畫的起始日與期限範圍內。");
    const occupied = eventsOnDate(
      draft.date,
      weeklyClasses,
      personalEvents,
      studySessions.filter((item) => item.id !== session.id),
    );
    const conflict = occupied.find((item) => overlaps(draft, item));
    if (conflict)
      return setEditError(`與「${conflict.title}」重疊，請調整時間。`);
    try {
      await onUpdateSession(session, draft);
      discardPreview();
      setAgentResult(null);
      setAgentError("");
      setAgentWorkflow(null);
      setEditingId(null);
      setPlanMessage("已手動調整複習時段並同步到後端。");
    } catch (error) {
      setEditError(error instanceof Error ? error.message : String(error));
    }
  }

  async function removeSession(session) {
    if (
      typeof globalThis.confirm === "function" &&
      !globalThis.confirm(`確定要刪除「${session.title}」這個複習時段嗎？`)
    ) {
      return;
    }
    try {
      await onDeleteSession(session);
      discardPreview();
      setAgentResult(null);
      setAgentError("");
      setAgentWorkflow(null);
      setPlanMessage("已從後端移除複習時段；需要時可重新產生計畫。");
    } catch (error) {
      setPlanMessage(
        `無法刪除複習時段：${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  return (
    <>
      <header className="page-header">
        <div>
          <div className="title-line">
            <h1>智慧學習</h1>
          </div>
        </div>
      </header>
      <div className="study-switch" role="group" aria-label="學習工具">
        {Object.entries({
          schedule: "複習排程",
          advice: "讀書方法",
          settings: "偏好與提醒",
        }).map(([id, label]) => (
          <button
            type="button"
            key={id}
            aria-pressed={view === id}
            onClick={() => setView(id)}
          >
            {label}
          </button>
        ))}
      </div>
      <div hidden={view !== "settings"} className="study-options">
        <StudyMemoryPanel onApplyPreference={applyRememberedSessionMinutes} />
      </div>
      <div className="study-reminders">
        <StudyProactivePanel
          studyPlan={studyPlan}
          studySessions={studySessions}
          personalEvents={personalEvents}
          weeklyClasses={weeklyClasses}
          onReview={showSchedule}
          expanded={view === "settings"}
        />{" "}
      </div>
      <div hidden={view !== "advice"}>
        <StudyAdvisorChat
          online={online}
          context={{
            currentDate: DEMO_DATE,
            selectedCourseName: courseName,
            availableCourseNames: [
              ...new Set(selectableCourses.map((course) => course.name)),
            ],
            allowedPeriods,
            sessionHours,
          }}
          onApplyDraft={applyAdvisorDraft}
        />
      </div>
      <div hidden={view !== "schedule"}>
        <div className="feature-grid study-grid">
          <div className="feature-left">
            <section className="panel form-panel">
              <div className="panel-heading">
                <h2>規劃讀書時段</h2>
              </div>
              <form
                onSubmit={generatePlan}
                onChange={discardPreview}
                className="form-stack"
              >
                <fieldset className="study-inputs" disabled={saving}>
                  <label className="field">
                    <span>課程</span>
                    <select
                      id="study-course"
                      value={activeCourseId}
                      onChange={(event) => {
                        setCourseId(event.target.value);
                        setExamTaskId(null);
                        setExamDate("");
                        setFinishBy("");
                        setFinishBySource("manual");
                      }}
                      disabled={!selectableCourses.length}
                    >
                      {selectableCourses.map((course) => (
                        <option key={course.id} value={course.id}>
                          {course.name}（{course.code}）
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="field">
                    <span>讀完期限（含當天）</span>
                    <input
                      type="date"
                      min={DEMO_DATE}
                      value={finishBy}
                      onChange={(event) => {
                        setFinishBy(event.target.value);
                        setFinishBySource("manual");
                      }}
                    />
                  </label>
                  <label className="field">
                    <span>考試日期（當天不排複習）</span>
                    <input
                      type="date"
                      min={addDays(DEMO_DATE, 1)}
                      value={examDate}
                      onChange={(event) => {
                        setExamTaskId(null);
                        setExamDate(event.target.value);
                      }}
                    />
                  </label>
                  <p className="helper-text">
                    {examTaskId && "考試日期來自考試待辦。"}
                    至少填一個日期。兩項都填時，複習需同時符合兩個期限。
                  </p>
                  <div className="form-row">
                    <label className="field">
                      <span>所需複習時數</span>
                      <div className="input-suffix">
                        <input
                          type="number"
                          min="0.5"
                          max="100"
                          step="0.5"
                          value={hours}
                          onChange={(event) => setHours(event.target.value)}
                        />
                        <span>小時</span>
                      </div>
                    </label>
                    <label className="field">
                      <span>每次安排時長</span>
                      <select
                        value={sessionHours}
                        onChange={(event) =>
                          setSessionHours(Number(event.target.value))
                        }
                      >
                        <option value="1">1 小時</option>
                        <option value="1.5">1.5 小時</option>
                        <option value="2">2 小時</option>
                      </select>
                    </label>
                  </div>
                  <label className="field">
                    <span>每天最多讀幾分鐘（選填）</span>
                    <input
                      type="number"
                      min="1"
                      max="1440"
                      step="1"
                      placeholder="例如 90"
                      value={dailyLimit}
                      onChange={(event) => setDailyLimit(event.target.value)}
                    />
                  </label>
                  <fieldset className="period-field">
                    <legend>可安排時段</legend>
                    {periodOptions.map((period) => (
                      <label key={period.id}>
                        <input
                          type="checkbox"
                          checked={allowedPeriods.includes(period.id)}
                          onChange={() => togglePeriod(period.id)}
                        />
                        <span>
                          {period.label}{" "}
                          <small>
                            ({period.start}–{period.end})
                          </small>
                        </span>
                      </label>
                    ))}
                  </fieldset>
                  <button
                    className="primary-button full-width"
                    type="submit"
                    disabled={previewLoading || saving}
                  >
                    {previewLoading ? "預覽中…" : "預覽讀書計畫"}
                  </button>
                </fieldset>
                {planMessage && (
                  <p className="notice notice-info" role="status">
                    <Icon name="alert" size={18} />
                    {planMessage}
                  </p>
                )}
              </form>
            </section>
            <details className="panel compact-fold">
              <summary>查看本週空檔</summary>
              <section className="panel availability-panel">
                <div className="panel-heading">
                  <h2>本週時間預覽</h2>
                  <span className="subtle">
                    {formatDate(firstDay)}–{formatDate(weekDates[6])}
                  </span>
                </div>
                <div
                  className="availability-week"
                  aria-label="本週課程與個人行程"
                >
                  <div className="availability-week-corner">時段</div>
                  {weekDates.map((date) => (
                    <div
                      className={`availability-week-day${date === DEMO_DATE ? " is-today" : ""}${date < DEMO_DATE ? " is-past" : ""}`}
                      key={date}
                    >
                      <strong>{weekdayLabel(date)}</strong>
                      <small>{date.slice(5).replace("-", "/")}</small>
                    </div>
                  ))}
                  {periodOptions.map((period) => (
                    <React.Fragment key={period.id}>
                      <div className="availability-week-period">
                        <strong>{period.label}</strong>
                        <small>{period.start}</small>
                      </div>
                      {weekDates.map((date) => {
                        const occupied = weekEvents[date].filter((item) =>
                          overlaps(
                            { date, start: period.start, end: period.end },
                            item,
                          ),
                        );
                        return (
                          <div
                            className={`availability-slot${date < DEMO_DATE ? " is-past" : ""}`}
                            key={`${period.id}-${date}`}
                            aria-label={`${formatDate(date)}${period.label}：${occupied.length ? occupied.map((item) => `${item.title} ${item.start} 至 ${item.end}`).join("、") : date < DEMO_DATE ? "已過" : "無固定行程"}`}
                          >
                            {occupied.length ? (
                              occupied.map((item) => (
                                <span
                                  className={`availability-event tone-${item.tone || "blue"}`}
                                  key={item.id}
                                  title={`${item.title} ${item.start}–${item.end}`}
                                >
                                  <strong>{item.title}</strong>
                                  <small>{item.start}</small>
                                </span>
                              ))
                            ) : (
                              <span className="availability-free">
                                {date < DEMO_DATE ? "已過" : "無固定行程"}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </React.Fragment>
                  ))}
                </div>
                <p className="availability-mobile-caption">
                  {formatDate(DEMO_DATE)}課程與行程
                </p>
                <div className="availability-list">
                  {upcomingClasses.map((item) => (
                    <div key={item.id}>
                      <span
                        className={`availability-marker tone-${item.tone || "blue"}`}
                      />
                      <strong>
                        {item.start}–{item.end}
                      </strong>
                      <span>{item.title}</span>
                      <small>{item.location}</small>
                    </div>
                  ))}
                </div>
                <p className="helper-text">
                  產生計畫會避開課程與個人行程；手動調整時也會檢查其他複習時段。
                </p>
              </section>
            </details>
          </div>
          <div className="feature-right">
            {preview && (
              <StudySchedulePreview
                online={online}
                preview={preview}
                saving={saving}
                explaining={agentLoading}
                onConfirm={confirmPreview}
                onExplain={explainPreview}
                onCancel={() => {
                  discardPreview();
                  setPlanMessage("已取消預覽。");
                }}
              />
            )}

            <section className="panel plan-panel">
              <div className="panel-heading">
                <h2>已存入課表的讀書計畫</h2>
                {studySessions.length > 0 && (
                  <button
                    type="button"
                    className="text-link"
                    onClick={() => onShowCalendar(studySessions[0].date)}
                  >
                    查看週課表
                  </button>
                )}
              </div>
              {studyPlan && (
                <StudyDeadlines
                  plan={studyPlan}
                  courseName={planCourse?.name}
                />
              )}
              {studySessions.length ? (
                <div className="study-session-list">
                  <p>
                    已完成{" "}
                    {studySessions.filter((s) => done.includes(s.id)).length} /{" "}
                    {studySessions.length} 個時段
                  </p>
                  {studySessions
                    .slice()
                    .sort((a, b) =>
                      `${a.date}${a.start}`.localeCompare(
                        `${b.date}${b.start}`,
                      ),
                    )
                    .map((session, index) => (
                      <div className="study-session" key={session.id}>
                        <span className="session-number">{index + 1}</span>
                        <div className="session-main">
                          <strong>
                            {formatDate(session.date)}（
                            {weekdayLabel(session.date)}）
                          </strong>
                          <span>
                            {session.start}–{session.end}・
                            {(minutes(session.end) - minutes(session.start)) /
                              60}{" "}
                            小時
                          </span>
                          {editingId === session.id && (
                            <div className="session-edit">
                              <label>
                                日期
                                <input
                                  type="date"
                                  value={draft.date}
                                  onChange={(event) =>
                                    setDraft({
                                      ...draft,
                                      date: event.target.value,
                                    })
                                  }
                                />
                              </label>
                              <label>
                                開始
                                <input
                                  type="time"
                                  value={draft.start}
                                  onChange={(event) =>
                                    setDraft({
                                      ...draft,
                                      start: event.target.value,
                                    })
                                  }
                                />
                              </label>
                              <label>
                                結束
                                <input
                                  type="time"
                                  value={draft.end}
                                  onChange={(event) =>
                                    setDraft({
                                      ...draft,
                                      end: event.target.value,
                                    })
                                  }
                                />
                              </label>
                              <button
                                type="button"
                                className="primary-button small"
                                onClick={() => saveEdit(session)}
                              >
                                儲存
                              </button>
                              <button
                                type="button"
                                className="secondary-button small"
                                onClick={() => setEditingId(null)}
                              >
                                取消
                              </button>
                              {editError && (
                                <p className="form-error" role="alert">
                                  {editError}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                        <span className="session-label">{session.title}</span>
                        <div className="session-actions">
                          <label>
                            <input
                              type="checkbox"
                              checked={done.includes(session.id)}
                              disabled={!completionReady || updatingCompletion}
                              onChange={() => toggleDone(session.id)}
                            />{" "}
                            已讀完
                          </label>
                          <button
                            type="button"
                            className="icon-button"
                            onClick={() => startEdit(session)}
                            aria-label={`調整第 ${index + 1} 個複習時段`}
                          >
                            <Icon name="edit" size={17} />
                          </button>
                          <button
                            type="button"
                            className="icon-button"
                            onClick={() => removeSession(session)}
                            aria-label={`移除第 ${index + 1} 個複習時段`}
                          >
                            <Icon name="trash" size={17} />
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              ) : (
                <p className="empty-state">
                  尚未排定複習。選好課程與期限後即可預覽。
                </p>
              )}
            </section>
            <AgentExplanationPanel
              result={agentResult}
              error={agentError}
              isLoading={agentLoading}
              workflow={agentWorkflow}
            />
            <details className="panel lab">
              <summary>資料與驗證</summary>
              <button type="button" className="text-link" onClick={onEvidence}>
                資料證據
              </button>
              {agentResult && (
                <button
                  className="secondary-button"
                  onClick={() => {
                    const link = document.createElement("a");
                    link.href = URL.createObjectURL(
                      new Blob(
                        [
                          JSON.stringify(
                            agentResult.dataPackage ?? {},
                            null,
                            2,
                          ),
                        ],
                        { type: "application/json" },
                      ),
                    );
                    link.download = "nutn-plan.json";
                    link.click();
                    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
                  }}
                >
                  匯出排程驗證資料
                </button>
              )}
            </details>
            {studyPlan && (
              <section className="panel study-summary-panel">
                <div className="panel-heading">
                  <h2>時數摘要</h2>
                </div>
                <div className="study-numbers">
                  <div>
                    <span>已安排</span>
                    <strong>
                      {scheduledHours} <small>小時</small>
                    </strong>
                  </div>
                  <div>
                    <span>目標</span>
                    <strong>
                      {(studyPlan?.target_minutes || 0) / 60}{" "}
                      <small>小時</small>
                    </strong>
                  </div>
                </div>
                <div className="progress-track">
                  <span
                    style={{
                      width: `${Math.min(100, studyPlan?.target_minutes ? ((scheduledHours * 60) / studyPlan.target_minutes) * 100 : 0)}%`,
                    }}
                  />
                </div>
                <p className="helper-text">
                  此處統計已確認存入課表的讀書時段。
                </p>
              </section>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
