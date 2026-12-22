# 南大拾光 NUTN

## 期末展示

已安裝依賴的電腦在專案根目錄執行 `./scripts/run-final-demo.sh`，開啟 [本機展示站](http://127.0.0.1:5175)。同一天重新啟動會讀回進度。資料存於 `backend/instance/final-demo/YYYY-MM-DD/`，日期使用台北時間。另開一次彩排可用 `./scripts/run-final-demo.sh --practice --port 5181`，這個臨時工作區在停止後會清除。

### 五分鐘現場展示

| 時間 | 實際操作 | 畫面上能核對的事 |
| --- | --- | --- |
| 0:00–1:30 | 在線上模式從首頁顧問輸入「我有三小時讀計算機組織」。附上有文字的簡報、選定第四章的頁面，再追問「第四章」。 | 畫面可核對選取頁面、教材重點與時間分配。網路中斷時，可用本機三小時讀法繼續展示排程。 |
| 1:30–3:30 | 首頁找到「資料結構期末考」，按「安排複習」。另選讀完期限，輸入目標時數。先查看預覽再取消，重新預覽後按「確認存入課表」。 | 考試日由待辦帶入，讀完日可早於它。核對已排與不足分鐘；取消會保留原有課表，確認後能在週曆看到時段。 |
| 3:30–4:15 | 切回週曆、重新整理，找到剛儲存的複習時段。需要接到手機時可匯出當週 ICS。 | 畫面重新讀回剛才確認的時段。 |
| 4:15–5:00 | 在「畢業進度」查看缺項，從一項專業必修開啟課程目錄，查看可規劃的課程。 | 修課規劃清單與已取得學分分別呈現。 |

報告時可以這樣說：「學生輸入目標後，線上學習顧問能把它整理成每天的讀書策略。排程協調代理可以呼叫唯讀工具，請負荷檢查代理檢視時數，再解釋哪裡排得下、哪裡還有缺口。最後由學生確認，後端才把預覽中的時段存進週課表。今天的本機模式會直接展示可驗證的規則排程。」

### 自行接上模型

第一次設定時，執行 `cp -n .env.example .env.local`，再開啟專案根目錄的 `.env.local` 填寫 `OPENAI_API_KEY` 與帳戶可使用的 `OPENAI_MODEL`。模型須支援 Responses API、function calling 與 structured outputs。以 `./scripts/run-final-demo.sh --online` 啟動。金鑰留在後端，只有學生選用線上功能才發出模型請求。

若看到 `Port 5175 is in use`，可先開啟 [5175 的展示站](http://127.0.0.1:5175)。若要另外啟動線上版本，執行 `./scripts/run-final-demo.sh --online --port 5176` 並開啟 [5176 的展示站](http://127.0.0.1:5176)。終端機報告期間保持開啟，結束時在該視窗按 Control-C。

| 接口 | 功能 |
| --- | --- |
| `GET /api/v1/study-agent/health` | 查看模型名稱、金鑰是否已設定。這個查詢只讀本機設定。 |
| `POST /api/v1/study-advisor/chat` | 產生策略與可帶入表單的草稿。[輸入與輸出格式](api/study-advisor.md) |
| `POST /api/v1/study-agent/run` | 協調代理驗證唯讀工具參數，委派負荷檢查並解釋預覽。[後端實作](../backend/app/study_agent_api.py) |
| `POST /api/v1/graduation-explanation` | 依本次規則判定解釋畢業缺項。[後端實作](../backend/app/graduation_explanation_api.py) |

## 本機啟動

一般開發模式使用 Python 3.12 和 Node 22 以上。在根目錄依序執行以下指令。已有環境仍須重新初始化資料表，保留原資料。

```sh
./scripts/setup-backend.sh
./scripts/init-backend-db.sh
./scripts/run-backend.sh
```

另一個終端執行以下指令，瀏覽 Vite 顯示的本機網址。

```sh
./scripts/select-demo-profile-115.sh
cd frontend
npm ci
npm run dev
```

如要啟用線上顧問，啟動前在根目錄 .env.local 設定 OPENAI_API_KEY 和 OPENAI_MODEL。勿將金鑰提交到 Git。

## 其他操作

- 「今日／本週 → 匯入與匯出」提供範例 JSON。可在空白帳號匯入，確認課程、修課紀錄及待辦。單次最多 100 筆，任一筆失敗會整批回滾。
- 「智慧學習 → 偏好與提醒」可保存常用的單次讀書時長，或啟用期限前七天的站內提醒。提醒可延後一小時、略過或關閉。
- 「讀書方法」可輸入「只剩兩小時讀資料結構」，直接查看短時衝刺步驟。多天計畫可帶入排程表單。讀完日含當天，考試日當天排除。
- 支援 VALARM 的行事曆可在複習前 10 分鐘提醒。重排後可重新匯出當週 ICS。
- 線上預覽成功後可展開「資料與驗證」檢視來源或匯出驗證資料。課堂提示比較、安全與評估保留於後端測試及[課程紀錄](../archive/README.md)。

## 本機帳號

預設使用示範資料。若要分開使用，在根目錄執行以下指令後依提示輸入至少 12 字密碼。使用自訂 ME_DATABASE 時須與後端指向相同位置。

```sh
.venv/bin/python -m flask --app backend.app:create_app add-student student01
```

建立第一個帳號後，同資料目錄會啟用登入。略過上面的 select-demo-profile 步驟。每人有獨立的 115 資料庫，不搬移示範資料。登出後才能換帳號。此模式供本機使用，須保留 accounts 目錄，請勿對外開放開發伺服器。

## 自動驗證

請依[開發指南](development.md)執行測試。線上模型與完整瀏覽器流程需另行驗收。
