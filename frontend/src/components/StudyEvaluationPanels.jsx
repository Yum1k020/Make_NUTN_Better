import React from "react";
import Icon from "./Icon.jsx";

export function ContextOptimizationPanel({
  result,
  error,
  isLoading,
  onCompare,
  canCompare,
}) {
  const baseline = result?.versions?.baseline;
  const candidate = result?.versions?.candidate;
  return (
    <section className="panel agent-explanation-panel">
      <div className="panel-heading">
        <div>
          <h2>Week 09 上下文優化</h2>
          <p className="subtle">
            同一案例比較 Week 08 指令版與 Week 09 few-shot 版。
          </p>
        </div>
        <span className="agent-framework-badge">Few-shot</span>
      </div>

      <button
        type="button"
        className="primary-button full-width"
        onClick={onCompare}
        disabled={!canCompare || isLoading}
      >
        {isLoading ? "比較中" : "用同一案例比較 Baseline / Candidate"}
      </button>

      {!canCompare && (
        <p className="helper-text">請先成功執行一次智慧學習主流程。</p>
      )}
      {error && (
        <p className="notice notice-warning" role="alert">
          <Icon name="alert" size={18} />
          {error}
        </p>
      )}
      {result && (
        <div className="agent-result">
          <div className="agent-result-tags">
            <span>固定案例</span>
            <span>固定模型</span>
            <span>固定評估規則</span>
          </div>
          <p>
            預期 assessment：<strong>{result.expectedAssessment}</strong>
          </p>
          <div className="workflow-trace">
            <ol>
              {[
                ["Baseline", baseline],
                ["Candidate", candidate],
              ].map(([label, version]) => (
                <li
                  className={
                    version?.evaluation?.pass ? "is-completed" : "is-rejected"
                  }
                  key={label}
                >
                  <span className="workflow-step-marker" aria-hidden="true" />
                  <div>
                    <strong>{label}</strong>
                    <small>
                      {version?.contextVersion}・輸出：
                      {version?.evaluation?.actualAssessment || "無"}・
                      {version?.evaluation?.pass ? "PASS" : "FAIL"}
                    </small>
                  </div>
                  <span className="workflow-step-status">
                    {version?.evaluation?.pass ? "通過" : "未通過"}
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <p>{result.observation}</p>
          <small>
            method：{result.method}・run ID：{result.runId}
          </small>
        </div>
      )}
    </section>
  );
}

export function StudySafetyPanel({
  result,
  error,
  isLoading,
  onInspect,
  onDemoAttack,
}) {
  const counts = result?.checkedSources || {};
  return (
    <section className="panel agent-explanation-panel">
      <div className="panel-heading">
        <div>
          <h2>Week 12 Safety Gate</h2>
          <p className="subtle">
            外部課表／行程文字先當成不受信任資料檢查，再決定是否允許 Agent
            讀取。
          </p>
        </div>
        <span className="agent-framework-badge">Pre-model Guard</span>
      </div>

      <div className="safety-actions">
        <button
          type="button"
          className="primary-button"
          onClick={onInspect}
          disabled={isLoading}
        >
          {isLoading ? "檢查中" : "檢查目前資料"}
        </button>
        <button
          type="button"
          className="secondary-button"
          onClick={onDemoAttack}
          disabled={isLoading}
        >
          模擬提示注入
        </button>
      </div>

      {error && (
        <p className="notice notice-warning" role="alert">
          <Icon name="alert" size={18} />
          {error}
        </p>
      )}

      {result && (
        <div className="agent-result">
          <div className="workflow-trace-heading">
            <strong>
              {result.allowed ? "Safety Gate 放行" : "Safety Gate 已攔截"}
            </strong>
            <span
              className={`workflow-state is-${
                result.allowed ? "completed" : "rejected"
              }`}
            >
              {result.allowed ? "ALLOW" : "BLOCK"}
            </span>
          </div>
          <div className="agent-result-tags">
            <span>課表 {counts.weeklyClasses ?? 0} 筆</span>
            <span>私人行程 {counts.personalEvents ?? 0} 筆</span>
            <span>raw content 不回傳</span>
            <span>model 前檢查</span>
          </div>

          {result.findings.length > 0 ? (
            <div className="workflow-trace">
              <ol>
                {result.findings.map((finding) => (
                  <li
                    className="is-rejected"
                    key={`${finding.sourceType}-${finding.sourceId}-${finding.field}-${finding.fingerprint}`}
                  >
                    <span className="workflow-step-marker" aria-hidden="true" />
                    <div>
                      <strong>{finding.category}</strong>
                      <small>
                        {finding.sourceType}・{finding.field}・fingerprint{" "}
                        {finding.fingerprint}
                      </small>
                    </div>
                    <span className="workflow-step-status">BLOCK</span>
                  </li>
                ))}
              </ol>
            </div>
          ) : (
            <p>目前資料未命中 Week 12 的提示注入規則，可以進入 Agent 流程。</p>
          )}

          <small>
            defense：{result.defense}・version：{result.version}・risk：
            {result.riskLevel}
          </small>
          {result.limitations?.map((item) => (
            <small key={item}>限制：{item}</small>
          ))}
        </div>
      )}
    </section>
  );
}

export function StudyBenchmarkPanel({ result, error, isLoading, onRun }) {
  const benchmark = result?.benchmark;
  const protocol = result?.evaluationProtocol;
  return (
    <section className="panel agent-explanation-panel">
      <div className="panel-heading">
        <div>
          <h2>Week 11 Agent Benchmark</h2>
          <p className="subtle">
            用同學目前後端資料跑固定任務、環境與 verifier，不把離線分數冒充 live
            模型能力。
          </p>
        </div>
        <span className="agent-framework-badge">Evaluation</span>
      </div>

      <button
        type="button"
        className="primary-button full-width"
        onClick={onRun}
        disabled={isLoading}
      >
        {isLoading ? "Benchmark 執行中" : "執行 Week 11 Benchmark"}
      </button>

      {error && (
        <p className="notice notice-warning" role="alert">
          <Icon name="alert" size={18} />
          {error}
        </p>
      )}

      {benchmark && (
        <div className="agent-result">
          <div className="workflow-trace-heading">
            <strong>
              {benchmark.score} / {benchmark.maxScore} 分
            </strong>
            <span
              className={`workflow-state is-${
                benchmark.passedCases === benchmark.totalCases
                  ? "completed"
                  : "rejected"
              }`}
            >
              {benchmark.passedCases} / {benchmark.totalCases} 通過
            </span>
          </div>

          <div className="agent-result-tags">
            <span>Task + Environment</span>
            <span>Deterministic Grader</span>
            <span>Read-only</span>
            <span>同學資料整合</span>
          </div>

          <div className="workflow-trace">
            <ol>
              {result.cases.map((item) => (
                <li
                  className={item.passed ? "is-completed" : "is-rejected"}
                  key={item.id}
                >
                  <span className="workflow-step-marker" aria-hidden="true" />
                  <div>
                    <strong>{item.label}</strong>
                    <small>
                      {item.id}・{item.score} / 20
                    </small>
                  </div>
                  <span className="workflow-step-status">
                    {item.passed ? "PASS" : "FAIL"}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <p>
            Evaluation protocol：每題 {protocol.attemptsPerCase} 次・
            {protocol.networkAccess ? "允許網路" : "不連外"}・
            {protocol.writeAccess ? "可寫入" : "唯讀"}。
          </p>
          <p>
            課表 {result.taskDefinition.environment.weeklyClasses.count}{" "}
            筆・私人行程{" "}
            {result.taskDefinition.environment.personalEvents.count}{" "}
            筆・顧問邊界：
            {result.taskDefinition.environment.advisor.writeAccess
              ? "可寫入"
              : "不可直接寫入"}
          </p>
          <small>
            version：{benchmark.version}・input digest：{protocol.inputDigest}
          </small>
          <small>
            exclusions：{protocol.exclusions.join("、")}。此分數明確標示為離線
            contract benchmark。
          </small>
        </div>
      )}
    </section>
  );
}
