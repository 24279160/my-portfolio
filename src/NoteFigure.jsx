import {useRef} from 'react'
import {Maximize2, X} from 'lucide-react'
import {useEnglish} from './language.js'

export function NoteFigure({children,className}){
 const en=useEnglish()
 const dialog=useRef(null)
 const title=en?'Enlarge figure':'放大圖表'
 return <>
  <figure className={className}>
    {children}
    <button className="wn-enlarge" type="button" aria-haspopup="dialog" onClick={()=>dialog.current.showModal()}><Maximize2 size={15} aria-hidden="true"/>{title}</button>
  </figure>
  <dialog className="wn-expanded" ref={dialog} aria-label={title} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
   <div>
    <form method="dialog"><button aria-label={en?'Close':'關閉'}><X size={18} aria-hidden="true"/>{en?'Close':'關閉'}</button></form>
    <div tabIndex={0} className="wn-exp-scroll" role="region" aria-label={en?'Enlarged figure':'放大的圖表'}><figure className={className}>{children}</figure></div>
   </div>
  </dialog>
 </>
}
