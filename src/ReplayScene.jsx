import {useState} from 'react'
import Checkpoint from './Checkpoint.jsx'

export default function ReplayScene({action='talk',target='A',settings={}}){
 const [sim]=useState(()=>{
   const startTime=typeof performance==='undefined'?0:performance.now()
   const person=move=>({action:move,target,started:startTime,frozen:false,pausedAt:null})
   return {lesson:settings.lesson,scene:settings.scene,vehicles:settings.vehicles,replay:true,startTime,duration:5000,people:[person(action),{...person('talk'),started:0}],target,aids:Array(8).fill(false),time:0,weather:0,ended:false}
 })
 return <div style={{position:'relative',width:'100%',height:'100%'}}><Checkpoint sim={sim} view="review" trainee/></div>
}
