import {travel} from './site-motion.js'
import { useEffect, useRef, useState } from 'react'
import { useEnglish, LanguageSwitch } from './language.js'
import { createPortal } from 'react-dom'

export function Greeting() {
  const [burst, setBurst] = useState(0)
  const timer=useRef(null)
  const start=()=> {
    if(timer.current) return
    setBurst(Math.random()*.28+.01)
    timer.current=setTimeout(()=>{ setBurst(0); timer.current=null },1160)
  }
  useEffect(()=>()=>clearTimeout(timer.current),[])
  return <h1 lang="en">
    <button className={burst?"greeting popping":"greeting"} type="button" aria-label="HI, I AM REN. Say hello" onPointerEnter={e=>{if(e.pointerType==='mouse')start()}} onClick={start}>
      HI, I AM<br /><em>REN.</em>
      <span id="sparkles" aria-hidden="true">
        {!!burst && ['👋','✨','💡','🎨','🚀','⚡','🏸','🌟','💬','😎','🔥','🪐','💻','✨','⚡','✌️'].map((icon,i)=>{
          const angle=2*Math.PI*i/16+burst
          const radius=i%2===0?1:.69
          return <i key={i} style={{'--x':(Math.cos(angle)*radius).toFixed(3),'--y':(Math.sin(angle)*radius).toFixed(3),'--a':(i%2?-1:1)*(18+i*3)+'deg','--delay':(i%4)*23+'ms'}}>{icon}</i>
        })}
      </span>
    </button>
  </h1>
}

export function CaseNav({id,children}){
  const en=useEnglish()
  const back='card-'+id
  return <nav aria-label={en?'On this page':'案例目錄'}><div className="nav wrap">
    <a className="return" href={(en?'/en/':'/')+'#'+back}>← {en?'Work':'精選作品'}</a>
    <div className="links"><i className="nav-trace" aria-hidden="true"/>{children}</div>
    <LanguageSwitch />
  </div></nav>
}

export function ImageDialog({src,alt,onDismiss}){
  const en=useEnglish()
  const dialog=useRef(null)
  const [scale,setScale]=useState(1)
  const pane=useRef(null)
  useEffect(()=>{
    const box=dialog.current
    const origin=document.activeElement?.querySelector('img')?.getBoundingClientRect()
    box.showModal()
    const opening=travel(box,origin)
    const close=()=>onDismiss()
    box.addEventListener('close',close)
    return ()=>{opening?.cancel();box.removeEventListener('close',close);box.close()}
  },[onDismiss])
  function zoom(){
    const panel=pane.current
    const start=panel.querySelector("img").getBoundingClientRect()
    const next=scale===1?2:1
    setScale(next)
    requestAnimationFrame(()=>{
      if (!panel.isConnected) return
      panel.scrollLeft=next===2?(panel.scrollWidth-panel.clientWidth)/2:0
      panel.scrollTop=0
      travel(panel.querySelector("img"),start,270)
    })
  }
  return createPortal(
    <dialog ref={dialog} id="lightbox" aria-label={alt} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
      <form method="dialog"><b>{alt}</b>
        <button type="button" onClick={zoom} aria-pressed={scale>1}>{en?(scale===1?'Zoom in 2×':'Fit image'):scale===1?'放大 2×':'縮回原圖'}</button>
        <button type="submit" aria-label={en?"Close image":"關閉圖片"}>{en?"Close":"關閉"} ✕</button>
      </form>
      <div className="pan" ref={pane} tabIndex={0} aria-label={en?"Scrollable image":"圖片可上下左右捲動"} role="region">
        <img src={src} alt={alt} className={scale===1?'fit':'zoomed'}/>
      </div>
    </dialog>,document.body)
}

export function ZoomImage({src,alt,width,height}){
  const en=useEnglish()
  const [open,setOpen]=useState(false)
  return <>
    <button type="button" aria-haspopup="dialog" aria-label={(en?'Enlarge image, ':'放大圖片，')+alt} onClick={()=>setOpen(true)}>
      <img src={src} width={width} height={height} alt={alt} loading="lazy" decoding="async"/>
    </button>
    {open && <ImageDialog src={src} alt={alt} onDismiss={()=>setOpen(false)}/>}
  </>
}
