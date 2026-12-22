import test from "node:test";
import assert from "node:assert/strict";
import { initialEvents, weeklyClasses } from "../src/data/demo.js";
import {
  eventsOnDate,
  findEventConflict,
  overlaps,
  planStudySessions,
  weekStart,
} from "../src/lib/planner.js";
import {
  buildComparisonJson,
  getCitationAudit,
  getEvidenceGateMetrics,
} from "../src/lib/evidence.js";
import { studyPlansMatch } from "../src/lib/studyAgentClient.js";
import {
  buildValidatedStudyPlan,
  createStudyAgentService,
  STUDY_PLAN_TOOL_NAME,
} from "../server/studyAgent.js";

function createStudyPlanRequest(overrides = {}) {
  return {
    startDate: "2026-09-17",
    examDate: "2026-09-24",
    hours: 6,
    sessionHours: 2,
    allowedPeriods: ["afternoon", "evening"],
    courseName: "資料結構",
    personalEvents: initialEvents.map(
      ({ id, title, date, start, end, location }) => ({
        id,
        title,
        date,
        start,
        end,
        location,
      }),
    ),
    ...overrides,
  };
}

test("reading deadline includes the last day and an earlier exam excludes its day", () => {
  const input = createStudyPlanRequest({
    examDate: null,
    finishBy: "2026-09-18",
    startTime: "20:05",
    weeklyClasses: [],
    personalEvents: [],
    hours: 20,
    sessionHours: 1,
  });
  const goal = planStudySessions(input);
  assert.ok(goal.sessions.some((s) => s.date === "2026-09-18"));
  assert.ok(
    goal.sessions
      .filter((s) => s.date === input.startDate)
      .every((s) => s.start >= "20:05"),
  );
  const exam = planStudySessions({ ...input, examDate: "2026-09-18" });
  assert.ok(
    exam.sessions.length > 0 &&
      exam.sessions.every((s) => s.date === input.startDate),
  );
});

test("a Thursday resolves to the Monday of the same week", () => {
  assert.equal(weekStart("2026-09-17"), "2026-09-14");
});

test("a shorter final session fits after the full sessions across both goal days", () => {
  const plan = planStudySessions(
    createStudyPlanRequest({
      finishBy: "2026-09-18",
      examDate: null,
      hours: 4.5,
      sessionHours: 2,
      allowedPeriods: ["afternoon"],
      weeklyClasses: [],
      personalEvents: [],
    }),
  );
  assert.equal(plan.remainingMinutes, 0);
  const last = plan.sessions.at(-1);
  assert.deepEqual(
    [last.date, last.start, last.end],
    ["2026-09-18", "15:00", "15:30"],
  );
});

test("weekly classes and personal events appear together", () => {
  const events = eventsOnDate("2026-09-17", weeklyClasses, initialEvents);
  assert.ok(events.some((event) => event.title === "資料結構"));
  assert.ok(events.some((event) => event.title === "社團會議"));
});

test("a private event overlapping a class is reported", () => {
  const conflict = findEventConflict(
    { date: "2026-09-17", start: "09:30", end: "10:30" },
    weeklyClasses,
    initialEvents,
  );
  assert.equal(conflict?.title, "資料結構");
});

test("study sessions fit before the exam without overlapping existing events", () => {
  const result = planStudySessions({
    startDate: "2026-09-17",
    examDate: "2026-09-24",
    hours: 6,
    sessionHours: 2,
    allowedPeriods: ["afternoon", "evening"],
    courseName: "資料結構",
    weeklyClasses,
    personalEvents: initialEvents,
  });
  assert.equal(result.scheduledMinutes, 360);
  assert.equal(result.remainingMinutes, 0);
  assert.equal(result.sessions.length, 3);
  for (const session of result.sessions) {
    assert.ok(session.date < "2026-09-24");
    const occupied = eventsOnDate(session.date, weeklyClasses, initialEvents);
    assert.ok(occupied.every((event) => !overlaps(session, event)));
    assert.ok(
      result.sessions
        .filter((other) => other.id !== session.id)
        .every((other) => !overlaps(session, other)),
    );
  }
});

test("insufficient available time is reported instead of creating conflicts", () => {
  const result = planStudySessions({
    startDate: "2026-09-17",
    examDate: "2026-09-18",
    hours: 10,
    sessionHours: 2,
    allowedPeriods: ["morning"],
    courseName: "資料結構",
    weeklyClasses,
    personalEvents: initialEvents,
  });
  assert.equal(result.scheduledMinutes, 0);
  assert.equal(result.remainingMinutes, 600);
});

test("evidence gate keeps selected citations consistent", () => {
  const audit = getCitationAudit("today-schedule");
  assert.deepEqual(audit.missing, []);
  assert.deepEqual(audit.unused, []);
});

test("evidence gate reports the required fixed query coverage", () => {
  const metrics = getEvidenceGateMetrics();
  assert.equal(metrics.fixedQueryCount, 3);
  assert.equal(metrics.noAnswerCount, 1);
  assert.equal(metrics.coverage.covered, metrics.coverage.total);
  assert.equal(metrics.unsupportedClaims, 0);
  assert.equal(metrics.citationConsistent, true);
});

test("comparison JSON records no-answer failure observation", () => {
  const comparison = buildComparisonJson("live-notice");
  assert.equal(comparison.query_id, "live-notice");
  assert.equal(comparison.selected_evidence.length, 0);
  assert.match(
    comparison.generator_comparison.baseline.observation,
    /coverage failure/,
  );
  assert.equal(
    comparison.generator_comparison.evidenceLocked.unsupportedClaims,
    0,
  );
});

test("framework tool preserves the original deterministic study plan", async () => {
  const request = createStudyPlanRequest();
  const expectedPlan = buildValidatedStudyPlan(request);
  let observedAgent;
  let observedOptions;
  const service = createStudyAgentService({
    apiKey: "test-api-key",
    model: "gpt-test",
    runAgent: async (agent, _input, options) => {
      observedAgent = agent;
      observedOptions = options;
      return {
        finalOutput: {
          summary: "已依規則安排三個複習時段。",
          warnings: [],
          citations: [
            "planner-rule",
            "weekly-classes-fixture",
            "planner-backend-sqlite",
          ],
          refused: false,
        },
      };
    },
  });

  const result = await service.run(request);

  assert.deepEqual(result.plan, expectedPlan);
  assert.equal(result.plan.scheduledMinutes, 360);
  assert.equal(result.plan.remainingMinutes, 0);
  assert.equal(result.plan.sessions.length, 3);
  assert.equal(observedAgent.name, "NUTN Study Planning Agent");
  assert.ok(
    observedAgent.tools.some(
      (agentTool) => agentTool.name === STUDY_PLAN_TOOL_NAME,
    ),
  );
  assert.deepEqual(observedOptions.context.plan, expectedPlan);
  assert.equal(result.agent.framework, "OpenAI Agents SDK");
  assert.equal(result.agent.tool, STUDY_PLAN_TOOL_NAME);
});

test("framework input validation rejects an invalid planning range", () => {
  assert.throws(
    () =>
      buildValidatedStudyPlan(
        createStudyPlanRequest({ examDate: "2026-09-17" }),
      ),
    /考試日期必須晚於規劃起始日/,
  );
});

test("frontend comparison detects framework changes to the rule result", () => {
  const plan = buildValidatedStudyPlan(createStudyPlanRequest());
  assert.equal(studyPlansMatch(plan, structuredClone(plan)), true);
  const reordered = {
    remainingMinutes: plan.remainingMinutes,
    scheduledMinutes: plan.scheduledMinutes,
    sessions: plan.sessions.map((session) => ({
      tone: session.tone,
      location: session.location,
      title: session.title,
      id: session.id,
      end: session.end,
      start: session.start,
      date: session.date,
    })),
  };
  assert.equal(studyPlansMatch(plan, reordered), true);
  assert.equal(studyPlansMatch(plan, { ...plan, remainingMinutes: 30 }), false);
  assert.equal(
    studyPlansMatch(plan, {
      ...plan,
      sessions: plan.sessions.map((session, index) =>
        index === 0 ? { ...session, start: "13:30" } : session,
      ),
    }),
    false,
  );
});

test("daily limits apply across multiple periods and allow a shorter final block each day", () => {
  const result = planStudySessions(
    createStudyPlanRequest({
      startDate: "2026-09-17",
      examDate: null,
      finishBy: "2026-09-18",
      hours: 6,
      sessionHours: 1.5,
      dailyLimitMinutes: 120,
      weeklyClasses: [],
      personalEvents: [],
    }),
  );
  assert.equal(result.scheduledMinutes, 240);
  assert.equal(result.remainingMinutes, 120);
  assert.deepEqual(
    result.sessions.map((s) => [s.date, s.start, s.end]),
    [
      ["2026-09-17", "13:00", "14:30"],
      ["2026-09-18", "13:00", "14:30"],
      ["2026-09-17", "14:30", "15:00"],
      ["2026-09-18", "14:30", "15:00"],
    ],
  );
});
