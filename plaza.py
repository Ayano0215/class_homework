"""Single-process island. No chat history or account IDs sent to clients."""
import asyncio,json,secrets,time
from fastapi import WebSocket, WebSocketDisconnect
from starlette.concurrency import run_in_threadpool

def install(app,same,member,allowed):
    users={}
    async def broadcast(data):
        async def deliver(p):
            try:await asyncio.wait_for(p['ws'].send_json(data),2)
            except Exception:pass
        await asyncio.gather(*(deliver(p) for p in list(users.values())))

    @app.websocket('/island-live')
    async def island(ws:WebSocket):
        if not same(ws):return await ws.close()
        await ws.accept()
        uid=await run_in_threadpool(member,ws)
        if not uid:return await ws.close(4401)
        pid=secrets.token_hex(6)
        state={'id':pid}
        try:
            data=await asyncio.wait_for(ws.receive_json(),10)
            if not isinstance(data,dict):return
            if uid in users:return await ws.close(4409)
            if len(users)>=16:return await ws.close(4403)
            for k,n in allowed.items():
                v=data.get(k)
                state[k]=v if type(v)==int and 0<=v<n else 0
            state['name']=' '.join(str(data.get('pet','')).split())[:12] or '小芽'
            def move(d):
                x,y=d.get('x'),d.get('y')
                if type(x)==type(y)==int and 150<=x<=3700 and 350<=y<=1080:
                    state.update(x=x,y=y)
            state.update(x=576,y=815)
            move(data)
            origin=state['x']
            for offset in [0]+[sign*150*i for i in range(1,25) for sign in (1,-1)]:
                candidate=origin+offset
                if 152<=candidate<=3695 and all(abs(p['state']['x']-candidate)>=140 for p in users.values()):
                    state['x']=candidate
                    break
            users[uid]=dict(ws=ws,state=state)
            await ws.send_json(dict(me=pid,people=[p['state'] for p in users.values()]))
            await broadcast(dict(join=state))
            check=time.monotonic()
            last={}
            while True:
                raw=await asyncio.wait_for(ws.receive_text(),48)
                if len(raw)>600:break
                d=json.loads(raw)
                if not isinstance(d,dict):break
                now=time.monotonic()
                if now-check>12:
                    if await run_in_threadpool(member,ws)!=uid:return await ws.close(4401)
                    check=now
                kind=d.get('kind')
                if kind not in ('move','say','pose'):continue
                if now-last.get(kind,-100)<dict(move=.075,say=1,pose=.45)[kind]:continue
                last[kind]=now
                msg=dict(id=pid,kind=kind)
                if kind=='move':
                    move(d);msg.update(x=state['x'],y=state['y'])
                elif kind=='say':
                    value=' '.join(str(d.get('text','')).split())[:80]
                    if not value:continue
                    msg.update(text=value)
                elif d.get('pose') in ('hello','jump','happy','heart','shy','eat'):msg.update(pose=d['pose'])
                else:continue
                await broadcast(msg)
        except (ValueError,WebSocketDisconnect,RuntimeError,asyncio.TimeoutError,KeyError):pass
        finally:
            if users.get(uid,{}).get('ws') is ws:
                users.pop(uid)
                await broadcast(dict(left=pid))
            try:await ws.close()
            except (RuntimeError,WebSocketDisconnect):pass
