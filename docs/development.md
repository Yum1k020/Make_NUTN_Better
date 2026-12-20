# 開發指南

先完成[本機啟動](release.md)。安裝腳本使用根目錄的 `requirements-integrated.txt`，同時安裝 Flask 開發依賴和課程實驗依賴。前端使用 `frontend/package-lock.json`。

## 修改功能時從哪裡找

| 任務 | 先看這裡 |
| --- | --- |
| 週曆與跨頁狀態 | [App.jsx](../frontend/src/App.jsx) |
| 表單、預覽與確認 | [StudyPlanner.jsx](../frontend/src/components/StudyPlanner.jsx) |
| 排程說明、工具執行紀錄 | [AgentExplanationPanel.jsx](../frontend/src/components/AgentExplanationPanel.jsx) |
| 提示比較、安全檢查、離線評分 | [StudyEvaluationPanels.jsx](../frontend/src/components/StudyEvaluationPanels.jsx) |
| 新增 API、初始化資料庫 | [Flask 入口](../backend/app/__init__.py) · [後端指南](../backend/README.md) |
| 修改排程規則 | [前端預覽](../frontend/src/lib/planner.js) · [後端排程](../backend/app/planner_schedule.py) · [資料流](architecture/README.md) |

## 提交前驗證

在根目錄執行 Python 測試，再進入前端目錄。

```sh
.venv/bin/python -m pytest
cd frontend
npm test
npm run build
npm run format:check
```

部分 Python 測試需要在本機開啟 HTTP 連接埠。修改排程時，另依[操作與驗收](release.md)檢查取消、確認、空檔不足和重新整理後的結果。

## 分支

從最新的 `develop` 建立功能分支，完成後合併回 `develop`。整合測試與驗收通過後再將 `develop` 合併到 `main`。每週實驗和歷史資料請查閱[課程索引](../archive/README.md)。
