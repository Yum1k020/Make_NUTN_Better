# 系統架構

[首頁](../../README.md) · [開發指南](../development.md) · [操作與驗收](../release.md)

## 一份讀書計畫如何存進週曆

```mermaid
flowchart TD
    A[React 收集課表、期限與空檔] --> B{Flask 安全檢查}
    B -->|拒絕或無法檢查| C[停止，不寫入]
    B -->|通過| D[前端規則計算時段]
    D -->|沒有空檔| E[提示調整條件]
    D -->|有可用時段| F{預覽與確認}
    F -->|取消| G[保留原計畫]
    F -->|確認| H[Flask 驗證並寫入 SQLite]
    H -->|成功| I[週曆顯示新計畫]
    I -->|選用 Agent| J[取得說明並比對排程]
    J -->|一致| K[顯示說明]
    J -->|不一致或服務失敗| L[保留已儲存的規則排程]
```

[StudyPlanner](../../frontend/src/components/StudyPlanner.jsx) 負責流程控制。它呼叫 [planStudySessions](../../frontend/src/lib/planner.js) 產生預覽，使用者確認後才呼叫 `onReplaceSchedule`。後端儲存失敗時，流程會在取得 Agent 說明前停止。

## AI 能做哪些事

| 階段 | 具體分工 |
| --- | --- |
| 決定怎麼讀 | [本機衝刺規劃](../../frontend/src/lib/sprint.js) 拆分時間。[線上顧問](../../backend/app/study_advisor_api.py) 提供策略，使用者可將草稿帶入規劃表單。 |
| 解釋排程 | [Agent API](../../backend/app/study_agent_api.py) 協調工具與模型。[前端用戶端](../../frontend/src/lib/studyAgentClient.js) 的 `studyPlansMatch` 檢查結果，模型回覆不會覆寫已存時段。 |
| 解釋畢業缺項 | [規則程式](../../backend/app/planner_graduation.py) 計算進度，[說明服務](../../backend/app/graduation_explanation_api.py) 負責解讀結果。 |

## 資料存在哪裡

[App.jsx](../../frontend/src/App.jsx) 管理畫面狀態，透過 [plannerApiClient](../../frontend/src/lib/plannerApiClient.js) 呼叫 Flask 的 `/api/v1`。追查重新整理後的資料可從 [planner.py](../../backend/app/planner.py) 進入 [db.py](../../backend/app/db.py)。

預設使用示範資料。建立第一個[本機帳號](../release.md#本機帳號)後會啟用登入，各帳號使用獨立資料庫。示範資料不會自動搬移。帳號處理由 [accounts.py](../../backend/app/accounts.py) 負責。
