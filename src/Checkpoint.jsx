import {useRef,useEffect,useState} from 'react'
import {useEnglish} from './language.js'
import {mount} from './checkpoint-engine.js'
const layer={position:'absolute',inset:0,width:'100%',height:'100%',display:'block'}
export default function Checkpoint({sim,view,trainee}){
 const en=useEnglish(),ref=useRef(null),scene=useRef(null),hud=useRef(null),render=useRef(null)
 const [lost,setLost]=useState(false)
 useEffect(()=>{
  let frame,visible=false,state,dirty=true,drag=null,dead=false
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)')
  const target=ref.current,canvas=scene.current,overlay=hud.current
  const orbit={yaw:-.31,alt:.455,dist:8.2}
  let engine
  function init(){
   try{engine=mount(canvas,overlay)}catch{engine=null}
   setLost(!engine);activate()
  }
  function update(now){
   if(dead||!visible||document.hidden)return
   const moving=state&&engine&&engine.draw(state,now,orbit,dirty,reduced.matches)
   dirty=false
   if(moving)frame=requestAnimationFrame(update)
  }
  function activate(){cancelAnimationFrame(frame);dirty=true;frame=requestAnimationFrame(update)}
  const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting;activate()})
  observer.observe(target)
  const size=new ResizeObserver(activate)
  size.observe(target)
  function start(e){
   if(state?.view!=='free')return
   drag=[e.clientX,e.clientY,orbit.yaw,orbit.alt]
   target.setPointerCapture(e.pointerId)
  }
  function move(e){
   if(!drag)return
   orbit.yaw=drag[2]-(e.clientX-drag[0])*.009
   orbit.alt=Math.min(1.47,Math.max(.04,drag[3]+(e.clientY-drag[1])*.008));activate()
  }
  function end(){drag=null}
  function zoom(e){
   if(state?.view!=='free')return
   e.preventDefault();orbit.dist=Math.min(16,Math.max(3.2,orbit.dist+e.deltaY*.015));activate()
  }
  function key(e){
   if(state?.view!=='free')return
   if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-','='].includes(e.key))return
   e.preventDefault()
   if(e.key==='ArrowLeft')orbit.yaw-=.14
   if(e.key==='ArrowRight')orbit.yaw+=.14
   if(e.key==='ArrowUp')orbit.alt=Math.min(1.47,orbit.alt+.105)
   if(e.key==='ArrowDown')orbit.alt=Math.max(.04,orbit.alt-.105)
   if(e.key==='+'||e.key==='=')orbit.dist=Math.max(3.2,orbit.dist-.5)
   if(e.key==='-')orbit.dist=Math.min(16,orbit.dist+.5)
   activate()
  }
  const lostContext=e=>{e.preventDefault();engine=null;setLost(true)}
  init()
  const events=[[reduced,'change',activate],[canvas,'webglcontextlost',lostContext],[canvas,'webglcontextrestored',init],[target,'pointerdown',start],[target,'pointermove',move],[target,'pointerup',end],[target,'pointercancel',end],[target,'keydown',key],[target,'wheel',zoom],[document,'visibilitychange',activate]]
  for(const [el,name,handler] of events)el.addEventListener(name,handler,{passive:false})
  render.current=next=>{state=next;activate()}
  return ()=>{dead=true;observer.disconnect();size.disconnect();cancelAnimationFrame(frame);engine?.dispose();for(const [el,name,handler] of events)el.removeEventListener(name,handler)}
 },[])
 useEffect(()=>{render.current?.({sim,view,en,trainee})},[sim,view,en,trainee])
 const free=view==='free'
 return <div ref={ref} tabIndex={free?0:undefined} role="img" aria-label={free?(en?'Drag to orbit, scroll to zoom':'拖曳旋轉，滾輪縮放'):(en?'3D training view':'3D 演練畫面')} style={{...layer,overflow:'hidden',cursor:free?'grab':undefined,touchAction:free?'none':'auto'}}>
 <canvas ref={scene} style={layer}/><canvas ref={hud} style={{...layer,pointerEvents:'none'}}/>
 {lost&&<div style={{...layer,display:'grid',placeItems:'center',color:'#fff',background:'#193044',padding:'15%'}}>{en?'Enable WebGL in your browser to view the 3D scene.':'請以支援 WebGL 的瀏覽器開啟這段 3D 演練。'}</div>}
 </div>
}

