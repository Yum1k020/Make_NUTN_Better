import React, { useMemo, useState } from "react";
import Icon from "./Icon.jsx";
import { checkPlannedCourses } from "../lib/plannerApiClient.js";

function RequirementOverview({ rule }) {
  const requirements = rule?.credit_requirements;
  if (!requirements) return null;
  return (
    <section className="curriculum-overview" aria-label="115 學年度畢業門檻">
      <div>
        <span>最低畢業學分</span>
        <strong>{requirements.minimum_total_credits}</strong>
        <small>學分</small>
      </div>
      <div>
        <span>通識課程</span>
        <strong>{requirements.general_education.minimum_total_credits}</strong>
        <small>核心與選修分別檢核</small>
      </div>
      <div>
        <span>系專業必選修</span>
        <strong>
          {requirements.department_required.required_credits +
            requirements.department_elective.minimum_credits}
        </strong>
        <small>
          必修 {requirements.department_required.required_credits}＋選修至少{" "}
          {requirements.department_elective.minimum_credits}
        </small>
      </div>
      <div>
        <span>領域學程</span>
        <strong>{rule.program_requirements.minimum_completed_programs}</strong>
        <small>至少完成的學程數</small>
      </div>
    </section>
  );
}

function ProgramCard({ program, plannedCourseNames }) {
  const names = program.unmapped_course_names || [];
  const selectedCount = names.filter((name) =>
    plannedCourseNames.has(name),
  ).length;
  return (
    <article className="program-card">
      <div className="program-card-head">
        <div>
          <h3>{program.name}</h3>
          <span>已通過且已認列 3 門</span>
        </div>
        <strong>
          {Math.min(selectedCount, program.minimum_passed_courses)} /{" "}
          {program.minimum_passed_courses}
        </strong>
      </div>
      <div className="program-course-tags">
        {names.map((name) => (
          <span
            className={plannedCourseNames.has(name) ? "selected" : ""}
            key={name}
          >
            {name}
          </span>
        ))}
      </div>
      <small>
        {program.data_status === "complete" ? "對照完成" : "正式課程 ID 待確認"}
      </small>
    </article>
  );
}

export default function CoursePlanner({
  plannedCourses,
  onToggleCourse,
  academic,
  initialCatalog = "department_required",
}) {
  const [catalog, setCatalog] = useState(initialCatalog);
  const [query, setQuery] = useState("");
  const [review, setReview] = useState(null);
  const [checking, setChecking] = useState(false);
  async function reviewCourse(course) {
    setReview(null);
    setChecking(true);
    try {
      const result = await checkPlannedCourses(
        [
          ...plannedCourses.map(({ course_id, offering_id }) => ({
            course_id,
            offering_id,
          })),
          { course_id: course.id },
        ],
        academic.profile.current_semester_id || "semester-115-1",
      );
      const prerequisite = result.prerequisite_checks.find(
        (item) => item.course_id === course.id,
      );
      const missing = (prerequisite?.missing_course_ids || []).map(
        (id) => courses.find((c) => c.id === id)?.name || id,
      );
      const notices = [];
      if (result.duplicate_courses.includes(course.id))
        notices.push("這門課已在規劃中。");
      if (
        result.warnings.some(
          (w) => w.course_id === course.id && w.code === "ALREADY_PASSED",
        )
      )
        notices.push("修課紀錄顯示這門課已通過。");
      if (prerequisite?.status === "not_met")
        notices.push("先修條件尚未滿足，請查看 " + missing.join("、") + "。");
      if (prerequisite?.status === "needs_confirmation")
        notices.push("先修條件待系所確認。");
      if (result.schedule_conflicts.length)
        notices.push("目前清單包含已知時段衝突。");
      if (!result.schedule_check_complete)
        notices.push("尚缺班別時段，選課前請確認是否衝堂。");
      setReview({ id: course.id, notices });
    } catch (error) {
      setReview({ id: course.id, error: error.message });
    } finally {
      setChecking(false);
    }
  }
  const courses = academic.courses || [];
  const rule = academic.rule;
  const programs = academic.programs || [];
  const enrollments = academic.enrollments || [];
  const plannedIdSet = useMemo(
    () => new Set(plannedCourses.map((course) => course.course_id)),
    [plannedCourses],
  );
  const planned = useMemo(
    () => courses.filter((course) => plannedIdSet.has(course.id)),
    [courses, plannedIdSet],
  );
  const plannedCourseNames = useMemo(
    () => new Set(planned.map((course) => course.name)),
    [planned],
  );
  const normalizedQuery = query.trim().toLocaleLowerCase("zh-TW");
  const visibleCourses = courses.filter(
    (course) =>
      course.category === catalog &&
      (!normalizedQuery ||
        `${course.code} ${course.name} ${course.recommendedTerm}`
          .toLocaleLowerCase("zh-TW")
          .includes(normalizedQuery)),
  );
  const plannedCredits = planned.reduce(
    (sum, course) => sum + course.credits,
    0,
  );
  const requiredCount = courses.filter(
    (course) => course.category === "department_required",
  ).length;
  const electiveCount = courses.filter(
    (course) => course.category === "department_elective",
  ).length;

  return (
    <>
      <header className="page-header curriculum-header">
        <div>
          <div className="title-line">
            <h1>修課規劃</h1>
            <span className="academic-year-badge">115 學年度</span>
          </div>
          <p>加入清單的課程不計入已取得學分。</p>
        </div>
      </header>
      <RequirementOverview rule={rule} />

      <div className="feature-grid courses-grid curriculum-grid">
        <div className="feature-left">
          <section className="panel course-catalog-panel">
            <div className="course-catalog-heading">
              <div>
                <h2>課程目錄</h2>
                <span>
                  必修 {requiredCount} 門；專業選修 {electiveCount} 門
                </span>
              </div>
              <label className="course-search">
                <span className="sr-only">搜尋課程名稱或代碼</span>
                <Icon name="search" size={17} />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="搜尋課名、代碼或年級"
                />
              </label>
            </div>
            <div className="catalog-tabs" role="tablist" aria-label="課程類別">
              {[
                ["department_required", "專業必修", requiredCount],
                ["department_elective", "專業選修", electiveCount],
              ].map(([id, label, count]) => (
                <button
                  type="button"
                  role="tab"
                  aria-selected={catalog === id}
                  className={catalog === id ? "selected" : ""}
                  onClick={() => setCatalog(id)}
                  key={id}
                >
                  {label}
                  <span>{count}</span>
                </button>
              ))}
            </div>
            <div className="course-list" role="tabpanel">
              {visibleCourses.map((course) => {
                const selected = plannedIdSet.has(course.id);
                return (
                  <article className="course-row" key={course.id}>
                    <div className="course-icon">
                      <Icon name="book" size={20} />
                    </div>
                    <div className="course-main">
                      <div>
                        <h3>{course.name}</h3>
                        <span
                          className={`course-type ${catalog === "department_required" ? "required" : ""}`}
                        >
                          {course.type}
                        </span>
                      </div>
                      <p>
                        {course.code}・{course.credits} 學分・
                        {course.recommendedTerm}
                      </p>
                      <small>來源：{rule?.rule_set_id}</small>
                    </div>
                    <button
                      type="button"
                      className={
                        selected
                          ? "secondary-button small"
                          : "primary-button small"
                      }
                      aria-pressed={selected}
                      disabled={checking}
                      onClick={() =>
                        selected
                          ? onToggleCourse(course.id)
                          : reviewCourse(course)
                      }
                    >
                      {selected ? "移出規劃" : "加入規劃"}
                    </button>
                    {!selected && review?.id === course.id && (
                      <div className="course-review" role="status">
                        <strong>加入前檢查</strong>
                        {review.error ? (
                          <p>{review.error}</p>
                        ) : (
                          <>
                            {review.notices.length ? (
                              <ul>
                                {review.notices.map((message) => (
                                  <li key={message}>{message}</li>
                                ))}
                              </ul>
                            ) : (
                              <p>已完成先修與時段檢查。</p>
                            )}
                            <button
                              type="button"
                              className="primary-button small"
                              disabled={checking}
                              onClick={async () => {
                                setChecking(true);
                                try {
                                  await onToggleCourse(course.id);
                                  setReview(null);
                                } finally {
                                  setChecking(false);
                                }
                              }}
                            >
                              確認加入清單
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          className="text-link"
                          onClick={() => setReview(null)}
                        >
                          取消
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
              {!visibleCourses.length && (
                <p className="empty-state">找不到符合條件的課程。</p>
              )}
            </div>
          </section>

          <section className="panel program-panel">
            <div className="panel-heading">
              <div>
                <h2>115 專業領域學程</h2>
                <span className="subtle">課程完成與證書推定分開顯示</span>
              </div>
            </div>
            <div className="program-grid">
              {programs.map((program) => (
                <ProgramCard
                  program={program}
                  plannedCourseNames={plannedCourseNames}
                  key={program.program_id}
                />
              ))}
            </div>
          </section>
        </div>

        <div className="feature-right curriculum-side">
          <section className="panel planned-panel">
            <div className="panel-heading">
              <h2>我的修課清單</h2>
            </div>
            {planned.length ? (
              <div className="planned-list">
                {planned.map((course) => (
                  <div key={course.id}>
                    <div>
                      <strong>{course.name}</strong>
                      <span>
                        {course.code}・{course.type}・{course.credits} 學分
                      </span>
                    </div>
                    <button
                      className="icon-button"
                      type="button"
                      onClick={() => onToggleCourse(course.id)}
                      aria-label={`移除${course.name}`}
                    >
                      <Icon name="close" size={17} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="empty-state">尚未加入課程。</p>
            )}
            <div className="panel-foot">
              <span>{planned.length} 門課</span>
              <strong>{plannedCredits} 規劃學分</strong>
            </div>
          </section>

          <section className="panel requirement-detail-panel">
            <div className="panel-heading">
              <h2>已修紀錄</h2>
              <span className="academic-year-mini">115</span>
            </div>
            {enrollments.length ? (
              <ul className="requirement-list">
                {enrollments.map((enrollment) => (
                  <li key={enrollment.enrollment_id}>
                    {enrollment.course_snapshot.name}・
                    {enrollment.enrollment_status === "finished"
                      ? "已完成"
                      : "修習中"}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="empty-state">目前沒有已修紀錄。</p>
            )}
          </section>

          <section className="panel source-panel">
            <details>
              <summary>學分如何認列？</summary>
              <p>共同認列範圍尚未提供，已修課程會保留為待確認。</p>
            </details>
          </section>
        </div>
      </div>
    </>
  );
}
