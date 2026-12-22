import test from "node:test";
import assert from "node:assert/strict";
import { readingSessionForSlides, sprint } from "../src/lib/sprint.js";
for (const [input, days, min] of [
  ["只剩兩小時", 1, 120],
  ["我想在三個小時內讀完資料結構", 1, 180],
  ["最後留 15 分鐘自測，我要在３個小時以內讀完", 1, 180],
  ["剩一個半小時", 1, 90],
  ["剩 1 小時 30 分鐘", 1, 90],
  ["我剩三天每天一個小時半", 3, 90],
  ["2天共3小時", 2, 90],
  ["剩45分鐘", 1, 45],
  ["剩５天", 5, 60],
]) {
  test(input, () => {
    const plan = sprint(input, { availableCourseNames: [] });
    const rows = plan.text.split("\n").slice(1);
    assert.equal(rows.length, days);
    for (const row of rows)
      assert.equal(
        [...row.matchAll(/(\d+) 分鐘/g)].reduce((a, m) => a + Number(m[1]), 0),
        min,
      );
  });
}
test("a three-hour reading session includes reading, breaks and a final self-check", () => {
  const plan = sprint("資料結構三個小時內讀完", {
    availableCourseNames: ["資料結構"],
  });
  assert.equal(plan.heading, "資料結構 · 接下來 180 分鐘");
  assert.equal(plan.short, true);
  assert.equal(plan.draft, null);
  assert.deepEqual(
    plan.dailySteps[0].map((step) => Number(step.match(/\d+/)[0])),
    [10, 45, 5, 45, 5, 45, 5, 20],
  );
  assert.match(plan.dailySteps[0][0], /章節/);
  assert.match(plan.dailySteps[0].at(-1), /合書回答/);
});
test("only representable multi-day budgets can become drafts", () => {
  const context = {
    availableCourseNames: ["資料結構"],
    selectedCourseName: "資料結構",
    currentDate: "2026-12-31",
    sessionHours: 2,
  };
  const plan = sprint("剩兩天每天90分鐘", context);
  assert.equal(plan.draft.hours, 3);
  assert.equal(plan.draft.courseName, null);
  assert.equal(
    sprint("資料結構剩兩天每天90分鐘", context).draft.courseName,
    "資料結構",
  );
  assert.equal(plan.draft.finishBy, "2027-01-01");
  assert.equal(plan.draft.examDate, null);
  assert.equal(plan.draft.dailyLimitMinutes, 90);
  assert.equal(sprint("剩45分鐘", context).draft, null);
  assert.equal(sprint("剩一天每天45分鐘", context).draft, null);
});

test("a text-only AI reply can display a timed method for just the attached pages", () => {
  const budget = sprint("三小時內", { availableCourseNames: [] });
  const plan = readingSessionForSlides(budget, {
    firstPage: 2,
    pages: ["單週期資料路徑", "控制訊號"],
  });
  assert.match(plan.steps[1], /45 分鐘讀第 2 頁.*單週期資料路徑/);
  assert.match(plan.steps[3], /45 分鐘讀第 3 頁.*控制訊號/);
  const total = plan.steps.reduce(
    (sum, step) => sum + Number(step.match(/(\d+) 分鐘/)[1]),
    0,
  );
  assert.equal(total, 180);
});
