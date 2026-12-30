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
# Optional online integration test with spoken video only.
with tempfile.TemporaryDirectory() as home,sync_playwright() as pw,serving(home):
 opts={}
 if os.getenv('HTTPS_PROXY'):opts['proxy']=dict(server=os.environ['HTTPS_PROXY'],bypass='127.0.0.1,localhost')
 b=pw.chromium.launch(executable_path=os.getenv('QI_CHROME'),args=['--no-sandbox'],**opts)
 p=b.new_page(viewport=dict(width=390,height=844),reduced_motion='reduce')
 p.on('pageerror',lambda e:print('error',str(e)[:200]))
 p.on('requestfailed',lambda r:print(r.resource_type,r.failure))

 p.goto(url+'/#friends');p.wait_for_selector('#load',state='detached')
 p.locator('.trailItem').last.click()
 p.get_by_role('button',name='自己聽').click()
 p.fill('#video','https://m.youtube.com/watch?feature=shared&v=jNQXAC9IVRw')
 p.press('#video','Enter')
 playing=False
 for j in range(22):
  p.wait_for_timeout(1750)
  f=next((f for f in p.frames if '/embed/' in f.url),None)
  if not f:continue
  try:
   state=f.evaluate("(()=>{const v=document.querySelector('video');return [!!v&&!v.paused,v?.currentTime,document.body.innerText.slice(0,90)]})()")
   print(j,p.inner_text('#radioNote'),state)
   if state[0] and state[1]>1:playing=True;break
   if j in [4,10,16] and not state[0]:
    btn=f.locator('.ytp-large-play-button,.ytp-play-button').first
    if btn.is_visible():btn.click(timeout=1400)
  except Exception as e:print(str(e)[:80])
 assert playing,'No playback observed'
 print('PASS real playback')
 b.close()
