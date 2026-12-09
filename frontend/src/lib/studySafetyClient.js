const DEFAULT_STUDY_SAFETY_ENDPOINT = "/api/v1/study-safety/inspect";

export async function requestStudySafetyInspection({
  payload,
  endpoint = DEFAULT_STUDY_SAFETY_ENDPOINT,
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

  if (response.status === 422 && body.allowed === false) {
    return body;
  }
  if (!response.ok) {
    const error = new Error(
      body.error || `Safety API 回傳 HTTP ${response.status}`,
    );
    error.code = body.code;
    throw error;
  }
  if (typeof body.allowed !== "boolean" || !Array.isArray(body.findings)) {
    throw new Error("Safety API 回傳資料不完整。");
  }
  return body;
}

export { DEFAULT_STUDY_SAFETY_ENDPOINT };
