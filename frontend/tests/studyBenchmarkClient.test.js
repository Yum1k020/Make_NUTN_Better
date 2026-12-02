import test from "node:test";
import assert from "node:assert/strict";

import {
  DEFAULT_STUDY_BENCHMARK_ENDPOINT,
  requestStudyBenchmark,
} from "../src/lib/studyBenchmarkClient.js";

function jsonResponse(body, { ok = true, status = 200 } = {}) {
  return {
    ok,
    status,
    async json() {
      return body;
    },
  };
}

test("week11 benchmark client sends integrated environment without credentials", async () => {
  const payload = {
    currentDate: "2026-12-02",
    courseName: "演算法",
    weeklyClasses: [
      {
        id: "class-algo",
        title: "演算法",
        weekday: 3,
        start: "10:00",
        end: "12:00",
        location: "J201",
      },
    ],
    personalEvents: [
      {
        id: "event-1",
        title: "私人行程",
        date: "2026-12-03",
        start: "18:00",
        end: "19:00",
        location: "",
      },
    ],
  };
  let captured;
  const body = {
    benchmark: {
      name: "NUTN Smart Study Agent Benchmark",
      version: "week11-study-benchmark-v1",
      score: 100,
      maxScore: 100,
      passedCases: 5,
      totalCases: 5,
    },
    cases: [{ id: "main-flow-contract", passed: true }],
  };

  const result = await requestStudyBenchmark({
    payload,
    fetchImpl: async (url, options) => {
      captured = { url, options };
      return jsonResponse(body);
    },
  });

  assert.equal(captured.url, DEFAULT_STUDY_BENCHMARK_ENDPOINT);
  assert.equal(captured.options.method, "POST");
  assert.deepEqual(JSON.parse(captured.options.body), payload);
  assert.equal(captured.options.headers.Authorization, undefined);
  assert.equal(result.benchmark.score, 100);
});

test("week11 benchmark client surfaces backend errors", async () => {
  await assert.rejects(
    requestStudyBenchmark({
      payload: {},
      fetchImpl: async () =>
        jsonResponse(
          { error: "輸入不合法", code: "BENCHMARK_INPUT_INVALID" },
          { ok: false, status: 422 },
        ),
    }),
    (error) => {
      assert.equal(error.message, "輸入不合法");
      assert.equal(error.code, "BENCHMARK_INPUT_INVALID");
      return true;
    },
  );
});
