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
import re
with tempfile.TemporaryDirectory() as home,sync_playwright() as pw,serving(home):
 b=pw.chromium.launch(executable_path=os.getenv('QI_CHROME'),args=['--no-sandbox'])
 def page():
  p=b.new_page(viewport={'width':390,'height':844},reduced_motion='reduce')
  p.set_default_timeout(10000)
  p.goto(url+'/#friends');p.wait_for_selector('#quickRoom')
  return p
 a=page();z=page()
 z.screenshot(path='evidence/lobby.jpg')
 a.locator('.trailItem').nth(1).click()
 a.get_by_text('建立房間',exact=True).click()
 a.locator('#hud').filter(has_text='1 人').wait_for()
 print(a.inner_text('#hud'));a.locator('#hud').filter(has_text='等待朋友').wait_for();code=a.inner_text('#hud')[:6]
 assert code.isdigit()
 def join(p):
  p.fill('#quickRoom input',code);p.press('#quickRoom input','Enter')
 join(z);z.wait_for_selector('#guess')
 a.locator('#hud').filter(has_text='題目').wait_for()
 d=b.new_page();d.goto(url+'/data');assert '遊戲連線' in d.inner_text('body') and '2' in d.inner_text('body');d.close()
 print('PASS guest discovery and draw roles')
 x=page();join(x);x.get_by_text('房間已滿',exact=False).first.wait_for()
 print('PASS full room')
 a.close();z.close();x.get_by_text('回大廳',exact=True).click();x.wait_for_selector('#quickRoom')
 x.wait_for_timeout(450);join(x);x.get_by_text('找不到房號',exact=False).first.wait_for()
 print('PASS cleanup and unknown code')
 b.close()
