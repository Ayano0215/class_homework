# Figma 匯出圖套用到專案

在 Figma 內用相同名稱與尺寸的 Frame 匯出 1x PNG，直接存進這個 design 資料夾。在 Visual Studio Code 開啟包含 server.py 的專案資料夾，執行「終端機 → 執行工作 → Quokka Island · 監看匯出的場景」，或在終端執行 `python sync_design.py --watch`。如果 Windows 的 python 指令無法使用，改用 `py -3.14 sync_design.py --watch`。儲存新圖後等候建置完成，再重新整理遊戲。Ctrl+C 可停止監看。

| 檔名 | 輸出寬 × 高（px） |
|---|---|
| island.png | 3840 × 1080 |
| cover.png | 1672 × 941 |
| forest.png、food.png、sea.png、tree.png、post.png、home.png | 各 1024 × 504 |
| icons.png、dishes.png | 各 1254 × 1254，保持原 4 × 4 切圖位置 |
| trees.png | 1536 × 1024，保持 3 欄 2 列 |

原圖均在 art 內。覆蓋圖只會嵌入輸出的 index.html。移除 design 內的 PNG 並重新建置可復原。請將島上建物保留在原本位置，或同步調整 src/harbor.js 的 sites 與 boundaries。

這是本機匯出圖到網頁的單向流程。未連線到雲端設計檔，不會自動改寫骨架、文字或遊戲規則。
