# 南大拾光 NUTN｜學生時間與學習助理

把課表、待辦和私人行程放在同一週曆，找出考前能讀書的空檔。選課前，也能用修課紀錄檢查還缺哪些必修課與學分。

[本機啟動與驗收](docs/release.md) · [系統架構](docs/architecture/README.md) · [開發指南](docs/development.md) · [課程與歷史紀錄](archive/README.md)

## 第一次使用

準備 Python 3.12 與 Node.js 22 以上版本。以下示範模式從專案根目錄開始。已建立本機帳號的使用者請依[帳號說明](docs/release.md#本機帳號)略過示範設定。

在第一個終端機建立環境、初始化資料庫並啟動 Flask。

```sh
./scripts/setup-backend.sh
./scripts/init-backend-db.sh
./scripts/run-backend.sh
```

在第二個終端機啟動 React，開啟 Vite 顯示的網址。

```sh
./scripts/select-demo-profile-115.sh
cd frontend
npm ci
npm run dev
```

## 試排一份讀書計畫

1. 在「今日／本週」查看課表與待辦。空白帳號可先下載並匯入範例 JSON。
2. 在「智慧學習」輸入「資料結構剩三天，每天 90 分鐘」，套用草稿，核對考試日期和可用時段。
3. 查看預覽中的排程與不足分鐘。**確認會替換原計畫和完成紀錄**，只想試用可按取消。
4. 儲存後回到週曆，勾選完成的時段，或匯出 ICS 加入行事曆。

規則排程可在沒有模型金鑰時使用。線上顧問提供讀書策略，排程由程式計算。啟用線上功能前請依[設定說明](docs/release.md)配置後端金鑰。

## 從哪裡開始讀

| 想了解的問題 | 入口 |
| --- | --- |
| 操作畫面如何讀寫資料？ | [React 入口](frontend/src/App.jsx) · [學生安排 API](docs/api/student-planner.md) |
| 時段怎麼決定？AI 可以改動課表嗎？ | [排程流程圖](docs/architecture/README.md) · [顧問 API](docs/api/study-advisor.md) |
| 畢業進度依據哪些規則？ | [115 學年度規則說明](GRADUATION_PROGRESS_115.md) · [資料指南](DATA_GUIDE.md) |
| 如何修改程式並驗證？ | [開發與分支流程](docs/development.md) |

組員：蔣仲鋰、張華庭、陳苾妏、呂安婷
