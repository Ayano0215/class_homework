# Quokka Island｜GitHub、Render、Neon 操作手冊

網站和 API 都由同一個 Render Web Service 提供。GitHub 存程式碼，Neon 存 PostgreSQL 資料。玩家只需要 Render 網址。請用測試資料完成驗收，再邀朋友加入。

## 1　先選資料來源

- 全新開始。解壓縮，在有 server.py 的資料夾開 PowerShell，執行 `py -3.14 make_key.py`。複製整行結果，包含結尾的等號，安全保存在密碼管理器。這就是 QI_KEY。只需產生一次。
- 沿用上一版。先關閉舊後端，備份整個 private。請使用原 private/secret 文字內容作為 QI_KEY，若之前自行設定 QI_KEY 則沿用該值。不要產生新金鑰。依第 2 節建立空資料庫後，先做第 3 節。
- 雲端與本機是兩份資料。一般啟動 start.bat 時不設 DATABASE_URL，就會繼續使用本機 SQLite。遊客瀏覽器紀錄不屬於後端帳號。

## 2　建立 Neon 資料庫

1. 開啟 [Neon Console](https://console.neon.tech/)，建立獨立的 quokka-island 專案，選與 Render 主機相近的可用區域。不要沿用其他作業的資料庫。
2. 在 Dashboard 按 Connect，選目標分支、資料庫與擁有建表權限的角色。選 PostgreSQL 連線字串，建議使用直接連線，程式已管理連線池。
3. 複製完整 postgresql:// 開頭的網址，保留 sslmode=require 等尾端參數。不需要 psql、外層引號或 DATABASE_URL=。這個值含密碼，只填 Render 的 DATABASE_URL，搬移時也會暫時使用。
4. 新專案不用手動建表。啟動程式會自動建立所需資料表。

## 3　選用，舊版搬家

只在要沿用舊帳號時執行。停止所有寫入，確認目標是專用空白資料庫。把舊 private 的副本放在新版 server.py 旁，勿放進版本控制。預設來源是 private/island.sqlite 和 private/secret。若原本使用 QI_DATA 或 QI_KEY，先確認目前終端機設定正確。

```powershell
py -3.14 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements-cloud.txt
.\.venv\Scripts\python.exe migrate.py
```

在隱藏輸入提示下貼上 Neon 連線字串並按 Enter。看到 Import committed 後比對筆數。工具讀取舊資料、驗證加密內容、保留 ID 和密碼雜湊，排除登入工作階段。目標已有玩家資料會拒絕匯入。舊資料不會被刪除。資料孤立或欄位版本不同導致失敗時先保留備份，請勿清空正式資料。這是一次性轉移，完成後玩家重新登入。

## 4　GitHub 上傳

1. 使用 [GitHub Desktop](https://desktop.github.com/) 登入。新手可用 File → New repository 建立空的 Quokka-Island，再把解壓縮後的內容複製到該 repository。已有網站請先備份並建立分支，逐項合併，避免覆蓋自己後來改過的檔案。
2. 根目錄要直接看見 render.yaml、server.py、cloud_db.py、requirements-cloud.txt、build.py、src 和 index.html。請保留 .gitignore、.github、.python-version。不要只傳 ZIP。
3. 檢查 Changes 沒有 private、secret、.env、資料庫、密碼或虛擬環境。若以前已追蹤過機密檔，忽略規則不會消除歷史，需先撤換洩漏的憑證。
4. Commit to main → Publish repository，建議勾選 Keep this code private。已有遠端則 Push origin。Actions 可查看測試結果。若用分支，確認通過再合併到部署分支。
5. 這個版本從 src、art 等原始檔建置。若只改 index.html，下一次建置會覆寫。GitHub Pages 無法執行此 Python 服務，請分享 Render 網址。

## 5　Render 部署，兩種方式選一種

**推薦 Blueprint**。進入 [Render Dashboard](https://dashboard.render.com/)，New → Blueprint，授權選取上面的 GitHub repository，使用 main 分支和根目錄 render.yaml。核對方案、地區與費用再建立。模板預設 free，若帳號不可用請先確認可接受的方案。依提示設定 DATABASE_URL 和 QI_KEY，不要寫進 YAML。若已有 Blueprint，新增機密值請在服務的 Environment 手動設定。確認只執行一個服務實例。

**手動或沿用現有 Web Service**。選 New → Web Service 或開啟原服務 Settings。選相同 GitHub repo 和部署分支。不要在現有服務另外建立重複 Blueprint。

| 欄位 | 設定 |
|---|---|
| Runtime | Python 3，本專案用 .python-version 指定雲端版本 |
| Root Directory | 程式在根目錄時留空 |
| Build Command | `pip install -r requirements-cloud.txt && python build.py` |
| Start Command | `python server.py` |
| Health Check Path | /healthz |
| QI_HOST | 0.0.0.0 |
| DATABASE_URL | 完整 Neon URI |
| QI_KEY | 第 1 節保存的金鑰 |
| Instances | 1 |

PORT 由 Render 提供。預設讀取 RENDER_EXTERNAL_URL，不必填 QI_ORIGIN。改用自訂網域時才設 QI_ORIGIN 為完整 HTTPS 來源，無路徑，並統一從該網域進入。確認 Auto-Deploy 設定符合需求。可選擇在 CI 通過後才部署。每次部署或重啟會中斷記憶體內的房間，請避開展示時段。

## 6　上線驗收

把以下路徑接在 Render 給的 HTTPS 網址後面。

| 路徑 | 驗收項目 |
|---|---|
| /healthz | 網站程序回應 ok |
| /readyz | 必須看到 ok 為 true，storage 為 postgresql，代表能查資料庫 |
| /#login | 註冊測試帳號，存一套衣服，登出再登入 |
| /data | 同一瀏覽器核對個人進度。雲端不公開全站管理資料 |
| /#friends | 電腦開房，手機切到行動網路並輸入房號，確認 2 人及動作同步 |

在 Neon SQL Editor 選同一個分支與資料庫，執行以下唯讀查詢。新增一筆後再查一次核對數量。可在沒有玩家時從 Render 重新部署一次，重新登入核對進度，確認資料持續保留。

```sql
SELECT
 (SELECT count(*) FROM users) AS accounts,
 (SELECT count(*) FROM looks) AS outfits,
 (SELECT count(*) FROM letters) AS letters,
 (SELECT count(*) FROM stars) AS replies;
SELECT status, count(*) FROM letters GROUP BY status;
```

users 是帳號與加密進度，sessions 是登入工作階段，looks 是衣架，letters 是信件，stars 是回覆，blocks 是封鎖關係，qi_config 用於檢查金鑰。sessions 數量不代表即時在線人數。房間不寫入 Neon。公開信仍需人工審核，沿用 server.py 的管理方式。請避免公開資料表截圖。

## 7　故障排除

- Build failed。查看 Logs 第一個錯誤，確認專案所在目錄、Python 版本與 requirements-cloud.txt。Windows 的 Python 與 Render 自行安裝的版本互相獨立。
- 連線逾時。核對 Neon 分支、URI、SSL 參數和網路存取設定。不要關閉 TLS。首次啟動可能需要等待。
- QI_KEY does not match database。恢復原金鑰。不要刪 qi_config 或另產生一把。丟失金鑰會無法解讀舊資料。
- 403 或連線中斷。確認從同一個正式 HTTPS 網址開啟，沒有從檔案、GitHub Pages 或舊網域開啟。檢查 QI_ORIGIN。
- 找不到房號。確認兩人網址相同、房主還在房內、沒有剛重新部署，且僅有一個實例及一個 worker。
- 安全備份。使用 Neon 的備份或 PostgreSQL 匯出工具另存受保護的備份，另行保存 QI_KEY。本機 server.py backup 只用於 SQLite。

參考 [Render GitHub](https://render.com/docs/git-provider)、[FastAPI](https://render.com/docs/deploy-fastapi)、[WebSocket](https://render.com/docs/websocket)、[Blueprint](https://render.com/docs/blueprint-spec)、[Neon](https://neon.com/docs/connect/connect-from-any-app)。
