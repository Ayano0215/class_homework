"""Start actual LAN launcher with temporary data and use two distinct origins on one machine."""
import sys,tempfile,subprocess,time,os,socket,urllib.request,ipaddress
from pathlib import Path
from playwright.sync_api import sync_playwright
Path('evidence').mkdir(exist_ok=True)
with socket.socket() as sk:
 sk.bind(('127.0.0.1',0));port=sk.getsockname()[1]
local=f'http://127.0.0.1:{port}'
with tempfile.TemporaryDirectory() as home,sync_playwright() as pw:
 env=dict(os.environ,PORT=str(port),QI_DATA=home,QI_NO_BROWSER='1')
 for k in ['QI_KEY','QI_ORIGIN']:env.pop(k,None)
 proc=subprocess.Popen([sys.executable,'-u','launch.py','--lan'],env=env,stdout=subprocess.PIPE,text=True)
 try:
  links=[]
  for line in proc.stdout:
   if line.startswith('Friend login:'):links.append(line.split()[-1].split('/#')[0])
   if line.startswith('My progress:'):break
  assert links,'Need a trusted private IPv4 address'
  opener=urllib.request.build_opener(urllib.request.ProxyHandler({}))
  remote=None
  for _ in range(24):
   try:
    opener.open(local+'/api',timeout=.5)
    for candidate in links:
     try:
      opener.open(candidate+'/api',timeout=.5);remote=candidate;break
     except OSError:pass
    if remote:break
   except OSError:time.sleep(.12)
  simulated=not remote
  if simulated:
   if '--loopback-fallback' not in sys.argv:raise RuntimeError('No reachable LAN IP. Test --loopback-fallback only on an isolated host.')
   remote=f'http://localhost:{port}'
   print('SKIP private IP unreachable. Testing two independent loopback origins instead.')
  b=pw.chromium.launch(executable_path=os.getenv('QI_CHROME'),args=['--no-sandbox'])
  pages=[]
  for i,origin in enumerate([local,remote]):
   p=b.new_context(viewport={'width':390 if i else 1080,'height':844 if i else 730},reduced_motion='reduce').new_page()
   p.set_default_timeout(15000)
   p.goto(origin+'/#friends');p.wait_for_selector('#load',state='detached')
   assert p.locator('#trailTabs button').count()==2
   p.evaluate("""async name=>{await api('register',{name,pwd:'demo_only_1024'});member=true;S.name='旅人';await save()}""",'island_'+str(i))
   p.locator('.trailItem').first.click();p.wait_for_timeout(100)
   p.fill('#room','COOP8')
   p.get_by_role('button',name='連線',exact=True).click()
   pages.append(p)
  a,z=pages
  a.get_by_text('2 人',exact=False).first.wait_for()
  z.keyboard.down('d')
  a.wait_for_selector('canvas[data-x^="65,1"]')
  z.keyboard.up('d');z.keyboard.down('f')
  a.wait_for_selector('canvas[data-wood^="0,"]')
  z.keyboard.up('f')
  a.screenshot(path='evidence/paired.jpg')
  for page,origin in [(a,local),(z,remote)]:
   data=page.context.new_page()
   data.goto(origin+'/data')
   assert 'COOP8' in data.inner_text('body')
   assert ('主機總覽' in data.inner_text('body'))==(page==a or simulated)
   if page==a:data.screenshot(path='evidence/dashboard.jpg',full_page=True)
  b.close()
  print('PASS LAN launcher,', 'two local origins' if simulated else 'local and LAN IP', 'synced second player attacks, data views')
 finally:
  proc.terminate();proc.wait(10)
