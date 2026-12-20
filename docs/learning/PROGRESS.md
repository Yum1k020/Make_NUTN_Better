# 一小時架構教學進度

- 開始：2026-10-30 22:45（Asia/Taipei）
- 目標結束：23:45；以對話及實際操作節奏調整，未理解不冒稱完成。
- 基準：develop / efca82d。
- 目標：理解前後端溝通、資料保存，以及程式碼合併與功能串接的差異；不深入演算法。

| 時間 | 主題 | 狀態 |
|---|---|---|
| 0–8分鐘 | 瀏覽器、前端、後端、資料庫與目前兩條資料流 | 選擇題答對；已辨識前端待辦不依賴Flask，尚未自由回述 |
| 8–18分鐘 | HTTP request/response、method、URL、JSON、status | 選擇題B答對：理解後端成功不等於畫面更新 |
| 18–30分鐘 | 追蹤新增待辦與實際API證據 | 已講解Network判讀；使用者要求下一節；實測及回述待完成 |
| 30–42分鐘 | 串接需補什麼、成功失敗與重新載入 | 已講解；使用者要求下一節；理解確認待完成 |
| 42–52分鐘 | Python／Node／React分工與分支整合 | 第5課講解中 |
| 52–60分鐘 | 使用者畫流程與總驗收 | 未開始 |

## 已確認的程式證據

- frontend/src/App.jsx：loadStored讀localStorage，saveItem更新state，useEffect寫localStorage。
- backend/app/__init__.py：預設DATABASE為instance/profile.sqlite3，可由ME_DATABASE覆寫。
- backend/app/db.py：get_db取得SQLite連線。
- 以上為靜態原始碼確認，尚未啟動或進行本堂HTTP實測。

## 待回答

第1題使用者回答A，正確。
第2題使用者回答B，正確：後端可已保存，但前端未更新畫面。
第3、4課確認題未回答，使用者要求直接下一節。

## 接續點

目前第5課：React、Node、Flask分工，兩條資料流與Git合併／功能串接差異。下一節整體回顧與驗收；未做的實測不可標為通過。
