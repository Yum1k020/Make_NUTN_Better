import React, { useEffect, useRef, useState } from "react";
import Icon from "./Icon.jsx";
import StudyMaterialAttachment, {
  useStudyMaterial,
} from "./StudyMaterialAttachment.jsx";
import {
  advisorHistory,
  localReadingReply,
  requestStudyAdvisorReply,
} from "../lib/studyAdvisorClient.js";

import { readingSessionForSlides, sprint } from "../lib/sprint.js";
let messageSequence = 0;

function nextMessageId(role) {
  messageSequence += 1;
  return `${role}-${messageSequence}`;
}

function initialMessages() {
  return [
    {
      id: "advisor-welcome",
      role: "assistant",
      localOnly: true,
      content:
        "你想讀哪一科、哪個章節？告訴我剩下多少時間，我可以幫你安排讀法。",
    },
  ];
}

function StrategyCard({ strategy, plannerDraft, onApplyDraft }) {
  if (!strategy) return null;
  return (
    <div className="advisor-strategy">
      <div className="advisor-strategy-summary">
        <strong>{strategy.subject}</strong>
        <span>
          {strategy.horizonDays === 1
            ? `共 ${strategy.dailyMinutes} 分鐘`
            : `${strategy.horizonDays} 天・每天 ${strategy.dailyMinutes} 分鐘`}
        </span>
      </div>
      <p>{strategy.goal}</p>
      <ol>
        {strategy.dayPlans.map((day) => (
          <li key={day.dayNumber}>
            <div>
              <span>Day {day.dayNumber}</span>
              <strong>{day.focus}</strong>
            </div>
            <ul>
              {day.actions.map((action) => (
                <li key={action}>{action}</li>
              ))}
            </ul>
            <small>驗收：{day.checkpoint}</small>
          </li>
        ))}
      </ol>
      <div className="advisor-method-tips">
        {strategy.methodTips.map((tip) => (
          <span key={tip}>{tip}</span>
        ))}
      </div>
      {plannerDraft ? (
        <button
          type="button"
          className="secondary-button advisor-apply-button"
          onClick={() => onApplyDraft(plannerDraft)}
        >
          帶入複習排程
          <Icon name="right" size={16} />
        </button>
      ) : (
        <p className="advisor-boundary-note">
          短時衝刺、非半小時倍數或未對應課程時，請依建議自行計時。
        </p>
      )}
    </div>
  );
}

function LocalDraft({ draft, courses, onApply }) {
  const [selected, setSelected] = useState("");
  const courseName = draft.courseName || selected;
  return (
    <div>
      {!draft.courseName && (
        <label className="field">
          這次要讀哪一門課？
          <select
            value={selected}
            onChange={(event) => setSelected(event.target.value)}
          >
            <option value="">請選擇課程</option>
            {courses.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
      )}
      <button
        type="button"
        className="secondary-button"
        disabled={!courseName}
        onClick={() => onApply({ ...draft, courseName })}
      >
        帶入 {courseName} 排程 · 共 {draft.hours} 小時
      </button>
    </div>
  );
}

export function useStudyAdvisor(online) {
  const [messages, setMessages] = useState(initialMessages);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const inFlight = useRef(false);
  const material = useStudyMaterial();

  function canSend(question) {
    return (
      !isLoading &&
      !material.loading &&
      !material.rangeError &&
      Boolean(question.trim() || material.selection)
    );
  }

  async function sendMessage(question, context) {
    if (!canSend(question) || inFlight.current) return;
    const attachment = material.selection;
    const content =
      question.trim() || "請依這份簡報的頁碼與前面的讀書時間，整理重點和讀法。";
    const budget = sprint(content, context);
    const previousBudget = messages.findLast((message) => message.guide)?.guide;
    const activeBudget = budget || previousBudget;
    const slidePlan = readingSessionForSlides(activeBudget, attachment);
    const userMessage = {
      id: nextMessageId("user"),
      role: "user",
      content,
      attachmentLabel: attachment
        ? `${attachment.name} · 第 ${attachment.firstPage}–${attachment.firstPage + attachment.pages.length - 1} 頁`
        : null,
    };
    const serverMessages = advisorHistory([...messages, userMessage]);
    function addLocalReply(reason = "") {
      const answer = localReadingReply(content, activeBudget, attachment);
      setMessages((current) => [
        ...current,
        {
          id: nextMessageId("local"),
          role: "assistant",
          localOnly: true,
          fallback: true,
          slidePlan,
          content: reason ? reason + "\n" + answer : answer,
        },
      ]);
    }

    setMessages((current) => [...current, userMessage]);
    setError("");
    if (budget)
      setMessages((current) => [
        ...current,
        {
          id: nextMessageId("guide"),
          role: "assistant",
          localOnly: true,
          content: budget.text,
          guide: budget,
          draft: budget.draft,
        },
      ]);
    if (!online) {
      if (!budget || attachment) addLocalReply();
      return;
    }
    inFlight.current = true;
    setIsLoading(true);
    try {
      const response = await requestStudyAdvisorReply({
        messages: serverMessages,
        context,
        material: attachment,
        signal:
          typeof AbortSignal !== "undefined" &&
          typeof AbortSignal.timeout === "function"
            ? AbortSignal.timeout(45_000)
            : undefined,
      });
      if (
        activeBudget &&
        response.strategy &&
        (response.strategy.dailyMinutes !== activeBudget.minutes ||
          response.strategy.horizonDays !== activeBudget.days)
      ) {
        addLocalReply("AI 的分段與你指定的時間不符，以下沿用本機時間分配。");
        return;
      }
      setMessages((current) => [
        ...current,
        {
          id: nextMessageId("assistant"),
          ...response.message,
          strategy: response.strategy,
          slidePlan:
            !response.strategy && !response.needsClarification
              ? slidePlan
              : null,
          plannerDraft: activeBudget?.short ? null : response.plannerDraft,
          boundary: response.boundary,
        },
      ]);
    } catch (requestError) {
      if (
        [
          "ADVISOR_OUTPUT_INVALID",
          "OPENAI_INVALID_ADVISOR_OUTPUT",
          "OPENAI_MISSING_TEXT",
        ].includes(requestError?.code)
      ) {
        addLocalReply("這次 AI 沒有產生完整答覆，先依你提供的範圍整理讀法。");
        return;
      }
      const message =
        requestError instanceof Error
          ? requestError.message
          : String(requestError);
      setError(
        requestError?.code === "OPENAI_API_KEY_NOT_CONFIGURED"
          ? budget
            ? "目前使用本機建議，AI 顧問尚未啟用。"
            : "AI 顧問尚未啟用。輸入剩餘時間，例如「只剩 90 分鐘」，即可取得本機建議。"
          : message,
      );
    } finally {
      inFlight.current = false;
      setIsLoading(false);
    }
  }

  function clearConversation() {
    setMessages(initialMessages());
    setError("");
    material.remove();
  }

  return {
    online,
    messages,
    error,
    isLoading,
    sendMessage,
    clearConversation,
    material,
    canSend,
  };
}

export default function StudyAdvisorChat({ advisor, context, onApplyDraft }) {
  const { online, messages, error, isLoading } = advisor;
  const [input, setInput] = useState("");
  const log = useRef(null);
  const editor = useRef(null);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages, isLoading]);
  const selectedCourse = context.selectedCourseName || "資料結構";
  const quickPrompts = [
    `我想在三個小時內讀完${selectedCourse}，該怎麼分配時間？`,
    `我想在兩天內讀完${selectedCourse}，每天可以讀 3 小時，請給我方法。`,
    `${selectedCourse}考前一週該怎麼分配複習？我每天有 90 分鐘。`,
    `我讀${selectedCourse}容易忘記，請教我用主動回想複習。`,
  ];

  function sendMessage(event) {
    event.preventDefault();
    if (!advisor.canSend(input)) return;
    advisor.sendMessage(input, context);
    setInput("");
  }

  function clearConversation() {
    advisor.clearConversation();
    setInput("");
    editor.current?.focus();
  }

  return (
    <section
      className="panel advisor-chat-panel"
      aria-labelledby="advisor-title"
    >
      <div className="panel-heading advisor-chat-heading">
        <div>
          <div className="advisor-title-line">
            <span className="advisor-icon">
              <Icon name="book" size={20} />
            </span>
            <h2 id="advisor-title" tabIndex={-1}>
              {online ? "AI 學習顧問" : "讀書方法"}
            </h2>
            <span className="agent-framework-badge">
              {online ? "對話模式" : "本機規則"}
            </span>
          </div>
          <p className="subtle">輸入科目和剩餘時間，取得分段建議。</p>
        </div>
        <button
          type="button"
          className="text-link"
          onClick={clearConversation}
          disabled={isLoading}
        >
          清除對話
        </button>
      </div>

      <div className="advisor-chat-layout">
        <div className="advisor-conversation">
          <div ref={log} className="advisor-messages" aria-live="polite">
            {messages.map((message) => (
              <article
                className={`advisor-message is-${message.role}`}
                key={message.id}
              >
                <span className="advisor-message-role">
                  {message.guide
                    ? "即時分配 · 本機規則"
                    : message.fallback
                      ? "本機讀書建議"
                      : message.role === "assistant"
                        ? online
                          ? "AI 顧問"
                          : "讀書助手"
                        : "你"}
                </span>
                <div className="advisor-message-bubble">
                  {message.guide ? (
                    <div className="sprint-guide">
                      <strong>{message.guide.heading}</strong>
                      {message.guide.dailySteps.map((steps, index) => (
                        <div key={index}>
                          {message.guide.days > 1 && (
                            <strong>第 {index + 1} 天</strong>
                          )}
                          <ol>
                            {steps.map((step, k) => (
                              <li key={k}>{step}</li>
                            ))}
                          </ol>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p style={{ whiteSpace: "pre-line" }}>{message.content}</p>
                  )}
                  {message.attachmentLabel && (
                    <small>{message.attachmentLabel}</small>
                  )}
                  {message.slidePlan && (
                    <details className="sprint-guide advisor-slide-plan">
                      <summary>
                        查看這份簡報的 {message.slidePlan.minutes}{" "}
                        分鐘分配（本機）
                      </summary>
                      <ol>
                        {message.slidePlan.steps.map((step, index) => (
                          <li key={index}>{step}</li>
                        ))}
                      </ol>
                    </details>
                  )}
                  {message.draft && (
                    <LocalDraft
                      draft={message.draft}
                      courses={context.availableCourseNames}
                      onApply={onApplyDraft}
                    />
                  )}
                  <StrategyCard
                    strategy={message.strategy}
                    plannerDraft={message.plannerDraft}
                    onApplyDraft={onApplyDraft}
                  />
                  {message.boundary && (
                    <small>未分享私人行程・未寫入資料・排程需由你確認</small>
                  )}
                </div>
              </article>
            ))}
            {isLoading && (
              <div className="advisor-typing" role="status">
                <span />
                <span />
                <span />
                AI 顧問正在整理方法
              </div>
            )}
          </div>

          {error && (
            <p
              className="notice notice-warning advisor-chat-error"
              role="alert"
            >
              <Icon name="alert" size={18} />
              {error}
            </p>
          )}

          <StudyMaterialAttachment
            material={advisor.material}
            busy={isLoading}
            online={online}
          />
          <form className="advisor-composer" onSubmit={sendMessage}>
            <label htmlFor="advisor-message" className="sr-only">
              {online ? "詢問 AI 學習顧問" : "輸入科目與可用時間"}
            </label>
            <textarea
              id="advisor-message"
              ref={editor}
              rows="2"
              maxLength="1000"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (
                  !event.nativeEvent.isComposing &&
                  event.key === "Enter" &&
                  !event.shiftKey
                ) {
                  event.preventDefault();
                  event.currentTarget.form?.requestSubmit();
                }
              }}
              placeholder="我想在三個小時內讀完資料結構的樹與排序，該怎麼讀？"
              disabled={isLoading}
            />
            <button
              type="submit"
              className="primary-button advisor-send-button"
              disabled={!advisor.canSend(input)}
            >
              {isLoading ? "思考中" : "送出"}
              <Icon name="right" size={17} />
            </button>
          </form>
          <p className="advisor-composer-hint">
            Enter 送出，Shift + Enter 換行。
          </p>
        </div>

        <aside className="advisor-guide" aria-label="提問範例">
          <strong>可以這樣問</strong>
          <p>可以告訴我想讀的章節，以及這次總共有多少時間。</p>
          <div className="advisor-quick-prompts">
            {quickPrompts.map((prompt) => (
              <button
                type="button"
                key={prompt}
                onClick={() => {
                  setInput(prompt);
                  editor.current?.focus();
                }}
                disabled={isLoading}
              >
                {prompt}
              </button>
            ))}
          </div>
          <div className="advisor-safety-note">
            <Icon name="check" size={16} />
            <span>套用建議後，請先預覽，再確認儲存。</span>
          </div>
        </aside>
      </div>
    </section>
  );
}
