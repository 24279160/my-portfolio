import assert from 'node:assert/strict'
import {initial,participants,phases,choices,runStage,issue,toggleFreeze,selectTarget,
 selectActor,changeMode,advance,toggleScript} from '../src/xr-stages.js'
assert.equal(phases.length,7)
assert.equal(choices.length,7)
assert.equal(new Set(choices.flat()).size,10)
assert(choices.every(set=>set.length===2&&new Set(set).size===2))
assert.equal(initial().people.length,2)
assert.deepEqual(initial().people.map(p=>p.hp),[70,70])
function lock(state){
 if(state&&typeof state==='object'&&!Object.isFrozen(state)){
  Object.freeze(state)
  Object.values(state).forEach(lock)
 }
 return state
}
let now=100,count=0
const tick=()=>now+=100
for(const lesson of ['check','traffic'])for(const people of [1,2,3]){
 const settings={lesson,people,scene:people%2,vehicles:people-1}
 let s=lock(initial(settings))
 assert.equal(s.people.length,people)
 assert.equal(s.log.length,0)
 assert(s.people.every(p=>p.choices.every((a,i)=>choices[i].includes(a))))
 assert.equal(s.scene,settings.scene)
 assert.equal(s.vehicles,settings.vehicles)
 assert.equal(s.aids.length,8)
 assert.equal(s.aids[7],true)
 for(const id of participants){
  const prev=s
  s=lock(selectTarget(s,id))
  assert(s.people.every(p=>p.target===id))
  assert.equal(s.target,id)
  assert.equal(s.log,prev.log)
 }
 for(let row=0;row<people;row++){
  s=lock(selectActor(s,row))
  assert.equal(s.selected,row)
  for(const [stage,pair] of choices.entries())for(const action of pair){
   const old=s
   s=lock(issue(s,row,stage,action,tick()))
   assert.equal(s.selected,row)
   assert.equal(s.step,old.step)
   assert.equal(s.people[row].action,action)
   assert.equal(s.people[row].stage,stage)
   assert.equal(s.people[row].started,now)
   assert.deepEqual(s.log.at(-1),{action,subject:row,target:'D',stage})
   assert.deepEqual(s.people[row].choices,old.people[row].choices.map((a,i)=>i===stage?action:a))
   for(let i=0;i<people;i++)if(i!==row)assert.equal(s.people[i],old.people[i])
   count++
  }
 }
 for(const stage of [4,2,6,0,3,1,5,2]){
  const old=s
  s=lock(runStage(s,stage,tick()))
  assert.equal(s.step,stage)
  assert.equal(s.log.length,old.log.length+people)
  assert(s.people.every((p,i)=>p.started===now&&p.action===old.people[i].choices[stage]&&p.stage===stage))
 }
 const held=lock(toggleFreeze(s,0,tick()))
 const resume=lock(toggleFreeze(held,0,tick()))
 assert.equal(resume.people[0].started,s.people[0].started+100)
 let r=lock(runStage(held,3,tick()))
 r=lock(runStage(r,6,tick()))
 assert.equal(r.log.length,held.log.length+2*(people-1))
 assert.equal(r.people[0].action,s.people[0].action)
 assert.equal(r.people[0].pausedAt,held.people[0].pausedAt)
 assert(r.people[0].frozen)
 const joined=lock(toggleFreeze(r,0,tick()))
 assert.equal(joined.people[0].stage,6)
 assert.equal(joined.people[0].started,now)
 assert(!joined.people[0].frozen)
 assert.equal(joined.log.length,r.log.length+1)
 const override=lock(issue(r,0,1,'id',tick()))
 assert.equal(override.people[0].action,'id')
 assert(!override.people[0].frozen)
 assert.equal(override.step,6)
 // Switching to script clears individual holds and retains every saved cell.
 const replay=lock(changeMode(r,'script',tick()))
 assert(!replay.people.some(p=>p.frozen||p.pending))
 assert.equal(replay.step,0)
 assert.deepEqual(replay.people.map(p=>p.choices),r.people.map(p=>p.choices))
 assert.equal(replay.log.length,r.log.length+people)
 let script=lock(initial({...settings,mode:'script'},tick()))
 for(let i=0;i<phases.length;i++){
  assert.equal(script.step,i)
  assert(!script.ended)
  assert(script.people.every(p=>p.stage===i&&p.action===p.choices[i]))
  const paused=lock(toggleScript(script,tick()))
  assert(paused.scriptPaused&&paused.people.every(p=>p.frozen))
  assert.equal(advance(paused,tick()),paused)
  assert.equal(toggleFreeze(paused,0,tick()),paused)
  assert.equal(issue(paused,0,4,'leave',tick()),paused)
  const manual=lock(changeMode(paused,'manual',tick()))
  assert(!manual.scriptPaused&&!manual.people.some(p=>p.frozen))
  assert.equal(manual.log,paused.log)
  assert.equal(manual.step,i)
  assert.equal(advance(manual,tick()),manual)
  script=lock(toggleScript(paused,tick()))
  assert(script.people.every((p,i)=>!p.frozen&&p.started===paused.people[i].started+now-paused.people[i].pausedAt))
  script=lock(advance(script,tick()))
 }
 assert(script.ended)
 assert.equal(script.log.length,phases.length*people)
 assert.equal(changeMode(script,'manual',tick()),script)
 assert.equal(advance(script,tick()),script)
 assert.equal(selectTarget(script,'B'),script)
 assert.equal(issue(s,people,1,'id',tick()),s)
 assert.equal(issue(s,0,1,'threat',tick()),s)
 assert.equal(runStage(s,7,tick()),s)
}
console.log('PASS XR stages · '+count+' immediate commands · 7 saved columns, 2 lessons, 1–3 roles, holds, target, script timing, takeover, completion and immutable logs')
