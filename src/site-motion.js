import {useEffect} from 'react'

const fineQuery='(any-hover:hover) and (any-pointer:fine) and (prefers-reduced-motion:no-preference)'
const ease='cubic-bezier(.18,.79,.26,1)'
const canMove=()=>!!Element.prototype.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches
export function travel(target,start,duration=370){
 if(!target||!start||!canMove())return
 const box=target.getBoundingClientRect()
 if(!box.width||!box.height||!start.width||!start.height||box.bottom<0||box.top>innerHeight)return
 const clamp=n=>Math.min(1.35,Math.max(.42,n))
 const dx=start.left-box.left+(start.width-box.width)/2
 const dy=start.top-box.top+(start.height-box.height)/2
 const from='translate('+dx+'px,'+dy+'px) scale('+clamp(start.width/box.width)+','+clamp(start.height/box.height)+')'
 return target.animate([{transform:from,opacity:.4},{transform:'none',opacity:1}],{duration,easing:ease})
}

function magneticLinks(){
 const fine=matchMedia(fineQuery)
 const cta='.choices a,.head a.contact,.jump a,.career-links a,.nav .return,.bottom a,.bar a,.subnav a'
 let link,frame,x,y
 function reset(){
  if(!link)return
  link.style.removeProperty('--attract')
  link=null
  cancelAnimationFrame(frame)
  frame=0
 }
 function draw(){
  frame=0
  const r=link.getBoundingClientRect()
  const delta=(v,c,d)=>Math.max(-3.5,Math.min(3.5,(v-c-d*.5)*.085)).toFixed(2)+'px'
  link.style.setProperty('--attract',delta(x,r.left,r.width)+' '+delta(y,r.top,r.height))
 }
 function follow(e){
  if(!fine.matches||e.pointerType==='touch')return
  const next=e.target.closest(cta)
  if(next!==link)reset()
  if(!next)return
  link=next;x=e.clientX;y=e.clientY
  if(!frame)frame=requestAnimationFrame(draw)
 }
 function out(e){if(link&&!link.contains(e.relatedTarget))reset()}
 const listeners=[[document,'pointermove',follow],[document,'pointerout',out],[window,'blur',reset],[window,'scroll',reset],[fine,'change',reset]]
 for(const [obj,type,fn] of listeners)obj.addEventListener?.(type,fn,{passive:true})
 return ()=>{reset();for(const [obj,type,fn] of listeners)obj.removeEventListener?.(type,fn)}
}

function readBar(page){
 const bar=document.querySelector('.read-progress')
 const nav=document.querySelector('#reader nav .links,#landing .head nav')
 const here=nav?.querySelector('.nav-trace')
 let frame=0,over=null,focus=null,previous=-1
 function point(){
  if(!here)return
  const active=focus||over||nav.querySelector('a[aria-current]')||(['workflow','ai','summer','campaign','wire','prd','notes','interviews','schedule'].includes(page)&&nav.querySelector('a[href$="#methods"]'))
  if(!active||active.classList.contains('contact')||!active.offsetWidth){here.style.opacity='0';return}
  const parent=here.offsetParent||nav
  const x=active.getBoundingClientRect().left-parent.getBoundingClientRect().left+parent.scrollLeft
  here.style.transform='translateX('+x+'px) scaleX('+active.offsetWidth+')'
  here.style.opacity='1'
 }
 function paint(){
  frame=0
  const pos=Math.max(0,Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)))
  if(pos!==previous){bar.style.transform='scaleX('+pos+')';previous=pos}
 }
 const track=()=>{if(!frame)frame=requestAnimationFrame(paint)}
 const watch=()=>{track();point()}
 const item=e=>e.target.closest('a:not(.language)')
 function hover(e){if(e.pointerType!=='touch'){over=item(e);point()}}
 function clear(){over=null;point()}
 function enter(e){focus=e.target.matches(':focus-visible')?item(e):null;point()}
 function exit(){focus=null;point()}
 const events=[[window,'scroll',track],[window,'resize',watch],[window,'pageshow',watch],[nav,'pointerover',hover],[nav,'pointerleave',clear],[nav,'focusin',enter],[nav,'focusout',exit]]
 for(const [obj,type,fn] of events)obj?.addEventListener(type,fn,{passive:true})
 const resize=window.ResizeObserver?new ResizeObserver(watch):null
 resize?.observe(document.body)
 if(nav)resize?.observe(nav)
 const observe=new MutationObserver(point)
 if(nav)observe.observe(nav,{attributeFilter:['aria-current','href'],subtree:true,characterData:true})
 watch()
 return ()=>{cancelAnimationFrame(frame);observe.disconnect();resize?.disconnect();for(const [obj,type,fn] of events)obj?.removeEventListener(type,fn)}
}

// Visual counters never rewrite a result. The original text also reserves its final width.
function metrics(){
 if(!window.IntersectionObserver)return
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const live=new Map()
 const clear=node=>{cancelAnimationFrame(live.get(node));live.delete(node);node.removeAttribute('data-tick')}
 const reset=()=>{for(const node of live.keys())clear(node)}
 const observer=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
   if(!isIntersecting)continue
   observer.unobserve(target)
   if(reduce.matches)continue
   const label=target.textContent.trim()
   const n=Number(label.replaceAll(',',''))
   if(!Number.isInteger(n)||n<3||(n>=1900&&n<=2099)||n===1111){
    if(canMove()&&/萬次|前三名|兩期|千萬級|→/.test(label))target.animate([{opacity:.42},{opacity:1}],{duration:600,easing:ease})
    continue
   }
   let start
   function update(time){
    start??=time
    const t=Math.min(1,(time-start)/660)
    if(t>=1||!target.isConnected||target.textContent.trim()!==label)return clear(target)
    const value=Math.max(1,Math.round(n*(1-(1-t)**3)))
    target.dataset.tick=value.toLocaleString('en-US')
    live.set(target,requestAnimationFrame(update))
   }
   live.set(target,requestAnimationFrame(update))
  }
 },{threshold:.35})
 for(const metric of document.querySelectorAll('.case-outcome li b,.win-number,.workflow-head aside b'))observer.observe(metric)
 reduce.addEventListener?.('change',reset)
 window.addEventListener('beforeprint',reset)
 return ()=>{reset();observer.disconnect();reduce.removeEventListener?.('change',reset);window.removeEventListener('beforeprint',reset)}
}
export function useSiteMotion(page,en){
 useEffect(()=>{
  const clean=[magneticLinks()]
  return ()=>clean.forEach(fn=>fn())
 },[page])
 useEffect(()=>{
  const clean=[readBar(page),metrics()]
  return ()=>clean.forEach(fn=>fn?.())
 },[page,en])
}
