// Exercise the embedded work sample in both languages. A browser still needs to verify
// native focus trapping, dismissal with Escape, and rendering in the top layer.
import {build} from 'vite'
import {mkdtemp, rm} from 'node:fs/promises'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'

const outDir=await mkdtemp(resolve('.check-pass-'))
const hooks=`
 let english=false, slots=[], cursor=0
 export function rewind(en){english=en;cursor=0}
 export function useEnglish(){return english}
 export function useState(value){
   const i=cursor++
   if(!(i in slots))slots[i]=value
   return [slots[i],next=>{slots[i]=next}]
 }
 export function useEffect(fn){fn()}
 export function useRef(current){return useState({current})[0]}
 export function ZoomImage(){return null}
`
try {
 await build({configFile:false,publicDir:false,logLevel:'error',plugins:[{
  name:'event-code-isolation',enforce:'pre',
  resolveId(id){if(id==='virtual:demo-hooks')return '\0demo-hooks'},
  load(id){if(id==='\0demo-hooks')return hooks},
  transform(src,id){
   if(id!==resolve('src/WorkSample.jsx'))return
   return src.replace(/from '(?:react|\.\/(?:language.js|Widgets.jsx))'/g,"from 'virtual:demo-hooks'")+
    "\nexport {rewind} from 'virtual:demo-hooks'\nexport {WorkPlan}"
  }
 }],build:{ssr:'src/WorkSample.jsx',outDir,rollupOptions:{output:{entryFileNames:'sample.mjs'}}}})
 const {default:WorkSample,rewind,WorkPlan}=await import(outDir+'/sample.mjs')
 let nodes,focused,selected,en
 const field={focus(){focused=true},select(){selected=true}}
 const panel={
  open:false,
  showModal(){assert(!this.open);this.open=true;focused=selected=false},
  close(){assert(this.open);this.open=false;find('dialog').onClose()}
 }
 function visit(node){
  if(Array.isArray(node)){node.forEach(visit);return}
  if(!node?.props)return
  const {type,props}=node
  if(type===WorkPlan){visit(WorkPlan(props));return}
  if(typeof type==='string')nodes.push({type,props})
  if(props.id==='event-code')props.ref.current=field
  if(type==='dialog')props.ref.current=panel
  visit(props.children)
 }
 function render(){rewind(en);nodes=[];visit(WorkSample())}
 function go(hash){
  const previous=globalThis.window
  globalThis.window={location:{hash},addEventListener(){}}
  try{render()}finally{
   if(previous===undefined)delete globalThis.window
   else globalThis.window=previous
  }
  render()
 }
 const find=(type,match=()=>true)=>{
  const el=nodes.find(n=>n.type===type&&match(n.props))
  assert(el,'Expected '+type);return el.props
 }
 const click=button=>{assert(!button.disabled);button.onClick();render()}
 const enter=value=>{input().onChange({target:{value}});render()}
 const input=()=>find('input',p=>p.id==='event-code')
 const status=()=>find('div',p=>p.role==='status')
 const submit=()=>{find('form').onSubmit({preventDefault(){}});render()}
 const preset=value=>click(find('button',p=>p.children===value))
 for(const lang of [false,true]){
  en=lang;render()
  const byId=id=>find('button',p=>p.id===id)
  const tab=i=>byId('sample-doc-'+i)
  const task=i=>byId('plan-task-'+i)
  const ai=find('div',p=>p.className==='sample-shortcuts').children.filter(n=>n.type==='a')
  assert.deepEqual(ai.map(el=>el.props.href),[en?'/en/workflow/':'/workflow/'])
  assert(!nodes.some(n=>n.props.href==='#pass-demo'))
  const folder=find('a',p=>p.className==='sample-folder')
  assert(folder.href.startsWith('https://drive.google.com/drive/folders/'))
  assert(nodes.findIndex(n=>n.props===folder)>nodes.findIndex(n=>n.props.id==='work-example'))
  for(let i=0;i<6;i++){
   click(tab(i))
   assert(tab(i)['aria-pressed'])
   assert.equal(nodes.filter(n=>n.props['aria-controls']==='work-example'&&n.props['aria-pressed']).length,1)
   if(i===2)assert(input())
   else if(i===3){
    if(!lang)assert(task(2)['aria-pressed'])
    assert.match(find('p',p=>String(p.children).includes('3.5')).children,en?/7 person-days/:/7 人日/)
    for(let j=0;j<6;j++){
     click(task(j))
     assert(task(j)['aria-pressed'])
     assert.equal(nodes.filter(n=>n.props['aria-controls']==='plan-detail'&&n.props['aria-pressed']).length,1)
     const title=find('h4').children[0]
     assert.equal(title,task(j).children[0].props.children)
     assert.equal(nodes.filter(n=>n.type==='dd'&&n.props.children).length,3)
     if(j===2||j===3)assert.match(task(j)['aria-label'],/3\.5/)
     if(j===5)assert.match(task(j)['aria-label'],en?/Weeks 3–4/:/第 3 至 4 週/)
    }
   }else{
    const href=find('a',p=>p.className==='sample-link').href
    assert.match(href,/^https:/)
    if(i===0||i===5)assert(href.includes('1qKJtR'))
    if(i===1)assert(href.includes('1xPvUiax'))
    if(i===4)assert(href.includes('1Y9wCP'))
   }
  }
  for(let i=0;i<6;i++){
   go('#sample-doc-'+i)
   assert(tab(i)['aria-pressed'])
  }
  go('#pass-demo');assert(input())
  go('#pass-short');assert.equal(input().value,'A-9')
  go('#pass-invite');assert.equal(input().value,'DEMO-INVITE')
  click(find('button',p=>p.children?.[1]===(en?'QA tests':'QA 驗收')))
  click(find('button',p=>p.className==='sample-link'))
  assert.equal(input().value,'DEMO-INVITE')
  assert(!panel.open)
  submit()
  assert(panel.open&&!status().children)
  assert.equal(find('dialog')['aria-labelledby'],find('h4').id)
  assert.equal(find('dialog')['aria-describedby'],find('p',p=>p.id==='pass-notice-message').id)
  en=!lang;render()
  assert.equal(find('h4').children,en?'This account is not invited':'這個帳號未受邀')
  preset(en?'Dismiss':'關閉提示')
  assert(!panel.open&&focused&&selected)
  assert.equal(input().value,'DEMO-INVITE')
  en=lang;render()
  find('input',p=>p.type==='checkbox').onChange({target:{checked:true}});render()
  submit()
  assert(!panel.open&&input().value==='DEMO-INVITE')
  assert.equal(find('button',p=>p.disabled===false).children,en?'Retry':'重試')
  submit()
  assert(panel.open&&!status().children)
  panel.close()
  assert(focused&&selected)
  enter('  ')
  assert(find('button',p=>p.disabled).disabled)
  preset('DEMO-OPEN');submit()
  assert.equal(status()['data-ok'],true)
  submit()
  assert.match(status().children,en?/already joined/:/已加入/)
  preset('DEMO-INVITE');submit()
  assert(panel.open)
  assert(!find('p',p=>p.id==='pass-notice-message').children.join('').includes('DEMO-OPEN'))
  panel.close()
  click(find('button',p=>p.children?.[1]===(en?'Reset':'重設')))
  assert.equal(input().value,'')
  assert(!status().children)
  preset('DEMO-OPEN');submit()
  assert.equal(status()['data-ok'],true)
 }
 console.log('PASS event sample · both languages, AI-only shortcut, document folder, hash routing, six document views, six project tasks, QA prefill, rejected invitation, close and edit, timeout, retry, successful join, duplicate and reset')
}finally{
 await rm(outDir,{recursive:true,force:true})
}
