import {strict as assert} from 'node:assert'
import {subjects,officersAt,camera,decorate,advance,cadence} from '../src/checkpoint-engine.js'
const sim={people:[{action:'yell',target:'A',started:100},{action:'threat',target:'B',started:600}],target:'B',aids:[false,false,false,false,false,true,false,true],weather:0}
const now=2400, models=subjects(sim,now),agents=officersAt(models,now)
assert.equal(agents[0].m.id,0)
assert.equal(agents[1].m.id,1)
assert(agents[0].m.shout && agents[1].m.danger)
assert(agents[0].gesture(1)[2]>1.3)
assert(agents[1].loc[1]<-1.33)
for(const id of 'ABCD'){
 const cam=camera(id,models,agents,530,260,null,false)
 const segments=[]
 const ctx={beginPath(){},moveTo(x,y){segments.push([x,y])},lineTo(x,y){segments.push([x,y])},setLineDash(){},stroke(){}}
 decorate(ctx,cam,models,agents,sim,530,260,now,false,true)
 assert(segments.length>1&&segments.every(p=>p.every(Number.isFinite)))
 assert(segments.some(([x,y])=>x>=0&&x<=530&&y>=0&&y<=260),'Invisible boundary in '+id)
}
sim.people[1]={action:'leave',target:'B',started:100}
const running=subjects(sim,1000)[1]
sim.people[1]={...sim.people[1],frozen:true,pausedAt:1000}
assert.deepEqual(subjects(sim,7000)[1].loc,running.loc)
sim.people[1]={...sim.people[1],frozen:false,started:6100,pausedAt:null}
assert.deepEqual(subjects(sim,7000)[1].loc,running.loc)
assert(subjects(sim,7800)[1].loc[1]>running.loc[1])

for(const id of 'ABCD')for(const i of [0,1]){
 const people=[0,1].map(j=>i===j?{action:'leave',started:1,target:id}:{action:'talk',started:0,target:'B'})
 for(const stamp of [900,1700,2700,4200]){
  const runners=subjects({people},stamp)
  const eye=officersAt(runners,stamp).find(o=>o.id===id).loc
  const [x,y]=runners[i].loc,[x2,y2]=runners[1-i].loc
  const dx=eye[0]+(x-eye[0])*(y2-eye[1])/(y-eye[1])-x2
  if(y>y2)assert(Math.abs(dx)>.31, [id,i,stamp,dx].join(' '))
 }
}
console.log('PASS XR geometry · independent tasks, gestures, 4 POV boundaries, pause, resume and sightlines')


// Untouched actors and observers keep breathing while the viewport is
// visible. Test actual mesh positions, not just animation coefficients.
const idle={people:['A','B'].map(target=>({action:'talk',target,started:0})),target:'A',weather:0}
const world=advance(idle,100)
const initial=[...world.models,...world.agents]
const feet=mesh=>{
 const out=[]
 for(let n=0;n<mesh.length;n+=9)if(mesh[n+2]<.06)out.push(mesh[n],mesh[n+1],mesh[n+2])
 return out
}
const base=world.mesh.data().slice()
const contact=feet(base)
assert(contact.length>0)
assert.equal(advance(idle,100),world,'Both cameras must use the same world tick')
assert.equal(advance(idle,100).models[0],initial[0],'Reused mesh must not recompute between cameras')
const phases=new Set()
for(const m of initial)phases.add(m.rest.chest.toFixed(5))
assert.equal(phases.size,6,'Independent breath phases')
const samples=[]
for(const t of [314,886,1542,2640,3800,5034]){
 const next=advance(idle,t)
 assert.deepEqual(feet(next.mesh.data()),contact,'Idle pose must never move the boots')
 samples.push([...next.models,...next.agents])
}
for(const i of initial.keys()){
 const span=k=>{
  const values=samples.map(frame=>frame[i].rest[k])
  return Math.max(...values)-Math.min(...values)
 }
 assert(span('chest')>.01&&span('sway')>.008&&span('glance')>.034&&span('hand')>.007,'Visible resting motion '+i)
}
const paused={...idle,people:idle.people.map((p,i)=>i===0?{...p,frozen:true,pausedAt:234}:p)}
assert.deepEqual(subjects(paused,414)[0].rest,subjects(paused,4236)[0].rest,'Individual pause')
assert.notDeepEqual(subjects(paused,414)[1].rest,subjects(paused,4236)[1].rest)
const still=advance(idle,123,true).mesh.data().slice()
assert.deepEqual(advance(idle,1830,true).mesh.data(),still,'Reduced idle motion')
assert(cadence(idle,123)>0&&cadence(idle,123)<=20)
assert.equal(cadence(idle,123,true),0)
assert.equal(cadence({...idle,ended:true},123),0)
assert.equal(cadence({...idle,people:idle.people.map(p=>({...p,frozen:true}))},123),0)
assert(cadence(sim,1800,true)>0)
assert.equal(cadence(sim,12500,true),0)
assert.equal(cadence({...sim,duration:5000,startTime:22},5022),0)
for(const action of ['talk','id','finish','refuse','yell','calm','leave','threat','stop','reset']){
 const input={...idle,people:idle.people.map(p=>({...p,action,started:100}))}
 for(const time of [250,950,2400,4800]){
  const mesh=advance(input,time).mesh.data()
  assert.equal(mesh.length%27,0)
  assert(mesh.length<=2700000,'Keep the mesh within the allocated buffer for '+action)
  assert(mesh.every(Number.isFinite),'Invalid geometry in '+action)
 }
}
console.log('PASS XR idle · 6 independent poses, grounded boots, shared camera frame, reduced motion and all action buffers')
