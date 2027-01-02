import assert from 'node:assert/strict'
import React from 'react'
import * as icons from 'lucide-react'
import {readFileSync} from 'node:fs'
import {transformWithOxc} from 'vite'
const {code}=await transformWithOxc(readFileSync('src/ActorTour.jsx','utf8'),'src/ActorTour.jsx',{jsx:{runtime:'classic'}})
const source=code.replace(/import .*?from "react";/,'').replace(/import (.*?) from "lucide-react";/,'const $1=icons;')
 .replace(/import sheet.*?;/,"const sheet=''").replace('export default function ActorTour','function ActorTour')
const movie=readFileSync('public/media/actor-guide.mp4')
assert(movie.includes(Buffer.from('vide'))&&!movie.includes(Buffer.from('soun')))
assert(movie.indexOf('moov')<movie.indexOf('mdat') && movie.includes('avc1'))
for(const guide of [false,true])for(const en of [false,true]){
 const states=[],refs=[]
 let ix,j,nodes
 const state=v=>{
   const k=ix++
   if(!(k in states))states[k]=v
   return [states[k],val=>states[k]=typeof val==='function'?val(states[k]):val]
 }
 const mock={currentTime:0,paused:true,pause(){this.paused=true},play(){this.paused=false}}
 function track(initial){
   const k=j++
   return refs[k]??={current:k===0?mock:initial}
 }
 const Tour=new Function('React','icons','useState','useRef',source+'\nreturn ActorTour')(React,icons,state,track)
 function visit(el){
   if(Array.isArray(el))return el.forEach(visit)
   if(!el?.props)return
   if(typeof el.type==='function')return visit(el.type(el.props))
   nodes.push(el.props)
   visit(el.props.children)
 }
 function render(){ix=0;j=0;nodes=[];visit(Tour({en,guide}))}
 function get(id){const hit=nodes.find(p=>p.id===id);assert(hit,id);return hit}
 function click(id){get(id).onClick({});render()}
 function tick(s){mock.currentTime=s;get('at-video').onTimeUpdate({currentTarget:mock});render()}
 function tip(){return nodes.find(p=>p.className==='at-description').children[1].props.children}
 render()
 assert(get('at-video').playsInline&&get('at-video').muted)
 const cues=new Set()
 for(const [i,start] of [0,6,14].entries()){
    click('at-step-'+i)
    assert.equal(mock.currentTime,start);assert(!mock.paused)
    assert(get('at-step-'+i)['aria-pressed'])
    for(const second of [[0,4],[6,10,12],[14,17,20]][i]){
      tick(second);cues.add(tip())
      const frame=nodes.find(p=>p.className==='at-marker').style
      assert(parseFloat(frame.left)+parseFloat(frame.width)<=100)
      assert(parseFloat(frame.top)+parseFloat(frame.height)<=100)
    }
    tick([6,14,22][i])
    assert(mock.paused&&get('at-step-'+i)['aria-pressed'])
 }
 assert.equal(cues.size,8)
 for(let i=0;i<3;i++){
   const id='at-route-'+i
   if(guide){click(id);assert(get(id)['aria-pressed']);click(id);assert(!get(id)['aria-pressed'])}
   else assert.equal(get(id).href,['#search','#annotation','#theme'][i])
   get(id).onPointerEnter({pointerType:'mouse'});render()
   assert(get(id)['data-active'])
   assert(nodes.some(p=>p.className==='at-overlay'))
   get('at-guide').onKeyDown({key:'Escape'});render()
   assert(!nodes.some(p=>p.className==='at-overlay'))
 }
 get('at-scrub').onChange({target:{value:'11'}});render()
 assert.equal(mock.currentTime,11);assert(get('at-step-1')['aria-pressed'])
 click('at-pack');assert.equal(mock.currentTime,12.4);assert(mock.paused)
 click('at-marks');assert(!nodes.some(p=>p.className==='at-marker'))
 click('at-marks');assert(nodes.some(p=>p.className==='at-marker'))
 click('at-play');assert(!mock.paused)
 get('at-video').onPlay();render();click('at-play');assert(mock.paused)
 get('at-video').onError();render();assert(get('at-step-1').disabled)
 assert(nodes.some(p=>p.src==='/images/actorcore.jpg'))
}
console.log('PASS Store recording, silent MP4, three independent chapters, 8 cues, 3 entry points, pack still, timeline and fallback in both languages and layouts')
