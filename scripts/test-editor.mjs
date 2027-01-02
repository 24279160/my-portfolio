// Check wizard and panel state against the same JSX that ships in the single-file guide.
import {transformWithOxc} from 'vite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import React from 'react'
import * as icons from 'lucide-react'
const {code}=await transformWithOxc(readFileSync('src/OfferEditor.jsx','utf8'),'src/OfferEditor.jsx',{jsx:{runtime:'classic'}})
const source=code.replace(/import .*?from "react";/,'').replace(/import (.*?) from "lucide-react";/,'const $1=icons;')
 .replace(/import sheet.*?;/,"const sheet=''").replace("export default function OfferEditor","function OfferEditor")
for(const en of [false,true]){
  const states=[],refs=[],frames=[]
  let cursor,index,nodes,focused
  function state(value){
    const i=cursor++
    if(!(i in states))states[i]=value
    return [states[i],next=>{states[i]=typeof next==='function'?next(states[i]):next}]
  }
  const mock={
    getBoundingClientRect:()=>({top:160,bottom:200}),scrollIntoView(){},querySelectorAll:()=>[],
    querySelector:selector=>{
      if(selector.startsWith('[data-o9'))return null
      return {offsetTop:72,getBoundingClientRect:()=>({top:165,bottom:215}),focus:()=>{focused=selector}}
    }
  }
  const ref=init=>refs[index++]??={current:init??{...mock}}
  const Editor=new Function('React','icons','useRef','useState','requestAnimationFrame','window',source+'\nreturn OfferEditor')(
    React,icons,ref,state,fn=>frames.push(fn),{innerHeight:700})
  function visit(el){
    if(Array.isArray(el))return el.forEach(visit)
    if(!el?.props)return
    if(typeof el.type==='function')return visit(el.type(el.props))
    nodes.push(el.props)
    visit(el.props.children)
  }
  function render(){
    nodes=[]
    cursor=index=0
    visit(Editor({en}))
    while(frames.length)frames.shift()()
    const ids=nodes.map(n=>n.id).filter(Boolean)
    assert.equal(new Set(ids).size,ids.length)
    assert.equal(nodes.filter(n=>n.id?.startsWith('oe-step-')&&n['aria-pressed']).length,1)
    for(const n of nodes.filter(n=>n.id?.startsWith('oe-group-'))){
      assert.equal(typeof n['aria-expanded'],'boolean')
      assert.equal(get(n['aria-controls']).hidden,!n['aria-expanded'])
    }
  }
  function get(id){return nodes.find(n=>n.id===id)}
  function click(id){get(id).onClick();render()}
  function select(value){get('oe-select').onChange({target:{value}});render()}
  function set(name,value){nodes.find(n=>n.name===name).onChange({target:{value}});render()}
  function stage(i){assert.equal(get('oe-step-'+i)['aria-pressed'],true)}
  const isOpen=name=>get('oe-group-'+name)?.['aria-expanded']
  render()
  stage(0)
  assert.equal(get('oe-step-1').children.at(-1),en?'Edit content':'編輯內容')
  for(const key of ['slot','text','art','buttons']){
    const open=isOpen(key)
    click('oe-group-'+key)
    assert.equal(isOpen(key),!open)
    click('oe-group-'+key)
    assert.equal(isOpen(key),open)
  }
  click('oe-step-0');stage(0)
  assert.equal(focused,'#oe-select')
  select('deals');stage(1)
  assert(isOpen('text')&&!get('oe-group-art')&&!get('oe-group-buttons'))
  select('quantity')
  assert(isOpen('art')&&!get('oe-group-buttons'))
  select('hero')
  for(const [key,value,group] of [['link','https://actorcore.reallusion.com','art'],['title','Demo','text'],['cta-0','Go','buttons'],['url-1','https://example.com/item','buttons']]){
    if(!isOpen(group))click('oe-group-'+group)
    set(key,'')
    select('deals')
    click('oe-step-2')
    stage(1)
    assert.equal(get('oe-select').value,'hero')
    assert(isOpen(group))
    assert.equal(focused,'[name="'+key+'"]')
    set(key,value)
  }
  click('oe-step-2');stage(2)
  assert(!get('oe-select')&&get('oe-back'))
  nodes.find(n=>n['aria-label']==='Demo · Go').onClick()
  render()
  assert(nodes.some(p=>p.href==='https://actorcore.reallusion.com/3d-actor'))
  click('oe-step-1');stage(1)
  assert.equal(nodes.find(n=>n.name==='title').value,'Demo')
  assert(isOpen('text'))
  click('oe-save');stage(2)
  click('oe-back');stage(1)
  click('oe-reset');stage(0)
  assert.notEqual(nodes.find(n=>n.name==='title').value,'Demo')
  assert(isOpen('slot')&&isOpen('art'))
}
console.log('PASS editor ZH + EN, four collapsible groups, context-specific fields, keyboard focus targets, three guide actions, four validation paths and preview links')
