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
 export { createElement } from "react"
 let state=[],cursor=0,en=false
 export function useEnglish(){return en}
 export function setLanguage(value){en=value}
 export function LanguageSwitch(){return null}
 export function useMemo(fn){return fn()}
 export function useCallback(fn){return fn}
 // Discard trailing hooks on unmount, e.g. when reopening the job picker.
 export function rewind(){state.length=cursor;cursor=0}
 export function reset(){state=[];cursor=0}
 export function useId(){return 'test-id-'+cursor++}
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
 const has=id=>all.some(p=>p.id===id)
 const byClass=name=>all.find(p=>p.className===name)
 const radios=()=>all.filter(p=>p.role==='radio')
 function change(control,value){
   assert(control?.onChange)
   control.onChange({target:{value}});render()
 }
 for(const en of [false,true]){
   lib.setLanguage(en)
   const t=(zh,english)=>en?english:zh
   open(lib.JobChoice)
   clicks('checkA','favorites')
   assert(get('commit').disabled)
   assert.deepEqual(radios().map(p=>p.id),['pickA','pickB','pickC'])
   clicks('pickC','pickA')
   assert.deepEqual(radios().map(p=>p['aria-checked']),[true,false,false])
   assert.equal(text('active'),'—')
   click('commit')
   const confirmed=text('active')
   assert.match(confirmed,/^A/)
   click('reselect')
   assert(get('commit').disabled)
   assert(!radios().some(p=>p['aria-checked']))
   click('pickB')
   assert.match(text('pending'),/^B/)
   assert.equal(text('active'),confirmed)
   clicks('back','send')
   assert.equal(text('pending'),'—')
   assert.equal(text('sent'),confirmed)
   clicks('again','change','commit','send')
   assert.match(text('sent'),/^B/)
   const credits=()=>text('credits').join('')
   clicks('again','retry','send')
   assert.equal(credits(),'5 / 5')
   assert.equal(text('sent'),'—')
   assert(byClass('jp-error'))
   assert.equal(text('active'),confirmed)
   click('send')
   assert.equal(text('sent'),confirmed)
   assert(!byClass('jp-error'))
   assert.equal(credits(),'4 / 5')
   clicks('toList','openEditB')
   click(all.find(p=>p.children===t('AI健檢','AI review')&&p.onClick))
   clicks('favorites','pickB','commit')
   const start=get('send')
   start.onClick();start.onClick();render()
   assert.equal(credits(),'3 / 5')
   click('toList')
   assert(has('checkA')&&has('checkB'))
   for(let i=0;i<3;i++)clicks('checkB','favorites','pickA','commit','send','toList')
   click('checkA')
   assert.equal(credits(),'0 / 5')
   assert(!has('send')&&!has('favorites'))
   clicks('again','checkB','favorites','pickA','commit','reselect','back')
   assert(!has('send'))
   assert.equal(text('active'),'—')
   click('checkB')
   assert.equal(text('jobResume'),t('專案管理','Project management'))
   for(const id of ['favorites','category','keyword'])get(id)
   click('keyword')
   const search=()=>all.find(p=>p.inputMode==='search')
   assert(!has('commit'))
   change(search(),t('產品經理','Product Manager'))
   assert.deepEqual(radios().map(p=>p.id),['pickA','pickG'])
   click('pickG')
   click(all.find(p=>p['aria-label']===t('清除搜尋','Clear search')))
   assert.equal(search().value,'')
   assert.equal(text('pending'),'—')
   assert(!has('commit'))
   change(search(),t('星橋','Starbridge'))
   assert.deepEqual(radios().map(p=>p.id),['pickA','pickE'])
   clicks('pickE','commit','reselect')
   assert.equal(search().value,'')
   change(search(),t('產品經理','Product Manager'))
   clicks('pickG','commit','send')
   assert.match(text('sent'),/^G/)
   assert.equal(text('jobResume'),t('專案管理','Project management'))
   clicks('again','checkA','category')
   assert(!byClass('jpk-branch'))
   click(all.find(p=>p['aria-expanded']===false))
   assert(byClass('jpk-branch'))
   change(search(),t('產品企劃','Product planning'))
   click(byClass('jpk-branch'))
   assert(byClass('jpk-sub'))
   click(byClass('jpk-leaf'))
   assert(get('commit').disabled)
   assert.deepEqual(radios().map(p=>p.id),['pickA','pickG'])
   clicks('pickA','commit','send')
   assert.equal(text('sent'),confirmed)

   open(lib.ResumeReminder)
   const pages=['home','resume','apply']
   const reminders=active=>{
     for(const page of pages)assert.equal(text(page),active?t('符合提醒條件','Eligible'):t('已解除','Cleared'))
   }
   const initialA=text('stateA'),initialB=text('stateB')
   reminders(true)
   click('later')
   assert.equal(text('apply'),t('本次已略過','Skipped this time'))
   assert.equal(text('home'),t('符合提醒條件','Eligible'))
   assert(!has('fromApply'))
   const letter=()=>all.find(p=>p.maxLength===1000)
   const original=letter().value
   change(letter(),'Testing')
   click(byClass('jpa-reset'))
   assert.equal(letter().value,original)
   change(all.filter(p=>p.type==='radio')[1])
   assert.deepEqual(all.filter(p=>p.type==='radio').map(p=>p.checked),[false,true])
   clicks('editLater','editA')
   const experience=()=>all.find(p=>p.maxLength===300)
   change(experience(),'Updated experience')
   click('failure')
   assert(byClass('jp-error'))
   assert.equal(experience().value,'Updated experience')
   assert.equal(text('stateA'),initialA)
   assert.equal(text('apply'),t('本次已略過','Skipped this time'))
   assert.equal(text('resume'),t('符合提醒條件','Eligible'))
   click('success')
   assert.equal(text('stateA'),t('今日已更新','Updated today'))
   assert.equal(text('stateB'),initialB)
   for(const page of pages){
     click('page-'+page)
     reminders(false)
     assert(!byClass('jp-banner')&&!has('fromApply'))
     assert(get('page-'+page)['aria-pressed'])
   }
   assert(all.filter(p=>p.type==='radio')[1].checked)
   const previewApplication=()=>click(all.find(p=>p['aria-label']===t('預覽產品企劃履歷','Preview Product planning résumé')))
   previewApplication()
   assert.equal(byClass('jpa-experience').children,'Updated experience')
   clicks('page-resume','editA')
   assert.equal(experience().value,'Updated experience')
   change(experience(),'Unsaved draft')
   clicks('failure','page-apply')
   previewApplication()
   assert.equal(byClass('jpa-experience').children,'Updated experience')
   clicks('page-resume','editA')
   assert.equal(experience().value,'Unsaved draft')
   clicks('again2','fromApply','success')
   assert.equal(text('stateB'),initialB)
   reminders(false)
   clicks('again2','page-resume','other-checkB','other-favorites','other-pickC','other-commit','other-send')
   assert(byClass('jp-done'))
   clicks('other-closeCheck','editB','success')
   assert.equal(text('stateA'),initialA)
   assert.equal(text('stateB'),t('今日已更新','Updated today'))
   reminders(false)
 }
 console.log('PASS 1111 in both languages: saved jobs, keyword, category, cancel/reselect, retry, both résumés, application, failed save and three reminders')
 lib.setLanguage(false)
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
 console.log('PASS event handlers: gallery (3 packs + wrapping), Bus+ comparison and Offer map (4 regions).')
}finally{await rm(outDir,{recursive:true,force:true})}
