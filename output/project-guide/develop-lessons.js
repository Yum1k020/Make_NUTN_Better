window.DEVELOP_LESSONS={
front:[
{title:'先認識前端的每個檔案',summary:'前端負責把資料畫成畫面、接收操作，再更新畫面。develop 的這些行為都在瀏覽器內完成。',inventory:'frontend/',steps:[]},
{title:'01 · 從 npm run dev 到網站開啟',summary:'先分清楚：啟動工具、HTML 入口、React 入口，以及真正的頁面元件。',takeaway:'網址由 Vite 的開發服務提供；index.html 是入口；main.jsx 啟動 React；App.jsx 組裝畫面。',steps:[
['你在 frontend 執行 npm run dev',['frontend/package.json','frontend/package-lock.json'],'npm 先讀 package.json 的 scripts，找到 dev 對應 vite。package.json 說明專案需要 React、Vite 等哪些套件；package-lock.json 記錄確切解析版本，供 npm ci 重現安裝。這兩個檔案不定義課表按鈕。','npm run dev\n→ package.json 的 "dev": "vite"'],
['Vite 建立開發服務',['frontend/vite.config.js'],'vite.config.js 載入 React plugin，處理 JSX 等開發需求。develop 的設定只有 plugins: [react()]，沒有 Flask proxy，也沒有 Agent middleware。瀏覽器應開啟終端機顯示的 Local 網址；5173 是常見預設，不能假設永遠相同。','Vite 開發服務\n→ 接收瀏覽器對網站的請求'],
['瀏覽器先讀 index.html',['frontend/index.html'],'這個 HTML 定義語言、標題「校園日程｜學生個人安排系統」、viewport，以及 id="root" 的容器。它沒有完整課表內容；script type="module" 指向 /src/main.jsx，接下來才啟動應用。','<div id="root"></div>\n<script type="module" src="/src/main.jsx"></script>'],
['main.jsx 把 React 放進 root',['frontend/src/main.jsx'],'main.jsx 載入 React、createRoot、App，以及 styles.css。createRoot(document.getElementById("root")) 找到前一步的容器，再 render <App />。React.StrictMode 是開發檢查輔助，不是另一個頁面。','index.html 的 #root\n→ createRoot(...).render(<App />)'],
['App 組裝頁面，CSS 決定外觀',['frontend/src/App.jsx','frontend/src/styles.css'],'App 回傳 JSX：Sidebar、手機頂欄、主要頁面、MobileNav 和對話框。JSX 描述「有哪些 UI」；styles.css 決定顏色、間距、格線、手機與桌面配置。瀏覽器最後看到的是 React 建立的 DOM 搭配 CSS。','App.jsx：結構與資料\nstyles.css：外觀與響應式排版']
]},
{title:'02 · 第一個畫面與資料怎麼出現',summary:'App.jsx 是目前前端的資料中心。你一開站，預設顯示 Dashboard。',takeaway:'資料向下傳：App → props → 子元件；操作向上回報：子元件 → callback → App 更新 state。',steps:[
['載入示範資料',['frontend/src/data/demo.js','frontend/src/App.jsx'],'demo.js 匯出 DEMO_DATE、courses、weeklyClasses、initialEvents、initialTasks、graduationRule。固定日期是 2026-09-17。它們是前端自己的資料，不是 Flask 查詢回來的課程。App 模組還先用 planStudySessions 計算一份初始複習安排。','demo.js → App.jsx\nweeklyClasses + initialEvents → 初始複習安排'],
['建立 React state',['frontend/src/App.jsx'],'useState 保存執行中的資料。activePage 預設 dashboard；selectedDate 預設 DEMO_DATE；tasks、personalEvents、studySessions、plannedCourseIds 是會變動的共享資料。dialog、mapDialog 決定對話框是否出現。','state = 畫面目前記住的值\nsetState = 改變值並要求 React 重新渲染'],
['優先讀取瀏覽器保存的內容',['frontend/src/App.jsx'],'loadStored(key, fallback) 讀 localStorage，JSON.parse 後確認是陣列。沒有有效陣列就用 fallback。它沒有逐筆驗證所有欄位，所以「是陣列」不等於內容都正確。','nutn-tasks-v2 → tasks\nnutn-events-v1 → personalEvents\nnutn-study-v1 → studySessions\nnutn-courses-v1 → plannedCourseIds'],
['把資料交給 Dashboard',['frontend/src/App.jsx','frontend/src/components/Dashboard.jsx'],'activePage === "dashboard" 時，App 建立 Dashboard，傳入 selectedDate、tasks、personalEvents、studySessions 等 props。props 就像呼叫函式時傳入的參數，子元件不用自己再讀一次 localStorage。','<Dashboard tasks={tasks} personalEvents={personalEvents} ... />'],
['Dashboard 計算要顯示的部分',['frontend/src/components/Dashboard.jsx','frontend/src/lib/planner.js','frontend/src/components/Icon.jsx'],'Dashboard 依日期篩出今日待辦、已完成數、近期截止事項和本週複習時數。eventsOnDate 組合固定課表、私人行程與複習時段。CalendarEvent 用開始時間算垂直位置，用持續時間算高度；Icon 依 name 回傳 SVG 路徑。這些都不是後端計算。','資料 → 篩選／排序／統計 → JSX → 畫面']
]},
{title:'03 · 點選導覽、日期與日週切換',summary:'develop 沒有 URL 路由套件；它是切換 App 裡的 activePage。',takeaway:'不是每次按按鈕都重新載入網站。多數操作只改 React state，再重新算出畫面。',steps:[
['點「智慧學習」導覽',['frontend/src/components/Navigation.jsx'],'Navigation.jsx 定義四個頁面項目：dashboard、study、courses、graduation。Sidebar 與 MobileNav 共用這個概念，按下按鈕會呼叫 onNavigate("study")。','Navigation 按鈕 → onNavigate("study")'],
['App 收到操作，換顯示元件',['frontend/src/App.jsx'],'App 把 setActivePage 當作 onNavigate 傳下去，所以點擊後 activePage 變成 study。JSX 的條件改變，Dashboard 被卸載，StudyPlanner 被掛載；瀏覽器網址不因此變成 /study。','activePage="study"\n→ <StudyPlanner ... />'],
['頁面自己的狀態和 App 狀態不同',['frontend/src/App.jsx','frontend/src/components/StudyPlanner.jsx','frontend/src/components/Dashboard.jsx'],'切走再切回時，頁面內部的 useState 會重新初始化，例如 Dashboard 的 calendarMode、StudyPlanner 的表單設定。App 仍掛載，因此共享的 tasks、studySessions 等仍在。這能解釋為什麼某些表單值會重設、已保存安排卻仍存在。','元件卸載 → 元件本地 state 不保留\nApp 保留 → 共享資料仍存在'],
['點下一週或日檢視',['frontend/src/components/Dashboard.jsx','frontend/src/lib/planner.js','frontend/src/App.jsx'],'下一週使用 addDays(selectedDate, 7)，透過 onSelectDate 更新 App 的 selectedDate；Dashboard 再用 weekStart 建立該週七天。日／週按鈕只更新 Dashboard 自己的 calendarMode，決定畫 WeekCalendar 還是 DayTimeline。','日期：Dashboard → App → Dashboard\n日週模式：只在 Dashboard 內切換']
]},
{title:'04 · 新增、完成、編輯與刪除待辦',summary:'先沿著一個最簡單的操作：新增「交作業」。這條流程完全沒有 HTTP 請求。',takeaway:'UI 不直接改原本陣列；子元件回報操作，App 建立新 state，React 更新畫面，effect 再保存。',steps:[
['點「新增事項」',['frontend/src/components/Dashboard.jsx','frontend/src/App.jsx'],'Dashboard 按鈕呼叫 onAdd("task")。App 收到後 setDialog({kind:"task"})，原本是 null 的 dialog 變成物件，因此底部條件渲染出 ItemDialog。','點按鈕 → onAdd → setDialog → 顯示 ItemDialog'],
['表單輸入先存在對話框',['frontend/src/components/ItemDialog.jsx'],'ItemDialog 的 form state 保存 title、date、time、course、type 等欄位。輸入時 update(field,value) 改 form；這時還沒有更新 App.tasks。onClose 只關閉對話框，沒有呼叫 onSave 就不保存。','輸入框 onChange → form state\n尚未保存到 tasks'],
['按儲存，檢查後回報 App',['frontend/src/components/ItemDialog.jsx'],'submit 先 preventDefault 避免瀏覽器原生表單跳轉，檢查標題與日期。通過後 trim 欄位，用既有 id 或 kind-Date.now() 建立 id，呼叫 onSave(item)。','submit → 驗證 → onSave(item)'],
['App 判斷新增還是修改',['frontend/src/App.jsx'],'saveItem 看 kind：event 更新 personalEvents，其他更新 tasks。若 id 已存在，用 map 替換該項且保留 completed；若不存在，加入陣列並設 completed:false。最後 setDialog(null) 關閉對話框。','saveItem → setTasks(newArray) → setDialog(null)'],
['畫面更新，effect 保存',['frontend/src/App.jsx','frontend/src/components/Dashboard.jsx'],'tasks 改變後，React 重新渲染，Dashboard 收到新的 tasks。App 的 useEffect 以 JSON.stringify 寫入 localStorage。新待辦若日期不是目前 selectedDate，不會出現在目前那天的今日待辦清單。','setTasks → 新 props → 畫面更新\nuseEffect → nutn-tasks-v2'],
['完成、編輯、刪除走相同回報模式',['frontend/src/components/Dashboard.jsx','frontend/src/components/ItemDialog.jsx','frontend/src/App.jsx'],'勾選完成呼叫 onToggleTask，App 反轉 completed。編輯先把 initial:item 傳給 ItemDialog，沿用 id 保存。刪除由 onDelete 進入 App.deleteItem，以 filter 移除。三者都透過 App state 與 effect 更新保存。','勾選 → map 反轉 completed\n編輯 → 相同 id 替換\n刪除 → filter 移除']
]},
{title:'05 · 新增私人行程與衝突提醒',summary:'私人行程和待辦共用 ItemDialog，但私人行程多了開始、結束時間與重疊檢查。',takeaway:'前端私人行程表單檢查固定課程和其他私人行程；目前這個檢查沒有傳入 studySessions。',steps:[
['選擇私人行程，填時間',['frontend/src/components/ItemDialog.jsx'],'同一個對話框以 kind 區分 task/event。行程使用 date、start、end、location。form 改變會讓 useMemo 重新計算 conflict。','表單 kind="event" → 行程欄位'],
['找出當天已占用的時段',['frontend/src/components/ItemDialog.jsx','frontend/src/lib/planner.js','frontend/src/data/demo.js'],'findEventConflict(candidate, weeklyClasses, personalEvents, ignoredId) 呼叫 eventsOnDate。把每週固定課程依星期展開到這一天，加上私人行程；編輯時排除自己。','固定課表 + 私人行程 → 當天清單'],
['用時間區間檢查重疊',['frontend/src/lib/planner.js'],'overlaps 要求同一天，且左邊開始早於右邊結束、右邊開始早於左邊結束。09:00–10:00 與 10:00–11:00 不算重疊。若有衝突，submit 顯示名稱並停止保存。','同日 && startA < endB && startB < endA'],
['保存後課表跟著變',['frontend/src/App.jsx','frontend/src/components/Dashboard.jsx'],'通過才呼叫 onSave。App 更新 personalEvents，effect 寫 nutn-events-v1。Dashboard 再組合 eventsOnDate，新行程就出現在週課表或日時間軸。點該行程會透過 onEditEvent 再打開原資料。','saveItem → personalEvents → eventsOnDate → 課表']
]},
{title:'06 · 複習排程如何算出來',summary:'develop 的「智慧學習」是 JavaScript 規則排程，不是 AI，也沒有向後端取結果。',takeaway:'產生會替換整份 studySessions；手動修改有衝突檢查；結果再由 App 保存。',steps:[
['表單保存排程需求',['frontend/src/components/StudyPlanner.jsx','frontend/src/data/demo.js'],'courseId、examDate、hours、sessionHours、allowedPeriods 都是元件 state。課名與固定課表來自 demo.js；起始日固定 DEMO_DATE。上方本週預覽也是由這些資料組成。','表單需求 + weeklyClasses + personalEvents'],
['送出前先做基本檢查',['frontend/src/components/StudyPlanner.jsx'],'generatePlan 阻止原生 submit，檢查數字、可用時段以及考試日在示範起始日之後。通過後直接呼叫 planStudySessions，不使用 fetch。','generatePlan(event) → planStudySessions({...})'],
['規則把小時轉成分鐘，逐日找空檔',['frontend/src/lib/planner.js'],'先算 targetMinutes 與每次時長，列出起始日到考試前一天，最多列 60 天。逐日檢查選定的上午／下午／晚上，候選開始時間以 30 分鐘遞增，避開課程、私人行程與這次已產生的 sessions。每輪每天最多選一段，再繼續下一輪。','需求 → 日期 → 時段 → 重疊檢查 → sessions'],
['回傳結果，替換目前安排',['frontend/src/lib/planner.js','frontend/src/components/StudyPlanner.jsx','frontend/src/App.jsx'],'函式回傳 sessions、scheduledMinutes、remainingMinutes。StudyPlanner 呼叫 onUpdateSessions(result.sessions)，實際就是 App 的 setStudySessions。這是整份替換，不是追加到舊安排。剩餘分鐘大於零則顯示尚缺時數。','結果 → setStudySessions → localStorage → Dashboard'],
['手動調整與移除',['frontend/src/components/StudyPlanner.jsx','frontend/src/lib/planner.js'],'saveEdit 檢查日期、結束時間、考試前限制，再把課程、私人行程與其他複習時段一起檢查。成功後 map 替換；移除用 filter。兩者仍呼叫 onUpdateSessions，由 App 保存。','編輯草稿 → 驗證 → map 更新\n移除 → filter → 更新']
]},
{title:'07 · 修課規劃與畢業頁如何連動',summary:'這兩頁共享 plannedCourseIds，但沒有真的新增修課紀錄或畢業學分。',takeaway:'「加入規劃」只代表打算修；前端畢業數字是固定示範，沒有呼叫後端計算。',steps:[
['CoursePlanner 分類課程',['frontend/src/components/CoursePlanner.jsx','frontend/src/data/demo.js'],'courses 依 status 分成 inProgress、completed、available。可規劃課程中，再用 plannedCourseIds 找出已加入的項目並加總學分。先修提醒有示範文字，不是通用的後端先修驗證。','courses + plannedCourseIds → 清單與規劃學分'],
['加入或移出規劃',['frontend/src/components/CoursePlanner.jsx','frontend/src/App.jsx'],'按鈕呼叫 onToggleCourse(course.id)。App.toggleCourse 若已存在就 filter 移除，否則追加 id；effect 保存 nutn-courses-v1，再把新陣列傳給相關頁面。','onToggleCourse → plannedCourseIds → localStorage'],
['畢業頁使用固定測試條件',['frontend/src/components/GraduationProgress.jsx','frontend/src/data/demo.js'],'graduationRule 提供總需求 128、已得 100、講座需求 6、已完成 4，以及缺少的必修。頁面算差額與進度條；不是從 courses 清單加總出 100，也不是後端 133 學分規則的執行結果。','demo graduationRule → 缺 28 學分、2 場講座'],
['從畢業頁把缺課加入規劃',['frontend/src/components/GraduationProgress.jsx','frontend/src/App.jsx'],'「將資料庫系統加入修課規劃」仍呼叫同一個 onToggleCourse("database")。畫面顯示已加入規劃，但 earnedCredits 不變。點查看修課規劃則 onNavigate("courses")。','共享同一份 plannedCourseIds\n規劃學分 ≠ 已取得學分']
]},
{title:'08 · 點課程地點，地圖怎麼出現',summary:'地圖是靜態圖片，前端直接載入，不依賴地圖服務或 Flask。',takeaway:'JSX 定義圖片與控制；public/ 提供靜態檔；CSS 控制對話框與顯示。',steps:[
['Dashboard 區分點的是什麼',['frontend/src/components/Dashboard.jsx'],'CalendarEvent 和 DayTimeline 對三種內容採不同動作：私人行程開編輯；複習時段切到 study；固定課程呼叫 onOpenMap(campus,location)。','class → 地圖\npersonal → 編輯\nstudy → 智慧學習'],
['App 控制地圖對話框',['frontend/src/App.jsx','frontend/src/components/CampusMapDialog.jsx'],'onOpenMap 設定 mapDialog。App 渲染 CampusMapDialog 並傳 initialCampus、location、onClose。元件依校區與是否有教室地點選初始圖片，並用自己的 state 管理校區、檢視與縮放。','setMapDialog → CampusMapDialog'],
['載入靜態圖片',['frontend/src/components/CampusMapDialog.jsx','frontend/public/maps/fucheng-campus.png','frontend/public/maps/fucheng-rooms.png','frontend/public/maps/rongyu-rooms.png'],'元件內 maps 物件指向 /maps/*.png。Vite 把 public 內檔案放在網站根路徑，因此網址不含 /public。切校區重設檢視與縮放；Escape 或關閉動作呼叫 onClose，App 把 mapDialog 設回 null。','public/maps/*.png → /maps/*.png → <img>']
]},
{title:'09 · 重新整理、建置與前端測試',summary:'最後串起保存與開發工具，理解哪些檔案只在開發時參與。',takeaway:'重新整理靠 localStorage 回復；測試與建置是驗證／輸出工具，不是使用者互動流程的一部分。',steps:[
['重新整理會重新啟動應用',['frontend/index.html','frontend/src/main.jsx','frontend/src/App.jsx'],'重新走 HTML → main → App。activePage 回到 dashboard、selectedDate 回到示範日，但四份陣列會由 localStorage 還原。同源是協定、主機與 port 的組合，換 localhost/127.0.0.1 或 port 可能看見不同的保存資料。','記憶體 state 重建；localStorage 仍存在'],
['npm run build 輸出部署檔',['frontend/package.json','frontend/vite.config.js'],'build 指令呼叫 vite build，整理程式與資源到 dist。npm run preview 用於檢視建置產物。這些命令不會自動建立 Flask 服務或把 localStorage 搬進 SQLite。','原始碼 → Vite build → dist/'],
['npm test 檢查規則',['frontend/tests/planner.test.js','frontend/package.json'],'測試使用 Node 內建 test runner，涵蓋週起始日、事件合併、行程衝突、複習排程及時間不足等。這份 develop 測試不是完整瀏覽器端到端測試，也沒有 Agent 測試。','npm test → node --test tests/*.test.js'],
['格式與靜態資源也有角色',['frontend/src/styles.css','frontend/src/components/Icon.jsx','frontend/README.md','frontend/package-lock.json'],'styles.css 集中管理畫面樣式與響應式配置；Icon.jsx 集中 SVG 圖示；README 說明啟動；lock 檔固定相依解析。format:check 只檢查格式，不代表資料流功能已通過。','樣式／圖示 → 顯示\nREADME／lock／格式檢查 → 開發維護']
]}
],
back:[
{title:'先認識後端的每個檔案',summary:'後端負責接收 HTTP 請求、驗證資料、執行規則與保存 SQLite。目前 React 並沒有呼叫它。',inventory:'backend/',steps:[]},
{title:'01 · 安裝環境與建立資料庫',summary:'後端第一次使用需要安裝套件、初始化資料庫，再啟動服務。這三件事是分開的。',takeaway:'初始化不是每次 GET 自動發生；資料表尚未建立時，啟動服務不代表業務 API 一定可用。',steps:[
['安裝 Python 相依套件',['scripts/setup-backend.sh','backend/requirements.in','backend/requirements.lock.txt','backend/requirements-dev.in','backend/requirements-dev.lock.txt'],'setup 檢查 Python 3.12+，在根目錄建立 .venv，以 requirements-dev.lock.txt 安裝固定版本並執行 pip check。.in 表達直接需求；lock.txt 保存鎖定版本。套件包含 Flask、flask-smorest、Marshmallow、Swagger UI 與 pytest。','setup-backend.sh → .venv → pip install → pip check'],
['初始化指令找到 app 工廠',['scripts/init-backend-db.sh','backend/app/__init__.py','backend/app/db.py'],'腳本切到 backend，執行 .venv Python 的 flask --app app:create_app init-db。create_app 建立 Flask，db.init_app 註冊 init-db 命令，命令再呼叫 db.init_db。','flask --app app:create_app init-db\n→ db.init_db()'],
['建立基礎身分和課程資料',['backend/app/db.py','backend/app/catalog_seed.py'],'db.init_db 建立 departments、admission_years、semesters、rule_sets、user_profiles 等基礎表，加入固定 user-demo-001。接著 init_catalog 建立課程、開課、每週時段、分類與先修資料表，填入合成示範資料。','基礎表 → catalog_seed.init_catalog → 課程與開課表'],
['建立安排資源與畢業規則',['backend/app/planner_core.py','backend/app/planner_graduation.py','backend/app/data/nutn_csie_115_graduation_rules_v1.json'],'init_planner 建 planner_resources 和 lecture_progress。init_graduation 讀後端的 v1 規則快照，存入畢業文件表並保存 checksum，建立課程對照與領域表。它不是讀根目錄的新版整合 JSON。','init_planner → 通用規劃資料\ninit_graduation → 版本化規則文件'],
['實際資料庫在哪裡',['backend/app/__init__.py','backend/app/db.py'],'預設 backend/instance/profile.sqlite3；ME_DATABASE 可指定其他絕對路徑，初始化和啟動要一致。get_db 在 Flask 的 g 中保存這次請求的連線，啟用 foreign_keys；請求結束由 close_db 關閉。','ME_DATABASE 或預設路徑 → SQLite 檔案']
]},
{title:'02 · 啟動 Flask，如何知道有哪些 API',summary:'前端由 main.jsx 啟動；後端由 create_app() 建立服務與註冊路由。',takeaway:'app 工廠建立服務，Blueprint 分組 API。路由決定某個網址應交給哪個 Python 函式。',steps:[
['執行 run-backend.sh',['scripts/run-backend.sh'],'腳本檢查 .venv 是否存在，切到 backend，執行 flask --app app:create_app run，監聽 127.0.0.1，預設 PORT=5050。這是本機開發服務。','scripts/run-backend.sh\n→ Python Flask → app:create_app'],
['建立 Flask 設定',['backend/app/__init__.py'],'create_app 建 Flask 物件，設定資料庫路徑、API 版本、OpenAPI 路徑、Swagger UI、請求大小限制等，再建立 flask_smorest.Api(app)。這裡沒有啟用正式登入。','create_app → config → Api(app)'],
['註冊不同功能入口',['backend/app/__init__.py','backend/app/profile.py','backend/app/catalog.py','backend/app/planner.py'],'development blueprint 提供 /api/health、/api/dev/echo。profile 處理 /api/v1/me；catalog 處理學期與課程；planner 處理待辦、行程、排程等。註冊後 Flask 才知道網址與函式的對應。','URL + HTTP method → 路由 → 函式'],
['安排資源的路由是動態建立的',['backend/app/planner.py','backend/app/planner_core.py'],'planner.py 對 FILTERS 中的資源呼叫 register_resource(kind)，共同建立 GET/POST 清單與 GET/PATCH/DELETE 單筆接口。所以不會找到每種資源各一份 tasks.py 或 events.py。RESOURCE 定義每種資源欄位。','register_resource("tasks")\n→ /api/v1/tasks\n→ /api/v1/tasks/<resource_id>'],
['請求不一定來自目前前端',['backend/app/__init__.py','backend/app/planner_openapi.py'],'目前可用 Swagger UI、curl 或測試 client 呼叫。根路徑 / 會導向 /docs；/openapi.json 描述契約。planner_openapi.register_docs 補入安排系統的請求、參數與回應文件。它描述接口，不執行業務規則。','/docs → 文件網頁\n/openapi.json → API 規格']
]},
{title:'03 · 使用者資料與規則選擇',summary:'GET /me 是讀取固定測試身分，不是登入。PATCH /me 修改系所、入學年與學期。',takeaway:'使用者選擇影響適用的 rule_set_id；沒有符合規則或資料未填，會保留對應狀態。',steps:[
['路由進入 Me 類別',['backend/app/profile.py'],'@routes.route("/me") 的 Me(MethodView) 提供 get 和 patch。GET 呼叫 handle_me()；PATCH 呼叫 handle_me(patch=True)。沒有帳號密碼驗證，也沒有 token 交換。','GET /api/v1/me → Me.get → handle_me'],
['更新先驗證輸入與參照',['backend/app/profile.py','backend/app/db.py'],'parse_patch 限制可改欄位及格式；handle_me 透過 get_db 開交易，載入固定 DEMO_USER_ID。validate_references 檢查系所、年級、學期是否存在。','parse_patch → SELECT profile → validate_references'],
['依系所與入學年找規則',['backend/app/profile.py'],'find_rule 查 rule_sets。PATCH 保存新的 profile 與 rule_set_id；make_response_data 計算 profile_complete、rule_status，並用 ResponseSchema 驗證回應。資料不合法時不留下部分更新。','系所 + 入學年 → rule_set_id\n→ matched / not_found / profile_incomplete'],
['回傳 JSON，關閉連線',['backend/app/profile.py','backend/app/db.py'],'交易成功後回傳 {data: ...}；出錯回傳 error 與 HTTP 狀態。app teardown 呼叫 close_db。除非有 client 收到 JSON 並更新 UI，後端回應不會自動改變 React 畫面。','Python 結果 → JSON response → API 用戶端']
]},
{title:'04 · 查詢課程、學期與開課資訊',summary:'這組 API 是共用目錄查詢；它不會自動替學生新增修課紀錄。',takeaway:'catalog_seed 準備資料；catalog 查資料；catalog_schemas 驗證回應形狀。三者職責不同。',steps:[
['依網址選查詢函式',['backend/app/catalog.py'],'/semesters 查學期；/courses 查課程清單；/courses/<id> 查詳情與先修；/course-offerings 查特定學期的班別與時段。course-offerings 必須提供 semester_id。','GET /api/v1/courses?q=資料\n→ courses(db, query)'],
['檢查查詢條件，開唯讀交易',['backend/app/catalog.py','backend/app/db.py'],'read_query 包住查詢函式，parse_query 拒絕未知、重複、空白或格式錯誤參數，以及不該存在的 request body。參照 id 必須存在。PRAGMA query_only=ON 限制意外寫入。','Query string → 驗證 → get_db → 唯讀交易'],
['SQL 查資料並組合回應',['backend/app/catalog.py','backend/app/catalog_seed.py'],'courses 查 courses；有 rule_set_id 才附帶該規則分類。course_detail 加入先修資訊；offerings 組合 course_offerings 與 class_meetings。這些表由 catalog_seed 初始化。','SQL rows → Python dict/list'],
['驗證輸出再回傳',['backend/app/catalog_schemas.py','backend/app/catalog.py'],'Schema 檢查日期、數字、分類、先修狀態等資料的一致性。資料庫壞資料不能被當成正常 200。清單通常包成 {data:[...],meta:{count:...}}；細節包 {data:{...}}。','Schema → JSON response\n查詢 ≠ 加入課表／修課']
]},
{title:'05 · 後端如何新增一筆待辦',summary:'以直接呼叫 POST /api/v1/tasks 為例。這是後端獨立流程，不是目前前端按鈕已經做的事。',takeaway:'planner.py 管 HTTP；planner_logic.py 管業務；planner_core.py 管契約與共用存取；db.py 管連線。',steps:[
['接收 JSON 請求',['backend/app/planner.py','backend/app/planner_core.py'],'動態註冊的 collection() 看到 POST，讀 body()、檢查 query，再依 RESOURCE["tasks"] 做 shape 驗證。最小請求只需要 title；其他可用預設。','POST /api/v1/tasks\n{"title":"交作業"}'],
['建立單一寫入交易',['backend/app/planner.py','backend/app/db.py'],'transaction(True) 取得 get_db() 連線，BEGIN IMMEDIATE，確認固定使用者存在，並把交易記在 Flask g。endpoint wrapper 負責最後 commit 或 rollback。','transaction(True) → BEGIN IMMEDIATE'],
['套預設與檢查關聯',['backend/app/planner_logic.py','backend/app/planner_core.py'],'save() 合併資料，驗證欄位與參照。待辦可有 description、priority、due_date、due_time、course_id 等。無日期不能有截止時間；修改被複習計畫引用的考試待辦時，不能破壞考試關聯。','RESOURCE 契約 → shape → 業務／關聯驗證'],
['寫入通用 planner_resources 表',['backend/app/planner_core.py'],'store_resource 用 uuid4 產生 task_id，設定建立與更新時間，將內容序列化成 JSON 存在 body 欄位。kind="tasks" 區分資源類型；user_id 表示歸屬。並沒有獨立 tasks SQL 表。','planner_resources\nkind | id | user_id | body(JSON) | timestamps'],
['成功回應，失敗回滾',['backend/app/planner.py'],'儲存後回傳 {data: task} 與 201。endpoint 在回應序列化確認後提交交易；驗證錯誤、衝突或儲存錯誤會走 rollback 與 error。回應包含後端產生的 id，不應再使用前端 Date.now() 當作後端 id。','commit → 201 + data\nerror → rollback + error'],
['清單、修改與刪除',['backend/app/planner.py','backend/app/planner_logic.py','backend/app/planner_core.py'],'GET 清單篩選後排序，再分頁；待辦預設最多 50 筆。PATCH 先 owned 確認資源屬於固定身分，再 save；DELETE 先做關聯限制，remove 後回 204。owned 是歸屬檢查，仍不是完整登入系統。','GET → resource_list\nPATCH → owned → save\nDELETE → owned → delete → remove']
]},
{title:'06 · 課表、私人行程與空閒時間',summary:'後端對時間有一套共用規則，讓新增行程、查課表與排程使用同一批資料。',takeaway:'planner_schedule.py 是時間計算工具層；它把固定每週課程展開成日期，再組合個人行程和複習時段。',steps:[
['加入課表可能連帶建立修課紀錄',['backend/app/planner.py','backend/app/planner_logic.py'],'POST timetable-entries 可以引用既有 offering 或提供手動 meetings。save 檢查課程、學期、重複紀錄與衝突；必要時建立 enrollment，再保存課表。都在同一交易，後面失敗會一起回滾。','課表請求 → 檢查 → 必要的 enrollment → timetable entry'],
['展開每週固定課程',['backend/app/planner_schedule.py','backend/app/planner_core.py'],'occupied 讀取課表與修課資料。semester_dates 取得學期範圍，expand 將星期幾的 meetings 轉成具體日期事件；再加上 personal-events 和 study-sessions，排除指定項目、去重並排序。','每週時段 + 學期日期\n→ 具體 starts_at / ends_at'],
['新增私人行程時檢查重疊',['backend/app/planner_logic.py','backend/app/planner_schedule.py'],'save 對 personal-events 呼叫 reject_conflicts → check → occupied。已知衝突回 409 SCHEDULE_CONFLICT；有未知課表時間可回傳 warnings，不能把未知說成一定沒衝突。所有時間解析以 Asia/Taipei 正規化。','行程區間 → check → conflicts / warnings'],
['查行事曆與空閒時間',['backend/app/planner.py','backend/app/planner_schedule.py'],'GET calendar 回傳事件及 task_deadlines，最多 31 個日曆日。schedule/availability 合併可用視窗並扣掉忙碌區間；不足一分鐘的邊界往內取整。schedule/conflicts 則只做唯讀衝突預覽。','calendar → events + task_deadlines\navailable → free_slots + warnings']
]},
{title:'07 · 後端複習計畫：生成與保存分開',summary:'develop 後端已區分「產生候選」和「真正保存」，與前端目前產生即保存的行為不同。',takeaway:'生成不寫資料；保存需要 plan_version 並重新檢查衝突，避免用舊畫面覆蓋新安排。',steps:[
['先建立複習計畫需求',['backend/app/planner.py','backend/app/planner_logic.py','backend/app/planner_core.py'],'POST study-plans 保存 course_id、start_date、exam_date、target_minutes、session_minutes、allowed_windows 等。若引用 exam_task_id，需符合考試類型、日期與課程。新計畫 plan_version=1。','需求資源 study-plan\n≠ 已保存的 study-session'],
['對計畫產生候選',['backend/app/planner.py','backend/app/planner_logic.py'],'POST /study-plans/<id>/generate 不接受 body。路由使用唯讀 transaction，owned 讀取計畫，再呼叫 generate。沒有 AI 或外部 API。','generate_route → owned → generate'],
['從空檔切出複習區塊',['backend/app/planner_schedule.py','backend/app/planner_logic.py'],'plan_windows 將每週允許時段展開到考試前；available 扣掉忙碌時間。generate 依時間順序切 session_minutes 區塊，不夠完整區塊就換下一空檔，最後可有較短尾段；sessions_valid 再檢查候選。與前端逐日輪流安排的演算法不同。','allowed windows − occupied\n→ free slots → candidates'],
['只回傳預覽，不保存時段',['backend/app/planner_logic.py'],'回傳 plan_id、plan_version、candidates、scheduled_minutes、remaining_minutes、generation_status、warnings。此時還沒有 INSERT study-sessions。未知課表可導致 SCHEDULE_INCOMPLETE。','generate → candidates JSON\n資料庫時段不變'],
['用 PUT 明確保存',['backend/app/planner.py','backend/app/planner_logic.py','backend/app/planner_core.py'],'PUT /study-plans/<id>/sessions 帶 plan_version 和 sessions。replace_sessions 先 version_matches，再 sessions_valid 檢查最新衝突；刪除舊時段、寫入新時段、提高版本，全在同一交易。空陣列代表清空。','版本檢查 → 最新衝突檢查\n→ 整組取代 → 版本 +1'],
['單筆調整也檢查整組安排',['backend/app/planner.py','backend/app/planner_logic.py'],'PATCH/DELETE /study-sessions/<id> 也需要版本。PATCH 把修改後項目放回整組時段再驗證；成功才寫入並增加版本。舊版本回 409 STALE_PLAN_VERSION，讓 client 知道要重新讀取。','單筆調整 → 整組驗證 → 保存／拒絕']
]},
{title:'08 · 修課檢查與畢業計算',summary:'修課規劃是「打算修什麼」；畢業計算只採實際符合條件的修課紀錄。',takeaway:'develop 使用普通 Python 計算，不含 LangGraph；後端規則、根目錄目標規格、前端示範不能混為一談。',steps:[
['檢查規劃中的課程',['backend/app/planner.py','backend/app/planner_checks.py','backend/app/catalog_schemas.py'],'POST planned-courses/check 傳學期和候選課程。planned_check 檢查重複、已修、先修 all/any 與時間衝突；PrerequisiteSchema 驗證先修資料。檢查本身不保存，發現問題仍可回 200 並在 overall_status 告知。','候選 → 先修／重複／時間檢查\n→ passed / issues_found / needs_confirmation'],
['讀取適用的畢業規則',['backend/app/planner.py','backend/app/planner_graduation.py','backend/app/profile.py'],'GET graduation-progress 進入 progress(transaction())。progress 讀 profile.rule_set_id、rules 和 lectures。document 驗證保存文件 checksum；規則不存在則回 RULE_UNAVAILABLE 與待確認，不猜門檻。','profile.rule_set_id → rules → document + mappings'],
['只採計已完成且通過的修課',['backend/app/planner_graduation.py','backend/app/planner_core.py'],'遍歷 enrollments，只用 enrollment_status="finished" 且 passed=true 的紀錄。學分取建檔時的 course_snapshot；依 course_classifications 分類。修習中、planned-courses 不計為已得學分。未知分類要留下 data_errors。','完成且通過 → 學分 → 分類／分配'],
['逐項算學分、必修、學程與講座',['backend/app/planner_graduation.py'],'progress 分配類別學分，處理專業選修超額、通識多元上限，檢查通識領域、指定必修、學程門數與兩類講座。課程映射不完整時不能編造 course_id。細項回 met / not_met / needs_confirmation。','學分與對照 → checks + missing_required_courses\n+ program_progress + lecture_progress'],
['合成狀態，回傳 JSON',['backend/app/planner_graduation.py','backend/app/planner.py'],'任何細項 not_met，整體 not_met；否則有 needs_confirmation 則整體待確認；全部達標才 met。回應包含 verification_scope，這不是正式校方畢業認證。lecture-progress 另由 GET/PUT 讀寫兩類總場次。','checks → overall_status → JSON'],
['規則來源有三層，尚未統一',['backend/app/data/nutn_csie_115_graduation_rules_v1.json','nutn_csie_115_graduation_rules.json','GRADUATION_PROGRESS_115.md','DATA_GUIDE.md','docs/decisions/CHANGE_DECISIONS.md','frontend/src/data/demo.js'],'後端執行 v1 快照（133）；根目錄 JSON 與文件是新版整合目標；前端是 128 學分示範。新版共同認列、證書推定與可停用 60 分政策尚未全面實作，不能直接覆蓋快照。','前端示範 128\n後端既有 133\n新版整合政策：待程式遷移']
]},
{title:'09 · 首頁摘要、地圖與錯誤處理',summary:'後端也有 Dashboard 與地圖 API，但目前前端使用自己的資料與靜態圖片。',takeaway:'後端回傳資料，不會直接畫 React 的卡片。需要前端 fetch、解析回應並更新 state 才能接起來。',steps:[
['首頁摘要重用詳細計算',['backend/app/planner.py','backend/app/planner_checks.py','backend/app/planner_schedule.py','backend/app/planner_graduation.py'],'GET dashboard?date=... 呼叫 dashboard。它取得當天 calendar、待辦紀錄、本週 study-sessions、graduation progress，再整理今日完成數、七天內截止事項、本週時數與畢業摘要。它不是另一份獨立硬編碼資料。','calendar + tasks + sessions + progress\n→ dashboard JSON'],
['後端地圖接口',['backend/app/planner.py','backend/app/planner_graduation.py','frontend/public/maps/fucheng-campus.png','frontend/public/maps/fucheng-rooms.png','frontend/public/maps/rongyu-rooms.png'],'/campus-maps 回傳 MAPS 設定，可按 campus_id 篩選。/maps/<filename> 限制允許檔名後，從 frontend/public/maps 提供圖片。它與前端直接從 Vite public 讀圖是不同入口，但可共用同一組檔案。','GET campus-maps → 圖片 metadata\nGET /maps/*.png → 圖片檔'],
['錯誤也有分工',['backend/app/planner.py','backend/app/planner_core.py','backend/app/profile.py','backend/app/catalog.py'],'planner 的 Problem 表示可預期錯誤，例如 422 欄位不合法、404 資源不存在、409 衝突；endpoint 統一轉 JSON 並回滾。profile、catalog 有各自的驗證與錯誤封裝。底層資料或儲存異常回 500，不偽造成功。','驗證／業務／儲存錯誤\n→ HTTP status + error JSON']
]},
{title:'10 · 測試、文件與整合的接點',summary:'最後把非執行期檔案放回架構：它們協助驗證與理解，不在每次使用者點擊時執行。',takeaway:'下一步整合的核心是新增前端 API 資料層，對齊契約；不是把兩個目錄擺在一起就完成。',steps:[
['後端測試入口',['scripts/test-backend.sh','backend/pytest.ini','backend/tests/conftest.py'],'test-backend.sh 使用 .venv Python 執行 pytest。pytest.ini 指定測試路徑與快取；conftest 提供證據紀錄與 hook，可用 --evidence 保存實際輸入輸出、版本資訊與來源指紋。測試證據是歷史紀錄，不代表每次都重新通過。','腳本 → pytest 設定 → tests + conftest'],
['各測試檔對應功能',['backend/tests/test_app.py','backend/tests/test_me.py','backend/tests/test_catalog.py','backend/tests/test_planner.py','backend/tests/test_task_enhancements.py'],'test_app 驗證基礎 app 與文件；test_me 驗證個人資料；test_catalog 驗證課程契約；test_planner 涵蓋安排、排程、畢業與交易；test_task_enhancements 驗證描述、優先級、無期限與分頁。正式登入等未實作情境不能用跳過項目當作通過。','測試針對功能與資料契約；不是網站入口'],
['文件是說明，不是程式執行步驟',['README.md','backend/README.md','docs/api/student-planner-spec.md','docs/api/student-planner.md','docs/api/me.md','docs/api/catalog.md','docs/api/task-api-enhancements.md','docs/implementation/student-planner-progress.md'],'README 是總覽與啟動；API 文件是契約與限制；spec 是原始需求；implementation progress 是歷史進度，部分文字可能落後 Git。docs/api/evidence 的 JSON 是過往實測產物。判斷現況優先對照這個固定提交的程式。','需求／契約／歷史證據 → 幫助理解與驗收'],
['未來前後端接起來會多哪一步',['frontend/src/App.jsx','frontend/src/components/ItemDialog.jsx','backend/app/planner.py','backend/app/planner_core.py'],'目前前端 onSave 直接 setTasks。整合後需加入 POST tasks，轉換 id/date/time/type 等欄位，拿到後端 data 後再更新 UI；讀取也要處理分頁、loading 和 error。這裡描述的是待做設計，develop 尚未實作。','目前：表單 → App state → localStorage\n未來：表單 → API client → Flask → SQLite\n                   回應 → App state → UI'],
['先對齊這幾個契約',['frontend/vite.config.js','frontend/src/data/demo.js','backend/app/planner_core.py'],'前端 date/time 對後端 due_date/due_time；事件 date/start/end 對含時區 starts_at/ends_at；前端課程 id 與後端 course_id 不是同一套示範 ID。還要決定開發代理或跨來源策略；develop 的 Vite 目前沒有 proxy。','資料格式 + ID 對照 + 時區\n+ API 路徑 + 狀態與錯誤 + 保存時機']
]}
]
};
