/** Isolate the React instructor controls from the GPU. Both Checkpoint
 * instances must receive the same simulation object after each interaction. */
import {build} from 'vite'
import {advance} from '../src/checkpoint-engine.js'
import {phases,choices,participants} from '../src/xr-stages.js'
import assert from 'node:assert/strict'
import {rm} from 'node:fs/promises'
import {resolve} from 'node:path'
const outDir='.check-scenario-events'
const hooks=`
 let state=[],head=0,english=false
 export function begin(en){state=[];head=0;english=en}
 export const effects=[]
 export function rewind(en){head=0;english=en;effects.length=0}
 export function useEnglish(){return english}
 export function useState(value){
   const owner=state,i=head++
   if(!(i in owner))owner[i]=typeof value==='function'?value():value
   return [owner[i],u=>{owner[i]=typeof u==='function'?u(owner[i]):u}]
 }
 export function useRef(current){return useState({current})[0]}
 export function useImperativeHandle(ref,create){ref.current=create()}
 export function useEffect(effect){effects.push(effect)}
 export function ZoomImage(props){return {type:'img',props}}
 export default function FakeScene(props){return {type:'checkpoint',props}}
`
const source=`
 export {default as TrainingDemo} from './TrainingDemo.jsx'
 export {begin,rewind,effects} from 'virtual:scenario-hooks'
`
let actions=0,checks=0
try{
 await build({logLevel:'error',publicDir:false,plugins:[{
  name:'isolated-scenario-events',enforce:'pre',
  resolveId(id){if(id==='virtual:scenario-hooks')return '\0scenario-hooks'},
  load(id){if(id==='\0scenario-hooks')return hooks},
  transform(src,id){
   if(id===resolve('src/render.jsx'))return source
   if(id===resolve('src/TrainingDemo.jsx'))return src.replace(/from '(react|\.\/(language.js|Widgets.jsx|Checkpoint.jsx))'/g,"from 'virtual:scenario-hooks'")
  }
 }],build:{ssr:'src/render.jsx',outDir,emptyOutDir:true,rollupOptions:{output:{entryFileNames:'handlers.mjs'}}}})
 const lib=await import('../'+outDir+'/handlers.mjs')
 const handle={current:null}
 let all,english,sim,view,settings,ended=0
 function visit(node){
  if(Array.isArray(node)){node.forEach(visit);return}
  if(typeof node==='string'&&english)assert.doesNotMatch(node,/[一-鿿]/u)
  if(!node?.props)return
  const {type,props}=node
  if(typeof type==='function'){visit(type(props));return}
  if(english)for(const attr of ['aria-label','alt','title'])assert.doesNotMatch(props[attr]||' ',/[一-鿿]/u)
  all.push({tag:type,...props});visit(props.children)
 }
 function render(){
  lib.rewind(english);all=[];visit(lib.TrainingDemo({settings,ref:handle,onEnd:()=>ended++}))
  const layers=all.filter(e=>e.tag==='checkpoint')
  assert.equal(layers.length,2)
  assert.equal(layers[0].trainee,false)
  assert.equal(layers[1].trainee,true)
  assert.equal(layers[0].sim,layers[1].sim)
  sim=layers[0].sim;view=layers[0].view
  assert.equal(layers[1].view,sim.target)
  const ids=all.map(e=>e.id).filter(Boolean)
  assert.equal(ids.length,new Set(ids).size)
  checks++
 }
 function find(id){
  const hits=all.filter(p=>p.id===id)
  assert.equal(hits.length,1,id);return hits[0]
 }
 function click(id){
  const ctl=typeof id==='string'?find(id):id
  assert(!ctl.disabled,ctl.id+' disabled')
  ctl.onClick();actions++;render()
 }
 function change(id,value){
  const ctl=find(id)
  assert(!ctl.disabled,ctl.id+' disabled')
  ctl.onChange({target:{value,checked:!ctl.checked}});actions++;render()
 }
 const cell=(row,stage,action)=>['xc-act',row,stage,action].join('-')
 function verifyStage(i){
  assert.equal(sim.step,i)
  const active=sim.people.filter(p=>!p.frozen)
  assert(active.every(p=>p.stage===i&&p.action===p.choices[i]&&p.started===active[0].started))
 }
 for(const en of [false,true]){
  settings=undefined;english=en;lib.begin(en);render()
  const init=sim
  assert.equal(view,'overview')
  assert.equal(sim.target,'A')
  assert.equal(sim.people.length,2)
  assert(sim.people.every(p=>p.hp===70&&p.bio[+en]))
  assert.equal(sim.time,1)
  for(const id of ['xc-lamps','xc-door','xc-detail'])assert(!all.some(el=>el.id===id))
  assert.equal(find('xc-aids').hidden,true)
  click('xc-display')
  assert.equal(find('xc-display')['aria-expanded'],true)
  assert.equal(find('xc-aids').hidden,false)
  for(let i=0;i<8;i++){
   for(let j=0;j<2;j++){
    change('xc-option-'+i)
    assert.equal(sim.aids[i],j?init.aids[i]:!init.aids[i])
    assert.equal(find('xc-option-'+i).checked,sim.aids[i])
    // The target selector stays available with equipment hidden.
    assert.equal(find('xc-target').value,sim.target)
   }
  }
  for(const key of ['time','weather'])for(const v of [1,2,0]){
   change('xc-'+key,String(v));assert.equal(sim[key],v)
  }
  click('xc-display')
  assert.equal(find('xc-aids').hidden,true)
  for(const id of participants){
   click('xc-student-'+id)
   assert.equal(view,'overview');assert.equal(sim.target,id)
   assert(sim.people.every(p=>p.target===id))
   assert.equal(find('xc-target').value,id)
  }
  for(const id of ['overview','top','free',...participants]){
   change('xc-camera',id);assert.equal(view,id)
   assert.equal(sim.target,'D','Observer camera must not retarget the character')
  }
  // Every cell is actionable without moving the shared phase or the other actor.
  for(const row of [0,1]){
   click('xc-row-'+row)
   assert.equal(sim.selected,row)
   const target=row?'A':'C'
   change('xc-camera','top')
   change('xc-target',target)
   assert.equal(sim.target,target)
   assert.equal(view,'top')
   const before=sim.people[1-row],step=sim.step
   for(const [stage,options] of choices.entries())for(const action of options){
    click(cell(row,stage,action))
    const p=sim.people[row]
    assert.equal(p.action,action);assert.equal(p.stage,stage)
    assert.equal(p.target,target);assert(p.started>0);assert.equal(p.frozen,false)
    assert.equal(p.choices[stage],action);assert.equal(sim.step,step)
    assert.equal(sim.people[1-row],before)
    assert.deepEqual(sim.log.at(-1),{action,target,subject:row,stage})
   }
   const keep=sim;english=!en;render();assert.equal(sim,keep)
   english=en;render()
   const prev=sim.people[row]
   change('xc-camera','free');change('xc-camera','B')
   assert.equal(sim.people[row],prev)
   assert.equal(sim.target,target)
   const hold='xc-freeze-'+row
   change(hold);assert.equal(sim.people[row].frozen,true)
   assert.equal(find(hold).checked,true)
   assert.equal(sim.people[1-row],before)
   change(hold);assert.equal(sim.people[row].frozen,false)
   assert(sim.people[row].started>=prev.started)
   change(hold)
   click(cell(row,4,'calm'));assert.equal(sim.people[row].frozen,false)
  }
  // The two stored choices in one column can differ and must run together.
  click(cell(0,1,'id'));click(cell(1,1,'talk'))
  assert.equal(sim.selected,1)
  for(const stage of phases.keys()){
   click('xc-stage-'+stage);verifyStage(stage)
   if(stage===1)assert.deepEqual(sim.people.map(p=>p.action),['id','talk'])
  }
  change('xc-freeze-0')
  click('xc-stage-2');verifyStage(2)
  assert(sim.people[0].frozen);assert.equal(sim.people[0].stage,6)
  change('xc-freeze-0')
  assert.equal(sim.people[0].stage,2);assert(!sim.people[0].frozen)
  click('scene-end');assert.equal(sim.ended,true)
  assert.equal(typeof find('xc-to-report').onClick,'function')
  for(const id of [cell(0,3,'yell'),'xc-stage-1','xc-camera','xc-freeze-0','xc-target'])assert(find(id).disabled,id)
  click('xc-restart');assert.deepEqual(sim,init);assert.equal(view,'overview')
  click(cell(1,3,'yell'));click('scene-reset');assert.deepEqual(sim,init)
  click('xc-expand')
  assert(all.some(e=>e.role==='dialog'&&e['aria-modal']))
  click('xc-expand')
  assert(!all.some(e=>e.role==='dialog'))
  for(const lesson of ['check','traffic'])for(const people of [1,2,3]){
   settings={lesson,people,scene:people%2,vehicles:people-1,mode:'script'}
   lib.begin(en);render()
   assert.equal(sim.people.length,people)
   assert.equal(sim.scene,settings.scene);assert.equal(sim.vehicles,settings.vehicles)
   assert.equal(sim.mode,'script')
   for(const id of [cell(0,3,'yell'),'xc-stage-1','xc-freeze-0'])assert(find(id).disabled,id)
   click('xc-script-pause');assert(sim.scriptPaused&&sim.people.every(p=>p.frozen))
   assert.equal(find('xc-next').disabled,true)
   click('xc-script-pause');assert(!sim.scriptPaused&&sim.people.every(p=>!p.frozen))
   for(const i of phases.keys()){verifyStage(i);click('xc-next')}
   assert.equal(sim.ended,true);assert.equal(sim.log.length,phases.length*people)
   click('xc-restart');assert.equal(sim.step,0);assert.equal(sim.mode,'script')
   click('xc-manual');click('xc-row-'+(people-1));click(cell(people-1,3,'yell'))
   assert.equal(sim.people.at(-1).action,'yell')
   const world=advance(sim,performance.now()+1500)
   assert.equal(world.models.length,people);assert.equal(world.agents.length,4)
   assert(world.mesh.data().every(Number.isFinite))
   click('xc-script');click('xc-next');verifyStage(1)
   const history=sim.log
   click('xc-script-pause');click('xc-manual')
   assert(sim.people.every(p=>!p.frozen))
   assert.equal(sim.log,history);verifyStage(1)
   click('scene-reset');assert.equal(sim.mode,'manual')
  }
 }
 // Run the real script clock using synthetic visibility events and a controlled timer.
 const globals=['document','IntersectionObserver','setTimeout','clearTimeout']
 const before=globals.map(k=>globalThis[k])
 let observer,visibility,tick
 try{
  globalThis.document={hidden:false,addEventListener:(_,f)=>{visibility=f},removeEventListener:()=>{visibility=null}}
  globalThis.IntersectionObserver=class{
   constructor(fn){observer=ratio=>fn([{intersectionRatio:ratio}])}
   observe(){}
   disconnect(){observer=null}
  }
  globalThis.setTimeout=(fn,ms)=>{assert(ms>0);tick=fn;return fn}
  globalThis.clearTimeout=fn=>{if(fn===tick)tick=undefined}
  function mount(){
   all.find(el=>el.ref&&el.className?.split(' ').includes('xc-shell')).ref.current={querySelector:()=>({}),contains:()=>false}
   const cleanups=lib.effects.map(run=>run()).filter(Boolean)
   return ()=>cleanups.forEach(clean=>clean())
  }
  settings={lesson:'traffic',mode:'script'}
  lib.begin(false);english=false;render()
  for(let i=0;i<phases.length;i++){
   const clean=mount()
   observer(0);assert.equal(tick,undefined)
   observer(.75);assert.equal(typeof tick,'function')
   document.hidden=true;visibility();assert.equal(tick,undefined)
   document.hidden=false;visibility();tick();clean();render()
  }
  assert.equal(sim.ended,true)
  mount()();render();mount()()
  assert.equal(ended,1,'Only one completion callback per run')
  click('scene-reset');mount()()
  click('scene-end');mount()()
  assert.equal(ended,2)
  click('scene-reset');mount()()
  click('xc-next')
  const history=sim.log
  handle.current.end();render();mount()()
  assert.equal(ended,3);assert.equal(sim.ended,true);assert.deepEqual(sim.log,history)
 }finally{
  globals.forEach((k,i)=>{if(before[i]===undefined)delete globalThis[k];else globalThis[k]=before[i]})
 }
 console.log('PASS XR demo · '+actions+' actions · '+checks+' paired scene checks · zh/en, 7 cameras, 4 trainees, 1–3 roles, 7 shared stages, 10 immediate actions, hold and rejoin, 2 lessons, script steps, visibility, auto completion, takeover, pause, 8 layers, time, weather, expand, end and restart.')
}finally{
 await rm(outDir,{recursive:true,force:true})
}

