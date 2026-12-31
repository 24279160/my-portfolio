import assert from 'node:assert/strict'
import {camera,advance,mount} from '../src/checkpoint-engine.js'

// Check world-space joints, portrait framing and prop timing at common view sizes.
const resting=(i,action='talk',target='A')=>({action,target:i===0?target:'B',started:100})
const plan={people:[resting(0),resting(1)],target:'A',selected:0,scene:0,vehicles:1,weather:0,time:1,aids:Array(8).fill(false)}
const inspection={...plan,people:[resting(0,'id'),resting(1)]}
assert.equal(advance(inspection,240).models[0].inspect,0)
assert(advance(inspection,1080).models[0].inspect>.9)
assert.equal(advance(inspection,1080).models[0].extract,0)
assert(advance(inspection,1700).models[0].extract>0)
assert(advance(inspection,2140).models[0].show<1)
assert.equal(advance(inspection,2690).models[0].show,1)
assert.equal(advance(inspection,2690).agents[0].reach,1)
const transition={...plan,people:[{...resting(0,'calm'),prev:{action:'yell',t:2.9}},resting(1)]}
assert(advance(transition,105).models[0].shout>.99)
assert.equal(advance(transition,950).models[0].shout,0)
const trio=advance({...plan,people:[0,1,2].map(i=>resting(i,'id'))},2680)
assert(trio.mesh.data().length<=2700000)
assert(trio.mesh.data().some((v,i)=>i%9===6&&v===-2),'textured character surfaces must be present')
let cameras=0
for(const action of ['talk','yell','refuse','id','calm','leave','threat']){
 for(const target of 'ABCD')for(const selected of [0,1]){
  const check={...plan,selected,target,people:[0,1].map(i=>({...resting(i),target:i===selected?target:'D',action:i===selected?action:'talk'}))}
  const {models,agents}=advance(check,2850)
  const m=models[selected]
  for(const [w,h] of [[286,164],[390,226],[618,337],[1132,460]]){
   const wide=camera(target,models,agents,w,h,null,false)
   const close=camera(target,models,agents,w,h,null,true)
   assert.equal(close.focus.m.id,selected)
   assert(close.focal>=wide.focal)
   for(const cam of [wide,close]){
    const crown=[m.loc[0],m.loc[1]-.09,m.eyeHeight+.151]
    const [x,y,d]=cam.project(crown)
    assert(d>.36&&x>w*.21&&x<w*.79&&y>0&&y<h*.7,[action,target,selected,w,h,x,y,d].join(','))
    cameras++
   }
  }
 }
}
console.log('PASS XR V29 · '+cameras+' projected camera checks · pose transitions, ID, motion reduction')

// Validate actual WebGL draw order, geometry, texture bindings & disposal without a browser.
// Native-GPU image inspection is separate from this API-level test.
const noop=()=>{},pen=new Proxy({measureText:()=>({width:36})},{get:(o,k)=>o[k]||noop})
let slot=0,current=null,fb=null,pass=0,actors=0
const live=new Set(),textures=new Map(),attached=new Map()
const make=()=>{const res={};live.add(res);return res}
const del=arg=>{assert(live.delete(arg))}
const calls=[]
const gl=new Proxy({
 createProgram:make,createShader:make,createBuffer:make,createTexture:make,createFramebuffer:make,createRenderbuffer:make,
 deleteProgram:del,deleteShader:del,deleteBuffer:del,deleteTexture:del,deleteFramebuffer:del,deleteRenderbuffer:del,
 getShaderParameter:()=>true,getProgramParameter:()=>true,checkFramebufferStatus:()=>1,FRAMEBUFFER_COMPLETE:1,
 getUniformLocation:(_,key)=>key,getAttribLocation:(_,key)=>key,
 TEXTURE0:10,activeTexture:u=>{slot=u-10},bindTexture:(_,tex)=>textures.set(slot,tex),
 bindFramebuffer:(_,f)=>{fb=f},framebufferTexture2D:(_,a,b,tex)=>attached.set(fb,tex),
 bindBuffer:(_,buf)=>{current=buf},bufferData:(_,data)=>{
  assert(data.every(Number.isFinite))
  assert.equal(data.length%27,0)
  current.n=data.length/9
 },
 uniform1f:(key,v)=>{assert(Number.isFinite(v));if(key==='pass')pass=v;if(key==='actors')actors=v},
 drawArrays:(_,offset,n)=>{
  assert.equal(n,current.n)
  assert(n>0&&n<300000)
  if(fb)assert(!Array.from(textures.values()).includes(attached.get(fb)),'framebuffer feedback')
  calls.push([pass,actors,n])
 }
},{get:(obj,k)=>obj[k]??noop})
globalThis.document={createElement:()=>({getContext:()=>pen})}
globalThis.window={devicePixelRatio:2}
const surface={getContext:()=>gl,clientWidth:338,clientHeight:184,isConnected:true}
const app=mount(surface,{getContext:()=>pen})
for(const scene of [0,1])for(const vehicles of [0,1,2])for(const weather of [0,1,2]){
 const sim={...plan,people:[resting(0,'id'),resting(1),resting(2)],scene,vehicles,time:weather,weather,lesson:vehicles>1?'traffic':'check'}
 for(const view of ['A','overview']){
  calls.length=0
  app.draw({sim,view,trainee:view==='A'},3000,null,true,false)
  assert.deepEqual(calls.filter(row=>row[1]===1).map(row=>row[0]),weather===2?[2,1,0]:[2,0])
  assert.equal(calls.length,(weather===2?3:2)*(vehicles===0?2:3))
 }
}
app.dispose()
assert.equal(live.size,0)
console.log('PASS XR V29 · 36 dual-view render requests · 2 streets, 3 lighting conditions, 0–2 cars, finite buffers, no texture feedback, cleanup')
