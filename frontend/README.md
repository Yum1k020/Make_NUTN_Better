# 校園日程前端原型

以 React 與 Vite 製作的學生個人安排系統前端，供團隊檢查畫面與操作流程。使用者可在桌面與手機查看週課表、待辦、私人行程、複習建議、修課規劃及畢業進度。

## 啟動

需 Node.js 22 以上版本。

主示範的 Agent API 位於 Flask 後端；先從 repository 根目錄啟動後端：

```bash
./scripts/init-backend-db.sh
./scripts/run-backend.sh
```

另一個終端啟動前端：

```bash
./scripts/select-demo-profile-115.sh
cd frontend
npm install
npm run dev
```

瀏覽器開啟終端機顯示的本機網址。建置與排程測試：

```bash
npm run build
npm test
npm run format:check
```

若 5050 已被另一個本機服務使用，可讓 Flask 改用其他 port，並只用非敏感的 proxy 設定指向它：

```bash
PORT=5051 ./scripts/run-backend.sh
BACKEND_PROXY_TARGET=http://127.0.0.1:5051 npm run dev
```

`BACKEND_PROXY_TARGET` 只供 Vite 開發代理使用；不得改用 `VITE_*` 傳遞 API key。

## 目前可操作的功能

- 今日／本週：週課表與單日時間軸切換、日期切換、待辦完成狀態、新增／編輯／刪除待辦與私人行程。
- 私人行程與既有課程或其他私人行程時間重疊時，表單會提示衝突並要求調整。
- 智慧學習：先預覽本週課程與個人行程，再設定考試日期、複習時數和可安排時段，計算不與課程和行程重疊的複習建議；時段不足會顯示缺少時數，亦可手動調整或移除建議。
- AI 學習顧問：以聊天詢問「兩天內讀完某科」等短期讀書方法；回答可包含逐日策略。只有使用者按下「套用到規則排程表單」才會帶入條件，之後仍需確認並執行原本的衝突檢查與排程流程。
- 學習偏好記憶：使用者可明確確認一個每次複習分鐘數；新 session 會讀回並預選，可更正、到期與撤回。本次手動選擇的時長不會自動保存。
- 修課規劃：由 Flask 的 `nutn-csie-115-integrated-v2` 呈現 25 門專業必修、35 門專業選修及三個領域學程；可搜尋並把規劃寫回 SQLite。
- 畢業進度：以 115 學年度最低 133 學分、專業／一般講座及至少 2 個領域學程為基準；課程、已修紀錄、規劃與規則都由後端讀取。
- 資料證據：整理 Week 03 gate 的 proposal、source cards、3 個 fixed queries、top-k trace、generator comparison JSON 與 failure observation；目前使用學生系統 fixture 驗證，不把羽球場 baseline 範例當成產品需求。
- 校區地圖：府城校區總覽、府城教室配置與榮譽教學中心配置；點選課表中的課程地點可開啟對應地圖，並能縮放及查看原圖。
- 新增或修改私人行程若只撞到複習時段，會先顯示受影響時段與替代時間。確認後才一起儲存行程與新時段。與課程或其他私人行程重疊、可用時間不足或預覽過期時，請調整資料再試。
- 今日／本週可跳至指定日期、回到今天並匯出所選週的課程、私人行程與複習時段（`.ics`）。待辦可留空截止日，逾期及未設定截止日的未完成待辦可從「尚待處理」管理。
- 智慧學習可直接使用規則排程並儲存。OpenAI 說明無法取得時，已儲存的規則結果仍可查看與調整。
- 畢業進度可更新已通過的專業與一般講座場次，留白表示待確認，也可從指定必修與專業選修條件切換至相應的課程目錄。

## OpenAI 主流程

前端只呼叫同源 `/api/v1/study-agent/run`，不保存 API key 或 access token。Flask 後端以伺服器端 `OPENAI_API_KEY` 呼叫 OpenAI Responses API。不得把 API key、token 或 `.env.local` 提交到 Git。主流程：

```text
前端需求
  -> Flask schema 驗證
  -> OpenAI function call
  -> 工具參數與原需求一致性檢查
  -> get_validated_study_plan
  -> function_call_output 回送 OpenAI
  -> 結構化說明與前端規則結果比對
```

對話顧問另呼叫同源 `/api/v1/study-advisor/chat`，最多傳送最近 12 則對話，以及課名、目前日期、可安排時段和單次安排時長；不傳私人行程標題、地點或 API key。完整契約見 [`../docs/api/study-advisor.md`](../docs/api/study-advisor.md)。

主要程式碼入口：

- `../backend/app/study_agent_api.py`：後端輸入驗證、確定性工具、Gate 與 HTTP API。
- `../backend/app/study_agent_openai.py`：OpenAI Responses API function calling 與 strict structured output。
- `src/lib/studyAgentClient.js`：前端只送規劃資料，不包含憑證。
- `src/lib/planner.js`：前端保留相同規則結果，作為 UI fallback 與結果一致性檢查。

進入「智慧學習」按下「用 Agent 產生學習計畫」後，畫面會先保留規則排程，再顯示 OpenAI 工具流程。若金鑰、網路或模型失敗，前端不採用未驗證的模型結果。

`server/studyAgent.js` 與 `server/studyAgentMiddleware.js` 保留為 Week 04 的歷史 OpenAI Agents SDK 比較實作，但不再是主網站的預設路徑。

## Week 06 Prompt Chaining

「智慧學習」的 Agent 入口現在會依序執行「需求驗證 → 規則排程 → 衝突與完整性 Gate → Agent 說明」。前一階段失敗時不會執行後續階段；畫面會顯示階段狀態、外部證據計數、stop reason 與 run ID，但不顯示個人行程內容或模型內部推理。

程式位於 `server/studyPlanWorkflow.js`，四條必備案例位於 `tests/studyPlanWorkflow.test.js`；完整比較、ADR 與證據索引請見 [`../docs/week06/README.md`](../docs/week06/README.md)。

完成一般測試後，可執行一次需要網路及少量 API 用量的實際 smoke test。這個測試只送出合成課名、日期與空的私人行程，不會讀取畫面中的使用者資料：

```bash
cd frontend
npm run agent:smoke
```

替換理由、驗收案例與限制記錄於 [`../docs/week04-framework-replacement.md`](../docs/week04-framework-replacement.md)。

## Week 07 已確認偏好記憶

「智慧學習」會透過同源 `/api/v1/study-memory/preference` API 讀寫一筆 `study_session_minutes`。只有按下「確認並保存」才會寫入；記憶包含 owner、來源、版本與 30 天期限，撤回或到期後不再回填。記憶只預選 UI 的每次安排時長，原排程仍重新檢查課表、私人行程與本次輸入。

偏好、待辦、私人行程、讀書計畫、115 修課規劃、課表與已修紀錄均保存於後端 `ME_DATABASE` 指定的 SQLite；課程與畢業規則也由同一個 Flask API 提供。Vite 不再維護另一份 JSON 記憶服務。這仍是固定示範 user 的本機課堂原型，不得放入真實個資。

首頁以本機今天作為初始日期，並使用合成使用者資料。升級後第一次開啟會在後端對應集合為空時，將舊版 `nutn-tasks-v2`、`nutn-events-v1`、`nutn-study-v1`、`nutn-courses-v1` 遷移至 Flask；成功後刪除舊 key。之後每次重新整理都由後端讀回。尚未連接登入或學校課務系統；共同認列範圍、實際開課、抵免與正式畢業資格仍以校方資料及審核為準。
