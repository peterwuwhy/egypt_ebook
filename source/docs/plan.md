# Egypt Guide Implementation Plan
Goal: 離線 iPhone 旅遊書。Spec: docs/design.md。執行：同一 session 直接製作。
架構：content/*.js（資料）+ src/（app.js, style.css, diagrams.js, sw.js）→ build.mjs 產生 site/（index.html 內含全部資源）與 EPUB。
Global constraints: 無外部資源；相對路徑（部署於 /egypt-guide/）；不含領隊與聯絡人姓名電話；localStorage 全部 try/catch。
1. 內容：content/sites1.js, sites2.js, trip.js。測試：31 景點、每處 3-6 重點、日程引用皆存在、無個資。
2. 圖：7 張示意圖 + 路線圖。測試：重點編號與圖號一致。
3. App：五分頁、景點頁、自填、收藏、搜尋、匯出。測試：Playwright 手機尺寸。
4. 離線：sw.js。測試：斷網 reload 可開、筆記仍在。
5. EPUB：結構檢查。
Review focus: 出發前/返國後日期；localStorage 被禁用；SW 更新不可清掉自填內容；安裝後第一次未連網開啟；深色與戶外強光可讀。
