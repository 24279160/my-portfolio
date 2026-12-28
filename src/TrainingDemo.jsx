import {useState,useEffect,useRef,useImperativeHandle} from 'react'
import {Maximize2,Minimize2,RotateCcw,SlidersHorizontal,Check,Video,Eye,BatteryMedium,Square,ArrowRight,Pause,Play} from 'lucide-react'
import {useEnglish} from './language.js'
import {ZoomImage} from './Widgets.jsx'
import {lessonNames,scenes} from './xr-settings.js'
import Checkpoint from './Checkpoint.jsx'
import './styles/dual9.css'
import './styles/scenario.css'

// Fictional sequences for the portfolio. Both cameras read one simulation clock.
const sequences={
 check:['talk','refuse','yell','calm','id','finish'],
 traffic:['talk','id','refuse','calm','finish']
}
function eventTime(){return performance.now()}
const participants=['A','B','C','D']
const views=['overview','top','free',...participants]
const charge=[92,85,78,96]
function initial({lesson='check',scene=0,vehicles=1,people=2,mode='manual'}={}){
 const scripted=mode==='script'
 return {
  lesson,scene,vehicles,mode,step:0,log:scripted?[{subject:0,target:'A',action:'talk'}]:[],
  selected:0,target:'A',people:participants.slice(0,people).map(target=>({action:'talk',started:0,target,frozen:false,pausedAt:null})),
  aids:[false,false,false,false,false,false,false,true],time:0,weather:0,ended:false
 }
}
function advance(old,now){
 if(old.mode!=='script'||old.ended||old.people[old.selected].frozen)return old
 const step=old.step+1,action=sequences[old.lesson][step]
 if(!action)return {...old,ended:true}
 const people=old.people.map((p,i)=>i===old.selected?{...p,action,started:now}:p)
 return {...old,step,people,log:[...old.log,{subject:old.selected,target:old.target,action}]}
}
function freeze(p,now){
 return p.frozen?{...p,frozen:false,pausedAt:null,started:p.started?p.started+now-p.pausedAt:0}:{...p,frozen:true,pausedAt:now}
}
function labels(t){
 return {
  views:[t('場景全貌','Overview'),t('上方觀察','Overhead'),t('自由移動','Free camera'),...participants.map(o=>t('學員 '+o+' 的視角','Trainee '+o+' · POV'))],
  // The numbers refer to the drawing layers in the renderer, not the order in the UI.
  layers:[
   [4,t('場景範圍','Scene boundary')],[5,t('學員活動區','Trainee area')],[1,t('可見區域','Field of view')],[3,t('相對距離','Distance')],
   [0,t('指向線','Direction')],[2,t('路徑提示','Path')],[6,t('定位點','Marker')],[7,t('裝置電量','Battery')]
  ],
  groups:[
   [t('一般互動','Conversation'),['talk','id','finish']],
   [t('情緒變化','Mood'),['refuse','yell','calm']],
   [t('突發事件','Unexpected events'),['leave','threat']],
   [t('情境結束','Resolution'),['stop','reset']]
  ],
  actions:{
   talk:t('交談','Talk'),id:t('配合查驗','Show ID'),finish:t('結束交談','End chat'),
   refuse:t('拒絕配合','Refuse'),yell:t('叫囂','Shout'),calm:t('情緒緩和','Calm down'),
   leave:t('突然離開','Run off'),threat:t('出現威脅','Threat'),stop:t('停止對抗','Stand down'),reset:t('恢復正常','Relax')
  },
  responses:{
   talk:t('學員向角色說明來意。','The trainee explains the reason for the check.'),
   id:t('角色遞出證件，學員伸手接取。','The trainee reaches for the ID.'),
   finish:t('雙方結束交談，學員收回手。','The exchange ends and the trainee lowers their hand.'),
   refuse:t('角色拒絕配合，學員抬手示意。','The trainee raises a hand when the character refuses.'),
   yell:t('角色提高音量，學員抬手並口頭喝止。','The trainee raises a hand and calls out as the character shouts.'),
   calm:t('角色逐漸平靜，學員放低手勢。','The trainee lowers their hand as the character calms down.'),
   leave:t('角色轉身跑開，學員轉向並出聲提醒。','The trainee turns and calls out as the character runs away.'),
   threat:t('角色突然逼近，學員做出警戒動作並示警。','The trainee reacts and calls out a warning as the character approaches.'),
   stop:t('角色停止對抗，學員確認現場狀況。','The trainee checks the scene as the character stands down.'),
   reset:t('角色回到自然站姿，學員繼續觀察。','The trainee watches as the character returns to a neutral stance.')
  },
  speech:{
   talk:t('您好，請稍等。','Hello, one moment.'),id:t('請稍候。','One moment.'),finish:t('謝謝配合。','Thank you.'),
   refuse:t('請等一下。','Please wait.'),yell:t('停！請冷靜！','Stop! Stay calm!'),calm:t('好，慢慢說。','Take your time.'),
   leave:t('停下來！','Stop!'),threat:t('小心！','Watch out!'),stop:t('收到。','Understood.'),reset:t('狀況正常。','All clear.')
  }
 }
}
export default function TrainingDemo({settings={},onEnd,ref}={}){
 const en=useEnglish()
 const t=(a,b)=>en?b:a
 const words=labels(t)
 const [sim,setSim]=useState(()=>initial(settings))
 const [view,setView]=useState('overview')
 const row=sim.selected
 const [large,setLarge]=useState(false)
 const [tools,setTools]=useState(false)
 const panel=useRef(null),expand=useRef(null),restart=useRef(null)
 const {people,target,aids,ended,mode,step,lesson,log}=sim
 const scripted=mode==='script',sequence=sequences[lesson]
 const lessonName=lessonNames[lesson][+en]
 const sceneName=scenes[sim.scene][+en]
 const who=i=>t('情境角色 ','Character ')+participants[i]
 const officer=id=>t('學員 ','Trainee ')+id
 const actor=people[row]
 const paused=people.filter(p=>p.frozen).length
 const stage=ended?t('已結束','Ended'):paused===people.length?t('已暫停','Paused'):paused>0?t('部分暫停','Partly paused'):t('演練中','Live')
 const pauseLabel=actor.frozen?t('繼續動作','Resume'):t('暫停動作','Pause')
 const toggleLabel=large?t('縮回','Shrink'):t('放大','Expand')
 const feedback=ended?t('演練已結束。','Session ended.'):
  scripted?actor.frozen?t('腳本已暫停，繼續後會從這一步接著演練。','The script is paused. Resume to continue from here.'):words.responses[actor.action]:
  actor.frozen?t('角色已暫停，按「繼續動作」即可恢復。','This character is paused. Select Resume to continue.'):
  !actor.started&&lesson==='traffic'?t('選「配合查驗」觀察證件交接，再試試「拒絕配合」。','Try “Show ID” and then “Refuse” to see the responses.'):
  !actor.started?t('試試「叫囂」，再選「情緒緩和」，比較兩個畫面裡學員的反應。','Try “Shout”, then “Calm down”. Watch the trainee respond in both views.'):
  words.responses[actor.action]

 // Keep the WebGL surfaces mounted, including while switching languages or expanding.
 useEffect(()=>{
  if(!large)return
  const current=panel.current,trigger=expand.current
  const prior=document.body.style.overflow
  document.body.style.overflow='hidden'
  function escape(e){
   if(e.key==='Escape'){e.preventDefault();setLarge(false)}
   if(e.key!=='Tab')return
   const controls=Array.from(current.querySelectorAll('button:enabled,input:enabled,select:enabled,[tabindex="0"]')).filter(el=>el.getClientRects().length)
   const first=controls[0],last=controls.at(-1)
   if(document.activeElement===first&&e.shiftKey){e.preventDefault();last?.focus()}
   else if(document.activeElement===last&&!e.shiftKey){e.preventDefault();first?.focus()}
  }
  trigger?.focus({preventScroll:true})
  current.scrollTop=0
  document.addEventListener('keydown',escape)
  return ()=>{
   document.body.style.overflow=prior
   document.removeEventListener('keydown',escape)
   trigger?.focus({preventScroll:true})
  }
 },[large])
 const notified=useRef(false)
 useEffect(()=>{
  if(!ended){notified.current=false;return}
  if(notified.current)return
  notified.current=true
  if(panel.current?.contains(document.activeElement))restart.current?.focus({preventScroll:true})
  onEnd?.()
 },[ended,onEnd])
 // Give each action a full viewing window. Offscreen previews never finish in the background.
 const running=scripted&&!ended&&!paused
 useEffect(()=>{
  if(!running)return
  let timer,visible=false
  function schedule(){
   clearTimeout(timer)
   if(visible&&!document.hidden)timer=setTimeout(()=>{
    const now=eventTime()
    setSim(old=>advance(old,now))
   },4300)
  }
  const observer=new IntersectionObserver(([entry])=>{visible=entry.intersectionRatio>=.25;schedule()},{threshold:.25})
  observer.observe(panel.current.querySelector('.xc-feeds'))
  document.addEventListener('visibilitychange',schedule)
  return ()=>{observer.disconnect();clearTimeout(timer);document.removeEventListener('visibilitychange',schedule)}
 },[running,step])
 // Ending from the preparation screen must keep the session log intact.
 function end(){
  setSim(old=>old.ended?old:{...old,ended:true})
  setTools(false)
 }
 useImperativeHandle(ref,()=>({end}),[])
 function patch(values){setSim(old=>({...old,...values}))}
 function update(changes,aim=target){
  patch({people:people.map((p,j)=>row===j?{...p,...changes}:p),target:aim})
 }
 function issue(action){
  const started=eventTime()
  patch({people:people.map((p,i)=>row===i?{...p,action,started,target,frozen:false,pausedAt:null}:p),
   log:[...log,{action,target,subject:row}]})
 }
 function toggleFreeze(){
  const now=eventTime()
  if(scripted)patch({people:people.map(p=>freeze(p,now))})
  else update(freeze(actor,now))
 }
 function changeMode(next){
  if(mode===next)return
  const now=eventTime()
  const activePeople=people.map(p=>p.frozen?freeze(p,now):p)
  if(next==='manual'){patch({mode:next,people:activePeople});return}
  const action=sequence[0]
  patch({mode:next,step:0,people:activePeople.map((p,i)=>row===i?{...p,action,started:now}:p),
   log:[...log,{subject:row,target,action}]})
 }
 function reset(){
  if(ended)expand.current?.focus({preventScroll:true})
  setSim(initial({...settings,mode}));setView('overview');setTools(false)
 }
 return <figure id="dual-view" className="xp-wide">
  <div ref={panel} className={'xc-shell'+(large?' xc-expanded':'')} role={large?'dialog':'group'} aria-modal={large||undefined} aria-label={t('XR 多人情境模擬','Multi-user XR simulation')}>
   <div className="xc-main">
    <div className="xc-heading">
     <div className="xc-title"><strong>{t('圖 02　XR 多人情境模擬','Fig. 02 · Multi-user XR simulation')}</strong>
      <span className="xc-state" data-state={ended?'done':paused?'paused':'live'}>{stage}</span>
     </div>
     <button type="button" onClick={()=>setLarge(!large)} id="xc-expand" ref={expand} aria-expanded={large}>{large?<Minimize2/>:<Maximize2/>}{toggleLabel}</button>
    </div>
    <p className="demo-disclosure">{t('本示例沿用訓前設定，可獨立操作。從四位模擬學員中選一位，比較教官與學員看到的同一個場景。介面經重新設計，情境與資料均為虛構。','Try this console independently using your setup. Select one of four sample trainees to compare their view with the instructor’s. The interface is redesigned and all scenarios and data are fictional.')}</p>
    <div className="xc-plan">
     <div><strong>{lessonName}</strong> · {sceneName} · {t(people.length+' 人、'+sim.vehicles+' 輛車',people.length+' character'+(people.length===1?'':'s')+' · '+sim.vehicles+' vehicle'+(sim.vehicles===1?'':'s'))}</div>
     <div role="group" aria-label={t('控制模式','Control mode')}>
      <button type="button" id="xc-manual" disabled={ended} aria-pressed={!scripted} onClick={()=>changeMode('manual')}>{t('教官手動控制','Instructor control')}</button>
      <button type="button" id="xc-script" disabled={ended} aria-pressed={scripted} onClick={()=>changeMode('script')}>{t('預設腳本演練','Scripted run')}</button>
     </div>
    </div>
    <div className="xc-toolbar">
     <label><Video/>{t('觀察視角','Camera')}
      <select id="xc-camera" value={view} disabled={ended} onChange={e=>setView(e.target.value)}>
       {views.map((id,i)=><option key={id} value={id}>{words.views[i]}</option>)}
      </select>
     </label>
     <button type="button" id="xc-display" disabled={ended} aria-expanded={tools} onClick={()=>setTools(!tools)} aria-controls="xc-aids"><SlidersHorizontal/>{t('檢視選項','Display')}</button>
     <div className="xc-session">
      <button type="button" id="scene-reset" onClick={reset}><RotateCcw/>{t('重新演練','Restart')}</button>
      <button type="button" id="scene-end" disabled={ended} onClick={end}><Square/>{t('結束演練','End session')}</button>
     </div>
    </div>
    <div className="xc-aids" id="xc-aids" hidden={!tools}>
     <div className="xc-options">
      {words.layers.map(([i,label])=><label key={i}>
       <input id={'xc-option-'+i} type="checkbox" checked={aids[i]} disabled={ended} onChange={()=>patch({aids:aids.map((on,j)=>i===j?!on:on)})}/>{label}
      </label>)}
     </div>
     <div className="xc-light">
      {[
       ['time',t('光線','Light'),t(['日間','傍晚','入夜'],['Day','Dusk','Night'])],
       ['weather',t('天候','Weather'),t(['晴朗','多雲','下雨'],['Clear','Cloudy','Rain'])]
      ].map(([key,name,values])=><label key={key}>{name}
       <select id={'xc-'+key} value={sim[key]} disabled={ended} onChange={e=>patch({[key]:+e.target.value})}>
        {values.map((label,i)=><option key={i} value={i}>{label}</option>)}
       </select>
      </label>)}
     </div>
    </div>
    <div className="xc-workspace">
     <div className="xc-team" role="group" aria-label={t('觀察對象','Observed trainee')}>
      <strong>{t('觀察對象','Trainees')}</strong>
      {participants.map((id,i)=><button type="button" id={'xc-student-'+id} key={id} disabled={ended} aria-pressed={target===id} onClick={()=>update({target:id},id)}>
       <b>{target===id&&<Check aria-hidden="true"/>}{officer(id)}</b>
       {aids[7]&&<span className="xc-charge"><BatteryMedium aria-hidden="true"/>{charge[i]}%</span>}
      </button>)}
      <span className="xc-tip">{t('選擇學員，查看對方眼前的情境。上方的觀察視角可獨立切換。','Pick a trainee to see their view. The camera above works independently.')}</span>
     </div>
     <div className="xc-feeds">
      <div className="xc-feed">
       <div className="xc-strip"><Video/>{t('教官視角','Instructor')}<span>{view==='free'?t('拖曳旋轉，滾輪縮放','Drag to orbit, scroll to zoom'):words.views[views.indexOf(view)]}</span></div>
       <div className="duo-window" id="xc-instructor">
        <Checkpoint view={view} sim={sim} trainee={false}/>
       </div>
      </div>
      <div className="xc-feed">
       <div className="xc-strip"><Eye/>{officer(target)}<span>{t('VR 第一視角','VR · First person')}</span></div>
       <div className="duo-window" id="xc-trainee">
        <Checkpoint view={target} sim={sim} trainee/>
        {actor.started>0&&!actor.frozen&&!ended&&<div className="xc-voice" key={row+'-'+actor.started}>{officer(target)}{'　'}{words.speech[actor.action]}</div>}
       </div>
      </div>
      <div className="xc-response" role="status" data-paused={actor.frozen}>
       <strong>{who(row)} · {words.actions[actor.action]}{actor.frozen?t('（暫停中）',' (paused)'):''}<ArrowRight aria-hidden="true"/>{officer(target)}</strong>
       <span>{feedback}</span>
      </div>
     </div>
     <div className="xc-commands" role="group" aria-label={t('角色行為','Character actions')}>
      {scripted?<div className="xc-script">
       <strong>{who(row)} · {step+1} / {sequence.length}</strong>
       <ol>{sequence.map((action,i)=><li key={action} aria-current={step===i?'step':undefined}><span>{String(i+1).padStart(2,'0')}</span>{words.actions[action]}{i<step&&<Check aria-hidden="true"/>}</li>)}</ol>
       <button type="button" disabled={ended} id="xc-script-pause" onClick={toggleFreeze}>{paused?<Play/>:<Pause/>}{paused?t('繼續腳本','Resume script'):t('暫停腳本','Pause script')}</button>
       <button type="button" disabled={ended||!!paused} id="xc-next" onClick={()=>setSim(advance(sim,eventTime()))}>{step+1===sequence.length?t('完成演練','Finish session'):t('下一步','Next step')}<ArrowRight/></button>
      </div>:<>
      <div className="xc-tabs">
       {people.map((p,i)=><button type="button" key={i} id={'xc-tab-'+i} data-paused={p.frozen} aria-pressed={row===i} disabled={ended} onClick={()=>patch({selected:i,target:p.target})}>
        <b>{row===i&&<Check aria-hidden="true"/>}{who(i)}</b><span>{p.frozen?t('暫停中','Paused'):words.actions[p.action]}</span>
       </button>)}
      </div>
      {words.groups.map(([name,actions])=><div className="xc-group" key={actions[0]} role="group" aria-label={name}>
       <strong>{name}</strong>
       <div>{actions.map(action=><button type="button" key={action} id={'xc-action-'+action} disabled={ended} aria-pressed={actor.action===action&&!actor.frozen} onClick={()=>issue(action)}>{words.actions[action]}</button>)}</div>
      </div>)}
      <button type="button" disabled={ended} data-paused={actor.frozen} id="xc-pause" aria-label={who(row)+' · '+pauseLabel} onClick={toggleFreeze}>{actor.frozen?<Play/>:<Pause/>}{pauseLabel}</button>
      </>}
     </div>
     {ended&&<div className="xc-end">
      <div><strong><Check/>{t('演練已結束','Session ended')}</strong>
       <span>{t('本次共記錄 '+log.length+' 個動作。','Actions in this session · '+log.length)}</span>
       {log.length>0&&<ol>{log.slice(-3).map((evt,i)=><li key={i}>{who(evt.subject)} · {words.actions[evt.action]}<ArrowRight/>{officer(evt.target)}</li>)}</ol>}
       <button type="button" id="xc-to-report" onClick={()=>{
        setLarge(false)
        requestAnimationFrame(()=>{
         const section=document.getElementById('report')
         if(!section)return
         section.focus({preventScroll:true})
         section.scrollIntoView({block:'start'})
        })
       }}>{t('查看訓後報告範例','Review a sample report')}<ArrowRight/></button>
       <button type="button" ref={restart} id="xc-restart" onClick={reset}><RotateCcw/>{t('重新演練','Restart')}</button>
      </div>
     </div>}
    </div>
   </div>
  </div>
  <figcaption>{scripted?t('腳本會依序切換角色動作。你可以暫停觀察，或切換到手動控制，從目前的情境接手。','The script advances automatically. Pause to observe, or switch to instructor control to take over.'):t('選擇角色動作，再切換觀察對象，比較學員看到的畫面。教官視角可獨立切換，對話以字幕呈現。','Choose a character action and switch trainees to compare views. The instructor camera is independent. Dialogue appears as captions.')}</figcaption>
  <details className="duo-reflinks"><summary>{t('查看 VR 證件查驗的調整','How I revised the ID check in VR')}</summary>
   <p>{t('教官與監審人員試用後，我把證件與查驗資料並排放在學員的 VR 畫面，讓學員可以逐項核對。','After instructors and reviewers tried the ID check, I placed the ID and the lookup result side by side in VR for trainees to compare.')}</p>
   <div className="gallery"><ZoomImage src="/images/xrcheck.jpg" width={1152} height={648} alt={t('學員接取證件的第一人稱視角，AI 情境示意','Receiving an ID in VR · AI illustration')}/></div>
  </details>
 </figure>
}
