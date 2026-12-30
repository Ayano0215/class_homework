"""Browser checks. Always uses a disposable database."""
import os,tempfile,subprocess,sys,time,urllib.request,contextlib,socket
if os.getenv("DATABASE_URL") and not os.getenv("QI_TEST_DATABASE"):raise RuntimeError("Use a disposable test database")
from pathlib import Path
from playwright.sync_api import sync_playwright
with socket.socket() as sk:
 sk.bind(('127.0.0.1',0));port=sk.getsockname()[1]
url='http://127.0.0.1:'+str(port)
@contextlib.contextmanager
def serving(home):
 env=dict(os.environ,PORT=str(port),QI_HOST='127.0.0.1',QI_DATA=home)
 env.pop('QI_ORIGIN',None)
 if not env.get('DATABASE_URL'):env.pop('QI_KEY',None)
 proc=subprocess.Popen([sys.executable,'server.py'],env=env,stdout=subprocess.DEVNULL)
 try:
  for _ in range(60):
   try: urllib.request.urlopen(url+'/api',timeout=.4);break
   except OSError:time.sleep(.12)
  else:raise RuntimeError('server not running')
  yield
 finally:proc.terminate();proc.wait(8)
Path('evidence').mkdir(exist_ok=True)
with tempfile.TemporaryDirectory() as home,sync_playwright() as pw,serving(home):
 browser=pw.chromium.launch(executable_path=os.getenv('QI_CHROME') or None,args=['--no-sandbox','--enable-unsafe-swiftshader'])
 errors=[]
 def user(n,width,height):
  p=browser.new_page(viewport={'width':width,'height':height},reduced_motion='reduce')
  p.set_default_timeout(9000)
  p.on('pageerror',lambda e:(print(e.stack),errors.append(str(e))))
  p.goto(url+'/#play');p.wait_for_selector('#load',state='detached')
  p.evaluate("""async name=>{await api('register',{name,pwd:'test1234567'});member=true;S.name=name;await save()}""",n)
  return p
 a=user('draw_a',960,700);b=user('draw_b',390,844)
 def check(p,expr):
  for _ in range(120):
   if p.evaluate(expr):return
   p.wait_for_timeout(85)
  raise AssertionError((expr,p.locator('body').inner_text()[:180]))
 def route(p,r):
  check(p,'!locked');p.evaluate('go('+r+')');check(p,'!locked')
 def join(p,i):
  route(p,f"'network',{i}")
  p.fill('#room',f'ISLE77{i}')
  p.get_by_role('button',name='連線',exact=True).click()
  p.wait_for_selector('#hud')
  check(p,"$('#hud').innerText.includes('人')")
 def both(i):
  join(a,i);join(b,i)
  check(a,"$('#hud').innerText.includes('2 人')")
 both(6)
 check(a,"$('#hud').innerText.includes('題目 ·')")
 assert '請猜題' in b.inner_text('#hud')
 route(a,"'play'")
 check(b,"$('#hud').innerText.includes('等待朋友')")
 join(a,6)
 check(a,"$('#hud').innerText.includes('題目 ·')")
 word=a.inner_text('#hud').split(' · ')[-1]
 assert word and word not in b.inner_text('#hud')
 a.click('[data-ink="1"]')
 r=a.locator('#field canvas').bounding_box()
 a.mouse.move(r['x']+r['width']*.23,r['y']+r['height']*.5)
 a.mouse.down()
 for h in [.41,.57,.73]:
  a.wait_for_timeout(70);a.mouse.move(r['x']+r['width']*h,r['y']+r['height']*.5)
 a.mouse.up()
 check(b,"$('#field canvas').getContext('2d').getImageData(480,240,1,1).data[0]>160")
 b.fill('#guess',word);b.press('#guess','Enter')
 for p in [a,b]:
  p.wait_for_selector('#layer .paper')
  assert p.evaluate("S.games['你畫我猜']===1")
 print('PASS two users, reconnect, hidden prompt, synced color, Enter and reward')
 both(5)
 b.keyboard.down('d')
 check(a,"parseInt(document.querySelector('#field canvas').dataset.x.split(',')[1])>115")
 b.keyboard.up('d');b.keyboard.down('f')
 check(a,"document.querySelector('#field canvas').dataset.wood.startsWith('0,')")
 b.keyboard.up('f')
 check(b,"document.querySelector('#field canvas').dataset.wood.startsWith('0,')")
 check(a,"!locked")
 report=a.context.request.get(url+'/data').text()
 assert 'ISLE775' in report and 'draw_a' in report and 'draw_b' not in report
 print('PASS guest attack synced and account isolation')
 b.screenshot(path='evidence/team.jpg')
 both(7);a.click('#controls button')
 check(b,"$('#hud').innerText.includes('跨欄')")
 b.click('#field canvas')
 a.screenshot(path='evidence/race.jpg')
 both(8)
 a.keyboard.down('Space')
 check(b,"!$('#hud').innerText.includes('我 100') && $('#hud').innerText.includes('對方')")
 a.keyboard.up('Space')
 both(9)
 a.route('https://**/*',lambda route:route.abort())
 a.fill('#video','https://music.youtube.com/watch?x=1&v=jNQXAC9IVRw')
 a.press('#video','Enter')
 b.wait_for_selector('#shareOffer button')
 assert b.locator('iframe').count()==0
 print('PASS shared ID and consent before load')
 assert not errors,errors
 print("PASS carry, race, ink damage and radio rooms")
 browser.close()
