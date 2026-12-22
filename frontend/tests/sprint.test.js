import test from "node:test";
import assert from "node:assert/strict";
import { sprint } from "../src/lib/sprint.js";
for (const [input, days, min] of [
  ["只剩兩小時", 1, 120],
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
