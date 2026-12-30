from pathlib import Path
from playwright.sync_api import sync_playwright
import base64,os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('QI_CHROME') or None,args=['--no-sandbox'])
 p=b.new_page(reduced_motion='reduce')
 p.on('pageerror',lambda e:print(e))
 p.goto(Path('Quokka-Wardrobe.html').resolve().as_uri())
 folder=Path('lookbook')
 folder.mkdir(exist_ok=True)
 for i in range(12):
  label,svg=p.evaluate('''i=>{
   const [label,m,fur,shirt,hat,accessory]=Q2.styles[i]
   let u=[.27,.2,.6,.39,.05,.22,.12,.09,.27,.1,.17,.25][i]
   return [label,Q2.paint(document.querySelector('canvas'),{fur,shirt,hat,accessory},m,u*Q2.duration[m],{u,svg:true,shadow:false})]
  }''',i)
  (folder/f'{i+1:02d}-{label}.svg').write_text(svg,encoding='utf8')
 for index in [0,1]:
  png=p.evaluate("""index=>{
 let sheet=document.createElement('canvas');sheet.width=1280;sheet.height=960
 let c=sheet.getContext('2d')
 for(let i=0;i<12;i++){
 let [label,m,fur,shirt,hat,accessory]=Q2.styles[i]
 if(index){m=['shy','eat','hello','jump','look','run','wish','heart','sleep','camera','hello','shock'][i];shirt=[1,2,3,4,5,6,7,8,9,10,11,12][i];hat=i+1;accessory=i%9}
 let x=i%4*320,y=Math.floor(i/4)*320, u=[.27,.2,.6,.39,.05,.22,.12,.09,.27,.1,.17,.25][i]
 c.fillStyle=['#ffebd9','#fdf6e8','#e6eddc','#f7e4dc','#f7f1e6','#e2ece8','#ffe8d4','#fbf2de'][i%8]
 c.fillRect(x,y,320,320)
 let cell=document.createElement('canvas');cell.width=480;cell.height=640
 Q2.paint(cell,{fur,shirt,hat,accessory},m,Q2.duration[m]*u,{u})
 c.drawImage(cell,x+40,y-13,240,320)
 }
 return sheet.toDataURL().split(',')[1]}""",index)
  (folder/['Quokka-Looks.png','Mix.png'][index]).write_bytes(base64.b64decode(png))
 b.close()
