import subprocess,json,re
from pathlib import Path
out=Path('output/project-guide')
ref='origin/develop'
commit=subprocess.check_output(['git','rev-parse',ref],text=True).strip()
paths=subprocess.check_output(['git','ls-tree','-r','--name-only',ref],text=True).splitlines()
desc={
'frontend/index.html':'網站 HTML 入口：標題、viewport、root 容器與 main.jsx 載入。',
'frontend/package.json':'套件需求與 dev/build/test 等 npm 指令。',
'frontend/package-lock.json':'固定 npm 相依解析版本，供重現安裝。',
'frontend/vite.config.js':'Vite 設定，目前只載入 React plugin，沒有後端代理。',
'frontend/src/main.jsx':'載入全站 CSS，建立 React root 並渲染 App。',
'frontend/src/App.jsx':'共享狀態、條件頁面切換、對話框、CRUD callback 與 localStorage 保存。',
'frontend/src/styles.css':'全站顏色、排版、UI 元件樣式與手機／桌面響應式規則。',
'frontend/src/data/demo.js':'固定示範日期、課程、課表、待辦、行程與畢業資料。',
'frontend/src/lib/planner.js':'日期、時間、事件組合、重疊檢查及規則式複習排程。',
'frontend/src/components/Dashboard.jsx':'首頁；內含 CalendarEvent、WeekCalendar、DayTimeline 與待辦／摘要 UI。',
'frontend/src/components/Navigation.jsx':'定義四頁導覽，提供 Sidebar 與 MobileNav。',
'frontend/src/components/ItemDialog.jsx':'待辦／行程共用表單，管理草稿、驗證、衝突與保存／刪除 callback。',
'frontend/src/components/StudyPlanner.jsx':'複習表單、週預覽、規則排程、手動編輯與刪除時段。',
'frontend/src/components/CoursePlanner.jsx':'示範課程清單、先修提醒與加入／移出規劃 UI。',
'frontend/src/components/GraduationProgress.jsx':'128/100 學分等示範畢業進度，與 plannedCourseIds 連動。',
'frontend/src/components/CampusMapDialog.jsx':'校區／圖片選擇、縮放、開啟原圖及關閉地圖對話框。',
'frontend/src/components/Icon.jsx':'以 name 選擇 SVG 圖示路徑，可指定大小及 className。',
'frontend/tests/planner.test.js':'Node 測試：日期、事件、衝突、排程及時間不足。',
'frontend/README.md':'前端啟動、可用功能與示範資料限制。',
'backend/app/__init__.py':'create_app 工廠：設定 Flask、API 文件、資料庫與各 Blueprint。',
'backend/app/db.py':'SQLite 連線生命週期、基礎建表、固定身分及初始化協調。',
'backend/app/profile.py':'GET/PATCH /me；驗證個人資料、查適用規則並交易保存。沒有登入。',
'backend/app/catalog.py':'唯讀學期、課程、課程詳情與開課 API；查詢驗證與 SQL 組合。',
'backend/app/catalog_schemas.py':'Marshmallow 回應 schema：驗證課程、學期、先修、時段等資料。',
'backend/app/catalog_seed.py':'建立／升級課程目錄表與填入合成測試資料。',
'backend/app/planner.py':'安排 API HTTP 層；動態資源路由、交易、錯誤處理與特殊端點。',
'backend/app/planner_core.py':'共用資源契約 RESOURCE、驗證、時區、歸屬、JSON 資料存取與建表。',
'backend/app/planner_logic.py':'資源業務關聯、增修刪、複習候選、時段驗證與版本保護。',
'backend/app/planner_schedule.py':'展開課表、收集占用、重疊判斷、行事曆與空閒時間計算。',
'backend/app/planner_checks.py':'修課候選的先修／重複／衝突檢查與首頁摘要。',
'backend/app/planner_graduation.py':'規則文件、checksum、課程映射、講座、學程與畢業進度；包含 MAPS 設定。',
'backend/app/planner_openapi.py':'為安排 API 建立 OpenAPI 契約；不是請求的業務計算。',
'backend/app/data/nutn_csie_115_graduation_rules_v1.json':'後端初始化實際讀取的版本化規則快照；與根目錄新版用途不同。',
'backend/README.md':'後端環境、啟動、初始化、測試與已知限制，含歷史分支文字。',
'backend/requirements.in':'直接執行期套件需求範圍。',
'backend/requirements-dev.in':'開發套件需求，包括執行期需求與 pytest。',
'backend/requirements.lock.txt':'鎖定的執行期依賴版本。',
'backend/requirements-dev.lock.txt':'鎖定的開發依賴；setup-backend.sh 依此安裝。',
'backend/pytest.ini':'pytest 測試路徑、Python path、輸出與快取設定。',
'backend/tests/conftest.py':'pytest 共用 fixture／hook、證據收集、來源指紋與環境資訊。',
'backend/tests/test_app.py':'基礎 app、健康檢查、echo 與文件等測試。',
'backend/tests/test_me.py':'使用者資料契約、驗證、更新與持久化測試。',
'backend/tests/test_catalog.py':'課程查詢、參數、回應與資料一致性測試。',
'backend/tests/test_planner.py':'安排 API、排程、關聯、交易與畢業進度等回歸測試。',
'backend/tests/test_task_enhancements.py':'待辦描述、優先級、無期限、分頁及相容性測試。',
'scripts/setup-backend.sh':'檢查 Python、建立 .venv、安裝鎖定套件與 pip check。',
'scripts/init-backend-db.sh':'執行 Flask init-db 命令，建立／升級 SQLite 與示範資料。',
'scripts/run-backend.sh':'啟動 Flask 本機服務，預設 127.0.0.1:5050。',
'scripts/test-backend.sh':'使用專案 .venv 與 backend/pytest.ini 執行 pytest。',
'README.md':'專案目的、核心功能、驗收與功能分支 → develop → main 流程。',
'.gitignore':'指定環境、快取、資料庫等不提交項目；不會在執行期處理業務。',
'LICENSE':'專案授權文件。',
'DATA_GUIDE.md':'資料與規則的使用指南。',
'GRADUATION_PROGRESS_115.md':'新版整合畢業政策的可讀說明。',
'nutn_csie_115_graduation_rules.json':'新版目標規則，尚未直接取代後端快照。',
'docs/api/me.md':'使用者 API 規格、限制與實測紀錄。',
'docs/api/catalog.md':'課程目錄 API 規格、資料初始化與實測紀錄。',
'docs/api/student-planner-spec.md':'原始學生安排需求／規格副本。',
'docs/api/student-planner.md':'學生安排 API 實作、限制及歷史實測說明。',
'docs/api/task-api-enhancements.md':'待辦新增欄位、分頁、相容性與歷史回歸紀錄。',
'docs/decisions/CHANGE_DECISIONS.md':'政策與變更決策；部分是未完成的實作目標。',
'docs/implementation/student-planner-progress.md':'歷史階段進度，需與 Git 對照，不應當成最新執行狀態。'
}
files=[]
for p in paths:
 binary=p.endswith('.png')
 history=p.startswith('docs/api/evidence/')
 d=desc.get(p,'')
 if binary:d='校區靜態圖片，由前端 public 路徑與後端地圖端點提供。'
 if history:d='歷史測試輸入／輸出或失敗紀錄；不是執行期資料，也不代表本次重新驗證。'
 if not d:raise RuntimeError('Missing description '+p)
 content=None if binary or history else subprocess.check_output(['git','show',ref+':'+p],text=True)
 files.append({'path':p,'description':d,'content':content,'kind':'image' if binary else 'evidence' if history else 'text'})
(out/'develop-sources.js').write_text('window.DEVELOP_SNAPSHOT='+json.dumps({'commit':commit,'files':files},ensure_ascii=False)+';\n')
s=(out/'index.html').read_text();css=re.search(r'<style>([\s\S]*?)</style>',s).group(1)
(out/'guide.css').write_text(css)
print(commit,len(files),'files indexed')
