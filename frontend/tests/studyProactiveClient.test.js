import test from "node:test";
import assert from "node:assert/strict";
import {
  isNewSuggestion,
  requestStudyProactive,
} from "../src/lib/studyProactiveClient.js";

test("proactive check reads backend without a write or client clock", async () => {
  const data = { decision: "suggest", suggestionId: "sample" };
  const result = await requestStudyProactive({
    fetchImpl: async (url, options) => {
      assert.equal(url, "/api/v1/study-proactive/check");
      assert.equal(options.method, undefined);
      assert.equal(options.body, undefined);
      return { ok: true, json: async () => ({ data }) };
    },
  });
  assert.deepEqual(result, data);
  assert.equal(isNewSuggestion(result, {}), true);
  assert.equal(isNewSuggestion(result, { sample: "dismissed" }), false);
  assert.equal(isNewSuggestion(result, { sample: "accepted" }), false);
  assert.equal(isNewSuggestion({ decision: "silent" }, {}), false);
});

test("unavailable backend does not produce a suggestion", async () => {
  await assert.rejects(
    requestStudyProactive({
      fetchImpl: async () => ({ ok: false, json: async () => ({}) }),
    }),
  );
});

test("a snoozed reminder can return after one hour when the condition persists", () => {
  const result = { decision: "suggest", suggestionId: "sample" };
  const feedback = { sample: { snoozeUntil: 3600000 } };
  assert.equal(isNewSuggestion(result, feedback, 3599999), false);
  assert.equal(isNewSuggestion(result, feedback, 3600000), true);
});
