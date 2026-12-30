"""One ASGI worker per room service. Never serve the project directory."""
import os,re,hashlib,sqlite3,json,time,secrets,asyncio,threading,random
from pathlib import Path
from collections import defaultdict,deque
from datetime import date,datetime,timezone,timedelta
from cryptography.fernet import Fernet
from fastapi import FastAPI,Request,Response,HTTPException,WebSocket,WebSocketDisconnect
from fastapi.responses import FileResponse,JSONResponse
from starlette.concurrency import run_in_threadpool
root=Path(__file__).resolve().parent
url=os.getenv('DATABASE_URL','').strip()
origin_url=(os.getenv('QI_ORIGIN') or os.getenv('RENDER_EXTERNAL_URL','')).rstrip('/')
if os.getenv('RENDER') or os.getenv('RENDER_EXTERNAL_URL'):
    if not url or not origin_url.startswith('https://'):
        raise RuntimeError('Render requires DATABASE_URL and an HTTPS origin')
    from psycopg.conninfo import conninfo_to_dict
    if conninfo_to_dict(url).get('sslmode') not in ('require','verify-ca','verify-full'):
        raise RuntimeError('Use Neon connection string with sslmode=require or stronger')
if url and not os.getenv('QI_KEY'):raise RuntimeError('Set a permanent QI_KEY')
data=Path(os.getenv("QI_DATA",root/"private"))
data.mkdir(mode=0o700,exist_ok=True,parents=True)
key=data/"secret"
if not key.exists() and not os.getenv("QI_KEY"):
    key.write_bytes(Fernet.generate_key())
    key.chmod(0o600)
vault=Fernet(os.getenv("QI_KEY") or key.read_bytes())
if url:
    from cloud_db import connect
    db=connect(url,vault)
else:
    def db():
        c=sqlite3.connect(data/"island.sqlite",timeout=10)
        c.row_factory=sqlite3.Row
        return c
    with db() as c:
        c.executescript("""
        pragma journal_mode=WAL;
        create table if not exists users(id integer primary key,name text unique,pw blob,state blob);
        create table if not exists sessions(token text primary key,uid integer,expiry real);
        create table if not exists letters(id integer primary key autoincrement,uid integer,msg blob,opens text,public int,reply int,status text,views int default 0);
        create table if not exists stars(id integer primary key autoincrement,uid integer,lid integer,msg blob,status text);
        create table if not exists blocks(a int,b int,unique(a,b));
        create table if not exists looks(uid integer,slot integer,content blob not null,primary key(uid,slot));
        """)
app=FastAPI(docs_url=None,redoc_url=None,openapi_url=None)
limits=defaultdict(deque)
def fail(msg='無法執行此操作',status=400):raise HTTPException(status,msg)
def limit(key,n):
    now=time.time()
    q=limits[key]
    while q and q[0]<now-60:q.popleft()
    if len(q)>=n:fail('請稍後再試',429)
    q.append(now)
def same(r):
    origin=r.headers.get('origin','')
    return origin==(origin_url or str(r.base_url).replace('ws:','http:').replace('wss:','https:').rstrip('/'))
def digest(x):return hashlib.sha256(x.encode()).hexdigest()
def identify(c,r):
    row=c.execute("select uid from sessions where token=? and expiry>?",(digest(r.cookies.get("qi","")),time.time())).fetchone()
    return row[0] if row else None
def pack(obj):return vault.encrypt(json.dumps(obj,ensure_ascii=False).encode())
def unpack(obj):return json.loads(vault.decrypt(obj)) if obj else {}
def password(s,salt):
    return salt+hashlib.scrypt(s.encode(),salt=salt,n=2**17,r=8,p=1,maxmem=256*1024**2)
def today():return datetime.now(timezone(timedelta(hours=8))).date().isoformat()
@app.middleware('http')
async def headers(request,call_next):
    resp=await call_next(request)
    resp.headers.update({'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','Content-Security-Policy':"default-src 'none'; font-src data:; img-src 'self' data: blob:; style-src 'unsafe-inline'; script-src 'unsafe-inline' https://www.youtube.com/iframe_api https://www.youtube.com/s/player/; media-src 'self' data:; connect-src 'self'; frame-src https://www.youtube-nocookie.com https://www.youtube.com; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"})
    if request.url.path.startswith('/media/') and resp.status_code==200:resp.headers['Cache-Control']='public,max-age=31536000,immutable'
    return resp
@app.get('/healthz')
def health():return {'ok':True}
@app.get('/readyz')
def ready():
    try:
        with db() as c:c.execute('select id from users limit 1').fetchone()
    except Exception:fail('資料庫無法連線',503)
    return {'ok':True,'storage':'postgresql' if url else 'sqlite'}
def member(ws):
    if not ws.cookies.get('qi'):return None
    with db() as c:return identify(c,ws)
@app.get('/')
def index():return FileResponse(root/('web.html' if (root/'web.html').exists() else 'index.html'))
@app.get('/media/{filename}')
def media(filename:str):
    if not re.fullmatch(r'[a-f0-9]{24}\.(webp|png|mp3|svg|jpg|jpeg)',filename):raise HTTPException(404)
    path=root/'webmedia'/filename
    if not path.is_file():raise HTTPException(404)
    return FileResponse(path)
@app.get('/wardrobe')
def wardrobe():return FileResponse(root/'Quokka-Wardrobe.html')
ALLOWED={"fur":4,"shirt":17,"hat":16,"accessory":9}
from plaza import install
install(app,same,member,ALLOWED)
POSES=set("hello wish idle blink look walk run jump land interact happy shock sleepy sleep eat curious shy comfort mad heart post camera snow flowers".split())
def validate(value,complete=True):
    if not isinstance(value,dict):fail('造型格式錯誤')
    for k,n in ALLOWED.items():
        if not complete and k not in value:continue
        if type(value.get(k)) is not int or not 0<=value[k]<n:fail('找不到這件單品')
    if value.get("pose") is not None and (type(value["pose"]) is not str or value["pose"] not in POSES):fail('不支援此動作')
def wardrobe_list(c,u):
    return {str(a):unpack(b) for a,b in c.execute('select slot,content from looks where uid=?',(u,))}
@app.get('/api/looks')
def retrieve(r:Request):
    with db() as c:
        u=identify(c,r)
        if not u:fail('請先登入帳號',401)
        return {'looks':wardrobe_list(c,u)}
@app.get('/api')
def init(r:Request):
    with db() as c:
        u=identify(c,r)
        return {'online':True,'account':c.execute('select name from users where id=?',(u,)).fetchone()[0] if u else None,'state':unpack(c.execute("select state from users where id=?",(u,)).fetchone()[0]) if u else None}
auth_lock=threading.Lock()
@app.post('/api/{op}')
async def api(op:str,r:Request):
    if not same(r) or r.headers.get('content-type')!='application/json':fail('來源錯誤',403)
    if op not in {"login","register","logout","save","wear","keep","remove","send","mail","reply","delete","bottle","report","block"}:fail("找不到功能",404)
    limit((r.client.host,op),10 if op in ('login','register','send','reply') else 120)
    buf=bytearray()
    async for part in r.stream():
        buf.extend(part)
        if len(buf)>3500000:fail('存檔太大',413)
    try:d=json.loads(buf)
    except Exception:fail()
    if not isinstance(d,dict):fail()
    return await run_in_threadpool(handle,op,r,d)
def handle(op,r,d):
    with db() as c:
        u=identify(c,r)
        def run(sql,*args):return c.execute(sql,args)
        def one(sql,*args):return run(sql,*args).fetchone()
        if op in ('register','login'):
            name=str(d.get('name','')).lower()
            pwd=str(d.get('pwd',''))
            if not re.fullmatch('[a-z0-9_]{3,28}',name) or not 10<=len(pwd)<=128:fail('帳號限 3–28 位英數或底線，密碼 10–128 字')
            with auth_lock:
                row=one("select * from users where name=?",name)
                pw=password(pwd,row['pw'][:16] if row else secrets.token_bytes(16))
                if op=='register':
                    if row:fail('無法註冊，請更換帳號')
                    u=run("insert into users(name,pw) values(?,?) returning id",name,pw).fetchone()[0]
                    c.commit()
                else:
                    if not row or not secrets.compare_digest(pw,row['pw']):fail('帳號或密碼有誤',401)
                    u=row['id']
            token=secrets.token_urlsafe(32)
            run("delete from sessions where expiry<? or token=?",time.time(),digest(r.cookies.get('qi','')))
            run("insert into sessions values(?,?,?)",digest(token),u,time.time()+604800)
            resp=JSONResponse({'state':unpack(row['state']) if row else {}})
            resp.set_cookie('qi',token,httponly=True,samesite='strict',secure=r.headers['origin'].startswith('https:'),max_age=604800)
            return resp
        if not u:fail('請先登入帳號',401)
        if op=='logout':
            run("delete from sessions where token=?",digest(r.cookies.get('qi','')))
            res=JSONResponse({});res.delete_cookie("qi");return res
        if op=='save':
            validate(d,False)
            run("update users set state=? where id=?",pack(d),u)
            return {'saved':True}
        if op in ('wear','keep','remove'):
            if op!='remove':
                validate(d)
                costume={k:d[k] for k in ALLOWED}
                costume['pose']=d.get('pose') or 'idle'
            if op=='wear':
                if not url:c.execute('begin immediate')
                state=unpack(one('select state from users where id=?'+(' for update' if url else ''),u)[0])
                state.update(costume)
                if not state.get('name'):state['name']=one('select name from users where id=?',u)[0]
                state['created']=True
                run("update users set state=? where id=?",pack(state),u)
                return {'saved':True}
            slot=d.get('slot')
            if type(slot) is not int or not 1<=slot<=6:fail('衣架編號需為 1–6')
            if op=='keep':
                costume['label']=str(d.get('label','')).strip()[:16] or f'造型 {slot}'
                run('insert into looks(uid,slot,content) values(?,?,?) on conflict(uid,slot) do update set content=excluded.content',u,slot,pack(costume))
            else:run('delete from looks where uid=? and slot=?',u,slot)
            return {'looks':wardrobe_list(c,u)}
        msg=str(d.get('text','')).strip()
        if op in ('send','reply') and not 1<=len(msg)<=1200:fail('請寫下 1–1200 字')
        lid=d.get('id',0)
        if type(lid)!=int or not 0<=lid<2**63:fail()
        if op=='send':
            kind=d.get('kind')
            if kind not in [0,1,2,3]:fail()
            public=kind==2 and d.get('public') is True
            day=today()
            if kind==1:
                try:day=date.fromisoformat(d['opens']).isoformat()
                except Exception:fail('請選擇開信日')
                if day<=today():fail('請選擇未來日期')
            item={k:str(d.get(k,''))[:32] for k in ('mood','paper','color')}
            item.update(text=msg,kind=kind,date=today())
            run("insert into letters(uid,msg,opens,public,reply,status) values(?,?,?,?,?,?)",u,pack(item),day,int(public),int(public and d.get('reply') is True),'pending' if public else 'private')
        if op=='mail':
            out=[]
            for x in run('select * from letters where uid=? order by id desc',u):
                entry=unpack(x['msg'])
                if x['opens']>today():entry.pop('text')
                out.append(dict(entry,id=x['id'],status=x['status'],opens=x['opens']))
            stars=[dict(id=x[0],lid=x[1],text=unpack(x[2])) for x in run("select s.id,s.lid,s.msg from stars s join letters l on s.lid=l.id where l.uid=? and s.status='ok' and not exists(select 1 from blocks where (a=? and b=s.uid) or (b=? and a=s.uid))",u,u,u)]
            return dict(mail=out,stars=stars)
        if op=='delete':
            if run("delete from letters where id=? and uid=?",lid,u).rowcount:run("delete from stars where lid=?",lid)
        visible="public=1 and status='ok' and uid!=? and not exists(select 1 from blocks where (a=? and b=letters.uid) or (b=? and a=letters.uid))"
        if op=='bottle':
            x=one("select * from letters where "+visible+" order by views,random() limit 1",u,u,u)
            if not x:return {}
            run("update letters set views=views+1 where id=?",x['id'])
            return dict(unpack(x['msg']),id=x['id'],reply=x['reply'])
        if op in ['reply','report','block']:
            star=d.get('star') is True
            if star and op!='reply':
                x=one("select s.uid from stars s join letters l on s.lid=l.id where l.uid=? and s.id=?",u,lid)
            else:x=one("select * from letters where id=? and "+visible,lid,u,u,u)
            if not x:fail('無法取得信件',404)
            if op=='block':run("insert into blocks values(?,?) on conflict do nothing",u,x['uid'])
            if op=='report':run("update "+('stars' if star else 'letters')+" set status='reported' where id=?",lid)
            if op=='reply':
                if not x['reply']:fail()
                run("insert into stars(uid,lid,msg,status) values(?,?,?,'pending')",u,lid,pack(msg))
        return {}
rooms={}
from dashboard import display
@app.get('/data')
def my_data(r: Request):
    local=r.client and r.client.host in ('::1','127.0.0.1') and r.url.hostname in ('localhost','127.0.0.1','::1')
    with db() as c:
        u=identify(c,r)
        name=None;state={};counts=[];summary=None
        if u:
            name,raw=c.execute('select name,state from users where id=?',(u,)).fetchone()
            state=unpack(raw)
            counts=[(label,c.execute('select count(*) from '+table+' where uid=?',(u,)).fetchone()[0]) for label,table in [('衣架穿搭','looks'),('已寄信件','letters'),('送出回覆','stars')]]
        if local and not origin_url:
            summary=[('註冊人數',c.execute('select count(*) from users').fetchone()[0]),('活躍房間',len(rooms)),('遊戲連線',sum(len(g) for g in rooms.values()))]
    labels=dict(carry='合作搬運',draw='你畫我猜',race='障礙賽跑',ink='墨水對戰',radio='心情音樂站')
    active=[(labels[k],f'{code} · {len(group)} 人') for (k,code),group in rooms.items() if u in group]
    return display(name,state,counts,active,summary)

round_words={}
videos={}
@app.websocket('/ws/{mode}/{code}')
async def room(ws:WebSocket,mode:str,code:str):
    modes=('carry','draw','race','ink','radio')
    if not same(ws) or mode not in (*modes,'join') or (code!='NEW' and not re.fullmatch('[A-Z0-9]{5,12}',code)):
        await ws.close();return
    await ws.accept()
    try:limit((ws.client.host,'lobby'),90)
    except HTTPException:
        await ws.close(4429);return
    u=await run_in_threadpool(member,ws)
    guest=u is None
    if guest:u=secrets.token_hex(16)
    if code=='NEW' and mode!='join':
        while True:
            code=str(100000+secrets.randbelow(900000))
            if all(key[1]!=code for key in rooms):break
    existing=next((k for k in rooms if k[1]==code),None)
    if mode=='join':
        if not existing:
            await ws.close(4404);return
        mode=existing[0]
    elif existing and existing[0]!=mode:
        await ws.close(4409);return
    key=(mode,code)
    group=rooms.setdefault(key,{})
    if u in group or len(group)>=(6 if mode in ['race','radio'] else 2):
        await ws.close(4403);return
    slot=next(i for i in range(6) if i not in [v[1] for v in group.values()])
    group[u]=(ws,slot)
    async def send(obj,exclude=None):
        for uid,(s,_) in list(group.items()):
            if exclude!=uid:
                try:await s.send_json(obj)
                except Exception:pass
    try:
        await ws.send_json(dict(slot=slot,game=modes.index(mode)+5,code=code))
        await send(dict(count=len(group)))
        if mode=='draw' and len(group)==2:
            word=round_words[key]=random.choice('望遠鏡 草莓 蘑菇 島嶼 硬幣 耳機 郵筒 小木屋 雨傘 星星 燈塔'.split())
            for s,i in group.values():await s.send_json({'word':word if i==0 else '?'})
        if mode=='radio' and key in videos:await ws.send_json(dict(p=dict(id=videos[key])))
        count=0;clock=time.monotonic()
        while True:
            raw=await ws.receive_text()
            count+=1
            if len(raw)>4096 or count>100:break
            if time.monotonic()-clock>1:
                count=0;clock=time.monotonic()
                if not guest and await run_in_threadpool(member,ws)!=u:break
            p=json.loads(raw)
            if not isinstance(p,dict):continue
            if mode=='draw':
                if key not in round_words or len(group)!=2:continue
                if slot==1:
                    guess=str(p.get('guess','')).strip()[:28]
                    if not guess:continue
                    win=guess==round_words[key]
                    if win:round_words.pop(key,None)
                    await send(dict(guess=guess,win=win))
                elif p.get('clear') is True:await send(dict(clear=True),u)
                elif 'line' in p:
                    line=p['line']
                    if not isinstance(line,list) or len(line)!=4 or not all(type(x) in (int,float) and -32<=x<=1000 for x in line):continue
                    ink=p.get('ink',0)
                    if type(ink)==int and 0<=ink<=4:await send(dict(line=line,ink=ink),u)
            elif mode=='radio' and 'id' in p:
                if not re.fullmatch('[a-zA-Z0-9_-]{11}',str(p['id'])):continue
                videos[key]=p['id']
                await send(dict(peer=slot,p=dict(id=videos[key])),u)
            else:await send(dict(peer=slot,p=p),u)
    except (WebSocketDisconnect,RuntimeError,ValueError):pass
    finally:
        group.pop(u,None)
        round_words.pop(key,None)
        if not group:videos.pop(key,None)
        if group:await send(dict(count=len(group),left=slot))
        else:rooms.pop(key,None)
        try:await ws.close()
        except Exception:pass
if __name__=='__main__':
    import sys
    if 'backup' in sys.argv:
        if url:raise SystemExit('Use PostgreSQL backup for cloud data')
        dst=data/('backup-'+str(int(time.time()))+'.sqlite')
        with db() as c,sqlite3.connect(dst) as dstdb:c.backup(dstdb)
        print(dst.name)
    elif 'review' in sys.argv:
        with db() as c:
            for table in ['letters','stars']:
                for x in c.execute("select * from "+table+" where status in ('pending','reported')").fetchall():
                    print(table,x['id'],repr(unpack(x['msg'])))
                    choice=input('y 公開／n 拒絕／其他 跳過 > ')
                    if choice in ('y','n'):c.execute('update '+table+' set status=? where id=?',('ok' if choice=='y' else 'rejected',x['id']))
    else:
        import uvicorn
        uvicorn.run(app,host=os.getenv('QI_HOST','127.0.0.1'),port=int(os.getenv('PORT',8000)),ws_max_size=4096)
