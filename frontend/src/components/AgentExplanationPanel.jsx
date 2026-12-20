import React from "react";
import Icon from "./Icon.jsx";

const workflowStatusLabels = {
  completed: "通過",
  rejected: "拒絕",
  failed: "失敗",
};

function formatStageEvidence(stage) {
  const evidence = stage.evidence || {};
  if (stage.id === "validate-request") {
    return stage.status === "completed"
      ? `${evidence.fieldCount} 個欄位・${evidence.personalEventCount} 筆私人行程`
      : `${evidence.issueCount} 項問題・下游 ${evidence.downstreamCalls} 次`;
  }
  if (stage.id === "build-plan") {
    return stage.status === "completed"
      ? `${evidence.sessionCount} 個時段・已安排 ${evidence.scheduledMinutes} 分鐘・尚缺 ${evidence.remainingMinutes} 分鐘`
      : `${evidence.errorSource}・嘗試 ${evidence.attemptCount} 次`;
  }
  if (stage.id === "verify-plan") {
    return stage.status === "completed"
      ? `檢查 ${evidence.checkedSessionCount} 個時段・${evidence.issueCount} 項問題`
      : `${evidence.issueCount} 項問題・下游 ${evidence.downstreamCalls} 次`;
  }
  if (stage.id === "model-tool-call") {
    return `${evidence.provider}・${evidence.model}・tool ${evidence.tool}`;
  }
  if (stage.id === "validate-tool-args") {
    return `${evidence.issueCount} 項問題・${evidence.confirmationRequired ? "需要人工確認" : "唯讀預覽免確認"}`;
  }
  if (stage.id === "execute-tool") {
    return `${evidence.sessionCount} 個時段・已安排 ${evidence.scheduledMinutes} 分鐘・尚缺 ${evidence.remainingMinutes} 分鐘`;
  }
  if (stage.id === "return-tool-result") {
    return `${evidence.functionResponseCount} 筆工具結果・${evidence.citationCount} 個來源`;
  }
  if (stage.id === "delegate-study-load-expert") {
    return stage.status === "completed"
      ? `${evidence.role}・tool ${evidence.toolCalls} 次・${evidence.assessment}`
      : `${evidence.role}・tool ${evidence.toolCalls} 次`;
  }
  if (stage.id === "integrate-expert-review") {
    return `${evidence.returnedBy} → ${evidence.caller}・${evidence.recommendationCount} 項建議`;
  }
  return stage.status === "completed"
    ? `${evidence.provider}・${evidence.citationCount} 個來源・嘗試 ${evidence.attemptCount} 次`
    : `${evidence.errorSource}・嘗試 ${evidence.attemptCount} 次`;
}

function WorkflowTrace({ workflow }) {
  if (!workflow) return null;
  return (
    <div className="workflow-trace" aria-label="Prompt chaining 執行軌跡">
      <div className="workflow-trace-heading">
        <strong>Prompt chaining 執行軌跡</strong>
        <span className={`workflow-state is-${workflow.status}`}>
          {workflow.status === "completed" ? "完成" : "已停止"}
        </span>
      </div>
      <ol>
        {workflow.stages.map((stage) => (
          <li className={`is-${stage.status}`} key={stage.id}>
            <span className="workflow-step-marker" aria-hidden="true" />
            <div>
              <strong>{stage.label}</strong>
              <small>{formatStageEvidence(stage)}</small>
            </div>
            <span className="workflow-step-status">
              {workflowStatusLabels[stage.status] || stage.status}
            </span>
          </li>
        ))}
      </ol>
      {workflow.stopReason && (
        <p className="workflow-stop-reason">
          停止原因：<code>{workflow.stopReason}</code>
        </p>
      )}
      <small className="workflow-run-id">
        workflow：{workflow.name}・version：{workflow.version}
        {workflow.runId ? `・run ID：${workflow.runId}` : ""}
      </small>
    </div>
  );
}

function MultiAgentTrace({ multiAgent }) {
  if (!multiAgent) return null;
  const expert = multiAgent.expertReview;
  return (
    <div className="workflow-trace" aria-label="多代理協作軌跡">
      <div className="workflow-trace-heading">
        <strong>Multi-Agent Route A</strong>
        <span className="workflow-state is-completed">2 個角色</span>
      </div>
      <ol>
        {multiAgent.roles.map((role) => (
          <li className="is-completed" key={role.id}>
            <span className="workflow-step-marker" aria-hidden="true" />
            <div>
              <strong>{role.label}</strong>
              <small>
                {role.id === "study-coordinator"
                  ? `保留主控制權・tool：${role.tools.join("、")}`
                  : "受限專家・無 Tool／無資料庫寫入權限"}
              </small>
            </div>
            <span className="workflow-step-status">完成</span>
          </li>
        ))}
      </ol>
      {expert && (
        <div className="agent-result">
          <div className="agent-result-tags">
            <span>專家評估：{expert.assessment}</span>
            <span>最小共享 context</span>
          </div>
          <p>{expert.summary}</p>
          {expert.recommendations.length > 0 && (
            <ul>
              {expert.recommendations.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
        </div>
      )}
      <small className="workflow-run-id">
        Coordinator → Study Load Review Expert → Coordinator
      </small>
    </div>
  );
}

function AgentDataPackagePanel({ dataPackage }) {
  if (!dataPackage) return null;
  const environment = dataPackage.environment || {};
  const verifier = dataPackage.verifier || {};
  const trajectory = dataPackage.trajectory || {};
  return (
    <div className="workflow-trace" aria-label="Week 10 Agent Data Package">
      <div className="workflow-trace-heading">
        <strong>Week 10 Agent Data Package</strong>
        <span
          className={`workflow-state is-${
            verifier.passed ? "completed" : "rejected"
          }`}
        >
          {verifier.passed ? "可核對" : "需檢查"}
        </span>
      </div>
      <div className="agent-result">
        <div className="agent-result-tags">
          <span>Task</span>
          <span>Environment</span>
          <span>Trajectory</span>
          <span>Verifier</span>
        </div>
        <p>
          {dataPackage.task.courseName}・目標 {dataPackage.task.targetMinutes}{" "}
          分鐘・ 每次 {dataPackage.task.sessionMinutes} 分鐘
        </p>
        <ul>
          <li>
            課表：{environment.weeklyClasses?.count ?? 0} 筆・
            {environment.weeklyClasses?.source}
          </li>
          <li>
            私人行程：{environment.personalEvents?.count ?? 0} 筆・只保留
            ID／日期／時間
          </li>
          <li>
            軌跡：{trajectory.stepCount ?? 0} 步・來源 {trajectory.source}
          </li>
          <li>
            驗證：{verifier.planIssueCount ?? 0} 項排程問題・assessment{" "}
            {verifier.actualAssessment} / {verifier.expectedAssessment}
          </li>
        </ul>
        <div className="workflow-trace">
          <ol>
            {(trajectory.steps || []).map((step) => (
              <li
                className={`is-${
                  step.status === "completed" ? "completed" : "rejected"
                }`}
                key={`${step.step}-${step.action}`}
              >
                <span className="workflow-step-marker" aria-hidden="true" />
                <div>
                  <strong>{step.action}</strong>
                  <small>{step.actor}</small>
                </div>
                <span className="workflow-step-status">{step.status}</span>
              </li>
            ))}
          </ol>
        </div>
        <small className="workflow-run-id">
          package：{dataPackage.packageId}・不含 credentials／私人行程文字
        </small>
      </div>
    </div>
  );
}

export default function AgentExplanationPanel({
  result,
  error,
  isLoading,
  workflow,
}) {
  if (!result && !error && !isLoading) return null;
  return (
    <section className="panel agent-explanation-panel">
      <div className="panel-heading">
        <div>
          <h2>AI 排程說明</h2>
        </div>
      </div>
      {isLoading ? (
        <p className="agent-state" role="status">
          <Icon name="check" size={18} />
          正在整理學習建議…
        </p>
      ) : error ? (
        <p className="notice notice-warning" role="alert">
          <Icon name="alert" size={18} />
          {error}
        </p>
      ) : result ? (
        <div className="agent-result">
          <p>{result.summary}</p>
          {result.warnings.length > 0 && (
            <ul>
              {result.warnings.map((warning) => (
                <li key={warning}>{warning}</li>
              ))}
            </ul>
          )}
          <details>
            <summary>資料來源與執行紀錄</summary>
            <div className="agent-citations" aria-label="Agent 使用資料來源">
              {result.citations.map((citation) => (
                <span key={citation}>{citation}</span>
              ))}
            </div>
            <small>
              tool：{result.tool}・model：{result.model}・排程規則未交由 LLM
            </small>
            <MultiAgentTrace multiAgent={result.multiAgent} />
          </details>
          <details>
            <summary>查看排程驗證資料</summary>
            <AgentDataPackagePanel dataPackage={result.dataPackage} />
          </details>
        </div>
      ) : (
        <p className="empty-state">
          按下「預覽排程＋AI 建議」，可查看框架如何呼叫既有排程工具。
        </p>
      )}
      {workflow && (
        <details>
          <summary>處理步驟</summary>
          <WorkflowTrace workflow={workflow} />
        </details>
      )}
    </section>
  );
}
