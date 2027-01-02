// Run the real handlers in a minimal hook harness. No browser-layout claim.
import assert from 'node:assert/strict'
import {readFile,rm} from 'node:fs/promises'
import {resolve} from 'node:path'
import {build} from 'vite'
const image=await readFile('public/images/JobAudience.png')
const edge=image.readUInt32BE(16)
assert(edge>=1024&&edge===image.readUInt32BE(20)&&edge%2===0)
const outDir='.check-audience'
const hooks=[
  'let active=null,clear,effect',
  'export const useState=()=>[active,v=>{active=v}]',
  'export const useRef=()=>({current:{contains:el=>!!el}})',
  'export function useEffect(fn){effect=fn}',
  'export function flush(){clear?.();clear=effect()}'
].join('\n')
await build({logLevel:'error',publicDir:false,plugins:[{
  name:'audience-events',enforce:'pre',
  resolveId(id){if(id==='virtual:hooks')return '\0hooks'},
  load(id){if(id==='\0hooks')return hooks},
  transform(src,id){
    if(id===resolve('src/render.jsx'))return "export {JobAudienceTable} from './JobAudience.jsx';export {flush} from 'virtual:hooks'"
    if(id===resolve('src/JobAudience.jsx'))return src.replace("from 'react'","from 'virtual:hooks'")
  }
}],build:{ssr:'src/render.jsx',outDir,emptyOutDir:true,rollupOptions:{output:{entryFileNames:'handlers.mjs'}}}})
try{
 const {JobAudienceTable,flush}=await import('../'+outDir+'/handlers.mjs')
 const events=new Map()
 const channel={
   addEventListener:(event,fn)=>events.set(event,fn),
   removeEventListener:(event,fn)=>{if(events.get(event)===fn)events.delete(event)}
 }
 globalThis.document=channel
 globalThis.window={...channel,innerHeight:720}
 for(const en of [false,true]){
   let all=[],content=''
   const visit=node=>{
     if(Array.isArray(node))return node.forEach(visit)
     if(typeof node==='string')content+=node
     if(!node?.props)return
     all.push(node.props);visit(node.props.children)
   }
   const render=()=>{
     all=[];content='';visit(JobAudienceTable({en}));flush()
     assert.equal(/[\u3400-\u9fff]/u.test(content),!en)
     assert.equal(all.filter(p=>p.src==='/images/JobAudience.png').length,4)
     assert.equal(all.filter(p=>p.scope==='row').length,3)
     assert(all.filter(p=>p.role==='tooltip'&&!p.hidden).length<=1)
   }
   render()
   const get=id=>all.find(p=>p.id===id)
   const target={matches:()=>true,getBoundingClientRect:()=>({top:94,bottom:146}),querySelector:()=>({matches:()=>false})}
   const fire=(el,event,kind='mouse')=>{el[event]({currentTarget:target,pointerType:kind});render()}
   const global=(id,event)=>{events.get(id)(event);render()}
   const closed=()=>{
     assert(!all.some(p=>p['aria-expanded']||p['data-reading']))
     assert.equal(events.size,0)
   }
   const id=i=>'job-person-'+i
   closed()
   for(let i=0;i<4;i++){
     const button=()=>get(id(i)),tip=()=>get(id(i)+'-bubble')
     const parent=()=>all.find(p=>p['data-index']===i)
     const open=()=>{
       assert.equal(button()['aria-controls'],tip().id)
       assert(button()['aria-expanded']&&!tip().hidden)
       assert(all.filter(p=>p.scope==='row').length===3)
       assert.deepEqual(all.filter(p=>'data-reading' in p).map(p=>p['data-reading']),[i===0,i===1,i>=2])
     }
     fire(button(),'onPointerEnter');open();assert(tip()['data-below'])
     fire(parent(),'onPointerLeave');closed()
     fire(button(),'onFocus');open();global('keydown',{key:'Escape'});closed()
     fire(button(),'onPointerEnter','touch');closed()
     fire(button(),'onClick','touch');open();fire(parent(),'onPointerLeave');open()
     fire(get(id((i+1)%4)),'onPointerEnter');open()
     fire(button(),'onClick');closed()
     fire(button(),'onClick');global('pointerdown',{target:{closest:()=>null}});closed()
     fire(button(),'onFocus');fire(button(),'onBlur');closed()
   }
 }
 console.log('PASS 1111 / four audience profiles, hover, focus, pin, tap, Escape, outside press, row highlighting, ZH + EN')
}finally{await rm(outDir,{recursive:true,force:true})}

