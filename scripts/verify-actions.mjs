/** Run component event handlers against React element trees, with in-memory state.
 *  This does not simulate browser layout, focus, animations or timers. */
import {build} from 'vite'
import {rm} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
const outDir='.check-events'
const exportsSource=`
 export {Review} from './Workflow.jsx'
 export {JobChoice, ResumeReminder} from './JobDemos.jsx'
 export {default as Gallery} from './WireGallery.jsx'
 export {BusComparison} from './cases/BusPlus.jsx'
 export {default as Offer} from './OfferMap.jsx'
 export {reset,rewind,setLanguage} from 'virtual:hooks'`
const hooks=`
 let state=[],cursor=0,en=false
 export function useEnglish(){return en}
 export function setLanguage(value){en=value}
 export function LanguageSwitch(){return null}
 export function useMemo(fn){return fn()}
 export function useCallback(fn){return fn}
 export function rewind(){cursor=0}
 export function reset(){state=[];rewind()}
 export function useEffect(){}
 export function useRef(current){return {current}}
 export function useState(initial){
   const k=cursor++
   if(!(k in state))state[k]=initial
   return [state[k],value=>{state[k]=typeof value==='function'?value(state[k]):value}]
 }
 export function useSyncExternalStore(a,b,c){return c()}`
await build({logLevel:'error',publicDir:false,plugins:[{
 name:'isolated-event-tests',enforce:'pre',
 resolveId(id){if(id==='virtual:hooks')return '\0hooks'},
 load(id){if(id==='\0hooks')return hooks},
 transform(src,id){
  // The isolated BusComparison test does not render the shared case header.
  if(id===resolve('src/CaseIntro.jsx'))return 'export default function CaseIntro(){return null}'
  if(id===resolve('src/render.jsx'))return exportsSource
  if(id===resolve('src/language.js'))return "export {useEnglish,LanguageSwitch} from 'virtual:hooks'" 
  if(!id.startsWith(resolve('src')+'/') || !id.endsWith('.jsx'))return
  const local=src.replace("from 'react'","from 'virtual:hooks'")
  if(id.endsWith('Workflow.jsx'))return local+'\nexport {Review}'
  return id.endsWith('BusPlus.jsx')?local+'\nexport { BusComparison }':local
 }
}],build:{ssr:'src/render.jsx',outDir,emptyOutDir:true,rollupOptions:{output:{entryFileNames:'handlers.mjs'}}}})
try{
 const lib=await import('../'+outDir+'/handlers.mjs')
 let all,view
 function visit(node){
  if(Array.isArray(node)){node.forEach(visit);return}
  if(!node?.props)return
  const {type,props}=node
  if(typeof type==='function'){visit(type(props));return}
  all.push(props)
  visit(props.children)
 }
 function render(){lib.rewind();all=[];visit(view({}))}
 function open(c){view=c;lib.reset();render()}
 function get(id){const el=all.find(p=>p.id===id);assert(el,id);return el}
 function click(button){
  const p=typeof button==='string'?get(button):button
  assert(p?.onClick && !p.disabled,String(button))
  p.onClick({detail:0});render()
 }
 function clicks(...items){for(const id of items)click(id)}
 function text(id){return get(id).children}
 const pressed=()=>all.filter(p=>typeof p['aria-pressed']==='boolean')
 for(const en of [false,true]){
   lib.setLanguage(en)
   open(lib.Review)
   const selected=(kind,i)=>get('ai-'+kind+'-pick-'+i)['aria-pressed']
   const choose=(kind,i)=>click('ai-'+kind+'-pick-'+i)
   assert.equal(pressed().length,13)
   for(const id of ['review','revisions','boundaries'])get(id)
   for(const button of pressed())for(const id of button['aria-controls'].split(' '))get(id)
   const headings=new Set(),decisions=new Set(),issues=new Set()
   for(let task=0;task<8;task++){
     choose('task',task)
     headings.add(text('ai-question'))
     decisions.add(text('ai-step-2'))
     for(let i=0;i<3;i++)assert(text('ai-step-'+i).length>15)
     for(let issue=0;issue<5;issue++){
       choose('issue',issue)
       issues.add(text('ai-issue-heading'))
       for(let i=0;i<3;i++)assert(text('ai-fix-'+i).length>15)
       const state=[['task',task],['issue',issue]]
       const copy=['ai-question','ai-step-0','ai-step-1','ai-step-2','ai-issue-heading','ai-fix-0','ai-fix-1','ai-fix-2']
       const original=copy.map(text)
       assert.equal(pressed().filter(x=>x['aria-pressed']).length,2)
       for(const [kind,i] of state)assert(selected(kind,i))
       lib.setLanguage(!en);render()
       for(const [kind,i] of state)assert(selected(kind,i))
       copy.forEach((id,i)=>assert.notEqual(text(id),original[i]))
       lib.setLanguage(en);render()
       assert.deepEqual(copy.map(text),original)
     }
   }
   assert.equal(headings.size,8)
   assert.equal(decisions.size,8)
   assert.equal(issues.size,5)
   assert(!all.some(el=>el.id==="process"||el.href==="#process"||el.className==="ai10-flow"))
 }
 console.log('PASS AI workflow, 8 tasks × 5 revisions, both languages and state retention')
 lib.setLanguage(false)
 open(lib.JobChoice)
 clicks('change','back','send')
 assert.equal(text('active'),text('sent'));assert.match(text('sent'),/^A/)
 clicks('again','change','commit','send')
 assert.match(text('sent'),/^B/)
 clicks('again','expire','commit')
 assert(get('commit').disabled)
 clicks('pickA','commit','send')
 assert.match(text('sent'),/^A/)
 clicks('again','retry','send')
 assert.equal(text('sent'),'—');click('send');assert.match(text('sent'),/^A/)
 clicks('again','checkB','favorites','pickA','commit','send')
 assert.equal(text('jobResume'),'專案管理');assert.match(text('sent'),/^A/)
 open(lib.ResumeReminder)
 const original=text('stateB')
 clicks('later','editLater','editA','failure')
 for(const id of ['home','resume','apply'])assert.equal(text(id),'符合提醒條件')
 click('success')
 assert.equal(text('stateB'),original);assert.notEqual(text('stateA'),original)
 for(const id of ['home','resume','apply']){click('page-'+id);assert.equal(text(id),'已取消')}
 open(lib.Gallery)
 for(const idx of [1,2,0]){
  click(pressed()[idx])
  assert(pressed()[idx]['aria-pressed'])
  const names=['fight','swat','explosion']
  const visible=all.filter(p=>p['data-pack-frame'])
  assert.equal(visible.length,3)
  assert(!visible[idx].hidden)
  assert.deepEqual(visible.map(p=>p.hidden),names.map((n,i)=>i!==idx))
 }
 click(all.find(p=>p['aria-label']==='上一款商品'));assert(pressed()[2]['aria-pressed'])
 click(all.find(p=>p['aria-label']==='下一款商品'));assert(pressed()[0]['aria-pressed'])
 open(lib.BusComparison)
 assert.equal(pressed().length,2)
 for(const i of [1,0]){
   click(pressed()[i]); assert(pressed()[i]['aria-pressed'])
   assert(all.some(p=>p.src?.endsWith(i?'busafter.jpg':'busbefore.jpg')))
 }

 open(lib.Offer)
 function offerButtons(){
  const bar=all.find(p=>p.className==='offer-steps')
  return bar.children.flat().map(x=>x?.props).filter(p=>p?.onClick)
 }
 const spots=()=>all.filter(p=>p.className?.startsWith?.('offer-spot '))
 const parts=()=>all.filter(p=>p.className==='offer-part')
 for(const i of [0,3,1,2]){
  assert.equal(offerButtons().length,4)
  assert.equal(spots().length,4)
  click((i%2?offerButtons():spots())[i])
  for(const buttons of [offerButtons(),spots()])assert.deepEqual(buttons.map(b=>b['aria-pressed']),[0,1,2,3].map(n=>n===i))
  assert.deepEqual(parts().map(p=>p.hidden),[0,1,2,3].map(n=>n!==i))
 }
 const pr=all.find(p=>p.className==='offer-window')
 let pos
 const previous=globalThis.window
 try {
   globalThis.window={matchMedia:()=>({matches:true})}
   pr.ref.current={clientHeight:360,querySelectorAll:()=>[0,1,2,3].map(i=>({offsetTop:[0,54,264,516][i],offsetHeight:180})),scrollTo:({top})=>{pos=top}}
   click(offerButtons()[3]);assert.equal(pos,426)
   click(offerButtons()[2])
 }finally{if(previous)globalThis.window=previous;else delete globalThis.window}
 lib.setLanguage(true);render()
 assert(offerButtons()[2]['aria-pressed'])
 const modes=pressed().filter(p=>!spots().includes(p)&&!offerButtons().includes(p))
 if(modes.length===2){
  click(modes[1]);assert(pressed().some(p=>p['aria-pressed']&&p.onClick))
  click(modes[0]);assert.equal(offerButtons().length,4)
 }
 console.log('PASS event handlers: AI review (cancel, confirm, expired, retry, résumé carryover), reminder (skip, fail, success, 3 entries), gallery (3 packs + wrapping), Bus+ comparison and Offer map (4 regions).')
}finally{await rm(outDir,{recursive:true,force:true})}
