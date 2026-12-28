/** Exercise the prototypes' React event handlers in isolation. No browser or network is required. */
import {build} from 'vite'
import {rm} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
const outDir='.check-xr-events'
const source=`
 export {default as Prepare} from './XrPrepare.jsx'
 export {default as Report} from './XrReport.jsx'
 export {reset,rewind,setLanguage} from 'virtual:hooks'`
const hooks=`
 let state=[],cursor=0,english=false
 export const setLanguage=x=>{english=x}
 export const useEnglish=()=>english
 export function rewind(){cursor=0}
 export function reset(){state=[];rewind()}
 export function useState(initial){
   const k=cursor++
   if(!(k in state))state[k]=initial
   return [state[k],value=>{state[k]=typeof value==='function'?value(state[k]):value}]
 }`
await build({logLevel:'error',configFile:false,publicDir:false,plugins:[{
 name:'xr-isolated',enforce:'pre',
 resolveId(id){if(id==='virtual:hooks')return '\0hooks'},
 load(id){if(id==='\0hooks')return hooks},
 transform(src,id){
  if(id===resolve('src/render.jsx'))return source
  if(id===resolve('src/ReplayScene.jsx'))return 'export default function ReplayScene({action,target}){return <div id="xr-scene" data-action={action} data-target={target}/> }'
  if(!id.startsWith(resolve('src')+'/Xr') || !id.endsWith('.jsx'))return
  return src.replace("from 'react'","from 'virtual:hooks'").replace("from './language.js'","from 'virtual:hooks'")
 }
}],build:{ssr:'src/render.jsx',outDir,emptyOutDir:true,rollupOptions:{output:{entryFileNames:'handlers.mjs'}}}})
try{
 const lib=await import('../'+outDir+'/handlers.mjs')
 let all,view,strings,sceneKey,props={}
 function visit(node){
  if(Array.isArray(node)){node.forEach(visit);return}
  if(typeof node==='string'){strings+=node;return}
  if(!node?.props)return
  const {type,props}=node
  if(typeof type==='function'){if(props.action&&props.target)sceneKey=node.key;visit(type(props));return}
  if(props.id){assert(!all.has(props.id));all.set(props.id,props)}
  visit(props.children)
 }
 function render(){lib.rewind();all=new Map();strings='';visit(view(props))}
 function open(c,args={}){view=c;props=args;lib.reset();lib.setLanguage(false);render()}
 function get(k){const elem=all.get('xr-'+k);assert(elem,k);return elem}
 function click(...keys){
  for(const k of keys){
   const p=get(k);assert(!p.disabled,k);assert(p.onClick,k)
   p.onClick({detail:0});render()
  }
 }
 function change(k,value=null){const p=get(k);assert(!p.disabled);p.onChange({target:{value}});render()}
 function start(disabled){assert.equal(get('start').disabled,disabled)}
 function switchEnglish(){lib.setLanguage(true);render();assert(!/[一-鿿]/.test(strings),strings)}
 open(lib.Prepare)
 start(true)
 assert.equal(get('load-1')['aria-pressed'],false)
 click('load-1');start(false)
 assert(!all.has('xr-prepare-source'))
 click('start');assert(get('edit').disabled);assert(get('close-0').disabled);click('start')
 click('charge','charge','connect-0');start(true);assert(get('load-0').disabled)
 click('connect-0','next');assert(get('next').disabled)
 click('load-4','prev');start(true)
 click('ready-all','edit');start(true)
 change('opt-1',3);change('opt-0',1);change('opt-2',2)
 click('cancel');start(false);assert.equal(get('value-1').children,'2 位')
 click('edit');change('opt-1',1);change('opt-0',1);change('opt-2',0);click('save')
 assert.equal(get('value-1').children,'1 位');start(true)
 click('ready-all','restore-b','close-1','keep');start(true)
 click('close-1','remove');start(false);assert(!all.has('xr-load-1'))
 click('disconnect');start(true);click('connect-4');start(false)
 click('prepare-reset');start(true);switchEnglish();assert(get('start').disabled)
 click('edit');assert(!/[一-鿿]/.test(strings));click('cancel','close-0');assert(!/[一-鿿]/.test(strings))
 let applied
 open(lib.Prepare,{onConfigure:item=>{applied=item}})
 click('ready-all','edit');change('opt-2',0);click('lesson-traffic','mode-script')
 assert.equal(get('opt-2').value,1)
 assert(get('lesson-traffic')['aria-pressed']&&get('mode-script')['aria-pressed'])
 click('cancel');start(false);assert(!applied)
 assert(get('lesson-check')['aria-pressed']&&get('mode-manual')['aria-pressed'])
 for(const lesson of ['traffic','check'])for(const mode of ['script','manual']){
  click('edit','lesson-'+lesson,'mode-'+mode);change('opt-0',1);change('opt-1',3);change('opt-2',2)
  click('save');start(true)
  assert.deepEqual(applied,{lesson,mode,scene:1,people:3,vehicles:2})
  click('ready-all','start')
  assert(get('lesson-check').disabled&&get('mode-manual').disabled);click('start')
 }
 click('lesson-traffic','mode-script','save');start(true)
 open(lib.Report,{settings:applied})
 assert(strings.includes('交通攔查')&&strings.includes('商店街')&&strings.includes('預設腳本演練'))
 switchEnglish()
 assert(strings.includes('Traffic stop')&&strings.includes('Market street')&&strings.includes('Scripted run'))
 open(lib.Report)
 assert(strings.includes('臨檢盤查')&&strings.includes('市區街道')&&strings.includes('教官手動控制'))
 assert(!all.has('xr-report-source'))
 assert.equal(get('reading-0').children,'01:30 ｜ 112 bpm')
 assert.equal(get('reading-1').children,'01:30 ｜ 36.4 °C')
 assert(get('use-0').checked);assert(!get('use-1').checked)
 change('impact-0');assert(get('use-0').checked);assert(!get('impact-0').checked)
 change('use-1');assert(get('use-1').checked&&get('use-0').checked)
 click('tool-2');assert(!all.has('xr-use-0'));assert(!get('impact-0').checked)
 click('preview')
 assert.equal(get('scene')['data-action'],'threat')
 const firstKey=sceneKey
 click('replay');assert.notEqual(sceneKey,firstKey)
 click('return');assert(!all.has('xr-scene'));assert(get('tool-2')['aria-pressed']);assert(!get('impact-0').checked)
 let played=0
 for(let i=0;i<3;i++){
  click('student-'+i)
  assert.equal(get('name').children,'學員 '+'ABC'[i])
  assert(!all.has('xr-scene'))
  for(let j=0;j<4;j++){
   click('tool-'+j);assert(get('tool-'+j)['aria-pressed'])
   const buttons=Array.from(all.keys()).filter(k=>k.startsWith('xr-play-'))
   for(const key of buttons){
    click(key.slice(3));played++
    assert.equal(get('scene')['data-target'],'ABC'[i])
    assert(['threat','leave','stop','calm'].includes(get('scene')['data-action']))
    const time=get(key.slice(3)).children[1]
    assert(get('reading-0').children.startsWith(time))
    assert(get('reading-1').children.startsWith(time))
    assert.equal(get(key.slice(3))['aria-current'],'true')
    click('return');assert(!all.has('xr-scene'))
    assert(get('tool-'+j)['aria-pressed']&&get('student-'+i)['aria-pressed'])
    assert.equal(get(key.slice(3))['aria-current'],'true')
    assert(get('reading-0').children.startsWith(time))
   }
  }
  click('no-data');assert(!all.has('xr-use-0'))
 }
 assert.equal(played,28)
 click('event-sample');assert(get('use-1').checked&&get('use-0').checked)
 click('play-use-0');assert.equal(get('scene')['data-action'],'stop')
 click('return','zoom-0','play-use-1');assert.equal(get('scene')['data-action'],'leave')
 click('return');assert.equal(get('range-1').min,20);assert.equal(get('range-0').value,26)
 assert(get('use-1').checked&&get('use-0').checked)
 click('zoom-0')
 click('tool-1');assert(!all.has('xr-scene'))
 change('range-1',54);assert.equal(get('range-0').value,54)
 click('zoom-1');assert.equal(get('range-0').min,48);click('zoom-0')
 assert.equal(get('range-0').min,0)
 get('range-0').onPointerMove({pointerType:'mouse',clientX:10,currentTarget:{getBoundingClientRect:()=>({left:0,width:100})}});render();assert.equal(get('range-1').value,6)
 click('inspect');assert.equal(get('range-1').min,3)
 click('report-reset');assert(!get('use-1').checked);assert(get('impact-0').checked)
 click('student-2','tool-3','play-use-1');switchEnglish()
 assert.equal(get('name').children,'Trainee C');assert(get('tool-3')['aria-pressed'])
 assert.equal(get('scene')['data-target'],'C')
 let download,clicked,blob
 const prior=[globalThis.document,globalThis.setTimeout,URL.createObjectURL]
 try{
   globalThis.document={createElement:()=>({click(){clicked=true;download=this.download},remove(){}}),body:{appendChild(){}}}
   globalThis.setTimeout=()=>{}
   URL.createObjectURL=b=>{blob=b;return 'blob:demo'}
   click('download')
   assert(clicked);assert.equal(download,'XR-demo-C.csv')
   const csv=await blob.text()
   assert(csv.includes('Roadside check,City street,Instructor control'))
   assert(csv.includes('P-31,Character A')&&csv.includes('Character A,P-31'))
   assert(csv.includes('Trainee C')&&csv.includes('07:00')&&csv.includes('10:00')&&!csv.includes('Trainee B'))
 }finally{
   globalThis.document=prior[0];globalThis.setTimeout=prior[1];URL.createObjectURL=prior[2]
 }
 console.log('PASS XR: 5 trainees, readiness, connection and removal, 4 lesson/mode pairs, apply/cancel, start/end, 3 reports × 4 tools, markers, empty state, 28 scene requests and returns + replay, synchronized chart cursor and zoom, English, reset and CSV.')
}finally{await rm(outDir,{recursive:true,force:true})}
