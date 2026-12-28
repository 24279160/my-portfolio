/** Isolate the React instructor controls from the GPU. Both Checkpoint
 * instances must receive the same simulation object after each interaction. */
import {build} from 'vite'
import {advance} from '../src/checkpoint-engine.js'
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
  assert(!ctl.disabled)
  ctl.onClick();actions++;render()
 }
 function change(id,value){
  const ctl=find(id)
  assert(!ctl.disabled)
  ctl.onChange({target:{value}});actions++;render()
 }
 const commands={
  talk:'交談',id:'配合查驗',finish:'結束交談',refuse:'拒絕配合',yell:'叫囂',calm:'情緒緩和',
  leave:'突然離開',threat:'出現威脅',stop:'停止對抗',reset:'恢復正常'
 }
 for(const en of [false,true]){
  settings=undefined;english=en;lib.begin(en);render()
  const init=sim
  assert.equal(view,'overview')
  assert.equal(sim.target,'A')
  assert.equal(sim.people.length,2)
  assert.equal(find('xc-aids').hidden,true)
  click('xc-display')
  assert.equal(find('xc-display')['aria-expanded'],true)
  assert.equal(find('xc-aids').hidden,false)
  for(let i=0;i<8;i++){
   for(let j=0;j<2;j++){
    change('xc-option-'+i)
    assert.equal(sim.aids[i],j?init.aids[i]:!init.aids[i])
    assert.equal(find('xc-option-'+i).checked,sim.aids[i])
    // Hiding telemetry must not remove camera or participant controls.
    assert.equal(find('xc-student-A')['aria-pressed'],true)
   }
  }
  for(const key of ['time','weather']){
   for(const v of [1,2,0]){
    change('xc-'+key,String(v));assert.equal(sim[key],v)
   }
  }
  click('xc-display')
  assert.equal(find('xc-aids').hidden,true)
  for(const id of ['A','B','C','D']){
   click('xc-student-'+id)
   assert.equal(view,'overview');assert.equal(sim.target,id)
   assert.equal(sim.people[0].target,id)
   assert.equal(find('xc-student-'+id)['aria-pressed'],true)
  }
  for(const id of ['overview','top','free','A','B','C','D']){
   change('xc-camera',id);assert.equal(view,id)
   assert.equal(sim.target,'D','Observer camera must not retarget the character')
  }
  for(const row of [0,1]){
   click('xc-tab-'+row)
   assert.equal(sim.selected,row,'Instructor marker must follow the selected character')
   const target=row?'A':'C'
   change('xc-camera','top')
   click('xc-student-'+target)
   assert.equal(sim.target,target)
   assert.equal(view,'top')
   const before=sim.people[1-row]
   for(const [action,zh] of Object.entries(commands)){
    const id='xc-action-'+action
    if(!en)assert.equal(find(id).children,zh)
    click(id)
    if(!en&&action==='yell')assert(all.some(n=>n.tag==='span'&&String(n.children).includes('口頭喝止')))
    const p=sim.people[row]
    assert.equal(p.action,action)
    assert.equal(p.target,target);assert(p.started>0);assert.equal(p.frozen,false)
    assert.equal(sim.people[1-row],before)
    assert.equal(find(id)['aria-pressed'],true)
    assert.equal(all.filter(n=>n.id?.startsWith('xc-action-')&&n['aria-pressed']).length,1)
    const keep=sim;english=!en;render();assert.equal(sim,keep)
    english=en;render()
   }
   const prev=sim.people[row]
   change('xc-camera','free');change('xc-camera','B')
   assert.equal(sim.people[row],prev)
   assert.equal(sim.target,target)
   click('xc-pause');assert.equal(sim.people[row].frozen,true)
   assert.equal(find('xc-tab-'+row)['data-paused'],true)
   assert.equal(find('xc-pause')['data-paused'],true)
   assert.equal(sim.people[1-row],before)
   click('xc-tab-'+(1-row));assert.equal(sim.target,before.target)
   click('xc-tab-'+row);assert.equal(sim.target,target)
   click('xc-pause');assert.equal(sim.people[row].frozen,false)
   assert(sim.people[row].started>=prev.started)
   click('xc-pause')
   click('xc-action-calm');assert.equal(sim.people[row].frozen,false)
  }
  click('scene-end');assert.equal(sim.ended,true)
  assert.equal(typeof find('xc-to-report').onClick,'function')
  assert.equal(find('xc-action-yell').disabled,true)
  assert.equal(find('xc-camera').disabled,true)
  assert.equal(find('xc-tab-0').disabled,true)
  assert.equal(find('xc-pause').disabled,true)
  click('xc-restart');assert.deepEqual(sim,init);assert.equal(view,'overview')
  click('xc-action-yell');click('scene-reset');assert.deepEqual(sim,init)
  click('xc-expand')
  assert(all.some(e=>e.role==='dialog'&&e['aria-modal']))
  click('xc-expand')
  assert(!all.some(e=>e.role==='dialog'))
  for(const lesson of ['check','traffic'])for(const people of [1,2,3]){
   settings={lesson,people,scene:people%2,vehicles:people-1,mode:'script'}
   lib.begin(en);render()
   const steps=lesson==='check'?['talk','refuse','yell','calm','id','finish']:['talk','id','refuse','calm','finish']
   assert.equal(sim.people.length,people)
   assert.equal(sim.scene,settings.scene);assert.equal(sim.vehicles,settings.vehicles)
   assert.equal(find('xc-script')['aria-pressed'],true)
   assert(!all.some(e=>e.id==='xc-action-yell'))
   click('xc-script-pause');assert(sim.people.every(p=>p.frozen))
   assert.equal(find('xc-next').disabled,true)
   click('xc-script-pause');assert(sim.people.every(p=>!p.frozen))
   for(const [i,action] of steps.entries()){
    assert.equal(sim.step,i);assert.equal(sim.people[0].action,action)
    assert.equal(all.filter(e=>e['aria-current']==='step').length,1)
    click('xc-next')
   }
   assert.equal(sim.ended,true);assert.equal(sim.log.length,steps.length)
   click('xc-restart');assert.equal(sim.step,0);assert.equal(sim.mode,'script')
   click('xc-manual');click('xc-tab-'+(people-1));click('xc-action-yell')
   assert.equal(sim.people.at(-1).action,'yell')
   const world=advance(sim,performance.now()+1500)
   assert.equal(world.models.length,people)
   assert.equal(world.agents.length,4)
   assert(world.mesh.data().every(Number.isFinite))
   click('xc-script');click('xc-next')
   assert.equal(sim.people.at(-1).action,steps[1])
   click('xc-script-pause');click('xc-manual')
   assert(sim.people.every(p=>!p.frozen))
   assert.equal(sim.people.at(-1).action,steps[1])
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
  globalThis.setTimeout=(fn,ms)=>{assert.equal(ms,4300);tick=fn;return fn}
  globalThis.clearTimeout=fn=>{if(fn===tick)tick=undefined}
  function mount(){
   all.find(el=>el.ref&&el.className==='xc-shell').ref.current={querySelector:()=>({}),contains:()=>false}
   const cleanups=lib.effects.map(run=>run()).filter(Boolean)
   return ()=>cleanups.forEach(clean=>clean())
  }
  settings={lesson:'traffic',mode:'script'}
  lib.begin(false);english=false;render()
  for(let i=0;i<5;i++){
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
 console.log('PASS XR demo · '+actions+' actions · '+checks+' paired scene checks · zh/en, 7 cameras, 4 trainees, 1–3 roles, 10 manual actions, 2 lessons, script steps, visibility, auto completion, takeover, pause, 8 layers, time, weather, expand, end and restart.')
}finally{
 await rm(outDir,{recursive:true,force:true})
}

