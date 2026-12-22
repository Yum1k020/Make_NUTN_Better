export const periodOptions = [
  { id: "morning", label: "上午", start: "08:00", end: "12:00" },
  { id: "afternoon", label: "下午", start: "13:00", end: "18:00" },
  { id: "evening", label: "晚上", start: "18:00", end: "22:00" },
];

export function getStudyOptions(courses, plan, exam, currentDate) {
  const enrolled = courses.filter((course) =>
    ["inProgress", "completed"].includes(course.status),
  );
  const planCourse = courses.find((course) => course.id === plan?.course_id);
  const examCourse =
    exam &&
    (courses.find((course) => course.id === exam.courseId) || {
      id: exam.courseId,
      name: exam.course || exam.title,
      code: "考試待辦",
    });
  const available = enrolled.length ? enrolled : courses;
  const selectableCourses = [
    ...new Map(
      [...available, planCourse, examCourse]
        .filter(Boolean)
        .map((course) => [course.id, course]),
    ).values(),
  ];
  const savedPeriods = periodOptions.filter((period) =>
    plan?.allowed_windows?.some(
      (window) =>
        period.start === window.start_time && period.end === window.end_time,
    ),
  );
  return {
    selectableCourses,
    planCourse,
    advisorContext: {
      currentDate,
      selectedCourseName: "",
      availableCourseNames: [
        ...new Set(selectableCourses.map((course) => course.name)),
      ],
      allowedPeriods: savedPeriods.length
        ? savedPeriods.map((period) => period.id)
        : ["afternoon", "evening"],
      sessionHours: plan?.session_minutes ? plan.session_minutes / 60 : 2,
    },
  };
}
