# 南大拾光 NUTN

## 本機啟動

使用 Python 3.12 和 Node 22 以上。在根目錄依序執行以下指令。已有環境仍須重新初始化資料表，保留原資料。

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

## 操作與驗收

1. 在「今日／本週」下載範例 JSON，於空白帳號匯入。確認週二的課程、修課紀錄及待辦。課程 ID 須存在於後端課程目錄。單次最多 100 筆，任何一筆失敗都會回滾。
2. 在智慧學習輸入「只剩兩小時讀資料結構」。本機先拆解時間，線上顧問可用時另外補充科目策略。短時衝刺直接照著讀，避免把今天的時限排到明天。
3. 試「剩三天，每天 90 分鐘」。套用草稿，確認科目、日期與時段後預覽。取消會保留原計畫。確認會整組替換，舊完成紀錄也會移除。若時間不足會列出缺少分鐘。排程器依總時數與空檔分配，無法保證每日相同。
4. 新增與複習重疊的私人行程，確認替代時間後再保存。勾選已讀完並重新整理。匯出該週 ICS，支援 VALARM 的行事曆可在複習前 10 分鐘提醒，重排後須重新匯出。
5. 展開技術展示可比較提示、安全檢查、離線評分。線上排程成功後可下載驗證資料。舊版獨立實驗室仍保留於 Git 標籤 `archive/study-agent-api-0b9cd26`。

## 本機帳號

預設使用示範資料。若要分開使用，在根目錄執行以下指令後依提示輸入至少 12 字密碼。使用自訂 ME_DATABASE 時須與後端指向相同位置。

```sh
.venv/bin/python -m flask --app backend.app:create_app add-student student01
```

建立第一個帳號後，同資料目錄會啟用登入。略過上面的 select-demo-profile 步驟。每人有獨立的 115 資料庫，不搬移示範資料。登出後才能換帳號。此模式供本機使用，須保留 accounts 目錄，請勿對外開放開發伺服器。

## 自動驗證

請依[開發指南](development.md)執行測試。線上模型與完整瀏覽器流程需另行驗收。
