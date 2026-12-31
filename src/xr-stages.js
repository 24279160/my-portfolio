// Fictional exercise. sim.step records the last group command. A character
// may be acting in a different stage and retains one choice for each column.
export const participants=['A','B','C','D']
export const phases=[
 ['初始接觸','Contact'],['情境一','Level 1'],['情境二','Level 2'],
 ['情境三','Level 3'],['情境四','Level 4'],['情境五','Level 5'],['狀況解除','Resolved']
]
export const choices=[
 ['talk','reset'],['id','talk'],['refuse','id'],['yell','refuse'],
 ['leave','calm'],['threat','stop'],['finish','reset']
]
const roles=[['駕駛人','Driver'],['同行者','Companion'],['路人','Passerby']]
const defaults={
 check:[
  ['talk','id','refuse','yell','calm','threat','finish'],
  ['reset','talk','id','refuse','calm','stop','reset'],
  ['reset','talk','refuse','refuse','calm','stop','reset']
 ],
 traffic:[
  ['talk','id','id','refuse','calm','stop','finish'],
  ['reset','talk','refuse','yell','calm','stop','reset'],
  ['reset','talk','id','refuse','calm','stop','reset']
 ]
}
export function initial({lesson='check',scene=0,vehicles=1,people=2,mode='manual'}={},now=0){
 const presets=defaults[lesson]||defaults.check
 const cast=roles.slice(0,Math.max(1,Math.min(3,people))).map((bio,i)=>{
  const saved=presets[i].slice()
  return {bio:i===0&&!vehicles?['行人','Pedestrian']:bio,hp:70,choices:saved,stage:0,action:saved[0],
   target:'A',started:0,frozen:false,pausedAt:null,pending:false}
 })
 const sim={lesson,scene,vehicles,mode,step:0,selected:0,target:'A',people:cast,
  log:[],scriptPaused:false,ended:false,time:1,weather:0,
  aids:[false,false,false,false,false,false,false,true]}
 return mode==='script'?play(sim,0,now):sim
}
function freeze(person,now){
 if(!person.frozen)return {...person,frozen:true,pausedAt:now}
 return {...person,frozen:false,pausedAt:null,
  started:person.started?person.started+Math.max(0,now-person.pausedAt):0}
}

// Play a single cell or the full column with a shared timestamp. A held
// character keeps the same pose until released, even across multiple skips.
function play(sim,stage,now,row=null,choice){
 const added=[]
 const people=sim.people.map((p,subject)=>{
  if(row!==null&&subject!==row)return p
  if(row===null&&p.frozen)return p.pending?p:{...p,pending:true}
  const action=choice??p.choices[stage],target=sim.target
  const prev={action:p.action,t:p.started?Math.max(0,((p.frozen?p.pausedAt:now)-p.started)/1000):2.5}
  const saved=p.choices[stage]===action?p.choices:p.choices.map((a,i)=>i===stage?action:a)
  added.push({action,target,subject,stage})
  return {...p,action,target,stage,choices:saved,prev,started:now,frozen:false,pausedAt:null,pending:false}
 })
 return {...sim,people,step:row===null?stage:sim.step,selected:row??sim.selected,log:sim.log.concat(added)}
}
const manual=s=>!s.ended&&s.mode==='manual'
const valid=(arr,index)=>Number.isInteger(index)&&index>=0&&index<arr.length
export function runStage(sim,index,now){
 if(!manual(sim)||!valid(choices,index))return sim
 return play(sim,index,now)
}
export function issue(sim,row,index,action,now){
 if(!manual(sim)||!valid(sim.people,row)||!valid(choices,index)||!choices[index].includes(action))return sim
 return play(sim,index,now,row,action)
}
export function toggleFreeze(sim,row,now){
 if(!manual(sim)||!valid(sim.people,row))return sim
 const actor=sim.people[row]
 if(actor.pending)return play(sim,sim.step,now,row)
 return {...sim,selected:row,people:sim.people.map((p,i)=>i===row?freeze(p,now):p)}
}
export function selectTarget(sim,id){
 if(sim.ended||!participants.includes(id)||id===sim.target)return sim
 return {...sim,target:id,people:sim.people.map(p=>({...p,target:id}))}
}
export function selectActor(sim,row){
 return sim.ended||!valid(sim.people,row)||sim.selected===row?sim:{...sim,selected:row}
}

// In script mode pause applies to the entire exercise. Takeover keeps
// the current pose, while starting a script replays the saved sequence.
export function changeMode(sim,mode,now){
 if(sim.ended||sim.mode===mode||!['manual','script'].includes(mode))return sim
 const people=sim.people.map(p=>p.frozen?freeze(p,now):p)
 const next={...sim,mode,people,scriptPaused:false}
 return mode==='script'?play(next,0,now):next
}
export function toggleScript(sim,now){
 if(sim.ended||sim.mode!=='script')return sim
 return {...sim,scriptPaused:!sim.scriptPaused,people:sim.people.map(p=>freeze(p,now))}
}
export function advance(sim,now){
 if(sim.ended||sim.mode!=='script'||sim.scriptPaused)return sim
 const next=sim.step+1
 return next<phases.length?play(sim,next,now):{...sim,ended:true}
}
