/** Exercise the Bus+ event handlers against React element trees in both languages. */
import {build} from 'vite'
import {rm} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
const outDir='.check-bus-events'
const source=`
 export {default as BusDemo,CardStudy} from './BusDemo.jsx'
 export {InterviewPanel} from './BusVoices.jsx'
 export {BusComparison} from './cases/BusPlus.jsx'
 export {reset,rewind,setLanguage} from 'virtual:hooks'`
const hooks=`
 let state=[],cursor=0,english=false
 export const setLanguage=x=>{english=x}
 export const useEnglish=()=>english
 export function rewind(){cursor=0}
 export function reset(){state=[];rewind()}
 export function useEffect(){}
 export function useRef(current){return {current}}
 export function useState(initial){
   const k=cursor++
   if(!(k in state))state[k]=initial
   return [state[k],value=>{state[k]=typeof value==='function'?value(state[k]):value}]
 }`
await build({logLevel:'error',publicDir:false,plugins:[{
 name:'bus-isolated',enforce:'pre',
 resolveId(id){if(id==='virtual:hooks')return '\0hooks'},
 load(id){if(id==='\0hooks')return hooks},
 transform(src,id){
  // The isolated BusComparison test does not render the shared case header.
  if(id===resolve('src/CaseIntro.jsx'))return 'export default function CaseIntro(){return null}'
  if(id===resolve('src/render.jsx'))return source
  if(id===resolve('src/cases/BusPlus.jsx'))return src.replace("from 'react'","from 'virtual:hooks'").replace("from '../language.js'","from 'virtual:hooks'")+'\nexport { BusComparison }'
  if(id!==resolve('src/BusDemo.jsx')&&id!==resolve('src/BusVoices.jsx'))return
  return src.replace("from 'react'","from 'virtual:hooks'").replace("from './language.js'","from 'virtual:hooks'")
 }
}],build:{ssr:'src/render.jsx',outDir,emptyOutDir:true,rollupOptions:{output:{entryFileNames:'handlers.mjs'}}}})
try{
 const lib=await import('../'+outDir+'/handlers.mjs')
 let all,view,strings,steps=0,english
 function visit(node){
  if(Array.isArray(node)){node.forEach(visit);return}
  if(typeof node==='string'||typeof node==='number'){strings+=node;return}
  if(!node?.props)return
  const {type,props}=node
  // The case passes the selected card into ZoomImage. Exercise the comparison, not the lightbox.
  if(typeof type==='function' && props.src){all.push(props);return}
  if(typeof type==='function'){visit(type(props));return}
  if(props.id)assert(!all.find(p=>p.id===props.id),'Duplicate: '+props.id)
  all.push(props);visit(props.children)
 }
 function render(){lib.rewind();all=[];strings='';visit(view({}));if(english)assert(!/[\u3400-\u9fff]/u.test(strings),strings)}
 function mount(c){lib.reset();view=c;render()}
 function get(id){const el=all.find(p=>p.id===id);assert(el,id);return el}
 function click(...buttons){
  for(const button of buttons){
   const p=typeof button==='string'?get(button):all.find(button)
   assert(p?.onClick&&!p.disabled,String(button))
   p.onClick({detail:0});render();steps++
  }
 }
 function input(id,value){get(id).onChange({target:{value}});render();steps++}
 const includes=(zh,en)=>assert(strings.includes(english?en:zh),strings)
 for(english of [false,true]){
  lib.setLanguage(english)
  mount(lib.BusDemo)
  assert(!all.some(p=>['bp-dock','bp-services'].includes(p.className)||p.id==='bp-add-bike'))
  assert.doesNotMatch(strings,/YouBike|Other transport|其他交通工具|其他交通服務|Stop map|站牌地圖/)
  includes('明湖國中','Minghu Junior High'); includes('未發車','Scheduled')
  click('bp-tour','bp-next','bp-next','bp-next')
  includes('開始使用','Start using')
  click('bp-next','bp-tour','bp-skip')
  click(p=>p.className==='bp-expand');includes('五分社區','Wufen Community')
  click(p=>p.className==='bp-expand');assert(!all.some(p=>p.className==='bp-track'))
  click('bp-search','bp-follow508')
  includes('點擊站牌加入收藏','Tap a stop')
  click(p=>p['data-station']===2,'bp-no',p=>p['data-station']===2,'bp-yes')
  assert(get('bp-submit').disabled)
  click('bp-group0','bp-submit');includes('收藏成功！','Stop saved!');get('bp-query')
  click('bp-backhome');includes('泰山分駐所','Taishan Police Station')
  click('bp-sort','bp-move-0↓','bp-auto','bp-submit')
  click('bp-scene0')
  assert(!all.some(p=>p.id==='bp-add-bike'||p.className==='bp-dock'||p.className==='bp-services'))
  click('bp-add-bus')
  input('bp-query','307');get('bp-follow307')
  click('bp-follow307',p=>p['data-station']===1,'bp-yes','bp-new')
  assert(get('bp-submit').disabled)
  input('bp-name','Studio');click('bp-submit','bp-submit','bp-backhome')
  assert(get('bp-g3')['aria-pressed'])
  click('bp-edit','bp-group3');input('bp-name','Office');click('bp-submit');includes('Office','Office')
  click('bp-scene1');includes('5 分','5 min');includes('五分社區','Wufen Community')
  click(p=>p.className==='bp-cardtop',p=>p['data-bus']===0);includes('比較擁擠','busy')
  click('bp-scene2',p=>p['data-bus']===1);includes('較寬鬆','more room')
  click(p=>p['aria-pressed']===false&&String(p.children).includes(english?'To ':'往 '))
  click('bp-reset');assert(!all.some(p=>p.id==='bp-g3'))
  mount(()=>lib.CardStudy({states:true}))
  for(let i=0;i<6;i++){
   const p=all.filter(p=>p['aria-pressed']!==undefined)[i]
   click(v=>v===p)
   assert.equal(all.filter(p=>p['aria-pressed']!==undefined)[i]['aria-pressed'],true)
  }
  click(p=>p.className==='bp-expand');includes('大甲車站','Dajia')
  mount(lib.CardStudy)
  click(p=>p['aria-pressed']===false)
  includes('南京吉林路口','Nanjing & Jilin')
  for(const testing of [false,true]){
   mount(testing?lib.BusComparison:()=>lib.InterviewPanel({en:english}))
   const visible=()=>all.filter(p=>p.role==='tooltip'&&!p.hidden).length
   const seen=new Set()
   const insights=new Set()
   const move=(p,handler,event)=>{p[handler](event);render();steps++}
   assert.equal(visible(),0)
   for(let i=0;i<3;i++){
    const id=(testing?'test':'interview')+'-rider-'+i
    const open=()=>get(id)['aria-expanded']
    const leave=()=>move(all.filter(p=>p.className==='bv-person')[i],'onPointerLeave',{pointerType:'mouse'})
    assert.equal(get(id)['aria-controls'],id+'-bubble')
    move(get(id),'onPointerEnter',{pointerType:'mouse'})
    assert(open()&&!get(id+'-bubble').hidden)
    seen.add(all.filter(p=>p.className==='bv-words')[i].children)
    assert.equal(visible(),1)
    insights.add(get(testing?'bus-observation':'rider-consideration').children)
    if(testing)assert.equal(get('bus-location')['data-highlight'],['both','position','none'][i])
    leave();assert(!open())
    move(get(id),'onFocus',{currentTarget:{matches:()=>true}})
    assert(open());move(get(id),'onBlur',{});assert(!open())
    move(get(id),'onPointerEnter',{pointerType:'touch'})
    assert(!open());click(id);leave();assert(open());click(id);assert(!open())
   }
   assert.equal(seen.size,3);assert.equal(insights.size,3)
  }
  mount(lib.BusComparison)
  const compareButton=i=>p=>p===all.filter(b=>b['aria-pressed']!==undefined)[i]
  const hasCard=name=>all.some(p=>p.src==='/images/bus'+name+'.jpg')
  assert.equal(all.filter(b=>b['aria-pressed']!==undefined).length,2)
  assert(!all.some(p=>p.id==='bus-judgment'||p.className==='xb8-reset'))
  assert(hasCard('before'))
  for(const i of [1,0,1,0]){
   get('bus-observation')
   click(compareButton(i))
   assert(hasCard(i?'after':'before'))
   assert.equal(get('bus-location')['data-highlight'],i?'revised':'both')
   assert.doesNotMatch(strings,/你的第一個判斷|Your first impression|選一個答案|Choose an answer/)
  }
 }
 console.log('PASS Bus+, '+steps+' actions: tours, group editing, 508 save/cancel, sorting, cards, vehicle crowding, reset, all states and a direct comparison of the two cards in Chinese and English.')
}finally{await rm(outDir,{recursive:true,force:true})}
