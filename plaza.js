function startPlaza(land,walker,focusX,spawn){
  const bar=$('#social'), sheet=$('#sheetLive'), people=new Map(),muted=new Set(),lines=[]
  let me='',ws,done=false,retry,tab='',prev='',delay=1000,status='連線中…'
  const icons=['M9 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M2 21q0-7 7-7t7 7 M16 5q6 2 1 7 M18 15q4 1 4 5','M4 12Q2 8 5 9l3 3L6 5Q6 2 9 4l3 6-1-7Q12 0 14 3l2 7 1-5q3-2 3 2l1 8Q18 25 9 20Z','M3 10Q3 3 12 3T21 11Q21 19 11 18L5 21l1-5Q3 15 3 10Z M8 10h.1M12 10h.1M16 10h.1']
  bar.innerHTML=['島民','動作','聊天'].map((t,i)=>'<button type="button" aria-label="'+t+'"><svg viewBox="0 0 24 24"><path d="'+icons[i]+'"/></svg>'+t+'</button>').join('')
  const send=d=>{if(ws?.readyState===1)ws.send(JSON.stringify(d))}
  const label=p=>p.name+' · '+p.id.slice(0,3)
  function close(){sheet.hidden=true;tab='';sheet.replaceChildren();for(const b of bar.children)b.setAttribute('aria-expanded','false')}
  function roster(){
    if(tab!=='島民'||!me)return
    const list=sheet.querySelector('article')
    list.replaceChildren()
    for(const [id,p] of people){
      const row=document.createElement('div'),b=document.createElement('button')
      b.textContent=label(p)+(id===me?'（我）':'　找牠')
      b.onclick=()=>{focusX(id===me?px:p.x);close()}
      row.append(b)
      if(id!==me){
        const m=document.createElement('button')
        m.textContent=muted.has(id)?'取消靜音':'靜音'
        m.onclick=()=>{if(muted.has(id))muted.delete(id);else{muted.add(id);p.el.querySelector('output')?.remove()}roster()}
        row.append(m)
      }
      list.append(row)
    }
  }
  function log(){
    if(tab!=='聊天'||!me)return
    const list=sheet.querySelector('article')
    list.replaceChildren()
    for(const l of lines)if(!muted.has(l.id)){
      const p=document.createElement('p');p.textContent=l.content;list.append(p)
    }
    list.scrollTop=list.scrollHeight
  }
  function show(t){
    close();tab=t;sheet.hidden=false
    bar.children[['島民','動作','聊天'].indexOf(t)].setAttribute('aria-expanded','true')
    sheet.innerHTML='<header>'+t+'<button aria-label="關閉">×</button></header><article></article>'
    sheet.querySelector('button').onclick=close
    const body=sheet.querySelector('article')
    if(!me&&t!=='動作'){
      body.textContent=member?status:'登入後，才能在本島遇見其他玩家。'
      if(!member){let b=document.createElement('button');b.textContent='前往登入';b.onclick=()=>go('login');body.append(b)}
      return
    }
    if(t==='島民')roster()
    if(t==='動作'){
      body.className='poses'
      for(const [pose,name] of Object.entries({hello:'揮手',jump:'跳躍',happy:'開心',heart:'比心',shy:'害羞',eat:'吃葉子'})){
        const b=document.createElement('button');b.textContent=name
        b.onclick=()=>{lastMove=performance.now()/1000;act(pose,pose==='jump'?780:1800);if(me)send({kind:'pose',pose});close()}
        body.append(b)
      }
    }
    if(t==='聊天'){
      bar.lastChild.classList.remove('unread')
      body.setAttribute('role','log')
      sheet.insertAdjacentHTML('beforeend','<small>全島可見，請勿透露個資。離島即清空。</small><form><input maxlength="80" aria-label="訊息" placeholder="跟大家打聲招呼…" autocomplete="off"><button>送出</button></form>')
      const form=sheet.querySelector('form'),input=form.querySelector('input')
      form.onsubmit=e=>{e.preventDefault();const text=input.value.trim();if(!text||!me||form.lastChild.disabled)return;send({kind:'say',text});input.value='';form.lastChild.disabled=true;setTimeout(()=>form.lastChild.disabled=false,1100)}
      log()
    }
  }
  for(const b of bar.children)b.onclick=()=>tab===b.textContent?close():show(b.textContent)
  function keyboard(){
    let v=window.visualViewport
    if(v){sheet.style.bottom=Math.max(88,innerHeight-v.height-v.offsetTop+8)+'px';sheet.style.maxHeight=Math.max(125,v.height-98)+'px'}
  }
  if(window.visualViewport){listen(visualViewport,'resize',keyboard);listen(visualViewport,'scroll',keyboard);keyboard()}
  function add(p){
    if(people.has(p.id))return
    if(p.id===me)p.el=walker
    else{
      p.el=document.createElement('div');p.el.className='visitor'
      p.el.innerHTML=pet('idle',p)+'<b></b>';p.el.querySelector('b').textContent=label(p)
      land.insertBefore(p.el,walker)
      position(p)
    }
    people.set(p.id,p)
    roster()
  }
  function position(p){
    const el=p.el
    el.style.left=p.x+'px';el.style.top=p.y+'px'
    el.style.scale=0.86+(p.y-680)*.00085
    el.style.visibility=Math.abs(p.x-camera-innerWidth/(2*Math.max(innerHeight/1080,innerWidth/3840)))>innerWidth/(2*Math.max(innerHeight/1080,innerWidth/3840))+140?'hidden':'visible'
  }
  function receive(e){
    const m=JSON.parse(e.data)
    if(m.me){
      prev='';muted.clear()
      me=m.me;delay=1000;spawn(m.people.find(p=>p.id===me).x)
      for(const p of m.people)add(p)
      if(tab)show(tab)
      return
    }
    if(m.join)return add(m.join)
    if(m.left){if(m.left===me)return;people.get(m.left)?.el.remove();people.delete(m.left);roster();return}
    const p=people.get(m.id)
    if(!p||muted.has(m.id)&&m.kind!=='move')return
    const el=p.el,actor=el.firstChild
    if(m.kind==='say'){
      lines.push({id:p.id,content:label(p)+'　'+m.text});if(lines.length>40)lines.shift()
      log()
      if(tab!=='聊天'&&p.id!==me)bar.lastChild.classList.add('unread')
      el.querySelector('output')?.remove()
      const bubble=document.createElement('output');bubble.textContent=m.text;el.append(bubble)
      setTimeout(()=>bubble.remove(),5000)
    }else if(p.id!==me){
      if(m.kind==='move'){actor.facing=Math.atan2(m.x-p.x,m.y-p.y);p.x=m.x;p.y=m.y;position(p);if(performance.now()<p.acting)return}
      const duration=m.kind==='move'?220:m.pose==='jump'?780:1800
      if(m.kind==='pose')p.acting=performance.now()+duration
      actor.dataset.mode=m.pose||'walk';clearTimeout(p.timer)
      p.timer=setTimeout(()=>actor.dataset.mode='idle',duration)
    }
  }
  function connect(){
    ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/island-live')
    ws.onopen=()=>send({pet:S.pet,fur:S.fur,shirt:S.shirt,hat:S.hat,accessory:S.accessory,x:Math.round(px),y:Math.round(py)})
    ws.onmessage=receive
    ws.onclose=e=>{
      if(done)return
      for(const p of people.values())if(p.id!==me)p.el.remove()
      people.clear();me='';lines.length=0
      const err={4409:'這個帳號已在本島，請先關閉另一個分頁。',4401:'登入已過期，請重新登入。',4403:'本島目前已滿，請稍後再來。'}[e.code]
      status=err||'連線中斷，重新連線中…'
      if(tab)show(tab)
      if(!err){retry=setTimeout(connect,delay);delay=Math.min(15000,delay*2)}
    }
  }
  if(!member)return
  connect()
  every(()=>{if(me)send({kind:'ping'})},15000)
  every(()=>{
    if(!me)return
    const x=Math.round(px),y=Math.round(py),key=x+','+y
    if(prev!==key){send({kind:'move',x,y});prev=key}
    for(const p of people.values())if(p.id!==me)position(p)
  },125)
  clean.push(()=>{done=true;clearTimeout(retry);ws.close()})
}
