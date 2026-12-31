// Run with node scripts/test-field.mjs. Exercise the real React handlers in memory.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {transformWithOxc} from 'vite'
import React from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import * as icons from 'lucide-react'
import {fieldArticles} from '../src/fieldArticles.js'
import {notes} from '../src/noteCatalog.js'

const source=await readFile(new URL('../src/FieldFigure.jsx',import.meta.url),'utf8')
const jsx=source.slice(source.indexOf('function Figure(')).replace('export function FieldFigure','function FieldFigure')
const {code}=await transformWithOxc(jsx,'FieldFigure.jsx',{jsx:{runtime:'classic'}})
let late,blob,link,cleanup,clicks=0
const context={
 React,createElement:React.createElement,NoteFigure:'figure',
 ...Object.fromEntries(source.match(/import \{(.+?)\} from 'lucide-react'/)[1].split(',').map(s=>[s.trim(),icons[s.trim()]])),
 useState:initial=>[late??=initial,value=>{late=value}],
 URL:{createObjectURL:b=>{blob=b;return 'blob:plan'},revokeObjectURL:url=>{assert.equal(url,'blob:plan');blob=null}},
 setTimeout:fn=>{cleanup=fn},
 document:{
  createElement(tag){
   assert.equal(tag,'a')
   return {click(){assert(this.attached);clicks++},remove(){this.attached=false}}
  },
  body:{appendChild(a){link=a;a.attached=true}}
 }
}
const {FieldFigure,Gantt}=Function(...Object.keys(context),code+'\nreturn {FieldFigure,Gantt}')(...Object.values(context))
// The English version has fewer paragraphs. A figure's identity must not depend on its position.
const work=await readFile(new URL('../src/WorkNotes.jsx',import.meta.url),'utf8')
const fragment=work.slice(work.indexOf('function ArticleText('),work.indexOf('export function InterviewNote('))
const articleCode=await transformWithOxc(fragment,'WorkNotes.jsx',{jsx:{runtime:'classic'}})
const ArticleText=Function('React','FieldFigure','Paragraph','ArticleFigure','ArrowUpRight',
 articleCode.code+'\nreturn ArticleText')(React,FieldFigure,'p','figure',icons.ArrowUpRight)
function figureKeys(en){
 const keys={}
 function visit(node){
  if(Array.isArray(node))return node.forEach(visit)
  if(!node?.props)return
  if(node.type===FieldFigure)keys[node.props.id]=node.key
  visit(node.props.children)
 }
 for(const note of notes(en).filter(n=>Object.hasOwn(fieldArticles,n.id)))visit(ArticleText({note,en}))
 return keys
}
assert.equal(Object.keys(figureKeys(false)).length,13)
assert.deepEqual(figureKeys(false),figureKeys(true),'Changing language should preserve figure state')
let figures=0
for(const en of [false,true]){
 const t=(zh,eng)=>en?eng:zh
 for(const article of Object.values(fieldArticles)){
  const ids=article.content[+en].flat().filter(p=>p.startsWith('@')).map(p=>p.slice(1))
  assert.equal(new Set(ids).size,ids.length)
  for(const id of ids){
   const markup=renderToStaticMarkup(React.createElement(FieldFigure,{id,en}))
   assert(markup.includes('data-figure="'+id+'"'))
   if(en)assert(!/[\u4e00-\u9fff]/.test(markup),id+' untranslated')
   if(id==='neutral')assert(markup.includes(t('並非當時的訪談逐字稿','not a transcript')))
   if(id==='row')assert(markup.includes(t('用週次示意','Weeks are illustrative')))
   if(id==='gantt')assert(markup.includes(t('欄寬不代表實際工期','sequence only, not duration')))
   if(id==='review')assert(markup.includes(t('示範審稿方式','Review example')))
   figures++
  }
 }
}
assert.equal(figures,26)
const snapshots=new Map()
for(const [en,delayed] of [[false,false],[false,true],[true,true],[true,false],[false,false]]){
 const t=(zh,eng)=>en?eng:zh
 const render=()=>Gantt({t}).props.children
 const choice=render().find(el=>el.props.className==='fn-switch').props.children
 assert.deepEqual(choice.map(b=>b.props.children),en?['Planned batches','Simulate a delay']:['分批交付','模擬第二批延後'])
 if(late!==delayed)choice[+delayed].props.onClick()
 const children=render()
 const get=name=>children.find(el=>el.props.className===name)
 assert.deepEqual(get('fn-switch').props.children.map(b=>b.props['aria-pressed']),[!delayed,delayed])
 const status=children.find(el=>el.props.role==='status')
 assert(renderToStaticMarkup(status).includes(delayed?t('驗收日','QA date'):t('第 1 週','week 1')))
 const [head,rows]=get('fn-gantt').props.children
 const periods=head.props.children[1].map(p=>p.props.children)
 assert.deepEqual(periods,en?['Week 1','Week 2','Integration','QA']:['第 1 週','第 2 週','後續整合','驗收'])
 assert.equal(rows.length,8)
 const button=get('fn-export')
 assert.equal(button.props.type,'button')
 assert(renderToStaticMarkup(button).includes(t('下載這份排程範例','Download this schedule')))
 button.props.onClick()
 assert.equal(link.download,delayed?'PMP-adjusted-example.csv':'PMP-example.csv')
 assert.equal(link.href,'blob:plan')
 assert.equal(link.target,'_blank')
 assert.equal(link.rel,'noopener noreferrer')
 assert.equal(link.attached,false)
 assert.equal(blob.type,'text/csv;charset=utf-8')
 const bytes=Buffer.from(await blob.arrayBuffer())
 assert.equal(bytes.subarray(0,3).toString('hex'),'efbbbf')
 const [labels,...tasks]=bytes.subarray(3).toString().split('\r\n').map(line=>{
  assert.match(line,/^"(?:[^"]|"")*"(?:,"(?:[^"]|"")*"){8}$/)
  return line.slice(1,-1).split('","').map(v=>v.replaceAll('""','"'))
 })
 assert.deepEqual(labels,en?['Task','Owner','Dependency','Definition of done','Start','End','Notes','Estimated hours','Delivery date']:['工作項目','負責角色','開始條件','完成條件','開始階段','結束階段','備註','預估工時（待填）','實際交付日（待填）'])
 assert.equal(tasks.length,8)
 const spans=[[1,1],[1,1],[1,1],[2,delayed?3:2],delayed?[3,3]:[2,2],[1,2],[2,3],[4,4]]
 for(const [i,task] of tasks.entries()){
  const [start,end]=spans[i]
  const [name,cells]=rows[i].props.children
  const bar=cells.find(c=>c?.props.style)
  assert.equal(bar.props.style.gridColumn,(start+1)+' / '+(end+2))
  assert.equal(bar.props['aria-colspan'],end-start+1)
  assert.equal(task[0],name.props.children)
  assert(task.slice(0,7).every(Boolean))
  assert.deepEqual(task.slice(4,6),[periods[start-1],periods[end-1]])
  assert.deepEqual(task.slice(-2),['',''])
 }
 assert.equal(tasks[2][1],t('企劃、設計','Product, design'))
 assert.equal(tasks[3][6],delayed?t('調整','Rescheduled'):t('設計','Design'))
 assert.equal(tasks[6][6],delayed?t('先交首批，第二批待排','First batch only, second to be scheduled'):t('前端','Front end'))
 assert.equal(tasks[7][6],delayed?t('待確認','TBC'):t('審核／驗收','Review / QA'))
 const key=en+'-'+delayed
 if(snapshots.has(key))assert.deepEqual(bytes,snapshots.get(key),'Returning to the original plan restores its CSV')
 snapshots.set(key,bytes)
 cleanup()
 assert.equal(blob,null)
}
assert.equal(clicks,5)
console.log('PASS',figures,'localized figures, schedule switch and reset, demo labels and',clicks,'in-memory CSV downloads checked against Gantt rows')
