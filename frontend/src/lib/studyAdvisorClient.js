const DEFAULT_STUDY_ADVISOR_ENDPOINT = "/api/v1/study-advisor/chat";

export async function requestStudyAdvisorReply({
  messages,
  context,
  endpoint = DEFAULT_STUDY_ADVISOR_ENDPOINT,
  fetchImpl = globalThis.fetch,
  signal,
} = {}) {
  if (typeof fetchImpl !== "function") {
    throw new Error("No fetch implementation is available.");
  }

  const response = await fetchImpl(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages, context }),
    signal,
  });
  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(
      body.error || `AI 學習顧問回傳 HTTP ${response.status}`,
    );
    error.code = body.code;
    throw error;
  }
  if (
    body.message?.role !== "assistant" ||
    typeof body.message?.content !== "string" ||
    typeof body.needsClarification !== "boolean"
  ) {
    throw new Error("AI 學習顧問回傳資料不完整。");
  }
  return body;
}

export { DEFAULT_STUDY_ADVISOR_ENDPOINT };
