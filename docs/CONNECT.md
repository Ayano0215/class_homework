# 從 Windows 開啟遊戲、資料頁及連線

## 第一次開啟

1. 把 ZIP 完整解壓到新資料夾。在裡面找到 server.py、launch.py、start.bat、start-lan.bat 與 index.html。已安裝 Python 3.14 可先沿用，不要把 Python 安裝包放進網站。此版本在 Linux Python 3.12.16 測試。
2. 有上一版帳號時，先關閉舊伺服器並備份。預設儲存位置是專案裡的 private 資料夾。請在第一次啟動新版本前，將舊版 private 整個複製到新版 server.py 旁邊。需保留 island.sqlite 與配對的 secret。若有自訂 QI_DATA／QI_KEY，沿用原設定。不要覆蓋已含另一組進度的新資料夾。單機遊客的資料在瀏覽器，不會自動變成帳號資料。
3. 只在同一台電腦試玩請雙擊 start.bat。要給同一個私人 Wi-Fi 的朋友連線，改用 start-lan.bat。兩個選一個。啟動檔會建立 .venv，第一次需要連網安裝套件。若要換模式，先在舊視窗按 Ctrl+C。遊戲進行中請保留黑色視窗。
4. 主機開啟 [和朋友玩](http://127.0.0.1:8000/#friends)。遊客可以直接連線。想把個人進度存到後端才需要[登入或註冊](http://127.0.0.1:8000/#login)。
5. 若雙擊失敗，可在有 server.py 的資料夾開 PowerShell，依序執行以下三行。最後一行省略 --lan 就是本機模式。

```powershell
py -3.14 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe launch.py --lan
```

## 在哪裡看資料

- 在遊戲按「設定 → 我的後端資料」，或在相同瀏覽器開 [我的後端資料](http://127.0.0.1:8000/data)。按「重新整理」讀取最新存檔。登入者只看自己的成績、收藏、信件數量與房間。主機使用回環網址可看額外的全島註冊、房間及連線總數，頁面不列出密碼、金鑰與信件本文。
- 看到「尚未登入」時，請確認用了相同網址和瀏覽器。例如 localhost 與 127.0.0.1 不共用登入 Cookie。遊客不會出現在後端帳號表裡。
- [API 連線測試](http://127.0.0.1:8000/api) 回傳 JSON。online 為 true 代表服務正常。此網址登入後也會包含自己的遊戲進度，請勿公開轉貼內容。
- 本機 SQLite 檔案在 private/island.sqlite。查看資料表可在專案資料夾執行 `.\.venv\Scripts\python.exe -m sqlite3 private\island.sqlite "SELECT count(*) FROM users;"`。進度與信件使用加密欄位，請透過網頁看可讀資料。勿上傳 private、秘密金鑰、備份或正在運行的資料庫。

## 和同學玩

1. 主機執行 start-lan.bat。找黑色視窗的 **Friend login**，把該行完整網址傳給同一個私人 Wi-Fi 的朋友。如果有多行，選主機 Wi-Fi 介面對應的 IPv4。朋友不可使用 127.0.0.1，這會指向朋友自己的裝置。
2. 房主選遊戲，按「建立房間」。等畫面顯示六位數房號，把號碼傳給朋友。朋友在「和朋友玩」輸入房號，按 Enter 或加入按鈕。看到「2 人」就連上了。不必先選遊戲。也可以用普通和無痕視窗在同一台電腦測試。
3. 連機時兩邊均用 WASD 移動、F 攻擊。手機按方向鍵與「打」。第一個加入的分頁負責搬運碰撞與怪物位置，請留在前景。斷線後重新進房從第一關開始。同機雙人則為 WASD＋F 和方向鍵＋Enter，不用登入。
4. 如果朋友開不了，先從主機測試 /data，再檢查同一網路、網址及防火牆。只在可信任私人網路允許本次 Python 應用程式。不要關閉防火牆。學校或訪客 Wi-Fi 可能阻擋裝置互連。
5. 這是 HTTP 教學模式，無傳輸加密。請使用測試帳號與虛構內容，不要在公用網路開放，不要做路由器連接埠轉發。跨網際網路需另行部署 HTTPS、WSS、持久化資料與單一服務程序。

## 心情音樂站

- 從 [和朋友玩](http://127.0.0.1:8000/#friends) 選「心情音樂站 → 自己聽」。可按「用公開短片測試播放」，或貼上單支影片網址並按播放。若手機阻止自動播放，點播放器中央。顯示「播放中 · 已確認影片時間向前推進」才表示有觀察到播放進度。
- 支援 watch、youtu.be、Shorts、live、embed、手機及 YouTube Music 的單支影片。房間只送出影片代碼，朋友確認才載入。不是秒數同步。直接雙擊 HTML 不提供來源網站，會給「用本機後端播放」與「在 YouTube 開啟」兩個連結。
- 若一直在 0 秒，試「改用標準播放器」，或到原站比對。100 表示私人或已移除，101／150 表示影片限制嵌入，153 請從本機網址而非 file 開啟，並檢查瀏覽器是否隱藏來源。兩種嵌入皆失敗時，請保留錯誤碼及公開影片網址。不得繞過影片的嵌入限制。
- 參考 [YouTube Player API 事件與錯誤](https://developers.google.com/youtube/iframe_api_reference#Events)、[嵌入播放器的來源要求](https://developers.google.com/youtube/terms/required-minimum-functionality)。

## 後端第一堂實作

1. 只讓一台電腦執行 Python。手機開主機提供的網址，瀏覽器會自動連到相同主機的 API 和 WebSocket。不要使用 Live Server 或直接開 index.html。
2. 打開 /api 確認 online，再開 /data 看主機總覽。保持兩個遊戲分頁開啟，第三個分頁重新整理 /data。若只開一間雙人房，應看到活躍房間 1、遊戲連線 2。兩人都關掉遊戲後再更新，兩項應回到 0。
3. 對照 src/games.js 的 quickRoom 與 src/network.js 的 new WebSocket。房主送 /ws/draw/NEW，server.py 產生房號，朋友送 /ws/join/房號。伺服器在 rooms 查遊戲並分配位置。房間只存在記憶體，最後一人離開或重啟後就要重新開房。知道號碼的人可加入，請私下分享。
4. 在 server.py 同層找 private。註冊測試帳號，在遊戲中更換造型並儲存，再重新登入確認。dashboard.py 負責顯示資料頁。想改資料存放位置可在 PowerShell 啟動前設定 `$env:QI_DATA = 'D:\QuokkaData'`，先把原 private 裡的檔案複製進去。每次都要沿用此設定。
5. 在專案 PowerShell 執行 `.\.venv\Scripts\python.exe server.py backup`，在資料目錄找 backup-時間戳.sqlite。另行妥善保管配對的 secret 或自訂 QI_KEY。復原前關閉伺服器，保留原目錄，將快照複製到空資料目錄並更名 island.sqlite，搭配原金鑰後啟動。不要把含私人資料的檔案放上 GitHub。
