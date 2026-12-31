// Exercise real JSX event handlers with isolated hook state. No DOM or build output.
import {strict as assert} from 'node:assert'
import {readFile} from 'node:fs/promises'
import {transformWithOxc} from 'vite'
import React from 'react'
import {jobs} from '../src/jobData.js'
import * as catalog from '../src/noteCatalog.js'

const source=async(file,begin,end)=>{
 const code=await readFile(new URL('../src/'+file,import.meta.url),'utf8')
 const from=code.indexOf(begin),to=code.indexOf(end,from)
 assert(from>=0&&to>from,file+' test boundary changed')
 const fragment=code.slice(from,to).replaceAll('export function','function')
 return (await transformWithOxc(fragment,file,{jsx:{runtime:'classic'}})).code
}
const components=await source('WorkNotes.jsx','function Headline','function Story')+
 await source('NewNotes.jsx','function AcceptanceExample','function Trend')
const empty=()=>null
let steps=0
for(const en of [false,true])for(const offline of [false,true]){
 const base=en?'/en':'',archive=base+'/notes/'
 const location={pathname:archive,search:'',hash:'',protocol:offline?'about:':'https:'}
 const root={dataset:offline?{noteHash:''}:{}}
 const listeners=new Map()
 const window={addEventListener:(type,fn)=>listeners.set(type,fn),removeEventListener:type=>listeners.delete(type)}
 let hash='',focusCount=0,state,mounted=false,cleanup
 const context={
  ...catalog,jobs,React,location,window,
  document:{
   getElementById:id=>{assert.equal(id,'root');return root},
   dispatchEvent:event=>{assert(offline);assert.equal(event.type,'portfolio-filter');hash=event.detail.hash}
  },
  history:{replaceState(_state,_title,url){
   assert(!offline)
   assert(url.startsWith(archive))
   hash=location.hash=url.slice(archive.length)
  }},
  useEnglish:()=>en,
  useState:initial=>[state??=initial,v=>{state=v}],
  useRef:()=>({current:{focus:()=>focusCount++}}),
  useEffect:fn=>{if(!mounted){mounted=true;cleanup=fn()}},
  Header:empty,Footer:empty,Check:empty,Search:empty,X:empty,
  ArrowUpRight:empty,ArrowLeft:empty,ArrowRight:empty
 }
 const {NoteArchive,WorkNotes,AcceptanceExample}=Function(...Object.keys(context),
     components+'\nreturn {NoteArchive,WorkNotes,AcceptanceExample}')( ...Object.values(context))
 let nodes
 function visit(item){
  if(Array.isArray(item)){item.forEach(visit);return}
  if(!item?.props)return
  if(typeof item.type==='function')return visit(item.type(item.props))
  nodes.push({...item.props,tag:item.type})
  visit(item.props.children)
 }
 function render(component=NoteArchive){nodes=[];visit(component());steps++}
 const cards=()=>nodes.filter(n=>n.className==='wn-card').map(n=>n.href)
 const input=()=>nodes.find(n=>n.id==='notes-search')
 const type=q=>{input().onChange({target:{value:q}});render()}
 const topic=id=>{nodes.find(n=>n['data-topic']===id).onClick();render()}
 const all=catalog.notes(en)
 const prd=archive+'prd/',wire=archive+'wire-stunts/'
 const interviews=archive+'interviews/',schedule=archive+'schedule/'
 assert.equal(catalog.noteTopics.length,5)
 assert.equal(catalog.topicLabel('research',en),en?'User research':'使用者研究')
 assert.deepEqual(all.map(note=>note.id),['interviews','schedule','prd','wire','summer','campaign','ai'])
 render(WorkNotes)
 assert.deepEqual(cards(),all.slice(0,3).map(note=>note.path))
 assert(nodes.some(n=>n.href===archive))
 render()
 assert.equal(input().type,'search')
 assert.deepEqual(cards(),all.map(note=>note.path))
 for(const note of all){
  for(const value of [note.title,note.blurb.slice(0,12),note.summary]){
    type(value)
    assert.deepEqual(cards(),[note.path],value)
  }
 }
 type('')
 for(const kind of catalog.noteTopics){
  topic(kind)
  assert.deepEqual(cards(),all.filter(note=>note.topic===kind).map(note=>note.path))
 }
 topic('')
 type('  wIrE   StUnTs  ')
 assert.deepEqual(cards(),[wire])
 topic('planning')
 assert.equal(cards().length,0)
 assert(nodes.some(n=>n.className==='wn-empty'))
 nodes.find(n=>n.className==='wn-reset').onClick()
 render()
 assert.equal(focusCount,1)
 assert.equal(hash,'')
 assert.equal(cards().length,7)
 type('誘導性')
 assert.deepEqual(cards(),[interviews])
 topic('research')
 assert.deepEqual(cards(),[interviews])
 type('pMp')
 assert.equal(cards().length,0)
 topic('project')
 assert.deepEqual(cards(),[schedule])
 type('')
 assert.deepEqual(cards(),[schedule,archive+'campaign/'])
 topic('')
 type('履歷')
 assert(cards().includes(prd))
 topic('planning')
 type('PRD')
 assert.equal(hash,'#topic=planning&q=PRD')
 assert.deepEqual(cards(),[prd])
 cleanup()
 assert.equal(listeners.size,0)
 mounted=false;state=undefined
 render();render()
 assert.equal(input().value,'PRD')
 assert.deepEqual(cards(),[prd])
 if(offline)root.dataset.noteHash='#topic=unknown&q=Wire+Stunts'
 else location.hash='#topic=unknown&q=Wire+Stunts'
 listeners.get('pageshow')()
 render()
 assert.deepEqual(cards(),[wire])
 cleanup()
 state=undefined
 render(AcceptanceExample)
 for(const index of [1,0]){
  nodes.filter(n=>n.tag==='button')[index].onClick()
  render(AcceptanceExample)
  const text=(en?['Product Manager','Project Manager']:['產品經理','專案經理'])[index]
  assert.deepEqual(nodes.filter(n=>n.tag==='dd').map(n=>n.children),[text,text])
 }
}
console.log('PASS notes •',steps,'isolated renders, both languages, URL and offline state, titles, summaries, filters, reset, history and PRD actions')
