// Run the actual collision/attack logic with scripted input, no renderer.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const input={},context={URL,sin:Math.sin,clamp:(v,a,b)=>Math.min(b,Math.max(a,v)),fx(){},$:()=>({classList:{add(){}}}),all:()=>[]}
const src=fs.readFileSync('src/carry.js','utf8')
vm.runInNewContext(src.replace('  return recv','  return {read:()=>state,update}'),context)
let wins=0
const g=context.carryGame({keys:()=>input,pad(){},field:{parentElement:{classList:{add(){}}}},send(){},done(){wins++}})
const frames=n=>{for(let j=0;j<n;j++)g.update(.02)}
function walk(x,y,hit=true){
 for(let guard=0;guard<550;guard++){
  const s=g.read()
  let arrived=true
  for(let k=0;k<2;k++){
   const [px,py]=s.players[k],dx=x-px,dy=y+k*66-py
   const [l,r,u,d,h]=k?['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter']:['KeyA','KeyD','KeyW','KeyS','KeyF']
   input[l]=dx < -3;input[r]=dx>3;input[u]=dy < -3;input[d]=dy>3;input[h]=hit
   if(Math.abs(dx)>4||Math.abs(dy)>4)arrived=false
  }
  if(arrived||wins)return
  frames(1)
 }
 throw Error(JSON.stringify([x,y,g.read()]))
}
input.KeyD=input.ArrowRight=true
frames(50)
assert.ok(g.read().players[0][0]<170)
input.KeyF=input.Enter=true
frames(52)
assert.equal(g.read().wood[0],0)
assert.ok(g.read().players[0][0]<290)
walk(240,309,false);walk(380,309,false)
Object.keys(input).forEach(k=>input[k]=false)
for(let j=0;j<850&&!g.read().reset;j++)frames(1)
assert.ok(g.read().reset>0)
frames(75)
assert.equal(g.read().life,3)
assert.equal(g.read().players[0][0],65)
console.log('PASS barrier, melee, damage and recovery')
for(let level=0;level<3;level++){
 assert.equal(g.read().level,level)
 walk(161,202);walk(250,312);walk(382,312)
 frames(35)
 assert.equal(g.read().foes[0],0)
 walk(452,312);walk(452,92);walk(654,92);walk(687,92);walk(687,283);walk(820,283)
 for(let j=0;j<120&&!wins&&g.read().level===level;j++){
  input.KeyD=input.ArrowRight=true;input.KeyW=input.KeyS=input.ArrowUp=input.ArrowDown=false;frames(1)
 }
}
assert.equal(wins,1)
console.log('PASS three stages')
vm.runInNewContext(fs.readFileSync('src/radio.js','utf8'),context)
const id='jNQXAC9IVRw'
for(let url of [id,'youtu.be/'+id+'?si=abc','https://music.youtube.com/watch?list=abc&v='+id,'https://www.youtube.com/watch?v='+id+'&t=20s','https://youtube.com/shorts/'+id,'m.youtube.com/watch?v='+id,'www.youtube-nocookie.com/embed/'+id,'youtube.com/live/'+id,'快看 https://youtu.be/'+id+' 好可愛'])assert.equal(context.videoCode(url),id,url)
for(let url of ['https://notyoutube.com/watch?v='+id,'https://youtube.com/playlist?list='+id,'bad','https://youtube.com.example.org/watch?v='+id])assert.equal(context.videoCode(url),null,url)
console.log('PASS video URL parsing and rejection')
