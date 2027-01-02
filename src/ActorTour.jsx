import {useRef,useState} from 'react'
import {ArrowUpRight,ArrowUpLeft,ArrowDownRight,Play,Pause,RotateCcw,Scan,ChevronRight,Eye,EyeOff,Maximize2,Minimize2} from 'lucide-react'
import sheet from './styles/actorTour.css?inline'

const steps=[
  [0,'挑選角色','Find characters'],
  [6,'確認套組','Check the pack'],
  [14,'挑選動作','Choose a motion']
]
// Composition in percent of the 16:9 frame. Each stop points at an observed UI feature.
const notes=[
  [0,[27,6,24,33],'角色分類','Categories','先從職業分類看起。警匪追逐戲需要能一眼辨認的警員，也需要路人。','Start with Occupational. A chase scene needs recognisable officers as well as passersby.'],
  [3.5,[1.4,6,97,89],'角色清單','Characters','同一個街景裡，路人的服裝和輪廓要有差異，才能分辨追逐中的主角。','Scan the silhouettes and clothes. The main characters need to stand out among the pedestrians.'],
  [6,[57.3,0.7,42,98],'右側預覽','Preview','選定角色後，在右側查看造型。這裡切換的是同一位角色的服裝配色。','The right panel previews one character. Watch the outfit change as different colour options are selected.'],
  [10,[15.5,16,49.3,76],'套組收錄清單','Pack contents','以 SWAT & Gangsters 為例，先看中間收錄的角色，確認警員和歹徒是否都在這一套裡。','For SWAT & Gangsters, check the centre grid for both officers and suspects.'],
  [12,[65,15,34.6,36],'整組造型','Pack preview','右側把整組角色放在一起，方便對照制服和便服，在同一個鏡頭裡能分清楚雙方嗎？','The group preview puts uniforms and street clothes side by side. Will viewers be able to tell the two groups apart?'],
  [14,[16,1,27,11],'動作搜尋','Motion search','切到 MOTION，這段實錄已選取 Action Movies。相同主題下，角色移動的方向和最後的姿勢都可能不同。','The Motion view has Action Movies selected. Even within one theme, the direction of travel and the final pose vary.'],
  [16.7,[28,39,13,27],'比對單件動作','Compare clips','從清單選一段動作，先看角色如何移動，再確認停下時的姿勢能不能接上下一個鏡頭。','Pick an individual clip. Check the approach and the final pose against the next shot.'],
  [19.5,[65,7,34.6,58],'動作資訊','Motion details','右側顯示這段動作所屬的套組與主題。只知道「往前走，停下後單膝跪地」，還能怎麼找？','The panel lists the source pack and theme tags. How would you search if all you knew was “walk forward, stop and drop to one knee”?']
]
const routes=[
  ['Keyword Search','知道商品名稱','I know the name','在搜尋選單選 Keyword Search，輸入記得的商品名稱。','Choose Keyword Search and enter the product name.','/images/search.jpg',[26.5,27,35,12.5],'search'],
  ['Deep Search','手上有分鏡','I have a shot in mind','不知道素材名稱時，用一句話描述角色、動作和情境。','Describe the character, movement and context in one sentence.','/images/search.jpg',[26.5,16,35,11],'annotation'],
  ['Theme Browse','想比較不同系列','I want to compare packs','從 Hand Combat 這類主題入口，比較不同系列的套組與單件動作。','Open a theme such as Hand Combat to compare motion packs and individual clips.','/images/themehome.jpg',[34.5,51,32.7,22],'theme']
]
const duration=22
const stepAt=time=>time<6?0:time<14?1:2
function clock(time){return '0:'+String(Math.floor(time)).padStart(2,'0')}
function Mark({rect,label}){
  const [x,y,w,h]=rect
  const inset=y<13&&y+h>67
  const below=y+h<67
  const left=x<44
  const Icon=below?ArrowUpLeft:ArrowDownRight
  return <div className="at-marker" aria-hidden="true" style={{left:x+'%',top:y+'%',width:w+'%',height:h+'%'}}>
    <span className={'at-pointer '+(inset?'at-inset ':'' )+(below?'at-under':'at-above')+(left?' at-start':' at-end')}>
      <Icon size={17}/>{label}
    </span>
  </div>
}
export default function ActorTour({en=false,guide=false}){
  const t=(a,b)=>en?b:a
  const video=useRef(null),box=useRef(null)
  const stop=useRef(null)
  const [time,setTime]=useState(0),[playing,setPlaying]=useState(false)
  const [pinned,pin]=useState(-1),[hover,peek]=useState(-1)
  const [marks,mark]=useState(true),[error,fail]=useState(false),[full,expand]=useState(false)
  const index=hover>=0?hover:pinned
  const route=routes[index],step=stepAt(time)
  const note=notes.filter(c=>time>=c[0]).at(-1)
  const still=time>=10&&time<14
  const image=route?.[5]||(error?'/images/actorcore.jpg':null)
  const activeLabel=route?route[0]:note[en?3:2]
  function clear(){pin(-1);peek(-1)}
  function jump(seconds){
    clear()
    const v=video.current
    if(v){v.pause();v.currentTime=seconds}
    setTime(seconds)
    stop.current=null
  }
  function play(){
    const v=video.current
    if(!v||error)return
    const r=v.play()
    r?.catch(e=>{if(e.name!=='AbortError')setPlaying(false)})
  }
  function chapter(i){
    jump(steps[i][0]);stop.current=steps[i+1]?.[0]??duration
    play()
  }
  function toggle(){
    if(playing){video.current?.pause();return}
    clear();stop.current=null
    if(time>=duration-.12)jump(0)
    play()
  }
  function sync(e){
    const v=e.currentTarget
    const end=stop.current
    if(end!=null&&v.currentTime>=end-.045){
      jump(end-.09)
    }else setTime(v.currentTime)
  }
  function show(i){
    if(playing)video.current?.pause()
    peek(i)
  }
  function toggleSize(){
    const frame=box.current
    if(!frame)return
    if(document.fullscreenElement===frame){document.exitFullscreen?.();return}
    if(frame.requestFullscreen){
      frame.onfullscreenchange=()=>expand(document.fullscreenElement===frame)
      frame.requestFullscreen().catch(()=>video.current?.webkitEnterFullscreen?.())
    }else video.current?.webkitEnterFullscreen?.()
  }
  return <div id="at-guide" onKeyDown={e=>{if(e.key==='Escape')clear()}}>
    <style>{sheet}</style>
    <p className="at-lead">{t('一場街頭追逐戲，需要哪些角色和動作？先找出警員、歹徒與路人，再確認套組裡的人物是否齊全，最後挑選能接上分鏡的動作。','A street chase needs officers, suspects and passersby. Start with the cast, see what a pack includes and then look for a motion that fits the shot.')}</p>
    <div className="at-shell">
      <div className="at-steps" role="group" aria-label={t('分段播放商城導覽','Play a chapter')}>
        {steps.map(([start,zh,eng],i)=><button key={zh} type="button" id={'at-step-'+i} aria-controls="at-video" disabled={error} aria-pressed={!route&&step===i} onClick={()=>chapter(i)}>
          <span>0{i+1}</span>{t(zh,eng)}<small>{clock(start)}</small>
        </button>)}
      </div>
      <div ref={box} className="at-player">
        <div className="at-stage">
          <video id="at-video" ref={video} width="1600" height="900" playsInline muted preload="metadata"
            aria-label={t('角色清單、套組與動作挑選的商城導覽','Store walkthrough of characters, packs and motions')}
            src="/media/actor-guide.mp4" poster="/images/actor-guide-cover.jpg"
            onError={()=>fail(true)} onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)}
            onTimeUpdate={sync} onEnded={()=>setPlaying(false)}/>
          {image&&<div className="at-overlay"><img src={image} alt={route?route[0]:t('角色套組','Character pack')}/></div>}
          {!route&&!error&&<button type="button" className="at-screen" aria-label={playing?t('暫停導覽','Pause tour'):t('播放導覽','Play tour')} onClick={toggle}>
            {!playing&&time===0&&<span><Play fill="currentColor" size={18}/>{t('播放導覽','Play tour')} · 22s</span>}
          </button>}
          {marks&&!error&&<Mark rect={route?route[6]:note[1]} label={activeLabel}/>}
        </div>
        <div className="at-tools">
          {route?<button className="at-return" type="button" onClick={clear}><RotateCcw size={16}/>{t('回到錄影','Back to video')}</button>:<>
            <button type="button" id="at-play" disabled={error} onClick={toggle} aria-label={playing?t('暫停','Pause'):t('連續播放','Play through')}>{playing?<Pause size={17}/>:time>=duration-.12?<RotateCcw size={17}/>:<Play fill="currentColor" size={16}/>}</button>
            <input id="at-scrub" type="range" min={0} max={duration} step={.05} value={time} disabled={error} onChange={e=>jump(Number(e.target.value))} aria-label={t('導覽時間','Video time')} aria-valuetext={clock(time)} />
            <span>{clock(time)} / 0:22</span>
          </>}
          <button type="button" id="at-marks" aria-pressed={marks} aria-label={t('重點提示','Highlights')} onClick={()=>mark(!marks)}>{marks?<Eye size={17}/>:<EyeOff size={17}/>}</button>
          <button type="button" aria-label={t('切換全螢幕','Toggle full screen')} onClick={toggleSize}>{full?<Minimize2 size={17}/>:<Maximize2 size={17}/>}</button>
        </div>
        <div className="at-description" role="status" aria-atomic="true">
          <strong>{route?route[0]:error?t('套組截圖','Pack screenshot'):still?t('套組截圖','Pack screenshot'):t('操作實錄','Recording')}</strong>
          <span>{route?route[en?4:3]:error?t('無法播放影片。可對照左側角色清單與右側套組預覽。','Video unavailable. Compare the character grid with the pack preview.'):note[en?5:4]}</span>
        </div>
      </div>
    </div>
    <div className="at-note">{t('點選步驟可分段播放。第 02 步含 SWAT & Gangsters 套組截圖。','Select a chapter to play it separately. Step 02 includes a still of the SWAT & Gangsters pack.')}<button id="at-pack" type="button" onClick={()=>jump(12.4)}><Scan size={16}/>{t('查看套組截圖','View pack still')}</button></div>
    <div className="at-choice">
      <h3>{t('從哪個入口開始找？','Where would you start?')}</h3>
      <span>{guide?t('點選情境，對照上方位置','Choose a scenario to highlight its location'):t('滑入看位置，點選看規劃','Hover to preview. Select for details.')}</span>
    </div>
    <div className="at-routes" onMouseLeave={()=>peek(-1)} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))peek(-1)}}>
      {routes.map(([key,zh,eng,,,,,target],i)=>{
        const common={id:'at-route-'+i,className:'at-route','data-active':index===i,
          onPointerEnter:e=>{if(e.pointerType!=='touch')show(i)},onFocus:e=>{if(e.currentTarget.matches(':focus-visible'))show(i)}}
        const Icon=guide?ChevronRight:ArrowUpRight
        const label=<><span>{key}<Icon size={16}/></span><b>{t(zh,eng)}</b></>
        return guide?<button type="button" key={key} {...common} aria-pressed={pinned===i} onClick={()=>{video.current?.pause();peek(-1);pin(pinned===i?-1:i)}}>{label}</button>:
          <a key={key} {...common} href={'#'+target} onClick={()=>{video.current?.pause();clear()}}>{label}</a>
      })}
    </div>
  </div>
}
