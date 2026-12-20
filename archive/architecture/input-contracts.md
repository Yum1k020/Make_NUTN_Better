> 2026-10-28 歷史快照。檔案行號與功能可能已變更，請參考[目前架構](../../docs/architecture/README.md)。

# 輸入資料結構與隱含 request

[回總覽](./README.md) · [函式逐筆說明](./function-reference.md)

這裡補充函式宣告中只有 `payload`、`query`、`plan` 或沒有參數時，實際資料的意義。以目前程式實作為準。

## 前端函式常用輸入

| 名稱 | 意義／形狀 |
|---|---|
| iso、date、startDate、examDate、selectedDate | `YYYY-MM-DD` 字串；`toIso(date)` 的 date 則是 JavaScript Date |
| time、start、end | `HH:mm` 字串；`asTime(value)` 的 value 是當日累計分鐘 |
| count | 加減的日數，可負數 |
| weeklyClasses | 每筆包含 `id, weekday, title, start, end, location, campus, tone` 的課表陣列；星期為 JavaScript 的 0（日）～6（六） |
| personalEvents、candidate | 行程含 `id, date, title, start, end, location`；檢查候選只需日期與起訖時間 |
| studySessions | 複習陣列，包含 `id, date, title, start, end, location, tone` |
| tasks | 待辦陣列：`id,title,date,time,type,course,completed` 等 |
| ignoredId | 編輯時排除的私人行程 ID；前端 findEventConflict 不檢查 studySessions |
| hours、sessionHours | 目標與單次複習小時，排程函式使用 Number 轉換後換算分鐘 |
| allowedPeriods | `morning`（08–12）、`afternoon`（13–18）、`evening`（18–22）的選項陣列 |
| courseName、courseId、plannedCourseIds | 顯示課名、示範課程 ID、規劃課程 ID 陣列 |
| initial、initialKind | 編輯原始事項；新增時 initial 可省略，類型預設 task |
| form、draft | 表單／時段草稿，來自元件 state，不是 API request |
| onSave、onDelete、onUpdateSessions、onToggleCourse 等 | 父元件傳入的函式；依對應操作傳入事項、ID 或更新後時段陣列 |
| initialCampus、location | 地圖初始校區 `fucheng`／`rongyu`，以及選填的教室文字 |
| name、size、className（Icon） | 圖示鍵名、像素大小（預設20）、CSS class（預設空字串） |

前端時間計算使用瀏覽器本地 Date；後端排程則明確採 Asia/Taipei。兩邊星期編碼也不同。

## 後端共用資料與函式參數

| 名稱 | 意義／形狀 |
|---|---|
| db | SQLite connection；業務函式通常由路由持有交易，不自行 commit |
| kind | `enrollments`、`timetable-entries`、`tasks`、`personal-events`、`study-plans`、`planned-courses`、`study-sessions` |
| resource_id、plan_id、session_id | 指定資源的 ID；owned 會確認屬於固定測試使用者 |
| payload、data | 下表的可修改欄位物件；old 為原有完整資源，None 表示新增 |
| fields（shape） | `{欄位: (parser, nullable)}`；required 為必填名稱集合；defaults 為預設值 dict |
| fields（錯誤類別） | `[{field, reason}, ...]`，和驗證器 fields 用途不同 |
| parser | 輸入一個值並回傳解析結果的函式，無效時拋錯 |
| query、params | 已解析的查詢 dict；日期可已轉成 date/datetime，不能一律當字串 |
| row | SQLite Row 或類似 dict；unpack 需要 `kind,id,user_id,body,created_at,updated_at` |
| start、end、a、b、c、d（schedule） | 含時區 datetime；區間採開始含、結束不含 |
| first、last、date（calendar/dashboard） | Python date；calendar 的日期起訖都包含 |
| windows、busy、intervals | `[(start_datetime,end_datetime), ...]` |
| meetings | `{weekday,start_time,end_time,campus_id?,location?}` 陣列；後端星期是 1（一）～7（日） |
| exclude | `(source_type,source_id)` 組成的集合；ignore_entries／ignore_enrollments 是資源 ID 集合 |
| plan | 含讀書計畫欄位、plan_id、plan_version 的物件；generate 以 target_minutes／session_minutes 排程 |
| sessions | 時段物件陣列，至少含 `title,starts_at,ends_at`；已保存時還有 session_id／plan_id |
| rule_id、rule_set_id | 規則版本 ID；document 會檢查規則文件雜湊 |
| table、column、key | SQL 識別符，只供內部常數／白名單使用，非任意 HTTP 輸入 |
| required、actual（make_check） | 門檻與實際值；actual=None 代表無法確認，不能當成0 |

## 動態 CRUD 的 JSON 輸入

`register_resource(kind)` 產生六組 collection/item 處理器；study-sessions 使用專用路由。所有下列可修改物件拒絕未知欄位。PATCH 通常只需提供要更新的欄位，但不能空物件；合併後仍須通過關聯與業務驗證。

| 資源 | POST 必填 | 選填／預設／補充限制 |
|---|---|---|
| enrollments | course_id、semester_id、enrollment_status | offering_id=null、passed=null、grade=null；status 為 in_progress/finished。finished 必須明確給 passed；有 grade 時以60分判斷必須一致 |
| timetable-entries | semester_id、course_id | offering_id=null、section_name=null；無 offering_id 時必須手動給 meetings。指定 offering_id 時禁止自行覆寫 meetings/section_name |
| tasks | title | type=todo、description=""、priority=medium、due_date=null、due_time=null、course_id=null、completed=false、event_id=null；type: todo/assignment/report/exam/review；priority: low/medium/high；清除日期會清除時間 |
| personal-events | title、starts_at、ends_at | location=null；時間須帶時差且結束晚於開始，會檢查衝突 |
| study-plans | course_id、start_date、exam_date、target_minutes、session_minutes、allowed_windows | exam_task_id=null；日期相差1～60天；分鐘為正整數；allowed_windows 為每週時段陣列 |
| planned-courses | target_semester_id、course_id | offering_id=null；不會因此取得已修學分 |

成功新增回 `201 {data:資源}`，單筆讀取／PATCH 回 `200 {data:資源}`，刪除回 `204` 空 body。一般列表回 `{data:[...],meta:{count}}`；tasks 額外回 total/limit/offset。持久化資源附 ID、user_id、created_at、updated_at；讀書計畫再附 plan_version 與分鐘摘要。

GET collection 隱含輸入：

| 資源 | query |
|---|---|
| enrollments | semester_id、enrollment_status |
| timetable-entries | semester_id |
| tasks | from、to（日期）、completed（字串true/false）、course_id、limit（1–200，預設50）、offset（非負，預設0） |
| personal-events | from、to（含時差日期時間，查重疊範圍） |
| study-plans | 不接受 query |
| planned-courses | target_semester_id |

## 其他 HTTP 處理函式的隱含輸入

以下相對路徑除特別標記外，前綴都是 `/api/v1`。回傳內容詳見具名函式文件。

| 函式 | 方法／路徑 | request 輸入 |
|---|---|---|
| Health.get | GET /api/health | 無業務輸入 |
| Echo.post | POST /api/dev/echo | JSON `{message:1～200字元字串}`，驗證後作為 payload 傳入 |
| Me.get | GET /me | 固定身分，無顯式輸入 |
| Me.patch | PATCH /me | department_id、admission_year（嚴格整數）、current_semester_id 至少一欄，不接受 null |
| semesters | GET /semesters | academic_year 選填，正整數字串 |
| courses | GET /courses | q、department_id、rule_set_id 選填；q 去空白後1～100字 |
| course_detail | GET /courses/{course_id} | path course_id；query rule_set_id 選填 |
| offerings | GET /course-offerings | semester_id 必填，course_id 選填 |
| database_health | GET /health | 無 query/body |
| calendar_route | GET /calendar | query from/to 必填，YYYY-MM-DD，最多31個日曆日 |
| conflicts_route | POST /schedule/conflicts | JSON starts_at/ends_at 必填，exclude_source 可選 `{source_type,source_id}` |
| availability_route | POST /schedule/availability | JSON from/to/allowed_windows 必填；每個視窗含 starts_at/ends_at；min_duration_minutes 預設1；範圍最多60日 |
| generate_route | POST /study-plans/{plan_id}/generate | path plan_id；不接受 body |
| sessions_route | GET /study-plans/{plan_id}/sessions | path plan_id |
| sessions_route | PUT /study-plans/{plan_id}/sessions | JSON plan_version、sessions 必填；每個 session 含 title/starts_at/ends_at；[]代表清空 |
| session_route | PATCH /study-sessions/{session_id} | JSON plan_version 必填，加上 title/starts_at/ends_at 至少一欄 |
| session_route | DELETE /study-sessions/{session_id} | query plan_version 必填；不接受 body |
| planned_check_route | POST /planned-courses/check | JSON target_semester_id、非空 items 陣列；每項 course_id 必填、offering_id 預設null |
| rules_route | GET /graduation-rules/{rule_id} | path rule_id |
| programs_route | GET /programs | query rule_set_id 必填 |
| lecture_route | GET /lecture-progress | 無 query/body |
| lecture_route | PUT /lecture-progress | JSON professional_count、general_count 都必填，各為非負整數或null |
| progress_route | GET /graduation-progress | 無 query/body；使用 /me 所選規則 |
| dashboard_route | GET /dashboard | query date 必填 |
| maps_route | GET /campus-maps | query campus_id 選填 |
| map_image | GET /maps/{filename}（無 /api/v1） | path filename，只接受三張已登錄地圖檔名 |

planner 的 GET/DELETE 拒絕 request body；大部分端點拒絕不支援的 query。錯誤一般為 `{error:{code,message,fields}}`，衝突時可附 conflicts。輸入錯誤常見400/415/422，找不到404，業務衝突409，儲存資料或DB異常500。成功檢查發現問題也可能回200，應讀取結果狀態，不只看HTTP碼。
