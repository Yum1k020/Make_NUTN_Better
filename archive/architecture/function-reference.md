> 2026-10-28 歷史快照。檔案行號與功能可能已變更，請參考[目前架構](../../docs/architecture/README.md)。

# 每個檔案與具名函式

[回總覽](./README.md) · [匿名回呼](./callback-reference.md) · [輸入資料結構](./input-contracts.md)

以下是靜態來源盤點，不是執行測試結果。參數名稱、預設值與解構 props 均取自目前本機檔案。

## backend/README.md

用途：後端設定、啟動、資料庫、測試與 baseline 限制。

來源：[backend/README.md:1](../../backend/README.md#L1)

沒有自行宣告的具名函式。這是資料／設定／樣式／資產，或直接執行的模組／腳本。

## backend/app/__init__.py

用途：Flask app factory、健康檢查、echo 與 Swagger 入口。

來源：[backend/app/__init__.py:1](../../backend/app/__init__.py#L1)

類別／schema：`HealthSchema`, `EchoSchema`, `Health`, `Echo`。只宣告欄位的 schema 沒有自行定義方法；不把第三方繼承方法算成本專案函式。

### `create_app`（第 21 行）

- 輸入：`test_config=None`
- 輸出／副作用：Flask app；test_config 可覆寫設定
- 目的：建立 Flask 應用、設定資料庫與 Swagger，註冊所有 API
- 位置：[backend/app/__init__.py:21](../../backend/app/__init__.py#L21)

### `create_app.Health.get`（第 50 行）

- 輸入：`self`
- 輸出／副作用：{status: ok, service: Make_NUTN_Better}
- 目的：健康檢查
- 位置：[backend/app/__init__.py:50](../../backend/app/__init__.py#L50)

裝飾器（含路由／fixture／測試參數）：

```python
@routes.response(200, HealthSchema)
```

### `create_app.Echo.post`（第 58 行）

- 輸入：`self, payload`
- 輸出／副作用：原 payload；框架驗證失敗回 422
- 目的：驗證並回傳 echo 的 message，不保存
- 位置：[backend/app/__init__.py:58](../../backend/app/__init__.py#L58)

裝飾器（含路由／fixture／測試參數）：

```python
@routes.arguments(EchoSchema, example={'message': '測試 Flask API'})
@routes.response(200, EchoSchema)
```

### `create_app.index`（第 76 行）

- 輸入：`無顯式參數`
- 輸出／副作用：302 redirect /docs
- 目的：將首頁導向 API 文件
- 位置：[backend/app/__init__.py:76](../../backend/app/__init__.py#L76)

裝飾器（含路由／fixture／測試參數）：

```python
@app.get('/')
```

## backend/app/catalog.py

用途：共用學期、課程、開課唯讀 API。

來源：[backend/app/catalog.py:1](../../backend/app/catalog.py#L1)

類別／schema：`QueryError`。只宣告欄位的 schema 沒有自行定義方法；不把第三方繼承方法算成本專案函式。

### `QueryError.__init__`（第 27 行）

- 輸入：`self, fields=(), status=422, code='VALIDATION_ERROR', message='查詢參數不合法'`
- 輸出／副作用：None；建立 QueryError 屬性
- 目的：保存查詢錯誤
- 位置：[backend/app/catalog.py:27](../../backend/app/catalog.py#L27)

### `error_response`（第 31 行）

- 輸入：`code, message, fields, status`
- 輸出／副作用：({error:{code,message,fields}} 的 Response, status)
- 目的：包裝一致的 API 錯誤
- 位置：[backend/app/catalog.py:31](../../backend/app/catalog.py#L31)

### `parse_query`（第 35 行）

- 輸入：`allowed, required`
- 輸出／副作用：解析後 query dict；失敗拋 QueryError
- 目的：驗證查詢白名單、必填、重複參數、搜尋字串及無 body
- 位置：[backend/app/catalog.py:35](../../backend/app/catalog.py#L35)

### `exists`（第 70 行）

- 輸入：`db, table, column, value`
- 輸出／副作用：bool
- 目的：判斷資料列存在；table/column 必須來自內部白名單
- 位置：[backend/app/catalog.py:70](../../backend/app/catalog.py#L70)

### `require_stored_reference`（第 75 行）

- 輸入：`db, table, column, value`
- 輸出／副作用：None；不存在拋 ValueError
- 目的：驗證已存資料的外鍵參照
- 位置：[backend/app/catalog.py:75](../../backend/app/catalog.py#L75)

### `read_query`（第 80 行）

- 輸入：`allowed, schema, required=()`
- 輸出／副作用：decorate 函式
- 目的：建立帶唯讀交易、查詢驗證和輸出 schema 驗證的裝飾器
- 位置：[backend/app/catalog.py:80](../../backend/app/catalog.py#L80)

### `read_query.decorate`（第 81 行）

- 輸入：`func`
- 輸出／副作用：wrapped 函式
- 目的：包裝指定查詢處理函式
- 位置：[backend/app/catalog.py:81](../../backend/app/catalog.py#L81)

### `read_query.decorate.wrapped`（第 83 行）

- 輸入：`**path`
- 輸出／副作用：成功資料或錯誤 Response/status
- 目的：從 request 解析查詢、以唯讀交易呼叫原函式並驗證輸出
- 位置：[backend/app/catalog.py:83](../../backend/app/catalog.py#L83)

裝飾器（含路由／fixture／測試參數）：

```python
@wraps(func)
```

### `parameters`（第 109 行）

- 輸入：`*names, required=()`
- 輸出／副作用：參數 dict 陣列
- 目的：產生查詢參數 OpenAPI 定義
- 位置：[backend/app/catalog.py:109](../../backend/app/catalog.py#L109)

### `listing`（第 116 行）

- 輸入：`data`
- 輸出／副作用：{data, meta:{count}}
- 目的：附加列表筆數
- 位置：[backend/app/catalog.py:116](../../backend/app/catalog.py#L116)

### `course_data`（第 120 行）

- 輸入：`db, row, rule_id`
- 輸出／副作用：課程 dict，classification 可為 None
- 目的：組成課程資料，指定 rule_id 才加分類
- 位置：[backend/app/catalog.py:120](../../backend/app/catalog.py#L120)

### `semesters`（第 139 行）

- 輸入：`db, query`
- 輸出／副作用：{data: 學期陣列, meta:{count}}
- 目的：查詢學期，依年份遞減及學期排序
- 位置：[backend/app/catalog.py:139](../../backend/app/catalog.py#L139)

裝飾器（含路由／fixture／測試參數）：

```python
@routes.get('/semesters')
@routes.doc(parameters=parameters('academic_year'))
@routes.response(200, SemesterListSchema)
@routes.alt_response(422, schema=ProfileErrorSchema)
@routes.alt_response(500, schema=ProfileErrorSchema)
@read_query({'academic_year'}, SemesterListSchema)
```

### `courses`（第 155 行）

- 輸入：`db, query`
- 輸出／副作用：{data: 課程陣列, meta:{count}}
- 目的：依名稱／代碼、系所及指定規則查課程
- 位置：[backend/app/catalog.py:155](../../backend/app/catalog.py#L155)

裝飾器（含路由／fixture／測試參數）：

```python
@routes.get('/courses')
@routes.doc(parameters=parameters('q', 'department_id', 'rule_set_id'))
@routes.response(200, CourseListSchema)
@routes.alt_response(422, schema=ProfileErrorSchema)
@routes.alt_response(500, schema=ProfileErrorSchema)
@read_query({'q', 'department_id', 'rule_set_id'}, CourseListSchema)
```

### `course_detail`（第 176 行）

- 輸入：`db, query, course_id`
- 輸出／副作用：{data: 課程與 prerequisites}；不存在拋 404 QueryError
- 目的：查課程詳情與先修條件
- 位置：[backend/app/catalog.py:176](../../backend/app/catalog.py#L176)

裝飾器（含路由／fixture／測試參數）：

```python
@routes.get('/courses/<string:course_id>')
@routes.doc(parameters=parameters('rule_set_id'))
@routes.response(200, CourseResponseSchema)
@routes.alt_response(404, schema=ProfileErrorSchema)
@routes.alt_response(422, schema=ProfileErrorSchema)
@routes.alt_response(500, schema=ProfileErrorSchema)
@read_query({'rule_set_id'}, CourseResponseSchema)
```

### `offerings`（第 199 行）

- 輸入：`db, query`
- 輸出／副作用：{data: 開課陣列, meta:{count}}
- 目的：查指定學期／課程開課班別及每週時段
- 位置：[backend/app/catalog.py:199](../../backend/app/catalog.py#L199)

裝飾器（含路由／fixture／測試參數）：

```python
@routes.get('/course-offerings')
@routes.doc(parameters=parameters('semester_id', 'course_id', required={'semester_id'}))
@routes.response(200, OfferingListSchema)
@routes.alt_response(422, schema=ProfileErrorSchema)
@routes.alt_response(500, schema=ProfileErrorSchema)
@read_query({'semester_id', 'course_id'}, OfferingListSchema, required={'semester_id'})
```

另有 1 個匿名函式，全部逐筆列於 [匿名回呼文件](./callback-reference.md)。

## backend/app/catalog_schemas.py

用途：課程 API 欄位與交叉欄位驗證 schema。

來源：[backend/app/catalog_schemas.py:1](../../backend/app/catalog_schemas.py#L1)

類別／schema：`Credits`, `SemesterSchema`, `ClassificationSchema`, `CourseSchema`, `PrerequisiteSchema`, `CourseDetailSchema`, `MeetingSchema`, `OfferingSchema`, `CountSchema`, `CatalogListSchema`, `SemesterListSchema`, `CourseListSchema`, `OfferingListSchema`, `CourseResponseSchema`。只宣告欄位的 schema 沒有自行定義方法；不把第三方繼承方法算成本專案函式。

### `nonempty`（第 13 行）

- 輸入：`value`
- 輸出／副作用：None；不合法拋 ValidationError
- 目的：拒絕全空白文字
- 位置：[backend/app/catalog_schemas.py:13](../../backend/app/catalog_schemas.py#L13)

### `valid_date`（第 18 行）

- 輸入：`value`
- 輸出／副作用：None；不合法拋 ValidationError
- 目的：驗證 YYYY-MM-DD 格式與真實日期
- 位置：[backend/app/catalog_schemas.py:18](../../backend/app/catalog_schemas.py#L18)

### `valid_time`（第 27 行）

- 輸入：`value`
- 輸出／副作用：None；不合法拋 ValidationError
- 目的：驗證 HH:mm 時間
- 位置：[backend/app/catalog_schemas.py:27](../../backend/app/catalog_schemas.py#L27)

### `text`（第 32 行）

- 輸入：`**kwargs`
- 輸出／副作用：fields.String 物件
- 目的：建立必填且不可空白的 Marshmallow 字串欄位
- 位置：[backend/app/catalog_schemas.py:32](../../backend/app/catalog_schemas.py#L32)

### `Credits._deserialize`（第 37 行）

- 輸入：`self, value, attr, data, **kwargs`
- 輸出／副作用：原數字；不合法拋 ValidationError
- 目的：拒絕布林、負數、非有限學分
- 位置：[backend/app/catalog_schemas.py:37](../../backend/app/catalog_schemas.py#L37)

### `SemesterSchema.chronology`（第 52 行）

- 輸入：`self, data, **kwargs`
- 輸出／副作用：None；不合法拋 ValidationError
- 目的：驗證學期或會議時間先後；學期可同日、會議結束須更晚
- 位置：[backend/app/catalog_schemas.py:52](../../backend/app/catalog_schemas.py#L52)

裝飾器（含路由／fixture／測試參數）：

```python
@validates_schema
```

### `ClassificationSchema.consistency`（第 63 行）

- 輸入：`self, data, **kwargs`
- 輸出／副作用：None；不合法拋 ValidationError
- 目的：驗證分類、先修或排課狀態和資料內容一致（依所屬類別）
- 位置：[backend/app/catalog_schemas.py:63](../../backend/app/catalog_schemas.py#L63)

裝飾器（含路由／fixture／測試參數）：

```python
@validates_schema
```

### `PrerequisiteSchema.consistency`（第 84 行）

- 輸入：`self, data, **kwargs`
- 輸出／副作用：None；不合法拋 ValidationError
- 目的：驗證分類、先修或排課狀態和資料內容一致（依所屬類別）
- 位置：[backend/app/catalog_schemas.py:84](../../backend/app/catalog_schemas.py#L84)

裝飾器（含路由／fixture／測試參數）：

```python
@validates_schema
```

### `MeetingSchema.chronology`（第 108 行）

- 輸入：`self, data, **kwargs`
- 輸出／副作用：None；不合法拋 ValidationError
- 目的：驗證學期或會議時間先後；學期可同日、會議結束須更晚
- 位置：[backend/app/catalog_schemas.py:108](../../backend/app/catalog_schemas.py#L108)

裝飾器（含路由／fixture／測試參數）：

```python
@validates_schema
```

### `OfferingSchema.consistency`（第 123 行）

- 輸入：`self, data, **kwargs`
- 輸出／副作用：None；不合法拋 ValidationError
- 目的：驗證分類、先修或排課狀態和資料內容一致（依所屬類別）
- 位置：[backend/app/catalog_schemas.py:123](../../backend/app/catalog_schemas.py#L123)

裝飾器（含路由／fixture／測試參數）：

```python
@validates_schema
```

### `CatalogListSchema.count_matches`（第 136 行）

- 輸入：`self, data, **kwargs`
- 輸出／副作用：None；不一致拋 ValidationError
- 目的：確認 meta.count 等於 data 長度
- 位置：[backend/app/catalog_schemas.py:136](../../backend/app/catalog_schemas.py#L136)

裝飾器（含路由／fixture／測試參數）：

```python
@validates_schema
```

## backend/app/catalog_seed.py

用途：建立／升級目錄表，填入合成測試課程。

來源：[backend/app/catalog_seed.py:1](../../backend/app/catalog_seed.py#L1)

### `init_catalog`（第 4 行）

- 輸入：`db`
- 輸出／副作用：None；ALTER／CREATE／INSERT／部分 UPDATE，呼叫端負責交易
- 目的：升級學期欄位、建立課程與開課資料表，補入合成展示資料
- 位置：[backend/app/catalog_seed.py:4](../../backend/app/catalog_seed.py#L4)

## backend/app/data/nutn_csie_115_graduation_rules_v1.json

用途：後端初始化實際使用的 mvp-v1 畢業規則快照；不是根目錄新整合規則。

來源：[backend/app/data/nutn_csie_115_graduation_rules_v1.json:1](../../backend/app/data/nutn_csie_115_graduation_rules_v1.json#L1)

沒有自行宣告的具名函式。這是資料／設定／樣式／資產，或直接執行的模組／腳本。

## backend/app/db.py

用途：SQLite 連線生命週期、初始資料與 CLI。

來源：[backend/app/db.py:1](../../backend/app/db.py#L1)

### `get_db`（第 12 行）

- 輸入：`無顯式參數`
- 輸出／副作用：sqlite3.Connection；必要時建立連線並放入 g.db
- 目的：取得目前 Flask context 的 SQLite 連線，開啟外鍵
- 位置：[backend/app/db.py:12](../../backend/app/db.py#L12)

### `close_db`（第 21 行）

- 輸入：`_error=None`
- 輸出／副作用：None；關閉連線
- 目的：移除並關閉 context 連線
- 位置：[backend/app/db.py:21](../../backend/app/db.py#L21)

### `init_db`（第 27 行）

- 輸入：`無顯式參數`
- 輸出／副作用：None；交易內建表及寫入缺少的示範資料
- 目的：建立基本資料表並呼叫課程、安排、畢業規則初始化
- 位置：[backend/app/db.py:27](../../backend/app/db.py#L27)

### `init_app`（第 64 行）

- 輸入：`app`
- 輸出／副作用：None；修改 app 註冊項目
- 目的：註冊 context 清理與 init-db CLI
- 位置：[backend/app/db.py:64](../../backend/app/db.py#L64)

### `init_app.init_db_command`（第 68 行）

- 輸入：`無顯式參數`
- 輸出／副作用：None；初始化資料庫並印出完成訊息
- 目的：執行初始化 CLI
- 位置：[backend/app/db.py:68](../../backend/app/db.py#L68)

裝飾器（含路由／fixture／測試參數）：

```python
@app.cli.command('init-db')
```

## backend/app/planner.py

用途：安排系統 HTTP 路由、CRUD 註冊、交易與錯誤邊界。

來源：[backend/app/planner.py:1](../../backend/app/planner.py#L1)

### `endpoint`（第 30 行）

- 輸入：`func`
- 輸出／副作用：wrapped 函式
- 目的：建立 planner 共用 HTTP、交易及例外處理包裝器
- 位置：[backend/app/planner.py:30](../../backend/app/planner.py#L30)

### `endpoint.wrapped`（第 32 行）

- 輸入：`*args, **kwargs`
- 輸出／副作用：tuple (Flask Response,status)，可能 200／201／204／錯誤碼
- 目的：呼叫端點、驗證 JSON 後 commit；失敗 rollback 並記錄階段
- 位置：[backend/app/planner.py:32](../../backend/app/planner.py#L32)

裝飾器（含路由／fixture／測試參數）：

```python
@wraps(func)
```

### `transaction`（第 73 行）

- 輸入：`write=False`
- 輸出／副作用：SQLite connection；寫入 g.planner_transaction
- 目的：開啟固定使用者的唯讀或 BEGIN IMMEDIATE 寫入交易
- 位置：[backend/app/planner.py:73](../../backend/app/planner.py#L73)

### `database_health`（第 87 行）

- 輸入：`無顯式參數`
- 輸出／副作用：{status:ok}；資料庫錯誤由包裝器轉 500
- 目的：GET /health 驗證使用者與 planner_resources 可讀
- 位置：[backend/app/planner.py:87](../../backend/app/planner.py#L87)

裝飾器（含路由／fixture／測試參數）：

```python
@routes.get('/health')
@endpoint
```

### `listed`（第 94 行）

- 輸入：`data`
- 輸出／副作用：{data,meta:{count}}
- 目的：給列表加筆數
- 位置：[backend/app/planner.py:94](../../backend/app/planner.py#L94)

### `query_bool`（第 98 行）

- 輸入：`value`
- 輸出／副作用：bool；其他值拋 ValueError
- 目的：解析查詢字串 true／false
- 位置：[backend/app/planner.py:98](../../backend/app/planner.py#L98)

### `page_number`（第 104 行）

- 輸入：`value, minimum=0, maximum=None`
- 輸出／副作用：int；不合法拋 ValueError
- 目的：解析 ASCII 非負整數與上下限
- 位置：[backend/app/planner.py:104](../../backend/app/planner.py#L104)

### `resource_list`（第 123 行）

- 輸入：`db, kind, params`
- 輸出／副作用：資源陣列；此層尚未切分頁
- 目的：依資源類別與條件篩選並排序
- 位置：[backend/app/planner.py:123](../../backend/app/planner.py#L123)

### `register_resource`（第 149 行）

- 輸入：`kind`
- 輸出／副作用：None；修改 routes
- 目的：為一個資源註冊 collection 與 item CRUD 路由
- 位置：[backend/app/planner.py:149](../../backend/app/planner.py#L149)

### `register_resource.collection`（第 151 行）

- 輸入：`無顯式參數`
- 輸出／副作用：GET {data,meta}；POST ({data},201)
- 目的：GET 列表（tasks 分頁）；POST 驗證並新增
- 位置：[backend/app/planner.py:151](../../backend/app/planner.py#L151)

裝飾器（含路由／fixture／測試參數）：

```python
@endpoint
```

### `register_resource.item`（第 168 行）

- 輸入：`resource_id`
- 輸出／副作用：GET/PATCH {data}；DELETE (None,204)
- 目的：依 resource_id 處理 GET／PATCH／DELETE
- 位置：[backend/app/planner.py:168](../../backend/app/planner.py#L168)

裝飾器（含路由／fixture／測試參數）：

```python
@endpoint
```

### `calendar_route`（第 194 行）

- 輸入：`無顯式參數`
- 輸出／副作用：{data: 行事曆}
- 目的：GET /calendar，要求 from/to 且最多 31 日
- 位置：[backend/app/planner.py:194](../../backend/app/planner.py#L194)

裝飾器（含路由／fixture／測試參數）：

```python
@routes.get('/calendar')
@endpoint
```

### `conflicts_route`（第 203 行）

- 輸入：`無顯式參數`
- 輸出／副作用：{data: 衝突檢查結果}
- 目的：POST /schedule/conflicts 驗證候選區間和排除來源
- 位置：[backend/app/planner.py:203](../../backend/app/planner.py#L203)

裝飾器（含路由／fixture／測試參數）：

```python
@routes.post('/schedule/conflicts')
@endpoint
```

### `availability_route`（第 216 行）

- 輸入：`無顯式參數`
- 輸出／副作用：{data: 空閒時段及分鐘摘要}
- 目的：POST /schedule/availability 驗證範圍、允許視窗與最短長度
- 位置：[backend/app/planner.py:216](../../backend/app/planner.py#L216)

裝飾器（含路由／fixture／測試參數）：

```python
@routes.post('/schedule/availability')
@endpoint
```

### `interval_items`（第 232 行）

- 輸入：`value, sessions=False, empty=False`
- 輸出／副作用：標準化時段 dict 陣列
- 目的：驗證時段陣列，sessions=True 要 title，empty 控制可否空陣列
- 位置：[backend/app/planner.py:232](../../backend/app/planner.py#L232)

### `generate_route`（第 243 行）

- 輸入：`plan_id`
- 輸出／副作用：{data: 候選與版本／分鐘摘要}
- 目的：POST /study-plans/{plan_id}/generate，拒絕 body，僅生成
- 位置：[backend/app/planner.py:243](../../backend/app/planner.py#L243)

裝飾器（含路由／fixture／測試參數）：

```python
@routes.post('/study-plans/<string:plan_id>/generate')
@endpoint
```

### `sessions_route`（第 252 行）

- 輸入：`plan_id`
- 輸出／副作用：{data: 時段、版本與摘要}；PUT 寫 DB
- 目的：GET 讀計畫時段；PUT 以 plan_version 整組替換
- 位置：[backend/app/planner.py:252](../../backend/app/planner.py#L252)

裝飾器（含路由／fixture／測試參數）：

```python
@routes.route('/study-plans/<string:plan_id>/sessions', methods=['GET', 'PUT'])
@endpoint
```

### `query_version`（第 261 行）

- 輸入：`value`
- 輸出／副作用：int；無效拋 ValueError
- 目的：解析 ASCII 數字的正整數版本
- 位置：[backend/app/planner.py:261](../../backend/app/planner.py#L261)

### `session_route`（第 269 行）

- 輸入：`session_id`
- 輸出／副作用：PATCH {data:{session,計畫時段摘要}}；DELETE (None,204)
- 目的：PATCH／DELETE 單筆複習，驗證版本並遞增父計畫版本
- 位置：[backend/app/planner.py:269](../../backend/app/planner.py#L269)

裝飾器（含路由／fixture／測試參數）：

```python
@routes.route('/study-sessions/<string:session_id>', methods=['PATCH', 'DELETE'])
@endpoint
```

### `planned_check_route`（第 296 行）

- 輸入：`無顯式參數`
- 輸出／副作用：{data: 修課檢查結果}
- 目的：POST /planned-courses/check 驗證候選清單
- 位置：[backend/app/planner.py:296](../../backend/app/planner.py#L296)

裝飾器（含路由／fixture／測試參數）：

```python
@routes.post('/planned-courses/check')
@endpoint
```

### `planned_check_route.items`（第 298 行）

- 輸入：`v`
- 輸出／副作用：候選 dict 陣列
- 目的：驗證非空候選課程陣列，offering_id 預設 None
- 位置：[backend/app/planner.py:298](../../backend/app/planner.py#L298)

### `rules_route`（第 308 行）

- 輸入：`rule_id`
- 輸出／副作用：{data: 規則資料}
- 目的：GET /graduation-rules/{rule_id}
- 位置：[backend/app/planner.py:308](../../backend/app/planner.py#L308)

裝飾器（含路由／fixture／測試參數）：

```python
@routes.get('/graduation-rules/<string:rule_id>')
@endpoint
```

### `programs_route`（第 315 行）

- 輸入：`無顯式參數`
- 輸出／副作用：{data: 學程陣列,meta:{count}}
- 目的：GET /programs，要求 rule_set_id
- 位置：[backend/app/planner.py:315](../../backend/app/planner.py#L315)

裝飾器（含路由／fixture／測試參數）：

```python
@routes.get('/programs')
@endpoint
```

### `lecture_route`（第 322 行）

- 輸入：`無顯式參數`
- 輸出／副作用：{data: 講座進度}；PUT 寫 DB
- 目的：GET／PUT 講座進度，PUT 要兩類場次（可 null）
- 位置：[backend/app/planner.py:322](../../backend/app/planner.py#L322)

裝飾器（含路由／fixture／測試參數）：

```python
@routes.route('/lecture-progress', methods=['GET', 'PUT'])
@endpoint
```

### `progress_route`（第 337 行）

- 輸入：`無顯式參數`
- 輸出／副作用：{data: 畢業進度}
- 目的：GET /graduation-progress
- 位置：[backend/app/planner.py:337](../../backend/app/planner.py#L337)

裝飾器（含路由／fixture／測試參數）：

```python
@routes.get('/graduation-progress')
@endpoint
```

### `dashboard_route`（第 344 行）

- 輸入：`無顯式參數`
- 輸出／副作用：{data: 指定日摘要}
- 目的：GET /dashboard，要求 date
- 位置：[backend/app/planner.py:344](../../backend/app/planner.py#L344)

裝飾器（含路由／fixture／測試參數）：

```python
@routes.get('/dashboard')
@endpoint
```

### `maps_route`（第 351 行）

- 輸入：`無顯式參數`
- 輸出／副作用：{data: 地圖設定陣列,meta:{count}}
- 目的：GET /campus-maps，可依 campus_id 篩選
- 位置：[backend/app/planner.py:351](../../backend/app/planner.py#L351)

裝飾器（含路由／fixture／測試參數）：

```python
@routes.get('/campus-maps')
@endpoint
```

### `init_app`（第 359 行）

- 輸入：`app, api`
- 輸出／副作用：None；修改 app/api
- 目的：註冊 planner blueprint、OpenAPI 與地圖圖片路由
- 位置：[backend/app/planner.py:359](../../backend/app/planner.py#L359)

### `init_app.map_image`（第 365 行）

- 輸入：`filename`
- 輸出／副作用：圖片 Response；未列入白名單回 (錯誤 JSON,404)
- 目的：僅允許 MAPS 白名單中的圖片檔名
- 位置：[backend/app/planner.py:365](../../backend/app/planner.py#L365)

裝飾器（含路由／fixture／測試參數）：

```python
@app.get('/maps/<string:filename>')
```

另有 8 個匿名函式，全部逐筆列於 [匿名回呼文件](./callback-reference.md)。

## backend/app/planner_checks.py

用途：修課候選檢查及首頁摘要。

來源：[backend/app/planner_checks.py:1](../../backend/app/planner_checks.py#L1)

### `planned_check`（第 12 行）

- 輸入：`db, semester_id, items`
- 輸出／副作用：{overall_status,duplicate_courses,prerequisite_checks,schedule_conflicts,schedule_check_complete,warnings}
- 目的：檢查候選課程重複、先修與新舊課表衝突，不保存
- 位置：[backend/app/planner_checks.py:12](../../backend/app/planner_checks.py#L12)

### `dashboard`（第 69 行）

- 輸入：`db, date`
- 輸出／副作用：含 date/timezone、today_task_summary、upcoming_tasks、week_study_summary、graduation_summary、warnings 的 dict
- 目的：由行事曆、待辦、複習與畢業計算組成指定日摘要
- 位置：[backend/app/planner_checks.py:69](../../backend/app/planner_checks.py#L69)

另有 1 個匿名函式，全部逐筆列於 [匿名回呼文件](./callback-reference.md)。

## backend/app/planner_core.py

用途：共用驗證器、RESOURCE 契約與資源儲存。

來源：[backend/app/planner_core.py:1](../../backend/app/planner_core.py#L1)

類別／schema：`Problem`。只宣告欄位的 schema 沒有自行定義方法；不把第三方繼承方法算成本專案函式。

### `Problem.__init__`（第 20 行）

- 輸入：`self, status=422, code='VALIDATION_ERROR', message='輸入資料不合法', fields=(), conflicts=None`
- 輸出／副作用：None；建立 Problem 屬性
- 目的：保存業務錯誤的 HTTP 狀態、代碼、欄位及衝突
- 位置：[backend/app/planner_core.py:20](../../backend/app/planner_core.py#L20)

### `invalid`（第 25 行）

- 輸入：`field, reason`
- 輸出／副作用：不正常回傳；拋 422 Problem
- 目的：中止不合法欄位處理
- 位置：[backend/app/planner_core.py:25](../../backend/app/planner_core.py#L25)

### `conflict`（第 29 行）

- 輸入：`message, code='CONFLICT', conflicts=None`
- 輸出／副作用：不正常回傳；拋 409 Problem
- 目的：中止衝突操作
- 位置：[backend/app/planner_core.py:29](../../backend/app/planner_core.py#L29)

### `stage`（第 33 行）

- 輸入：`name`
- 輸出／副作用：None；設定 g.planner_stage
- 目的：記錄目前處理階段供日誌與測試觀察
- 位置：[backend/app/planner_core.py:33](../../backend/app/planner_core.py#L33)

### `timestamp`（第 37 行）

- 輸入：`無顯式參數`
- 輸出／副作用：含 +08:00 的 ISO 日期時間字串
- 目的：取得台北時區目前時間
- 位置：[backend/app/planner_core.py:37](../../backend/app/planner_core.py#L37)

### `dump`（第 41 行）

- 輸入：`value`
- 輸出／副作用：JSON 字串；非法型別／數字拋錯
- 目的：以穩定鍵排序編碼 JSON，拒絕 NaN/Infinity
- 位置：[backend/app/planner_core.py:41](../../backend/app/planner_core.py#L41)

### `day`（第 45 行）

- 輸入：`value`
- 輸出／副作用：datetime.date；錯誤拋 ValueError
- 目的：解析嚴格 YYYY-MM-DD
- 位置：[backend/app/planner_core.py:45](../../backend/app/planner_core.py#L45)

### `clock`（第 51 行）

- 輸入：`value`
- 輸出／副作用：原字串；錯誤拋 ValueError
- 目的：驗證 24 小時 HH:mm
- 位置：[backend/app/planner_core.py:51](../../backend/app/planner_core.py#L51)

### `moment`（第 57 行）

- 輸入：`value`
- 輸出／副作用：具時區 datetime；錯誤拋 ValueError
- 目的：解析含時差 ISO 時間並轉台北時區
- 位置：[backend/app/planner_core.py:57](../../backend/app/planner_core.py#L57)

### `at`（第 65 行）

- 輸入：`d, time='00:00'`
- 輸出／副作用：台北時區 datetime
- 目的：合併日期與 HH:mm（預設午夜）
- 位置：[backend/app/planner_core.py:65](../../backend/app/planner_core.py#L65)

### `checked`（第 69 行）

- 輸入：`parser, value, field`
- 輸出／副作用：parser 結果；失敗拋 Problem
- 目的：呼叫 parser 並把格式例外轉成欄位錯誤
- 位置：[backend/app/planner_core.py:69](../../backend/app/planner_core.py#L69)

### `integer`（第 76 行）

- 輸入：`value, minimum=1`
- 輸出／副作用：原整數；失敗拋 ValueError
- 目的：驗證嚴格整數與下限，拒絕 bool
- 位置：[backend/app/planner_core.py:76](../../backend/app/planner_core.py#L76)

### `string`（第 82 行）

- 輸入：`value, maximum=None`
- 輸出／副作用：trim 後非空字串；失敗拋 ValueError
- 目的：驗證字串、去除前後空白與長度上限
- 位置：[backend/app/planner_core.py:82](../../backend/app/planner_core.py#L82)

### `description`（第 91 行）

- 輸入：`value`
- 輸出／副作用：trim 後字串；失敗拋 ValueError
- 目的：驗證最多 5000 字元的描述，可空白
- 位置：[backend/app/planner_core.py:91](../../backend/app/planner_core.py#L91)

### `boolean`（第 97 行）

- 輸入：`value`
- 輸出／副作用：原 bool；失敗拋 ValueError
- 目的：驗證真正 bool
- 位置：[backend/app/planner_core.py:97](../../backend/app/planner_core.py#L97)

### `grade`（第 103 行）

- 輸入：`value`
- 輸出／副作用：原數值；失敗拋 ValueError
- 目的：驗證有限數值成績 0～100
- 位置：[backend/app/planner_core.py:103](../../backend/app/planner_core.py#L103)

### `choice`（第 109 行）

- 輸入：`*allowed`
- 輸出／副作用：parse 函式
- 目的：建立字串列舉驗證器
- 位置：[backend/app/planner_core.py:109](../../backend/app/planner_core.py#L109)

### `choice.parse`（第 110 行）

- 輸入：`value`
- 輸出／副作用：原字串；失敗拋 ValueError
- 目的：驗證輸入屬於外層 allowed 列舉
- 位置：[backend/app/planner_core.py:110](../../backend/app/planner_core.py#L110)

### `shape`（第 117 行）

- 輸入：`data, fields, required=(), defaults=None`
- 輸出／副作用：解析後 dict；失敗拋 Problem
- 目的：驗證物件欄位白名單、必填、nullable 與預設值
- 位置：[backend/app/planner_core.py:117](../../backend/app/planner_core.py#L117)

### `body`（第 132 行）

- 輸入：`empty=False`
- 輸出／副作用：dict 或 None；失敗拋 400／415／422 Problem
- 目的：讀取 request JSON；empty=True 時要求完全無 body
- 位置：[backend/app/planner_core.py:132](../../backend/app/planner_core.py#L132)

### `query`（第 149 行）

- 輸入：`fields, required=()`
- 輸出／副作用：dict；失敗拋 Problem
- 目的：讀取 request.args，拒絕重複且依 schema 解析
- 位置：[backend/app/planner_core.py:149](../../backend/app/planner_core.py#L149)

### `interval`（第 159 行）

- 輸入：`start, end, field='ends_at', max_days=None`
- 輸出／副作用：None；失敗拋 Problem
- 目的：驗證結束晚於開始及可選最大天數
- 位置：[backend/app/planner_core.py:159](../../backend/app/planner_core.py#L159)

### `weekly`（第 164 行）

- 輸入：`value, locations=False`
- 輸出／副作用：時段 dict 陣列；失敗拋 ValueError／Problem
- 目的：驗證每週時段及可選地點；排序 weekday/start/end
- 位置：[backend/app/planner_core.py:164](../../backend/app/planner_core.py#L164)

### `init_planner`（第 214 行）

- 輸入：`db`
- 輸出／副作用：None；資料庫 DDL
- 目的：建立安排資源、唯一索引、講座進度資料表
- 位置：[backend/app/planner_core.py:214](../../backend/app/planner_core.py#L214)

### `unpack`（第 230 行）

- 輸入：`row`
- 輸出／副作用：含 ID/user_id/時間戳的資源 dict；壞資料拋 ValueError
- 目的：讀取 JSON 儲存資料並驗證，補舊待辦預設欄位
- 位置：[backend/app/planner_core.py:230](../../backend/app/planner_core.py#L230)

### `records`（第 270 行）

- 輸入：`db, kind`
- 輸出／副作用：資源 dict 陣列，依 ID 排序
- 目的：列出固定使用者指定 kind 的資源
- 位置：[backend/app/planner_core.py:270](../../backend/app/planner_core.py#L270)

### `owned`（第 275 行）

- 輸入：`db, kind, resource_id`
- 輸出／副作用：資源 dict；不存在拋 404 Problem
- 目的：取得固定使用者擁有的單一資源
- 位置：[backend/app/planner_core.py:275](../../backend/app/planner_core.py#L275)

### `store_resource`（第 282 行）

- 輸入：`db, kind, data, old=None`
- 輸出／副作用：寫入後資源 dict
- 目的：新增／更新資源 JSON、UUID 及時間戳，不自行 commit
- 位置：[backend/app/planner_core.py:282](../../backend/app/planner_core.py#L282)

### `remove`（第 298 行）

- 輸入：`db, kind, resource_id`
- 輸出／副作用：None；DELETE
- 目的：刪除固定使用者指定資源，不自行 commit
- 位置：[backend/app/planner_core.py:298](../../backend/app/planner_core.py#L298)

### `reference`（第 303 行）

- 輸入：`db, table, key, value, field`
- 輸出／副作用：row dict；不存在拋欄位 Problem
- 目的：驗證參照存在並取得資料
- 位置：[backend/app/planner_core.py:303](../../backend/app/planner_core.py#L303)

### `course_snapshot`（第 310 行）

- 輸入：`db, course_id`
- 輸出／副作用：{course_id,name,credits,version_basis}
- 目的：建立課名、學分與內容雜湊快照
- 位置：[backend/app/planner_core.py:310](../../backend/app/planner_core.py#L310)

### `offering`（第 318 行）

- 輸入：`db, offering_id, course_id, semester_id`
- 輸出／副作用：tuple (開課 row dict, meetings 陣列)
- 目的：確認開課班別與課程／學期一致並驗證時段
- 位置：[backend/app/planner_core.py:318](../../backend/app/planner_core.py#L318)

另有 10 個匿名函式，全部逐筆列於 [匿名回呼文件](./callback-reference.md)。

## backend/app/planner_graduation.py

用途：版本化畢業草案、映射、學分分配、講座與地圖設定。

來源：[backend/app/planner_graduation.py:1](../../backend/app/planner_graduation.py#L1)

### `init_graduation`（第 14 行）

- 輸入：`db`
- 輸出／副作用：None；寫 DB；同版本 digest 不同拋 ValueError
- 目的：建立規則文件、課程對照、領域表；讀取快照並防止同版本改內容
- 位置：[backend/app/planner_graduation.py:14](../../backend/app/planner_graduation.py#L14)

### `document`（第 36 行）

- 輸入：`db, rule_id`
- 輸出／副作用：規則 dict；不存在 404 Problem，內容異常 ValueError
- 目的：讀取指定規則並驗證 SHA-256
- 位置：[backend/app/planner_graduation.py:36](../../backend/app/planner_graduation.py#L36)

### `mappings`（第 45 行）

- 輸入：`db, rule_id`
- 輸出／副作用：{source_key:course_id}
- 目的：讀取來源 requirement 到課程 ID 的對照
- 位置：[backend/app/planner_graduation.py:45](../../backend/app/planner_graduation.py#L45)

### `rules`（第 50 行）

- 輸入：`db, rule_id`
- 輸出／副作用：含學分、必修、未映射、通識、學程、講座及範圍的 dict
- 目的：將版本化規則與課程映射組合成 API 資料
- 位置：[backend/app/planner_graduation.py:50](../../backend/app/planner_graduation.py#L50)

### `programs`（第 68 行）

- 輸入：`db, rule_id`
- 輸出／副作用：學程 dict 陣列；合成規則無文件時為 []
- 目的：讀取學程課程與缺少映射的名稱
- 位置：[backend/app/planner_graduation.py:68](../../backend/app/planner_graduation.py#L68)

### `lectures`（第 90 行）

- 輸入：`db`
- 輸出／副作用：講座 dict；未填場次為 None
- 目的：讀取固定使用者講座進度並驗證非負整數
- 位置：[backend/app/planner_graduation.py:90](../../backend/app/planner_graduation.py#L90)

### `make_check`（第 99 行）

- 輸入：`key, name, required, actual, unit='credits', reason=None`
- 輸出／副作用：{check_id,name,required_value,actual_value,remaining_value,unit,status,message}
- 目的：將門檻與實際值轉成達標／未達標／待確認結果
- 位置：[backend/app/planner_graduation.py:99](../../backend/app/planner_graduation.py#L99)

### `progress`（第 107 行）

- 輸入：`db`
- 輸出／副作用：完整畢業進度 dict；無適用規則時 earned_credits=None，標記待確認
- 目的：依使用者規則及已完成且通過的修課快照計算學分／必修／學程／講座
- 位置：[backend/app/planner_graduation.py:107](../../backend/app/planner_graduation.py#L107)

## backend/app/planner_logic.py

用途：資源關聯、變更規則、複習生成與版本控制。

來源：[backend/app/planner_logic.py:1](../../backend/app/planner_logic.py#L1)

### `plan_sessions`（第 14 行）

- 輸入：`db, plan_id`
- 輸出／副作用：study-session dict 陣列
- 目的：取得指定計畫時段並依開始時間／ID 排序
- 位置：[backend/app/planner_logic.py:14](../../backend/app/planner_logic.py#L14)

### `summary`（第 18 行）

- 輸入：`plan, sessions`
- 輸出／副作用：{scheduled_minutes,remaining_minutes}
- 目的：合計已安排與剩餘分鐘，拒絕超出目標的壞資料
- 位置：[backend/app/planner_logic.py:18](../../backend/app/planner_logic.py#L18)

### `output`（第 25 行）

- 輸入：`db, kind, value`
- 輸出／副作用：資源 dict
- 目的：為讀書計畫補分鐘摘要，其他資源原樣返回
- 位置：[backend/app/planner_logic.py:25](../../backend/app/planner_logic.py#L25)

### `sessions_valid`（第 31 行）

- 輸入：`db, plan, sessions, scheduling=True`
- 輸出／副作用：None；不合法拋 Problem
- 目的：驗證整組時段長度、視窗、順序、總量與衝突
- 位置：[backend/app/planner_logic.py:31](../../backend/app/planner_logic.py#L31)

### `validate_plan`（第 60 行）

- 輸入：`plan`
- 輸出／副作用：None；不合法拋 Problem
- 目的：要求考試日期晚於起日且最多相差 60 天
- 位置：[backend/app/planner_logic.py:60](../../backend/app/planner_logic.py#L60)

### `exam_matches`（第 66 行）

- 輸入：`plan, task`
- 輸出／副作用：bool
- 目的：確認待辦為考試、日期及課程符合計畫
- 位置：[backend/app/planner_logic.py:66](../../backend/app/planner_logic.py#L66)

### `save`（第 71 行）

- 輸入：`db, kind, payload, old=None`
- 輸出／副作用：保存後資源 dict；可能連動建立修課紀錄，呼叫端負責交易
- 目的：各資源共用新增／部分更新：驗證關聯、重複、衝突並寫入
- 位置：[backend/app/planner_logic.py:71](../../backend/app/planner_logic.py#L71)

### `delete`（第 176 行）

- 輸入：`db, kind, old`
- 輸出／副作用：None；刪除／連動更新資料
- 目的：驗證刪除關聯限制，清除待辦行程引用或子時段
- 位置：[backend/app/planner_logic.py:176](../../backend/app/planner_logic.py#L176)

### `generate`（第 192 行）

- 輸入：`db, plan`
- 輸出／副作用：{plan_id,plan_version,candidates,scheduled_minutes,remaining_minutes,generation_status,warnings}
- 目的：從空閒時段產生複習候選，不保存
- 位置：[backend/app/planner_logic.py:192](../../backend/app/planner_logic.py#L192)

### `version_matches`（第 215 行）

- 輸入：`plan, version`
- 輸出／副作用：None；不符拋 409 STALE_PLAN_VERSION
- 目的：防止使用過期計畫版本覆寫
- 位置：[backend/app/planner_logic.py:215](../../backend/app/planner_logic.py#L215)

### `session_result`（第 220 行）

- 輸入：`db, plan`
- 輸出／副作用：{plan_id,plan_version,sessions,scheduled_minutes,remaining_minutes}
- 目的：組合已保存時段、版本及分鐘摘要
- 位置：[backend/app/planner_logic.py:220](../../backend/app/planner_logic.py#L220)

### `replace_sessions`（第 225 行）

- 輸入：`db, plan, sessions, version`
- 輸出／副作用：session_result dict；寫 DB，空陣列會清空
- 目的：驗證版本和新時段，整組取代並遞增計畫版本
- 位置：[backend/app/planner_logic.py:225](../../backend/app/planner_logic.py#L225)

另有 3 個匿名函式，全部逐筆列於 [匿名回呼文件](./callback-reference.md)。

## backend/app/planner_openapi.py

用途：安排端點的 OpenAPI request schema 與路由文件。

來源：[backend/app/planner_openapi.py:1](../../backend/app/planner_openapi.py#L1)

### `obj`（第 8 行）

- 輸入：`properties, required=(), **extra`
- 輸出／副作用：schema dict
- 目的：建立禁止額外欄位的 OpenAPI object schema
- 位置：[backend/app/planner_openapi.py:8](../../backend/app/planner_openapi.py#L8)

### `array`（第 12 行）

- 輸入：`items, minimum=0`
- 輸出／副作用：schema dict
- 目的：建立陣列 schema 與最少元素數
- 位置：[backend/app/planner_openapi.py:12](../../backend/app/planner_openapi.py#L12)

### `enum`（第 16 行）

- 輸入：`*values`
- 輸出／副作用：schema dict
- 目的：建立字串列舉 schema
- 位置：[backend/app/planner_openapi.py:16](../../backend/app/planner_openapi.py#L16)

### `resource_schema`（第 33 行）

- 輸入：`kind, patch=False`
- 輸出／副作用：schema dict
- 目的：由 RESOURCE 欄位白名單建立新增／PATCH 文件
- 位置：[backend/app/planner_openapi.py:33](../../backend/app/planner_openapi.py#L33)

### `register_docs`（第 75 行）

- 輸入：`app, api`
- 輸出／副作用：None；修改 api.spec
- 目的：為動態資源與計算端點註冊 OpenAPI 文件
- 位置：[backend/app/planner_openapi.py:75](../../backend/app/planner_openapi.py#L75)

### `register_docs.add_path`（第 80 行）

- 輸入：`path, operations`
- 輸出／副作用：None；修改 api.spec
- 目的：將 Flask 已有路由對應到 OpenAPI path
- 位置：[backend/app/planner_openapi.py:80](../../backend/app/planner_openapi.py#L80)

### `register_docs.operation`（第 82 行）

- 輸入：`summary, status=200, schema=None, params=(), output=None`
- 輸出／副作用：operation dict
- 目的：組成 summary、參數、requestBody 與成功／錯誤回應規格
- 位置：[backend/app/planner_openapi.py:82](../../backend/app/planner_openapi.py#L82)

### `register_docs.param`（第 96 行）

- 輸入：`name, schema=TEXT, required=False, location='query'`
- 輸出／副作用：{name,in,required,schema}
- 目的：組成路徑或查詢參數定義
- 位置：[backend/app/planner_openapi.py:96](../../backend/app/planner_openapi.py#L96)

## backend/app/planner_schedule.py

用途：台北時區的行事曆、重疊、空檔與時間展開引擎。

來源：[backend/app/planner_schedule.py:1](../../backend/app/planner_schedule.py#L1)

### `merge`（第 11 行）

- 輸入：`intervals`
- 輸出／副作用：[(start,end), ...]
- 目的：排序並合併重疊或相接時間區間
- 位置：[backend/app/planner_schedule.py:11](../../backend/app/planner_schedule.py#L11)

### `subtract`（第 21 行）

- 輸入：`windows, busy`
- 輸出／副作用：剩餘區間陣列
- 目的：從允許視窗扣除忙碌區間
- 位置：[backend/app/planner_schedule.py:21](../../backend/app/planner_schedule.py#L21)

### `minutes`（第 39 行）

- 輸入：`start, end`
- 輸出／副作用：int，向下取整
- 目的：計算時間差的完整分鐘數
- 位置：[backend/app/planner_schedule.py:39](../../backend/app/planner_schedule.py#L39)

### `overlap`（第 43 行）

- 輸入：`a, b, c, d`
- 輸出／副作用：bool；邊界相接不算衝突
- 目的：判斷兩個半開區間 [a,b)、[c,d) 是否重疊
- 位置：[backend/app/planner_schedule.py:43](../../backend/app/planner_schedule.py#L43)

### `semester_dates`（第 47 行）

- 輸入：`db, semester_id`
- 輸出／副作用：tuple (date, date)
- 目的：讀取並驗證學期起訖與台北時區
- 位置：[backend/app/planner_schedule.py:47](../../backend/app/planner_schedule.py#L47)

### `expand`（第 58 行）

- 輸入：`meetings, first, last, prefix, title`
- 輸出／副作用：事件 dict 陣列
- 目的：將每週 meeting 展開成 first～last（含尾日）的事件
- 位置：[backend/app/planner_schedule.py:58](../../backend/app/planner_schedule.py#L58)

### `occupied`（第 72 行）

- 輸入：`db, start, end, exclude=(), ignore_entries=(), ignore_enrollments=(), ignore_plan=None`
- 輸出／副作用：tuple (排序事件陣列, 未知課表警告陣列)
- 目的：整合課表、修課、私人行程與複習；去重並套用排除條件
- 位置：[backend/app/planner_schedule.py:72](../../backend/app/planner_schedule.py#L72)

### `check`（第 115 行）

- 輸入：`db, start, end, **kwargs`
- 輸出／副作用：{has_conflict,check_complete,conflicts,warnings}
- 目的：計算實際重疊區間與檢查完整性
- 位置：[backend/app/planner_schedule.py:115](../../backend/app/planner_schedule.py#L115)

### `reject_conflicts`（第 124 行）

- 輸入：`db, start, end, **kwargs`
- 輸出／副作用：warnings 陣列；衝突拋 409 Problem
- 目的：拒絕已知時間衝突，允許未知時段以警告呈現
- 位置：[backend/app/planner_schedule.py:124](../../backend/app/planner_schedule.py#L124)

### `validate_exclude`（第 131 行）

- 輸入：`db, data, start, end`
- 輸出／副作用：空 tuple 或 {(source_type,source_id)} set
- 目的：驗證被排除來源存在且屬於本人；start/end 目前未使用
- 位置：[backend/app/planner_schedule.py:131](../../backend/app/planner_schedule.py#L131)

### `calendar`（第 151 行）

- 輸入：`db, first, last`
- 輸出／副作用：{from,to,timezone,events,task_deadlines,warnings}
- 目的：產生日期範圍內事件及待辦截止列表
- 位置：[backend/app/planner_schedule.py:151](../../backend/app/planner_schedule.py#L151)

### `available`（第 160 行）

- 輸入：`db, start, end, windows, minimum=1, ignore_plan=None`
- 輸出／副作用：{free_slots,total_free_minutes,check_complete,warnings}
- 目的：扣除忙碌時間並向內取整分鐘，保留符合最短時長空檔
- 位置：[backend/app/planner_schedule.py:160](../../backend/app/planner_schedule.py#L160)

### `plan_windows`（第 177 行）

- 輸入：`plan`
- 輸出／副作用：datetime 區間陣列
- 目的：將計畫每週視窗展開到考試前一天並合併
- 位置：[backend/app/planner_schedule.py:177](../../backend/app/planner_schedule.py#L177)

另有 2 個匿名函式，全部逐筆列於 [匿名回呼文件](./callback-reference.md)。

## backend/app/profile.py

用途：固定使用者個人資料 GET/PATCH 與回應 schema。

來源：[backend/app/profile.py:1](../../backend/app/profile.py#L1)

類別／schema：`ProfileSchema`, `ResponseSchema`, `FieldErrorSchema`, `ErrorDetailSchema`, `ProfileErrorSchema`, `InputError`, `Me`。只宣告欄位的 schema 沒有自行定義方法；不把第三方繼承方法算成本專案函式。

### `InputError.__init__`（第 53 行）

- 輸入：`self, fields, status=422, code='VALIDATION_ERROR', message='輸入資料不合法'`
- 輸出／副作用：None；建立 InputError 實例屬性
- 目的：保存輸入錯誤的欄位、HTTP 狀態與訊息
- 位置：[backend/app/profile.py:53](../../backend/app/profile.py#L53)

### `field_error`（第 57 行）

- 輸入：`field, reason`
- 輸出／副作用：{field, reason}
- 目的：組成單欄錯誤
- 位置：[backend/app/profile.py:57](../../backend/app/profile.py#L57)

### `parse_patch`（第 61 行）

- 輸入：`無顯式參數`
- 輸出／副作用：payload dict；失敗拋 InputError（400／415／422）
- 目的：讀取 request，驗證 JSON、可修改欄位與嚴格型別
- 位置：[backend/app/profile.py:61](../../backend/app/profile.py#L61)

### `validate_references`（第 83 行）

- 輸入：`db, profile`
- 輸出／副作用：None；失敗拋 InputError
- 目的：檢查系所、入學年、學期是否存在
- 位置：[backend/app/profile.py:83](../../backend/app/profile.py#L83)

### `find_rule`（第 96 行）

- 輸入：`db, profile`
- 輸出／副作用：rule_set ID 字串或 None
- 目的：依系所及入學年度尋找畢業規則
- 位置：[backend/app/profile.py:96](../../backend/app/profile.py#L96)

### `make_response_data`（第 104 行）

- 輸入：`db, profile`
- 輸出／副作用：{data: 個人資料、profile_complete、rule_status}；異常拋錯
- 目的：確認資料完整性與規則一致，組成且驗證回應
- 位置：[backend/app/profile.py:104](../../backend/app/profile.py#L104)

### `handle_me`（第 119 行）

- 輸入：`patch=False`
- 輸出／副作用：資料 dict，或 (JSON Response, 錯誤 HTTP status)；PATCH 寫資料
- 目的：以單一交易讀取或部分更新固定使用者
- 位置：[backend/app/profile.py:119](../../backend/app/profile.py#L119)

### `Me.get`（第 155 行）

- 輸入：`self`
- 輸出／副作用：handle_me() 的結果
- 目的：處理 GET /api/v1/me
- 位置：[backend/app/profile.py:155](../../backend/app/profile.py#L155)

裝飾器（含路由／fixture／測試參數）：

```python
@routes.response(200, ResponseSchema)
@routes.alt_response(500, schema=ProfileErrorSchema)
```

### `Me.patch`（第 169 行）

- 輸入：`self`
- 輸出／副作用：handle_me(patch=True) 的結果
- 目的：處理 PATCH /api/v1/me
- 位置：[backend/app/profile.py:169](../../backend/app/profile.py#L169)

裝飾器（含路由／fixture／測試參數）：

```python
@routes.doc(requestBody={'required': True, 'content': {'application/json': {'schema': {'type': 'object', 'minProperties': 1, 'additionalProperties': False, 'properties': {'department_id': {'type': 'string'}, 'admission_year': {'type': 'integer'}, 'current_semester_id': {'type': 'string'}}}}}})
@routes.response(200, ResponseSchema)
@routes.alt_response(400, schema=ProfileErrorSchema)
@routes.alt_response(415, schema=ProfileErrorSchema)
@routes.alt_response(422, schema=ProfileErrorSchema)
@routes.alt_response(500, schema=ProfileErrorSchema)
```

## backend/pytest.ini

用途：pytest 測試搜尋、Python 路徑與執行設定。

來源：[backend/pytest.ini:1](../../backend/pytest.ini#L1)

沒有自行宣告的具名函式。這是資料／設定／樣式／資產，或直接執行的模組／腳本。

## backend/requirements-dev.in

用途：開發／測試直接依賴。

來源：[backend/requirements-dev.in:1](../../backend/requirements-dev.in#L1)

沒有自行宣告的具名函式。這是資料／設定／樣式／資產，或直接執行的模組／腳本。

## backend/requirements-dev.lock.txt

用途：開發／測試完整鎖定依賴版本。

來源：[backend/requirements-dev.lock.txt:1](../../backend/requirements-dev.lock.txt#L1)

沒有自行宣告的具名函式。這是資料／設定／樣式／資產，或直接執行的模組／腳本。

## backend/requirements.in

用途：後端執行期直接依賴範圍。

來源：[backend/requirements.in:1](../../backend/requirements.in#L1)

沒有自行宣告的具名函式。這是資料／設定／樣式／資產，或直接執行的模組／腳本。

## backend/requirements.lock.txt

用途：執行期精確依賴版本。

來源：[backend/requirements.lock.txt:1](../../backend/requirements.lock.txt#L1)

沒有自行宣告的具名函式。這是資料／設定／樣式／資產，或直接執行的模組／腳本。

## backend/tests/conftest.py

用途：pytest hooks、證據 fixture、版本與來源雜湊報告。

來源：[backend/tests/conftest.py:1](../../backend/tests/conftest.py#L1)

### `pytest_addoption`（第 18 行）

- 輸入：`parser`
- 輸出／副作用：None；修改 parser
- 目的：註冊 --evidence 命令列參數
- 位置：[backend/tests/conftest.py:18](../../backend/tests/conftest.py#L18)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def pytest_addoption(parser):
    parser.addoption("--evidence", help="Write test outcomes and actual HTTP exchanges as JSON")
```

</details>

### `pytest_sessionstart`（第 22 行）

- 輸入：`session`
- 輸出／副作用：None；更新 REPORT
- 目的：記錄原始碼 hash、Git、環境、套件與啟動時間
- 位置：[backend/tests/conftest.py:22](../../backend/tests/conftest.py#L22)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def pytest_sessionstart(session):
    paths = sorted(path for folder in ("backend/app", "backend/tests", "scripts")
                   for path in (ROOT / folder).rglob("*") if path.suffix in (".py", ".sh", ".json"))
    paths += [ROOT / "backend/requirements-dev.lock.txt", ROOT / "backend/pytest.ini"]
    hashes = {str(path.relative_to(ROOT)): hashlib.sha256(path.read_bytes()).hexdigest()
              for path in paths}
    REPORT.update({
        "started_at": datetime.now().astimezone().isoformat(),
        "base_commit": subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=ROOT, text=True).strip(),
        "branch": subprocess.check_output(["git", "branch", "--show-current"], cwd=ROOT, text=True).strip(),
        "version_note": "Uncommitted working tree; source hashes identify tested content, not HEAD alone.",
        "source_sha256": hashes,
        "source_fingerprint": hashlib.sha256(json.dumps(hashes, sort_keys=True).encode()).hexdigest(),
        "python": platform.python_version(), "sqlite": sqlite3.sqlite_version,
        "packages": {name: version(name) for name in ("Flask", "flask-smorest", "marshmallow", "pytest")},
        "command": "./scripts/test-backend.sh " + " ".join(session.config.invocation_params.args),
    })
```

</details>

### `evidence`（第 42 行）

- 輸入：`request`
- 輸出／副作用：可變 list
- 目的：提供測試專用證據陣列並附在 node
- 位置：[backend/tests/conftest.py:42](../../backend/tests/conftest.py#L42)

裝飾器（含路由／fixture／測試參數）：

```python
@pytest.fixture
```

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def evidence(request):
    records = []
    request.node.evidence_records = records
    return records
```

</details>

### `pytest_runtest_makereport`（第 49 行）

- 輸入：`item, call`
- 輸出／副作用：generator：yield 給 pytest 後更新 REPORT
- 目的：hookwrapper 蒐集測試階段結果與證據
- 位置：[backend/tests/conftest.py:49](../../backend/tests/conftest.py#L49)

裝飾器（含路由／fixture／測試參數）：

```python
@pytest.hookimpl(hookwrapper=True)
```

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def pytest_runtest_makereport(item, call):
    result = yield
    report = result.get_result()
    if report.when == "call" or report.failed or report.skipped:
        REPORT["tests"].append({
            "id": item.nodeid, "phase": report.when, "outcome": report.outcome,
            "duration_seconds": report.duration,
            "reason": str(report.longrepr) if report.failed or report.skipped else None,
            "records": getattr(item, "evidence_records", []),
        })
```

</details>

### `pytest_sessionfinish`（第 61 行）

- 輸入：`session, exitstatus`
- 輸出／副作用：None；可寫檔
- 目的：若指定 --evidence，將 REPORT 寫入 JSON
- 位置：[backend/tests/conftest.py:61](../../backend/tests/conftest.py#L61)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def pytest_sessionfinish(session, exitstatus):
    target = session.config.getoption("--evidence")
    if target:
        REPORT.update(finished_at=datetime.now().astimezone().isoformat(), exit_code=int(exitstatus))
        path = Path(target)
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(json.dumps(REPORT, ensure_ascii=False, indent=2) + "\n")
```

</details>

## backend/tests/test_app.py

用途：健康檢查、文件與 echo 驗證。

來源：[backend/tests/test_app.py:1](../../backend/tests/test_app.py#L1)

### `test_health_and_documentation_are_available_locally`（第 4 行）

- 輸入：`無顯式參數`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 health and documentation are available locally；具體案例與斷言如下。
- 位置：[backend/tests/test_app.py:4](../../backend/tests/test_app.py#L4)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_health_and_documentation_are_available_locally():
    client = create_app({"TESTING": True}).test_client()
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json["status"] == "ok"
    spec = client.get("/openapi.json")
    assert spec.status_code == 200
    assert "/api/dev/echo" in spec.json["paths"]
    docs = client.get("/docs")
    assert docs.status_code == 200
    assert b"/swagger-assets/" in docs.data
    for name in ("swagger-ui.css", "swagger-ui-bundle.js", "swagger-ui-standalone-preset.js"):
        assert client.get("/swagger-assets/" + name).status_code == 200
```

</details>

### `test_json_validation_and_unicode_roundtrip`（第 19 行）

- 輸入：`無顯式參數`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 json validation and unicode roundtrip；具體案例與斷言如下。
- 位置：[backend/tests/test_app.py:19](../../backend/tests/test_app.py#L19)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_json_validation_and_unicode_roundtrip():
    client = create_app({"TESTING": True}).test_client()
    good = client.post("/api/dev/echo", json={"message": "測試資料"})
    assert good.status_code == 200
    assert good.json == {"message": "測試資料"}
    for payload in ({}, {"message": ""}, {"message": 123}, {"message": "ok", "extra": True}):
        response = client.post("/api/dev/echo", json=payload)
        assert response.status_code == 422
        assert response.json["errors"]["json"]
```

</details>

## backend/tests/test_catalog.py

用途：目錄查詢、過濾、唯讀性、schema、升級及 HTTP 測試。

來源：[backend/tests/test_catalog.py:1](../../backend/tests/test_catalog.py#L1)

### `catalog_app`（第 26 行）

- 輸入：`tmp_path`
- 輸出／副作用：Flask app fixture
- 目的：建立課程測試 app 與暫存資料庫
- 位置：[backend/tests/test_catalog.py:26](../../backend/tests/test_catalog.py#L26)

裝飾器（含路由／fixture／測試參數）：

```python
@pytest.fixture
```

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def catalog_app(tmp_path):
    app = create_app({"TESTING": True, "DATABASE": str(tmp_path / "catalog.sqlite3")})
    with app.app_context():
        init_db()
    return app
```

</details>

### `mutate`（第 34 行）

- 輸入：`catalog_app, evidence`
- 輸出／副作用：內層 run 函式
- 目的：建立可修改測試資料庫的工具
- 位置：[backend/tests/test_catalog.py:34](../../backend/tests/test_catalog.py#L34)

裝飾器（含路由／fixture／測試參數）：

```python
@pytest.fixture
```

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def mutate(catalog_app, evidence):
    def run(sql, args=(), foreign_keys=True):
        with sqlite3.connect(catalog_app.config["DATABASE"]) as db:
            db.execute(f"PRAGMA foreign_keys = {'ON' if foreign_keys else 'OFF'}")
            db.execute(sql, args)
        evidence.append({"setup_sql": sql, "parameters": args, "foreign_keys": foreign_keys})
    return run
```

</details>

### `mutate.run`（第 35 行）

- 輸入：`sql, args=(), foreign_keys=True`
- 輸出／副作用：None；寫暫存 DB
- 目的：執行測試 SQL 並記錄建置證據
- 位置：[backend/tests/test_catalog.py:35](../../backend/tests/test_catalog.py#L35)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def run(sql, args=(), foreign_keys=True):
        with sqlite3.connect(catalog_app.config["DATABASE"]) as db:
            db.execute(f"PRAGMA foreign_keys = {'ON' if foreign_keys else 'OFF'}")
            db.execute(sql, args)
        evidence.append({"setup_sql": sql, "parameters": args, "foreign_keys": foreign_keys})
```

</details>

### `api`（第 44 行）

- 輸入：`catalog_app, evidence`
- 輸出／副作用：內層 call 或 get 函式
- 目的：建立 API 呼叫、狀態斷言及證據蒐集工具
- 位置：[backend/tests/test_catalog.py:44](../../backend/tests/test_catalog.py#L44)

裝飾器（含路由／fixture／測試參數）：

```python
@pytest.fixture
```

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def api(catalog_app, evidence):
    def get(path, query=None, status=200, stop="L4"):
        db_path = Path(catalog_app.config["DATABASE"])
        before = hashlib.sha256(db_path.read_bytes()).hexdigest()
        trace = []
        from app.db import get_db
        with catalog_app.app_context():
            get_db().set_trace_callback(trace.append)
            response = catalog_app.test_client().get(BASE + path, query_string=query)
        after = hashlib.sha256(db_path.read_bytes()).hexdigest()
        evidence.append({"transport": "Flask test client", "method": "GET", "path": BASE + path,
                         "query": query, "expected_status": status, "expected_stop": stop,
                         "actual_status": response.status_code, "actual_body": response.json,
                         "database_sha256_before": before, "database_sha256_after": after,
                         "sql_trace": trace})
        assert before == after, "Read endpoint modified the database"
        assert response.status_code == status
        assert not any(s.lstrip().upper().startswith(("INSERT", "UPDATE", "DELETE", "CREATE", "ALTER", "DROP", "REPLACE")) for s in trace)
        if stop == "L1":
            assert trace == []
        if status != 200:
            assert set(response.json) == {"error"}
            assert set(response.json["error"]) == {"code", "message", "fields"}
            if status in (404, 500):
                assert response.json["error"]["fields"] == []
        elif isinstance(response.json["data"], list):
            assert response.json["meta"]["count"] == len(response.json["data"])
        return response.json
    return get
```

</details>

### `api.get`（第 45 行）

- 輸入：`path, query=None, status=200, stop='L4'`
- 輸出／副作用：response.json
- 目的：呼叫目錄 GET API 並檢查唯讀性／回應契約
- 位置：[backend/tests/test_catalog.py:45](../../backend/tests/test_catalog.py#L45)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def get(path, query=None, status=200, stop="L4"):
        db_path = Path(catalog_app.config["DATABASE"])
        before = hashlib.sha256(db_path.read_bytes()).hexdigest()
        trace = []
        from app.db import get_db
        with catalog_app.app_context():
            get_db().set_trace_callback(trace.append)
            response = catalog_app.test_client().get(BASE + path, query_string=query)
        after = hashlib.sha256(db_path.read_bytes()).hexdigest()
        evidence.append({"transport": "Flask test client", "method": "GET", "path": BASE + path,
                         "query": query, "expected_status": status, "expected_stop": stop,
                         "actual_status": response.status_code, "actual_body": response.json,
                         "database_sha256_before": before, "database_sha256_after": after,
                         "sql_trace": trace})
        assert before == after, "Read endpoint modified the database"
        assert response.status_code == status
        assert not any(s.lstrip().upper().startswith(("INSERT", "UPDATE", "DELETE", "CREATE", "ALTER", "DROP", "REPLACE")) for s in trace)
        if stop == "L1":
            assert trace == []
        if status != 200:
            assert set(response.json) == {"error"}
            assert set(response.json["error"]) == {"code", "message", "fields"}
            if status in (404, 500):
                assert response.json["error"]["fields"] == []
        elif isinstance(response.json["data"], list):
            assert response.json["meta"]["count"] == len(response.json["data"])
        return response.json
```

</details>

### `test_S01_all_semesters_sorted`（第 75 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 all semesters sorted；具體案例與斷言如下。
- 位置：[backend/tests/test_catalog.py:75](../../backend/tests/test_catalog.py#L75)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_S01_all_semesters_sorted(api):
    rows = api("semesters")["data"]
    assert [r["semester_id"] for r in rows] == ["semester-115-1", "semester-115-2", "semester-114-2"]
    assert rows[0] == {"semester_id": SEMESTER, "academic_year": 115, "term": "1",
                       "starts_on": "2026-09-01", "ends_on": "2027-01-31", "timezone": "Asia/Taipei"}
```

</details>

### `test_S02_filter_year`（第 82 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 filter year；具體案例與斷言如下。
- 位置：[backend/tests/test_catalog.py:82](../../backend/tests/test_catalog.py#L82)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_S02_filter_year(api):
    rows = api("semesters", {"academic_year": "115"})["data"]
    assert len(rows) == 2 and all(r["academic_year"] == 115 for r in rows)
```

</details>

### `test_S03_invalid_year`（第 88 行）

- 輸入：`api, year`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 invalid year；具體案例與斷言如下。
- 位置：[backend/tests/test_catalog.py:88](../../backend/tests/test_catalog.py#L88)

裝飾器（含路由／fixture／測試參數）：

```python
@pytest.mark.parametrize('year', ['abc', '0', '-1', '115.0', 'true', '', ' 115', '+115'])
```

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_S03_invalid_year(api, year):
    body = api("semesters", {"academic_year": year}, 422, "L1")
    assert body["error"]["fields"][0]["field"] == "academic_year"
```

</details>

### `test_S04_year_without_data`（第 94 行）

- 輸入：`api, year`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 year without data；具體案例與斷言如下。
- 位置：[backend/tests/test_catalog.py:94](../../backend/tests/test_catalog.py#L94)

裝飾器（含路由／fixture／測試參數）：

```python
@pytest.mark.parametrize('year', ['999', '9' * 100])
```

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_S04_year_without_data(api, year):
    assert api("semesters", {"academic_year": year}) == {"data": [], "meta": {"count": 0}}
```

</details>

### `test_S05_invalid_stored_dates`（第 99 行）

- 輸入：`api, mutate, value`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 invalid stored dates；具體案例與斷言如下。
- 位置：[backend/tests/test_catalog.py:99](../../backend/tests/test_catalog.py#L99)

裝飾器（含路由／fixture／測試參數）：

```python
@pytest.mark.parametrize('value', ['2020-01-01', '2027-02-30', '2027-1-31'])
```

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_S05_invalid_stored_dates(api, mutate, value):
    mutate("UPDATE semesters SET ends_on=? WHERE id=?", (value, SEMESTER))
    api("semesters", status=500)
```

</details>

### `test_C01_all_courses_without_implicit_rule`（第 104 行）

- 輸入：`api, catalog_app`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 all courses without implicit rule；具體案例與斷言如下。
- 位置：[backend/tests/test_catalog.py:104](../../backend/tests/test_catalog.py#L104)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_C01_all_courses_without_implicit_rule(api, catalog_app):
    client = catalog_app.test_client()
    assert client.patch(BASE + "me", json={"department_id": "dept-csie", "admission_year": 115,
                                          "current_semester_id": SEMESTER}).status_code == 200
    rows = api("courses")["data"]
    assert len(rows) == 6 and all(r["classification"] is None for r in rows)
    assert [r["course_id"] for r in rows] == sorted(r["course_id"] for r in rows)
    assert rows[0]["course_code"] is None
    assert rows[2]["credits"] == 2.5 and rows[4]["credits"] == 0
    assert rows[5]["offering_department_id"] is None
```

</details>

### `test_C02_search_name_or_code`（第 118 行）

- 輸入：`api, q, ids`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 search name or code；具體案例與斷言如下。
- 位置：[backend/tests/test_catalog.py:118](../../backend/tests/test_catalog.py#L118)

裝飾器（含路由／fixture／測試參數）：

```python
@pytest.mark.parametrize('q,ids', [('資料', [COURSE, 'course-demo-004']), (' demo-prog ', ['course-demo-002'])])
```

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_C02_search_name_or_code(api, q, ids):
    assert [r["course_id"] for r in api("courses", {"q": q})["data"]] == ids
```

</details>

### `test_C03_no_matches_literal_search`（第 123 行）

- 輸入：`api, q`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 no matches literal search；具體案例與斷言如下。
- 位置：[backend/tests/test_catalog.py:123](../../backend/tests/test_catalog.py#L123)

裝飾器（含路由／fixture／測試參數）：

```python
@pytest.mark.parametrize('q', ['不存在', '%', '_', "' OR 1=1 --"])
```

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_C03_no_matches_literal_search(api, q):
    assert api("courses", {"q": q}) == {"data": [], "meta": {"count": 0}}
```

</details>

### `test_C04_invalid_search`（第 128 行）

- 輸入：`api, q`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 invalid search；具體案例與斷言如下。
- 位置：[backend/tests/test_catalog.py:128](../../backend/tests/test_catalog.py#L128)

裝飾器（含路由／fixture／測試參數）：

```python
@pytest.mark.parametrize('q', ['', '  ', '字' * 101])
```

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_C04_invalid_search(api, q):
    api("courses", {"q": q}, 422, "L1")
```

</details>

### `test_C05_invalid_department`（第 132 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 invalid department；具體案例與斷言如下。
- 位置：[backend/tests/test_catalog.py:132](../../backend/tests/test_catalog.py#L132)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_C05_invalid_department(api):
    body = api("courses", {"department_id": "unknown"}, 422, "L2")
    assert body["error"]["fields"] == [{"field": "department_id", "reason": "系所不存在"}]
```

</details>

### `test_C06_invalid_rule`（第 138 行）

- 輸入：`api, path`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 invalid rule；具體案例與斷言如下。
- 位置：[backend/tests/test_catalog.py:138](../../backend/tests/test_catalog.py#L138)

裝飾器（含路由／fixture／測試參數）：

```python
@pytest.mark.parametrize('path', ['courses', 'courses/' + COURSE])
```

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_C06_invalid_rule(api, path):
    body = api(path, {"rule_set_id": "unknown"}, 422, "L2")
    assert body["error"]["fields"] == [{"field": "rule_set_id", "reason": "規則不存在"}]
```

</details>

### `test_C07_unclassified_retained`（第 143 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 unclassified retained；具體案例與斷言如下。
- 位置：[backend/tests/test_catalog.py:143](../../backend/tests/test_catalog.py#L143)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_C07_unclassified_retained(api):
    rows = api("courses", {"rule_set_id": RULE})["data"]
    assert len(rows) == 6
    assert rows[2]["classification"] == {"rule_set_id": RULE, "credit_category": None, "status": "unclassified"}
```

</details>

### `test_C08_detail`（第 149 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 detail；具體案例與斷言如下。
- 位置：[backend/tests/test_catalog.py:149](../../backend/tests/test_catalog.py#L149)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_C08_detail(api):
    row = api("courses/" + COURSE, {"rule_set_id": RULE})["data"]
    assert row == {"course_id": COURSE, "course_code": None, "name": "資料結構", "credits": 3,
                   "offering_department_id": "dept-csie", "classification": {"rule_set_id": RULE,
                   "credit_category": "department_required", "status": "classified"},
                   "prerequisites": {"status": "unknown", "mode": None, "course_ids": None, "source": None}}
```

</details>

### `test_C09_missing_course`（第 157 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 missing course；具體案例與斷言如下。
- 位置：[backend/tests/test_catalog.py:157](../../backend/tests/test_catalog.py#L157)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_C09_missing_course(api):
    assert api("courses/unknown", status=404, stop="L3")["error"]["code"] == "COURSE_NOT_FOUND"
```

</details>

### `test_C10_unknown_prerequisites`（第 161 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 unknown prerequisites；具體案例與斷言如下。
- 位置：[backend/tests/test_catalog.py:161](../../backend/tests/test_catalog.py#L161)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_C10_unknown_prerequisites(api):
    assert api("courses/" + COURSE)["data"]["prerequisites"] == {
        "status": "unknown", "mode": None, "course_ids": None, "source": None}
```

</details>

### `test_C11_confirmed_no_prerequisites`（第 166 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 confirmed no prerequisites；具體案例與斷言如下。
- 位置：[backend/tests/test_catalog.py:166](../../backend/tests/test_catalog.py#L166)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_C11_confirmed_no_prerequisites(api):
    p = api("courses/course-demo-002")["data"]["prerequisites"]
    assert p["status"] == "none" and p["course_ids"] == [] and p["mode"] is None
    assert "測試" in p["source"]
```

</details>

### `test_C12_known_prerequisites`（第 173 行）

- 輸入：`api, course, mode`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 known prerequisites；具體案例與斷言如下。
- 位置：[backend/tests/test_catalog.py:173](../../backend/tests/test_catalog.py#L173)

裝飾器（含路由／fixture／測試參數）：

```python
@pytest.mark.parametrize('course,mode', [('course-demo-004', 'all'), ('course-demo-005', 'any')])
```

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_C12_known_prerequisites(api, course, mode):
    p = api("courses/" + course)["data"]["prerequisites"]
    assert p["status"] == "known" and p["mode"] == mode and "測試" in p["source"]
    assert p["course_ids"] == ["course-demo-002", "course-demo-003"]
    for course_id in p["course_ids"]:
        api("courses/" + course_id)
```

</details>

### `test_C13_list_detail_consistency`（第 182 行）

- 輸入：`api, rule`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 list detail consistency；具體案例與斷言如下。
- 位置：[backend/tests/test_catalog.py:182](../../backend/tests/test_catalog.py#L182)

裝飾器（含路由／fixture／測試參數）：

```python
@pytest.mark.parametrize('rule', [None, RULE, 'rules-demo-114-v1'])
```

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_C13_list_detail_consistency(api, rule):
    query = {"rule_set_id": rule} if rule else None
    for row in api("courses", query)["data"]:
        detail = api("courses/" + row["course_id"], query)["data"]
        assert {k: v for k, v in detail.items() if k != "prerequisites"} == row
```

</details>

### `test_C14_rule_specific_classification`（第 189 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 rule specific classification；具體案例與斷言如下。
- 位置：[backend/tests/test_catalog.py:189](../../backend/tests/test_catalog.py#L189)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_C14_rule_specific_classification(api):
    for rule, category in [(RULE, "department_required"), ("rules-demo-114-v1", "free_elective")]:
        assert api("courses/" + COURSE, {"rule_set_id": rule})["data"]["classification"] == {
            "rule_set_id": rule, "credit_category": category, "status": "classified"}
```

</details>

### `test_O01_offerings_for_semester`（第 195 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 offerings for semester；具體案例與斷言如下。
- 位置：[backend/tests/test_catalog.py:195](../../backend/tests/test_catalog.py#L195)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_O01_offerings_for_semester(api):
    rows = api("course-offerings", {"semester_id": SEMESTER})["data"]
    assert len(rows) == 4 and all(r["semester_id"] == SEMESTER for r in rows)
    assert [(r["course_id"], r["offering_id"]) for r in rows] == sorted((r["course_id"], r["offering_id"]) for r in rows)
    for row in rows:
        assert row["course_name"] == api("courses/" + row["course_id"])["data"]["name"]
        meetings = row["class_meetings"]
        assert [(m["weekday"], m["start_time"]) for m in meetings] == sorted((m["weekday"], m["start_time"]) for m in meetings)
```

</details>

### `test_O02_missing_semester`（第 205 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 missing semester；具體案例與斷言如下。
- 位置：[backend/tests/test_catalog.py:205](../../backend/tests/test_catalog.py#L205)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_O02_missing_semester(api):
    assert api("course-offerings", status=422, stop="L1")["error"]["fields"] == [
        {"field": "semester_id", "reason": "此欄位為必填"}]
```

</details>

### `test_O03_invalid_semester`（第 210 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 invalid semester；具體案例與斷言如下。
- 位置：[backend/tests/test_catalog.py:210](../../backend/tests/test_catalog.py#L210)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_O03_invalid_semester(api):
    api("course-offerings", {"semester_id": "unknown"}, 422, "L2")
```

</details>

### `test_O04_semester_without_offerings`（第 214 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 semester without offerings；具體案例與斷言如下。
- 位置：[backend/tests/test_catalog.py:214](../../backend/tests/test_catalog.py#L214)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_O04_semester_without_offerings(api):
    assert api("course-offerings", {"semester_id": "semester-115-2"}) == {"data": [], "meta": {"count": 0}}
```

</details>

### `test_O05_invalid_course`（第 218 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 invalid course；具體案例與斷言如下。
- 位置：[backend/tests/test_catalog.py:218](../../backend/tests/test_catalog.py#L218)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_O05_invalid_course(api):
    api("course-offerings", {"semester_id": SEMESTER, "course_id": "unknown"}, 422, "L2")
```

</details>

### `test_O06_multiple_sections`（第 222 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 multiple sections；具體案例與斷言如下。
- 位置：[backend/tests/test_catalog.py:222](../../backend/tests/test_catalog.py#L222)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_O06_multiple_sections(api):
    rows = api("course-offerings", {"semester_id": SEMESTER, "course_id": COURSE})["data"]
    assert [r["section_name"] for r in rows] == ["A班", "B班"]
    assert len(set(r["offering_id"] for r in rows)) == 2
```

</details>

### `test_O07_multiple_meetings_count_offerings`（第 228 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 multiple meetings count offerings；具體案例與斷言如下。
- 位置：[backend/tests/test_catalog.py:228](../../backend/tests/test_catalog.py#L228)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_O07_multiple_meetings_count_offerings(api):
    body = api("course-offerings", {"semester_id": SEMESTER, "course_id": "course-demo-004"})
    assert body["meta"]["count"] == 1 and len(body["data"][0]["class_meetings"]) == 2
    assert [m["start_time"] for m in body["data"][0]["class_meetings"]] == ["09:00", "13:00"]
```

</details>

### `test_O08_unknown_location`（第 234 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 unknown location；具體案例與斷言如下。
- 位置：[backend/tests/test_catalog.py:234](../../backend/tests/test_catalog.py#L234)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_O08_unknown_location(api):
    row = api("course-offerings", {"semester_id": SEMESTER, "course_id": COURSE})["data"][1]
    assert row["schedule_status"] == "scheduled"
    assert row["class_meetings"][0] == {"meeting_id": "meeting-demo-003", "weekday": 2,
                                       "start_time": "13:00", "end_time": "15:00", "campus_id": None, "location": None}
```

</details>

### `test_O09_unknown_schedule`（第 241 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 unknown schedule；具體案例與斷言如下。
- 位置：[backend/tests/test_catalog.py:241](../../backend/tests/test_catalog.py#L241)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_O09_unknown_schedule(api):
    row = api("course-offerings", {"semester_id": SEMESTER, "course_id": "course-demo-002"})["data"][0]
    assert row["schedule_status"] == "unknown" and row["class_meetings"] == [] and row["section_name"] is None
```

</details>

### `test_O10_invalid_stored_meeting`（第 248 行）

- 輸入：`api, mutate, column, value`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 invalid stored meeting；具體案例與斷言如下。
- 位置：[backend/tests/test_catalog.py:248](../../backend/tests/test_catalog.py#L248)

裝飾器（含路由／fixture／測試參數）：

```python
@pytest.mark.parametrize('column,value', [('weekday', 8), ('weekday', 1.5), ('end_time', '08:00'), ('end_time', '09:00'), ('start_time', '25:00')])
```

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_O10_invalid_stored_meeting(api, mutate, column, value):
    mutate(f"UPDATE class_meetings SET {column}=? WHERE meeting_id='meeting-demo-001'", (value,))
    api("course-offerings", {"semester_id": SEMESTER}, 500)
```

</details>

### `test_X01_unknown_query`（第 254 行）

- 輸入：`api, path`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 unknown query；具體案例與斷言如下。
- 位置：[backend/tests/test_catalog.py:254](../../backend/tests/test_catalog.py#L254)

裝飾器（含路由／fixture／測試參數）：

```python
@pytest.mark.parametrize('path', URLS)
```

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_X01_unknown_query(api, path):
    query = {"typo": "value"}
    if path.startswith("course-offerings"):
        query["semester_id"] = SEMESTER
    body = api(path.split("?")[0], query, 422, "L1")
    assert body["error"]["fields"][0]["field"] == "typo"
```

</details>

### `test_X02_database_read_failure`（第 263 行）

- 輸入：`api, monkeypatch, evidence, path`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 database read failure；具體案例與斷言如下。
- 位置：[backend/tests/test_catalog.py:263](../../backend/tests/test_catalog.py#L263)

裝飾器（含路由／fixture／測試參數）：

```python
@pytest.mark.parametrize('path', URLS + ['courses?department_id=dept-csie'])
```

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_X02_database_read_failure(api, monkeypatch, evidence, path):
    from app import catalog
    original = catalog.get_db
    def fail_reads():
        db = original()
        db.set_authorizer(lambda action, *_: sqlite3.SQLITE_DENY if action == sqlite3.SQLITE_READ else sqlite3.SQLITE_OK)
        return db
    monkeypatch.setattr(catalog, "get_db", fail_reads)
    evidence.append({"fault_injection": "SQLite authorizer denies SQLITE_READ; connection and transaction setup still succeed"})
    body = api(path, status=500, stop="L2" if "semester_id" in path or "department_id" in path else "L3")
    assert body == {"error": {"code": "INTERNAL_ERROR", "message": "無法讀取查詢資料", "fields": []}}
```

</details>

### `test_X02_database_read_failure.fail_reads`（第 266 行）

- 輸入：`無顯式參數`
- 輸出／副作用：SQLite connection；後續讀取才失敗
- 目的：設定 SQLite authorizer 拒絕讀取，用於模擬資料庫失敗
- 位置：[backend/tests/test_catalog.py:266](../../backend/tests/test_catalog.py#L266)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def fail_reads():
        db = original()
        db.set_authorizer(lambda action, *_: sqlite3.SQLITE_DENY if action == sqlite3.SQLITE_READ else sqlite3.SQLITE_OK)
        return db
```

</details>

### `test_E01_combined_filters`（第 276 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 combined filters；具體案例與斷言如下。
- 位置：[backend/tests/test_catalog.py:276](../../backend/tests/test_catalog.py#L276)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_E01_combined_filters(api):
    rows = api("courses", {"q": "資料", "department_id": "dept-csie", "rule_set_id": RULE})["data"]
    assert [r["course_id"] for r in rows] == [COURSE, "course-demo-004"]
    assert api("courses", {"q": "資料", "department_id": "dept-demo"})["data"] == []
    assert api("course-offerings", {"semester_id": SEMESTER, "course_id": "course-demo-006"})["data"] == []
```

</details>

### `test_E02_repeated_query_rejected`（第 285 行）

- 輸入：`api, path, key`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 repeated query rejected；具體案例與斷言如下。
- 位置：[backend/tests/test_catalog.py:285](../../backend/tests/test_catalog.py#L285)

裝飾器（含路由／fixture／測試參數）：

```python
@pytest.mark.parametrize('path,key', [('semesters', 'academic_year'), ('courses', 'q'), ('courses/' + COURSE, 'rule_set_id'), ('course-offerings', 'semester_id')])
```

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_E02_repeated_query_rejected(api, path, key):
    api(path, [(key, "115"), (key, "115")], 422, "L1")
```

</details>

### `test_E03_invalid_stored_contract`（第 302 行）

- 輸入：`api, mutate, sql, path`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 invalid stored contract；具體案例與斷言如下。
- 位置：[backend/tests/test_catalog.py:302](../../backend/tests/test_catalog.py#L302)

裝飾器（含路由／fixture／測試參數）：

```python
@pytest.mark.parametrize('sql,path', [('UPDATE courses SET credits=-1', 'courses'), ("UPDATE courses SET name=''", 'courses'), ("UPDATE courses SET offering_department_id='missing'", 'courses'), ("UPDATE courses SET prerequisite_source=NULL WHERE course_id='course-demo-002'", 'courses/course-demo-002'), ("DELETE FROM course_prerequisites WHERE course_id='course-demo-004'", 'courses/course-demo-004'), ("UPDATE course_prerequisites SET prerequisite_id='missing' WHERE prerequisite_id='course-demo-002'", 'courses/course-demo-004'), ("UPDATE course_classifications SET credit_category='invalid'", 'courses?rule_set_id=' + RULE), ("UPDATE course_offerings SET schedule_status='unknown' WHERE offering_id='offering-demo-001'", URLS[3]), ("UPDATE course_offerings SET schedule_status='scheduled' WHERE offering_id='offering-demo-003'", URLS[3]), ("UPDATE class_meetings SET campus_id='missing'", URLS[3]), ("UPDATE course_offerings SET course_id='missing'", URLS[3])])
```

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_E03_invalid_stored_contract(api, mutate, sql, path):
    mutate(sql, foreign_keys=False)
    api(path, status=500)
```

</details>

### `test_E04_init_idempotent_preserves_changes`（第 307 行）

- 輸入：`catalog_app, mutate, api, evidence`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 init idempotent preserves changes；具體案例與斷言如下。
- 位置：[backend/tests/test_catalog.py:307](../../backend/tests/test_catalog.py#L307)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_E04_init_idempotent_preserves_changes(catalog_app, mutate, api, evidence):
    mutate("UPDATE courses SET name='保留自訂名稱' WHERE course_id=?", (COURSE,))
    client = catalog_app.test_client()
    before = client.patch(BASE + "me", json={"current_semester_id": SEMESTER}).json
    result = catalog_app.test_cli_runner().invoke(args=["init-db"])
    evidence.append({"command": "flask --app app:create_app init-db", "exit_code": result.exit_code, "output": result.output})
    assert result.exit_code == 0
    assert client.get(BASE + "me").json == before
    assert api("courses/" + COURSE)["data"]["name"] == "保留自訂名稱"
```

</details>

### `test_E05_upgrade_original_profile_database`（第 318 行）

- 輸入：`tmp_path, evidence`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 upgrade original profile database；具體案例與斷言如下。
- 位置：[backend/tests/test_catalog.py:318](../../backend/tests/test_catalog.py#L318)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_E05_upgrade_original_profile_database(tmp_path, evidence):
    path = tmp_path / "legacy.sqlite3"
    # Snapshot of the /me schema at 88c2beb, independent of clone depth/Git availability.
    with sqlite3.connect(path) as db:
        db.executescript("""
            CREATE TABLE departments (id TEXT PRIMARY KEY);
            CREATE TABLE admission_years (year INTEGER PRIMARY KEY);
            CREATE TABLE semesters (id TEXT PRIMARY KEY);
            CREATE TABLE rule_sets (
                id TEXT PRIMARY KEY,
                department_id TEXT NOT NULL REFERENCES departments(id),
                admission_year INTEGER NOT NULL REFERENCES admission_years(year),
                UNIQUE (department_id, admission_year));
            CREATE TABLE user_profiles (
                user_id TEXT PRIMARY KEY,
                department_id TEXT REFERENCES departments(id),
                admission_year INTEGER REFERENCES admission_years(year),
                rule_set_id TEXT REFERENCES rule_sets(id),
                current_semester_id TEXT REFERENCES semesters(id));
            INSERT INTO departments VALUES ('dept-csie'), ('dept-demo');
            INSERT INTO admission_years VALUES (114), (115);
            INSERT INTO semesters VALUES ('semester-115-1'), ('semester-115-2');
            INSERT INTO rule_sets VALUES ('rules-csie-115-v1', 'dept-csie', 115);
            INSERT INTO user_profiles(user_id) VALUES ('user-demo-001');
        """)
    app = create_app({"TESTING": True, "DATABASE": str(path)})
    client = app.test_client()
    before = client.patch(BASE + "me", json={"department_id": "dept-csie", "admission_year": 115,
                                          "current_semester_id": SEMESTER}).json
    result = app.test_cli_runner().invoke(args=["init-db"])
    assert result.exit_code == 0
    after = client.get(BASE + "me").json
    evidence.append({"legacy_schema_commit": "88c2beb", "init_output": result.output,
                     "profile_before": before, "profile_after": after})
    assert before == after
    assert client.get(BASE + "semesters").status_code == 200
    with sqlite3.connect(path) as db:
        assert db.execute("PRAGMA foreign_key_check").fetchall() == []
```

</details>

### `test_E06_openapi`（第 358 行）

- 輸入：`catalog_app, evidence`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 openapi；具體案例與斷言如下。
- 位置：[backend/tests/test_catalog.py:358](../../backend/tests/test_catalog.py#L358)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_E06_openapi(catalog_app, evidence):
    spec = catalog_app.test_client().get("/openapi.json").json
    paths = [BASE + "semesters", BASE + "courses", BASE + "courses/{course_id}", BASE + "course-offerings"]
    for path in paths:
        operation = spec["paths"][path]["get"]
        assert {"200", "422", "500"} <= operation["responses"].keys()
    assert "404" in spec["paths"][paths[2]]["get"]["responses"]
    required = spec["paths"][paths[3]]["get"]["parameters"]
    assert any(p["name"] == "semester_id" and p["required"] for p in required)
    evidence.append({"openapi_paths_checked": paths, "offering_query_parameters": required})
```

</details>

### `test_E07_real_http`（第 370 行）

- 輸入：`catalog_app, evidence`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 real http；具體案例與斷言如下。
- 位置：[backend/tests/test_catalog.py:370](../../backend/tests/test_catalog.py#L370)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_E07_real_http(catalog_app, evidence):
    code = ("from app import create_app; from werkzeug.serving import make_server; "
            "s=make_server('127.0.0.1',0,create_app()); print(s.server_port,flush=True); s.serve_forever()")
    process = subprocess.Popen([sys.executable, "-u", "-c", code], cwd=Path(__file__).resolve().parents[1],
                               env=dict(os.environ, ME_DATABASE=catalog_app.config["DATABASE"]),
                               stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    try:
        assert select.select([process.stdout], [], [], 10)[0]
        line = process.stdout.readline().strip()
        if not line:
            _, stderr = process.communicate(timeout=5)
            pytest.fail(stderr)
        for path in URLS:
            url = f"http://127.0.0.1:{int(line)}{BASE}{path}"
            with urlopen(url, timeout=5) as response:
                body = json.load(response)
                evidence.append({"transport": "real HTTP", "url": url, "actual_status": response.status, "actual_body": body})
                assert response.status == 200 and "data" in body
                assert body == catalog_app.test_client().get(BASE + path).json
    finally:
        process.terminate()
        process.communicate(timeout=10)
```

</details>

另有 1 個匿名函式，全部逐筆列於 [匿名回呼文件](./callback-reference.md)。

## backend/tests/test_me.py

用途：個人資料契約、原子性、持久化、壞資料與未實作登入案例。

來源：[backend/tests/test_me.py:1](../../backend/tests/test_me.py#L1)

### `app`（第 24 行）

- 輸入：`tmp_path`
- 輸出／副作用：Flask app fixture
- 目的：建立隔離暫存資料庫並初始化測試 app
- 位置：[backend/tests/test_me.py:24](../../backend/tests/test_me.py#L24)

裝飾器（含路由／fixture／測試參數）：

```python
@pytest.fixture
```

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def app(tmp_path):
    app = create_app({"TESTING": True, "DATABASE": str(tmp_path / "profile.sqlite3")})
    with app.app_context():
        init_db()
    return app
```

</details>

### `snapshot`（第 31 行）

- 輸入：`app`
- 輸出／副作用：test_me 為 profile dict 陣列；test_planner 為 resources/lectures/logical_sha256 dict
- 目的：讀取目前資料庫狀態供操作前後比較
- 位置：[backend/tests/test_me.py:31](../../backend/tests/test_me.py#L31)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def snapshot(app):
    with sqlite3.connect(app.config["DATABASE"]) as db:
        db.row_factory = sqlite3.Row
        return [dict(row) for row in db.execute("SELECT * FROM user_profiles ORDER BY user_id")]
```

</details>

### `api`（第 38 行）

- 輸入：`app, evidence`
- 輸出／副作用：內層 call 或 get 函式
- 目的：建立 API 呼叫、狀態斷言及證據蒐集工具
- 位置：[backend/tests/test_me.py:38](../../backend/tests/test_me.py#L38)

裝飾器（含路由／fixture／測試參數）：

```python
@pytest.fixture
```

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def api(app, evidence):
    def call(method="GET", payload=None, raw=None, content_type="application/json", status=200):
        before = snapshot(app)
        trace = []
        with app.app_context():
            get_db().set_trace_callback(trace.append)
            kwargs = {"content_type": content_type}
            if raw is not None:
                kwargs["data"] = raw
            elif payload is not None:
                kwargs["data"] = json.dumps(payload)
            response = app.test_client().open(URL, method=method, **kwargs)
        after = snapshot(app)
        evidence.append({"transport": "Flask test client", "method": method, "path": URL,
                         "content_type": content_type, "input": raw if raw is not None else payload,
                         "expected_status": status, "actual_status": response.status_code,
                         "actual_body": response.json, "before": before, "after": after,
                         "sql_trace": trace})
        assert response.status_code == status
        if status != 200:
            assert after == before
            assert set(response.json) == {"error"}
            assert set(response.json["error"]) == {"code", "message", "fields"}
            if status in (400, 415, 422):
                assert not any(sql.startswith("UPDATE") for sql in trace)
        return response.json
    return call
```

</details>

### `api.call`（第 39 行）

- 輸入：`method='GET', payload=None, raw=None, content_type='application/json', status=200`
- 輸出／副作用：test_me 回 response.json；test_planner 優先回 data，否則完整 body
- 目的：發出測試 HTTP 請求，驗證 status／原子性並蒐集 SQL 與回應證據
- 位置：[backend/tests/test_me.py:39](../../backend/tests/test_me.py#L39)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def call(method="GET", payload=None, raw=None, content_type="application/json", status=200):
        before = snapshot(app)
        trace = []
        with app.app_context():
            get_db().set_trace_callback(trace.append)
            kwargs = {"content_type": content_type}
            if raw is not None:
                kwargs["data"] = raw
            elif payload is not None:
                kwargs["data"] = json.dumps(payload)
            response = app.test_client().open(URL, method=method, **kwargs)
        after = snapshot(app)
        evidence.append({"transport": "Flask test client", "method": method, "path": URL,
                         "content_type": content_type, "input": raw if raw is not None else payload,
                         "expected_status": status, "actual_status": response.status_code,
                         "actual_body": response.json, "before": before, "after": after,
                         "sql_trace": trace})
        assert response.status_code == status
        if status != 200:
            assert after == before
            assert set(response.json) == {"error"}
            assert set(response.json["error"]) == {"code", "message", "fields"}
            if status in (400, 415, 422):
                assert not any(sql.startswith("UPDATE") for sql in trace)
        return response.json
```

</details>

### `test_G01_complete_profile`（第 67 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 complete profile；具體案例與斷言如下。
- 位置：[backend/tests/test_me.py:67](../../backend/tests/test_me.py#L67)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_G01_complete_profile(api):
    assert api("PATCH", FULL) == {"data": EXPECTED}
    assert api() == {"data": EXPECTED}
```

</details>

### `test_G02_missing_values`（第 72 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 missing values；具體案例與斷言如下。
- 位置：[backend/tests/test_me.py:72](../../backend/tests/test_me.py#L72)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_G02_missing_values(api):
    assert api() == {"data": {"user_id": "user-demo-001", "department_id": None,
                              "admission_year": None, "rule_set_id": None,
                              "current_semester_id": None, "profile_complete": False,
                              "rule_status": "profile_incomplete"}}
```

</details>

### `test_G03_unauthenticated`（第 80 行）

- 輸入：`無顯式參數`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 unauthenticated；具體案例與斷言如下。
- 位置：[backend/tests/test_me.py:80](../../backend/tests/test_me.py#L80)

裝飾器（含路由／fixture／測試參數）：

```python
@pytest.mark.skip(reason='未執行：baseline 未實作登入驗證，G03 401 留待正式版')
```

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_G03_unauthenticated():
    pass
```

</details>

### `test_P01_full_patch_and_get`（第 84 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 full patch and get；具體案例與斷言如下。
- 位置：[backend/tests/test_me.py:84](../../backend/tests/test_me.py#L84)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_P01_full_patch_and_get(api):
    assert api("PATCH", FULL) == {"data": EXPECTED}
    assert api() == {"data": EXPECTED}
```

</details>

### `test_P02_partial_patch`（第 89 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 partial patch；具體案例與斷言如下。
- 位置：[backend/tests/test_me.py:89](../../backend/tests/test_me.py#L89)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_P02_partial_patch(api):
    api("PATCH", FULL)
    expected = {"data": dict(EXPECTED, current_semester_id="semester-115-2")}
    assert api("PATCH", {"current_semester_id": "semester-115-2"}) == expected
    assert api() == expected
```

</details>

### `test_P03_strict_integer`（第 97 行）

- 輸入：`api, value`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 strict integer；具體案例與斷言如下。
- 位置：[backend/tests/test_me.py:97](../../backend/tests/test_me.py#L97)

裝飾器（含路由／fixture／測試參數）：

```python
@pytest.mark.parametrize('value', ['abc', '115', 115.0, True, [], {}])
```

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_P03_strict_integer(api, value):
    api("PATCH", FULL)
    body = api("PATCH", {"admission_year": value}, status=422)
    assert body["error"]["fields"][0]["field"] == "admission_year"
    assert api() == {"data": EXPECTED}
```

</details>

### `test_P04_unknown_department`（第 104 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 unknown department；具體案例與斷言如下。
- 位置：[backend/tests/test_me.py:104](../../backend/tests/test_me.py#L104)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_P04_unknown_department(api):
    body = api("PATCH", {"department_id": "unknown"}, status=422)
    assert body["error"]["fields"] == [{"field": "department_id", "reason": "系所不存在"}]
```

</details>

### `test_P05_unknown_semester`（第 109 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 unknown semester；具體案例與斷言如下。
- 位置：[backend/tests/test_me.py:109](../../backend/tests/test_me.py#L109)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_P05_unknown_semester(api):
    body = api("PATCH", {"current_semester_id": "unknown"}, status=422)
    assert body["error"]["fields"] == [{"field": "current_semester_id", "reason": "學期不存在"}]
```

</details>

### `test_P06_empty_or_null`（第 116 行）

- 輸入：`api, payload`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 empty or null；具體案例與斷言如下。
- 位置：[backend/tests/test_me.py:116](../../backend/tests/test_me.py#L116)

裝飾器（含路由／fixture／測試參數）：

```python
@pytest.mark.parametrize('payload', [{}, {'department_id': None}, {'admission_year': None}, {'current_semester_id': None}])
```

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_P06_empty_or_null(api, payload):
    api("PATCH", payload, status=422)
```

</details>

### `test_P07_readonly_or_unknown_field`（第 121 行）

- 輸入：`api, field`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 readonly or unknown field；具體案例與斷言如下。
- 位置：[backend/tests/test_me.py:121](../../backend/tests/test_me.py#L121)

裝飾器（含路由／fixture／測試參數）：

```python
@pytest.mark.parametrize('field', ['user_id', 'rule_set_id', 'unexpected'])
```

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_P07_readonly_or_unknown_field(api, field):
    body = api("PATCH", {field: "other", "current_semester_id": "semester-115-2"}, status=422)
    assert body["error"]["fields"] == [{"field": field, "reason": "不允許修改此欄位"}]
```

</details>

### `test_P08_atomic_validation`（第 126 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 atomic validation；具體案例與斷言如下。
- 位置：[backend/tests/test_me.py:126](../../backend/tests/test_me.py#L126)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_P08_atomic_validation(api):
    api("PATCH", FULL)
    api("PATCH", {"department_id": "unknown", "current_semester_id": "semester-115-2"}, status=422)
    assert api() == {"data": EXPECTED}
```

</details>

### `test_P09_missing_rule_and_rematch`（第 133 行）

- 輸入：`api, change`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 missing rule and rematch；具體案例與斷言如下。
- 位置：[backend/tests/test_me.py:133](../../backend/tests/test_me.py#L133)

裝飾器（含路由／fixture／測試參數）：

```python
@pytest.mark.parametrize('change', [{'department_id': 'dept-demo'}, {'admission_year': 114}])
```

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_P09_missing_rule_and_rematch(api, change):
    api("PATCH", FULL)
    expected = {"data": dict(EXPECTED, **change, rule_set_id=None, rule_status="not_found")}
    assert api("PATCH", change) == expected
    assert api() == expected
    assert api("PATCH", FULL) == {"data": EXPECTED}
```

</details>

### `test_P10_database_failure_rolls_back`（第 141 行）

- 輸入：`app, api, evidence`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 database failure rolls back；具體案例與斷言如下。
- 位置：[backend/tests/test_me.py:141](../../backend/tests/test_me.py#L141)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_P10_database_failure_rolls_back(app, api, evidence):
    api("PATCH", FULL)
    with app.app_context():
        get_db().execute("""CREATE TRIGGER simulate_storage_failure AFTER UPDATE ON user_profiles
                         BEGIN SELECT RAISE(FAIL, 'simulated write failure after update'); END""")
        get_db().commit()
    evidence.append({"fault_injection": "SQLite AFTER UPDATE trigger RAISE(FAIL); update runs before failure"})
    body = api("PATCH", {"current_semester_id": "semester-115-2"}, status=500)
    assert body["error"]["code"] == "INTERNAL_ERROR"
    assert "ROLLBACK" in evidence[-1]["sql_trace"]
    assert api() == {"data": EXPECTED}
```

</details>

### `test_P11_malformed_json`（第 154 行）

- 輸入：`api, evidence`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 malformed json；具體案例與斷言如下。
- 位置：[backend/tests/test_me.py:154](../../backend/tests/test_me.py#L154)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_P11_malformed_json(api, evidence):
    body = api("PATCH", raw='{"admission_year":115', status=400)
    assert body["error"]["code"] == "INVALID_JSON"
    assert evidence[-1]["sql_trace"] == []
```

</details>

### `test_X01_unsupported_reference`（第 162 行）

- 輸入：`api, payload`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 unsupported reference；具體案例與斷言如下。
- 位置：[backend/tests/test_me.py:162](../../backend/tests/test_me.py#L162)

裝飾器（含路由／fixture／測試參數）：

```python
@pytest.mark.parametrize('payload', [{'admission_year': 116}, {'department_id': ''}, {'current_semester_id': ''}])
```

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_X01_unsupported_reference(api, payload):
    api("PATCH", payload, status=422)
```

</details>

### `test_X02_nonobject_json`（第 167 行）

- 輸入：`api, raw`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 nonobject json；具體案例與斷言如下。
- 位置：[backend/tests/test_me.py:167](../../backend/tests/test_me.py#L167)

裝飾器（含路由／fixture／測試參數）：

```python
@pytest.mark.parametrize('raw', ['null', '[]', '"text"', '115'])
```

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_X02_nonobject_json(api, raw):
    api("PATCH", raw=raw, status=422)
```

</details>

### `test_X03_media_type`（第 171 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 media type；具體案例與斷言如下。
- 位置：[backend/tests/test_me.py:171](../../backend/tests/test_me.py#L171)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_X03_media_type(api):
    body = api("PATCH", raw="{}", content_type="text/plain", status=415)
    assert body["error"]["code"] == "UNSUPPORTED_MEDIA_TYPE"
```

</details>

### `test_X04_incomplete_with_matching_rule`（第 176 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 incomplete with matching rule；具體案例與斷言如下。
- 位置：[backend/tests/test_me.py:176](../../backend/tests/test_me.py#L176)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_X04_incomplete_with_matching_rule(api):
    body = api("PATCH", {"department_id": "dept-csie", "admission_year": 115})["data"]
    assert body["rule_set_id"] == "rules-csie-115-v1"
    assert body["current_semester_id"] is None
    assert body["profile_complete"] is False
    assert body["rule_status"] == "profile_incomplete"
```

</details>

### `test_X05_related_records_and_other_profile_preserved`（第 184 行）

- 輸入：`app, api, evidence`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 related records and other profile preserved；具體案例與斷言如下。
- 位置：[backend/tests/test_me.py:184](../../backend/tests/test_me.py#L184)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_X05_related_records_and_other_profile_preserved(app, api, evidence):
    with app.app_context():
        db = get_db()
        db.execute("INSERT INTO user_profiles(user_id) VALUES ('user-other')")
        for table in ("fixture_courses", "fixture_todos", "fixture_events"):
            db.execute(f"CREATE TABLE {table} (id TEXT, user_id TEXT REFERENCES user_profiles(user_id) ON DELETE CASCADE)")
            db.execute(f"INSERT INTO {table} VALUES ('keep', 'user-demo-001')")
        db.commit()
    api("PATCH", FULL)
    with app.app_context():
        related = {table: [tuple(row) for row in get_db().execute(f"SELECT * FROM {table}")]
                   for table in ("fixture_courses", "fixture_todos", "fixture_events")}
    evidence.append({"synthetic_related_records_after": related})
    assert all(rows == [("keep", "user-demo-001")] for rows in related.values())
    assert snapshot(app)[1] == {"user_id": "user-other", "department_id": None,
                                "admission_year": None, "rule_set_id": None, "current_semester_id": None}
```

</details>

### `test_X06_init_idempotent`（第 202 行）

- 輸入：`app, api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 init idempotent；具體案例與斷言如下。
- 位置：[backend/tests/test_me.py:202](../../backend/tests/test_me.py#L202)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_X06_init_idempotent(app, api):
    api("PATCH", FULL)
    before = snapshot(app)
    result = app.test_cli_runner().invoke(args=["init-db"])
    assert result.exit_code == 0
    assert snapshot(app) == before
    assert api() == {"data": EXPECTED}
```

</details>

### `test_X07_invalid_response_rolls_back`（第 211 行）

- 輸入：`app, api, monkeypatch, evidence`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 invalid response rolls back；具體案例與斷言如下。
- 位置：[backend/tests/test_me.py:211](../../backend/tests/test_me.py#L211)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_X07_invalid_response_rolls_back(app, api, monkeypatch, evidence):
    from app import profile
    api("PATCH", FULL)
    original = profile.make_response_data
    def invalid_response(*args):
        from marshmallow import ValidationError
        raise ValidationError("simulated invalid response")
    monkeypatch.setattr(profile, "make_response_data", invalid_response)
    evidence.append({"fault_injection": "Response validation raises ValidationError after UPDATE, before COMMIT"})
    api("PATCH", {"current_semester_id": "semester-115-2"}, status=500)
    assert "ROLLBACK" in evidence[-1]["sql_trace"]
    monkeypatch.setattr(profile, "make_response_data", original)
    assert api() == {"data": EXPECTED}
```

</details>

### `test_X07_invalid_response_rolls_back.invalid_response`（第 215 行）

- 輸入：`*args`
- 輸出／副作用：拋 ValidationError
- 目的：模擬回應驗證錯誤以測試 rollback
- 位置：[backend/tests/test_me.py:215](../../backend/tests/test_me.py#L215)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def invalid_response(*args):
        from marshmallow import ValidationError
        raise ValidationError("simulated invalid response")
```

</details>

### `test_X08_openapi`（第 226 行）

- 輸入：`app`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 openapi；具體案例與斷言如下。
- 位置：[backend/tests/test_me.py:226](../../backend/tests/test_me.py#L226)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_X08_openapi(app):
    spec = app.test_client().get("/openapi.json").json
    operations = spec["paths"][URL]
    assert {"get", "patch"} <= operations.keys()
    assert {"200", "400", "415", "422", "500"} <= operations["patch"]["responses"].keys()
    schema = operations["patch"]["requestBody"]["content"]["application/json"]["schema"]
    assert schema["minProperties"] == 1 and schema["additionalProperties"] is False
```

</details>

### `test_X09_real_http_process_restart`（第 235 行）

- 輸入：`app, evidence`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 real http process restart；具體案例與斷言如下。
- 位置：[backend/tests/test_me.py:235](../../backend/tests/test_me.py#L235)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_X09_real_http_process_restart(app, evidence):
    backend = Path(__file__).resolve().parents[1]
    code = ("from app import create_app; from werkzeug.serving import make_server; "
            "server = make_server('127.0.0.1', 0, create_app()); "
            "print(server.server_port, flush=True); server.serve_forever()")
    env = dict(os.environ, ME_DATABASE=app.config["DATABASE"], PYTHONDONTWRITEBYTECODE="1")
    def exchange(port, method="GET", payload=None, raw=None):
        data = raw.encode() if raw is not None else json.dumps(payload).encode() if payload else None
        req = Request(f"http://127.0.0.1:{port}{URL}", data=data, method=method,
                      headers={"Content-Type": "application/json"})
        try:
            response = urlopen(req, timeout=5)
        except HTTPError as error:
            response = error
        with response:
            status, body = response.status, json.load(response)
        evidence.append({"transport": "real HTTP / subprocess", "method": method,
                         "url": req.full_url, "input": raw if raw is not None else payload,
                         "actual_status": status, "actual_body": body})
        return status, body
    for phase in ("before restart", "after restart"):
        process = subprocess.Popen([sys.executable, "-u", "-c", code], cwd=backend, env=env,
                                   stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        try:
            assert select.select([process.stdout], [], [], 10)[0], "Server did not start"
            port_line = process.stdout.readline().strip()
            if not port_line:
                _, stderr = process.communicate(timeout=5)
                evidence.append({"phase": phase, "server_start_error": stderr})
                pytest.fail(f"HTTP server failed to start: {stderr}")
            port = int(port_line)
            evidence.append({"phase": phase, "process_id": process.pid, "port": port})
            if phase == "before restart":
                assert exchange(port, "PATCH", FULL) == (200, {"data": EXPECTED})
                assert exchange(port, "PATCH", {"current_semester_id": "semester-115-2"}) == (
                    200, {"data": dict(EXPECTED, current_semester_id="semester-115-2")})
                assert exchange(port, "PATCH", {"admission_year": "abc"})[0] == 422
                assert exchange(port, "PATCH", raw='{"admission_year":')[0] == 400
            assert exchange(port) == (200, {"data": dict(EXPECTED, current_semester_id="semester-115-2")})
        finally:
            process.terminate()
            process.communicate(timeout=10)
```

</details>

### `test_X09_real_http_process_restart.exchange`（第 241 行）

- 輸入：`port, method='GET', payload=None, raw=None`
- 輸出／副作用：tuple (HTTP status, JSON body)
- 目的：對真實 localhost HTTP 程序發送請求並記錄
- 位置：[backend/tests/test_me.py:241](../../backend/tests/test_me.py#L241)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def exchange(port, method="GET", payload=None, raw=None):
        data = raw.encode() if raw is not None else json.dumps(payload).encode() if payload else None
        req = Request(f"http://127.0.0.1:{port}{URL}", data=data, method=method,
                      headers={"Content-Type": "application/json"})
        try:
            response = urlopen(req, timeout=5)
        except HTTPError as error:
            response = error
        with response:
            status, body = response.status, json.load(response)
        evidence.append({"transport": "real HTTP / subprocess", "method": method,
                         "url": req.full_url, "input": raw if raw is not None else payload,
                         "actual_status": status, "actual_body": body})
        return status, body
```

</details>

### `test_X10_authenticated_user_isolation`（第 280 行）

- 輸入：`無顯式參數`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 authenticated user isolation；具體案例與斷言如下。
- 位置：[backend/tests/test_me.py:280](../../backend/tests/test_me.py#L280)

裝飾器（含路由／fixture／測試參數）：

```python
@pytest.mark.skip(reason='未執行：固定身分 baseline 無法提供兩位登入使用者隔離；合成資料保留測試不代表登入隔離')
```

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_X10_authenticated_user_isolation():
    pass
```

</details>

### `test_X11_missing_database_returns_json_500`（第 284 行）

- 輸入：`tmp_path, evidence`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 missing database returns json 500；具體案例與斷言如下。
- 位置：[backend/tests/test_me.py:284](../../backend/tests/test_me.py#L284)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_X11_missing_database_returns_json_500(tmp_path, evidence):
    app = create_app({"TESTING": True, "DATABASE": str(tmp_path / "missing" / "db.sqlite3")})
    for method in ("GET", "PATCH"):
        response = app.test_client().open(URL, method=method, json=FULL if method == "PATCH" else None)
        evidence.append({"precondition": "Database parent directory does not exist; init-db not run",
                         "method": method, "input": FULL if method == "PATCH" else None,
                         "actual_status": response.status_code, "actual_body": response.json})
        assert response.status_code == 500
        assert response.json["error"]["code"] == "INTERNAL_ERROR"
```

</details>

### `test_X12_inconsistent_stored_rule_returns_500`（第 295 行）

- 輸入：`app, api, evidence`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 inconsistent stored rule returns 500；具體案例與斷言如下。
- 位置：[backend/tests/test_me.py:295](../../backend/tests/test_me.py#L295)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_X12_inconsistent_stored_rule_returns_500(app, api, evidence):
    api("PATCH", FULL)
    with app.app_context():
        get_db().execute("UPDATE user_profiles SET rule_set_id = NULL")
        get_db().commit()
    evidence.append({"fault_injection": "Remove stored rule_set_id despite matching department/year"})
    api(status=500)
```

</details>

## backend/tests/test_planner.py

用途：完整安排系統驗收、回歸、關聯、排程、畢業與版本測試。

來源：[backend/tests/test_planner.py:1](../../backend/tests/test_planner.py#L1)

類別／schema：`Capture`。只宣告欄位的 schema 沒有自行定義方法；不把第三方繼承方法算成本專案函式。

### `dt`（第 26 行）

- 輸入：`time, date='2026-10-05'`
- 輸出／副作用：ISO 字串
- 目的：組成固定台北時區測試時間
- 位置：[backend/tests/test_planner.py:26](../../backend/tests/test_planner.py#L26)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def dt(time, date="2026-10-05"):
    return f"{date}T{time}:00+08:00"
```

</details>

### `meeting`（第 30 行）

- 輸入：`start='09:00', end='10:00', weekday=1`
- 輸出／副作用：{weekday,start_time,end_time}
- 目的：建立每週測試時段
- 位置：[backend/tests/test_planner.py:30](../../backend/tests/test_planner.py#L30)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def meeting(start="09:00", end="10:00", weekday=1):
    return {"weekday": weekday, "start_time": start, "end_time": end}
```

</details>

### `planner_app`（第 50 行）

- 輸入：`tmp_path`
- 輸出／副作用：Flask app fixture
- 目的：建立安排測試 app 與暫存資料庫
- 位置：[backend/tests/test_planner.py:50](../../backend/tests/test_planner.py#L50)

裝飾器（含路由／fixture／測試參數）：

```python
@pytest.fixture
```

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def planner_app(tmp_path):
    app = create_app({"TESTING": True, "DATABASE": str(tmp_path / "planner.sqlite3")})
    with app.app_context():
        init_db()
    return app
```

</details>

### `snapshot`（第 57 行）

- 輸入：`app`
- 輸出／副作用：test_me 為 profile dict 陣列；test_planner 為 resources/lectures/logical_sha256 dict
- 目的：讀取目前資料庫狀態供操作前後比較
- 位置：[backend/tests/test_planner.py:57](../../backend/tests/test_planner.py#L57)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def snapshot(app):
    with sqlite3.connect(app.config["DATABASE"]) as db:
        rows = list(db.execute("SELECT kind,id,user_id,body,created_at,updated_at FROM planner_resources ORDER BY id"))
        lectures = list(db.execute("SELECT * FROM lecture_progress ORDER BY user_id"))
        digest = hashlib.sha256("\n".join(db.iterdump()).encode()).hexdigest()
    return {"logical_sha256": digest, "resources": rows, "lectures": lectures}
```

</details>

### `api`（第 66 行）

- 輸入：`planner_app, evidence`
- 輸出／副作用：內層 call 或 get 函式
- 目的：建立 API 呼叫、狀態斷言及證據蒐集工具
- 位置：[backend/tests/test_planner.py:66](../../backend/tests/test_planner.py#L66)

裝飾器（含路由／fixture／測試參數）：

```python
@pytest.fixture
```

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def api(planner_app, evidence):
    def call(method, path, payload=None, status=200, raw=None, phase=None):
        before, trace, phases = snapshot(planner_app), [], []
        class Capture(logging.Handler):
            def emit(self, record):
                if hasattr(record, "planner_stage"):
                    phases.append({"stage": record.planner_stage, "status": record.planner_status})
        handler = Capture()
        previous_level = planner_app.logger.level
        planner_app.logger.setLevel(logging.INFO)
        planner_app.logger.addHandler(handler)
        try:
            with planner_app.app_context():
                get_db().set_trace_callback(trace.append)
                response = planner_app.test_client().open(PREFIX + path, method=method,
                    **({"data": raw, "content_type": "application/json"} if raw is not None else {"json": payload} if payload is not None else {}))
        finally:
            planner_app.logger.removeHandler(handler)
            planner_app.logger.setLevel(previous_level)
        after = snapshot(planner_app)
        actual = response.get_json(silent=True)
        evidence.append({"method": method, "path": PREFIX + path, "input": payload if raw is None else raw,
                         "expected_status": status, "actual_status": response.status_code, "actual_body": actual,
                         "observed_phases": phases, "sql_trace": trace,
                         "before": before, "after": after})
        assert response.status_code == status, actual
        if phase:
            assert phases[-1]["stage"] == phase
        if status >= 400 or method == "GET" or path.startswith("schedule/") or path.endswith("/generate") or path == "planned-courses/check":
            assert after == before, "Failure or preview changed stored data"
        if status == 204:
            assert response.data == b""
        elif status >= 400:
            assert {"code", "message", "fields"} <= actual["error"].keys()
        elif isinstance(actual.get("data"), list):
            assert actual["meta"]["count"] == len(actual["data"])
        return actual["data"] if actual and "data" in actual else actual
    return call
```

</details>

### `api.call`（第 67 行）

- 輸入：`method, path, payload=None, status=200, raw=None, phase=None`
- 輸出／副作用：test_me 回 response.json；test_planner 優先回 data，否則完整 body
- 目的：發出測試 HTTP 請求，驗證 status／原子性並蒐集 SQL 與回應證據
- 位置：[backend/tests/test_planner.py:67](../../backend/tests/test_planner.py#L67)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def call(method, path, payload=None, status=200, raw=None, phase=None):
        before, trace, phases = snapshot(planner_app), [], []
        class Capture(logging.Handler):
            def emit(self, record):
                if hasattr(record, "planner_stage"):
                    phases.append({"stage": record.planner_stage, "status": record.planner_status})
        handler = Capture()
        previous_level = planner_app.logger.level
        planner_app.logger.setLevel(logging.INFO)
        planner_app.logger.addHandler(handler)
        try:
            with planner_app.app_context():
                get_db().set_trace_callback(trace.append)
                response = planner_app.test_client().open(PREFIX + path, method=method,
                    **({"data": raw, "content_type": "application/json"} if raw is not None else {"json": payload} if payload is not None else {}))
        finally:
            planner_app.logger.removeHandler(handler)
            planner_app.logger.setLevel(previous_level)
        after = snapshot(planner_app)
        actual = response.get_json(silent=True)
        evidence.append({"method": method, "path": PREFIX + path, "input": payload if raw is None else raw,
                         "expected_status": status, "actual_status": response.status_code, "actual_body": actual,
                         "observed_phases": phases, "sql_trace": trace,
                         "before": before, "after": after})
        assert response.status_code == status, actual
        if phase:
            assert phases[-1]["stage"] == phase
        if status >= 400 or method == "GET" or path.startswith("schedule/") or path.endswith("/generate") or path == "planned-courses/check":
            assert after == before, "Failure or preview changed stored data"
        if status == 204:
            assert response.data == b""
        elif status >= 400:
            assert {"code", "message", "fields"} <= actual["error"].keys()
        elif isinstance(actual.get("data"), list):
            assert actual["meta"]["count"] == len(actual["data"])
        return actual["data"] if actual and "data" in actual else actual
```

</details>

### `api.call.Capture.emit`（第 70 行）

- 輸入：`self, record`
- 輸出／副作用：None；追加 phases
- 目的：擷取 planner_stage 日誌
- 位置：[backend/tests/test_planner.py:70](../../backend/tests/test_planner.py#L70)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def emit(self, record):
                if hasattr(record, "planner_stage"):
                    phases.append({"stage": record.planner_stage, "status": record.planner_status})
```

</details>

### `mutate`（第 107 行）

- 輸入：`planner_app, evidence`
- 輸出／副作用：內層 run 函式
- 目的：建立可修改測試資料庫的工具
- 位置：[backend/tests/test_planner.py:107](../../backend/tests/test_planner.py#L107)

裝飾器（含路由／fixture／測試參數）：

```python
@pytest.fixture
```

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def mutate(planner_app, evidence):
    def run(sql, params=()):
        with sqlite3.connect(planner_app.config["DATABASE"]) as db:
            db.execute(sql, params)
        evidence.append({"setup_sql": sql, "params": params})
    return run
```

</details>

### `mutate.run`（第 108 行）

- 輸入：`sql, params=()`
- 輸出／副作用：None；寫暫存 DB
- 目的：執行測試 SQL 並記錄建置證據
- 位置：[backend/tests/test_planner.py:108](../../backend/tests/test_planner.py#L108)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def run(sql, params=()):
        with sqlite3.connect(planner_app.config["DATABASE"]) as db:
            db.execute(sql, params)
        evidence.append({"setup_sql": sql, "params": params})
```

</details>

### `create`（第 115 行）

- 輸入：`api, kind, **changes`
- 輸出／副作用：API 回傳的 data
- 目的：以 DATA 預設值與覆寫欄位新增測試資源
- 位置：[backend/tests/test_planner.py:115](../../backend/tests/test_planner.py#L115)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def create(api, kind, **changes):
    return api("POST", kind, {**deepcopy(DATA[kind]), **changes}, 201)
```

</details>

### `plan`（第 119 行）

- 輸入：`api, **changes`
- 輸出／副作用：API 回傳的計畫 data
- 目的：新增測試讀書計畫
- 位置：[backend/tests/test_planner.py:119](../../backend/tests/test_planner.py#L119)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def plan(api, **changes):
    return create(api, "study-plans", **changes)
```

</details>

### `confirm`（第 123 行）

- 輸入：`api, p, start='09:00', end='10:00'`
- 輸出／副作用：API 回傳的 sessions 摘要
- 目的：保存指定計畫的測試時段
- 位置：[backend/tests/test_planner.py:123](../../backend/tests/test_planner.py#L123)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def confirm(api, p, start="09:00", end="10:00"):
    return api("PUT", f"study-plans/{p['plan_id']}/sessions", {"plan_version": p["plan_version"],
        "sessions": [{"title": "複習", "starts_at": dt(start), "ends_at": dt(end)}]})
```

</details>

### `select_rule`（第 128 行）

- 輸入：`api`
- 輸出／副作用：None；透過 API 更新使用者規則
- 目的：PATCH 測試使用者以選擇真實草案規則
- 位置：[backend/tests/test_planner.py:128](../../backend/tests/test_planner.py#L128)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def select_rule(api):
    api("PATCH", "me", {"department_id": "dept-nutn-csie", "admission_year": 115, "current_semester_id": SEM})
```

</details>

### `test_X01_X02_X04_crud_roundtrip`（第 133 行）

- 輸入：`api, kind`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 crud roundtrip；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:133](../../backend/tests/test_planner.py#L133)

裝飾器（含路由／fixture／測試參數）：

```python
@pytest.mark.parametrize('kind', DATA)
```

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_X01_X02_X04_crud_roundtrip(api, kind):
    row = create(api, kind)
    path = kind + "/" + row[KEYS[kind]]
    assert api("GET", path) == row
    assert row in api("GET", kind)
    changed = api("PATCH", path, PATCHES[kind])
    for key, value in row.items():
        if key not in {*PATCHES[kind], "updated_at", "plan_version", "remaining_minutes"}:
            assert changed[key] == value
    api("DELETE", path, status=204)
    api("GET", path, status=404, phase="L3")
    assert api("GET", kind) == []
```

</details>

### `test_X03_readonly_or_empty_patch`（第 149 行）

- 輸入：`api, kind, payload`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 readonly or empty patch；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:149](../../backend/tests/test_planner.py#L149)

裝飾器（含路由／fixture／測試參數）：

```python
@pytest.mark.parametrize('kind', DATA)
@pytest.mark.parametrize('payload', [{}, {'user_id': 'other'}, {'created_at': dt('10:00')}])
```

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_X03_readonly_or_empty_patch(api, kind, payload):
    row = create(api, kind)
    api("PATCH", kind + "/" + row[KEYS[kind]], payload, 422, phase="L2")
```

</details>

### `test_X05_missing_resource`（第 156 行）

- 輸入：`api, kind, method`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 missing resource；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:156](../../backend/tests/test_planner.py#L156)

裝飾器（含路由／fixture／測試參數）：

```python
@pytest.mark.parametrize('kind', DATA)
@pytest.mark.parametrize('method', ['GET', 'PATCH', 'DELETE'])
```

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_X05_missing_resource(api, kind, method):
    api(method, kind + "/unknown", PATCHES[kind] if method == "PATCH" else None, 404, phase="L3")
```

</details>

### `test_X06_baseline_owner_filter`（第 161 行）

- 輸入：`api, kind, mutate`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 baseline owner filter；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:161](../../backend/tests/test_planner.py#L161)

裝飾器（含路由／fixture／測試參數）：

```python
@pytest.mark.parametrize('kind', DATA)
```

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_X06_baseline_owner_filter(api, kind, mutate):
    row = create(api, kind)
    mutate("INSERT INTO user_profiles(user_id) VALUES ('other')")
    mutate("UPDATE planner_resources SET user_id='other' WHERE id=?", (row[KEYS[kind]],))
    for method in ("GET", "PATCH", "DELETE"):
        api(method, kind + "/" + row[KEYS[kind]], PATCHES[kind] if method == "PATCH" else None, 404)
    assert api("GET", kind) == []
```

</details>

### `test_X07_formal_authentication`（第 171 行）

- 輸入：`無顯式參數`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 formal authentication；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:171](../../backend/tests/test_planner.py#L171)

裝飾器（含路由／fixture／測試參數）：

```python
@pytest.mark.skip(reason='正式版 X06/X07 登入與雙使用者身分映射未實作；baseline 的 SQL 歸屬測試不等於正式登入驗收')
```

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_X07_formal_authentication():
    pass
```

</details>

### `test_X08_storage_failure`（第 176 行）

- 輸入：`api, kind, mutate`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 storage failure；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:176](../../backend/tests/test_planner.py#L176)

裝飾器（含路由／fixture／測試參數）：

```python
@pytest.mark.parametrize('kind', DATA)
```

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_X08_storage_failure(api, kind, mutate):
    row = create(api, kind)
    mutate("CREATE TRIGGER fail_update AFTER UPDATE ON planner_resources BEGIN SELECT RAISE(FAIL, 'injected failure'); END")
    api("PATCH", kind + "/" + row[KEYS[kind]], PATCHES[kind], 500, phase="L5")
    assert api("GET", kind + "/" + row[KEYS[kind]]) == row
```

</details>

### `test_X09_X10_bad_json_and_user_id`（第 184 行）

- 輸入：`api, kind`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 bad json and user id；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:184](../../backend/tests/test_planner.py#L184)

裝飾器（含路由／fixture／測試參數）：

```python
@pytest.mark.parametrize('kind', DATA)
```

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_X09_X10_bad_json_and_user_id(api, kind):
    api("POST", kind, raw='{"bad":', status=400, phase="L2")
    api("POST", kind, {**DATA[kind], "user_id": "other"}, 422, phase="L2")
```

</details>

### `test_E01_E02_E03_enrollment`（第 189 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 enrollment；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:189](../../backend/tests/test_planner.py#L189)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_E01_E02_E03_enrollment(api):
    select_rule(api)
    api("POST", "enrollments", {**DATA["enrollments"], "grade": 50}, 422, phase="L3")
    row = create(api, "enrollments")
    assert row["course_snapshot"]["credits"] == 3 and row["course_snapshot"]["version_basis"].startswith("sha256:")
    assert api("GET", "graduation-progress")["earned_credits"] == 3
    api("POST", "enrollments", DATA["enrollments"], 409, phase="L3")
    api("POST", "enrollments", {**DATA["enrollments"], "semester_id": "semester-115-2"}, 409)
```

</details>

### `test_T01_E04_timetable_link`（第 199 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 timetable link；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:199](../../backend/tests/test_planner.py#L199)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_T01_E04_timetable_link(api):
    entry = create(api, "timetable-entries")
    enrollment = api("GET", "enrollments/" + entry["enrollment_id"])
    assert len(entry["meetings"]) == 2 and enrollment["enrollment_status"] == "in_progress"
    api("DELETE", "enrollments/" + enrollment["enrollment_id"], status=409)
    api("DELETE", "timetable-entries/" + entry["entry_id"], status=204)
    assert api("GET", "enrollments/" + enrollment["enrollment_id"])
```

</details>

### `test_T02_bad_weekday`（第 208 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 bad weekday；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:208](../../backend/tests/test_planner.py#L208)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_T02_bad_weekday(api):
    api("POST", "timetable-entries", {**DATA["timetable-entries"], "meetings": [meeting(weekday=8)]}, 422, phase="L2")
    assert api("GET", "enrollments") == []
```

</details>

### `test_T03_conflicting_timetable`（第 213 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 conflicting timetable；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:213](../../backend/tests/test_planner.py#L213)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_T03_conflicting_timetable(api):
    create(api, "personal-events", starts_at=dt("09:30"), ends_at=dt("10:30"))
    result = api("POST", "timetable-entries", DATA["timetable-entries"], 409, phase="L4")
    assert result["error"]["conflicts"][0]["source_type"] == "personal_event"
    assert api("GET", "enrollments") == []
```

</details>

### `test_T04_link_write_rollback`（第 220 行）

- 輸入：`api, mutate`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 link write rollback；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:220](../../backend/tests/test_planner.py#L220)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_T04_link_write_rollback(api, mutate):
    mutate("CREATE TRIGGER fail_entry AFTER INSERT ON planner_resources WHEN NEW.kind='timetable-entries' BEGIN SELECT RAISE(FAIL, 'entry failure'); END")
    api("POST", "timetable-entries", DATA["timetable-entries"], 500, phase="L5")
    assert api("GET", "enrollments") == [] and api("GET", "timetable-entries") == []
```

</details>

### `test_CA01_calendar_dedup_and_deadlines`（第 226 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 calendar dedup and deadlines；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:226](../../backend/tests/test_planner.py#L226)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_CA01_calendar_dedup_and_deadlines(api):
    entry = create(api, "timetable-entries")
    create(api, "personal-events")
    create(api, "tasks")
    p = plan(api, allowed_windows=[meeting("11:00", "12:00")])
    confirm(api, p, "11:00", "12:00")
    result = api("GET", "calendar?from=2026-10-05&to=2026-10-11")
    assert len(result["events"]) == 4 and len(result["task_deadlines"]) == 1
    assert {e["source_type"] for e in result["events"]} == {"class", "personal_event", "study_session"}
    assert len({e["event_key"] for e in result["events"]}) == 4
    assert all(entry["entry_id"] in e["source_id"] for e in result["events"] if e["source_type"] == "class")
```

</details>

### `test_CA02_invalid_calendar_range`（第 240 行）

- 輸入：`api, range`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 invalid calendar range；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:240](../../backend/tests/test_planner.py#L240)

裝飾器（含路由／fixture／測試參數）：

```python
@pytest.mark.parametrize('range', ['from=2026-10-06&to=2026-10-05', 'from=2026-10-01&to=2026-11-01'])
```

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_CA02_invalid_calendar_range(api, range):
    api("GET", "calendar?" + range, status=422, phase="L2")
```

</details>

### `test_CA03_outside_semester`（第 244 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 outside semester；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:244](../../backend/tests/test_planner.py#L244)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_CA03_outside_semester(api):
    create(api, "timetable-entries")
    assert api("GET", "calendar?from=2026-08-03&to=2026-08-09")["events"] == []
```

</details>

### `test_TA01_TA02_TA03_task`（第 249 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 task；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:249](../../backend/tests/test_planner.py#L249)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_TA01_TA02_TA03_task(api):
    t = create(api, "tasks", due_date="2026-10-05")
    assert t["due_time"] is None and t["completed"] is False
    assert api("GET", "calendar?from=2026-10-05&to=2026-10-05")["events"] == []
    updated = api("PATCH", "tasks/" + t["task_id"], {"completed": True})
    assert updated["completed"] and updated["due_time"] is None
    api("POST", "tasks", {**DATA["tasks"], "title": "  "}, 422, phase="L2")
```

</details>

### `test_PE01_PE02_cross_day`（第 258 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 cross day；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:258](../../backend/tests/test_planner.py#L258)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_PE01_PE02_cross_day(api):
    row = create(api, "personal-events", starts_at=dt("23:00"), ends_at=dt("01:00", "2026-10-06"))
    for d in ("2026-10-05", "2026-10-06"):
        events = api("GET", f"calendar?from={d}&to={d}")["events"]
        assert len(events) == 1 and events[0]["starts_at"] == row["starts_at"]
    api("POST", "personal-events", {**DATA["personal-events"], "ends_at": dt("19:00")}, 422)
```

</details>

### `test_PE03_conflict_with_study`（第 266 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 conflict with study；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:266](../../backend/tests/test_planner.py#L266)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_PE03_conflict_with_study(api):
    p = plan(api)
    confirm(api, p)
    error = api("POST", "personal-events", {**DATA["personal-events"], "starts_at": dt("09:30"), "ends_at": dt("10:30")}, 409)
    assert error["error"]["conflicts"][0]["source_type"] == "study_session"
```

</details>

### `test_CF01_CF02_overlap_and_boundary`（第 273 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 overlap and boundary；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:273](../../backend/tests/test_planner.py#L273)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_CF01_CF02_overlap_and_boundary(api):
    create(api, "timetable-entries")
    result = api("POST", "schedule/conflicts", {"starts_at": dt("09:30"), "ends_at": dt("10:30")})
    assert result["has_conflict"] and result["check_complete"]
    assert result["conflicts"][0]["overlap_starts_at"] == dt("09:30")
    assert result["conflicts"][0]["overlap_ends_at"] == dt("10:00")
    assert not api("POST", "schedule/conflicts", {"starts_at": dt("10:00"), "ends_at": dt("11:00")})["has_conflict"]
```

</details>

### `test_CF03_GE03_unknown_class`（第 282 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 unknown class；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:282](../../backend/tests/test_planner.py#L282)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_CF03_GE03_unknown_class(api):
    api("POST", "timetable-entries", {"semester_id": SEM, "course_id": "course-demo-002", "offering_id": "offering-demo-003"}, 201)
    result = api("POST", "schedule/conflicts", {"starts_at": dt("09:00"), "ends_at": dt("10:00")})
    assert not result["check_complete"] and result["warnings"]
    p = plan(api)
    assert api("POST", f"study-plans/{p['plan_id']}/generate", status=409)["error"]["code"] == "SCHEDULE_INCOMPLETE"
```

</details>

### `test_AV01_AV02_AV03_availability`（第 290 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 availability；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:290](../../backend/tests/test_planner.py#L290)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_AV01_AV02_AV03_availability(api):
    create(api, "personal-events", starts_at=dt("10:00"), ends_at=dt("11:00"))
    p = {"from": dt("09:00"), "to": dt("12:00"), "allowed_windows": [{"starts_at": dt("09:00"), "ends_at": dt("12:00")}]}
    result = api("POST", "schedule/availability", p)
    assert result["total_free_minutes"] == 120
    assert [(s["starts_at"], s["ends_at"]) for s in result["free_slots"]] == [(dt("09:00"), dt("10:00")), (dt("11:00"), dt("12:00"))]
    p["allowed_windows"].append({"starts_at": dt("10:00"), "ends_at": dt("12:00")})
    assert api("POST", "schedule/availability", p)["total_free_minutes"] == 120
    p.update(allowed_windows=[{"starts_at": dt("10:00"), "ends_at": dt("11:00")}])
    assert api("POST", "schedule/availability", p)["free_slots"] == []
```

</details>

### `test_SP01_SP02_SP03_plan_validation`（第 302 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 plan validation；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:302](../../backend/tests/test_planner.py#L302)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_SP01_SP02_SP03_plan_validation(api):
    p = plan(api)
    assert p["scheduled_minutes"] == 0 and p["plan_version"] == 1
    for change in ({"target_minutes": 0}, {"exam_date": "2026-10-05"}, {"target_minutes": True}):
        api("POST", "study-plans", {**DATA["study-plans"], **change}, 422)
    confirm(api, p)
    api("PATCH", "study-plans/" + p["plan_id"], {"start_date": "2026-10-06", "exam_date": "2026-10-07"}, 409)
```

</details>

### `test_GE01_GE02_generation`（第 311 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 generation；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:311](../../backend/tests/test_planner.py#L311)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_GE01_GE02_generation(api):
    p = plan(api)
    result = api("POST", f"study-plans/{p['plan_id']}/generate")
    assert result["scheduled_minutes"] == 180 and result["remaining_minutes"] == 0 and result["generation_status"] == "complete"
    assert api("GET", f"study-plans/{p['plan_id']}/sessions")["sessions"] == []
    create(api, "personal-events", starts_at=dt("10:00"), ends_at=dt("11:00"))
    result = api("POST", f"study-plans/{p['plan_id']}/generate")
    assert result["scheduled_minutes"] == 120 and result["remaining_minutes"] == 60 and result["generation_status"] == "partial"
```

</details>

### `test_GE04_future_ai`（第 322 行）

- 輸入：`無顯式參數`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 future ai；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:322](../../backend/tests/test_planner.py#L322)

裝飾器（含路由／fixture／測試參數）：

```python
@pytest.mark.skip(reason='GE04：baseline 不接外部 AI；502 驗收未執行')
```

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_GE04_future_ai():
    pass
```

</details>

### `test_SS01_SS02_SS03_recheck_and_version`（第 326 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 recheck and version；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:326](../../backend/tests/test_planner.py#L326)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_SS01_SS02_SS03_recheck_and_version(api):
    p = plan(api)
    old = confirm(api, p)
    assert old["plan_version"] == 2
    generated = api("POST", f"study-plans/{p['plan_id']}/generate")
    create(api, "personal-events", starts_at=dt("10:00"), ends_at=dt("11:00"))
    path = f"study-plans/{p['plan_id']}/sessions"
    api("PUT", path, {"plan_version": 2, "sessions": generated["candidates"]}, 409)
    api("PUT", path, {"plan_version": 1, "sessions": []}, 409)
    assert api("GET", path) == old
```

</details>

### `test_SS04_SS05_session_adjustment`（第 338 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 session adjustment；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:338](../../backend/tests/test_planner.py#L338)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_SS04_SS05_session_adjustment(api):
    p = plan(api)
    saved = confirm(api, p)
    session = saved["sessions"][0]
    create(api, "personal-events", starts_at=dt("10:00"), ends_at=dt("11:00"))
    api("PATCH", "study-sessions/" + session["session_id"], {"plan_version": 2, "starts_at": dt("10:00"), "ends_at": dt("11:00")}, 409)
    api("DELETE", "study-sessions/" + session["session_id"] + "?plan_version=2", status=204)
    current = api("GET", f"study-plans/{p['plan_id']}/sessions")
    assert current["plan_version"] == 3 and current["scheduled_minutes"] == 0
```

</details>

### `test_PC01_PC02_planning_does_not_earn_credits`（第 349 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 planning does not earn credits；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:349](../../backend/tests/test_planner.py#L349)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_PC01_PC02_planning_does_not_earn_credits(api):
    select_rule(api)
    create(api, "planned-courses")
    assert api("GET", "graduation-progress")["earned_credits"] == 0
    api("POST", "planned-courses", DATA["planned-courses"], 409)
```

</details>

### `test_CK01_CK02_planning_check`（第 356 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 planning check；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:356](../../backend/tests/test_planner.py#L356)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_CK01_CK02_planning_check(api):
    result = api("POST", "planned-courses/check", {"target_semester_id": SEM,
        "items": [{"course_id": "course-demo-004"}, {"course_id": "course-demo-004"}]})
    assert result["overall_status"] == "issues_found" and result["duplicate_courses"] == ["course-demo-004"]
    assert result["prerequisite_checks"][0]["status"] == "not_met"
    result = api("POST", "planned-courses/check", {"target_semester_id": SEM, "items": [{"course_id": COURSE}]})
    assert result["overall_status"] == "needs_confirmation" and not result["schedule_check_complete"]
```

</details>

### `test_GR01_GR02_PR01_PR02_rules`（第 365 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 rules；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:365](../../backend/tests/test_planner.py#L365)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_GR01_GR02_PR01_PR02_rules(api):
    rule = api("GET", "graduation-rules/" + RULE)
    assert rule["total_credits_required"] == 133 and rule["sources"] and rule["verification_scope"]
    assert rule["unmapped_required_courses"] and rule["required_course_ids"] == []
    api("GET", "graduation-rules/unknown", status=404)
    ps = api("GET", "programs?rule_set_id=" + RULE)
    assert len(ps) == 3 and all(p["minimum_passed_courses"] == 3 and p["data_status"] == "needs_confirmation" for p in ps)
    api("GET", "programs", status=422, phase="L2")
```

</details>

### `test_LP01_LP02_LP03_lectures`（第 375 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 lectures；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:375](../../backend/tests/test_planner.py#L375)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_LP01_LP02_LP03_lectures(api):
    assert api("GET", "lecture-progress") == {"user_id": "user-demo-001", "professional_count": None, "general_count": None, "updated_at": None}
    saved = api("PUT", "lecture-progress", {"professional_count": 10, "general_count": 11})
    for value in (-1, 1.5, True):
        api("PUT", "lecture-progress", {"professional_count": 20, "general_count": value}, 422, phase="L2")
    assert api("GET", "lecture-progress") == saved
```

</details>

### `test_GP01_GP02_GP03_GP04_progress`（第 383 行）

- 輸入：`api, mutate`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 progress；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:383](../../backend/tests/test_planner.py#L383)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_GP01_GP02_GP03_GP04_progress(api, mutate):
    select_rule(api)
    mutate("UPDATE courses SET credits=100 WHERE course_id=?", (COURSE,))
    create(api, "enrollments")
    create(api, "enrollments", course_id="course-demo-002", enrollment_status="in_progress", passed=None, grade=None)
    create(api, "planned-courses", course_id="course-demo-003")
    result = api("GET", "graduation-progress")
    total = next(c for c in result["checks"] if c["check_id"] == "total_credits")
    assert total["actual_value"] == 100 and total["remaining_value"] == 33
    assert any(c["status"] == "needs_confirmation" for c in result["checks"])
    api("PUT", "lecture-progress", {"professional_count": 10, "general_count": 11})
    checks = {c["check_id"]: c for c in api("GET", "graduation-progress")["checks"]}
    assert checks["lecture_professional"]["remaining_value"] == 0 and checks["lecture_general"]["remaining_value"] == 1
```

</details>

### `test_GP05_allocation_once`（第 398 行）

- 輸入：`api, mutate`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 allocation once；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:398](../../backend/tests/test_planner.py#L398)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_GP05_allocation_once(api, mutate):
    select_rule(api)
    mutate("UPDATE courses SET credits=24 WHERE course_id=?", (COURSE,))
    mutate("INSERT INTO course_classifications VALUES (?,?,?)", (COURSE, RULE, "department_elective"))
    create(api, "enrollments")
    result = api("GET", "graduation-progress")
    assert result["earned_credits"] == 24
    parts = result["credit_allocation"][0]["allocations"]
    assert parts == [{"category": "department_elective", "credits": 12}, {"category": "free_elective", "credits": 12}]
    assert sum(p["credits"] for p in parts) == 24
```

</details>

### `test_DB01_DB02_dashboard`（第 410 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 dashboard；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:410](../../backend/tests/test_planner.py#L410)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_DB01_DB02_dashboard(api):
    select_rule(api)
    create(api, "tasks", due_date="2026-10-05")
    p = plan(api)
    confirm(api, p)
    result = api("GET", "dashboard?date=2026-10-05")
    assert result["today_task_summary"] == {"total": 1, "completed": 0}
    assert result["week_study_summary"] == {"scheduled_minutes": 60, "session_count": 1}
    assert result["graduation_summary"]["earned_credits"] == api("GET", "graduation-progress")["earned_credits"]
    api("GET", "dashboard?date=bad", status=422, phase="L2")
```

</details>

### `test_MP01_MP02_maps`（第 422 行）

- 輸入：`api, planner_app, evidence`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 maps；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:422](../../backend/tests/test_planner.py#L422)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_MP01_MP02_maps(api, planner_app, evidence):
    maps = api("GET", "campus-maps")
    assert len(maps) == 3 and all(m["alt_text"] for m in maps)
    for m in maps:
        response = planner_app.test_client().get(m["image_url"])
        evidence.append({"image_url": m["image_url"], "actual_status": response.status_code,
                         "content_type": response.content_type, "bytes": len(response.data)})
        assert response.status_code == 200 and response.data.startswith(b"\x89PNG")
    assert api("GET", "campus-maps?campus_id=campus-demo") == []
```

</details>

### `test_B01_task_event_reference_cleanup`（第 433 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 task event reference cleanup；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:433](../../backend/tests/test_planner.py#L433)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_B01_task_event_reference_cleanup(api):
    event = create(api, "personal-events")
    task = create(api, "tasks", event_id=event["event_id"])
    api("DELETE", "personal-events/" + event["event_id"], status=204)
    assert api("GET", "tasks/" + task["task_id"])["event_id"] is None
    other = create(api, "personal-events")
    task2 = create(api, "tasks", event_id=other["event_id"])
    api("DELETE", "tasks/" + task2["task_id"], status=204)
    assert api("GET", "personal-events/" + other["event_id"])
```

</details>

### `test_B02_exam_links_guarded`（第 444 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 exam links guarded；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:444](../../backend/tests/test_planner.py#L444)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_B02_exam_links_guarded(api):
    task = create(api, "tasks", type="exam", due_date="2026-10-06", course_id=COURSE)
    p = plan(api, exam_task_id=task["task_id"])
    api("PATCH", "tasks/" + task["task_id"], {"due_date": "2026-10-07"}, 409)
    api("PATCH", "tasks/" + task["task_id"], {"type": "todo"}, 409)
    api("DELETE", "tasks/" + task["task_id"], status=409)
    api("PATCH", "study-plans/" + p["plan_id"], {"exam_task_id": None})
    api("DELETE", "tasks/" + task["task_id"], status=204)
```

</details>

### `test_B03_plan_sessions_isolation_tail_and_clear`（第 454 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 plan sessions isolation tail and clear；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:454](../../backend/tests/test_planner.py#L454)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_B03_plan_sessions_isolation_tail_and_clear(api):
    p = plan(api, target_minutes=90)
    generated = api("POST", f"study-plans/{p['plan_id']}/generate")
    assert [s["ends_at"] for s in generated["candidates"]] == [dt("10:00"), dt("10:30")]
    saved = api("PUT", f"study-plans/{p['plan_id']}/sessions", {"plan_version": 1, "sessions": generated["candidates"]})
    p2 = plan(api)
    other = confirm(api, p2, "11:00", "12:00")
    newer = api("POST", f"study-plans/{p['plan_id']}/generate")
    assert newer["scheduled_minutes"] == 90  # Ignore own sessions; keep other plan occupied.
    api("PUT", f"study-plans/{p['plan_id']}/sessions", {"plan_version": 2, "sessions": []})
    assert api("GET", f"study-plans/{p2['plan_id']}/sessions") == other
    api("DELETE", "study-plans/" + p2["plan_id"], status=204)
    api("PATCH", "study-sessions/" + other["sessions"][0]["session_id"], {"plan_version": 2, "title": "missing"}, 404)
```

</details>

### `test_B04_put_rollback_after_delete`（第 469 行）

- 輸入：`api, mutate`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 put rollback after delete；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:469](../../backend/tests/test_planner.py#L469)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_B04_put_rollback_after_delete(api, mutate):
    p = plan(api)
    before = confirm(api, p)
    mutate("CREATE TRIGGER fail_session AFTER INSERT ON planner_resources WHEN NEW.kind='study-sessions' BEGIN SELECT RAISE(FAIL, 'session failure'); END")
    api("PUT", f"study-plans/{p['plan_id']}/sessions", {"plan_version": 2,
        "sessions": [{"title": "later", "starts_at": dt("10:00"), "ends_at": dt("11:00")}]}, 500, phase="L5")
    assert api("GET", f"study-plans/{p['plan_id']}/sessions") == before
```

</details>

### `test_B05_invalid_session_sets`（第 484 行）

- 輸入：`api, sessions`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 invalid session sets；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:484](../../backend/tests/test_planner.py#L484)

裝飾器（含路由／fixture／測試參數）：

```python
@pytest.mark.parametrize('sessions', [[{'title': 'outside', 'starts_at': dt('08:00'), 'ends_at': dt('09:00')}], [{'title': 'long', 'starts_at': dt('09:00'), 'ends_at': dt('11:00')}], [{'title': 'short1', 'starts_at': dt('09:00'), 'ends_at': dt('09:30')}, {'title': 'short2', 'starts_at': dt('10:00'), 'ends_at': dt('10:30')}]])
```

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_B05_invalid_session_sets(api, sessions):
    p = plan(api)
    api("PUT", f"study-plans/{p['plan_id']}/sessions", {"plan_version": 1, "sessions": sessions}, 422)
```

</details>

### `test_B06_exclusion_ownership_and_self_edit`（第 489 行）

- 輸入：`api, mutate`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 exclusion ownership and self edit；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:489](../../backend/tests/test_planner.py#L489)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_B06_exclusion_ownership_and_self_edit(api, mutate):
    event = create(api, "personal-events")
    result = api("POST", "schedule/conflicts", {"starts_at": event["starts_at"], "ends_at": event["ends_at"],
        "exclude_source": {"source_type": "personal_event", "source_id": event["event_id"]}})
    assert not result["has_conflict"]
    api("PATCH", "personal-events/" + event["event_id"], {"title": "self-edit"})
    mutate("INSERT INTO user_profiles(user_id) VALUES ('other')")
    mutate("UPDATE planner_resources SET user_id='other' WHERE id=?", (event["event_id"],))
    api("POST", "schedule/conflicts", {"starts_at": event["starts_at"], "ends_at": event["ends_at"],
        "exclude_source": {"source_type": "personal_event", "source_id": event["event_id"]}}, 404)
```

</details>

### `test_B07_enrollment_calendar_and_manual_override`（第 501 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 enrollment calendar and manual override；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:501](../../backend/tests/test_planner.py#L501)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_B07_enrollment_calendar_and_manual_override(api):
    enrollment = create(api, "enrollments", offering_id="offering-demo-001")
    before = api("GET", "calendar?from=2026-10-05&to=2026-10-11")
    assert len(before["events"]) == 2
    entry = create(api, "timetable-entries", meetings=[meeting("14:00", "15:00")])
    after = api("GET", "calendar?from=2026-10-05&to=2026-10-11")
    assert len(after["events"]) == 1 and after["events"][0]["starts_at"] == dt("14:00")
    assert entry["enrollment_id"] == enrollment["enrollment_id"]
    api("PATCH", "enrollments/" + enrollment["enrollment_id"], {"course_id": "course-demo-002", "offering_id": None}, 409)
```

</details>

### `test_B08_catalog_entry_and_mismatched_offering`（第 512 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 catalog entry and mismatched offering；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:512](../../backend/tests/test_planner.py#L512)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_B08_catalog_entry_and_mismatched_offering(api):
    api("POST", "timetable-entries", {"course_id": COURSE, "semester_id": SEM, "offering_id": "offering-demo-001", "meetings": [meeting()]}, 422)
    row = api("POST", "timetable-entries", {"course_id": COURSE, "semester_id": SEM, "offering_id": "offering-demo-001"}, 201)
    assert row["source_type"] == "catalog" and row["section_name"] == "A班"
    api("POST", "planned-courses", {**DATA["planned-courses"], "offering_id": "offering-demo-003"}, 422)
```

</details>

### `test_B09_task_filter_order_null_and_partial_dates`（第 519 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 task filter order null and partial dates；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:519](../../backend/tests/test_planner.py#L519)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_B09_task_filter_order_null_and_partial_dates(api):
    late = create(api, "tasks", due_time="12:00")
    no_time = create(api, "tasks")
    early = create(api, "tasks", due_time="09:00", completed=True)
    assert [t["task_id"] for t in api("GET", "tasks")] == [early["task_id"], late["task_id"], no_time["task_id"]]
    assert len(api("GET", "tasks?completed=false&from=2026-10-09&to=2026-10-09")) == 2
    api("GET", "tasks?completed=1", status=422)
    api("GET", "tasks?from=2026-10-10&to=2026-10-09", status=422)
```

</details>

### `test_B10_timezone_and_read_only_preview`（第 529 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 timezone and read only preview；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:529](../../backend/tests/test_planner.py#L529)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_B10_timezone_and_read_only_preview(api):
    create(api, "personal-events", starts_at="2026-10-05T01:00:00Z", ends_at="2026-10-05T02:00:00Z")
    assert api("POST", "schedule/conflicts", {"starts_at": dt("09:00"), "ends_at": dt("10:00")})["has_conflict"]
    api("POST", "personal-events", {**DATA["personal-events"], "starts_at": "2026-10-05T20:00:00"}, 422)
```

</details>

### `test_B11_missing_rule_dashboard_no_fake_numbers`（第 535 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 missing rule dashboard no fake numbers；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:535](../../backend/tests/test_planner.py#L535)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_B11_missing_rule_dashboard_no_fake_numbers(api):
    g = api("GET", "graduation-progress")
    assert g["overall_status"] == "needs_confirmation" and g["earned_credits"] is None
    d = api("GET", "dashboard?date=2026-10-05")
    assert d["graduation_summary"]["earned_credits"] is None
```

</details>

### `test_B12_snapshot_immutable_and_invalid_output`（第 542 行）

- 輸入：`api, mutate`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 snapshot immutable and invalid output；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:542](../../backend/tests/test_planner.py#L542)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_B12_snapshot_immutable_and_invalid_output(api, mutate):
    enrollment = create(api, "enrollments")
    mutate("UPDATE courses SET credits=9, name='Changed' WHERE course_id=?", (COURSE,))
    updated = api("PATCH", "enrollments/" + enrollment["enrollment_id"], {"grade": 90})
    assert updated["course_snapshot"] == enrollment["course_snapshot"]
    task = create(api, "tasks")
    mutate("UPDATE planner_resources SET body=json_remove(body,'$.completed') WHERE id=?", (task["task_id"],))
    api("GET", "tasks/" + task["task_id"], status=500)
```

</details>

### `test_B13_unknown_query_all_crud`（第 553 行）

- 輸入：`api, kind`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 unknown query all crud；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:553](../../backend/tests/test_planner.py#L553)

裝飾器（含路由／fixture／測試參數）：

```python
@pytest.mark.parametrize('kind', DATA)
```

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_B13_unknown_query_all_crud(api, kind):
    api("GET", kind + "?typo=1", status=422, phase="L2")
```

</details>

### `test_B14_sql_read_error_is_500`（第 557 行）

- 輸入：`api, monkeypatch`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 sql read error is 500；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:557](../../backend/tests/test_planner.py#L557)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_B14_sql_read_error_is_500(api, monkeypatch):
    from app import planner
    original = planner.get_db
    def fail():
        db = original()
        db.set_authorizer(lambda action, *_: sqlite3.SQLITE_DENY if action == sqlite3.SQLITE_READ else sqlite3.SQLITE_OK)
        return db
    monkeypatch.setattr(planner, "get_db", fail)
    api("GET", "graduation-progress", status=500)
```

</details>

### `test_B14_sql_read_error_is_500.fail`（第 560 行）

- 輸入：`無顯式參數`
- 輸出／副作用：SQLite connection；後續讀取才失敗
- 目的：設定 SQLite authorizer 拒絕讀取，用於模擬資料庫失敗
- 位置：[backend/tests/test_planner.py:560](../../backend/tests/test_planner.py#L560)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def fail():
        db = original()
        db.set_authorizer(lambda action, *_: sqlite3.SQLITE_DENY if action == sqlite3.SQLITE_READ else sqlite3.SQLITE_OK)
        return db
```

</details>

### `test_B15_openapi_paths`（第 568 行）

- 輸入：`planner_app, evidence`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 openapi paths；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:568](../../backend/tests/test_planner.py#L568)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_B15_openapi_paths(planner_app, evidence):
    spec = planner_app.test_client().get("/openapi.json").json
    for kind in DATA:
        assert {"get", "post"} <= spec["paths"][PREFIX + kind].keys()
    assert "put" in spec["paths"][PREFIX + "study-plans/{plan_id}/sessions"]
    task_input = spec["paths"][PREFIX + "tasks"]["post"]["requestBody"]["content"]["application/json"]["schema"]
    assert task_input["additionalProperties"] is False and task_input["required"] == ["title"]
    assert "201" in spec["paths"][PREFIX + "tasks"]["post"]["responses"]
    evidence.append({"openapi_paths": list(spec["paths"])})
```

</details>

### `test_B16_week_boundary_study_minutes`（第 579 行）

- 輸入：`api, mutate`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 week boundary study minutes；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:579](../../backend/tests/test_planner.py#L579)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_B16_week_boundary_study_minutes(api, mutate):
    # Cross-week persisted session fixture: dashboard clips rather than attributing full duration.
    p = plan(api)
    saved = confirm(api, p)
    s = saved["sessions"][0]
    mutate("UPDATE planner_resources SET body=json_set(body,'$.starts_at',?,'$.ends_at',?) WHERE id=?",
           (dt("23:30", "2026-10-04"), dt("00:30"), s["session_id"]))
    result = api("GET", "dashboard?date=2026-10-05")
    assert result["week_study_summary"] == {"session_count": 1, "scheduled_minutes": 30}
```

</details>

### `test_B17_lecture_storage_rollback`（第 590 行）

- 輸入：`api, mutate`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 lecture storage rollback；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:590](../../backend/tests/test_planner.py#L590)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_B17_lecture_storage_rollback(api, mutate):
    before = api("PUT", "lecture-progress", {"professional_count": 1, "general_count": 2})
    mutate("CREATE TRIGGER fail_lecture AFTER UPDATE ON lecture_progress BEGIN SELECT RAISE(FAIL, 'failure'); END")
    api("PUT", "lecture-progress", {"professional_count": 10, "general_count": 12}, 500, phase="L5")
    assert api("GET", "lecture-progress") == before
```

</details>

### `test_B18_init_preserves_data_and_rule_version`（第 597 行）

- 輸入：`api, planner_app, mutate, evidence`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 init preserves data and rule version；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:597](../../backend/tests/test_planner.py#L597)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_B18_init_preserves_data_and_rule_version(api, planner_app, mutate, evidence):
    row = create(api, "tasks")
    saved = snapshot(planner_app)
    result = planner_app.test_cli_runner().invoke(args=["init-db"])
    evidence.append({"init_exit": result.exit_code, "init_output": result.output})
    assert result.exit_code == 0 and snapshot(planner_app) == saved
    assert api("GET", "tasks/" + row["task_id"]) == row
    mutate("UPDATE graduation_rule_documents SET digest='changed'")
    result = planner_app.test_cli_runner().invoke(args=["init-db"])
    evidence.append({"changed_rule_init_exit": result.exit_code, "error": str(result.exception)})
    assert result.exit_code != 0
```

</details>

### `test_B19_real_http_and_restart`（第 610 行）

- 輸入：`planner_app, evidence`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 real http and restart；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:610](../../backend/tests/test_planner.py#L610)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_B19_real_http_and_restart(planner_app, evidence):
    code = ("from app import create_app; from werkzeug.serving import make_server; "
            "s=make_server('127.0.0.1',0,create_app()); print(s.server_port,flush=True); s.serve_forever()")
    task_id = None
    for phase in ("create", "restart"):
        proc = subprocess.Popen([sys.executable, "-u", "-c", code], cwd=Path(__file__).resolve().parents[1],
            env=dict(os.environ, ME_DATABASE=planner_app.config["DATABASE"]), stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        try:
            assert select.select([proc.stdout], [], [], 10)[0]
            port = proc.stdout.readline().strip()
            if not port:
                _, error = proc.communicate(timeout=5)
                pytest.fail(error)
            requests = [("POST", "tasks", DATA["tasks"])] if phase == "create" else [
                ("GET", "tasks/" + task_id, None),
                ("GET", "calendar?from=2026-10-05&to=2026-10-11", None),
                ("GET", "graduation-rules/" + RULE, None),
                ("GET", "dashboard?date=2026-10-09", None)]
            for method, path, payload in requests:
                url = f"http://127.0.0.1:{port}{PREFIX}{path}"
                req = Request(url, data=json.dumps(payload).encode() if payload else None, method=method,
                              headers={"Content-Type": "application/json"})
                with urlopen(req, timeout=5) as response:
                    body = json.load(response)
                    evidence.append({"transport": "real HTTP", "phase": phase, "pid": proc.pid, "url": url,
                                     "method": method, "input": payload, "actual_status": response.status, "actual_body": body})
                    assert response.status == (201 if method == "POST" else 200)
                    if method == "POST":
                        task_id = body["data"]["task_id"]
                    elif path.startswith("tasks/"):
                        assert body["data"]["task_id"] == task_id and body["data"]["due_time"] is None
        finally:
            proc.terminate()
            proc.communicate(timeout=10)
```

</details>

### `test_B20_fully_mapped_synthetic_graduation_met`（第 646 行）

- 輸入：`api, planner_app, evidence`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 fully mapped synthetic graduation met；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:646](../../backend/tests/test_planner.py#L646)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_B20_fully_mapped_synthetic_graduation_met(api, planner_app, evidence):
    """Synthetic confirmed mappings exercise the met branch; not actual student records."""
    from app.planner_core import course_snapshot, dump, timestamp
    from app.planner_graduation import document
    select_rule(api)
    with planner_app.app_context():
        db = get_db()
        d = document(db, RULE)
        counter = 0
        def passed_course(name, credits, category, source_key=None, domain=None):
            nonlocal counter
            counter += 1
            cid = "test-confirmed-" + str(counter)
            db.execute("INSERT INTO courses VALUES (?,?,?,?,?,?,?,?)", (cid, None, name, credits, "dept-nutn-csie", "unknown", None, None))
            db.execute("INSERT INTO course_classifications VALUES (?,?,?)", (cid, RULE, category))
            if source_key:
                db.execute("INSERT INTO graduation_course_mappings VALUES (?,?,?)", (RULE, source_key, cid))
            if domain:
                db.execute("INSERT INTO graduation_course_domains VALUES (?,?,?)", (RULE, cid, domain))
            payload = {"course_id": cid, "semester_id": SEM, "offering_id": None, "enrollment_status": "finished",
                       "passed": True, "grade": None, "course_snapshot": course_snapshot(db, cid)}
            now = timestamp()
            db.execute("INSERT INTO planner_resources VALUES (?,?,?,?,?,?)",
                       ("enrollments", "test-record-" + str(counter), "user-demo-001", dump(payload), now, now))
        for c in d["credit_requirements"]["department_required"]["courses"]:
            passed_course(c["name"], c["credits"], "department_required", "required:" + c["course_code"])
        for i, c in enumerate(d["credit_requirements"]["general_education"]["core"]["requirements"]):
            passed_course(c["name"], c["required_credits"], "general_core", f"general_core:{i}")
        passed_course("科技法律", 2, "college_required", "college:0")
        for domain in ("文史哲藝術", "社會脈動", "生命科學"):
            passed_course("測試領域課 " + domain, 4, "general_domain", domain=domain)
        passed_course("測試多元課", 6, "general_diverse")
        passed_course("測試系選修", 12, "department_elective")
        passed_course("測試自由選修", 20, "free_elective")
        for p in d["program_requirements"]["programs"]:
            for i, name in enumerate(p["courses"][:3]):
                passed_course(name + "（零學分測試項目）", 0, "free_elective", f"program:{p['id']}:{i}")
        db.commit()
    evidence.append({"synthetic_fixture": "133 credits with explicit required/core/domain/program mappings; 0-credit program fixtures are test-only"})
    api("PUT", "lecture-progress", {"professional_count": 10, "general_count": 12})
    result = api("GET", "graduation-progress")
    assert result["earned_credits"] == 133
    assert result["overall_status"] == "met" and all(c["status"] == "met" for c in result["checks"])
    assert result["missing_required_courses"] == []
    assert sum(p["credits"] for row in result["credit_allocation"] for p in row["allocations"]) == 133
```

</details>

### `test_B20_fully_mapped_synthetic_graduation_met.passed_course`（第 655 行）

- 輸入：`name, credits, category, source_key=None, domain=None`
- 輸出／副作用：None；更新 counter 並寫入測試資料庫
- 目的：建立合成已通過課程、分類、可選映射及修課快照以測試全達標分支
- 位置：[backend/tests/test_planner.py:655](../../backend/tests/test_planner.py#L655)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def passed_course(name, credits, category, source_key=None, domain=None):
            nonlocal counter
            counter += 1
            cid = "test-confirmed-" + str(counter)
            db.execute("INSERT INTO courses VALUES (?,?,?,?,?,?,?,?)", (cid, None, name, credits, "dept-nutn-csie", "unknown", None, None))
            db.execute("INSERT INTO course_classifications VALUES (?,?,?)", (cid, RULE, category))
            if source_key:
                db.execute("INSERT INTO graduation_course_mappings VALUES (?,?,?)", (RULE, source_key, cid))
            if domain:
                db.execute("INSERT INTO graduation_course_domains VALUES (?,?,?)", (RULE, cid, domain))
            payload = {"course_id": cid, "semester_id": SEM, "offering_id": None, "enrollment_status": "finished",
                       "passed": True, "grade": None, "course_snapshot": course_snapshot(db, cid)}
            now = timestamp()
            db.execute("INSERT INTO planner_resources VALUES (?,?,?,?,?,?)",
                       ("enrollments", "test-record-" + str(counter), "user-demo-001", dump(payload), now, now))
```

</details>

### `test_B21_successful_session_patch_and_version`（第 693 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 successful session patch and version；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:693](../../backend/tests/test_planner.py#L693)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_B21_successful_session_patch_and_version(api):
    p = plan(api)
    result = confirm(api, p)
    s = result["sessions"][0]
    changed = api("PATCH", "study-sessions/" + s["session_id"], {"plan_version": 2, "title": "更新標題"})
    assert changed["session"]["session_id"] == s["session_id"]
    assert changed["session"]["starts_at"] == s["starts_at"] and changed["plan_version"] == 3
    api("DELETE", "study-sessions/" + s["session_id"] + "?plan_version=2", status=409)
```

</details>

### `test_B22_in_progress_is_not_passed_prerequisite`（第 703 行）

- 輸入：`api`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 in progress is not passed prerequisite；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:703](../../backend/tests/test_planner.py#L703)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_B22_in_progress_is_not_passed_prerequisite(api):
    create(api, "enrollments", course_id="course-demo-002", enrollment_status="in_progress", passed=None, grade=None)
    create(api, "enrollments", course_id="course-demo-003", enrollment_status="in_progress", passed=None, grade=None)
    result = api("POST", "planned-courses/check", {"target_semester_id": SEM, "items": [{"course_id": "course-demo-004"}]})
    assert result["prerequisite_checks"][0]["status"] == "not_met"
```

</details>

### `test_B23_unknown_query_calculation_endpoints`（第 717 行）

- 輸入：`api, method, path`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 unknown query calculation endpoints；具體案例與斷言如下。
- 位置：[backend/tests/test_planner.py:717](../../backend/tests/test_planner.py#L717)

裝飾器（含路由／fixture／測試參數）：

```python
@pytest.mark.parametrize('method,path', [('GET', 'calendar'), ('POST', 'schedule/conflicts'), ('POST', 'schedule/availability'), ('POST', 'study-plans/unknown/generate'), ('PUT', 'study-plans/unknown/sessions'), ('POST', 'planned-courses/check'), ('GET', 'graduation-rules/' + RULE), ('GET', 'programs'), ('PUT', 'lecture-progress'), ('GET', 'graduation-progress'), ('GET', 'dashboard'), ('GET', 'campus-maps')])
```

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_B23_unknown_query_calculation_endpoints(api, method, path):
    api(method, path + "?typo=1", {} if method in ("POST", "PUT") else None, 422, phase="L2")
```

</details>

另有 1 個匿名函式，全部逐筆列於 [匿名回呼文件](./callback-reference.md)。

## backend/tests/test_task_enhancements.py

用途：待辦描述／優先級／無日期／分頁與 DB health 回歸。

來源：[backend/tests/test_task_enhancements.py:1](../../backend/tests/test_task_enhancements.py#L1)

### `app`（第 11 行）

- 輸入：`tmp_path`
- 輸出／副作用：Flask app fixture
- 目的：建立隔離暫存資料庫並初始化測試 app
- 位置：[backend/tests/test_task_enhancements.py:11](../../backend/tests/test_task_enhancements.py#L11)

裝飾器（含路由／fixture／測試參數）：

```python
@pytest.fixture
```

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def app(tmp_path):
    app = create_app({'TESTING': True, 'DATABASE': str(tmp_path / 'tasks.sqlite3')})
    with app.app_context():
        init_db()
    return app
```

</details>

### `add`（第 18 行）

- 輸入：`client, **fields`
- 輸出／副作用：成功新增的 data
- 目的：以測試 client 新增待辦
- 位置：[backend/tests/test_task_enhancements.py:18](../../backend/tests/test_task_enhancements.py#L18)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def add(client, **fields):
    response = client.post('/api/v1/tasks', json={'title': 'task', **fields})
    assert response.status_code == 201, response.json
    return response.json['data']
```

</details>

### `test_fields_patch_and_restart`（第 24 行）

- 輸入：`app`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 fields patch and restart；具體案例與斷言如下。
- 位置：[backend/tests/test_task_enhancements.py:24](../../backend/tests/test_task_enhancements.py#L24)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_fields_patch_and_restart(app):
    client = app.test_client()
    task = add(client, description=' details ', priority='high')
    assert (task['description'], task['priority'], task['type'], task['due_date']) == ('details', 'high', 'todo', None)
    url = '/api/v1/tasks/' + task['task_id']
    assert client.patch(url, json={'completed': True}).json['data']['description'] == 'details'
    assert client.patch(url, json={'description': ''}).json['data']['description'] == ''
    restarted = create_app({'TESTING': True, 'DATABASE': app.config['DATABASE']}).test_client()
    assert restarted.get(url).json['data']['priority'] == 'high'
```

</details>

### `test_legacy_read_does_not_write`（第 35 行）

- 輸入：`app`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 legacy read does not write；具體案例與斷言如下。
- 位置：[backend/tests/test_task_enhancements.py:35](../../backend/tests/test_task_enhancements.py#L35)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_legacy_read_does_not_write(app):
    client = app.test_client()
    task = add(client, due_date='2026-10-05')
    with app.app_context():
        db = get_db()
        row = json.loads(db.execute('SELECT body FROM planner_resources WHERE id=?', (task['task_id'],)).fetchone()[0])
        del row['description'], row['priority']
        body = json.dumps(row)
        db.execute('UPDATE planner_resources SET body=? WHERE id=?', (body, task['task_id']))
        db.commit()
    url = '/api/v1/tasks/' + task['task_id']
    fetched = client.get(url).json['data']
    assert fetched['description'] == '' and fetched['priority'] == 'medium'
    with app.app_context():
        assert get_db().execute('SELECT body FROM planner_resources WHERE id=?', (task['task_id'],)).fetchone()[0] == body
    assert client.patch(url, json={'priority': 'low'}).status_code == 200
```

</details>

### `test_undated_calendar_dashboard_and_clear`（第 53 行）

- 輸入：`app`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 undated calendar dashboard and clear；具體案例與斷言如下。
- 位置：[backend/tests/test_task_enhancements.py:53](../../backend/tests/test_task_enhancements.py#L53)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_undated_calendar_dashboard_and_clear(app):
    client = app.test_client()
    undated = add(client)
    dated = add(client, due_date='2026-10-05', due_time='09:00')
    url = '/api/v1/tasks/' + dated['task_id']
    assert client.get('/api/v1/tasks?from=2026-10-05&to=2026-10-05').json['meta']['total'] == 1
    calendar = client.get('/api/v1/calendar?from=2026-10-05&to=2026-10-05')
    assert calendar.status_code == 200
    assert len(calendar.json['data']['task_deadlines']) == 1
    assert client.get('/api/v1/dashboard?date=2026-10-05').status_code == 200
    result = client.patch(url, json={'due_date': None})
    assert result.status_code == 200 and result.json['data']['due_time'] is None
    assert client.get('/api/v1/tasks').json['meta']['total'] == 2
    assert client.patch('/api/v1/tasks/' + undated['task_id'], json={'due_time': '09:00'}).status_code == 422
```

</details>

### `test_invalid_patch_is_atomic`（第 73 行）

- 輸入：`app, payload`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 invalid patch is atomic；具體案例與斷言如下。
- 位置：[backend/tests/test_task_enhancements.py:73](../../backend/tests/test_task_enhancements.py#L73)

裝飾器（含路由／fixture／測試參數）：

```python
@pytest.mark.parametrize('payload', [{'description': None}, {'description': 1}, {'description': 'x' * 5001}, {'priority': None}, {'priority': 'urgent'}, {'due_date': 'invalid'}])
```

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_invalid_patch_is_atomic(app, payload):
    client = app.test_client()
    task = add(client)
    url = '/api/v1/tasks/' + task['task_id']
    assert client.patch(url, json=payload).status_code == 422
    assert client.get(url).json['data'] == task
```

</details>

### `test_pagination_defaults_filters_and_stable_order`（第 81 行）

- 輸入：`app`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 pagination defaults filters and stable order；具體案例與斷言如下。
- 位置：[backend/tests/test_task_enhancements.py:81](../../backend/tests/test_task_enhancements.py#L81)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_pagination_defaults_filters_and_stable_order(app):
    client = app.test_client()
    for i in range(52):
        add(client, title=str(i), completed=i == 51)
    first = client.get('/api/v1/tasks').json
    second = client.get('/api/v1/tasks?limit=50&offset=50').json
    assert first['meta'] == {'count': 50, 'total': 52, 'limit': 50, 'offset': 0}
    assert second['meta']['count'] == 2
    assert len({t['task_id'] for t in first['data'] + second['data']}) == 52
    assert client.get('/api/v1/tasks?completed=true&limit=1').json['meta']['total'] == 1
    assert client.get('/api/v1/tasks?offset=100').json['data'] == []
    assert client.get('/api/v1/tasks').json == first
    for query in ('limit=0', 'limit=201', 'offset=-1', 'limit=1.5', 'limit=true', 'limit=1&limit=2'):
        assert client.get('/api/v1/tasks?' + query).status_code == 422
```

</details>

### `test_linked_exam_cannot_lose_date`（第 97 行）

- 輸入：`app`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 linked exam cannot lose date；具體案例與斷言如下。
- 位置：[backend/tests/test_task_enhancements.py:97](../../backend/tests/test_task_enhancements.py#L97)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_linked_exam_cannot_lose_date(app):
    client = app.test_client()
    task = add(client, type='exam', due_date='2026-10-06', course_id='course-demo-001')
    response = client.post('/api/v1/study-plans', json={
        'course_id': 'course-demo-001', 'exam_task_id': task['task_id'],
        'start_date': '2026-10-05', 'exam_date': '2026-10-06', 'target_minutes': 60,
        'session_minutes': 60, 'allowed_windows': [{'weekday': 1, 'start_time': '09:00', 'end_time': '12:00'}]})
    assert response.status_code == 201
    assert client.patch('/api/v1/tasks/' + task['task_id'], json={'due_date': None}).status_code == 409
```

</details>

### `test_openapi_contract`（第 108 行）

- 輸入：`app`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 openapi contract；具體案例與斷言如下。
- 位置：[backend/tests/test_task_enhancements.py:108](../../backend/tests/test_task_enhancements.py#L108)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_openapi_contract(app):
    paths = app.test_client().get('/openapi.json').json['paths']
    schema = paths['/api/v1/tasks']['post']['requestBody']['content']['application/json']['schema']
    assert schema['required'] == ['title']
    assert schema['properties']['description']['maxLength'] == 5000
    assert schema['properties']['due_date']['nullable']
    assert {'limit', 'offset'} <= {p['name'] for p in paths['/api/v1/tasks']['get']['parameters']}
```

</details>

### `test_database_health_detects_missing_table`（第 117 行）

- 輸入：`app`
- 輸出／副作用：正常為 None；斷言不成立拋 AssertionError；標示 skip 的案例不代表已實作或通過。
- 目的：驗證 database health detects missing table；具體案例與斷言如下。
- 位置：[backend/tests/test_task_enhancements.py:117](../../backend/tests/test_task_enhancements.py#L117)

<details><summary>此函式完整來源：具體測試輸入、預期輸出與輔助操作</summary>

```python
def test_database_health_detects_missing_table(app):
    client = app.test_client()
    assert client.get('/api/v1/health').json == {'status': 'ok'}
    with app.app_context():
        get_db().execute('DROP TABLE planner_resources')
        get_db().commit()
    assert client.get('/api/v1/health').status_code == 500
```

</details>

## frontend/README.md

用途：前端啟動、測試、功能與示範限制。

來源：[frontend/README.md:1](../../frontend/README.md#L1)

沒有自行宣告的具名函式。這是資料／設定／樣式／資產，或直接執行的模組／腳本。

## frontend/index.html

用途：HTML root 容器與 main.jsx 模組入口。

來源：[frontend/index.html:1](../../frontend/index.html#L1)

沒有自行宣告的具名函式。這是資料／設定／樣式／資產，或直接執行的模組／腳本。

## frontend/package-lock.json

用途：npm 精確版本與依賴樹鎖定。

來源：[frontend/package-lock.json:1](../../frontend/package-lock.json#L1)

沒有自行宣告的具名函式。這是資料／設定／樣式／資產，或直接執行的模組／腳本。

## frontend/package.json

用途：前端 npm scripts、React/Vite/Prettier 依賴範圍。

來源：[frontend/package.json:1](../../frontend/package.json#L1)

沒有自行宣告的具名函式。這是資料／設定／樣式／資產，或直接執行的模組／腳本。

## frontend/public/maps/fucheng-campus.png

用途：府城校區總覽圖片。

來源：[frontend/public/maps/fucheng-campus.png:1](../../frontend/public/maps/fucheng-campus.png#L1)

沒有自行宣告的具名函式。這是資料／設定／樣式／資產，或直接執行的模組／腳本。

## frontend/public/maps/fucheng-rooms.png

用途：府城教室與處室配置圖片。

來源：[frontend/public/maps/fucheng-rooms.png:1](../../frontend/public/maps/fucheng-rooms.png#L1)

沒有自行宣告的具名函式。這是資料／設定／樣式／資產，或直接執行的模組／腳本。

## frontend/public/maps/rongyu-rooms.png

用途：榮譽教學中心配置圖片。

來源：[frontend/public/maps/rongyu-rooms.png:1](../../frontend/public/maps/rongyu-rooms.png#L1)

沒有自行宣告的具名函式。這是資料／設定／樣式／資產，或直接執行的模組／腳本。

## frontend/src/App.jsx

用途：頂層頁面切換、localStorage 持久化與共享狀態。

來源：[frontend/src/App.jsx:1](../../frontend/src/App.jsx#L1)

### `loadStored`（第 18 行）

- 輸入：`key, fallback`
- 輸出／副作用：陣列
- 目的：讀 localStorage JSON，僅接受陣列，失敗用 fallback
- 位置：[frontend/src/App.jsx:18](../../frontend/src/App.jsx#L18)

### `App`（第 38 行）

- 輸入：`無顯式參數`
- 輸出／副作用：React JSX；更新 state/localStorage
- 目的：頂層整合四個頁面、對話框與狀態，透過 effects 保存瀏覽器資料
- 位置：[frontend/src/App.jsx:38](../../frontend/src/App.jsx#L38)

### `saveItem`（第 69 行）

- 輸入：`item`
- 輸出／副作用：undefined；更新 state 並關閉 dialog
- 目的：依 item.kind 新增／更新行程或待辦，編輯保留完成狀態
- 位置：[frontend/src/App.jsx:69](../../frontend/src/App.jsx#L69)

### `deleteItem`（第 90 行）

- 輸入：`item`
- 輸出／副作用：undefined；更新 state 並關閉 dialog
- 目的：依目前 dialog.kind 刪除指定事項
- 位置：[frontend/src/App.jsx:90](../../frontend/src/App.jsx#L90)

### `toggleCourse`（第 99 行）

- 輸入：`courseId`
- 輸出／副作用：undefined；更新 plannedCourseIds
- 目的：切換課程 ID 是否加入規劃
- 位置：[frontend/src/App.jsx:99](../../frontend/src/App.jsx#L99)

另有 32 個匿名函式，全部逐筆列於 [匿名回呼文件](./callback-reference.md)。

## frontend/src/components/CampusMapDialog.jsx

用途：校區地圖、視圖選擇與縮放。

來源：[frontend/src/components/CampusMapDialog.jsx:1](../../frontend/src/components/CampusMapDialog.jsx#L1)

### `CampusMapDialog`（第 35 行）

- 輸入：`{ initialCampus = "fucheng", location, onClose, }`
- 輸出／副作用：React JSX
- 目的：依校區與教室開啟地圖，提供切換／縮放／原圖
- 位置：[frontend/src/components/CampusMapDialog.jsx:35](../../frontend/src/components/CampusMapDialog.jsx#L35)

### `handleKey`（第 50 行）

- 輸入：`event`
- 輸出／副作用：undefined；必要時呼叫 onClose
- 目的：Escape 關閉地圖
- 位置：[frontend/src/components/CampusMapDialog.jsx:50](../../frontend/src/components/CampusMapDialog.jsx#L50)

### `chooseCampus`（第 57 行）

- 輸入：`nextCampus`
- 輸出／副作用：undefined；更新 campus/viewId/zoom
- 目的：切換校區、選預設視圖並還原縮放
- 位置：[frontend/src/components/CampusMapDialog.jsx:57](../../frontend/src/components/CampusMapDialog.jsx#L57)

另有 12 個匿名函式，全部逐筆列於 [匿名回呼文件](./callback-reference.md)。

## frontend/src/components/CoursePlanner.jsx

用途：修課清單、候選課程、先修提示與規劃學分。

來源：[frontend/src/components/CoursePlanner.jsx:1](../../frontend/src/components/CoursePlanner.jsx#L1)

### `CoursePlanner`（第 5 行）

- 輸入：`{ plannedCourseIds, onToggleCourse }`
- 輸出／副作用：React JSX
- 目的：展示已修、修習中及可規劃課程，計算規劃學分
- 位置：[frontend/src/components/CoursePlanner.jsx:5](../../frontend/src/components/CoursePlanner.jsx#L5)

另有 11 個匿名函式，全部逐筆列於 [匿名回呼文件](./callback-reference.md)。

## frontend/src/components/Dashboard.jsx

用途：今日／本週、時間軸、待辦與摘要。

來源：[frontend/src/components/Dashboard.jsx:1](../../frontend/src/components/Dashboard.jsx#L1)

### `CalendarEvent`（第 17 行）

- 輸入：`{ event, onEditEvent, onOpenMap, onNavigate }`
- 輸出／副作用：React JSX 按鈕
- 目的：依時間計算卡片位置與高度，點擊導向編輯／地圖／學習頁
- 位置：[frontend/src/components/Dashboard.jsx:17](../../frontend/src/components/Dashboard.jsx#L17)

### `WeekCalendar`（第 69 行）

- 輸入：`{ selectedDate, dates, personalEvents, studySessions, onSelectDate, onEditEvent, onOpenMap, onNavigate, }`
- 輸出／副作用：React JSX
- 目的：呈現七日課表格與每日事件
- 位置：[frontend/src/components/Dashboard.jsx:69](../../frontend/src/components/Dashboard.jsx#L69)

### `DayTimeline`（第 122 行）

- 輸入：`{ date, personalEvents, studySessions, onEditEvent, onOpenMap, onNavigate, }`
- 輸出／副作用：React JSX
- 目的：呈現單日事件時間軸或空狀態
- 位置：[frontend/src/components/Dashboard.jsx:122](../../frontend/src/components/Dashboard.jsx#L122)

### `Dashboard`（第 203 行）

- 輸入：`{ selectedDate, onSelectDate, tasks, personalEvents, studySessions, onToggleTask, onEditTask, onEditEvent, onAdd, onOpenMap, onNavigate, }`
- 輸出／副作用：React JSX
- 目的：呈現日週切換、待辦、近期截止與學習／畢業摘要
- 位置：[frontend/src/components/Dashboard.jsx:203](../../frontend/src/components/Dashboard.jsx#L203)

另有 36 個匿名函式，全部逐筆列於 [匿名回呼文件](./callback-reference.md)。

## frontend/src/components/GraduationProgress.jsx

用途：以示範數值展示畢業缺項與修課模擬。

來源：[frontend/src/components/GraduationProgress.jsx:1](../../frontend/src/components/GraduationProgress.jsx#L1)

### `GraduationProgress`（第 5 行）

- 輸入：`{ plannedCourseIds, onNavigate, onToggleCourse, }`
- 輸出／副作用：React JSX
- 目的：展示示範畢業條件、缺項及修課模擬；規劃不計入已得學分
- 位置：[frontend/src/components/GraduationProgress.jsx:5](../../frontend/src/components/GraduationProgress.jsx#L5)

另有 4 個匿名函式，全部逐筆列於 [匿名回呼文件](./callback-reference.md)。

## frontend/src/components/Icon.jsx

用途：內建 SVG paths 與 Icon 元件。

來源：[frontend/src/components/Icon.jsx:1](../../frontend/src/components/Icon.jsx#L1)

### `Icon`（第 89 行）

- 輸入：`{ name, size = 20, className = "" }`
- 輸出／副作用：React JSX
- 目的：依 name 選 SVG，指定 size/className；未知名稱退回 calendar
- 位置：[frontend/src/components/Icon.jsx:89](../../frontend/src/components/Icon.jsx#L89)

## frontend/src/components/ItemDialog.jsx

用途：待辦／私人行程新增編輯表單。

來源：[frontend/src/components/ItemDialog.jsx:1](../../frontend/src/components/ItemDialog.jsx#L1)

### `ItemDialog`（第 6 行）

- 輸入：`{ initial, initialKind = "task", selectedDate, personalEvents, onClose, onSave, onDelete, }`
- 輸出／副作用：React JSX
- 目的：新增／編輯待辦或私人行程，顯示衝突與驗證訊息
- 位置：[frontend/src/components/ItemDialog.jsx:6](../../frontend/src/components/ItemDialog.jsx#L6)

### `handleKey`（第 40 行）

- 輸入：`event`
- 輸出／副作用：undefined；必要時呼叫 onClose
- 目的：Escape 關閉對話框
- 位置：[frontend/src/components/ItemDialog.jsx:40](../../frontend/src/components/ItemDialog.jsx#L40)

### `update`（第 47 行）

- 輸入：`field, value`
- 輸出／副作用：undefined；更新 form/error
- 目的：更新單一表單欄位並清除錯誤
- 位置：[frontend/src/components/ItemDialog.jsx:47](../../frontend/src/components/ItemDialog.jsx#L47)

### `submit`（第 52 行）

- 輸入：`event`
- 輸出／副作用：undefined；成功呼叫 onSave(事項)，失敗 setError
- 目的：防止預設提交、驗證名稱／日期／時序／衝突並保存
- 位置：[frontend/src/components/ItemDialog.jsx:52](../../frontend/src/components/ItemDialog.jsx#L52)

另有 16 個匿名函式，全部逐筆列於 [匿名回呼文件](./callback-reference.md)。

## frontend/src/components/Navigation.jsx

用途：桌面與手機導覽，共用 pages 清單。

來源：[frontend/src/components/Navigation.jsx:1](../../frontend/src/components/Navigation.jsx#L1)

### `Sidebar`（第 11 行）

- 輸入：`{ activePage, onNavigate }`
- 輸出／副作用：React JSX
- 目的：桌面側欄導覽與目前頁標記
- 位置：[frontend/src/components/Navigation.jsx:11](../../frontend/src/components/Navigation.jsx#L11)

### `MobileNav`（第 51 行）

- 輸入：`{ activePage, onNavigate }`
- 輸出／副作用：React JSX
- 目的：手機底部導覽與目前頁標記
- 位置：[frontend/src/components/Navigation.jsx:51](../../frontend/src/components/Navigation.jsx#L51)

另有 5 個匿名函式，全部逐筆列於 [匿名回呼文件](./callback-reference.md)。

## frontend/src/components/StudyPlanner.jsx

用途：讀書條件、排程生成、手動調整與時數摘要。

來源：[frontend/src/components/StudyPlanner.jsx:1](../../frontend/src/components/StudyPlanner.jsx#L1)

### `StudyPlanner`（第 21 行）

- 輸入：`{ personalEvents, studySessions, onUpdateSessions, }`
- 輸出／副作用：React JSX
- 目的：呈現讀書規劃表單、可用時間預覽、候選時段與時數摘要
- 位置：[frontend/src/components/StudyPlanner.jsx:21](../../frontend/src/components/StudyPlanner.jsx#L21)

### `togglePeriod`（第 61 行）

- 輸入：`period`
- 輸出／副作用：undefined；更新 allowedPeriods
- 目的：切換上午／下午／晚上允許時段
- 位置：[frontend/src/components/StudyPlanner.jsx:61](../../frontend/src/components/StudyPlanner.jsx#L61)

### `generatePlan`（第 69 行）

- 輸入：`event`
- 輸出／副作用：undefined；呼叫 onUpdateSessions 並設定提示
- 目的：攔截表單提交並驗證，呼叫本地排程計算替換時段
- 位置：[frontend/src/components/StudyPlanner.jsx:69](../../frontend/src/components/StudyPlanner.jsx#L69)

### `startEdit`（第 100 行）

- 輸入：`session`
- 輸出／副作用：undefined；更新 editingId/draft/editError
- 目的：將指定複習時段放入編輯草稿
- 位置：[frontend/src/components/StudyPlanner.jsx:100](../../frontend/src/components/StudyPlanner.jsx#L100)

### `saveEdit`（第 106 行）

- 輸入：`session`
- 輸出／副作用：undefined；成功呼叫 onUpdateSessions，失敗更新錯誤訊息
- 目的：驗證草稿日期時間與課程／行程／其他複習的衝突
- 位置：[frontend/src/components/StudyPlanner.jsx:106](../../frontend/src/components/StudyPlanner.jsx#L106)

### `removeSession`（第 129 行）

- 輸入：`sessionId`
- 輸出／副作用：undefined；呼叫 onUpdateSessions 並更新提示
- 目的：移除指定複習時段
- 位置：[frontend/src/components/StudyPlanner.jsx:129](../../frontend/src/components/StudyPlanner.jsx#L129)

另有 36 個匿名函式，全部逐筆列於 [匿名回呼文件](./callback-reference.md)。

## frontend/src/data/demo.js

用途：DEMO_DATE、課程、每週課表、初始行程／待辦與畢業測試數值。

來源：[frontend/src/data/demo.js:1](../../frontend/src/data/demo.js#L1)

沒有自行宣告的具名函式。這是資料／設定／樣式／資產，或直接執行的模組／腳本。

## frontend/src/lib/planner.js

用途：純前端日期、衝突檢查與複習排程。

來源：[frontend/src/lib/planner.js:1](../../frontend/src/lib/planner.js#L1)

### `parseDate`（第 11 行）

- 輸入：`iso`
- 輸出／副作用：Date 物件
- 目的：把 YYYY-MM-DD 轉成瀏覽器本地日期
- 位置：[frontend/src/lib/planner.js:11](../../frontend/src/lib/planner.js#L11)

### `toIso`（第 16 行）

- 輸入：`date`
- 輸出／副作用：字串
- 目的：把 Date 格式化為 YYYY-MM-DD
- 位置：[frontend/src/lib/planner.js:16](../../frontend/src/lib/planner.js#L16)

### `addDays`（第 23 行）

- 輸入：`iso, count`
- 輸出／副作用：YYYY-MM-DD 字串
- 目的：以本地日曆日期加減天數
- 位置：[frontend/src/lib/planner.js:23](../../frontend/src/lib/planner.js#L23)

### `weekStart`（第 29 行）

- 輸入：`iso`
- 輸出／副作用：YYYY-MM-DD 字串
- 目的：取得日期所在週的星期一
- 位置：[frontend/src/lib/planner.js:29](../../frontend/src/lib/planner.js#L29)

### `formatDate`（第 34 行）

- 輸入：`iso, includeYear = false`
- 輸出／副作用：格式化字串
- 目的：轉成中文月日，includeYear 控制年份
- 位置：[frontend/src/lib/planner.js:34](../../frontend/src/lib/planner.js#L34)

### `weekdayLabel`（第 39 行）

- 輸入：`iso`
- 輸出／副作用：週日～週六 字串
- 目的：取得中文星期名稱
- 位置：[frontend/src/lib/planner.js:39](../../frontend/src/lib/planner.js#L39)

### `minutes`（第 43 行）

- 輸入：`time`
- 輸出／副作用：number
- 目的：把 HH:mm 轉成當日累計分鐘
- 位置：[frontend/src/lib/planner.js:43](../../frontend/src/lib/planner.js#L43)

### `overlaps`（第 48 行）

- 輸入：`left, right`
- 輸出／副作用：boolean
- 目的：檢查同日半開時段是否重疊
- 位置：[frontend/src/lib/planner.js:48](../../frontend/src/lib/planner.js#L48)

### `eventsOnDate`（第 56 行）

- 輸入：`date, weeklyClasses, personalEvents = [], studySessions = [],`
- 輸出／副作用：含 kind/date/tone 的事件陣列
- 目的：整合該日每週課程、私人行程、複習並依開始時間排序
- 位置：[frontend/src/lib/planner.js:56](../../frontend/src/lib/planner.js#L56)

### `findEventConflict`（第 76 行）

- 輸入：`candidate, weeklyClasses, personalEvents, ignoredId,`
- 輸出／副作用：事件物件或 undefined
- 目的：排除 ignoredId 後找第一個與候選重疊的課程或私人行程
- 位置：[frontend/src/lib/planner.js:76](../../frontend/src/lib/planner.js#L76)

### `asTime`（第 95 行）

- 輸入：`value`
- 輸出／副作用：字串
- 目的：把累計分鐘轉成補零 HH:mm
- 位置：[frontend/src/lib/planner.js:95](../../frontend/src/lib/planner.js#L95)

### `planStudySessions`（第 99 行）

- 輸入：`{ startDate, examDate, hours, sessionHours, allowedPeriods, courseName, weeklyClasses, personalEvents, }`
- 輸出／副作用：{sessions,scheduledMinutes,remainingMinutes}；無效參數回空計畫
- 目的：考試前最多 60 日輪流分配複習，每 30 分鐘搜尋空檔
- 位置：[frontend/src/lib/planner.js:99](../../frontend/src/lib/planner.js#L99)

另有 10 個匿名函式，全部逐筆列於 [匿名回呼文件](./callback-reference.md)。

## frontend/src/main.jsx

用途：React 掛載入口，載入 App 與全域樣式。

來源：[frontend/src/main.jsx:1](../../frontend/src/main.jsx#L1)

沒有自行宣告的具名函式。這是資料／設定／樣式／資產，或直接執行的模組／腳本。

## frontend/src/styles.css

用途：全部主要版面、元件、行事曆、地圖與響應式樣式。

來源：[frontend/src/styles.css:1](../../frontend/src/styles.css#L1)

沒有自行宣告的具名函式。這是資料／設定／樣式／資產，或直接執行的模組／腳本。

## frontend/tests/planner.test.js

用途：Node 原生測試：日期、事件整合、衝突、複習安排及空檔不足。

來源：[frontend/tests/planner.test.js:1](../../frontend/tests/planner.test.js#L1)

沒有自行宣告的具名函式。匿名回呼另見 callback-reference。

另有 10 個匿名函式，全部逐筆列於 [匿名回呼文件](./callback-reference.md)。

## frontend/vite.config.js

用途：啟用 Vite React plugin；無自行定義函式。

來源：[frontend/vite.config.js:1](../../frontend/vite.config.js#L1)

沒有自行宣告的具名函式。這是資料／設定／樣式／資產，或直接執行的模組／腳本。

## scripts/init-backend-db.sh

用途：執行 Flask init-db；輸入 ME_DATABASE；建立／升級 SQLite 並輸出訊息。

來源：[scripts/init-backend-db.sh:1](../../scripts/init-backend-db.sh#L1)

沒有自行宣告的具名函式。這是資料／設定／樣式／資產，或直接執行的模組／腳本。

## scripts/run-backend.sh

用途：啟動本機 Flask；輸入 PORT（預設5050）、ME_DATABASE；持續服務並輸出日誌。

來源：[scripts/run-backend.sh:1](../../scripts/run-backend.sh#L1)

沒有自行宣告的具名函式。這是資料／設定／樣式／資產，或直接執行的模組／腳本。

## scripts/setup-backend.sh

用途：檢查 Python ≥3.12、建立 .venv、依 dev lock 安裝並檢查套件；輸入 PYTHON_BIN 環境變數；輸出環境／終端訊息及退出碼。

來源：[scripts/setup-backend.sh:1](../../scripts/setup-backend.sh#L1)

沒有自行宣告的具名函式。這是資料／設定／樣式／資產，或直接執行的模組／腳本。

## scripts/test-backend.sh

用途：執行 pytest，傳入所有命令列參數（如 --evidence）；輸出測試結果／退出碼及可選證據檔。

來源：[scripts/test-backend.sh:1](../../scripts/test-backend.sh#L1)

沒有自行宣告的具名函式。這是資料／設定／樣式／資產，或直接執行的模組／腳本。
