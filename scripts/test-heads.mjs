import {strict as assert} from 'node:assert'
import {readFile} from 'node:fs/promises'
import model from '../src/xr-heads.gltf.js'
import {facialSurface} from '../src/xr-faces.js'
import {initial,issue,runStage} from '../src/xr-stages.js'
import {advance,camera,decorate} from '../src/checkpoint-engine.js'
const img=await readFile('public'+model.images[0].uri)
assert.equal(img.readUInt32BE(16),1254)
assert.equal(img.readUInt32BE(20),1254)
assert.equal(model.meshes.length,4)
const stream=Buffer.from(model.buffers[0].uri.split(',')[1],'base64')
assert.equal(stream.length,model.buffers[0].byteLength)
for(const v of model.bufferViews)assert(v.byteOffset%4===0&&v.byteOffset+v.byteLength<=stream.length)
for(let i=0;i<8;i++){
 const mesh=facialSurface(i,0,0,false)
 assert(mesh.every(Number.isFinite))
 let depth=0
 for(let j=0;j<mesh.length;j+=9){
  depth=Math.max(depth,-mesh[j+1])
  assert.equal(mesh[j+6],-2)
  for(const q of [7,8])assert(mesh[j+q]>=0&&mesh[j+q]<=1)
  assert(Math.abs(Math.hypot(mesh[j+3],mesh[j+4],mesh[j+5])-1)<.001)
 }
 assert(depth>.12)
 for(const params of [[0,0,true],[2,0,false],[2,3,false]]){
  const next=facialSurface(i,...params)
  assert.equal(mesh.length,next.length)
  assert(!next.every((v,k)=>v===mesh[k]))
  for(let j=0;j<mesh.length;j+=9)assert(next[j+7]===mesh[j+7]&&next[j+8]===mesh[j+8])
 }
}
let count=0
for(const n of [1,2,3]){
 let state=initial({people:n})
 state=issue(state,0,1,'id',90)
 state=runStage(state,1,140)
 const {agents,models}=advance(state,3150)
 for(const [w,h] of [[280,138],[350,180],[490,245],[705,365]])for(const en of [true,false])for(const view of ['overview','top']){
  const cam=camera(view,models,agents,w,h)
  const texts=[]
  const ctx=new Proxy({measureText:t=>({width:t.length*8}),fillText:t=>texts.push(t)},{get:(o,k)=>o[k]||(()=>{})})
  decorate(ctx,cam,models,agents,state,w,h,3150,en,false)
  assert.equal(texts.filter(t=>t===(en?'HP 70':'血量 70')).length,n)
  count++
 }
}
console.log('PASS four glTF meshes, UVs, pose targets, eight roles, '+count+' health overlay checks')
