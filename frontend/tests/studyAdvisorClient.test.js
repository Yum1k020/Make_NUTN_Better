import assert from "node:assert/strict";
import test from "node:test";

import {
  DEFAULT_STUDY_ADVISOR_ENDPOINT,
  requestStudyAdvisorReply,
} from "../src/lib/studyAdvisorClient.js";

const context = {
  currentDate: "2026-09-17",
  selectedCourseName: "資料結構",
  availableCourseNames: ["資料結構"],
  allowedPeriods: ["afternoon", "evening"],
  sessionHours: 1.5,
};

test("study advisor sends bounded conversation context to the Flask endpoint", async () => {
  const requests = [];
  const fetchImpl = async (url, options) => {
    requests.push({ url, options });
    return {
      ok: true,
      status: 200,
      json: async () => ({
        message: { role: "assistant", content: "這是一份兩天計畫。" },
        needsClarification: false,
        strategy: { horizonDays: 2 },
        plannerDraft: { courseName: "資料結構", hours: 6 },
      }),
    };
  };

  const result = await requestStudyAdvisorReply({
    messages: [{ role: "user", content: "兩天讀完資料結構" }],
    context,
    fetchImpl,
  });

  assert.equal(requests[0].url, DEFAULT_STUDY_ADVISOR_ENDPOINT);
  assert.equal(requests[0].options.method, "POST");
  assert.deepEqual(JSON.parse(requests[0].options.body), {
    messages: [{ role: "user", content: "兩天讀完資料結構" }],
    context,
  });
  assert.equal(result.strategy.horizonDays, 2);
});

test("study advisor surfaces safe API errors and codes", async () => {
  const fetchImpl = async () => ({
    ok: false,
    status: 503,
    json: async () => ({
      error: "AI 學習顧問目前無法連線。",
      code: "OPENAI_API_KEY_NOT_CONFIGURED",
    }),
  });

  await assert.rejects(
    requestStudyAdvisorReply({
      messages: [{ role: "user", content: "怎麼讀？" }],
      context,
      fetchImpl,
    }),
    (error) => {
      assert.equal(error.message, "AI 學習顧問目前無法連線。");
      assert.equal(error.code, "OPENAI_API_KEY_NOT_CONFIGURED");
      return true;
    },
  );
});

test("study advisor rejects an incomplete success payload", async () => {
  const fetchImpl = async () => ({
    ok: true,
    status: 200,
    json: async () => ({ message: { role: "assistant" } }),
  });

  await assert.rejects(
    requestStudyAdvisorReply({
      messages: [{ role: "user", content: "怎麼讀？" }],
      context,
      fetchImpl,
    }),
    /回傳資料不完整/,
  );
});
