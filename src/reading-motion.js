import {useEffect} from 'react'

// Reading always works before hydration, with JavaScript off or after deep links.
// Animate the first entry of each editorial block. Keep interactive controls still.
const blocks=[
 '#landing .career-row','#landing .story','#landing .frame>.heading','#landing .method-links>a',
 '#landing .ai10-work>h2','#landing .ai10-work>p','#landing .ai10-work>.lab-box',
 '#landing .ai10-work>ul>li',
 '#reader .case-outcome h2','#reader .case-owner h2','#reader :is(.case-outcome,.case-owner) li',
 '#reader main section:not(#overview)>:is(h2,p,figure,.gallery,.matrix,.awards,.v9-scope)',
 '#reader main section:not(#overview)>div:not(.xr-story,.xr-interactive,.xp-figure,.gallery,.v9-scope)>:is(h2,p,figure,.gallery,.matrix,.awards)',
 '#reader .xb8-list>li','#reader .v9-points:not(.v9-byline)>li'
].join(',')
export function useReadingMotion(page){
 useEffect(()=>{
  if(!window.IntersectionObserver||!Element.prototype.animate)return
  const pref=window.matchMedia('(prefers-reduced-motion: reduce)')
  const live=new Set()
  const stop=()=>{for(const item of live)item.cancel();live.clear()}
  const observer=new IntersectionObserver(entries=>{
   let ordinal=0
   for(const {target,isIntersecting,boundingClientRect:rect} of entries){
    if(!isIntersecting)continue
    observer.unobserve(target)
    // A hidden preview can pause an entrance animation at opacity zero.
    if(document.hidden||pref.matches||rect.top<115||rect.height<2||target.matches(':focus-within'))continue
    const a=target.animate([{opacity:0,translate:'0 16px'},{opacity:1,translate:'0 0'}],{
      duration:455,delay:Math.min(ordinal++,4)*66,fill:'backwards',easing:'cubic-bezier(.18,.73,.23,1)'})
    live.add(a)
    a.onfinish=a.oncancel=()=>live.delete(a)
   }
  },{rootMargin:'0px 0px -3% 0px'})
  for(const node of document.querySelectorAll(blocks)){
    if(!node.parentElement.closest(blocks)&&!node.closest('dialog,details,.xr-interactive,[role="dialog"]'))observer.observe(node)
  }
  pref.addEventListener?.('change',stop)
  window.addEventListener('beforeprint',stop)
  return ()=>{observer.disconnect();stop();pref.removeEventListener?.('change',stop);window.removeEventListener('beforeprint',stop)}
 },[page])
}
