import {createElement,useEffect,useState} from 'react'
import {ArrowRight,ChartNoAxesCombined,ChartGantt,ClipboardList,PackageCheck,Layers,RotateCcw,ChevronRight} from 'lucide-react'
import {useEnglish} from './language.js'
import {day,range,limit,makePlan} from './planning-data.js'
import './styles/planning.css'

const style=p=>({'--project':p.color})
const id=i=>'pl-tab-'+i
const tabsCount=5
const scale=8

function Picker({title,options,value,change,name}){
 return <label className="pl-pick">{title}
  <select id={name} value={value} onChange={e=>change(Number(e.target.value))}>
   {options.map((label,i)=><option key={i} value={i}>{label}</option>)}
  </select>
 </label>
}

function Options({name,labels,active,change,ids}){
 return <div className="pl-switch" role="group" aria-label={name}>
  {labels.map((title,i)=><button type="button" key={i} id={ids[i]} aria-pressed={active===i} onClick={()=>change(i)}>{title}</button>)}
 </div>
}

function Capacity({plan,t,stage,delay,change,month,role,week,setScope,setWeek,goToTask}){
 const {used,projects,weeks,capacity,total,roles}=plan
 const w=weeks[week],v=used[week],gap=w.capacity-v
 const status=gap<0?t('超出 '+-gap+' 人日',-gap+' days over'):gap===0?t('已排滿','Fully booked'):t('可再排 '+gap+' 人日',gap+' days free')
 const label=i=>t('第 '+(i+1)+' 週','Week '+(i+1))
 const feb=month===1&&role===0?plan:makePlan(stage,t,delay)
 const previous=stage?makePlan(stage-1,t,delay):feb
 const changes=[
  t('第二週已排滿。營運要加做兩張活動橫幅，需要 2 個設計人日。','Week 2 is full. Operations needs two more design days for a pair of banners.'),
  t('第二週從 5 增至 7 人日。雖然全月還有 3 人日，2/12、2/13 的場景圖和橫幅卻撞期。','Week 2 rises from 5 to 7 days. The month still has 3 days free, but the banners clash with scene artwork on 2/12 and 2/13.'),
  t('保留行銷要用的角色圖，第二批場景圖移到 2/16、2/17。先和主管確認，再約企劃 2/18 審稿，修改也得當天完成。','Keep the character art for marketing. Move the second batch of scene images to 2/16 and 2/17. Confirm with the lead and book a 2/18 review. Edits must happen that day.')
 ]
 return <>
  <div className="pl-toolbar">
   <div className="pl-filters">
    <Picker name="pl-month" title={t('月份','Month')} options={[t('一月','January'),t('二月','February'),t('三月','March')]} value={month} change={m=>setScope(m,role)}/>
    <Picker name="pl-resource" title={t('人力','Resource')} options={roles} value={role} change={r=>setScope(month,r)}/>
   </div>
   <Options name={t('二月設計插單試排','February design scenario')} labels={[t('原排程','Original'),t('模擬插單','Add rush job'),t('調整排程','Reschedule')]} active={stage} change={change} ids={['pl-reset','pl-rush','pl-move']}/>
  </div>
  <div className="pl-grid">
   <div className="pl-chart">
    <div className="pl-metric">
     <div><h3>{roles[role]}</h3><div className="pl-total"><b>{total}</b> / {capacity} {t('人日','person-days')}</div></div>
     <div className="pl-key"><i/>{t('每週可用人日','Weekly capacity')}</div>
    </div>
    <div className="pl-plot" style={{gridTemplateColumns:'repeat('+weeks.length+',1fr)'}} role="group" aria-label={t('點選長條查看當週工作','Select a week to see its tasks')}>
     {[8,6,5,4,2,0].map(n=><div key={n} aria-hidden="true" className="pl-tick" style={{bottom:n/scale*100+'%'}}><span>{n}</span></div>)}
     {weeks.map(({label:dates,capacity:cap,start},i)=><button type="button" key={start} aria-pressed={week===i} aria-controls="pl-week" id={'pl-week-'+(i+1)} onClick={()=>setWeek(i)} aria-label={label(i)+' · '+dates+' · '+used[i]+' / '+cap+t(' 人日',' days')}>
       <span className="pl-limit" style={{bottom:cap/scale*100+'%'}}/>
       <span className="pl-stack" aria-hidden="true">
        <b className={used[i]>cap?'pl-over':''}>{used[i]}</b>
        {projects.slice().reverse().map(p=><i key={p.id} style={{...style(p),height:p.days[i]/scale*100+'%'}}/>)}
       </span>
       <span className="pl-w-label">W{i+1}<small>{day(start)}</small></span>
     </button>)}
    </div>
    <div className="pl-legend">{projects.map(p=><span key={p.id}><i className="pl-dot" style={style(p)}/>{p.name}</span>)}</div>
    <p className="pl-note">{t('點長條看當週分配，再點案名看甘特圖。1 人日為一人工作一天，僅計主責者在當月的工作日。','Select a week, then a project to see its Gantt chart. One person-day is a day of the owner’s time. Only workdays in the selected month count.')}</p>
   </div>
   <div id="pl-week" className="pl-week" aria-live="polite">
    <div className="pl-between"><h3>{label(week)}<small>{w.label}</small></h3><strong className={gap<0?'pl-over':''}>{status}</strong></div>
    <div className="pl-week-items">
     {projects.map(p=><button key={p.id} type="button" disabled={!p.days[week]} onClick={()=>goToTask(p,p.work.find(r=>r.role===role&&r.start<=w.end&&r.end>=w.start))} style={style(p)}>
      <i className="pl-dot"/>
      <span>{p.name}<small>{p.units[week]||t('本週未安排','No booking')}</small></span>
      <b>{p.days[week]||'–'}</b>
      <ChevronRight size={16} aria-hidden="true"/>
     </button>)}
    </div>
    <div className="pl-between pl-subtotal"><span>{t('當週合計','Week total')}</span><span>{v} / {w.capacity} {t('人日','days')}</span></div>
   </div>
  </div>
  <div className="pl-insight" aria-live="polite">
   <div><strong className={stage===1?'pl-over':''}>{t('二月設計試排','February design scenario')}</strong><p>{changes[stage]}</p></div>
   <div className="pl-numbers">
    {[[t('第二週','Week 2'),previous.used[1],feb.used[1]],[t('第三週','Week 3'),previous.used[2],feb.used[2]],[t('全月','Month'),previous.total,feb.total]].map(([name,before,now],i)=>
     <div key={i}><small>{name}</small><b className={now>(i===2?20:limit)?'pl-over':''}>{before!==now&&before+' → '}{now}</b><small>/ {i===2?20:limit} {t('人日','days')}</small></div>)}
   </div>
  </div>
  <details className="pl-requests">
   <summary>{t('各案需求與交期','Requests and deadlines')}</summary>
   {projects.map(p=><div key={p.id} className="pl-request" style={style(p)}><strong><i className="pl-dot"/> {p.name}<small>{p.requester} · {day(p.work.find(r=>r.id==='launch')?.end??p.work.at(-1).end)}</small></strong><span>{p.brief}</span></div>)}
  </details>
 </>
}

function Gantt({plan,t,job,filter,selected,setFilter,select,open}){
 function inspect(key){
  select(key)
  if(typeof window==='undefined')return
  window.requestAnimationFrame(()=>{
   const row=document.getElementById('pl-task-'+key)
   if(row&&row.getBoundingClientRect().top<75)row.scrollIntoView({block:'start'})
  })
 }
 const {roles,projects,tasks}=plan
 const rows=tasks.filter(r=>(!job||r.project===projects[job-1]?.id)&&(!filter||r.role===filter-1))
 const current=rows.find(r=>r.id===selected)??rows[0]
 const weeks=Array.from({length:8},(_,i)=>day(i*5-10))
 return <div className="pl-pane">
  <h3>{t('哪一項工作卡住，會讓下一個人等？','Which handoff could hold up the next person?')}</h3>
  <p>{t('每欄從週一開始，深色為截至 2/10 的進度。點工作列查看主責、協作和前後交接。','Columns start on Mondays. Dark fill shows progress as of 2/10. Select a task to see owners, collaborators and dependencies.')}</p>
  <div className="pl-filters">
   <Picker name="pl-project" title={t('專案','Project')} options={[t('全部專案','All projects'),...projects.map(p=>p.name)]} value={job} change={n=>setFilter(n,filter)}/>
   <Picker name="pl-role" title={t('主責','Owner')} options={[t('全部角色','All roles'),...roles]} value={filter} change={n=>setFilter(job,n)}/>
   <span className="pl-note">{rows.length}{t(' 項工作',' tasks')}</span>
  </div>
  <div className="pl-gantt">
   <div className="pl-g-head"><b>{t('工作 / 主責','Task / owner')}</b><div>{weeks.map(w=><span key={w}>{w}</span>)}</div></div>
   {!rows.length&&<div className="pl-empty">{t('沒有這個角色主責的工作。','This role owns no tasks in the selected project.')} <button type="button" className="pl-next" onClick={()=>setFilter(job,0)}>{t('列出所有角色','Show all roles')}</button></div>}
   {projects.map(p=>{
    const group=rows.filter(r=>r.project===p.id)
    if(!group.length)return null
    return <div key={p.id} style={style(p)}>
     <div className="pl-g-title"><i className="pl-dot"/>{p.name}</div>
     {group.map(r=>{
      const active=r===current
      const before=tasks.filter(s=>r.prev.includes(s.id)),after=tasks.filter(s=>s.prev.includes(r.id))
      return <div key={r.id}>
       <button type="button" className="pl-g-row" id={'pl-task-'+r.id} aria-expanded={active} aria-controls={active?'pl-task-detail':undefined} onClick={()=>inspect(r.id)}>
        <span><b>{r.task}</b><small>{roles[r.role]} · {r.progress}%</small></span>
        <span className="pl-lane"><span style={{gridColumn:(r.start+11)+' / span '+r.days}}><i style={{width:r.progress+'%'}}/></span></span>
       </button>
       {active&&<div className="pl-task-detail" id="pl-task-detail" aria-live="polite">
        <strong>{range(r.start,r.end)} · {r.days*8} {t('小時','h')} · {r.progress}%</strong>
        <p>{r.out}</p>
        <dl className="pl-facts">
          {[[t('主責','Owner'),roles[r.role]],[t('協作','Partner'),roles[r.partner]],[t('前置工作','Depends on'),before.map(s=>s.task).join(' / ')||t('專案起點','Project start')],[t('後續工作','Unblocks'),after.map(s=>s.task).join(' / ')||t('此項交付完成','Final handoff')]].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
        {p.id==='motion'&&<Next onClick={()=>open(2)}>{t('看單案 PMP','Explore the project plan')}</Next>}
       </div>}
      </div>
     })}
    </div>
   })}
  </div>
 </div>
}

function Next({onClick,children}){
 return <button className="pl-next" type="button" onClick={onClick}>{children}<ArrowRight size={16} aria-hidden="true"/></button>
}

function Project({t,plan,delay,setDelay,goToTask,open}){
 const p=plan.projects[0],rows=p.work
 const hours=rows.reduce((s,r)=>s+r.days*8,0)
 const prompts=[
  t('先約好審稿和修改時間。網頁等影片定稿才取圖，2/26 測預覽，隔天上架。','Book time for review and edits. Design takes stills from the approved cut. Test the preview on 2/26 and launch the next day.'),
  t('合作方晚三個工作日交初稿，製作工時不變。審稿、修改、複審及網頁製作依序順延，上架改到 3/4。場景包兩版出圖也得拆到 2/23 和 2/27。','The creator delivers three workdays late. Effort stays the same. Reviews, edits and page work move back, pushing launch to 3/4. Scene exports must split across 2/23 and 2/27.'),
  t('我會先和主管、設計及合作方確認，能否用已核可的展示圖排版，讓複審與網頁完稿並行。仍要核對圖與成片是否一致，若不符，就改採 3/4 上架。','I would ask the lead, designer and creator to use approved stills while the cut is under review. Check the stills against the master. If they differ, move launch to 3/4.')
 ]
 return <div className="pl-pane">
  <h3>{p.name} · {t('專案管理計畫（PMP）','Project management plan (PMP)')}</h3>
  <p>{t('跨月排程只計週一至週五，每人日 8 小時。點選情境，比較各里程碑與原訂日期。','The schedule counts weekdays at eight hours per person-day. Choose a scenario to compare milestones with the original dates.')}</p>
  <Options name={t('示範片進度','First-cut scenario')} labels={[t('原訂時程','On time'),t('初稿延誤 3 個工作日','First cut +3 workdays'),t('協調平行製作','Work in parallel')]} ids={['pl-original','pl-delay','pl-parallel']} active={delay} change={setDelay}/>
  <div aria-live="polite">
   <div className="pl-milestones">
    {['draft','approve','page','launch'].map(k=>{const r=rows.find(s=>s.id===k)
     return <div key={k}><small>{r.task}</small><strong className={r.end!==r.to?'pl-over':''}>{r.end!==r.to&&<del>{day(r.to)}</del>}{day(r.end)}</strong></div>})}
   </div>
   <div className="pl-comment">{prompts[delay]}</div>
  </div>
  <div className="pl-between pl-summary"><strong>{range(rows[0].start,rows.at(-1).end)} · {hours} {t('小時','hours')}</strong><span>{t('點工作名稱看前後依賴','Select a task to inspect dependencies')}</span></div>
  <div className="pl-pmp">
   <div className="pl-plan-row pl-plan-head">{[t('工作 / 主責','Task / owner'),t('起訖日期','Dates'),t('估時','Effort'),t('交接項目','Handoff')].map(k=><span key={k}>{k}</span>)}</div>
   {rows.map(r=><button type="button" key={r.id} className="pl-plan-row" onClick={()=>goToTask(p,r)}>
     <span><b>{r.task}</b><small>{plan.roles[r.role]}</small></span>
     <span className={r.end!==r.to?'pl-over':''}>{r.end!==r.to&&<del>{range(r.from,r.to)}</del>}{range(r.start,r.end)}</span>
     <span>{r.days*8} h</span>
     <span>{r.out}</span>
   </button>)}
  </div>
  <div className="pl-comment"><b>{t('待追蹤','Follow-up')} </b>{[t('向合作方確認初稿交件時間，和企劃約好隔週審稿。','Confirm the first cut with the creator and book next week’s review.'),t('與營運確認新檔期，請設計確認兩案的出圖順序。','Confirm the new date with operations and align the order of design handoffs.'),t('先請主管確認替代畫面，複審後再核對商品圖與影片。','Get approval for the alternate stills and compare them with the final cut.')][delay]}</div>
  <Next onClick={()=>open(3)}>{t('核對動作與交付版本','Inspect motion deliveries')}</Next>
 </div>
}

function Delivery({t,clip,setClip,open}){
 const clips=[
  ['A01',t('右側踢','Right side kick'),'Kick_R',t('攻擊','Attack'),t('左腳在前，雙手護臉','Left foot forward, guard up'),t('收回右腳，回到防守','Right foot returns to guard'),false,
   t('抬腿時左腳滑動，鏡頭裡看不出施力點。','The planted left foot slides as the leg rises.'),t('固定左腳，重新匯出右腳伸直的畫面。','Lock the left foot and export the extended kick again.'),t('複查落腳位置，和 A02 對齊接觸幀。','Verify the foot position and align impact with A02.')],
  ['A02',t('受擊後退','Stagger back'),'Hit_Back',t('受擊反應','Reaction'),t('站立防守','Standing guard'),t('後退一步，屈膝穩住','Step back and settle into a crouch'),false,
   t('原列為「移動」。慢看才發現人物先受擊，再向後退。','Filed under travel. Slow playback shows that a hit triggers the step.'),t('改列受擊反應，名稱補上方向。','Move it to reactions and add the direction to the name.'),t('比對 A01 出腳時間，確認受擊沒有搶拍。','Compare with A01 and verify the reaction starts on contact.')],
  ['A03',t('防守待機','Guard idle'),'Guard_Loop',t('待機','Idle'),t('左腳在前，微屈膝','Left foot forward, knees bent'),t('回到同一站姿','Return to the starting pose'),true,
   t('連播時手腕在接點跳動。','The wrist jumps at the loop seam.'),t('修正尾幀，移除重複停格。','Match the last pose and remove the duplicate frame.'),t('連播三次，檢查手腕和重心是否自然銜接。','Play three cycles and check the wrist and weight shift.')]
 ]
 const [code,name,file,category,start,end,loop,...reviews]=clips[clip]
 return <div className="pl-pane">
  <h3>{t('同一個動作，從來源檔追到買家拿到的版本','Trace a motion from source to delivery')}</h3>
  <p>{t('以下節錄自近身格鬥動作包。點選動作，查看分類、起收姿勢與三次送審紀錄。','A sample from Close Combat. Choose a motion to inspect its category, poses and three review rounds.')}</p>
  <Options name={t('動作清單','Motion list')} labels={clips.map(([k,v])=>k+' · '+v)} active={clip} change={setClip} ids={['pl-clip-1','pl-clip-2','pl-clip-3']}/>
  <div aria-live="polite" className="pl-delivery" id="pl-clip">
   <div className="pl-between"><strong>{category} / {name}</strong><span>{code}_take.fbx → {file}_v03.fbx</span></div>
   <dl className="pl-facts">
    {[[t('起始姿勢','Start pose'),start],[t('收尾姿勢','End pose'),end],[t('循環','Playback'),loop?t('可連續循環','Loop'):t('單次播放','One-shot')],[t('交付格式','Delivery formats'),'FBX · iMotion / MP4 '+t('預覽','preview')]].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
   </dl>
   {reviews.map((review,i)=><div className="pl-request" key={i}><strong>V0{i+1} · {[t('初審退修','Changes requested'),t('修正送審','Resubmitted'),t('複審通過','Approved')][i]}</strong><span>{review}</span></div>)}
  </div>
  <Next onClick={()=>open(4)}>{t('進入上架驗收','Start release checks')}</Next>
 </div>
}

function Release({t,root,checks,setChecks,incident,setIncident}){
 const list=[
  [t('內容清單','Inventory'),t('逐項比對收錄動作、對外名稱、分類與核可版本。','Match each motion, public name and category to the approved version.')],
  [t('商品頁','Product page'),t('檢查商品圖、示範片、支援格式與下載連結。','Check artwork, demo, formats and download links.')],
  [t('網站預覽','Website preview'),t('重新上傳後排除快取，重開商品頁，播放新版 3D 預覽。','After uploading, clear the cache, reopen the page and play the new 3D preview.')],
  [t('正式下載','Live download'),t('開賣後從買家入口取得正式商品包，解壓並用支援的第三方軟體開啟。','After launch, download through the buyer’s link, extract the package and open it in a supported third-party app.')]
 ]
 const unresolved=incident===1||incident===2
 const passed=checks.length===list.length
 const states=[
  t('可以逐一勾選，也可以模擬新格式造成的相容性異常。','Run the checks or simulate a compatibility issue after a format change.'),
  t('買家回報 A02 無法匯入，網站預覽也無法播放。我會記下版本、重現步驟與受影響的檔案，請工程和營運一起處理。','A buyer cannot import A02. Its preview also fails. I would log the version, reproduction steps and affected files, then involve engineering and operations.'),
  t('工程修復預覽並重新轉檔，營運通知受影響的買家。我追蹤補檔版本，收到新檔後再驗兩個入口。','Engineering fixes the preview and reconverts the file. Operations contacts affected buyers. I track the replacement and retest both paths.'),
  t('已收到修正版。先驗網站 3D 預覽，再從正式入口下載測試。兩項都通過才完成複驗。','The replacement is ready. Retest the 3D preview and then the live download. Both must pass.')
 ]
 function advance(){
  if(!incident)setChecks(checks.filter(i=>i<2))
  setIncident(incident+1)
 }
 function clear(){setIncident(0);setChecks([])}
 return <div className="pl-pane">
  <div className="pl-between"><h3>{t('網站能預覽，下載後也能用嗎？','Does the download work as well as the preview?')}</h3><strong aria-live="polite">{checks.length} / {list.length}</strong></div>
  <p>{t('以下為模擬驗收。前三項在上架前核對，開賣後再測正式下載。','Simulated release checks. Complete the first three before launch, then verify the live download.')}</p>
  <div className="pl-progress"><span style={{width:checks.length/list.length*100+'%'}}/></div>
  {list.map(([k,v],i)=><label key={k} className="pl-check">
   <input type="checkbox" id={'pl-check-'+i} disabled={(unresolved&&i>=2)||(i===3&&checks.length<3)} checked={checks.includes(i)}
    onChange={e=>setChecks(e.target.checked?[...checks,i]:checks.filter(n=>n!==i&&n!==3))}/>
   <strong>{k}</strong><span>{v}</span>
  </label>)}
  <div className="pl-comment" role="status">{passed?t('四項皆已確認，預覽與正式下載均通過模擬驗收。','All four checks passed, including preview and live download.'):states[incident]}</div>
  <div className="pl-between">
   {incident<3&&<Next onClick={advance}>{[t('模擬相容性異常','Simulate an issue'),t('回報並追蹤處理','Escalate and track'),t('收到修正版，開始複驗','Receive fix and retest')][incident]}</Next>}
   <button type="button" className="pl-next" onClick={clear} disabled={!incident&&!checks.length}><RotateCcw size={16} aria-hidden="true"/>{t('重設驗收','Reset checks')}</button>
  </div>
  <a className="pl-link" href={root+'actorcore/#compatibility'}>{t('看我在 ActorCore 漏掉的相容性檢查與後續補救','Read about the compatibility check I missed on ActorCore and how we fixed it')} →</a>
 </div>
}

export default function Planning(){
 const en=useEnglish()
 const t=(zh,english)=>en?english:zh
 const root=en?'/en/':'/'
 const [tab,setTab]=useState(0)
 const [stage,setStage]=useState(0)
 const [delay,setDelay]=useState(0)
 const [month,setMonth]=useState(1)
 const [role,setRole]=useState(0)
 const [week,setWeek]=useState(1)
 const [selected,select]=useState('pitch')
 const [job,setJob]=useState(0)
 const [filter,setRoleFilter]=useState(0)
 const [clip,setClip]=useState(0)
 const [checks,setChecks]=useState([])
 const [incident,setIncident]=useState(0)
 const plan=makePlan(stage,t,delay,month,role)
 const tabs=[
  [ChartNoAxesCombined,t('月度人力規劃','Monthly capacity')],
  [ChartGantt,t('跨案甘特圖','Project Gantt')],
  [ClipboardList,t('單案 PMP','Project plan')],
  [Layers,t('商品內容與交付','Content & delivery')],
  [PackageCheck,t('上架驗收與異常','Release QA & issues')]
 ]
 // A preview jump focuses the destination. Normal pages use URL fragments.
 useEffect(()=>{
  function follow(){
   const anchor=location.hash.slice(1)
   if(anchor==='capacity')setTab(0)
   if(/^pl-tab-[0-4]$/.test(anchor))setTab(Number(anchor.at(-1)))
  }
  follow()
  window.addEventListener('hashchange',follow)
  return ()=>window.removeEventListener('hashchange',follow)
 },[])
 function open(i){
  setTab(i)
  if(typeof document==='undefined')return
  const target=document.getElementById(id(i))
  target?.focus({preventScroll:true})
  if(target?.getBoundingClientRect().top<85)target.closest('.pl-tabs')?.scrollIntoView({block:'start'})
 }
 function onKey(e,i){
  const n={ArrowLeft:(i+tabsCount-1)%tabsCount,ArrowRight:(i+1)%tabsCount,Home:0,End:tabsCount-1}[e.key]
  if(typeof n==='number'){e.preventDefault();open(n)}
 }
 function setScope(m,r){
  setMonth(m);setRole(r)
  const first=makePlan(stage,t,delay,m,r).used.findIndex(Boolean)
  setWeek(m===1&&r===0?1:Math.max(0,first))
 }
 function setFilter(j,r){setJob(j);setRoleFilter(r);select('')}
 function goToTask(p,row){
  setFilter(plan.projects.indexOf(p)+1,row.role+1)
  select(row.id)
  open(1)
 }
 function change(s){
  setStage(s);setMonth(1);setRole(0);setWeek(1)
  if(!s&&job===4)setFilter(0,0)
 }
 const shared={plan,t,root,stage,delay,open,goToTask,change}
 return <section id="capacity" className="pl-lab" onFocus={e=>{if(e.target===e.currentTarget)setTab(0)}}>
  <div className="eyebrow"><span className="idx">06</span> Planning</div>
  <div className="pl-lead">
   <h2>{t('多個商品同時要上架，設計人力怎麼排？','How do you schedule designers across several launches?')}</h2>
   <p>{t('在甲尚，我曾同時跟進 3 至 5 個專案，負責製作各案的專案管理計畫（PMP）。幾個案子都需要設計時，我會先看哪些交期不能動，再確認改期會讓誰等。','At Reallusion I coordinated three to five projects at a time and prepared their project management plans (PMPs). When several teams needed design support, I checked which dates were fixed and who would be waiting if a task moved.')}</p>
  </div>
  <div className="pl-lab-body">
   <div className="pl-line">{t('依實際工作方式去識別化重製。以下案名、人名、日期、工時與情境均為模擬，只計週一至週五。','Reconstructed from my workflow. Names, dates, hours and scenarios are fictional. The calendar counts weekdays only.')}</div>
   <div className="pl-shell">
    <div className="pl-tabs" role="tablist" aria-label={t('專案管理檢視','Project management views')}>
     {tabs.map(([icon,title],i)=><button key={i} type="button" role="tab" id={id(i)} aria-selected={tab===i} aria-controls={'pl-panel-'+i} tabIndex={i===tab?0:-1} onClick={()=>setTab(i)} onFocus={()=>setTab(i)} onKeyDown={e=>onKey(e,i)}>{createElement(icon,{'aria-hidden':true,size:19})}{title}</button>)}
    </div>
    {tab!==2&&delay!==0&&<div className="pl-context">{delay===1?t('初稿延誤，動作包上架改為 3/4。','Late first cut. Launch moves to 3/4.'):t('初稿延誤，平行製作保留 2/27 上架。','Late first cut. Parallel work keeps launch on 2/27.')} <button type="button" className="pl-next" onClick={()=>open(2)}>{t('調整單案 PMP','Edit project plan')}</button></div>}
    {tabs.map((_,i)=><div key={i} hidden={i!==tab} role="tabpanel" id={'pl-panel-'+i} aria-labelledby={id(i)} tabIndex={0}>
     {tab===i&&[
      <Capacity key="capacity" {...shared} month={month} role={role} week={week} setWeek={setWeek} setScope={setScope}/>,
      <Gantt key="gantt" {...shared} job={job} filter={filter} selected={selected} setFilter={setFilter} select={select}/>,
      <Project key="pmp" {...shared} setDelay={setDelay}/>,
      <Delivery key="delivery" {...shared} clip={clip} setClip={setClip}/>,
      <Release key="qa" {...shared} checks={checks} setChecks={setChecks} incident={incident} setIncident={setIncident}/>
     ][i]}
    </div>)}
   </div>
   <div id="ownership" className="pl-ownership">
    <h3>{t('不同團隊，排程表由誰維護？','Who maintained the schedule?')}</h3>
    <ol>{[
     [t('直接維護月排程','Managing the monthly schedule'),t('我把各案的製作、審稿和修改排進設計團隊的月表，逐週確認交件量。','I maintained the design team’s monthly schedule and checked the weekly workload for production, reviews and edits.')],
     [t('向設計主管提報','Submitting requests to the lead'),t('我提出當月人力需求與希望完成的日期，由設計主管彙整各案需求後，再一起確認交期。','I submitted estimates and requested dates. The design lead consolidated requests, then we agreed on handoffs.')],
     [t('更新共用排程','Updating a shared schedule'),t('我更新自己負責的專案。碰到人力衝突，我會整理影響和可行方案，再與主管協調。','I updated my own projects. When bookings overlapped, I outlined the impact and discussed options with the lead.')]
    ].map(([title,body],i)=><li key={i}><b>{title}</b><p>{body}</p></li>)}</ol>
    <a className="pl-link" href={root+'notes/schedule/'}>{t('看 ActorCore 主題頁如何拆解工作、分批審稿','Read how I scheduled design reviews for ActorCore')} →</a>
   </div>
  </div>
 </section>
}
