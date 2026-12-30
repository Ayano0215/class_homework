"""Browser checks. Always uses a disposable database."""
import os,tempfile,subprocess,sys,time,urllib.request,contextlib,socket
from pathlib import Path
from playwright.sync_api import sync_playwright
with socket.socket() as sk:
 sk.bind(('127.0.0.1',0));port=sk.getsockname()[1]
url='http://127.0.0.1:'+str(port)
@contextlib.contextmanager
def serving(home):
 env=dict(os.environ,PORT=str(port),QI_HOST='127.0.0.1',QI_DATA=home)
 for k in ('QI_ORIGIN','QI_KEY'):env.pop(k,None)
 proc=subprocess.Popen([sys.executable,'server.py'],env=env,stdout=subprocess.DEVNULL)
 try:
  for _ in range(60):
   try: urllib.request.urlopen(url+'/api',timeout=.4);break
   except OSError:time.sleep(.12)
  else:raise RuntimeError('server not running')
  yield
 finally:proc.terminate();proc.wait(8)
with tempfile.TemporaryDirectory() as home,sync_playwright() as pw,serving(home):
 b=pw.chromium.launch(executable_path=os.getenv('QI_CHROME'),args=['--no-sandbox'])
 p=b.new_page(viewport=dict(width=390,height=844),reduced_motion='reduce',has_touch=True)
 p.set_default_timeout(14000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(Path('index.html').resolve().as_uri()+'#play')
 p.wait_for_selector('#load',state='detached')
 assert p.locator('#trailTabs button').count()==2
 p.screenshot(path='evidence/games.jpg')
 for i in range(3):
  p.evaluate(f"go('solo',0,{i})");p.wait_for_function('!locked')
  assert '每場 5 秒' in p.inner_text('#goal')
  p.tap('#startRound')
  if i==0:
   p.wait_for_function("$('#hud').textContent.includes('5 秒')")
   p.screenshot(path='evidence/hide.jpg')
   p.wait_for_function("$('#hud').classList.contains('urgent')")
   p.screenshot(path='evidence/urgent.jpg')
   p.wait_for_selector('#layer .paper')
  else:
   p.evaluate("""()=>{for(let i=0;i<123;i++)tick(0,.04)}""")
   p.wait_for_selector('#layer .paper')
  assert '再試一次' in p.inner_text('#layer')
 print('PASS three 5-second modes and timeout')
 p.evaluate("go('network',9)");p.wait_for_function('!locked')
 p.get_by_role('button',name='自己聽').tap()
 p.fill('#video','https://youtu.be/jNQXAC9IVRw?t=10')
 p.press('#video','Enter')
 assert p.locator('#radioActions a').first.get_attribute('href')=='http://127.0.0.1:8000/#radio=jNQXAC9IVRw'
 assert p.locator('iframe').count()==0
 p.wait_for_timeout(460);p.screenshot(path='evidence/offline.jpg')
 print('PASS local file handoff')
 # Simulate the API callbacks only. This does not claim real playback.
 p.route('https://www.youtube.com/iframe_api',lambda route:route.fulfill(content_type='application/javascript',body="window.YT={Player:function(el,o){window.events=o.events;events.onReady();this.destroy=()=>el.remove()}};onYouTubeIframeAPIReady()"))
 p.route('https://**/embed/**',lambda route:route.fulfill(content_type='text/html',body='<p>Test player</p>'))
 p.goto(url+'/#radio=jNQXAC9IVRw')
 p.wait_for_selector('#load',state='detached')
 p.get_by_text('播放器已就緒',exact=False).wait_for()
 assert p.locator('#movie iframe').get_attribute('referrerpolicy')=='strict-origin-when-cross-origin'
 assert 'origin=http' in p.locator('#movie iframe').get_attribute('src')
 for code in [2,5,100,101,150,153]:
  p.evaluate(f'events.onError({{data:{code}}})')
  assert str(code) in p.inner_text('#radioNote')
 p.get_by_role('button',name='改用標準播放器').tap()
 assert 'www.youtube.com/embed/' in p.locator('#movie iframe').get_attribute('src')
 p.evaluate('window.mockTime=0;events.onStateChange({data:1,target:{getCurrentTime:()=>window.mockTime}});window.mockTime=1')
 p.get_by_text('已確認影片時間向前推進',exact=False).wait_for()
 p.evaluate('events.onAutoplayBlocked()')
 assert '瀏覽器' in p.inner_text('#radioNote')
 p.fill('#video','https://youtube.com/playlist?list=foo')
 p.press('#video','Enter')
 assert '找不到' in p.inner_text('#radioNote')
 assert not errors,errors
 print('PASS simulated YouTube API errors, host switch, blocked autoplay and playlist rejection')
 b.close()
