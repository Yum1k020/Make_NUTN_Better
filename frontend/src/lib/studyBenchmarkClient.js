const DEFAULT_STUDY_BENCHMARK_ENDPOINT = "/api/v1/study-benchmark/run";

export async function requestStudyBenchmark({
  payload,
  endpoint = DEFAULT_STUDY_BENCHMARK_ENDPOINT,
  fetchImpl = globalThis.fetch,
  signal,
} = {}) {
  if (typeof fetchImpl !== "function") {
    throw new Error("No fetch implementation is available.");
  }

  const response = await fetchImpl(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal,
  });
  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(
      body.error || `Benchmark API 回傳 HTTP ${response.status}`,
    );
    error.code = body.code;
    throw error;
  }
  if (!body.benchmark || !Array.isArray(body.cases)) {
    throw new Error("Benchmark API 回傳資料不完整。");
  }
  return body;
}

export { DEFAULT_STUDY_BENCHMARK_ENDPOINT };
