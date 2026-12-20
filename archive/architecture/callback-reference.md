> 2026-10-28 歷史快照。檔案行號與功能可能已變更，請參考[目前架構](../../docs/architecture/README.md)。

# 每個匿名回呼與 lambda

[回總覽](./README.md) · [具名函式](./function-reference.md)

以來源位置逐一列出，包括陣列操作、事件、狀態更新、Hook 與測試 callback。運算式是實際輸出定義；箭頭區塊中的 return 才是回傳值，setState 類操作主要以副作用生效。

## backend/app/catalog.py

### `read_query.decorate.wrapped.lambda@97:61`

- 位置：[backend/app/catalog.py:97](../../backend/app/catalog.py#L97)
- 輸入：`error`
- 目的：內嵌轉換／驗證／排序回呼；依下列回傳運算式執行，使用外層閉包變數。
- 輸出：error['field']

```python
lambda error: error["field"]
```

## backend/app/planner.py

### `lambda@117:24`

- 位置：[backend/app/planner.py:117](../../backend/app/planner.py#L117)
- 輸入：`v`
- 目的：內嵌轉換／驗證／排序回呼；依下列回傳運算式執行，使用外層閉包變數。
- 輸出：page_number(v, 1, 200)

```python
lambda v: page_number(v, 1, 200)
```

### `resource_list.lambda@143:25`

- 位置：[backend/app/planner.py:143](../../backend/app/planner.py#L143)
- 輸入：`t`
- 目的：內嵌轉換／驗證／排序回呼；依下列回傳運算式執行，使用外層閉包變數。
- 輸出：(t['due_date'] is None, t['due_date'] or '', t['due_time'] is None, t['due_time'] or '', t['task_id'])

```python
lambda t: (t["due_date"] is None, t["due_date"] or "", t["due_time"] is None, t["due_time"] or "", t["task_id"])
```

### `resource_list.lambda@145:25`

- 位置：[backend/app/planner.py:145](../../backend/app/planner.py#L145)
- 輸入：`e`
- 目的：內嵌轉換／驗證／排序回呼；依下列回傳運算式執行，使用外層閉包變數。
- 輸出：(e['starts_at'], e['event_id'])

```python
lambda e: (e["starts_at"], e["event_id"])
```

### `conflicts_route.lambda@206:9`

- 位置：[backend/app/planner.py:206](../../backend/app/planner.py#L206)
- 輸入：`v`
- 目的：內嵌轉換／驗證／排序回呼；依下列回傳運算式執行，使用外層閉包變數。
- 輸出：shape(v, {'source_type': (choice('class', 'personal_event', 'study_session'), False), 'source_id': ID}, ['source_type', 'source_id'])

```python
lambda v: shape(v, {"source_type": (choice("class", "personal_event", "study_session"), False), "source_id": ID}, ["source_type", "source_id"])
```

### `availability_route.lambda@218:78`

- 位置：[backend/app/planner.py:218](../../backend/app/planner.py#L218)
- 輸入：`v`
- 目的：內嵌轉換／驗證／排序回呼；依下列回傳運算式執行，使用外層閉包變數。
- 輸出：interval_items(v)

```python
lambda v: interval_items(v)
```

### `sessions_route.lambda@254:71`

- 位置：[backend/app/planner.py:254](../../backend/app/planner.py#L254)
- 輸入：`v`
- 目的：內嵌轉換／驗證／排序回呼；依下列回傳運算式執行，使用外層閉包變數。
- 輸出：interval_items(v, True, True)

```python
lambda v: interval_items(v, True, True)
```

### `lecture_route.lambda@324:47`

- 位置：[backend/app/planner.py:324](../../backend/app/planner.py#L324)
- 輸入：`v`
- 目的：內嵌轉換／驗證／排序回呼；依下列回傳運算式執行，使用外層閉包變數。
- 輸出：integer(v, 0)

```python
lambda v: integer(v, 0)
```

### `lecture_route.lambda@324:97`

- 位置：[backend/app/planner.py:324](../../backend/app/planner.py#L324)
- 輸入：`v`
- 目的：內嵌轉換／驗證／排序回呼；依下列回傳運算式執行，使用外層閉包變數。
- 輸出：integer(v, 0)

```python
lambda v: integer(v, 0)
```

## backend/app/planner_checks.py

### `dashboard.lambda@73:23`

- 位置：[backend/app/planner_checks.py:73](../../backend/app/planner_checks.py#L73)
- 輸入：`t`
- 目的：內嵌轉換／驗證／排序回呼；依下列回傳運算式執行，使用外層閉包變數。
- 輸出：(t['due_date'], t['due_time'] is None, t['due_time'] or '', t['task_id'])

```python
lambda t: (t["due_date"], t["due_time"] is None, t["due_time"] or "", t["task_id"])
```

## backend/app/planner_core.py

### `weekly.lambda@167:27`

- 位置：[backend/app/planner_core.py:167](../../backend/app/planner_core.py#L167)
- 輸入：`v`
- 目的：內嵌轉換／驗證／排序回呼；依下列回傳運算式執行，使用外層閉包變數。
- 輸出：integer(v) if v <= 7 else (_ for _ in ()).throw(ValueError())

```python
lambda v: integer(v) if v <= 7 else (_ for _ in ()).throw(ValueError())
```

### `weekly.lambda@170:59`

- 位置：[backend/app/planner_core.py:170](../../backend/app/planner_core.py#L170)
- 輸入：`v`
- 目的：內嵌轉換／驗證／排序回呼；依下列回傳運算式執行，使用外層閉包變數。
- 輸出：string(v, 500)

```python
lambda v: string(v, 500)
```

### `weekly.lambda@181:31`

- 位置：[backend/app/planner_core.py:181](../../backend/app/planner_core.py#L181)
- 輸入：`r`
- 目的：內嵌轉換／驗證／排序回呼；依下列回傳運算式執行，使用外層閉包變數。
- 輸出：(r['weekday'], r['start_time'], r['end_time'])

```python
lambda r: (r["weekday"], r["start_time"], r["end_time"])
```

### `lambda@186:10`

- 位置：[backend/app/planner_core.py:186](../../backend/app/planner_core.py#L186)
- 輸入：`v`
- 目的：內嵌轉換／驗證／排序回呼；依下列回傳運算式執行，使用外層閉包變數。
- 輸出：string(v, 200)

```python
lambda v: string(v, 200)
```

### `lambda@187:9`

- 位置：[backend/app/planner_core.py:187](../../backend/app/planner_core.py#L187)
- 輸入：`v`
- 目的：內嵌轉換／驗證／排序回呼；依下列回傳運算式執行，使用外層閉包變數。
- 輸出：day(v).isoformat()

```python
lambda v: day(v).isoformat()
```

### `lambda@188:13`

- 位置：[backend/app/planner_core.py:188](../../backend/app/planner_core.py#L188)
- 輸入：`v`
- 目的：內嵌轉換／驗證／排序回呼；依下列回傳運算式執行，使用外層閉包變數。
- 輸出：moment(v).isoformat()

```python
lambda v: moment(v).isoformat()
```

### `lambda@194:26`

- 位置：[backend/app/planner_core.py:194](../../backend/app/planner_core.py#L194)
- 輸入：`v`
- 目的：內嵌轉換／驗證／排序回呼；依下列回傳運算式執行，使用外層閉包變數。
- 輸出：string(v, 200)

```python
lambda v: string(v, 200)
```

### `lambda@194:72`

- 位置：[backend/app/planner_core.py:194](../../backend/app/planner_core.py#L194)
- 輸入：`v`
- 目的：內嵌轉換／驗證／排序回呼；依下列回傳運算式執行，使用外層閉包變數。
- 輸出：weekly(v, True)

```python
lambda v: weekly(v, True)
```

### `lambda@197:44`

- 位置：[backend/app/planner_core.py:197](../../backend/app/planner_core.py#L197)
- 輸入：`v`
- 目的：內嵌轉換／驗證／排序回呼；依下列回傳運算式執行，使用外層閉包變數。
- 輸出：day(v).isoformat()

```python
lambda v: day(v).isoformat()
```

### `lambda@203:22`

- 位置：[backend/app/planner_core.py:203](../../backend/app/planner_core.py#L203)
- 輸入：`v`
- 目的：內嵌轉換／驗證／排序回呼；依下列回傳運算式執行，使用外層閉包變數。
- 輸出：string(v, 500)

```python
lambda v: string(v, 500)
```

## backend/app/planner_logic.py

### `plan_sessions.lambda@15:94`

- 位置：[backend/app/planner_logic.py:15](../../backend/app/planner_logic.py#L15)
- 輸入：`s`
- 目的：內嵌轉換／驗證／排序回呼；依下列回傳運算式執行，使用外層閉包變數。
- 輸出：(s['starts_at'], s['session_id'])

```python
lambda s: (s["starts_at"], s["session_id"])
```

### `sessions_valid.lambda@35:35`

- 位置：[backend/app/planner_logic.py:35](../../backend/app/planner_logic.py#L35)
- 輸入：`row`
- 目的：內嵌轉換／驗證／排序回呼；依下列回傳運算式執行，使用外層閉包變數。
- 輸出：row['starts_at']

```python
lambda row: row["starts_at"]
```

### `sessions_valid.lambda@53:36`

- 位置：[backend/app/planner_logic.py:53](../../backend/app/planner_logic.py#L53)
- 輸入：`row`
- 目的：內嵌轉換／驗證／排序回呼；依下列回傳運算式執行，使用外層閉包變數。
- 輸出：row['starts_at']

```python
lambda row: row["starts_at"]
```

## backend/app/planner_schedule.py

### `occupied.lambda@112:40`

- 位置：[backend/app/planner_schedule.py:112](../../backend/app/planner_schedule.py#L112)
- 輸入：`e`
- 目的：內嵌轉換／驗證／排序回呼；依下列回傳運算式執行，使用外層閉包變數。
- 輸出：(moment(e['starts_at']), e['event_key'])

```python
lambda e: (moment(e["starts_at"]), e["event_key"])
```

### `calendar.lambda@154:20`

- 位置：[backend/app/planner_schedule.py:154](../../backend/app/planner_schedule.py#L154)
- 輸入：`t`
- 目的：內嵌轉換／驗證／排序回呼；依下列回傳運算式執行，使用外層閉包變數。
- 輸出：(t['due_date'], t['due_time'] is None, t['due_time'] or '', t['task_id'])

```python
lambda t: (t["due_date"], t["due_time"] is None, t["due_time"] or "", t["task_id"])
```

## backend/tests/test_catalog.py

### `test_X02_database_read_failure.fail_reads.lambda@268:27`

- 位置：[backend/tests/test_catalog.py:268](../../backend/tests/test_catalog.py#L268)
- 輸入：`action, *_`
- 目的：內嵌轉換／驗證／排序回呼；依下列回傳運算式執行，使用外層閉包變數。
- 輸出：sqlite3.SQLITE_DENY if action == sqlite3.SQLITE_READ else sqlite3.SQLITE_OK

```python
lambda action, *_: sqlite3.SQLITE_DENY if action == sqlite3.SQLITE_READ else sqlite3.SQLITE_OK
```

## backend/tests/test_planner.py

### `test_B14_sql_read_error_is_500.fail.lambda@562:27`

- 位置：[backend/tests/test_planner.py:562](../../backend/tests/test_planner.py#L562)
- 輸入：`action, *_`
- 目的：內嵌轉換／驗證／排序回呼；依下列回傳運算式執行，使用外層閉包變數。
- 輸出：sqlite3.SQLITE_DENY if action == sqlite3.SQLITE_READ else sqlite3.SQLITE_OK

```python
lambda action, *_: sqlite3.SQLITE_DENY if action == sqlite3.SQLITE_READ else sqlite3.SQLITE_OK
```

## frontend/src/App.jsx

### `useState callback@41:41`

- 位置：[frontend/src/App.jsx:41](../../frontend/src/App.jsx#L41)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：惰性初始化狀態。
- 輸出：初始狀態值。

```jsx
loadStored("nutn-tasks-v2", initialTasks)
```

### `useState callback@44:59`

- 位置：[frontend/src/App.jsx:44](../../frontend/src/App.jsx#L44)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：惰性初始化狀態。
- 輸出：初始狀態值。

```jsx
loadStored("nutn-events-v1", initialEvents)
```

### `useState callback@47:57`

- 位置：[frontend/src/App.jsx:47](../../frontend/src/App.jsx#L47)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：惰性初始化狀態。
- 輸出：初始狀態值。

```jsx
loadStored("nutn-study-v1", initialStudyPlan)
```

### `useState callback@50:63`

- 位置：[frontend/src/App.jsx:50](../../frontend/src/App.jsx#L50)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：惰性初始化狀態。
- 輸出：初始狀態值。

```jsx
loadStored("nutn-courses-v1", [])
```

### `useEffect callback@56:16`

- 位置：[frontend/src/App.jsx:56](../../frontend/src/App.jsx#L56)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：同步外部狀態（localStorage 或 DOM 事件）；依所在檔案區分。
- 輸出：undefined 或清理函式（卸載／依賴改變時解除事件）。

```jsx
{
    localStorage.setItem("nutn-tasks-v2", JSON.stringify(tasks));
  }
```

### `useEffect callback@59:16`

- 位置：[frontend/src/App.jsx:59](../../frontend/src/App.jsx#L59)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：同步外部狀態（localStorage 或 DOM 事件）；依所在檔案區分。
- 輸出：undefined 或清理函式（卸載／依賴改變時解除事件）。

```jsx
{
    localStorage.setItem("nutn-events-v1", JSON.stringify(personalEvents));
  }
```

### `useEffect callback@62:16`

- 位置：[frontend/src/App.jsx:62](../../frontend/src/App.jsx#L62)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：同步外部狀態（localStorage 或 DOM 事件）；依所在檔案區分。
- 輸出：undefined 或清理函式（卸載／依賴改變時解除事件）。

```jsx
{
    localStorage.setItem("nutn-study-v1", JSON.stringify(studySessions));
  }
```

### `useEffect callback@65:16`

- 位置：[frontend/src/App.jsx:65](../../frontend/src/App.jsx#L65)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：同步外部狀態（localStorage 或 DOM 事件）；依所在檔案區分。
- 輸出：undefined 或清理函式（卸載／依賴改變時解除事件）。

```jsx
{
    localStorage.setItem("nutn-courses-v1", JSON.stringify(plannedCourseIds));
  }
```

### `setPersonalEvents callback@71:35`

- 位置：[frontend/src/App.jsx:71](../../frontend/src/App.jsx#L71)
- 輸入：`current`
- 目的：根據上一個狀態計算下一個狀態。
- 輸出：新的 state 值。

```jsx
current.some((event) => event.id === item.id)
          ? current.map((event) => (event.id === item.id ? item : event))
          : [...current, item]
```

### `current.some callback@72:30`

- 位置：[frontend/src/App.jsx:72](../../frontend/src/App.jsx#L72)
- 輸入：`event`
- 目的：檢查元素是否符合條件。
- 輸出：條件判斷值；find 取首個符合元素，some/every 彙總為 boolean。

```jsx
event.id === item.id
```

### `current.map callback@73:33`

- 位置：[frontend/src/App.jsx:73](../../frontend/src/App.jsx#L73)
- 輸入：`event`
- 目的：逐項轉換資料或產生 JSX。
- 輸出：每個元素對應的新資料／JSX，map 收集為陣列。

```jsx
(event.id === item.id ? item : event)
```

### `setTasks callback@77:26`

- 位置：[frontend/src/App.jsx:77](../../frontend/src/App.jsx#L77)
- 輸入：`current`
- 目的：根據上一個狀態計算下一個狀態。
- 輸出：新的 state 值。

```jsx
current.some((task) => task.id === item.id)
          ? current.map((task) =>
              task.id === item.id
                ? { ...item, completed: task.completed }
                : task,
            )
          : [...current, { ...item, completed: false }]
```

### `current.some callback@78:29`

- 位置：[frontend/src/App.jsx:78](../../frontend/src/App.jsx#L78)
- 輸入：`task`
- 目的：檢查元素是否符合條件。
- 輸出：條件判斷值；find 取首個符合元素，some/every 彙總為 boolean。

```jsx
task.id === item.id
```

### `current.map callback@79:32`

- 位置：[frontend/src/App.jsx:79](../../frontend/src/App.jsx#L79)
- 輸入：`task`
- 目的：逐項轉換資料或產生 JSX。
- 輸出：每個元素對應的新資料／JSX，map 收集為陣列。

```jsx
task.id === item.id
                ? { ...item, completed: task.completed }
                : task
```

### `setPersonalEvents callback@92:35`

- 位置：[frontend/src/App.jsx:92](../../frontend/src/App.jsx#L92)
- 輸入：`current`
- 目的：根據上一個狀態計算下一個狀態。
- 輸出：新的 state 值。

```jsx
current.filter((event) => event.id !== item.id)
```

### `current.filter callback@93:32`

- 位置：[frontend/src/App.jsx:93](../../frontend/src/App.jsx#L93)
- 輸入：`event`
- 目的：以條件篩選陣列。
- 輸出：truthy／falsy 判斷值，決定是否保留元素。

```jsx
event.id !== item.id
```

### `current.filter callback@95:54`

- 位置：[frontend/src/App.jsx:95](../../frontend/src/App.jsx#L95)
- 輸入：`task`
- 目的：以條件篩選陣列。
- 輸出：truthy／falsy 判斷值，決定是否保留元素。

```jsx
task.id !== item.id
```

### `setTasks callback@95:29`

- 位置：[frontend/src/App.jsx:95](../../frontend/src/App.jsx#L95)
- 輸入：`current`
- 目的：根據上一個狀態計算下一個狀態。
- 輸出：新的 state 值。

```jsx
current.filter((task) => task.id !== item.id)
```

### `setPlannedCourseIds callback@100:35`

- 位置：[frontend/src/App.jsx:100](../../frontend/src/App.jsx#L100)
- 輸入：`current`
- 目的：根據上一個狀態計算下一個狀態。
- 輸出：新的 state 值。

```jsx
current.includes(courseId)
        ? current.filter((id) => id !== courseId)
        : [...current, courseId]
```

### `current.filter callback@102:31`

- 位置：[frontend/src/App.jsx:102](../../frontend/src/App.jsx#L102)
- 輸入：`id`
- 目的：以條件篩選陣列。
- 輸出：truthy／falsy 判斷值，決定是否保留元素。

```jsx
id !== courseId
```

### `onClick callback@114:23`

- 位置：[frontend/src/App.jsx:114](../../frontend/src/App.jsx#L114)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：畫面事件／父層回呼：onClick；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
setActivePage("dashboard")
```

### `onClick callback@123:25`

- 位置：[frontend/src/App.jsx:123](../../frontend/src/App.jsx#L123)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：畫面事件／父層回呼：onClick；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
setMapDialog({ campus: "fucheng" })
```

### `onClick callback@131:25`

- 位置：[frontend/src/App.jsx:131](../../frontend/src/App.jsx#L131)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：畫面事件／父層回呼：onClick；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
setDialog({ kind: "task" })
```

### `onToggleTask callback@146:36`

- 位置：[frontend/src/App.jsx:146](../../frontend/src/App.jsx#L146)
- 輸入：`taskId`
- 目的：畫面事件／父層回呼：onToggleTask；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
setTasks((current) =>
                current.map((task) =>
                  task.id === taskId
                    ? { ...task, completed: !task.completed }
                    : task,
                ),
              )
```

### `setTasks callback@147:34`

- 位置：[frontend/src/App.jsx:147](../../frontend/src/App.jsx#L147)
- 輸入：`current`
- 目的：根據上一個狀態計算下一個狀態。
- 輸出：新的 state 值。

```jsx
current.map((task) =>
                  task.id === taskId
                    ? { ...task, completed: !task.completed }
                    : task,
                )
```

### `current.map callback@148:36`

- 位置：[frontend/src/App.jsx:148](../../frontend/src/App.jsx#L148)
- 輸入：`task`
- 目的：逐項轉換資料或產生 JSX。
- 輸出：每個元素對應的新資料／JSX，map 收集為陣列。

```jsx
task.id === taskId
                    ? { ...task, completed: !task.completed }
                    : task
```

### `onEditTask callback@155:32`

- 位置：[frontend/src/App.jsx:155](../../frontend/src/App.jsx#L155)
- 輸入：`item`
- 目的：畫面事件／父層回呼：onEditTask；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
setDialog({ kind: "task", initial: item })
```

### `onEditEvent callback@156:33`

- 位置：[frontend/src/App.jsx:156](../../frontend/src/App.jsx#L156)
- 輸入：`item`
- 目的：畫面事件／父層回呼：onEditEvent；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
setDialog({ kind: "event", initial: item })
```

### `onAdd callback@157:27`

- 位置：[frontend/src/App.jsx:157](../../frontend/src/App.jsx#L157)
- 輸入：`kind`
- 目的：畫面事件／父層回呼：onAdd；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
setDialog({ kind })
```

### `onOpenMap callback@158:43`

- 位置：[frontend/src/App.jsx:158](../../frontend/src/App.jsx#L158)
- 輸入：`campus, location`
- 目的：畫面事件／父層回呼：onOpenMap；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
setMapDialog({ campus, location })
```

### `onClose callback@191:23`

- 位置：[frontend/src/App.jsx:191](../../frontend/src/App.jsx#L191)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：畫面事件／父層回呼：onClose；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
setDialog(null)
```

### `onClose callback@200:23`

- 位置：[frontend/src/App.jsx:200](../../frontend/src/App.jsx#L200)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：畫面事件／父層回呼：onClose；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
setMapDialog(null)
```

## frontend/src/components/CampusMapDialog.jsx

### `campusInfo.views.find callback@47:34`

- 位置：[frontend/src/components/CampusMapDialog.jsx:47](../../frontend/src/components/CampusMapDialog.jsx#L47)
- 輸入：`view`
- 目的：檢查元素是否符合條件。
- 輸出：條件判斷值；find 取首個符合元素，some/every 彙總為 boolean。

```jsx
view.id === viewId
```

### `useEffect callback@49:16`

- 位置：[frontend/src/components/CampusMapDialog.jsx:49](../../frontend/src/components/CampusMapDialog.jsx#L49)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：同步外部狀態（localStorage 或 DOM 事件）；依所在檔案區分。
- 輸出：undefined 或清理函式（卸載／依賴改變時解除事件）。

```jsx
{
    function handleKey(event) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }
```

### `cleanup callback@54:15`

- 位置：[frontend/src/components/CampusMapDialog.jsx:54](../../frontend/src/components/CampusMapDialog.jsx#L54)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：移除先前註冊的鍵盤事件，避免重複監聽。
- 輸出：undefined。

```jsx
window.removeEventListener("keydown", handleKey)
```

### `return callback@66:28`

- 位置：[frontend/src/components/CampusMapDialog.jsx:66](../../frontend/src/components/CampusMapDialog.jsx#L66)
- 輸入：`event`
- 目的：內嵌回呼；使用參數及所在元件／函式的閉包資料。
- 輸出：依下方運算式回傳；若為區塊且無 return，回傳 undefined。

```jsx
{
        if (event.target === event.currentTarget) onClose();
      }
```

### `.map callback@96:52`

- 位置：[frontend/src/components/CampusMapDialog.jsx:96](../../frontend/src/components/CampusMapDialog.jsx#L96)
- 輸入：`[id, info]`
- 目的：逐項轉換資料或產生 JSX。
- 輸出：每個元素對應的新資料／JSX，map 收集為陣列。

```jsx
(
              <button
                key={id}
                type="button"
                className={campus === id ? "selected" : ""}
                onClick={() => chooseCampus(id)}
              >
                {info.label}
              </button>
            )
```

### `onClick callback@101:29`

- 位置：[frontend/src/components/CampusMapDialog.jsx:101](../../frontend/src/components/CampusMapDialog.jsx#L101)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：畫面事件／父層回呼：onClick；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
chooseCampus(id)
```

### `onClick callback@111:27`

- 位置：[frontend/src/components/CampusMapDialog.jsx:111](../../frontend/src/components/CampusMapDialog.jsx#L111)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：畫面事件／父層回呼：onClick；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
setZoom((value) => Math.max(1, value - 0.25))
```

### `setZoom callback@111:46`

- 位置：[frontend/src/components/CampusMapDialog.jsx:111](../../frontend/src/components/CampusMapDialog.jsx#L111)
- 輸入：`value`
- 目的：根據上一個狀態計算下一個狀態。
- 輸出：新的 state 值。

```jsx
Math.max(1, value - 0.25)
```

### `onClick callback@121:27`

- 位置：[frontend/src/components/CampusMapDialog.jsx:121](../../frontend/src/components/CampusMapDialog.jsx#L121)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：畫面事件／父層回呼：onClick；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
setZoom((value) => Math.min(2.5, value + 0.25))
```

### `setZoom callback@121:46`

- 位置：[frontend/src/components/CampusMapDialog.jsx:121](../../frontend/src/components/CampusMapDialog.jsx#L121)
- 輸入：`value`
- 目的：根據上一個狀態計算下一個狀態。
- 輸出：新的 state 值。

```jsx
Math.min(2.5, value + 0.25)
```

### `campusInfo.views.map callback@131:42`

- 位置：[frontend/src/components/CampusMapDialog.jsx:131](../../frontend/src/components/CampusMapDialog.jsx#L131)
- 輸入：`view`
- 目的：逐項轉換資料或產生 JSX。
- 輸出：每個元素對應的新資料／JSX，map 收集為陣列。

```jsx
(
              <button
                type="button"
                key={view.id}
                className={selectedView.id === view.id ? "active" : ""}
                onClick={() => {
                  setViewId(view.id);
                  setZoom(1);
                }}
              >
                {view.label}
              </button>
            )
```

### `onClick callback@136:29`

- 位置：[frontend/src/components/CampusMapDialog.jsx:136](../../frontend/src/components/CampusMapDialog.jsx#L136)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：畫面事件／父層回呼：onClick；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
{
                  setViewId(view.id);
                  setZoom(1);
                }
```

## frontend/src/components/CoursePlanner.jsx

### `courses.filter callback@6:44`

- 位置：[frontend/src/components/CoursePlanner.jsx:6](../../frontend/src/components/CoursePlanner.jsx#L6)
- 輸入：`course`
- 目的：以條件篩選陣列。
- 輸出：truthy／falsy 判斷值，決定是否保留元素。

```jsx
course.status === "inProgress"
```

### `courses.filter callback@7:45`

- 位置：[frontend/src/components/CoursePlanner.jsx:7](../../frontend/src/components/CoursePlanner.jsx#L7)
- 輸入：`course`
- 目的：以條件篩選陣列。
- 輸出：truthy／falsy 判斷值，決定是否保留元素。

```jsx
course.status === "completed"
```

### `courses.filter callback@8:46`

- 位置：[frontend/src/components/CoursePlanner.jsx:8](../../frontend/src/components/CoursePlanner.jsx#L8)
- 輸入：`course`
- 目的：以條件篩選陣列。
- 輸出：truthy／falsy 判斷值，決定是否保留元素。

```jsx
course.status === "available"
```

### `candidates.filter callback@9:46`

- 位置：[frontend/src/components/CoursePlanner.jsx:9](../../frontend/src/components/CoursePlanner.jsx#L9)
- 輸入：`course`
- 目的：以條件篩選陣列。
- 輸出：truthy／falsy 判斷值，決定是否保留元素。

```jsx
plannedCourseIds.includes(course.id)
```

### `planned.reduce callback@13:19`

- 位置：[frontend/src/components/CoursePlanner.jsx:13](../../frontend/src/components/CoursePlanner.jsx#L13)
- 輸入：`sum, course`
- 目的：逐項累加時數／學分等值。
- 輸出：新的累加值。

```jsx
sum + course.credits
```

### `enrolled.reduce callback@33:42`

- 位置：[frontend/src/components/CoursePlanner.jsx:33](../../frontend/src/components/CoursePlanner.jsx#L33)
- 輸入：`sum, item`
- 目的：逐項累加時數／學分等值。
- 輸出：新的累加值。

```jsx
sum + item.credits
```

### `candidates.map callback@55:40`

- 位置：[frontend/src/components/CoursePlanner.jsx:55](../../frontend/src/components/CoursePlanner.jsx#L55)
- 輸入：`course`
- 目的：逐項轉換資料或產生 JSX。
- 輸出：每個元素對應的新資料／JSX，map 收集為陣列。

```jsx
(
                <article className="course-row" key={course.id}>
                  <div className="course-icon">
                    <Icon name="book" size={20} />
                  </div>
                  <div className="course-main">
                    <div>
                      <h3>{course.name}</h3>
                      <span
                        className={`course-type ${course.type === "必修" ? "required" : ""}`}
                      >
                        {course.type}
                      </span>
                    </div>
                    <p>
                      {course.code}・{course.credits} 學分
                    </p>
                    <small>
                      先修：{course.prerequisite || "無"}
                      {course.prerequisite === "資料結構" && "（修習中）"}
                    </small>
                  </div>
                  <button
                    type="button"
                    className={
                      plannedCourseIds.includes(course.id)
                        ? "secondary-button small"
                        : "primary-button small"
                    }
                    onClick={() => onToggleCourse(course.id)}
                  >
                    {plannedCourseIds.includes(course.id)
                      ? "移出規劃"
                      : "加入規劃"}
                  </button>
                </article>
              )
```

### `onClick callback@84:33`

- 位置：[frontend/src/components/CoursePlanner.jsx:84](../../frontend/src/components/CoursePlanner.jsx#L84)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：畫面事件／父層回呼：onClick；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
onToggleCourse(course.id)
```

### `completed.map callback@100:39`

- 位置：[frontend/src/components/CoursePlanner.jsx:100](../../frontend/src/components/CoursePlanner.jsx#L100)
- 輸入：`course`
- 目的：逐項轉換資料或產生 JSX。
- 輸出：每個元素對應的新資料／JSX，map 收集為陣列。

```jsx
(
                <div key={course.id}>
                  <strong>{course.name}</strong>
                  <span>
                    {course.code}・{course.credits} 學分
                  </span>
                </div>
              )
```

### `planned.map callback@122:39`

- 位置：[frontend/src/components/CoursePlanner.jsx:122](../../frontend/src/components/CoursePlanner.jsx#L122)
- 輸入：`course`
- 目的：逐項轉換資料或產生 JSX。
- 輸出：每個元素對應的新資料／JSX，map 收集為陣列。

```jsx
(
                  <div key={course.id}>
                    <div>
                      <strong>{course.name}</strong>
                      <span>
                        {course.type}・{course.credits} 學分
                      </span>
                    </div>
                    <button
                      className="icon-button"
                      type="button"
                      onClick={() => onToggleCourse(course.id)}
                      aria-label={`移除${course.name}`}
                    >
                      <Icon name="close" size={17} />
                    </button>
                  </div>
                )
```

### `onClick callback@133:35`

- 位置：[frontend/src/components/CoursePlanner.jsx:133](../../frontend/src/components/CoursePlanner.jsx#L133)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：畫面事件／父層回呼：onClick；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
onToggleCourse(course.id)
```

## frontend/src/components/Dashboard.jsx

### `Array.from callback@14:53`

- 位置：[frontend/src/components/Dashboard.jsx:14](../../frontend/src/components/Dashboard.jsx#L14)
- 輸入：`_, index`
- 目的：內嵌回呼；使用參數及所在元件／函式的閉包資料。
- 輸出：依下方運算式回傳；若為區塊且無 return，回傳 undefined。

```jsx
index + 8
```

### `return callback@38:21`

- 位置：[frontend/src/components/Dashboard.jsx:38](../../frontend/src/components/Dashboard.jsx#L38)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：內嵌回呼；使用參數及所在元件／函式的閉包資料。
- 輸出：依下方運算式回傳；若為區塊且無 return，回傳 undefined。

```jsx
onEditEvent(event)
```

### `return callback@50:21`

- 位置：[frontend/src/components/Dashboard.jsx:50](../../frontend/src/components/Dashboard.jsx#L50)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：內嵌回呼；使用參數及所在元件／函式的閉包資料。
- 輸出：依下方運算式回傳；若為區塊且無 return，回傳 undefined。

```jsx
onNavigate("study")
```

### `return callback@61:19`

- 位置：[frontend/src/components/Dashboard.jsx:61](../../frontend/src/components/Dashboard.jsx#L61)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：內嵌回呼；使用參數及所在元件／函式的閉包資料。
- 輸出：依下方運算式回傳；若為區塊且無 return，回傳 undefined。

```jsx
onOpenMap(event.campus, event.location)
```

### `dates.map callback@82:25`

- 位置：[frontend/src/components/Dashboard.jsx:82](../../frontend/src/components/Dashboard.jsx#L82)
- 輸入：`date`
- 目的：逐項轉換資料或產生 JSX。
- 輸出：每個元素對應的新資料／JSX，map 收集為陣列。

```jsx
(
        <button
          type="button"
          key={date}
          className={`calendar-day-head ${date === selectedDate ? "selected" : ""}`}
          onClick={() => onSelectDate(date)}
        >
          <span>
            {parseDate(date).getMonth() + 1}/{parseDate(date).getDate()}
          </span>
          <strong>{weekdayLabel(date)}</strong>
        </button>
      )
```

### `onClick callback@87:23`

- 位置：[frontend/src/components/Dashboard.jsx:87](../../frontend/src/components/Dashboard.jsx#L87)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：畫面事件／父層回呼：onClick；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
onSelectDate(date)
```

### `HOURS.map callback@96:27`

- 位置：[frontend/src/components/Dashboard.jsx:96](../../frontend/src/components/Dashboard.jsx#L96)
- 輸入：`hour`
- 目的：逐項轉換資料或產生 JSX。
- 輸出：每個元素對應的新資料／JSX，map 收集為陣列。

```jsx
(
          <span key={hour}>{String(hour).padStart(2, "0")}:00</span>
        )
```

### `dates.map callback@100:25`

- 位置：[frontend/src/components/Dashboard.jsx:100](../../frontend/src/components/Dashboard.jsx#L100)
- 輸入：`date`
- 目的：逐項轉換資料或產生 JSX。
- 輸出：每個元素對應的新資料／JSX，map 收集為陣列。

```jsx
(
        <div
          className={`calendar-day ${date === selectedDate ? "selected" : ""}`}
          key={date}
        >
          {eventsOnDate(date, weeklyClasses, personalEvents, studySessions).map(
            (event) => (
              <CalendarEvent
                key={event.id}
                event={event}
                onEditEvent={onEditEvent}
                onOpenMap={onOpenMap}
                onNavigate={onNavigate}
              />
            ),
          )}
        </div>
      )
```

### `.map callback@106:21`

- 位置：[frontend/src/components/Dashboard.jsx:106](../../frontend/src/components/Dashboard.jsx#L106)
- 輸入：`event`
- 目的：逐項轉換資料或產生 JSX。
- 輸出：每個元素對應的新資料／JSX，map 收集為陣列。

```jsx
(
              <CalendarEvent
                key={event.id}
                event={event}
                onEditEvent={onEditEvent}
                onOpenMap={onOpenMap}
                onNavigate={onNavigate}
              />
            )
```

### `events.map callback@148:31`

- 位置：[frontend/src/components/Dashboard.jsx:148](../../frontend/src/components/Dashboard.jsx#L148)
- 輸入：`event`
- 目的：逐項轉換資料或產生 JSX。
- 輸出：每個元素對應的新資料／JSX，map 收集為陣列。

```jsx
{
            const content = (
              <>
                <div className="timeline-time">
                  <strong>{event.start}</strong>
                  <span>{event.end}</span>
                </div>
                <span className={`timeline-dot tone-${event.tone || "blue"}`} />
                <div
                  className={`timeline-content tone-${event.tone || "blue"}`}
                >
                  <strong>{event.title}</strong>
                  <span>{event.location || "自行安排"}</span>
                  <em>
                    {event.kind === "class"
                      ? "課程"
                      : event.kind === "study"
                        ? "複習"
                        : "個人"}
                  </em>
                </div>
              </>
            );
            return (
              <button
                type="button"
                className="timeline-row"
                key={event.id}
                onClick={() =>
                  event.kind === "study"
                    ? onNavigate("study")
                    : event.kind === "class"
                      ? onOpenMap(event.campus, event.location)
                      : onEditEvent(event)
                }
                aria-label={
                  event.kind === "class"
                    ? `查看${event.title}上課地點：${event.location}`
                    : undefined
                }
              >
                {content}
              </button>
            );
          }
```

### `return callback@176:29`

- 位置：[frontend/src/components/Dashboard.jsx:176](../../frontend/src/components/Dashboard.jsx#L176)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：內嵌回呼；使用參數及所在元件／函式的閉包資料。
- 輸出：依下方運算式回傳；若為區塊且無 return，回傳 undefined。

```jsx
event.kind === "study"
                    ? onNavigate("study")
                    : event.kind === "class"
                      ? onOpenMap(event.campus, event.location)
                      : onEditEvent(event)
```

### `Array.from callback@218:54`

- 位置：[frontend/src/components/Dashboard.jsx:218](../../frontend/src/components/Dashboard.jsx#L218)
- 輸入：`_, index`
- 目的：內嵌回呼；使用參數及所在元件／函式的閉包資料。
- 輸出：依下方運算式回傳；若為區塊且無 return，回傳 undefined。

```jsx
addDays(start, index)
```

### `.filter callback@220:20`

- 位置：[frontend/src/components/Dashboard.jsx:220](../../frontend/src/components/Dashboard.jsx#L220)
- 輸入：`item`
- 目的：以條件篩選陣列。
- 輸出：truthy／falsy 判斷值，決定是否保留元素。

```jsx
item.date === selectedDate
```

### `.sort callback@221:18`

- 位置：[frontend/src/components/Dashboard.jsx:221](../../frontend/src/components/Dashboard.jsx#L221)
- 輸入：`a, b`
- 目的：比較兩元素排序順序。
- 輸出：負數／0／正數。

```jsx
a.time.localeCompare(b.time)
```

### `todayTasks.filter callback@222:51`

- 位置：[frontend/src/components/Dashboard.jsx:222](../../frontend/src/components/Dashboard.jsx#L222)
- 輸入：`item`
- 目的：以條件篩選陣列。
- 輸出：truthy／falsy 判斷值，決定是否保留元素。

```jsx
item.completed
```

### `.filter callback@225:14`

- 位置：[frontend/src/components/Dashboard.jsx:225](../../frontend/src/components/Dashboard.jsx#L225)
- 輸入：`item`
- 目的：以條件篩選陣列。
- 輸出：truthy／falsy 判斷值，決定是否保留元素。

```jsx
!item.completed &&
        item.date >= selectedDate &&
        ["作業", "報告", "考試"].includes(item.type)
```

### `.sort callback@230:18`

- 位置：[frontend/src/components/Dashboard.jsx:230](../../frontend/src/components/Dashboard.jsx#L230)
- 輸入：`a, b`
- 目的：比較兩元素排序順序。
- 輸出：負數／0／正數。

```jsx
`${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`)
```

### `studySessions.filter callback@233:12`

- 位置：[frontend/src/components/Dashboard.jsx:233](../../frontend/src/components/Dashboard.jsx#L233)
- 輸入：`item`
- 目的：以條件篩選陣列。
- 輸出：truthy／falsy 判斷值，決定是否保留元素。

```jsx
item.date >= start && item.date <= dates[6]
```

### `onClick callback@253:25`

- 位置：[frontend/src/components/Dashboard.jsx:253](../../frontend/src/components/Dashboard.jsx#L253)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：畫面事件／父層回呼：onClick；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
onOpenMap("fucheng")
```

### `onClick callback@261:25`

- 位置：[frontend/src/components/Dashboard.jsx:261](../../frontend/src/components/Dashboard.jsx#L261)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：畫面事件／父層回呼：onClick；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
onAdd("task")
```

### `onClick callback@276:31`

- 位置：[frontend/src/components/Dashboard.jsx:276](../../frontend/src/components/Dashboard.jsx#L276)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：畫面事件／父層回呼：onClick；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
onSelectDate(addDays(selectedDate, -7))
```

### `onClick callback@284:31`

- 位置：[frontend/src/components/Dashboard.jsx:284](../../frontend/src/components/Dashboard.jsx#L284)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：畫面事件／父層回呼：onClick；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
onSelectDate(addDays(selectedDate, 7))
```

### `onClick callback@298:29`

- 位置：[frontend/src/components/Dashboard.jsx:298](../../frontend/src/components/Dashboard.jsx#L298)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：畫面事件／父層回呼：onClick；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
setCalendarMode("week")
```

### `onClick callback@305:29`

- 位置：[frontend/src/components/Dashboard.jsx:305](../../frontend/src/components/Dashboard.jsx#L305)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：畫面事件／父層回呼：onClick；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
setCalendarMode("day")
```

### `dates.map callback@312:31`

- 位置：[frontend/src/components/Dashboard.jsx:312](../../frontend/src/components/Dashboard.jsx#L312)
- 輸入：`date`
- 目的：逐項轉換資料或產生 JSX。
- 輸出：每個元素對應的新資料／JSX，map 收集為陣列。

```jsx
(
              <button
                type="button"
                className={date === selectedDate ? "selected" : ""}
                key={date}
                onClick={() => onSelectDate(date)}
              >
                <span>{weekdayLabel(date)}</span>
                <strong>
                  {parseDate(date).getMonth() + 1}/{parseDate(date).getDate()}
                </strong>
              </button>
            )
```

### `onClick callback@317:29`

- 位置：[frontend/src/components/Dashboard.jsx:317](../../frontend/src/components/Dashboard.jsx#L317)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：畫面事件／父層回呼：onClick；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
onSelectDate(date)
```

### `todayTasks.map callback@374:40`

- 位置：[frontend/src/components/Dashboard.jsx:374](../../frontend/src/components/Dashboard.jsx#L374)
- 輸入：`task`
- 目的：逐項轉換資料或產生 JSX。
- 輸出：每個元素對應的新資料／JSX，map 收集為陣列。

```jsx
(
                  <li key={task.id}>
                    <label className="task-check">
                      <input
                        type="checkbox"
                        checked={task.completed}
                        onChange={() => onToggleTask(task.id)}
                      />
                      <span className="custom-check">
                        <Icon name="check" size={13} />
                      </span>
                      <span className={task.completed ? "completed" : ""}>
                        {task.title}
                      </span>
                    </label>
                    <span className="task-time">{task.time}</span>
                    <button
                      type="button"
                      className="row-edit"
                      onClick={() => onEditTask(task)}
                      aria-label={`編輯${task.title}`}
                    >
                      <Icon name="edit" size={16} />
                    </button>
                  </li>
                )
```

### `onChange callback@380:38`

- 位置：[frontend/src/components/Dashboard.jsx:380](../../frontend/src/components/Dashboard.jsx#L380)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：畫面事件／父層回呼：onChange；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
onToggleTask(task.id)
```

### `onClick callback@393:35`

- 位置：[frontend/src/components/Dashboard.jsx:393](../../frontend/src/components/Dashboard.jsx#L393)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：畫面事件／父層回呼：onClick；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
onEditTask(task)
```

### `onClick callback@404:51`

- 位置：[frontend/src/components/Dashboard.jsx:404](../../frontend/src/components/Dashboard.jsx#L404)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：畫面事件／父層回呼：onClick；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
onAdd("task")
```

### `onClick callback@416:29`

- 位置：[frontend/src/components/Dashboard.jsx:416](../../frontend/src/components/Dashboard.jsx#L416)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：畫面事件／父層回呼：onClick；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
onAdd("task")
```

### `upcoming.map callback@423:38`

- 位置：[frontend/src/components/Dashboard.jsx:423](../../frontend/src/components/Dashboard.jsx#L423)
- 輸入：`task`
- 目的：逐項轉換資料或產生 JSX。
- 輸出：每個元素對應的新資料／JSX，map 收集為陣列。

```jsx
(
                  <li key={task.id}>
                    <span className={`deadline-mark type-${task.type}`}></span>
                    <button type="button" onClick={() => onEditTask(task)}>
                      <strong>{task.title}</strong>
                      <small>{task.course || task.type}</small>
                    </button>
                    <span className="deadline-date">
                      {formatDate(task.date)}
                      <small>{task.type}</small>
                    </span>
                  </li>
                )
```

### `onClick callback@426:55`

- 位置：[frontend/src/components/Dashboard.jsx:426](../../frontend/src/components/Dashboard.jsx#L426)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：畫面事件／父層回呼：onClick；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
onEditTask(task)
```

### `onClick callback@447:23`

- 位置：[frontend/src/components/Dashboard.jsx:447](../../frontend/src/components/Dashboard.jsx#L447)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：畫面事件／父層回呼：onClick；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
onNavigate("study")
```

### `weekSessions.reduce callback@460:56`

- 位置：[frontend/src/components/Dashboard.jsx:460](../../frontend/src/components/Dashboard.jsx#L460)
- 輸入：`sum, item`
- 目的：逐項累加時數／學分等值。
- 輸出：新的累加值。

```jsx
sum + minutes(item.end) - minutes(item.start)
```

### `onClick callback@468:23`

- 位置：[frontend/src/components/Dashboard.jsx:468](../../frontend/src/components/Dashboard.jsx#L468)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：畫面事件／父層回呼：onClick；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
onNavigate("graduation")
```

## frontend/src/components/GraduationProgress.jsx

### `.filter callback@18:22`

- 位置：[frontend/src/components/GraduationProgress.jsx:18](../../frontend/src/components/GraduationProgress.jsx#L18)
- 輸入：`course`
- 目的：以條件篩選陣列。
- 輸出：truthy／falsy 判斷值，決定是否保留元素。

```jsx
plannedCourseIds.includes(course.id)
```

### `.reduce callback@19:27`

- 位置：[frontend/src/components/GraduationProgress.jsx:19](../../frontend/src/components/GraduationProgress.jsx#L19)
- 輸入：`sum, course`
- 目的：逐項累加時數／學分等值。
- 輸出：新的累加值。

```jsx
sum + course.credits
```

### `onClick callback@148:29`

- 位置：[frontend/src/components/GraduationProgress.jsx:148](../../frontend/src/components/GraduationProgress.jsx#L148)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：畫面事件／父層回呼：onClick；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
onToggleCourse("database")
```

### `onClick callback@165:27`

- 位置：[frontend/src/components/GraduationProgress.jsx:165](../../frontend/src/components/GraduationProgress.jsx#L165)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：畫面事件／父層回呼：onClick；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
onNavigate("courses")
```

## frontend/src/components/ItemDialog.jsx

### `useMemo callback@28:8`

- 位置：[frontend/src/components/ItemDialog.jsx:28](../../frontend/src/components/ItemDialog.jsx#L28)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：依依賴計算並快取衝突結果。
- 輸出：衝突事件、null 或短路條件值。

```jsx
kind === "event" &&
      form.date &&
      form.start &&
      form.end &&
      minutes(form.end) > minutes(form.start)
        ? findEventConflict(form, weeklyClasses, personalEvents, initial?.id)
        : null
```

### `useEffect callback@39:16`

- 位置：[frontend/src/components/ItemDialog.jsx:39](../../frontend/src/components/ItemDialog.jsx#L39)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：同步外部狀態（localStorage 或 DOM 事件）；依所在檔案區分。
- 輸出：undefined 或清理函式（卸載／依賴改變時解除事件）。

```jsx
{
    function handleKey(event) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }
```

### `cleanup callback@44:15`

- 位置：[frontend/src/components/ItemDialog.jsx:44](../../frontend/src/components/ItemDialog.jsx#L44)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：移除先前註冊的鍵盤事件，避免重複監聽。
- 輸出：undefined。

```jsx
window.removeEventListener("keydown", handleKey)
```

### `setForm callback@48:23`

- 位置：[frontend/src/components/ItemDialog.jsx:48](../../frontend/src/components/ItemDialog.jsx#L48)
- 輸入：`current`
- 目的：根據上一個狀態計算下一個狀態。
- 輸出：新的 state 值。

```jsx
({ ...current, [field]: value })
```

### `return callback@73:28`

- 位置：[frontend/src/components/ItemDialog.jsx:73](../../frontend/src/components/ItemDialog.jsx#L73)
- 輸入：`event`
- 目的：內嵌回呼；使用參數及所在元件／函式的閉包資料。
- 輸出：依下方運算式回傳；若為區塊且無 return，回傳 undefined。

```jsx
{
        if (event.target === event.currentTarget) onClose();
      }
```

### `onClick callback@101:25`

- 位置：[frontend/src/components/ItemDialog.jsx:101](../../frontend/src/components/ItemDialog.jsx#L101)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：畫面事件／父層回呼：onClick；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
setKind("task")
```

### `onClick callback@109:25`

- 位置：[frontend/src/components/ItemDialog.jsx:109](../../frontend/src/components/ItemDialog.jsx#L109)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：畫面事件／父層回呼：onClick；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
setKind("event")
```

### `onChange callback@123:33`

- 位置：[frontend/src/components/ItemDialog.jsx:123](../../frontend/src/components/ItemDialog.jsx#L123)
- 輸入：`event`
- 目的：畫面事件／父層回呼：onChange；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
update("title", event.target.value)
```

### `onChange callback@136:33`

- 位置：[frontend/src/components/ItemDialog.jsx:136](../../frontend/src/components/ItemDialog.jsx#L136)
- 輸入：`event`
- 目的：畫面事件／父層回呼：onChange；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
update("date", event.target.value)
```

### `onChange callback@147:39`

- 位置：[frontend/src/components/ItemDialog.jsx:147](../../frontend/src/components/ItemDialog.jsx#L147)
- 輸入：`event`
- 目的：畫面事件／父層回呼：onChange；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
update("time", event.target.value)
```

### `onChange callback@154:39`

- 位置：[frontend/src/components/ItemDialog.jsx:154](../../frontend/src/components/ItemDialog.jsx#L154)
- 輸入：`event`
- 目的：畫面事件／父層回呼：onChange；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
update("type", event.target.value)
```

### `onChange callback@168:37`

- 位置：[frontend/src/components/ItemDialog.jsx:168](../../frontend/src/components/ItemDialog.jsx#L168)
- 輸入：`event`
- 目的：畫面事件／父層回呼：onChange；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
update("course", event.target.value)
```

### `onChange callback@183:39`

- 位置：[frontend/src/components/ItemDialog.jsx:183](../../frontend/src/components/ItemDialog.jsx#L183)
- 輸入：`event`
- 目的：畫面事件／父層回呼：onChange；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
update("start", event.target.value)
```

### `onChange callback@193:39`

- 位置：[frontend/src/components/ItemDialog.jsx:193](../../frontend/src/components/ItemDialog.jsx#L193)
- 輸入：`event`
- 目的：畫面事件／父層回呼：onChange；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
update("end", event.target.value)
```

### `onChange callback@201:37`

- 位置：[frontend/src/components/ItemDialog.jsx:201](../../frontend/src/components/ItemDialog.jsx#L201)
- 輸入：`event`
- 目的：畫面事件／父層回呼：onChange；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
update("location", event.target.value)
```

### `onClick callback@223:29`

- 位置：[frontend/src/components/ItemDialog.jsx:223](../../frontend/src/components/ItemDialog.jsx#L223)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：畫面事件／父層回呼：onClick；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
onDelete(initial)
```

## frontend/src/components/Navigation.jsx

### `return callback@17:21`

- 位置：[frontend/src/components/Navigation.jsx:17](../../frontend/src/components/Navigation.jsx#L17)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：內嵌回呼；使用參數及所在元件／函式的閉包資料。
- 輸出：依下方運算式回傳；若為區塊且無 return，回傳 undefined。

```jsx
onNavigate("dashboard")
```

### `pages.map callback@29:27`

- 位置：[frontend/src/components/Navigation.jsx:29](../../frontend/src/components/Navigation.jsx#L29)
- 輸入：`page`
- 目的：逐項轉換資料或產生 JSX。
- 輸出：每個元素對應的新資料／JSX，map 收集為陣列。

```jsx
(
          <button
            key={page.id}
            className={`nav-item ${activePage === page.id ? "active" : ""}`}
            type="button"
            onClick={() => onNavigate(page.id)}
            aria-current={activePage === page.id ? "page" : undefined}
          >
            <Icon name={page.icon} size={21} />
            <span>{page.label}</span>
          </button>
        )
```

### `onClick callback@34:25`

- 位置：[frontend/src/components/Navigation.jsx:34](../../frontend/src/components/Navigation.jsx#L34)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：畫面事件／父層回呼：onClick；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
onNavigate(page.id)
```

### `pages.map callback@54:25`

- 位置：[frontend/src/components/Navigation.jsx:54](../../frontend/src/components/Navigation.jsx#L54)
- 輸入：`page`
- 目的：逐項轉換資料或產生 JSX。
- 輸出：每個元素對應的新資料／JSX，map 收集為陣列。

```jsx
(
        <button
          key={page.id}
          type="button"
          className={activePage === page.id ? "active" : ""}
          onClick={() => onNavigate(page.id)}
          aria-current={activePage === page.id ? "page" : undefined}
        >
          <Icon name={page.icon} size={23} />
          <span>{page.label}</span>
        </button>
      )
```

### `onClick callback@59:23`

- 位置：[frontend/src/components/Navigation.jsx:59](../../frontend/src/components/Navigation.jsx#L59)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：畫面事件／父層回呼：onClick；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
onNavigate(page.id)
```

## frontend/src/components/StudyPlanner.jsx

### `courses.find callback@39:27`

- 位置：[frontend/src/components/StudyPlanner.jsx:39](../../frontend/src/components/StudyPlanner.jsx#L39)
- 輸入：`course`
- 目的：檢查元素是否符合條件。
- 輸出：條件判斷值；find 取首個符合元素，some/every 彙總為 boolean。

```jsx
course.id === courseId
```

### `studySessions.reduce callback@42:19`

- 位置：[frontend/src/components/StudyPlanner.jsx:42](../../frontend/src/components/StudyPlanner.jsx#L42)
- 輸入：`sum, item`
- 目的：逐項累加時數／學分等值。
- 輸出：新的累加值。

```jsx
sum + minutes(item.end) - minutes(item.start)
```

### `.filter callback@49:19`

- 位置：[frontend/src/components/StudyPlanner.jsx:49](../../frontend/src/components/StudyPlanner.jsx#L49)
- 輸入：`item`
- 目的：以條件篩選陣列。
- 輸出：truthy／falsy 判斷值，決定是否保留元素。

```jsx
item.kind !== "study"
```

### `Array.from callback@51:58`

- 位置：[frontend/src/components/StudyPlanner.jsx:51](../../frontend/src/components/StudyPlanner.jsx#L51)
- 輸入：`_, index`
- 目的：內嵌回呼；使用參數及所在元件／函式的閉包資料。
- 輸出：依下方運算式回傳；若為區塊且無 return，回傳 undefined。

```jsx
addDays(firstDay, index)
```

### `weekDates.map callback@55:26`

- 位置：[frontend/src/components/StudyPlanner.jsx:55](../../frontend/src/components/StudyPlanner.jsx#L55)
- 輸入：`date`
- 目的：逐項轉換資料或產生 JSX。
- 輸出：每個元素對應的新資料／JSX，map 收集為陣列。

```jsx
[
      date,
      eventsOnDate(date, weeklyClasses, personalEvents),
    ]
```

### `setAllowedPeriods callback@62:33`

- 位置：[frontend/src/components/StudyPlanner.jsx:62](../../frontend/src/components/StudyPlanner.jsx#L62)
- 輸入：`current`
- 目的：根據上一個狀態計算下一個狀態。
- 輸出：新的 state 值。

```jsx
current.includes(period)
        ? current.filter((item) => item !== period)
        : [...current, period]
```

### `current.filter callback@64:33`

- 位置：[frontend/src/components/StudyPlanner.jsx:64](../../frontend/src/components/StudyPlanner.jsx#L64)
- 輸入：`item`
- 目的：以條件篩選陣列。
- 輸出：truthy／falsy 判斷值，決定是否保留元素。

```jsx
item !== period
```

### `studySessions.filter callback@115:35`

- 位置：[frontend/src/components/StudyPlanner.jsx:115](../../frontend/src/components/StudyPlanner.jsx#L115)
- 輸入：`item`
- 目的：以條件篩選陣列。
- 輸出：truthy／falsy 判斷值，決定是否保留元素。

```jsx
item.id !== session.id
```

### `occupied.find callback@117:43`

- 位置：[frontend/src/components/StudyPlanner.jsx:117](../../frontend/src/components/StudyPlanner.jsx#L117)
- 輸入：`item`
- 目的：檢查元素是否符合條件。
- 輸出：條件判斷值；find 取首個符合元素，some/every 彙總為 boolean。

```jsx
overlaps(draft, item)
```

### `studySessions.map callback@121:32`

- 位置：[frontend/src/components/StudyPlanner.jsx:121](../../frontend/src/components/StudyPlanner.jsx#L121)
- 輸入：`item`
- 目的：逐項轉換資料或產生 JSX。
- 輸出：每個元素對應的新資料／JSX，map 收集為陣列。

```jsx
item.id === session.id ? { ...item, ...draft } : item
```

### `studySessions.filter callback@130:50`

- 位置：[frontend/src/components/StudyPlanner.jsx:130](../../frontend/src/components/StudyPlanner.jsx#L130)
- 輸入：`item`
- 目的：以條件篩選陣列。
- 輸出：truthy／falsy 判斷值，決定是否保留元素。

```jsx
item.id !== sessionId
```

### `onClick callback@147:23`

- 位置：[frontend/src/components/StudyPlanner.jsx:147](../../frontend/src/components/StudyPlanner.jsx#L147)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：畫面事件／父層回呼：onClick；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
document.getElementById("study-course")?.focus()
```

### `onChange callback@165:37`

- 位置：[frontend/src/components/StudyPlanner.jsx:165](../../frontend/src/components/StudyPlanner.jsx#L165)
- 輸入：`event`
- 目的：畫面事件／父層回呼：onChange；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
setCourseId(event.target.value)
```

### `.filter callback@168:38`

- 位置：[frontend/src/components/StudyPlanner.jsx:168](../../frontend/src/components/StudyPlanner.jsx#L168)
- 輸入：`course`
- 目的：以條件篩選陣列。
- 輸出：truthy／falsy 判斷值，決定是否保留元素。

```jsx
["inProgress", "completed"].includes(course.status)
```

### `.map callback@171:35`

- 位置：[frontend/src/components/StudyPlanner.jsx:171](../../frontend/src/components/StudyPlanner.jsx#L171)
- 輸入：`course`
- 目的：逐項轉換資料或產生 JSX。
- 輸出：每個元素對應的新資料／JSX，map 收集為陣列。

```jsx
(
                      <option key={course.id} value={course.id}>
                        {course.name}（{course.code}）
                      </option>
                    )
```

### `onChange callback@184:37`

- 位置：[frontend/src/components/StudyPlanner.jsx:184](../../frontend/src/components/StudyPlanner.jsx#L184)
- 輸入：`event`
- 目的：畫面事件／父層回呼：onChange；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
setExamDate(event.target.value)
```

### `onChange callback@197:41`

- 位置：[frontend/src/components/StudyPlanner.jsx:197](../../frontend/src/components/StudyPlanner.jsx#L197)
- 輸入：`event`
- 目的：畫面事件／父層回呼：onChange；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
setHours(event.target.value)
```

### `onChange callback@206:39`

- 位置：[frontend/src/components/StudyPlanner.jsx:206](../../frontend/src/components/StudyPlanner.jsx#L206)
- 輸入：`event`
- 目的：畫面事件／父層回呼：onChange；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
setSessionHours(Number(event.target.value))
```

### `periodOptions.map callback@218:45`

- 位置：[frontend/src/components/StudyPlanner.jsx:218](../../frontend/src/components/StudyPlanner.jsx#L218)
- 輸入：`period`
- 目的：逐項轉換資料或產生 JSX。
- 輸出：每個元素對應的新資料／JSX，map 收集為陣列。

```jsx
(
                  <label key={period.id}>
                    <input
                      type="checkbox"
                      checked={allowedPeriods.includes(period.id)}
                      onChange={() => togglePeriod(period.id)}
                    />
                    <span>
                      {period.label}{" "}
                      <small>
                        ({period.start}–{period.end})
                      </small>
                    </span>
                  </label>
                )
```

### `onChange callback@223:36`

- 位置：[frontend/src/components/StudyPlanner.jsx:223](../../frontend/src/components/StudyPlanner.jsx#L223)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：畫面事件／父層回呼：onChange；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
togglePeriod(period.id)
```

### `weekDates.map callback@248:37`

- 位置：[frontend/src/components/StudyPlanner.jsx:248](../../frontend/src/components/StudyPlanner.jsx#L248)
- 輸入：`date`
- 目的：逐項轉換資料或產生 JSX。
- 輸出：每個元素對應的新資料／JSX，map 收集為陣列。

```jsx
(
                <div
                  className={`availability-week-day${date === DEMO_DATE ? " is-today" : ""}${date < DEMO_DATE ? " is-past" : ""}`}
                  key={date}
                >
                  <strong>{weekdayLabel(date)}</strong>
                  <small>{date.slice(5).replace("-", "/")}</small>
                </div>
              )
```

### `periodOptions.map callback@257:43`

- 位置：[frontend/src/components/StudyPlanner.jsx:257](../../frontend/src/components/StudyPlanner.jsx#L257)
- 輸入：`period`
- 目的：逐項轉換資料或產生 JSX。
- 輸出：每個元素對應的新資料／JSX，map 收集為陣列。

```jsx
(
                <React.Fragment key={period.id}>
                  <div className="availability-week-period">
                    <strong>{period.label}</strong>
                    <small>{period.start}</small>
                  </div>
                  {weekDates.map((date) => {
                    const occupied = weekEvents[date].filter((item) =>
                      overlaps(
                        { date, start: period.start, end: period.end },
                        item,
                      ),
                    );
                    return (
                      <div
                        className={`availability-slot${date < DEMO_DATE ? " is-past" : ""}`}
                        key={`${period.id}-${date}`}
                        aria-label={`${formatDate(date)}${period.label}：${occupied.length ? occupied.map((item) => `${item.title} ${item.start} 至 ${item.end}`).join("、") : date < DEMO_DATE ? "已過" : "無固定行程"}`}
                      >
                        {occupied.length ? (
                          occupied.map((item) => (
                            <span
                              className={`availability-event tone-${item.tone || "blue"}`}
                              key={item.id}
                              title={`${item.title} ${item.start}–${item.end}`}
                            >
                              <strong>{item.title}</strong>
                              <small>{item.start}</small>
                            </span>
                          ))
                        ) : (
                          <span className="availability-free">
                            {date < DEMO_DATE ? "已過" : "無固定行程"}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </React.Fragment>
              )
```

### `weekDates.map callback@263:41`

- 位置：[frontend/src/components/StudyPlanner.jsx:263](../../frontend/src/components/StudyPlanner.jsx#L263)
- 輸入：`date`
- 目的：逐項轉換資料或產生 JSX。
- 輸出：每個元素對應的新資料／JSX，map 收集為陣列。

```jsx
{
                    const occupied = weekEvents[date].filter((item) =>
                      overlaps(
                        { date, start: period.start, end: period.end },
                        item,
                      ),
                    );
                    return (
                      <div
                        className={`availability-slot${date < DEMO_DATE ? " is-past" : ""}`}
                        key={`${period.id}-${date}`}
                        aria-label={`${formatDate(date)}${period.label}：${occupied.length ? occupied.map((item) => `${item.title} ${item.start} 至 ${item.end}`).join("、") : date < DEMO_DATE ? "已過" : "無固定行程"}`}
                      >
                        {occupied.length ? (
                          occupied.map((item) => (
                            <span
                              className={`availability-event tone-${item.tone || "blue"}`}
                              key={item.id}
                              title={`${item.title} ${item.start}–${item.end}`}
                            >
                              <strong>{item.title}</strong>
                              <small>{item.start}</small>
                            </span>
                          ))
                        ) : (
                          <span className="availability-free">
                            {date < DEMO_DATE ? "已過" : "無固定行程"}
                          </span>
                        )}
                      </div>
                    );
                  }
```

### `.filter callback@264:69`

- 位置：[frontend/src/components/StudyPlanner.jsx:264](../../frontend/src/components/StudyPlanner.jsx#L264)
- 輸入：`item`
- 目的：以條件篩選陣列。
- 輸出：truthy／falsy 判斷值，決定是否保留元素。

```jsx
overlaps(
                        { date, start: period.start, end: period.end },
                        item,
                      )
```

### `occupied.map callback@274:113`

- 位置：[frontend/src/components/StudyPlanner.jsx:274](../../frontend/src/components/StudyPlanner.jsx#L274)
- 輸入：`item`
- 目的：逐項轉換資料或產生 JSX。
- 輸出：每個元素對應的新資料／JSX，map 收集為陣列。

```jsx
`${item.title} ${item.start} 至 ${item.end}`
```

### `occupied.map callback@277:47`

- 位置：[frontend/src/components/StudyPlanner.jsx:277](../../frontend/src/components/StudyPlanner.jsx#L277)
- 輸入：`item`
- 目的：逐項轉換資料或產生 JSX。
- 輸出：每個元素對應的新資料／JSX，map 收集為陣列。

```jsx
(
                            <span
                              className={`availability-event tone-${item.tone || "blue"}`}
                              key={item.id}
                              title={`${item.title} ${item.start}–${item.end}`}
                            >
                              <strong>{item.title}</strong>
                              <small>{item.start}</small>
                            </span>
                          )
```

### `upcomingClasses.map callback@302:43`

- 位置：[frontend/src/components/StudyPlanner.jsx:302](../../frontend/src/components/StudyPlanner.jsx#L302)
- 輸入：`item`
- 目的：逐項轉換資料或產生 JSX。
- 輸出：每個元素對應的新資料／JSX，map 收集為陣列。

```jsx
(
                <div key={item.id}>
                  <span
                    className={`availability-marker tone-${item.tone || "blue"}`}
                  />
                  <strong>
                    {item.start}–{item.end}
                  </strong>
                  <span>{item.title}</span>
                  <small>{item.location}</small>
                </div>
              )
```

### `.sort callback@339:32`

- 位置：[frontend/src/components/StudyPlanner.jsx:339](../../frontend/src/components/StudyPlanner.jsx#L339)
- 輸入：`a, b`
- 目的：比較兩元素排序順序。
- 輸出：負數／0／正數。

```jsx
`${a.date}${a.start}`.localeCompare(`${b.date}${b.start}`)
```

### `.map callback@342:41`

- 位置：[frontend/src/components/StudyPlanner.jsx:342](../../frontend/src/components/StudyPlanner.jsx#L342)
- 輸入：`session, index`
- 目的：逐項轉換資料或產生 JSX。
- 輸出：每個元素對應的新資料／JSX，map 收集為陣列。

```jsx
(
                    <div className="study-session" key={session.id}>
                      <span className="session-number">{index + 1}</span>
                      <div className="session-main">
                        <strong>
                          {formatDate(session.date)}（
                          {weekdayLabel(session.date)}）
                        </strong>
                        <span>
                          {session.start}–{session.end}・
                          {(minutes(session.end) - minutes(session.start)) / 60}{" "}
                          小時
                        </span>
                        {editingId === session.id && (
                          <div className="session-edit">
                            <label>
                              日期
                              <input
                                type="date"
                                value={draft.date}
                                onChange={(event) =>
                                  setDraft({
                                    ...draft,
                                    date: event.target.value,
                                  })
                                }
                              />
                            </label>
                            <label>
                              開始
                              <input
                                type="time"
                                value={draft.start}
                                onChange={(event) =>
                                  setDraft({
                                    ...draft,
                                    start: event.target.value,
                                  })
                                }
                              />
                            </label>
                            <label>
                              結束
                              <input
                                type="time"
                                value={draft.end}
                                onChange={(event) =>
                                  setDraft({
                                    ...draft,
                                    end: event.target.value,
                                  })
                                }
                              />
                            </label>
                            <button
                              type="button"
                              className="primary-button small"
                              onClick={() => saveEdit(session)}
                            >
                              儲存
                            </button>
                            <button
                              type="button"
                              className="secondary-button small"
                              onClick={() => setEditingId(null)}
                            >
                              取消
                            </button>
                            {editError && (
                              <p className="form-error" role="alert">
                                {editError}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                      <span className="session-label">{session.title}</span>
                      <div className="session-actions">
                        <button
                          type="button"
                          className="icon-button"
                          onClick={() => startEdit(session)}
                          aria-label={`調整第 ${index + 1} 個複習時段`}
                        >
                          <Icon name="edit" size={17} />
                        </button>
                        <button
                          type="button"
                          className="icon-button"
                          onClick={() => removeSession(session.id)}
                          aria-label={`移除第 ${index + 1} 個複習時段`}
                        >
                          <Icon name="trash" size={17} />
                        </button>
                      </div>
                    </div>
                  )
```

### `onChange callback@362:51`

- 位置：[frontend/src/components/StudyPlanner.jsx:362](../../frontend/src/components/StudyPlanner.jsx#L362)
- 輸入：`event`
- 目的：畫面事件／父層回呼：onChange；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
setDraft({
                                    ...draft,
                                    date: event.target.value,
                                  })
```

### `onChange callback@375:51`

- 位置：[frontend/src/components/StudyPlanner.jsx:375](../../frontend/src/components/StudyPlanner.jsx#L375)
- 輸入：`event`
- 目的：畫面事件／父層回呼：onChange；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
setDraft({
                                    ...draft,
                                    start: event.target.value,
                                  })
```

### `onChange callback@388:51`

- 位置：[frontend/src/components/StudyPlanner.jsx:388](../../frontend/src/components/StudyPlanner.jsx#L388)
- 輸入：`event`
- 目的：畫面事件／父層回呼：onChange；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
setDraft({
                                    ...draft,
                                    end: event.target.value,
                                  })
```

### `onClick callback@399:43`

- 位置：[frontend/src/components/StudyPlanner.jsx:399](../../frontend/src/components/StudyPlanner.jsx#L399)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：畫面事件／父層回呼：onClick；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
saveEdit(session)
```

### `onClick callback@406:43`

- 位置：[frontend/src/components/StudyPlanner.jsx:406](../../frontend/src/components/StudyPlanner.jsx#L406)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：畫面事件／父層回呼：onClick；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
setEditingId(null)
```

### `onClick callback@423:39`

- 位置：[frontend/src/components/StudyPlanner.jsx:423](../../frontend/src/components/StudyPlanner.jsx#L423)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：畫面事件／父層回呼：onClick；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
startEdit(session)
```

### `onClick callback@431:39`

- 位置：[frontend/src/components/StudyPlanner.jsx:431](../../frontend/src/components/StudyPlanner.jsx#L431)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：畫面事件／父層回呼：onClick；依下方運算式更新狀態或呼叫對應操作。
- 輸出：通常 undefined；實際動作與參數見下方運算式。

```jsx
removeSession(session.id)
```

## frontend/src/lib/planner.js

### `.filter callback@65:22`

- 位置：[frontend/src/lib/planner.js:65](../../frontend/src/lib/planner.js#L65)
- 輸入：`item`
- 目的：以條件篩選陣列。
- 輸出：truthy／falsy 判斷值，決定是否保留元素。

```jsx
item.weekday === weekday
```

### `.map callback@66:19`

- 位置：[frontend/src/lib/planner.js:66](../../frontend/src/lib/planner.js#L66)
- 輸入：`item`
- 目的：逐項轉換資料或產生 JSX。
- 輸出：每個元素對應的新資料／JSX，map 收集為陣列。

```jsx
({ ...item, date, kind: "class" })
```

### `.filter callback@68:22`

- 位置：[frontend/src/lib/planner.js:68](../../frontend/src/lib/planner.js#L68)
- 輸入：`item`
- 目的：以條件篩選陣列。
- 輸出：truthy／falsy 判斷值，決定是否保留元素。

```jsx
item.date === date
```

### `.map callback@69:19`

- 位置：[frontend/src/lib/planner.js:69](../../frontend/src/lib/planner.js#L69)
- 輸入：`item`
- 目的：逐項轉換資料或產生 JSX。
- 輸出：每個元素對應的新資料／JSX，map 收集為陣列。

```jsx
({ ...item, kind: "personal" })
```

### `.filter callback@71:22`

- 位置：[frontend/src/lib/planner.js:71](../../frontend/src/lib/planner.js#L71)
- 輸入：`item`
- 目的：以條件篩選陣列。
- 輸出：truthy／falsy 判斷值，決定是否保留元素。

```jsx
item.date === date
```

### `.map callback@72:19`

- 位置：[frontend/src/lib/planner.js:72](../../frontend/src/lib/planner.js#L72)
- 輸入：`item`
- 目的：逐項轉換資料或產生 JSX。
- 輸出：每個元素對應的新資料／JSX，map 收集為陣列。

```jsx
({ ...item, kind: "study", tone: "amber" })
```

### `.sort callback@73:17`

- 位置：[frontend/src/lib/planner.js:73](../../frontend/src/lib/planner.js#L73)
- 輸入：`a, b`
- 目的：比較兩元素排序順序。
- 輸出：負數／0／正數。

```jsx
minutes(a.start) - minutes(b.start)
```

### `personalEvents.filter callback@85:34`

- 位置：[frontend/src/lib/planner.js:85](../../frontend/src/lib/planner.js#L85)
- 輸入：`item`
- 目的：以條件篩選陣列。
- 輸出：truthy／falsy 判斷值，決定是否保留元素。

```jsx
item.id !== ignoredId
```

### `.find callback@86:18`

- 位置：[frontend/src/lib/planner.js:86](../../frontend/src/lib/planner.js#L86)
- 輸入：`event`
- 目的：檢查元素是否符合條件。
- 輸出：條件判斷值；find 取首個符合元素，some/every 彙總為 boolean。

```jsx
overlaps(candidate, event)
```

### `occupied.every callback@161:38`

- 位置：[frontend/src/lib/planner.js:161](../../frontend/src/lib/planner.js#L161)
- 輸入：`event`
- 目的：檢查元素是否符合條件。
- 輸出：條件判斷值；find 取首個符合元素，some/every 彙總為 boolean。

```jsx
!overlaps(candidate, event)
```

## frontend/tests/planner.test.js

### `test callback@12:63`

- 位置：[frontend/tests/planner.test.js:12](../../frontend/tests/planner.test.js#L12)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：測試案例：test("a Thursday resolves to the Monday of the same week", ()
- 輸出：undefined；斷言不符會拋錯。

```jsx
{
  assert.equal(weekStart("2026-09-17"), "2026-09-14");
}
```

### `test callback@16:63`

- 位置：[frontend/tests/planner.test.js:16](../../frontend/tests/planner.test.js#L16)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：測試案例：test("weekly classes and personal events appear together", ()
- 輸出：undefined；斷言不符會拋錯。

```jsx
{
  const events = eventsOnDate("2026-09-17", weeklyClasses, initialEvents);
  assert.ok(events.some((event) => event.title === "資料結構"));
  assert.ok(events.some((event) => event.title === "社團會議"));
}
```

### `events.some callback@18:33`

- 位置：[frontend/tests/planner.test.js:18](../../frontend/tests/planner.test.js#L18)
- 輸入：`event`
- 目的：檢查元素是否符合條件。
- 輸出：條件判斷值；find 取首個符合元素，some/every 彙總為 boolean。

```jsx
event.title === "資料結構"
```

### `events.some callback@19:33`

- 位置：[frontend/tests/planner.test.js:19](../../frontend/tests/planner.test.js#L19)
- 輸入：`event`
- 目的：檢查元素是否符合條件。
- 輸出：條件判斷值；find 取首個符合元素，some/every 彙總為 boolean。

```jsx
event.title === "社團會議"
```

### `test callback@22:60`

- 位置：[frontend/tests/planner.test.js:22](../../frontend/tests/planner.test.js#L22)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：測試案例：test("a private event overlapping a class is reported", ()
- 輸出：undefined；斷言不符會拋錯。

```jsx
{
  const conflict = findEventConflict(
    { date: "2026-09-17", start: "09:30", end: "10:30" },
    weeklyClasses,
    initialEvents,
  );
  assert.equal(conflict?.title, "資料結構");
}
```

### `test callback@31:83`

- 位置：[frontend/tests/planner.test.js:31](../../frontend/tests/planner.test.js#L31)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：測試案例：test("study sessions fit before the exam without overlapping existing events", ()
- 輸出：undefined；斷言不符會拋錯。

```jsx
{
  const result = planStudySessions({
    startDate: "2026-09-17",
    examDate: "2026-09-24",
    hours: 6,
    sessionHours: 2,
    allowedPeriods: ["afternoon", "evening"],
    courseName: "資料結構",
    weeklyClasses,
    personalEvents: initialEvents,
  });
  assert.equal(result.scheduledMinutes, 360);
  assert.equal(result.remainingMinutes, 0);
  assert.equal(result.sessions.length, 3);
  for (const session of result.sessions) {
    assert.ok(session.date < "2026-09-24");
    const occupied = eventsOnDate(session.date, weeklyClasses, initialEvents);
    assert.ok(occupied.every((event) => !overlaps(session, event)));
    assert.ok(
      result.sessions
        .filter((other) => other.id !== session.id)
        .every((other) => !overlaps(session, other)),
    );
  }
}
```

### `occupied.every callback@48:38`

- 位置：[frontend/tests/planner.test.js:48](../../frontend/tests/planner.test.js#L48)
- 輸入：`event`
- 目的：檢查元素是否符合條件。
- 輸出：條件判斷值；find 取首個符合元素，some/every 彙總為 boolean。

```jsx
!overlaps(session, event)
```

### `.filter callback@51:25`

- 位置：[frontend/tests/planner.test.js:51](../../frontend/tests/planner.test.js#L51)
- 輸入：`other`
- 目的：以條件篩選陣列。
- 輸出：truthy／falsy 判斷值，決定是否保留元素。

```jsx
other.id !== session.id
```

### `.every callback@52:24`

- 位置：[frontend/tests/planner.test.js:52](../../frontend/tests/planner.test.js#L52)
- 輸入：`other`
- 目的：檢查元素是否符合條件。
- 輸出：條件判斷值；find 取首個符合元素，some/every 彙總為 boolean。

```jsx
!overlaps(session, other)
```

### `test callback@57:82`

- 位置：[frontend/tests/planner.test.js:57](../../frontend/tests/planner.test.js#L57)
- 輸入：`無顯式參數；使用閉包資料`
- 目的：測試案例：test("insufficient available time is reported instead of creating conflicts", ()
- 輸出：undefined；斷言不符會拋錯。

```jsx
{
  const result = planStudySessions({
    startDate: "2026-09-17",
    examDate: "2026-09-18",
    hours: 10,
    sessionHours: 2,
    allowedPeriods: ["morning"],
    courseName: "資料結構",
    weeklyClasses,
    personalEvents: initialEvents,
  });
  assert.equal(result.scheduledMinutes, 0);
  assert.equal(result.remainingMinutes, 600);
}
```
