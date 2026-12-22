# 系統架構

[首頁](../../README.md) · [開發指南](../development.md) · [操作與驗收](../release.md)

## 一份讀書計畫如何存進週曆

```mermaid
flowchart TD
    A[React 收集課表、期限與空檔] --> B{Flask 安全檢查}
    B -->|拒絕或無法檢查| C[停止，不寫入]
    B -->|通過| D[前端規則計算時段]
    D --> E[Flask 依目前課表核對時間和每日上限]
    E -->|無時段| G[顯示時數缺口]
    E -->|有時段| F[顯示新增、保留及移除的時段]
    F -->|選用 AI 說明| J[協調代理與負荷檢查代理解釋預覽]
    F -->|取消| K[保留原課表]
    F -->|確認| H[重新檢查課表版本並寫入同一筆交易]
    H --> I[週曆讀回時段及保留的完成紀錄]
```

`previewStudySchedule` 向後端取得候選與確認憑證。確認時間、目前帳號、課表占用或原計畫有變時，後端會要求重新預覽。相同憑證重送可讀回同一份結果。讀完日含當天，考試日當天排除。前端會核對 AI 說明中的時段和缺口是否與後端預覽一致。[預覽與確認](../../backend/app/planner_preview.py) · [學生操作畫面](../../frontend/src/components/StudyPlanner.jsx)

## AI 能做哪些事

| 階段 | 具體分工 |
| --- | --- |
| 決定怎麼讀 | [本機衝刺規劃](../../frontend/src/lib/sprint.js) 拆分時間。[線上顧問](../../backend/app/study_advisor_api.py) 提供策略，使用者可將草稿帶入規劃表單。 |
| 解釋排程 | [Agent API](../../backend/app/study_agent_api.py) 協調工具與模型。[前端用戶端](../../frontend/src/lib/studyAgentClient.js) 的 `studyPlansMatch` 檢查結果，模型回覆不會覆寫已存時段。 |
| 解釋畢業缺項 | [規則程式](../../backend/app/planner_graduation.py) 計算進度，[說明服務](../../backend/app/graduation_explanation_api.py) 負責解讀結果。 |

## 資料存在哪裡

[App.jsx](../../frontend/src/App.jsx) 管理畫面狀態，透過 [plannerApiClient](../../frontend/src/lib/plannerApiClient.js) 呼叫 Flask 的 `/api/v1`。追查重新整理後的資料可從 [planner.py](../../backend/app/planner.py) 進入 [db.py](../../backend/app/db.py)。

預設使用示範資料。建立第一個[本機帳號](../release.md#本機帳號)後會啟用登入，各帳號使用獨立資料庫。示範資料不會自動搬移。帳號處理由 [accounts.py](../../backend/app/accounts.py) 負責。
