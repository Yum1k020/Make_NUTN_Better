import assert from "node:assert/strict";
import test from "node:test";

import {
  DEFAULT_STUDY_ADVISOR_ENDPOINT,
  advisorHistory,
  localReadingReply,
  requestStudyAdvisorReply,
} from "../src/lib/studyAdvisorClient.js";

const context = {
  currentDate: "2026-09-17",
  selectedCourseName: "資料結構",
  availableCourseNames: ["資料結構"],
  allowedPeriods: ["afternoon", "evening"],
  sessionHours: 1.5,
};

test("chapter follow-ups keep the time budget and reference the selected slides", () => {
  const budget = { days: 1, minutes: 180 };
  const material = {
    name: "教材.pdf",
    firstPage: 3,
    pages: ["第三章", "第四章 控制訊號", "單週期資料路徑", "第五章"],
  };
  const answer = localReadingReply("第四章", budget, material);
  assert.match(answer, /180 分鐘/);
  assert.match(answer, /第 4 頁的「第四章 控制訊號」/);
  assert.match(answer, /第 5 頁的「單週期資料路徑」/);
  assert.doesNotMatch(answer, /第五章/);
  assert.match(localReadingReply("第四章", budget, null), /上傳簡報/);
});

test("follow-up questions fit the API history limit and omit local reading guides", () => {
  const messages = Array.from({ length: 12 }, (_, index) => ({
    role: index % 2 ? "assistant" : "user",
    content: "書".repeat(index % 2 ? 1600 : 1000),
  }));
  const question = { role: "user", content: "排序可以怎麼練？" };
  const result = advisorHistory([
    ...messages,
    { localOnly: true, content: "本機方法" },
    question,
  ]);
  assert.deepEqual(result.at(-1), question);
  assert.equal(result.length, 6);
  assert.ok(
    result.every(
      (message) =>
        message.content.length <= 1000 && !message.content.includes("本機"),
    ),
  );
});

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
