**雲端部署請先讀 [DEPLOY.md](DEPLOY.md)。以下舊版 SQLite 說明僅供本機使用。**

# Quokka Island｜遊樂森林與小島後端 · 雙人合作版

**請先看 [開啟後端與連線步驟](docs/CONNECT.md)。** 同機啟動 start.bat。私人 Wi-Fi 連線啟動 start-lan.bat。兩者擇一。帳號進度請開 http://127.0.0.1:8000/data 。

本版保留彩色 2D 角色，捉迷藏每場 5 秒，移除共植，加入合作戰鬥與新版音樂站。使用方式與提示詞對照見 [遊戲驗收](docs/PLAY.md)，實際畫面在 evidence。解壓後可直接打開 HTML。要測試帳號、跨瀏覽器存檔和多人連線，請先啟動後端。

## 先試一局

- 雙擊 index.html，選「不賭，直接登島 → Let’s Go → 遊樂森林」。可在網址最後加上 #play。自行複製單檔並命名為 Quokka-Island-Coop.html，在本機打開會直接進入遊樂森林。
- 直接連線請讀 [Windows 連線教學](docs/CONNECT.md)。房主選遊戲按「建立房間」，朋友在同一主機的「和朋友玩」輸入六位數房號即可，不必登入。
- 要保留上一版後端資料，先在舊版關閉服務、完整備份舊版 private 目錄與金鑰。若使用預設儲存，將舊版 private 整份複製到新解壓的 Quokka-Island 資料夾再啟動。請勿把舊檔覆蓋到已新增其他使用者的資料庫。另有設定 QI_DATA 或 QI_KEY 時沿用原環境即可。
- Figma 匯出圖可用 [本機監看工具](design/README.md) 接到 Visual Studio Code。沒有上傳檔案到雲端，也沒有變更既有線上站。

## Windows 快速開始

1. 已安裝 64 位元 Python 3.14 可先沿用，啟動檔使用系統的 Python 3。測試環境為 Linux Python 3.12.16，未在 Windows 3.14 驗證。把 ZIP 完整解壓，勿在壓縮檔內執行。
2. 雙擊 start.bat。首次執行要連網安裝套件。它會在專案的 .venv 內安裝，並啟動只接受本機連線的服務。請保留黑色視窗。
3. 啟動後會開啟 [遊戲首頁](http://127.0.0.1:8000/)。在同一台電腦選「不賭，直接登島 → Let’s Go → 登島方式」或開啟 [登入頁](http://127.0.0.1:8000/#login)，輸入旅行暱稱、3 到 28 位英數或底線帳號、10 到 128 字密碼，再按「註冊」。請使用專用測試密碼。
4. 在裁縫室選衣服、頭飾和配件。按「我的衣架」可以替搭配取名，再按空位的「掛上」。按「穿好了，出發！」才會把當前穿搭套用到島上角色。回到小屋可繼續改造型。
5. 結束時在終端按 Ctrl+C。下次開同一個資料夾中的啟動檔即可。若 8000 已被別的程式占用，關掉舊服務，或用下面的手動方式設定其他 PORT。

## 頁面入口

| 入口 | 用途 |
|---|---|
| [直接試玩遊樂森林](http://127.0.0.1:8000/#play) | 單人與好友兩個分頁 |
| [遊戲首頁](http://127.0.0.1:8000/) | 登島、觀察手冊、照顧夥伴、郵局、遊戲 |
| [換裝動作簿](http://127.0.0.1:8000/wardrobe) | 12 套推薦、原樣、24 個動作、逐格、骨架、匯出透明 PNG 與 SVG |
| [裁縫室](http://127.0.0.1:8000/#studio) | 手繪衣服與表情、試穿、轉身、命名 |
| [登入](http://127.0.0.1:8000/#login) | 註冊、登入或遊客登島 |
| [自然觀察所](http://127.0.0.1:8000/#fieldbook) | 翻頁手冊、主題分類和圖片輪播 |
| [硬幣開場](http://127.0.0.1:8000/#coin) | 預設進站畫面，可跳過擲幣 |

「保存穿搭」套用目前的單品和動作。「衣架」可另外收六套，覆蓋或移除之前會詢問。手繪圖層跟著遊戲角色存檔，獨立動作簿只預覽和匯出選定的向量單品。拍照動作暫時收起胸前相機，避免出現兩台。動作道具與抬起的手會自然擋住部分胸前圖案。

直接開啟 Quokka-Wardrobe.html 或 index.html 時可單機試玩。遊客和帳號分開存檔，瀏覽器也可能把不同檔案的本機儲存分開。要在兩頁共用衣架，請用同一台伺服器的網址。切換頁面前先保存並關閉舊遊戲分頁，避免較早的進度覆寫新穿搭。舊線上試玩站的本機進度不會自動搬到這裡。

## 手動啟動

在包含 server.py 的資料夾執行，Windows 的 python 可改成 py -3.14，macOS 或 Linux 可用 python3。

```sh
python -m venv .venv
```

Windows PowerShell

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe server.py
```

macOS 或 Linux

```sh
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python server.py
```

## 存檔與後端

Python FastAPI 提供同一來源的網頁和 API。Uvicorn 使用單一工作程序，SQLite 存在 private/island.sqlite。第一次開啟會建資料表並在 private/secret 建立金鑰。既有帳號表會保留，新增的 looks 表依帳號及衣架編號儲存。密碼採 scrypt 加上個別隨機鹽，登入以 HttpOnly Cookie 維持 7 天。遊戲進度、衣架內容和信件本文使用 Fernet 加密。帳號名稱、索引和部分信件狀態仍以明文儲存。

| 請求 | 用途 |
|---|---|
| GET /api | 目前登入身分和角色進度 |
| POST /api/register、/api/login、/api/logout | 帳號與工作階段 |
| GET /data | 個人的唯讀資料頁與本機統計 |
| GET /api/looks | 取得目前帳號的衣架 |
| POST /api/keep、/api/remove | 指定 slot 1 到 6，儲存或移除造型 |
| POST /api/wear | 只更新穿搭與動作，保留其他遊戲進度 |
| POST /api/save | 保存遊戲角色與完整進度 |
| POST /api/send、/api/mail、/api/delete | 信件、收件匣、刪信 |
| /ws/{mode}/{code} | 同一服務上的多人房間 |

POST 需由同源網頁送出 JSON。穿搭用 fur 0–3、shirt 0–16、hat 0–15、accessory 0–8 和 pose 動作名稱。服裝、頭飾、配件的 0 都表示卸下。欄位對照見 src/puppet.js 的 garments 和 actions。

### 備份與上線注意事項

- 在已安裝套件的 Python 環境執行 python server.py backup，會在資料目錄建立 SQLite 快照。將快照與金鑰分別保存在受保護的位置。還原時先停機、備份舊目錄，把快照改名為 island.sqlite 放進新的空目錄，放回配對的 secret，將 QI_DATA 指向新目錄再啟動。遺失金鑰會無法解密既有進度。
- 公開信與回覆預設待審，執行 python server.py review 可由伺服器操作者審閱。測試請勿填入真實私密內容。
- 只把程式與可發布的素材放到 GitHub。不要上傳 private、.env、金鑰、備份、測試帳號或本機環境。不要用一般檔案伺服器公開整個專案目錄。
- 若日後要透過網際網路跨網路使用，需把應用程式部署在可執行 Python 和 WebSocket 的主機。以 python server.py 啟動，設 QI_HOST 為 0.0.0.0、PORT 為主機指定的連接埠、QI_ORIGIN 為實際 HTTPS 網址且尾端不加斜線，QI_DATA 指向可持久保存的目錄。可用 QI_KEY 由主機私密設定提供固定 Fernet 金鑰。保留單一程序，房間為記憶體狀態，重啟後要重連。GitHub Pages 只適合放單機版 HTML。
- 此包供本機和課堂測試。公開給陌生人之前，需另外評估授權、隱私、帳號復原、濫用防護和資料保留。沒有代為發布、上傳或轉移舊網站的資料。

## 修改與檢查

- src/puppet.js 內有身形、袖口、頭飾、配件和動作。src/home.js 是遊戲裁縫室，src/workshop.html 是獨立試穿頁，src/hanging.js 共用衣架介面。field 保留觀察手冊、字體和輪播檔。lookbook 有 12 個可匯入設計軟體的分層 SVG 和兩張試穿圖。
- 在根目錄執行 python build.py 更新兩個 HTML。只修改輸出的 HTML 會在下次建置時被覆蓋。改了單品數量或動作也要同步更新 server.py 中的 ALLOWED 和 POSES。
- 手動驗收可依序選「等雨停」「烤麵包」「數星星」，切換抬手、吃葉子、睡覺、跑步，勾選骨架並用左右鍵按鈕逐格查看。保存穿搭後登出再登入，查看角色和衣架。
- 測試另裝 python -m pip install -r requirements-test.txt 與 python -m playwright install chromium。依序執行 python tests/server_test.py、python tests/storage_test.py、python tests/wardrobe.py、python tests/garments.py。執行 python tests/sheet.py 可重繪試穿圖與 SVG。伺服器測試使用獨立暫存目錄。若自行指定瀏覽器，可將 QI_CHROME 設為 Chromium 可執行檔路徑。
