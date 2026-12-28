import {useState} from 'react'
import reportStyles from './styles/report13.css?inline'
import {ArrowLeft, FileText, Play, RotateCcw, ZoomIn, ZoomOut} from 'lucide-react'
import {useEnglish} from './language.js'
import XrLesson from './XrLesson.jsx'
import { defaultSettings, lessonNames, modeNames, scenes } from './xr-settings.js'
import ReplayScene from './ReplayScene.jsx'

const gear=[['模擬噴霧','Spray'],['訓練短棍','Baton'],['電擊器','Stun device'],['訓練槍','Trainer']]
const parts=[['腹部','Abdomen',50,40],['胸部','Chest',50,26],['左肩','Left shoulder',68,22],['左臂','Left arm',79,36],['右肩','Right shoulder',32,22],['右腿','Right leg',38,66]]
const reactions={
  threat:['角色情緒激動，向學員逼近。','The character approaches the trainee.'],
  stop:['角色停止對抗，學員確認現場狀況。','The character stands down. The trainee checks the scene.'],
  calm:['角色情緒緩和，學員放低手勢。','The character calms down and the trainee lowers their hand.'],
  leave:['角色轉身離開，學員轉向並出聲提醒。','The character runs off. The trainee turns and calls out.']
}
// A synthetic event starts a five-second illustration. The chart samples are ten seconds apart.
const events=[
  {taken:[[90,4,'threat']],used:[[[100,1,'stop'],[260,3,'leave']],[[190,5,'calm']],[],[[400,2,'stop']]]},
  {taken:[[60,3,'threat'],[220,5,'threat']],used:[[[70,1,'calm']],[[120,4,'leave'],[230,0,'stop']],[[300,5,'stop']],[]]},
  {taken:[[130,0,'threat']],used:[[[140,2,'calm']],[],[[290,3,'stop']],[[160,0,'leave'],[420,1,'stop']]]}
]
const clock=seconds=>String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0')
const traineeCode=i=>['P-08','P-16','P-31'][i]
const pulse=Array.from({length:61},(_,i)=>Math.round(99+19*Math.sin(i/16)-10*Math.cos(i/6)+4*Math.sin(i*.8)))
function amount(student,kind,tick){
  if(!kind)return Math.max(80,pulse[tick]+student*3+Math.round(student*2*Math.cos(tick*.7)))
  const variation=[0,.06,-.02,.03,.10,-.02,.01,.05,-.11,.04,.07,-.03][tick%12]
  return (36.4+variation+student*.1).toFixed(1)
}

function Meter({kind,student,pos,inspect,zoom,setZoom}){
  const en=useEnglish()
  const min=kind?36:80, max=kind?37:140
  const title=kind?(en?'Temperature':'體溫'):(en?'Heart rate':'心率'), unit=kind?'°C':'bpm'
  const start=zoom===null?0:zoom, count=zoom===null?60:12
  const y=tick=>6+70*(max-amount(student,kind,tick))/(max-min)
  const x=tick=>100*(tick-start)/count
  const values=kind?['37.0','36.5','36.0']:['140','120','100','80']
  const reading=clock(pos*10)+' ｜ '+amount(student,kind,pos)+' '+unit
  function track(event){
    const bounds=event.currentTarget.getBoundingClientRect()
    if(bounds.width>0)inspect(start+Math.max(0,Math.min(count,Math.round((event.clientX-bounds.left)*count/bounds.width))))
  }
  return <div className="xp-module xp-chart">
    <div className="xp-chart-top"><b>{title} ({unit})</b><span id={'xr-reading-'+kind}>{reading}</span><small>{en?'Sample':'模擬值'}</small></div>
    <div className="xp-graph">
      <div className="xp-axis">{values.map((v,i)=><span key={v} style={{top:(6+i*70/(values.length-1))+'%'}}>{v}</span>)}</div>
      <div className="xp-plot">
        <svg width="100%" height="100%" aria-hidden="true">
          {values.map((v,i)=><line key={v} x1="0" x2="100%" y1={(6+i*70/(values.length-1))+'%'} y2={(6+i*70/(values.length-1))+'%'} stroke="#dfe9ee"/>)}
          {Array.from({length:zoom===null?6:5},(_,i)=>{
            const tick=start+i*(zoom===null?12:3)
            return <g key={i}><line x1={x(tick)+'%'} x2={x(tick)+'%'} y1="6%" y2="76%" stroke="#e0eaed"/><text x={x(tick)+'%'} y="96%" textAnchor="middle">{clock(tick*10)}</text></g>
          })}
          <line x1={x(pos)+'%'} x2={x(pos)+'%'} y1="0%" y2="79%" stroke="#1597a8" strokeDasharray="4 3"/>
          {Array.from({length:count+1},(_,i)=><circle key={i} cx={x(start+i)+'%'} cy={y(start+i)+'%'} r={start+i===pos?4:2.3} fill="#1197a8"/>)}
          <circle cx={x(pos)+'%'} cy={y(pos)+'%'} r="6" stroke="#1597a8" fill="none"/>
        </svg>
        <input id={'xr-range-'+kind} type="range" min={start} max={start+count} value={pos} aria-label={title} aria-valuetext={reading} onChange={e=>inspect(+e.target.value)} onPointerMove={e=>{if(e.pointerType==='mouse')track(e)}}/>
      </div>
    </div>
    <div className="xp-chart-foot"><span>{en?'Time (mm:ss)':'時間（分：秒）'}</span>
      <button id={'xr-zoom-'+kind} aria-pressed={zoom!==null} onClick={()=>setZoom(zoom===null?Math.max(0,Math.min(48,pos-6)):null)}>{zoom===null?<><ZoomIn/>{en?'Zoom in':'放大區段'}</>:<><ZoomOut/>{en?'Full range':'完整區段'}</>}</button>
    </div>
  </div>
}

function BodyMap({name,rows,selected}){
  const fill='xr-'+name+'-volume'
  return <div className="xp-human" aria-hidden="true">
    <svg viewBox="0 0 100 180">
      <defs>
        <linearGradient id={fill}>
          <stop stopColor="#a8b7c0"/><stop offset=".36" stopColor="#edf2f5"/><stop offset=".68" stopColor="#d8e0e5"/><stop offset="1" stopColor="#92a4af"/>
        </linearGradient>
      </defs>
      <ellipse cx="50" cy="175" rx="33" ry="3" fill="#e8edef"/>
      <g fill={'url(#'+fill+')'} stroke="#a3b3bc" strokeWidth=".65">
        {[false,true].map(mirror=><g key={String(mirror)} transform={mirror?'translate(100 0) scale(-1 1)':undefined}>
          <path d="M31 80Q27 93 31 108L33 124Q30 135 35 148L37 165Q31 169 28 173Q26 177 42 175L45 171L43 165L46 136L45 125L50 91Z"/>
          <path d="M30 31Q20 31 20 49L18 64Q14 69 15 85L12 91Q12 101 18 102L17 94L19 98L20 92L19 86Q25 76 25 65L31 47Z"/>
        </g>)}
        <path d="M43 21L42 26L28 32Q25 38 31 52L34 68L30 81Q32 89 50 93Q68 89 70 81L66 68L69 52Q75 38 72 32L58 26L57 21Z"/>
        <path d="M40 14Q38 2 50 2Q62 2 60 14L59 18Q55 26 50 26Q45 26 41 18Z"/>
      </g>
      <g fill="none" stroke="#9eafb9" strokeWidth=".8">
        <path d="M42 12L47 13M53 13L58 12M50 13L49 17H51M47 20H53M35 31L50 35L65 31M31 46Q40 51 50 48Q60 51 69 46M50 38V61M35 69Q50 74 65 69M35 124Q39 128 43 124M57 124Q61 128 65 124"/>
      </g>
    </svg>
    {rows.map(([,part],i)=>selected.includes(i)&&<b key={i} style={{left:parts[part][2]+'%',top:parts[part][3]+'%'}}>{i+1}</b>)}
  </div>
}

function RecordList({rows,selected,toggle,play,impact=false,active}){
  const en=useEnglish(), name=impact?'impact':'use'
  const region=impact?(en?'Impact area':'受擊位置'):(en?'Contact area':'命中位置')
  const actor=en?'Character A':'角色 A'
  return <div className="xp-log">
    <div className="rp-body">
      <small>{region}</small>
      <BodyMap name={name} rows={rows} selected={selected}/>
    </div>
    <table aria-label={impact?(en?'Impacts':'受擊紀錄'):(en?'Equipment events':'警具操作紀錄')}>
      <thead><tr>
        <th scope="col">{en?'Show':'顯示'}</th><th scope="col">{en?'No.':'編號'}</th>
        <th scope="col">{en?'Time':'時間'}</th><th scope="col">{en?'Area':'部位'}</th>
        <th scope="col">{impact?(en?'Source':'來源'):(en?'Target':'目標')}</th>
      </tr></thead>
      <tbody>
        {rows.map(([sec,part],i)=>{
          const id=name+'-'+i, area=parts[part][+en]
          return <tr key={id}>
            <td><label><input type="checkbox" id={'xr-'+id} checked={selected.includes(i)} onChange={()=>toggle(i)}
              aria-label={(en?'Show marker ':'顯示標記 ')+(i+1)+' · '+region+' · '+area}/></label></td>
            <td>{i+1}</td>
            <td><button id={'xr-play-'+id} aria-current={active===id?'true':undefined} aria-label={(en?'Play event at ':'回放 ')+clock(sec)+' · '+region+' '+area} onClick={()=>play(id,rows[i])}><Play aria-hidden="true"/>{clock(sec)}</button></td>
            <td>{area}</td><td>{actor}</td>
          </tr>
        })}
        {!rows.length&&<tr><td className="xp-empty" colSpan={5}>{en?'No events for this device.':'這位學員未使用此項警具。'}</td></tr>}
      </tbody>
    </table>
  </div>
}

function downloadFile(student,en,settings){
  const data=events[student]
  const header=en?['Sample XR report','Trainee '+('ABC'[student]),traineeCode(student)]:['XR 講評示例','學員 '+('ABC'[student]),traineeCode(student)]
  header.push(lessonNames[settings.lesson][+en],scenes[settings.scene][+en],modeNames[settings.mode][+en])
  const rows=[header,[],en?['Event','Time','Source','Target','Area','Example scene']:['類型','時間','來源','對象','位置','模擬情境']]
  function records(name,entries,impact=false){
    const actor=en?'Character A':'情境角色 A',person=traineeCode(student)
    const pair=impact?[actor,person]:[person,actor]
    entries.forEach(([sec,part,action])=>rows.push([name,clock(sec),...pair,parts[part][+en],reactions[action][+en]]))
  }
  records(en?'Impact':'受擊',data.taken,true)
  data.used.forEach((list,i)=>records(gear[i][+en],list))
  rows.push([],en?['Time','Heart rate (bpm)','Temperature (°C)']:['時間','心率 (bpm)','體溫 (°C)'])
  pulse.forEach((_,tick)=>rows.push([clock(tick*10),amount(student,0,tick),amount(student,1,tick)]))
  const url=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}))
  const a=document.createElement('a')
  a.href=url;a.download='XR-demo-'+('ABC'[student])+'.csv'
  document.body.appendChild(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),30000)
}
function summary(rows,selected,en){
  return rows.map((event,i)=>selected.includes(i)?(i+1)+' '+parts[event[1]][+en]:null).filter(Boolean).join(en?', ':'、')||(en?'No markers':'無標記')
}
function Playback({clip,play,target,tool,close,settings}){
  const en=useEnglish()
  const [sec,part,action]=clip.row
  const label=clip.id.startsWith('use')?gear[tool][+en]:(en?'Impact':'受擊')
  return <div className="xp-module xp-playback" id="xr-playback" role="region" aria-labelledby="xr-clip-title" onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();close()}}}>
    <div className="xp-flex">
      <strong id="xr-clip-title">{en?'Web · Historical replay':'Web 歷史回放'}</strong>
      <button id="xr-return" onClick={close}><ArrowLeft/>{en?'Back to report':'返回報告'}</button>
    </div>
    <div className="rp-reel">
      <div>
        <div className="xp-screen">
          <ReplayScene settings={settings} key={clip.key} action={action} target={target}/>
        </div>
        <div className="xp-time">
          <span>{clock(sec)}</span>
          <div className="xp-track"><div key={clip.key}/></div>
          <span>{clock(sec+5)}</span>
        </div>
      </div>
      <div className="rp-comment">
        <b>{(en?'Trainee ':'學員 ')+target} · {label} · {parts[part][+en]}</b>
        <div aria-live="polite">{reactions[action][+en]}</div>
        <button id="xr-replay" onClick={()=>play(clip.id,clip.row)}><RotateCcw/>{en?'Replay 5 s':'重播 5 秒'}</button>
        <small>{en?'The original system opens replays separately on the web. This portfolio links sample events to 3D illustrations of the response. No actual session footage is shown.':'原系統需另開 Web 歷史回放。作品集將事件時間連到 3D 示意片段，僅展示角色與學員的反應，未使用實際訓練影像。'}</small>
      </div>
    </div>
  </div>
}

function focusReportControl(id){
  if(typeof window==='undefined')return
  window.requestAnimationFrame(()=>{
    const el=document.getElementById(id)
    if(!el||!el.getClientRects().length)return
    el.focus({preventScroll:true})
    const target=id==='xr-return'?document.getElementById('xr-playback'):el
    if(target)target.scrollIntoView({block:'center',behavior:'instant'})
  })
}

export default function XrReport({settings=defaultSettings}={}){
  const en=useEnglish()
  const [student,setStudent]=useState(0)
  const [tool,setTool]=useState(0)
  const [taken,setTaken]=useState([0])
  const [used,setUsed]=useState([0])
  const [pos,setPos]=useState(9)
  const [zoom,setZoom]=useState(null)
  const [step,setStep]=useState(0)
  const [clip,setClip]=useState(null)
  const [reviewed,setReviewed]=useState(null)
  const data=events[student]
  const person=(en?'Trainee ':'學員 ')+'ABC'[student]
  const toggle=(items,index)=>items.includes(index)?items.filter(x=>x!==index):[...items,index]
  function changeStudent(id){
    setStudent(id);setTool(0);setPos(events[id].taken[0][0]/10);setZoom(null);setStep(0)
    setTaken([0]);setUsed([0]);setClip(null);setReviewed(null)
  }
  function changeTool(id){
    setTool(id);setUsed(data.used[id].length?[0]:[]);setStep(1)
    if(reviewed?.startsWith('use'))setReviewed(null)
    if(clip?.id.startsWith('use'))setClip(null)
  }
  function play(id,row,trigger='xr-play-'+id){
    if(!clip)focusReportControl('xr-return')
    setReviewed(id)
    setClip(last=>({id,row,trigger:last?.trigger||trigger,key:(last?.key||0)+1}))
    const tick=row[0]/10
    setPos(tick)
    if(zoom!==null&&(tick<zoom||tick>zoom+12))setZoom(Math.max(0,Math.min(48,tick-6)))
    setStep(3)
  }
  function close(){
    const trigger=clip.trigger
    setClip(null)
    focusReportControl(trigger)
  }
  const note=[
    en?'Select a trainee, then choose an event time to open the replay.':'切換學員查看紀錄，點選表格中的時間即可開啟歷史回放。',
    gear[tool][+en]+' · '+summary(data.used[tool],used,en)+(en?'. Impact markers stay visible.':'。學員自身的受擊標記保持不變。'),
    (en?'Impact · ':'受擊 · ')+summary(data.taken,taken,en)+(en?'. The numbers match the selected markers.':'。標記編號與勾選的紀錄相同。'),
    clock(pos*10)+'　'+amount(student,0,pos)+' bpm　'+amount(student,1,pos)+' °C　'+(en?'Both readings share one time cursor.':'心率與體溫顯示同一時間的讀數。'),
    en?'The CSV includes this trainee’s full simulated log and readings.':'已為這位學員建立 CSV，包含全部模擬事件與生理紀錄。'
  ]
  return <figure className="xp-figure xp-debrief">
    <style>{reportStyles}</style>
    <div className="xr-static sample-note">
      <strong>{en?'Sample debrief · Trainee A':'講評示例 · 學員 A'}</strong>
      <ul>
        <li>{en?'01:30 · The trainee’s right shoulder is marked in the impact log.':'01:30　學員右肩出現受擊紀錄。'}</li>
        <li>{en?'01:40 · The equipment log shows a spray event.':'01:40　器材紀錄顯示學員使用模擬噴霧。'}</li>
        <li>{en?'The instructor can use the timestamps to review the sequence with the trainee. The interactive portfolio adds short 3D illustrations.':'教官可依時間回顧這段過程，和學員討論當時看到什麼、為何做出這個判斷。互動版另以 3D 片段示意。'}</li>
      </ul>
    </div>
    <div className="xr-interactive" lang={en?'en':'zh-Hant'}>
      <div className="xp-toolbar"><strong>{en?'03　Training report':'03　訓練結算報告'}</strong>
        <button id="xr-report-reset" onClick={()=>changeStudent(0)}><RotateCcw/>{en?'Reset':'重新示範'}</button>
      </div>
      <div className="xp-surface">
        <div className="xp-flex xp-profile">
          <div className="xp-picks" role="group" aria-label={en?'Trainees':'學員'}>{['A','B','C'].map((s,i)=><button id={'xr-student-'+i} aria-pressed={i===student} key={i} onClick={()=>changeStudent(i)}>{(en?'Trainee ':'學員 ')+s}</button>)}</div>
          <button id="xr-download" className="xp-primary" onClick={()=>{downloadFile(student,en,settings);setStep(4)}}><FileText/>{en?'Report (CSV)':'下載結算報告'}</button>
        </div>
        {clip&&<Playback settings={settings} clip={clip} target={'ABC'[student]} play={play} tool={tool} close={close}/>}
        <div hidden={!!clip}>
          <div className="xp-module rp-profile">
            <div>
              <strong>{en?'Trainee and setting':'學員與場景'}</strong>
              <div className="rp-meta"><b id="xr-name">{person}</b><span>{en?'ID ':'編號 '}{traineeCode(student)}</span><span>{en?'Demo unit':'示範單位'}</span></div>
            </div>
            <div className="rp-scene">
              <div id="xr-report-lesson">
                <strong>{lessonNames[settings.lesson][+en]} · 10:00</strong>
                <div>{scenes[settings.scene][+en]} · {modeNames[settings.mode][+en]}</div>
              </div>
              <XrLesson en={en}/>
            </div>
          </div>
          <div className="xp-review">
            <div className="xp-module xp-records">
              <strong>{en?'Impacts on trainee':'學員受擊紀錄'}</strong>
              <RecordList rows={data.taken} selected={taken} impact active={reviewed} play={play} toggle={i=>{setTaken(toggle(taken,i));setStep(2)}}/>
            </div>
            <div className="xp-module xp-records">
              <strong>{en?'Equipment use':'警具操作紀錄'}</strong>
              <div className="xp-picks" role="group" aria-label={en?'Equipment':'警具類別'}>{gear.map((item,i)=><button id={'xr-tool-'+i} aria-pressed={tool===i} key={i} onClick={()=>changeTool(i)}>{item[+en]}</button>)}</div>
              <RecordList rows={data.used[tool]} selected={used} active={reviewed} play={play} toggle={i=>{setUsed(toggle(used,i));setStep(1)}}/>
            </div>
          </div>
          <div className="xp-graphs">
            {[0,1].map(kind=><Meter key={kind} kind={kind} student={student} pos={pos} inspect={i=>{setPos(i);setStep(3)}} zoom={zoom} setZoom={v=>{setZoom(v);setStep(3)}}/>)}
          </div>
          <div className="xp-quick">
            <button id="xr-preview" onClick={()=>play('impact-0',data.taken[0],'xr-preview')}><Play/>{en?'Replay first impact':'回放首次受擊'} · {clock(data.taken[0][0])}</button>
            <button id="xr-event-sample" onClick={()=>{changeStudent(0);setUsed([0,1]);setStep(1)}}>{en?'Compare two spray events':'對照兩次噴霧紀錄'}</button>
            <button id="xr-no-data" onClick={()=>changeTool(data.used.findIndex(rows=>rows.length===0))}>{en?'Find an unused device':'查看未使用的警具'}</button>
            <button id="xr-inspect" onClick={()=>{setPos(data.taken[0][0]/10);setZoom(data.taken[0][0]/10-6);setStep(3)}}>{en?'Zoom to first impact':'放大首次受擊前後'}</button>
          </div>
        </div>
        <div className="xp-prompt" role="status"><strong>{person}</strong><span id="xr-report-note">{note[step]}</span></div>
      </div>
      <div className="xp-reasons">
        <div><b>{en?'Find an event':'找出時間與位置'}</b>{en?'Check a row to show its location. Hiding a marker leaves the CSV unchanged.':'勾選紀錄，在人體圖確認位置。取消勾選只會隱藏標記，匯出時仍保留完整紀錄。'}</div>
        <div><b>{en?'Review the response':'回顧學員的判斷'}</b>{en?'Select an event time to open a five-second replay. Return to the report to compare the readings at that time.':'點選事件時間，開啟 5 秒歷史回放。返回報告後，可對照該時間的心率和體溫。'}</div>
        <div><b>{en?'Read both charts':'對照同一刻的數值'}</b>{en?'Move along either graph to read both samples. Zoom to see a two-minute window.':'在任一圖表移動游標或點選時間，可同步讀取心率與體溫。「放大區段」可查看兩分鐘內的變化。'}</div>
      </div>
    </div>
    <figcaption>{en?'The lesson, scene and initial mode reflect your setup. Events, charts and exports use sample data for three trainees.':'教案、場景與起始控制模式沿用訓前設定。三位學員的紀錄、曲線與匯出數據皆為講評示例。'}</figcaption>
  </figure>
}
