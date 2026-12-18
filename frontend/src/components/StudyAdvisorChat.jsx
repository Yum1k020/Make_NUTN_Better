import React, { useEffect, useRef, useState } from "react";
import Icon from "./Icon.jsx";
import { requestStudyAdvisorReply } from "../lib/studyAdvisorClient.js";

import { sprint } from "../lib/sprint.js";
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
        "嗨，我是 AI 學習顧問。告訴我科目、想在幾天內完成，以及每天能投入多久，我會幫你拆成可執行的方法。",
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
          {strategy.horizonDays} 天・每天 {strategy.dailyMinutes} 分鐘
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
          套用到規則排程表單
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

export default function StudyAdvisorChat({ context, onApplyDraft }) {
  const [messages, setMessages] = useState(initialMessages);
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const log = useRef(null);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages, isLoading]);
  const selectedCourse = context.selectedCourseName || "目前選擇的科目";
  const quickPrompts = [
    `我只剩 2 小時準備${selectedCourse}，先讀什麼？`,
    `我想在兩天內讀完${selectedCourse}，每天可以讀 3 小時，請給我方法。`,
    `${selectedCourse}考前一週該怎麼分配複習？我每天有 90 分鐘。`,
    `我讀${selectedCourse}容易忘記，請教我用主動回想複習。`,
  ];

  async function sendMessage(event) {
    event?.preventDefault();
    const content = input.trim();
    if (!content || isLoading) return;
    const budget = sprint(content, context);
    const userMessage = {
      id: nextMessageId("user"),
      role: "user",
      content,
    };
    const serverMessages = [...messages, userMessage]
      .filter((message) => !message.localOnly)
      .slice(-12)
      .map(({ role, content: messageContent }) => ({
        role,
        content: messageContent,
      }));

    setMessages((current) => [...current, userMessage]);
    setInput("");
    setError("");
    if (budget)
      setMessages((current) => [
        ...current,
        {
          id: nextMessageId("guide"),
          role: "assistant",
          localOnly: true,
          content: budget.text,
          guide: true,
          draft: budget.draft,
        },
      ]);
    setIsLoading(true);
    try {
      const response = await requestStudyAdvisorReply({
        messages: serverMessages,
        context,
        signal:
          typeof AbortSignal !== "undefined" &&
          typeof AbortSignal.timeout === "function"
            ? AbortSignal.timeout(45_000)
            : undefined,
      });
      if (
        budget &&
        (!response.strategy ||
          response.strategy.dailyMinutes !== budget.minutes ||
          response.strategy.horizonDays !== budget.days)
      )
        throw new Error("AI 未能確認時間限制，請先使用上方分段建議。");
      setMessages((current) => [
        ...current,
        {
          id: nextMessageId("assistant"),
          ...response.message,
          strategy: response.strategy,
          plannerDraft: budget?.short ? null : response.plannerDraft,
          boundary: response.boundary,
        },
      ]);
    } catch (requestError) {
      const message =
        requestError instanceof Error
          ? requestError.message
          : String(requestError);
      setError(
        requestError?.code ? `${message}（${requestError.code}）` : message,
      );
    } finally {
      setIsLoading(false);
    }
  }

  function clearConversation() {
    setMessages(initialMessages());
    setInput("");
    setError("");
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
            <h2 id="advisor-title">AI 學習顧問</h2>
            <span className="agent-framework-badge">對話模式</span>
          </div>
          <p className="subtle">
            先討論讀書方法，再由你決定是否套用到安全排程。
          </p>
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
                    : message.role === "assistant"
                      ? "AI 顧問"
                      : "你"}
                </span>
                <div className="advisor-message-bubble">
                  <p style={{ whiteSpace: "pre-line" }}>{message.content}</p>
                  {message.draft && (
                    <button
                      className="secondary-button"
                      onClick={() => onApplyDraft(message.draft)}
                    >
                      帶入 {message.draft.courseName} 排程 · 共{" "}
                      {message.draft.hours} 小時
                    </button>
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
              {error} 你仍可使用下方的規則排程功能。
            </p>
          )}

          <form className="advisor-composer" onSubmit={sendMessage}>
            <label htmlFor="advisor-message" className="sr-only">
              詢問 AI 學習顧問
            </label>
            <textarea
              id="advisor-message"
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
              placeholder="我只剩 90 分鐘讀資料結構，該怎麼分配？"
              disabled={isLoading}
            />
            <button
              type="submit"
              className="primary-button advisor-send-button"
              disabled={isLoading || !input.trim()}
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
          <p>說清楚科目、期限與每天可用時間，建議會更具體。</p>
          <div className="advisor-quick-prompts">
            {quickPrompts.map((prompt) => (
              <button
                type="button"
                key={prompt}
                onClick={() => setInput(prompt)}
                disabled={isLoading}
              >
                {prompt}
              </button>
            ))}
          </div>
          <div className="advisor-safety-note">
            <Icon name="check" size={16} />
            <span>
              AI 只提供方法與草稿；課表衝突、時段與儲存仍由原規則檢查。
            </span>
          </div>
        </aside>
      </div>
    </section>
  );
}
