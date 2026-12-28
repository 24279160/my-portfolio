import {useLayoutEffect, useRef} from 'react'

// Enhance the static, fully readable list only after hydration. A row stays
// visible once it passes the reading line, even on reverse scroll or resize.
export default function useXrStory(select) {
  const ref=useRef(null)
  useLayoutEffect(()=>{
    const list=ref.current
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!list || reduced.matches) return
    const rows=Array.from(list.children)
    let frame=0, shown=0
    function reveal(index,instant=false) {
      if(index<shown)return
      for(;shown<=index;shown++) {
        const row=rows[shown]
        if(!instant && shown===index)row.dataset.xrReveal=''
        row.removeAttribute('data-xr-pending')
      }
      if(shown===rows.length)list.removeAttribute('data-xr-reading')
      select?.(index)
    }
    function direct(target) {
      const index=rows.findIndex(row=>row.contains(target))
      if(index>=0)reveal(index,true)
    }
    function update() {
      frame=0
      if(shown===rows.length)return
      if(reduced.matches) {
        for(const row of rows)row.removeAttribute('data-xr-pending')
        list.removeAttribute('data-xr-reading')
        shown=rows.length
        return
      }
      direct(list.querySelector(':target'))
      if(shown===rows.length)return
      const height=window.innerHeight
      // Introduce the story on entry. Later rows wait until they approach the
      // middle of the screen, even when all three fit in a tall viewport.
      const line=Math.min(height*.54,416)
      let next=shown
      while(next<rows.length && rows[next].getBoundingClientRect().top<=(next===0?height*.78:line))next++
      if(next>shown)reveal(next-1,rows[next-1].getBoundingClientRect().top<100)
    }
    function schedule(){
      if(!frame && shown<rows.length)frame=requestAnimationFrame(update)
    }
    const focus=e=>direct(e.target)
    const observer=window.ResizeObserver?new ResizeObserver(schedule):null
    observer?.observe(list)
    list.addEventListener('focusin',focus)
    const events=['scroll','resize','pageshow','hashchange','popstate']
    for (const event of events)window.addEventListener(event,schedule,{passive:true})
    reduced.addEventListener('change',schedule)
    list.dataset.xrReading=''
    for(const row of rows)row.dataset.xrPending=''
    direct(document.activeElement)
    schedule()
    return ()=>{
      cancelAnimationFrame(frame)
      observer?.disconnect()
      for (const event of events)window.removeEventListener(event,schedule)
      reduced.removeEventListener('change',schedule)
      list.removeEventListener('focusin',focus)
      list.removeAttribute('data-xr-reading')
      for(const row of rows){
        row.removeAttribute('data-xr-pending')
        row.removeAttribute('data-xr-reveal')
      }
    }
  },[select])
  return ref
}
