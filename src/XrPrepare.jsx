import { useState } from 'react'
import { ChevronLeft, ChevronRight, Check, RotateCcw, X, LoaderCircle, Hand } from 'lucide-react'
import XrLesson from './XrLesson.jsx'
import { defaultSettings, lessonNames, modeNames, scenes } from './xr-settings.js'
import { useEnglish } from './language.js'

const students=['A','B','C','D','E']
const batteries=[[86,78,0,74],[72,81,67,82],[91,76,null,69],[63,89,76,70],[84,99,67,92]]

const trainee=(id,en)=>(en?'Trainee ':'學員 ')+students[id]

function DeviceIcon({index}){
  if(index===0)return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeLinejoin="round">
   <path d="M7 7V5.7C7 4.5 8 4 9.2 4h5.6c1.2 0 2.2.5 2.2 1.7V7m-13.8.8Q4 7 6 7h12c2.4 0 4 1.8 4 4v6a2 2 0 0 1-2 2h-4.6L13 17.1a1.6 1.6 0 0 0-2 0L8.6 19H4a2 2 0 0 1-2-2v-6q0-2.1 1.2-3.2Z"/>
  </svg>
  if(index===1)return <Hand aria-hidden="true"/>
  return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round">
    <path d={index===2?'M3 6h18v5h-9l-1 3H8l-2 5H2l3-9H3z':'M3 19 17 5a2.1 2.1 0 0 1 3 3L6 22a2.1 2.1 0 0 1-3-3Z'}/>
  </svg>
}
function Gauge({level}){
 return <svg viewBox="0 0 31 14" aria-hidden="true" fill="currentColor">
  <rect x="1" y="1" width="25" height="12" rx="2" fill="none" stroke="currentColor"/>
  <rect x="27.5" y="4.5" width="2.5" height="5" rx="1"/>
  {level?[0,1,2,3].map(n=><rect key={n} x={3+n*5.5} y="3" width="4.3" height="8" rx=".6" opacity={level>n*25+10?1:.12}/>):<path d="m10 11 7-8" stroke="currentColor"/>}
 </svg>
}
function Equipment({id,charged,onCharge}){
 const en=useEnglish()
 const labels=en?['Headset','Hand tracker','Pistol','Baton']:['頭盔','手部定位','警槍','警棍']
 return <table aria-label={trainee(id,en)+(en?' equipment':'設備')}>
  <thead><tr><th>{en?'Device':'設備'}</th><th>{en?'Battery':'電量'}</th></tr></thead>
  <tbody>{batteries[id].map((v,i)=>{
   if(v===null)return null
   const level=v===0&&charged?94:v
   const value=<><Gauge level={level}/>{level?level+'%':en?'Low battery':'電量不足'}</>
   return <tr key={i} className={level?'':'rp-low'}>
    <td><span><DeviceIcon index={i}/>{labels[i]}</span></td>
    <td>{v===0?<button id="xr-charge" disabled={!onCharge} onClick={onCharge} aria-pressed={charged}
      aria-label={charged?(en?'Restore low battery':'恢復低電量'):(en?'Replace low battery':'電量不足，模擬更換電池')}>{value}</button>:<span>{value}</span>}</td>
   </tr>
  })}</tbody>
 </table>
}

function Settings({config,draft,setDraft,save,locked}){
 const en=useEnglish()
 const values=draft||config
 const traffic=values.lesson==='traffic'
 const options=[scenes.map(pair=>pair[+en]),...(en?[['1','2','3'],['0','1','2']]:[['1 位','2 位','3 位'],['0 輛','1 輛','2 輛']])]
 const labels=en?['Scene','Characters','Vehicles']:['場景','虛擬人物','載具']
 function choose(field,value){
  if(values[field]===value)return
  const next={...values,[field]:value}
  if(next.lesson==='traffic'&&next.vehicles===0)next.vehicles=1
  setDraft(next)
 }
 function choices(field,label,names){
  return <div role="group" aria-label={label}>
   <b>{label}</b>
   {Object.entries(names).map(([key,name])=><button type="button" key={key}
     id={'xr-'+field+'-'+key} aria-pressed={values[field]===key} disabled={locked&&!draft}
     onClick={()=>choose(field,key)}>{name[+en]}</button>)}
  </div>
 }
 return <div className="rp-panel">
  <div className="rp-label">{en?'Training settings':'訓練設定'}</div>
  <div className="rp-choices">
   {choices('lesson',en?'Lesson':'訓練教案',lessonNames)}
   {choices('mode',en?'Control':'控制模式',modeNames)}
  </div>
  <div className="rp-details">
   <XrLesson en={en}/>
   <div className="rp-lesson"><b>{lessonNames[values.lesson][+en]}</b>
     {traffic?(en?'Vehicle and document checks':'攔停車輛與證件查驗'):(en?'ID verification and communication':'身分查驗與現場溝通')}
     <small>{values.mode==='script'?(en?'Steps advance automatically. Pause or take control at any time.':'依腳本推進，可暫停或改由教官接手。'):(en?'Choose each action on the console.':'由教官逐步切換角色動作。')}</small>
   </div>
   <div className="rp-fields">{labels.map((label,i)=>{
    const field=['scene','people','vehicles'][i]
    const offset=i===1?1:0
    return <div key={field}><b>{label}</b>{draft?
      <select id={'xr-opt-'+i} aria-label={label} value={draft[field]} onChange={e=>choose(field,Number(e.target.value))}>
       {options[i].map((option,j)=><option key={j} value={j+offset} disabled={traffic&&field==='vehicles'&&j===0}>{option}</option>)}
      </select>:<span id={'xr-value-'+i}>{options[i][config[field]-offset]}</span>}</div>
   })}</div>
   <div className="rp-actions">{draft?<><button className="rp-primary" id="xr-save" onClick={save}>{en?'Apply':'套用'}</button><button id="xr-cancel" onClick={()=>setDraft(null)}>{en?'Cancel':'取消'}</button></>:<button className="rp-primary" disabled={locked} id="xr-edit" onClick={()=>setDraft(config)}>{en?'Edit settings':'變更設定'}</button>}</div>
  </div>
 </div>
}

export default function XrPrepare({onConfigure,running,onRunning,onStop}={}){
  const en=useEnglish()
  const [roster,setRoster]=useState([0,1,2,3,4])
  const [waiting,setWaiting]=useState([1])
  const [offline,setOffline]=useState([])
  const [page,setPage]=useState(0)
  const [config,setConfig]=useState(defaultSettings)
  const [draft,setDraft]=useState(null)
  const [localStart,setLocalStart]=useState(false)
  const started=running??localStart
  const setStarted=onRunning??setLocalStart
  const [charged,setCharged]=useState(false)
  const [notice,setNotice]=useState('')
  const [closing,setClosing]=useState(null)
  const pending=roster.filter(id=>waiting.includes(id)||offline.includes(id))
  const joined=pending.map(id=>students[id]).join(en?', ':'、')
  const locked=started||!!draft||closing!==null
  const zero=page*3
  const toggle=(list,id)=>list.includes(id)?list.filter(x=>x!==id):[...list,id]
  function reset(){
    setRoster([0,1,2,3,4]);setWaiting([1]);setOffline([]);setPage(0)
    setConfig(defaultSettings);setDraft(null);setStarted(false);setCharged(false)
    setClosing(null);setNotice('');onConfigure?.(defaultSettings)
  }
  function remove(){
    const next=roster.filter(id=>id!==closing)
    setRoster(next);setClosing(null);setNotice('')
    if(next.length<=3)setPage(0)
  }
  function save(){
    if(Object.keys(config).some(key=>config[key]!==draft[key])){
      setWaiting(roster);setNotice('saved');setPage(0);onConfigure?.(draft)
    }
    setConfig(draft);setDraft(null)
  }
  const count=roster.length-pending.length
  const note=started?
    (en?'The session is running. End it to edit the group or the exercise.':'結束訓練後可重新調整人員及設定。'):
    draft?(en?'Apply to reload on every headset. Cancel to keep your settings.':'按「套用」後全員需重新載入情境。「取消」會保留原設定。'):
    closing!==null?(en?'Confirm or cancel the removal.':'請確認是否移除學員。'):
    notice==='saved'&&pending.length?(en?'Exercise updated. Mark each scene ready or complete loading for the group.':'訓練設定已更新。請逐一載入情境，或按「模擬全員就緒」。'):
    notice==='battery'?(en?'Battery warnings and scene readiness are separate. Check the devices before starting.':'設備電量與場景狀態分開顯示，開始前還需檢查器材。'):
    pending.length?(en?'Waiting for '+joined+'. Select a connection or loading status to simulate a device update.':'等待學員 '+joined+'。點選連線或載入狀態，模擬設備回報。'):
    (en?'Everyone is ready. Check batteries before starting.':'全員就緒。請確認裝置電量，再開始演練。')
  return <figure className="xp-figure">
    <div className="xr-static sample-note">
      <strong>{en?'Preparation example':'訓前示例'}</strong>
      <ul>
        <li>{en?'All five headsets are online, yet only four scenes have loaded.':'五台頭戴裝置都已連線，但只有四台完成載入。'}</li>
        <li>{en?'Once B’s scene is ready, the instructor can start the group exercise.':'學員 B 完成載入後，教官才可以讓全組開始演練。'}</li>
      </ul>
    </div>
    <div className="xr-interactive" lang={en?'en':'zh-Hant'}>
      <div className="rp-ui">
       <div className="rp-head">
        <strong>{en?'Training preparation':'訓練前準備'}</strong>
        <button id="xr-start" className="rp-primary" disabled={!started&&(!!pending.length||locked)} onClick={()=>{if(started)onStop?.();else onConfigure?.(config);setStarted(!started);setNotice('')}}>{started?(en?'End training':'結束訓練'):(en?'Start training':'啟動訓練')}</button>
       </div>
       <div className="rp-panel">
        <div className="rp-label">
         <span>{en?'Trainees and equipment':'學員狀態與設備'}</span>
         <div className="rp-pages">
          <button id="xr-prev" aria-label={en?'Previous trainees':'上一組學員'} disabled={!page||closing!==null} onClick={()=>setPage(0)}><ChevronLeft/></button>
          <span aria-live="polite">{zero+1}–{Math.min(zero+3,roster.length)}{en?' of ':' / 共 '}{roster.length}{!en&&' 位'}</span>
          <button id="xr-next" aria-label={en?'Next trainees':'下一組學員'} disabled={page!==0||roster.length<=3||closing!==null} onClick={()=>setPage(1)}><ChevronRight/></button>
         </div>
        </div>
        <div className="rp-list">
         {roster.slice(zero,zero+3).map(id=>{
          const connected=!offline.includes(id), ready=!waiting.includes(id)
          return <div className="rp-card" key={id} role="group" aria-label={trainee(id,en)}>
           <div className="rp-name"><b>{trainee(id,en)}</b>
            <button id={'xr-close-'+id} disabled={locked||roster.length===1} aria-label={(en?'Remove ':'移除')+trainee(id,en)} onClick={()=>setClosing(id)}><X/></button>
           </div>
           <b className="rp-id">{en?'ID ':'學號 '}2400000{id+1}</b>
           <div className="rp-status">
            <button id={'xr-connect-'+id} disabled={locked} aria-pressed={connected} onClick={()=>{setOffline(toggle(offline,id));setNotice('')}}>{connected?(en?'Connected':'頭盔已連線'):(en?'Offline':'頭盔已離線')}</button>
            <button id={'xr-load-'+id} disabled={!connected||locked} aria-pressed={ready&&connected} onClick={()=>{setWaiting(toggle(waiting,id));setNotice('')}}>
             {!connected?(en?'Waiting':'等待連線'):ready?(en?'Scene ready':'情境已載入'):<><LoaderCircle/>{en?'Loading':'情境載入中'}</>}
            </button>
           </div>
           {closing===id?<div className="rp-confirm" role="group"><b>{en?'Remove this trainee?':'移出本次訓練？'}</b>
             <button id="xr-keep" onClick={()=>setClosing(null)}>{en?'Cancel':'取消'}</button><button className="rp-primary" id="xr-remove" onClick={remove}>{en?'Remove':'確認移除'}</button>
            </div>:<Equipment id={id} charged={charged} onCharge={locked?undefined:()=>{setCharged(!charged);setNotice('battery')}}/>}
          </div>
         })}
        </div>
       </div>
       <Settings config={config} draft={draft} setDraft={setDraft} save={save} locked={locked}/>
      </div>
      <div className="rp-feedback" role="status">
        <strong id="xr-ready-count">{started?(en?'In session':'訓練中'):(en?'Ready ':'已就緒 ')+count+' / '+roster.length}</strong>
        <span>{note}</span>
        {started&&<a href="#dual-view">{en?'Open instructor simulation ↓':'操作訓中教官臺 ↓'}</a>}
      </div>
        <div className="xp-quick">
          <button id="xr-ready-all" disabled={locked} onClick={()=>{setOffline([]);setWaiting([]);setNotice('');setPage(0)}}><Check/>{en?'All ready':'模擬全員就緒'}</button>
          <button id="xr-restore-b" disabled={locked} onClick={()=>{setRoster([0,1,2,3,4]);setPage(0);setWaiting([1]);setOffline([]);setNotice('')}}>{en?'B loading':'模擬 B 載入中'}</button>
          <button id="xr-disconnect" disabled={locked} onClick={()=>{setRoster([0,1,2,3,4]);setPage(1);setOffline([4]);setWaiting([]);setNotice('')}}>{en?'E offline':'模擬 E 離線'}</button>
          <button id="xr-prepare-reset" onClick={reset}><RotateCcw/>{en?'Reset':'重新示範'}</button>
        </div>
      <div className="xp-reasons">
        <div><b>{en?'Check device pairings':'檢查配對設備'}</b>{en?'Each card groups one trainee’s devices. Select Low battery on A’s card to simulate a replacement.':'每張卡列出該學員的設備與電量。點選學員 A 的「電量不足」，可模擬更換電池。'}</div>
        <div><b>{en?'Check scene loading':'確認載入進度'}</b>{en?'B’s headset is online but the scene is still loading. Select Loading to complete it.':'學員 B 已連線，場景仍在載入。按下「情境載入中」模擬完成載入，觀察就緒人數的變化。'}</div>
        <div><b>{en?'Start together':'確認全員同步'}</b>{en?'If E goes offline, the group must wait. Apply a new lesson or control mode to reload the scene for everyone.':'學員 E 在第二頁，離線時同樣會影響全組進度。切換教案或控制模式並套用後，全組都要重新載入。'}</div>
      </div>
    </div>
    <figcaption>{en?'Figure 01 · Interactive reconstruction of the portfolio screen. All device readings are simulated.':'圖 01　依原作品集畫面重建的訓前操作。學員及設備資料皆為模擬。'}</figcaption>
  </figure>
}
