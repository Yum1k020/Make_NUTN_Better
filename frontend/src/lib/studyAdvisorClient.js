const DEFAULT_STUDY_ADVISOR_ENDPOINT = "/api/v1/study-advisor/chat";

export function localReadingReply(question, budget, material) {
  const chapter = question.match(
    /第\s*[0-9零一二兩三四五六七八九十百]+\s*章/,
  )?.[0];
  const parts = [];
  if (budget)
    parts.push(
      budget.days === 1
        ? `沿用剛才的 ${budget.minutes} 分鐘${chapter ? `，這次讀${chapter}` : ""}。`
        : `沿用 ${budget.days} 天、每天 ${budget.minutes} 分鐘的安排。`,
    );
  if (material) {
    const pages = material.pages
      .map((text, i) => ({ n: material.firstPage + i, text }))
      .filter((p) => p.text.trim());
    const chapterPage = chapter
      ? pages.findIndex((p) => p.text.includes(chapter))
      : -1;
    let section = pages;
    if (chapterPage >= 0) {
      section = pages.slice(chapterPage);
      const nextChapter = section.findIndex(
        (p, i) =>
          i > 0 &&
          /第\s*[0-9零一二兩三四五六七八九十百]+\s*章/.test(p.text) &&
          !p.text.includes(chapter),
      );
      if (nextChapter > 0) section = section.slice(0, nextChapter);
    } else if (chapter) {
      parts.push(
        `所選頁面沒有標出「${chapter}」，可在「查看文字與選擇頁碼」指定該章範圍。`,
      );
    }
    const sampled = [
      ...new Set([
        section[0],
        section[Math.floor(section.length / 2)],
        section.at(-1),
      ]),
    ].filter(Boolean);
    const prompts = ["先讀", "接著整理", "最後用自己的話解釋"];
    sampled.forEach((p, i) =>
      parts.push(
        `${prompts[i]}第 ${p.n} 頁的「${p.text.split("\n")[0].slice(0, 72)}」。`,
      ),
    );
    parts.push("合上簡報，說明這些重點的關係，再翻回對應頁核對。");
  } else if (chapter) {
    parts.push(
      `先把${chapter}的各節標題列成問題，逐節閱讀並閉書回答，最後用章末例題自測。上傳簡報後，就能對照實際頁碼。`,
    );
  } else if (!budget) {
    parts.push(
      "你想讀哪一科、還有多少時間？也可以上傳簡報，再選這次要讀的頁面。",
    );
  } else {
    parts.push(
      "先列出這次要能回答的問題，依前面的時間分配閱讀、練習，最後閉書核對。",
    );
  }
  return parts.join("\n");
}

export function advisorHistory(messages) {
  const history = [];
  let remaining = 6000;
  for (
    let index = messages.length - 1;
    index >= 0 && history.length < 12;
    index--
  ) {
    const { localOnly, role, content } = messages[index];
    if (localOnly) continue;
    const text = Array.from(content).slice(0, 1000);
    if (text.length > remaining) break;
    history.unshift({ role, content: text.join("") });
    remaining -= text.length;
  }
  return history;
}

export async function requestStudyAdvisorReply({
  messages,
  context,
  material,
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
    body: JSON.stringify({
      messages,
      context,
      ...(material ? { material } : {}),
    }),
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
