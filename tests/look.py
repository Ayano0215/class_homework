import os
from playwright.sync_api import sync_playwright
from pathlib import Path
Path('evidence').mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('QI_CHROME') or None,args=['--no-sandbox','--enable-unsafe-swiftshader'])
 for w,h in [(390,844),(1280,800)]:
  p=b.new_page(viewport={'width':w,'height':h},has_touch=True,reduced_motion='reduce')
  p.on('pageerror',lambda e:print(e,e.stack,flush=True));p.set_default_timeout(4000)
  p.goto(Path('index.html').resolve().as_uri()+'#play');p.wait_for_selector('#load',state='detached')
  def shot(n):
   p.wait_for_timeout(510)
   p.screenshot(path=f'evidence/{w}-{n}.jpg')
  def route(k):
   p.evaluate('go('+k+')');p.wait_for_timeout(130)
  shot('play')
  for i in range(5):
   route("'solo',"+str(i));shot('menu'+str(i))
   p.click('#startRound',force=True);shot(i)
   if i==2:p.keyboard.down('ArrowRight');p.wait_for_timeout(800);shot('car');p.keyboard.up('ArrowRight')
  route("'welcome'");shot('welcome')
  route("'coin'");shot('coin')
  p.close()
 b.close()
