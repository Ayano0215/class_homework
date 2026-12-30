// Exercise the shipped physics without rendering. No changes to production files.
const fs=require('node:fs'),vm=require('node:vm')
const read=name=>fs.readFileSync('src/'+name+'.js','utf8')
const pilot=`
 resetWings()
 pedal('gas',true)
 while(left>0&&state==='run'){
  let hazard=r[22][ob]-d
  let low=flock[birdIndex]?.low?flock[birdIndex].at-d:Infinity
  let gateDist=r[15][gate]-d
  pedal('gas',!(gateDist>0&&gateDist<25))
  if(hazard<78||low<75||r[24].some(([a])=>d>=a-40&&d<a))pedal('jump',true)
  step(.25)
  left-=10
 }
 if(state!=='end')throw new Error([selected,state,failKind,d,left,hits,flock[birdIndex]?.at].join('/'))
 return count
}`
const source=read('hill').split('  function paint() {')[0]+pilot
const env={console,window:{},S:{},listen(){},fx(){},performance,$:()=>({classList:{toggle(){}}})}
vm.runInNewContext(source+';globalThis.run=hillGame',env)
for(let song=0;song<10;song++){
 for(let seed=0;seed<6;seed++){
  vm.runInNewContext('Math.random=()=>'+seed+'/99',env)
  env.run({song,cv:{},controls:{children:[],querySelectorAll:()=>[]},field:{insertAdjacentHTML(){}},paused:()=>false})
 }
 console.log('PASS route',song+1)
}
vm.runInNewContext(read('charts')+'\n'+read('rhythm')+';globalThis.notes=scoreNotes',env)
for(let song=0;song<5;song++){
 let counts=[]
 for(let d=0;d<3;d++){
  let last=[0,0,0,0],notes=env.notes(song,d)
  for(const n of notes){
   if(n.t<last[n.k]||n.t+n.len>24)throw Error('chart overlap')
   last[n.k]=n.t+n.len
  }
  counts.push(notes.length)
 }
 if(!(counts[0]<counts[1]&&counts[1]<counts[2]))throw Error('difficulty')
 console.log('PASS charts',song+1,counts)
}
