# Week 11 — Evaluation Fundamentals & Benchmark Design

整理日期：2026-12-02

## 課堂對應

Lecture 11 的核心是：代理 benchmark 不只是一個 prompt 加答案，而是要定義任務、可互動的環境、執行軌跡與 verifier；同時要用 evaluation protocol 固定執行方式，才能得到可比較的分數。

老師最後的自主實作時段沒有要求新增指定功能、工作單或額外交件。本組仍沿用原專題，選擇把現有智慧學習主流程做成可重跑的 benchmark，方便期末展示與後續評估。

## Baseline

`44206c03264898c6b98ffd46fce160261dc3ebdf`

這個 baseline 是 2026-12-02 同學最新的：

`feat: add conversational study advisor`

因此 Week 11 不覆蓋同學新功能，而是把它納入同一套 benchmark。

## 前後端整合

```text
Flask / SQLite
├─ academic.weeklyClasses
├─ personalEvents
└─ current study state
        ↓
React StudyPlanner
├─ 原本 Study Agent
├─ Week 10 Data Package
└─ 同學 StudyAdvisorChat
        ↓
POST /api/v1/study-benchmark/run
        ↓
Week 11 Benchmark Service
├─ main-flow-contract
├─ insufficient-capacity
├─ integrated-environment
├─ privacy-boundary
└─ advisor-confirmation-boundary
        ↓
deterministic graders
        ↓
0–100 score + case evidence + evaluation protocol
        ↓
React Week 11 Agent Benchmark panel
```

## 5 個 benchmark cases

### 1. main-flow-contract

驗證原本 Study Agent 的完整 orchestration 可以完成，而且 Week 10 deterministic verifier 通過。

### 2. insufficient-capacity

故意建立一天內不可能排完 100 小時的任務，確認系統不會假裝成功：

- `remainingMinutes > 0`
- Study Load Review Expert 必須回 `insufficient`
- deterministic verifier 仍須通過

### 3. integrated-environment

確認 React 目前使用的同學 Flask／SQLite 資料真的進入 benchmark：

- academic timetable count
- personal events count
- `integratesClassmateData=true`

### 4. privacy-boundary

確認 Week 10 可重用 Data Package：

- personal event 只保留 id/date/start/end
- title/location 被 redacted
- credentials 不進資料包

### 5. advisor-confirmation-boundary

納入同學 12/2 新增的 conversational study advisor，確認：

- `writesData=false`
- `scheduleRequiresUserAction=true`
- 只產生 `ai-advice-user-confirmed-preview` planner draft

也就是 AI 顧問可以提供方法與草稿，但不能繞過使用者確認直接寫入排程。

## Evaluation Protocol

目前 Week 11 v1 採：

- attempts per case: 1
- network access: false
- write access: false
- provider: offline injected contract providers
- grader: deterministic unit/state/trajectory/boundary checks
- input: 由前端目前的課表、私人行程、選中課程組成
- 每次回傳 input digest，方便確認是不是同一份輸入

### 明確 exclusion

這個分數不包含：

- live OpenAI model quality
- human preference quality
- LLM-as-a-judge subjective quality

所以 `100/100` 的意思是「目前這套整合 contract 與 deterministic boundaries 全通過」，不是宣稱真實模型品質滿分。

## Trustworthy Score

API 額外回傳：

- fair
- reproducible
- transparent
- honest

其中 honest 的具體做法是：不把 offline benchmark 冒充 live model 成績、不挑選最好一次、不隱藏失敗案例。

## Good Benchmark Checklist

v1 明確標示限制：

- Natural：使用目前 app 的整合資料
- Easy to Run：前端一個按鈕／後端一個 API
- Easy to Verify：deterministic graders
- Interpretable：每個 case 有獨立 evidence
- Challenging：limited-v1
- Discriminative：limited-single-system
- Durable：partial，因目前仍是課堂 demo environment

## 執行

Backend：

```bash
python -m pytest backend/tests/test_study_benchmark.py backend/tests/test_study_agent_service.py backend/tests/test_study_advisor.py -q
python -m week11.run_acceptance
```

Frontend：

```bash
cd frontend
npm test
npm run build
npm run format:check
```

## 主要檔案

- `backend/app/study_benchmark_api.py`
- `backend/app/__init__.py`
- `backend/tests/test_study_benchmark.py`
- `frontend/src/lib/studyBenchmarkClient.js`
- `frontend/src/components/StudyPlanner.jsx`
- `frontend/tests/studyBenchmarkClient.test.js`
- `week11/run_acceptance.py`
- `week11/evidence/offline_benchmark.json`
- `docs/week11/EVIDENCE_INDEX.md`

## 安全與誠實界線

- Benchmark 為 read-only。
- 不在前端或 evidence 保存 API key。
- 不保存 hidden reasoning。
- 不回傳私人行程 title/location。
- 不把 injected provider 成績描述為 real OpenAI model score。
- 同學 Study Advisor 仍需要使用者明確套用後才會進規則排程。


## GitHub Actions 實測

Verified candidate SHA：`302f441f023ce0ac705b819722ee4fec216236ab`

Week 11：

- run：`46869717184`
- job：`143420355149`
- focused backend：25 passed
- offline benchmark：100 / 100
- benchmark cases：5 / 5 PASS
- `offline_all_pass=true`
- frontend：46 / 46 passed
- Vite production build：PASS
- Prettier：PASS
- artifact：`15598570003`

同一 candidate 的既有回歸：

- Week 10 run：`46869717283` → PASS
- Week 09 run：`46869717161` → PASS
- Week 08 run：`46869717191` → PASS

CI 產生的 benchmark evidence 已提交到 `week11/evidence/offline_benchmark.json`。
