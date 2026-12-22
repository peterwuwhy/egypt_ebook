# 埃及旅遊書

2026/12/23 到 2027/1/6 的埃及 15 天旅遊書，裝到 iPhone 主畫面後可離線使用。

- 開啟：https://peterwuwhy.github.io/egypt_ebook/
- 備份：`egypt-guide.epub`，可用 iPhone「書籍」開啟
- 原始內容在 `source/`。在該資料夾執行 `node build.mjs` 更新網頁、`python3 epub.py` 更新電子書、`python3 tests/test.py` 測試
- 想用同一套架構做別的目的地：`source/docs/new-destination.md`

## 地圖資料

景點地圖由 `source/maps/build.py` 依 OpenStreetMap 資料繪製，© OpenStreetMap contributors，採 [ODbL](https://opendatacommons.org/licenses/odbl/) 授權；`source/maps/osm/` 是精簡後的原始資料。路線圖底圖來自 Natural Earth（公有領域）。

## 照片與古畫授權

`img/` 內的照片來自 Wikimedia Commons，各自採用公有領域或 CC 授權，作者、授權與原始連結列在 `source/content/images.json`，旅遊書內「工具 → 圖片來源」也可查看。圖片已裁切、縮小並重新壓縮；採 CC BY-SA 的圖片，縮小版依相同授權提供。
