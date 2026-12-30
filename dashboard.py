"""Read-only progress page. Never returns password hashes, secret keys, private messages or cookies."""
from html import escape
from fastapi.responses import HTMLResponse

def display(name, state, counts, rooms, summary=None):
    def rows(entries):
        return ''.join(f'<div><dt>{escape(str(k))}</dt><dd>{escape(str(v))}</dd></div>' for k,v in entries)
    def section(label,data):
        return '<section><h2>'+label+'</h2><dl>'+rows(data)+'</dl></section>'
    text=''
    if name is None:
        text='<p>尚未登入。用同一個瀏覽器登入後，再打開這一頁查看自己的存檔。</p><a class="primary" href="/#login">登入或註冊</a>'
    else:
        text+='<p>帳號　'+escape(name)+'　·　唯讀檢視</p>'
        progress=[('旅行暱稱',state.get('name','尚未命名')),('夥伴',state.get('pet','小芽')),('陪伴天數',state.get('days',1)),('親密度',state.get('love',5)),('島幣',state.get('coins',3))]
        for key,label in [('places','去過的地點'),('observed','完成觀察'),('meals','料理收藏'),('trips','完成郵路'),('tunes','節拍紀錄')]:
            obj=state.get(key)
            progress.append((label,len(obj) if isinstance(obj,(dict,list)) else 0))
        games=state.get('games')
        text+='<main>'+section('我的旅行',progress)+section('最佳成績',games.items() if isinstance(games,dict) and games else [('已完成挑戰',0)])+section('我的收藏',counts)
        text+=section('我的連線',rooms or [('目前所在房間','未連線')])+'</main>'
    if summary is not None:
        text+='<h3>主機總覽</h3><p>僅主機本機可見。連線數依目前開啟的遊戲房間計算。</p>'+section('全島統計',summary)
    return HTMLResponse('''<!doctype html><html lang="zh-Hant"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>我的後端資料 · Quokka Island</title>
<style>
*{box-sizing:border-box}body{margin:auto;padding:clamp(12px,5vw,56px);max-width:960px;background:#f4ead3;color:#523928;font:16px/1.6 system-ui,sans-serif}h1,h2,h3{margin:.3em 0;font-family:serif}h1{font-size:clamp(27px,5vw,42px)}h2{font-size:21px}h3{margin-top:2em;font-size:24px}small{color:#356451;font-weight:bold;letter-spacing:2px}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,305px),1fr));gap:16px;margin:20px 0}section{padding:18px 24px;border:1px solid #b29d76;background:#fffbef;border-radius:17px 11px;box-shadow:0 3px #dfcfac}dl{margin:0}dl div{display:flex;justify-content:space-between;border-top:1px dashed #dac9a6;padding:7px 0;gap:8px}dd{margin:0;color:#285d50;text-align:right;font-weight:600}dt,dd{overflow-wrap:anywhere}a{display:inline-block;padding:9px 13px;margin:6px 4px 0 0;border-radius:10px;background:#fffbef;color:#4a392a;text-decoration:none;border:1px solid #998363}.primary{background:#2e6252;color:white}
</style><small>QUOKKA ISLAND　 /　 SQLite</small><h1>我的後端資料</h1>
<nav><a href="/#friends" class="primary">和朋友玩</a><a href="/">回小島</a><a href="/data">重新整理</a></nav>'''+text+'<p>本頁顯示伺服器存檔，不含單機遊客進度。信件內容請至心事郵局查閱。</p></html>')

