> 2026-10-28 歷史快照。檔案行號與功能可能已變更，請參考[目前架構](../../docs/architecture/README.md)。

# 本機前後端檔案與函式盤點

掃描日期：2026-10-28（Asia/Taipei）。範圍：目前 Make_NUTN_Better 工作目錄的 frontend/、backend/、scripts/，不是整台電腦。以本機實際原始碼為準，未啟動服務或重跑測試；既有測試證據不等於本次執行結果。

## 現況

- 前端：React + Vite；App 管理 state，以 localStorage 保存待辦、行程、複習時段及規劃課程，尚未呼叫後端 API。
- 後端：Flask + SQLite；使用固定 user-demo-001，提供 profile、catalog、planner、畢業進度、地圖與 Swagger；尚無正式登入。
- 前端固定示範日期 2026-09-17，畢業示範為已得100／所需128學分。後端初始化使用 app/data 的 mvp-v1 JSON；根目錄133學分整合規則尚未直接接入。
- 前端 planner.js 與後端 planner_schedule.py / planner_logic.py 是各自獨立的計算邏輯，不能視為已串接的同一引擎。

## 閱讀方式

每個檔案列出用途，每個自行定義函式列出原始參數、輸出與目的。Python 包含巢狀函式、類別方法及 lambda；JavaScript 包含 React 元件、巢狀函式與每個箭頭回呼。沒有自訂函式的資料、設定、圖片、CSS 也逐檔列出。

參數表採原始宣告，保留預設值及解構欄位。Python 的 self 是所屬實例；db 是 SQLite connection；app 是 Flask app；api 在應用模組為 flask-smorest Api、在測試為 fixture 呼叫工具。HTTP 處理器即使沒有顯式參數，仍會從 request 讀取 JSON／query、從 Flask g 取得交易與固定使用者。React props 中 on… 為父元件傳入的回呼，set… 會更新 state；事件處理器的 event 為 DOM／React 事件。測試的 tmp_path、monkeypatch、evidence、app、api 等由 pytest 注入，其餘參數通常由 parametrize 提供（詳列裝飾器）。

輸出區分「回傳值」與「副作用」。None／undefined 不等於沒作用；可能寫 DB、state、localStorage 或呼叫父元件。驗證失敗可能拋例外，由 API 包裝層轉成錯誤 HTTP 回應。匿名回呼以位置識別；其輸入與完整運算式另外逐筆保留，避免漏掉 map/filter、事件與 effects。

- [輸入資料結構與 API request 對照](./input-contracts.md)
- [全部具名函式與檔案說明](./function-reference.md)
- [全部匿名回呼與 lambda](./callback-reference.md)
- [機器可讀完整索引](./source-inventory.json)

## 檔案清單

| 檔案 | 目的 | 具名函式 | 匿名函式 |
|---|---|---:|---:|
| [backend/README.md:1](../../backend/README.md#L1) | 後端設定、啟動、資料庫、測試與 baseline 限制。 | 0 | 0 |
| [backend/app/__init__.py:1](../../backend/app/__init__.py#L1) | Flask app factory、健康檢查、echo 與 Swagger 入口。 | 4 | 0 |
| [backend/app/catalog.py:1](../../backend/app/catalog.py#L1) | 共用學期、課程、開課唯讀 API。 | 15 | 1 |
| [backend/app/catalog_schemas.py:1](../../backend/app/catalog_schemas.py#L1) | 課程 API 欄位與交叉欄位驗證 schema。 | 11 | 0 |
| [backend/app/catalog_seed.py:1](../../backend/app/catalog_seed.py#L1) | 建立／升級目錄表，填入合成測試課程。 | 1 | 0 |
| [backend/app/data/nutn_csie_115_graduation_rules_v1.json:1](../../backend/app/data/nutn_csie_115_graduation_rules_v1.json#L1) | 後端初始化實際使用的 mvp-v1 畢業規則快照；不是根目錄新整合規則。 | 0 | 0 |
| [backend/app/db.py:1](../../backend/app/db.py#L1) | SQLite 連線生命週期、初始資料與 CLI。 | 5 | 0 |
| [backend/app/planner.py:1](../../backend/app/planner.py#L1) | 安排系統 HTTP 路由、CRUD 註冊、交易與錯誤邊界。 | 29 | 8 |
| [backend/app/planner_checks.py:1](../../backend/app/planner_checks.py#L1) | 修課候選檢查及首頁摘要。 | 2 | 1 |
| [backend/app/planner_core.py:1](../../backend/app/planner_core.py#L1) | 共用驗證器、RESOURCE 契約與資源儲存。 | 32 | 10 |
| [backend/app/planner_graduation.py:1](../../backend/app/planner_graduation.py#L1) | 版本化畢業草案、映射、學分分配、講座與地圖設定。 | 8 | 0 |
| [backend/app/planner_logic.py:1](../../backend/app/planner_logic.py#L1) | 資源關聯、變更規則、複習生成與版本控制。 | 12 | 3 |
| [backend/app/planner_openapi.py:1](../../backend/app/planner_openapi.py#L1) | 安排端點的 OpenAPI request schema 與路由文件。 | 8 | 0 |
| [backend/app/planner_schedule.py:1](../../backend/app/planner_schedule.py#L1) | 台北時區的行事曆、重疊、空檔與時間展開引擎。 | 13 | 2 |
| [backend/app/profile.py:1](../../backend/app/profile.py#L1) | 固定使用者個人資料 GET/PATCH 與回應 schema。 | 9 | 0 |
| [backend/pytest.ini:1](../../backend/pytest.ini#L1) | pytest 測試搜尋、Python 路徑與執行設定。 | 0 | 0 |
| [backend/requirements-dev.in:1](../../backend/requirements-dev.in#L1) | 開發／測試直接依賴。 | 0 | 0 |
| [backend/requirements-dev.lock.txt:1](../../backend/requirements-dev.lock.txt#L1) | 開發／測試完整鎖定依賴版本。 | 0 | 0 |
| [backend/requirements.in:1](../../backend/requirements.in#L1) | 後端執行期直接依賴範圍。 | 0 | 0 |
| [backend/requirements.lock.txt:1](../../backend/requirements.lock.txt#L1) | 執行期精確依賴版本。 | 0 | 0 |
| [backend/tests/conftest.py:1](../../backend/tests/conftest.py#L1) | pytest hooks、證據 fixture、版本與來源雜湊報告。 | 5 | 0 |
| [backend/tests/test_app.py:1](../../backend/tests/test_app.py#L1) | 健康檢查、文件與 echo 驗證。 | 2 | 0 |
| [backend/tests/test_catalog.py:1](../../backend/tests/test_catalog.py#L1) | 目錄查詢、過濾、唯讀性、schema、升級及 HTTP 測試。 | 44 | 1 |
| [backend/tests/test_me.py:1](../../backend/tests/test_me.py#L1) | 個人資料契約、原子性、持久化、壞資料與未實作登入案例。 | 32 | 0 |
| [backend/tests/test_planner.py:1](../../backend/tests/test_planner.py#L1) | 完整安排系統驗收、回歸、關聯、排程、畢業與版本測試。 | 72 | 1 |
| [backend/tests/test_task_enhancements.py:1](../../backend/tests/test_task_enhancements.py#L1) | 待辦描述／優先級／無日期／分頁與 DB health 回歸。 | 10 | 0 |
| [frontend/README.md:1](../../frontend/README.md#L1) | 前端啟動、測試、功能與示範限制。 | 0 | 0 |
| [frontend/index.html:1](../../frontend/index.html#L1) | HTML root 容器與 main.jsx 模組入口。 | 0 | 0 |
| [frontend/package-lock.json:1](../../frontend/package-lock.json#L1) | npm 精確版本與依賴樹鎖定。 | 0 | 0 |
| [frontend/package.json:1](../../frontend/package.json#L1) | 前端 npm scripts、React/Vite/Prettier 依賴範圍。 | 0 | 0 |
| [frontend/public/maps/fucheng-campus.png:1](../../frontend/public/maps/fucheng-campus.png#L1) | 府城校區總覽圖片。 | 0 | 0 |
| [frontend/public/maps/fucheng-rooms.png:1](../../frontend/public/maps/fucheng-rooms.png#L1) | 府城教室與處室配置圖片。 | 0 | 0 |
| [frontend/public/maps/rongyu-rooms.png:1](../../frontend/public/maps/rongyu-rooms.png#L1) | 榮譽教學中心配置圖片。 | 0 | 0 |
| [frontend/src/App.jsx:1](../../frontend/src/App.jsx#L1) | 頂層頁面切換、localStorage 持久化與共享狀態。 | 5 | 32 |
| [frontend/src/components/CampusMapDialog.jsx:1](../../frontend/src/components/CampusMapDialog.jsx#L1) | 校區地圖、視圖選擇與縮放。 | 3 | 12 |
| [frontend/src/components/CoursePlanner.jsx:1](../../frontend/src/components/CoursePlanner.jsx#L1) | 修課清單、候選課程、先修提示與規劃學分。 | 1 | 11 |
| [frontend/src/components/Dashboard.jsx:1](../../frontend/src/components/Dashboard.jsx#L1) | 今日／本週、時間軸、待辦與摘要。 | 4 | 36 |
| [frontend/src/components/GraduationProgress.jsx:1](../../frontend/src/components/GraduationProgress.jsx#L1) | 以示範數值展示畢業缺項與修課模擬。 | 1 | 4 |
| [frontend/src/components/Icon.jsx:1](../../frontend/src/components/Icon.jsx#L1) | 內建 SVG paths 與 Icon 元件。 | 1 | 0 |
| [frontend/src/components/ItemDialog.jsx:1](../../frontend/src/components/ItemDialog.jsx#L1) | 待辦／私人行程新增編輯表單。 | 4 | 16 |
| [frontend/src/components/Navigation.jsx:1](../../frontend/src/components/Navigation.jsx#L1) | 桌面與手機導覽，共用 pages 清單。 | 2 | 5 |
| [frontend/src/components/StudyPlanner.jsx:1](../../frontend/src/components/StudyPlanner.jsx#L1) | 讀書條件、排程生成、手動調整與時數摘要。 | 6 | 36 |
| [frontend/src/data/demo.js:1](../../frontend/src/data/demo.js#L1) | DEMO_DATE、課程、每週課表、初始行程／待辦與畢業測試數值。 | 0 | 0 |
| [frontend/src/lib/planner.js:1](../../frontend/src/lib/planner.js#L1) | 純前端日期、衝突檢查與複習排程。 | 12 | 10 |
| [frontend/src/main.jsx:1](../../frontend/src/main.jsx#L1) | React 掛載入口，載入 App 與全域樣式。 | 0 | 0 |
| [frontend/src/styles.css:1](../../frontend/src/styles.css#L1) | 全部主要版面、元件、行事曆、地圖與響應式樣式。 | 0 | 0 |
| [frontend/tests/planner.test.js:1](../../frontend/tests/planner.test.js#L1) | Node 原生測試：日期、事件整合、衝突、複習安排及空檔不足。 | 0 | 10 |
| [frontend/vite.config.js:1](../../frontend/vite.config.js#L1) | 啟用 Vite React plugin；無自行定義函式。 | 0 | 0 |
| [scripts/init-backend-db.sh:1](../../scripts/init-backend-db.sh#L1) | 執行 Flask init-db；輸入 ME_DATABASE；建立／升級 SQLite 並輸出訊息。 | 0 | 0 |
| [scripts/run-backend.sh:1](../../scripts/run-backend.sh#L1) | 啟動本機 Flask；輸入 PORT（預設5050）、ME_DATABASE；持續服務並輸出日誌。 | 0 | 0 |
| [scripts/setup-backend.sh:1](../../scripts/setup-backend.sh#L1) | 檢查 Python ≥3.12、建立 .venv、依 dev lock 安裝並檢查套件；輸入 PYTHON_BIN 環境變數；輸出環境／終端訊息及退出碼。 | 0 | 0 |
| [scripts/test-backend.sh:1](../../scripts/test-backend.sh#L1) | 執行 pytest，傳入所有命令列參數（如 --evidence）；輸出測試結果／退出碼及可選證據檔。 | 0 | 0 |

## 其他專案檔案的範圍

根目錄 README.md、DATA_GUIDE.md、GRADUATION_PROGRESS_115.md、整合規則 JSON、LICENSE 與 .gitignore 為專案說明／規則／設定。docs/api、docs/implementation、docs/decisions 為 API 文件、實測證據與決策紀錄。output/project-guide/ 為既有獨立說明網站與生成工具，不是 frontend/ 應用的執行入口，本次函式索引不將其算作產品前後端。未改動原有 output/。

依賴、虛擬環境、快取與建置目錄不逐一列出第三方函式。這次實際遇到並略過的目錄：.git, frontend/node_modules。
