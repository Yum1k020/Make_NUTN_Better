# AI 學習顧問 API

## 目的

`POST /api/v1/study-advisor/chat` 提供短期讀書方法的自然語言對話，例如「我想在兩天內讀完資料結構，每天可以讀三小時」。模型負責拆解目標與說明方法，不負責正式課表衝突判斷，也沒有資料庫寫入權限。

## Request

```json
{
  "messages": [
    {
      "role": "user",
      "content": "我想在兩天內讀完資料結構，每天可以讀三小時。"
    }
  ],
  "context": {
    "currentDate": "2026-12-02",
    "selectedCourseName": "資料結構",
    "availableCourseNames": ["資料結構", "離散數學"],
    "allowedPeriods": ["afternoon", "evening"],
    "sessionHours": 1.5
  }
}
```

- `messages`：1～12 則，只接受 `user` 與 `assistant`；最後一則必須是 `user`。
- 單則訊息最多 1000 字，總長最多 6000 字。
- `context` 只包含課名、目前日期與排程偏好，不包含私人行程。

## Response

模型回覆必須通過 strict structured output 與後端二次驗證：

- `message`：給使用者閱讀的繁體中文回答。
- `needsClarification`：缺少科目或每日可用時間時為 `true`，此時只追問一個重要問題。
- `strategy`：1～7 天的逐日策略；包含每日分鐘數、行動與可檢查的驗收點。
- `plannerDraft` 只在科目能精確對應目前課程時提供。後端將今天算作第 1 天，以天數算出 `finishBy`（讀完日），以天數乘每日分鐘數算出總時數。`dailyLimitMinutes` 帶入每日上限。`examDate` 回傳 `null`。
- `boundary`：明示未分享私人行程、未寫入資料，且排程需要使用者下一步確認。

## 安全與限制

1. API key 只由 Flask 後端讀取，不傳入瀏覽器。
2. 顧問不接收私人行程標題、地點、學號、成績或登入資料。
3. 顧問輸出不會自動建立讀書時段；按下「套用到規則排程表單」也只填入欄位。
4. 按「預覽讀書計畫」時，`POST /api/v1/study-schedule/preview` 核對課表與可用時段。學生可另請 `/api/v1/study-agent/run` 說明預覽。按「確認存入課表」時才呼叫 `POST /api/v1/study-schedule/confirm`。
5. 未設定金鑰或 provider 失敗時回傳安全錯誤；修課規劃與規則排程仍可使用。

## 測試

```bash
.venv/bin/python -m pytest backend/tests/test_study_advisor.py backend/tests/test_study_agent_openai.py -q
cd frontend
npm test
```

測試涵蓋兩天策略、需要澄清、未對應課名、輸入邊界、模型輸出 Gate、HTTP 端點及前端錯誤處理。真實 OpenAI 呼叫不在一般回歸測試中執行。
