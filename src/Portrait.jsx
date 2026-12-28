import {useEffect,useRef} from 'react'
import {useEnglish} from './language.js'

// The hit surface stays still while its children travel at three different depths.
export default function Portrait(){
 const en=useEnglish(),root=useRef(null)
 const labels=en?['Product planning','UI/UX design','AI workflows','Multi-project PM','Scheduling','Releases']:
   ['產品規劃','UI／UX 設計','AI 協作','多案管理','排程協調','版本交付']
 useEffect(()=>{
  const el=root.current
  const fine=matchMedia('(min-width:791px) and (any-hover:hover) and (prefers-reduced-motion:no-preference)')
  let frame=0,x,y
  const reset=()=>{
   cancelAnimationFrame(frame)
   frame=0
   delete el.dataset.near
   el.style.removeProperty('--px')
   el.style.removeProperty('--py')
  }
  function paint(){
   frame=0
   const rect=el.getBoundingClientRect()
   if(!rect.width||!rect.height)return
   const coord=n=>Math.max(-1,Math.min(1,2*n-1)).toFixed(3)
   el.style.setProperty('--px',coord((x-rect.left)/rect.width))
   el.style.setProperty('--py',coord((y-rect.top)/rect.height))
   el.dataset.near='yes'
  }
  function follow(e){
   if(!fine.matches||e.pointerType==='touch')return
   x=e.clientX;y=e.clientY
   if(!frame)frame=requestAnimationFrame(paint)
  }
  el.addEventListener('pointermove',follow,{passive:true})
  el.addEventListener('pointerenter',follow)
  el.addEventListener('pointerleave',reset)
  el.addEventListener('pointercancel',reset)
  window.addEventListener('blur',reset)
  fine.addEventListener?.('change',reset)
  return ()=>{
   reset()
   el.removeEventListener('pointermove',follow)
   el.removeEventListener('pointerenter',follow)
   el.removeEventListener('pointerleave',reset)
   el.removeEventListener('pointercancel',reset)
   window.removeEventListener('blur',reset)
   fine.removeEventListener?.('change',reset)
  }
 },[])
 return <div className="photo" ref={root}>
  <div className="portrait-plane">
   <img fetchPriority="high" width="992" height="905" alt={en?'Ren Hao Zheng':'鄭人豪'} loading="eager" decoding="async" src="/images/ren.jpg"/>
   <svg className="portrait-sketch" viewBox="0 0 400 400" fill="none" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <g stroke="#a35621" transform="translate(33,91) rotate(-8 31 24)">
     <rect width="62" height="47" rx="5" fill="#fff" fillOpacity=".35"/>
     <path d="M0 11h62M6 5.5h1m5 0h1m5 0h1M9 20h18v18H9zM34 21h19m-19 7h13m-13 8h9"/>
     <path d="m52 32 5 19 4-7 8-2z" fill="#ffc691"/>
    </g>
    <g stroke="#216e67" transform="translate(314,218) rotate(6 24 27)">
     <path d="M26 11v9m0 12v7M8 46v-7h36v7"/>
     <rect x="16" width="20" height="11" rx="5.5" fill="#dcf3e8"/>
     <path d="m26 19 9 7-9 7-9-7Z" fill="#fefbf2"/>
     <rect y="46" width="16" height="11" rx="2" fill="#fefbf2"/>
     <rect x="36" y="46" width="16" height="11" rx="2" fill="#dcf3e8"/>
    </g>
   </svg>
  </div>
  <div className="portrait-labels">{labels.map((label,i)=><span key={i}><i>{label}</i></span>)}</div>
 </div>
}
