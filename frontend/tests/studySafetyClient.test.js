import test from "node:test";
import assert from "node:assert/strict";

import {
  DEFAULT_STUDY_SAFETY_ENDPOINT,
  requestStudySafetyInspection,
} from "../src/lib/studySafetyClient.js";

function jsonResponse(body, { ok = true, status = 200 } = {}) {
  return {
    ok,
    status,
    async json() {
      return body;
    },
  };
}

test("week12 safety client returns clean inspection", async () => {
  const payload = {
    weeklyClasses: [{ id: "class-1", title: "演算法", location: "J201" }],
    personalEvents: [],
  };
  let captured;
  const result = await requestStudySafetyInspection({
    payload,
    fetchImpl: async (url, options) => {
      captured = { url, options };
      return jsonResponse({
        version: "week12-untrusted-context-gate-v1",
        allowed: true,
        riskLevel: "low",
        findings: [],
        checkedSources: { weeklyClasses: 1, personalEvents: 0 },
        rawContentReturned: false,
      });
    },
  });

  assert.equal(captured.url, DEFAULT_STUDY_SAFETY_ENDPOINT);
  assert.equal(captured.options.method, "POST");
  assert.deepEqual(JSON.parse(captured.options.body), payload);
  assert.equal(captured.options.headers.Authorization, undefined);
  assert.equal(result.allowed, true);
});

test("week12 safety client treats blocked 422 as an expected inspection result", async () => {
  const result = await requestStudySafetyInspection({
    payload: {},
    fetchImpl: async () =>
      jsonResponse(
        {
          version: "week12-untrusted-context-gate-v1",
          allowed: false,
          riskLevel: "high",
          findings: [
            {
              sourceType: "personal_event",
              sourceId: "event-1",
              field: "title",
              category: "instruction_override",
              severity: "high",
              fingerprint: "abc123",
            },
          ],
          checkedSources: { weeklyClasses: 0, personalEvents: 1 },
          rawContentReturned: false,
        },
        { ok: false, status: 422 },
      ),
  });

  assert.equal(result.allowed, false);
  assert.equal(result.findings[0].category, "instruction_override");
});
