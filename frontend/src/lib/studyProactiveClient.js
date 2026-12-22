export async function requestStudyProactive({
  fetchImpl = globalThis.fetch,
  signal,
} = {}) {
  const response = await fetchImpl("/api/v1/study-proactive/check", {
    signal,
    cache: "no-store",
  });
  const body = await response.json();
  if (!response.ok || !["silent", "suggest"].includes(body.data?.decision)) {
    throw new Error("主動提醒暫時無法確認，已停止本次提醒。");
  }
  return body.data;
}

export function isNewSuggestion(result, feedback, now = Date.now()) {
  if (result?.decision !== "suggest" || !result.suggestionId) return false;
  const previous = feedback[result.suggestionId];
  return (
    !previous ||
    (typeof previous.snoozeUntil === "number" && previous.snoozeUntil <= now)
  );
}
