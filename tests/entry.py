"""Interactive navigation from a fresh local file with normal motion."""
from pathlib import Path
import os,tempfile,shutil
from playwright.sync_api import sync_playwright
Path('evidence').mkdir(exist_ok=True)
with sync_playwright() as pw, tempfile.TemporaryDirectory() as temp:
 b=pw.chromium.launch(executable_path=os.getenv('QI_CHROME') or None,args=['--no-sandbox'])
 p=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
 p.set_default_timeout(12000)
 errors=[]
 p.on('pageerror',lambda e:(print(e.stack),errors.append(str(e))))
 p.goto(Path('index.html').resolve().as_uri())
 def tap(name):
  p.wait_for_function('!locked');p.get_by_role('button',name=name,exact=True).first.tap()
 p.wait_for_selector('#load',state='detached')
 tap('不賭，直接登島');tap('Let’s Go →')
 p.wait_for_selector('.bush');tap('遊樂森林')
 p.wait_for_selector('#gameList')
 tap('旅行手帳');tap('遊戲成就')
 p.wait_for_selector('.records')
 tap('回遊樂森林')
 p.wait_for_selector('#gameList');tap('和夥伴玩')
 p.locator('.trailItem').last.tap();p.wait_for_selector('.menuDishes')
 p.wait_for_function('!locked');p.tap('[data-meal="4"]');tap('開始料理')
 p.wait_for_selector('#prep');assert '番茄濃湯' in p.inner_text('#hud')
 r=p.locator('#prep').bounding_box()
 for x in (152,237,322,407):p.touchscreen.tap(r['x']+x*r['width']/560,r['y']+r['height']*.4)
 p.wait_for_selector('#heat')
 p.screenshot(path='evidence/heat.jpg')
 p.evaluate("$('#heat').value=68")
 p.wait_for_selector('#doCook')
 assert '攪拌' in p.inner_text('#doCook')
 print('PASS intro, tabs, journal link, menu selection, cut gestures and heat')
 out=Path(temp)/'Quokka-Island-Coop.html'
 shutil.copyfile('index.html',out)
 p.goto(out.as_uri());p.wait_for_selector('#load',state='detached')
 p.wait_for_selector('.trailItem')
 p.set_viewport_size({'width':844,'height':390})
 p.locator('.trailItem').nth(2).tap()
 p.wait_for_selector('#startRound');p.wait_for_function('!locked')
 p.select_option('#option','4');p.select_option('#bodyNo','2')
 tap('準備好了');p.wait_for_selector('#gas')
 p.keyboard.down('ArrowRight');p.wait_for_timeout(1250);p.keyboard.up('ArrowRight')
 assert p.evaluate("+$('#field canvas').dataset.meters")>0
 p.screenshot(path='evidence/landscape.jpg')
 print('PASS standalone start and landscape driving')
 assert not errors,errors
 b.close()
