import {useState,useEffect,useRef,useImperativeHandle} from 'react'
import {Maximize2,Minimize2,RotateCcw,SlidersHorizontal,Check,Video,Eye,BatteryMedium,Square,ArrowRight,Pause,Play,TriangleAlert,CloudSun,SunMedium} from 'lucide-react'
import {useEnglish} from './language.js'
import {ZoomImage} from './Widgets.jsx'
import {lessonNames,scenes} from './xr-settings.js'
import Checkpoint from './Checkpoint.jsx'
import {initial,phases,choices,runStage,issue,advance,changeMode,toggleFreeze,toggleScript,selectActor,selectTarget,participants} from './xr-stages.js'
import './styles/dual9.css'
import './styles/scenario.css'

// Fictional learner equipment and a single low battery for the walkthrough.
const charge=[92,85,78,12]
const views=['overview','top','free',...participants]
const eventTime=()=>performance.now()
function Kit({en}){
 const gear=en?['Trainer','Baton','Spray','Stun device']:['訓練槍','警棍','噴霧','電擊器']
 return <span className="xc-kit">{gear.map(name=><span key={name}><Check aria-hidden="true"/>{name}</span>)}</span>
}
function labels(t){
 return {
  views:[t('場景全貌','Overview'),t('上方觀察','Overhead'),t('自由移動','Free camera'),...participants.map(o=>t('學員 '+o+' 的視角','Trainee '+o+' · POV'))],
  layers:[
   [0,t('槍口方向','Muzzle direction')],[1,t('學員視野','Field of view')],[2,t('彈道軌跡','Trajectory')],[3,t('人物間距','Distance')],
   [4,t('教官端場域邊界','Instructor boundary')],[5,t('學員端活動邊界','Trainee boundary')],
   [6,t('槍械紅點','Laser marker')],[7,t('裝備狀態','Equipment status')]
  ],
  actions:{
   talk:t('交談','Talk'),id:t('配合查驗','Show ID'),finish:t('結束交談','End chat'),
   refuse:t('拒絕配合','Refuse'),yell:t('叫囂','Shout'),calm:t('情緒緩和','Calm down'),
   leave:t('突然離開','Run off'),threat:t('出現威脅','Threat'),stop:t('停止對抗','Stand down'),reset:t('恢復正常','Relax')
  },
  responses:{
   talk:t('學員向角色說明來意。','The trainee explains the reason for the check.'),
   id:t('角色抽出證件，學員伸手準備接取。','The character presents an ID and the trainee reaches out.'),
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
 const panel=useRef(null),expand=useRef(null),restart=useRef(null),track=useRef(null)
 const {people,target,aids,ended,mode,step,lesson,log}=sim
 const scripted=mode==='script',locked=scripted||ended
 const lessonName=lessonNames[lesson][+en]
 const sceneName=scenes[sim.scene][+en]
 const who=i=>t('角色 ','Role ')+participants[i]
 const officer=id=>t('學員 ','Trainee ')+id
 const actor=people[row]
 const paused=people.filter(p=>p.frozen).length
 const stage=ended?t('已結束','Ended'):paused===people.length?t('已暫停','Paused'):paused>0?t('部分暫停','Partly paused'):t('演練中','Live')
 const toggleLabel=large?t('縮回','Shrink'):t('放大','Expand')
 const phaseName=k=>phases[k][+en]
 const feedback=ended?t('演練已結束。','Session ended.'):
  sim.scriptPaused?t('腳本已暫停。','Script paused.'):
  actor.frozen?t('已靜止。解除靜止可繼續，也可以直接指定新動作。','On hold. Release to resume or choose a new action.'):
  !actor.started?t('點「情境一」看兩人同時反應，或點角色 A 的「配合查驗」只讓他出示證件。','Try Level 1 for the whole group, or choose Show ID for Role A only.'):
  words.responses[actor.action]
 function drive(change,...args){
  const now=eventTime()
  setSim(old=>change(old,...args,now))
 }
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
 // Keep the active script column visible without scrolling the entire document.
 useEffect(()=>{
  const board=track.current
  if(!board||!scripted||ended)return
  const cell=board.querySelector('#xc-stage-'+step)
  const first=board.querySelector('th')
  if(!cell||!first)return
  const bounds=board.getBoundingClientRect(),column=cell.getBoundingClientRect()
  const minX=bounds.left+first.offsetWidth+3
  if(column.left<minX)board.scrollLeft-=minX-column.left
  else if(column.right>bounds.right-4)board.scrollLeft+=column.right-bounds.right+4
 },[scripted,step,ended])
 // Give each action a full viewing window. Offscreen previews never finish in the background.
 const running=scripted&&!ended&&!sim.scriptPaused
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
 function reset(){
  if(ended)expand.current?.focus({preventScroll:true})
  if(track.current)track.current.scrollLeft=0
  setSim(initial({...settings,mode},eventTime()));setView('overview');setTools(false)
 }
 return <figure id="dual-view" className="xp-wide">
  <div ref={panel} className={'xc-shell'+(large?' xc-expanded':'')} role={large?'dialog':'group'} aria-modal={large||undefined} aria-label={t('XR 多人情境模擬','Multi-user XR simulation')}>
   <div className="xc-main">
    <div className="xc-heading">
     <div className="xc-title">
      <strong>{lessonName}</strong><span className="xc-place">{sceneName}</span>
      <span className="xc-state" data-state={ended?'done':paused?'paused':'live'}>{stage}</span>
     </div>
     <div className="xc-session">
      <button type="button" id="scene-reset" onClick={reset}><RotateCcw/>{t('重新演練','Restart')}</button>
      <button type="button" id="scene-end" disabled={ended} onClick={end}><Square/>{t('結束演練','End session')}</button>
      <button type="button" onClick={()=>setLarge(!large)} id="xc-expand" ref={expand} aria-expanded={large}>{large?<Minimize2/>:<Maximize2/>}{toggleLabel}</button>
     </div>
    </div>
    <div className="xc-notice">{t('教官臺互動示範　／　學員、設備、行為與輔助圖層均為模擬資料。','Instructor console demo · Trainees, equipment, actions and overlays are simulated.')}</div>
    <div className="xc-roster" role="group" aria-label={t('學員與裝備，選擇目標員警','Trainees and equipment · Select target officer')}>
     {participants.map((id,i)=><button type="button" id={'xc-student-'+id} key={id} disabled={ended} aria-pressed={target===id} onClick={()=>drive(selectTarget,id)}>
      <span className="xc-officer"><b>{officer(id)}</b>
       {aids[7]&&<span className="xc-charge" data-low={charge[i]<15}><BatteryMedium/>{charge[i]}%</span>}
      </span>
      {aids[7]&&<Kit en={en}/>}
     </button>)}
    </div>
    {aids[7]&&!ended&&charge.map((power,i)=>power<15&&<div key={i} className="xc-alert" role="status">
      <TriangleAlert/>{officer(participants[i])}{t(' 的頭盔電量低於 15%，請充電或更換電池。',' · Headset below 15%. Charge or replace the battery.')}
    </div>)}
    <div className="xc-bar">
     <div className="xc-cluster" role="group" aria-label={t('視角與輔助顯示','Camera and overlays')}>
      <label><Video/>{t('教官視角','Instructor')}
       <select id="xc-camera" value={view} disabled={ended} onChange={e=>setView(e.target.value)}>
        {views.map((id,i)=><option key={id} value={id}>{words.views[i]}</option>)}
       </select>
      </label>
      <button type="button" id="xc-display" disabled={ended} aria-expanded={tools} onClick={()=>setTools(!tools)} aria-controls="xc-aids">
       <SlidersHorizontal/>{t('輔助顯示','Overlays')}<span>{aids.filter(Boolean).length}/8</span>
      </button>
     </div>
     <div className="xc-cluster xc-sky" role="group" aria-label={t('場景環境','Environment')}>
      {[
       ['time',<SunMedium key="sun"/>,t('時段','Time'),t(['白天','黃昏','夜晚'],['Day','Dusk','Night'])],
       ['weather',<CloudSun key="cloud"/>,t('天氣','Weather'),t(['晴天','陰天','雨天'],['Clear','Cloudy','Rain'])]
      ].map(([key,icon,name,values])=><label key={key}>{icon}{name}
       <select id={'xc-'+key} value={sim[key]} disabled={ended} onChange={e=>patch({[key]:+e.target.value})}>
        {values.map((label,i)=><option key={i} value={i}>{label}</option>)}
       </select>
      </label>)}
     </div>
    </div>
    <div className="xc-aids" id="xc-aids" hidden={!tools}>
     <div className="xc-options">
      {words.layers.map(([i,label])=><label key={i}>
       <input id={'xc-option-'+i} type="checkbox" checked={aids[i]} disabled={ended} onChange={()=>patch({aids:aids.map((on,j)=>i===j?!on:on)})}/>{label}
      </label>)}
     </div>
    </div>
    <div className="xc-workspace">
     <div className="xc-feeds">
      <div className="xc-feed">
       <div className="xc-strip"><Video/>{t('教官視角','Instructor')}<span>{view==='free'?t('拖曳旋轉，滾輪縮放','Drag to orbit · Scroll to zoom'):words.views[views.indexOf(view)]}</span></div>
       <div className="duo-window" id="xc-instructor"><Checkpoint view={view} sim={sim} trainee={false}/></div>
      </div>
      <div className="xc-feed">
       <div className="xc-strip"><Eye/>{officer(target)}<span>{t('VR 第一視角','Headset view')}</span></div>
       <div className="duo-window" id="xc-trainee">
        <Checkpoint view={target} sim={sim} trainee/>
        {actor.started>0&&!actor.frozen&&!ended&&<div className="xc-voice" key={row+'-'+actor.started}>{officer(target)}{'　'}{words.speech[actor.action]}</div>}
       </div>
      </div>
      <div className="xc-response" role="status" data-paused={actor.frozen}>
       <strong>{who(row)} · {words.actions[actor.action]}{actor.frozen?t('（靜止）',' (held)'):''}<ArrowRight aria-hidden="true"/>{officer(target)}</strong>
       <span>{feedback}</span>
      </div>
     </div>
     <div className="xc-command">
      <div className="xc-runbar">
       <div className="xc-selection" role="group" aria-label={t('控制模式','Control mode')}>
        <button type="button" id="xc-manual" disabled={ended} aria-pressed={!scripted} onClick={()=>drive(changeMode,'manual')}>{t('手動控制','Manual')}</button>
        <button type="button" id="xc-script" disabled={ended} aria-pressed={scripted} onClick={()=>drive(changeMode,'script')}>{t('預設腳本','Script')}</button>
       </div>
       <div className="xc-phase">{t('主流程','Group')}<strong>{phaseName(step)}</strong></div>
       <label>{t('目標員警','Target officer')}
        <select id="xc-target" value={target} disabled={ended} onChange={e=>drive(selectTarget,e.target.value)}>
         {participants.map(id=><option key={id} value={id}>{officer(id)}</option>)}
        </select>
       </label>
      </div>
      {scripted?<div className="xc-explain">
       <button type="button" disabled={ended} id="xc-script-pause" onClick={()=>drive(toggleScript)}>{sim.scriptPaused?<Play/>:<Pause/>}{sim.scriptPaused?t('繼續腳本','Resume'):t('暫停腳本','Pause')}</button>
       <button type="button" disabled={ended||sim.scriptPaused} id="xc-next" onClick={()=>drive(advance)}>{step+1===phases.length?t('完成演練','Finish'):t('下一階段','Next stage')}<ArrowRight/></button>
       <span>{t('切到手動控制即可接手目前的階段。','Switch to Manual to take over this stage.')}</span>
      </div>:<div className="xc-explain">{t('點階段名稱，所有未靜止的角色會一起執行。點個別動作，只有該角色會立即反應並記住選項。','Select a column header to run the group. Select an action to play and save it for just that role.')}</div>}
      <div ref={track} className="xc-track" tabIndex={0} role="region" aria-label={t('七階段角色控制表，可水平捲動','Seven-stage controls. Scroll horizontally.')}>
       <table className="xc-board">
        <thead><tr><th scope="col">{t('角色控制','Characters')}</th>
         {phases.map(([zh,english],k)=><th scope="col" key={k}><button type="button" disabled={locked} id={'xc-stage-'+k} aria-pressed={step===k} onClick={()=>drive(runStage,k)} aria-label={t('全體執行','Run group · ')+phaseName(k)}>
          {en?english:zh}
         </button></th>)}
        </tr></thead>
        <tbody>{people.map((p,i)=><tr key={i}>
         <th scope="row">
          <button type="button" id={'xc-row-'+i} disabled={ended} aria-pressed={row===i} onClick={()=>drive(selectActor,i)} aria-label={t('觀察','Observe ')+who(i)} title={t('觀察','Observe ')+who(i)}><Eye/>{who(i)}</button>
          <label><input type="checkbox" id={'xc-freeze-'+i} checked={!!p.frozen} disabled={locked} onChange={()=>drive(toggleFreeze,i)} aria-label={who(i)+t(' 靜止',' hold')}/>{t('靜止','Hold')}</label>
         </th>
         {choices.map((pair,k)=><td key={k} data-current={p.stage===k} data-frozen={p.frozen}>
          {pair.map(action=><button type="button" key={action} id={['xc-act',i,k,action].join('-')} aria-pressed={p.choices[k]===action}
            title={[who(i),phaseName(k),words.actions[action]].join(' · ')}
            aria-label={[who(i),phaseName(k),words.actions[action]].join(' · ')}
            disabled={locked} onClick={()=>drive(issue,i,k,action)}><i aria-hidden="true"/>{words.actions[action]}</button>)}
         </td>)}
        </tr>)}</tbody>
       </table>
      </div>
      <div className="xc-key"><span>{t('色塊代表執行中，圓點代表已選動作。','Shading shows the current action. Dots show saved choices.')}</span><span>{t('左右滑動查看其餘階段','Swipe for more stages')}</span></div>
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
  <figcaption>{t('圖 02　教官臺與學員第一視角同步演練。點選學員可切換目標員警，教官視角仍可獨立調整。','Fig. 02 · Both views share one simulation. Select a trainee to switch target officers independently of the instructor camera.')}</figcaption>
  <details className="duo-reflinks"><summary>{t('查看 VR 證件查驗的調整','How I revised the ID check in VR')}</summary>
   <p>{t('教官與監審人員試用後，我把證件與查驗資料並排放在學員的 VR 畫面，讓學員可以逐項核對。','After instructors and reviewers tried the ID check, I placed the ID and the lookup result side by side in VR for trainees to compare.')}</p>
   <div className="gallery"><ZoomImage src="/images/xrcheck.jpg" width={1152} height={648} alt={t('學員接取證件的第一人稱視角，AI 情境示意','Receiving an ID in VR · AI illustration')}/></div>
  </details>
 </figure>
}
