from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('QI_CHROME') or None,args=['--no-sandbox'])
 p=b.new_page(reduced_motion='reduce')
 p.goto(Path('Quokka-Wardrobe.html').resolve().as_uri())
 print(p.evaluate("""()=>{
 let total=0,edges=new Set()
 const cell=document.createElement('canvas');cell.width=240;cell.height=320
 const ct=cell.getContext('2d',{willReadFrequently:true})
 for(let shirt=0;shirt<=16;shirt++)for(let m in Q2.actions)for(let k=0;k<12;k++){
   let u=k/12,hat=(shirt+k)%16,accessory=(k+shirt)%9
   let svg=Q2.paint(cell,{fur:shirt%4,shirt,hat,accessory},m,u*Q2.duration[m],{u,svg:k===4,shadow:false,flip:k%2===1,back:k===5,face:k===8?1:0})
   if(k===4&&(svg.includes('NaN')||new DOMParser().parseFromString(svg,'image/svg+xml').querySelector('parsererror')))throw Error(m)
   for(let [x,y,w,h] of [[0,0,1,320],[239,0,1,320],[0,0,240,1],[0,319,240,1]])if(ct.getImageData(x,y,w,h).data.some(v=>v))edges.add(m+' '+x+','+y)
   total++
 }
 return {total,edges:[...edges],modes:Object.keys(Q2.actions).length}
 }"""))
 b.close()
