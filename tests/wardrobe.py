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
with tempfile.TemporaryDirectory() as home,sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('QI_CHROME') or None,args=['--no-sandbox'])
 p=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,reduced_motion='reduce')
 p.set_default_timeout(5000)
 errors=[]
 p.on('pageerror',lambda e:(print(e),errors.append(str(e))))
 p.on('console',lambda m:print(m.text[:150]) if m.type=='error' else None)
 def tap(text):p.get_by_role('button',name=text,exact=True).first.tap()
 def visit(path):
  p.goto('about:blank')
  p.goto(url+path)
  p.wait_for_selector('#load',state='detached')
 def signin(op):
  visit('/#login')
  p.fill('#name','旅人');p.fill('#account','test_look');p.fill('#pwd','sample-password')
  tap(op)
 def screenshot(file):
  if os.getenv('SHOTS'):p.screenshot(path='../'+file+'.png',full_page=True)
 with serving(home):
  visit('/wardrobe')
  p.wait_for_selector('#looks button')
  screenshot('mini')
  for w,h in [(320,680),(1280,860),(390,844)]:
   p.set_viewport_size({'width':w,'height':h})
   for tab in ['整套','毛色','衣服','頭飾','配件','動作','衣架','整套']:
    tap(tab)
    assert p.evaluate('document.body.scrollWidth<=innerWidth'),(w,tab)
  tap('等雨停');tap('配件');tap('焦糖小包');tap('保存穿搭')
  p.reload();p.wait_for_function('draft.shirt===10&&draft.accessory===2')
  print('PASS guest persistence and 3 screen sizes')
  signin('註冊');p.wait_for_selector('#model')
  p.wait_for_timeout(850);screenshot('studioNew')
  tap('頭飾');tap('櫻桃髮夾');tap('配件');tap('小花胸針');tap('上衣');tap('草莓格紋裙')
  tap('我的衣架');p.fill('#racklabel','草莓日');tap('掛上');p.wait_for_selector('.rack .pet')
  p.tap('#layer .close');p.wait_for_selector('.rack',state='detached')
  tap('穿好了，出發！');p.wait_for_selector('#walker')
  assert p.evaluate("outfits.get(+$('#walker .pet').dataset.costume).accessory===6")
  visit('/wardrobe')
  p.wait_for_function('draft.shirt===13&&draft.hat===11&&draft.accessory===6')
  tap('衣架');p.get_by_text('1　草莓日').wait_for()
  tap('整套');tap('午後書店');tap('衣架');p.fill('#label','書店')
  p.locator('#hang article').nth(1).locator('button').tap()
  p.get_by_text('2　書店').wait_for()
  tap('保存穿搭');p.get_by_text('已同步到島上角色').wait_for()
  for ext in ['svg','png']:
   with p.expect_download() as down:p.tap('#'+ext)
   assert down.value.path().stat().st_size>2500
  tap('登出');p.wait_for_selector('#account a')
  print('PASS game, wardrobe, rack, exports and logout')
 with serving(home):
  signin('登入');p.wait_for_selector('#walker')
  assert p.evaluate("S.shirt===16&&S.hat===8&&S.accessory===1&&S.pet==='小芽'&&S.places.length>0")
  visit('/#studio');tap('我的衣架');p.get_by_text('2　書店').wait_for()
  p.locator('.rack').get_by_role('button',name='試穿',exact=True).first.tap();p.wait_for_selector('.rack',state='detached')
  assert '草莓格紋裙' in p.locator('.wearing').inner_text()
  visit('/#fieldbook');p.wait_for_selector('#qRoom')
  visit('/');p.wait_for_selector('.welcome')
  print('PASS restart, login, outfit preservation, field guide, home')
  assert not errors,errors
 b.close()
