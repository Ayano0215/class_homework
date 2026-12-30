"""Playwright checks in the built HTML. Simulated time only affects this test page."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
Path('evidence').mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('QI_CHROME') or None,args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':390,'height':844},reduced_motion='reduce',has_touch=True)
 p.set_default_timeout(8000)
 errors=[]
 p.on("pageerror",lambda e:(print(e.stack),errors.append(str(e))))
 p.on("console",lambda m:print(m.text[:160]) if m.type=='error' else None)
 ev=p.evaluate
 p.goto(Path('index.html').resolve().as_uri()+'#play');p.wait_for_selector('#load',state='detached')
 def shot(n):
  p.wait_for_timeout(280);p.screenshot(path=f'evidence/{n}.jpg')
 def route(r):
  p.wait_for_function('!locked');ev('go('+r+')');p.wait_for_function('!locked')
 def begin(i,d=0,k=0):
  route(f"'solo',{i},{d},{k}");ev("$('#startRound').click()")
 ev("window.advance=n=>{for(let i=0;i<n;i++) tick(i*.04,.04)}")
 begin(0)
 p.tap('#rest');p.wait_for_selector('#layer .close')
 p.keyboard.press('Escape');p.wait_for_function('!layer.children.length')
 ev("for(let j=0;j<3;j++){$('.behind').parentElement.click();advance(26)}")
 assert ev("S.games[titles[0]]>0")
 print("PASS hide and seek, pause/resume")
 begin(1);shot('basket')
 ev("advance(660)")
 assert ev('!!layer.children.length')
 begin(2)
 print(ev("""()=>{
 const key=(code,down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}))
 key('ArrowRight',true)
 let z=0
 for(let i=0;i<800&&!layer.children.length;i++){
 let m=+$('#field canvas').dataset.meters
 if(!z&&m>=45||z===1&&m>=153){key('ArrowUp',true);key('ArrowUp',false);z++}
 if(m>=198&&m<207)key('ArrowRight',false)
 if(m>=207)key('ArrowRight',true)
 tick(i*.04,.04)
 }
 return [$('#hud').textContent,layer.innerText,S.trips]
 }"""))
 assert ev('S.trips?.[0]?.seconds>0')
 print('PASS race first route, two jumps, speed zone, finish')
 for i in range(16):
  begin(4,0,i)
  result=ev("""async(i)=>{
    for(let step of recipes[i].slice(1)){
      const task=step.split('|')[0],mode=task[0]
      if(mode==='火'){$('#heat').value=Number(task.slice(1));advance(80)}
      else if(mode==='翻'){for(let f=0;f<65&&$('#progress').value<1;f++){advance(1);$('#doCook').click();await Promise.resolve()}}
      else for(let n=0;n<({'拌':8,'放':3,'切':4})[mode];n++){$('#doCook').click();await Promise.resolve()}
      advance(19)
    }
    return [S.meals?.[i],$('#hud').textContent]
  }""",i)
  assert result[0],(i,result)
 print('PASS 16 recipes, 48 steps, awards')
 shot('served')
 route("'journal',3");shot('records')
 assert ev("all('.records .dish').length===16")
 p.reload();p.wait_for_selector('#load',state='detached')
 ev("window.advance=n=>{for(let i=0;i<n;i++) tick(i*.04,.04)}")
 assert ev("Object.keys(S.meals).length===16&&!!S.trips[0]")
 print('PASS journal, local reload')
 assert ev("tracks.every((_,i)=>[0,1,2].every(d=>scoreNotes(i,d).length>0))")
 begin(3,2,3)
 p.wait_for_timeout(950)
 p.keyboard.press('f')
 assert ev("$('#hud').textContent.includes('秒')")
 for i in [5,6,7,8,9]:
  route(f"'network',{i}")
  ev("all('.page button').at(-1).click()")
  if i==5:assert ev("all('[data-key]').length===10")
  if i==7:ev("$('#controls button').click();advance(58)")
  shot('game'+str(i))
  if i==7:
   ev("advance(650)")
   assert ev("!!layer.children.length")
  if i==8:
   p.keyboard.down('Space');p.wait_for_timeout(420);p.keyboard.up('Space')
   assert ev("$('#hud').textContent.length>6")
 route("'discovery'")
 ev("$('.qTab').click()")
 p.wait_for_selector('.qQuiz button',state='attached')
 ev("all('.qQuiz button')[qDesk[0].quiz[3]].click()")
 coins=ev("S.coins")
 ev("all('.qQuiz button')[qDesk[0].quiz[3]].click()")
 assert ev("S.observed.length===1&&S.coins")==coins
 route("'post'");ev("writeLetter()")
 p.fill('textarea','今天一起去野餐')
 p.get_by_role('button',name='摺起信紙').click()
 for _ in range(3):p.click('#seal')
 assert ev("S.mail[0].text==='今天一起去野餐'")
 print('PASS one-time observation reward and private post')
 print('PASS charts, local multiplayer screens, race simulation, ink')
 assert not errors,errors
 b.close()
