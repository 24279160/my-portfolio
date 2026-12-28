import { useEffect, useRef, useState } from 'react'
import { Mail, Phone, Copy, Check, Download, Send } from 'lucide-react'
import { useEnglish } from './language.js'

const email='a199b5c20@gmail.com', phone='+886903832322'
function saveCard(){
 const data=['BEGIN:VCARD','VERSION:3.0','N:鄭;人豪;;;','FN:鄭人豪 (Ren Hao Zheng)','TITLE:Product Manager / Project Manager','EMAIL;TYPE=INTERNET:'+email,'TEL;TYPE=CELL:'+phone,'END:VCARD',''].join('\r\n')
 const url=URL.createObjectURL(new Blob([data],{type:'text/vcard;charset=utf-8'}))
 const link=document.createElement('a')
 link.download='Ren-Hao-Zheng.vcf'
 link.href=url
 document.body.append(link)
 link.click()
 link.remove()
 window.setTimeout(()=>URL.revokeObjectURL(url),30000)
}
async function copyAddress(){
 try{
  await navigator.clipboard.writeText(email)
  return true
 }catch{
  const old=document.activeElement
  const field=document.createElement('textarea')
  field.value=email
  field.style.cssText='position:fixed;top:0;left:0;opacity:0;pointer-events:none'
  document.body.append(field)
  try{field.select();return document.execCommand('copy')}
  catch{return false}
  finally{field.remove();old?.focus?.({preventScroll:true})}
 }
}

// The contact surface stays still while the face, logo and text sit at different depths.
function useCardTilt(stage){
 useEffect(()=>{
  const el=stage.current
  const fine=matchMedia('(min-width:761px) and (any-hover:hover) and (prefers-reduced-motion:no-preference)')
  let frame=0,x,y
  const reset=()=>{
   cancelAnimationFrame(frame)
   frame=0
   delete el.dataset.near
   el.style.removeProperty('--card-x')
   el.style.removeProperty('--card-y')
  }
  function paint(){
   frame=0
   const r=el.getBoundingClientRect()
   const coord=v=>Math.min(1,Math.max(-1,2*v-1)).toFixed(3)
   if(!r.width||!r.height)return
   el.style.setProperty('--card-x',coord((x-r.left)/r.width))
   el.style.setProperty('--card-y',coord((y-r.top)/r.height))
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
 },[stage])
}

// Trace one curve for both the dashed line and the paper plane.
// On stacked layouts, turn at the gap above the card and approach along its edge.
function flightPath(body){
 const box=body.getBoundingClientRect()
 const dot=body.querySelector('.contact-dot').getBoundingClientRect()
 const mail=body.querySelector('.contact-detail svg').getBoundingClientRect()
 const card=body.querySelector('.contact-stage').getBoundingClientRect()
 const x=dot.left+dot.width/2-box.left,y=dot.top+dot.height*.76-box.top
 const endX=mail.left+mail.width/2-box.left,endY=mail.top+mail.height/2-box.top
 const start='M'+x+' '+y
 const end=endX+' '+endY
 if(card.top>dot.bottom){
  const gap=card.top-box.top-12
  const bend=box.width-10
  return start+' C '+bend+' '+(y-68)+' '+bend+' '+gap+' '+(box.width*.62)+' '+gap+
   ' C 30 '+gap+' 6 '+gap+' 6 '+(gap+48)+' Q 6 '+endY+' '+end
 }
 const rise=Math.min(156,y*.84)
 return start+' C '+(x+(endX-x)*.25)+' '+(y-rise)+' '+(endX-(endX-x)*.38)+' '+(endY-rise)+' '+end
}

function usePaperPlane(root){
 useEffect(()=>{
  const section=root.current
  const body=section.querySelector('.contact-body')
  const replay=section.querySelector('.contact-replay')
  const plane=body.querySelector('.contact-plane')
  const trail=body.querySelector('.contact-trail')
  const path=trail.querySelector('.contact-route')
  const mask=trail.querySelector('mask path')
  const dot=body.querySelector('.contact-dot')
  const mail=body.querySelector('.contact-detail svg')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  if(!plane.animate||!path.getTotalLength)return
  let running=[],played=false,width=window.innerWidth
  function stop(){running.forEach(a=>a.cancel());running=[]}
  function play(){
   if(reduced.matches||running.length||!body.clientWidth)return
   const d=flightPath(body)
   path.setAttribute('d',d)
   mask.setAttribute('d',d)
   const length=path.getTotalLength()
   if(!length)return
   played=true
   // Equal distances and the local tangent keep the nose aligned through the turn.
   let angle=0
   const frames=Array.from({length:61},(_,i)=>{
    const t=i/60
    const point=path.getPointAtLength(t*length)
    const a=path.getPointAtLength(Math.max(0,t*length-1))
    const b=path.getPointAtLength(Math.min(length,t*length+1))
    const next=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI+45
    angle+=((next-angle+540)%360)-180
    const show=Math.min(1,t*10,(1-t)*8)
    return {transform:'translate('+point.x+'px,'+point.y+'px) rotate('+angle+'deg) scale('+(.24+.76*show)+')',opacity:show}
   })
   mask.setAttribute('stroke-dasharray',length+' '+length)
   const travel={delay:290,duration:2320,easing:'cubic-bezier(.34,0,.56,1)'}
   const arrival=mail.animate([{transform:'scale(1)'},{transform:'scale(1.42)',color:'var(--rust)'},{transform:'scale(1)'}],{duration:510,delay:2490})
   running=[
    dot.animate([{transform:'none'},{transform:'translateY(-12px)'},{transform:'none',opacity:0,offset:.13},{opacity:0,offset:.86},{opacity:1}],{duration:3000}),
    plane.animate(frames,travel),
    mask.animate([{strokeDashoffset:length+'px'},{strokeDashoffset:'0px'}],{...travel,fill:'both'}),
    trail.animate([{opacity:0},{opacity:.9,offset:.2},{opacity:.9,offset:.74},{opacity:0}],{duration:2700,delay:290}),
    arrival
   ]
   arrival.onfinish=()=>{if(running.includes(arrival))stop()}
  }
  const hover=e=>{if(e.pointerType==='mouse'&&played)play()}
  const resize=()=>{
   if(width!==window.innerWidth){width=window.innerWidth;stop()}
  }
  // Observe the two actual endpoints, not the top edge of the large footer.
  const inView=new Set()
  const observer=window.IntersectionObserver&&new IntersectionObserver(entries=>{
   for(const item of entries){
    if(item.isIntersecting&&item.intersectionRatio>=.95)inView.add(item.target)
    else inView.delete(item.target)
   }
   if(!played&&inView.size===2)play()
  },{threshold:.95,rootMargin:'0px 0px -48px 0px'})
  observer?.observe(dot)
  observer?.observe(mail)
  replay.addEventListener('pointerenter',hover)
  replay.addEventListener('click',play)
  window.addEventListener('resize',resize)
  reduced.addEventListener?.('change',stop)
  return ()=>{
   stop()
   observer?.disconnect()
   replay.removeEventListener('pointerenter',hover)
   replay.removeEventListener('click',play)
   window.removeEventListener('resize',resize)
   reduced.removeEventListener?.('change',stop)
  }
 },[root])
}

export default function Footer(){
 const en=useEnglish()
 const t=(zh,eng)=>en?eng:zh
 const root=useRef(null), stage=useRef(null)
 const [status,set]=useState('')
 const timer=useRef()
 useCardTilt(stage)
 usePaperPlane(root)
 useEffect(()=>()=>clearTimeout(timer.current),[])
 async function copy(){
  const ok=await copyAddress()
  set(ok?'copied':'manual')
  clearTimeout(timer.current)
  timer.current=window.setTimeout(()=>set(''),3000)
 }
 const Copied=status==='copied'?Check:Copy
 return <footer id="contact" tabIndex="-1" ref={root}>
  <div className="contact-wrap">
   <div className="contact-body">
    <div className="contact-hello">
     <div className="contact-label">{t('聯絡我','Contact')}</div>
     <div className="contact-title">
      <h2 aria-label="Let’s talk."><span aria-hidden="true" className="contact-word">{[...'Let’s talk'].map((letter,i)=><span key={i} style={{'--order':i}}>{letter===' '?'\u00a0':letter}</span>)}</span><span aria-hidden="true" className="contact-dot">.</span></h2>
      <button type="button" className="contact-replay" aria-label={t('重播紙飛機動畫','Replay the paper plane animation')}/>
     </div>
     <p>{t('歡迎和我聊聊你的團隊，以及你們正在解決的問題。','Hiring a product or project manager? I’d love to hear what your team is working on.')}</p>
    </div>
    <div ref={stage} className="contact-stage">
    <div className="contact-card">
     <div className="contact-name"><b aria-hidden="true">RH</b><div><strong>{t('鄭人豪 · Ren Hao Zheng','Ren Hao Zheng · 鄭人豪')}</strong><span>{t('產品規劃 · 互動設計 · 專案管理','Product planning · UX · Project delivery')}</span></div></div>
     <div className="contact-detail">
      <a href={'mailto:'+email}><Mail aria-hidden="true" size={18}/>{email}</a>
      <a href={'tel:'+phone}><Phone aria-hidden="true" size={18}/>{en?'+886 903 832 322':'0903-832-322'}</a>
     </div>
     <div className="contact-copy">
      <button type="button" aria-live="polite" onClick={copy}><Copied size={16} aria-hidden="true"/>{status==='copied'?t('已複製','Copied'):t('複製信箱','Copy email')}</button>
      <button type="button" onClick={saveCard}><Download size={16} aria-hidden="true"/>{t('下載名片','Save contact')}</button>
     </div>
     <span role="status" className="contact-status">{status==='manual'?t('請選取上方信箱手動複製','Select the address above to copy it.'):''}</span>
    </div>
    </div>
    <svg className="contact-trail" fill="none" aria-hidden="true">
     <defs><mask id="paper-trace" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
      <path fill="none" stroke="white" strokeWidth="7"/>
     </mask></defs>
     <path className="contact-route" stroke="currentColor" strokeWidth="2" strokeDasharray="4 8" strokeLinecap="round" mask="url(#paper-trace)"/>
    </svg>
    <span className="contact-plane" aria-hidden="true"><Send size={40} fill="currentColor" strokeWidth={1.6}/></span>
   </div>
   <div className="contact-end"><span>© 2026 REN HAO ZHENG</span><a href="#top">{t('回頂端 ↑','Back to top ↑')}</a></div>
  </div>
 </footer>
}
