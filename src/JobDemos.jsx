import {createElement, useRef, useState} from 'react'
import {
  RotateCcw, ChevronLeft, BatteryFull, Signal, Wifi, Settings, CircleHelp, Check, FileText, UserRound,
  Home, MessageSquareMore, Inbox, CircleUserRound, Search, LayoutGrid, Star, X, ClipboardCheck,
  CircleCheck, Bell, BriefcaseBusiness, UsersRound, Send, ChevronRight, Info, Eye
} from 'lucide-react'
import { useEnglish } from './language.js'
import { JobPicker } from './JobPicker.jsx'
import { JobApply } from './JobApply.jsx'
import { jobs } from './jobData.js'

const cvKeys=['A','B']
const getName=(key,en)=>key==='A'?(en?'Product planning':'產品企劃'):(en?'Project management':'專案管理')
const cvName=(id,en)=>getName(id,en)+(en?' résumé':'履歷')
const fullTitle=(id,en)=>id?id+' · '+jobs.find(j=>j.id===id)[en?'english':'title']:'—'
const dateOf=(cv,updated,en)=>updated[cv]?(en?'Updated today':'今日已更新'):(cv==='A'?'420':'390')+(en?' days ago':' 天前')
const pages=[['home','首頁','Home'],['resume','履歷表','Résumés'],['apply','我要應徵','Apply']]
const options=[['keyword','輸入目標工作','Find a job',Search],['category','選擇目標職類','Choose a category',LayoutGrid],['favorites','選擇我的收藏','Saved jobs',Star]]
const allowance=5
function experience(s,cv,en,editing=false){
 const example=cv==='A'
   ?(en?'Planned résumé editing for a job app and collected feedback through interviews.':'規劃求職 App 的履歷編輯流程，進行使用者訪談並整理改版需求。')
   :(en?'Coordinated design, engineering and QA schedules, release milestones and acceptance checks.':'協調設計、工程與測試排程，追蹤版本交付與驗收。')
 return (editing?s.drafts[cv]:undefined)??s.saved[cv]??example
}
const initial={page:'resume',uses:0,auto:false,A:true,B:false,cv:'A',modal:null,sheet:false,mode:null,pending:null,confirmed:null,failed:false,failNext:false,started:false,updated:{},drafts:{},saved:{},skipped:false,notice:true,notify:true,selected:'A',letters:{},run:0}
function Phone({teal,children,escape}){
 return <div className="jp-phone" onKeyDown={e=>{if(e.key==='Escape'&&!e.defaultPrevented)escape()}}>
  <div className={'jp-top'+(teal?' jp-sea':'')} aria-hidden="true"><b>9:41</b><span/><div><Signal/><Wifi/><BatteryFull/></div></div>
  <div className="jp-view">{children}</div><div className="jp-base" aria-hidden="true"/>
 </div>
}
function BackBar({title,back,extra,en}){
 return <div className="jp-head"><button aria-label={en?'Back':'返回'} onClick={back}><ChevronLeft/></button>{title}<div>{extra}</div></div>
}
function Switch({checked,label,change}){
 return <button className="jp-switch" role="switch" aria-checked={checked} aria-label={label} onClick={change}><span/></button>
}
function BottomNav({en,page,go}){
 return <div className="jp-nav">{[
   ['home','首頁','Home',Home],['','訊息','Chats',MessageSquareMore],['','找工作','Search',Search],['resume','履歷','Résumé',FileText],['apply','應徵匣','Inbox',Inbox],['','會員中心','Account',CircleUserRound]
 ].map(([id,zh,english,Icon])=>{
   const content=<>{createElement(Icon)}{en?english:zh}</>
   return id && id!=='apply'?<button key={zh} aria-current={page===id?'page':undefined} onClick={()=>go(id)}>{content}</button>:<span key={zh}>{content}</span>
 })}</div>
}
function Banner({t,onClick}){
 return <button className="jp-banner" onClick={onClick}><Bell/><span>{t('履歷超過一年沒更新了','Your résumé is over a year old')}<b>{t('立即更新','Update now')} 〉</b></span></button>
}
function HomePage({en,t,go,remind}){
 return <><div className="jp-profileTitle">{t('首頁','Home')}</div>
  <div className="jp-flow">
   <div className="jp-homehead"><b>{t('全職','Full-time')}</b><span>{t('兼職打工','Part-time')}</span></div>
   <div className="jp-shortcuts">{[[Send,'應徵紀錄','Applied'],[Bell,'企業通知','Notices'],[UsersRound,'誰看過我','Views'],[BriefcaseBusiness,'職缺通報','Alerts']].map(([Icon,zh,eng])=><span key={zh}>{createElement(Icon)}{t(zh,eng)}</span>)}</div>
   {remind&&<Banner t={t} onClick={()=>go('resume')}/>}
   <div className="jp-recs">{t('專屬推薦','For you')}</div>
   <div className="jp-recommend"><b>{t('產品經理','Product Manager')}</b>{t('星橋科技','Starbridge')}<span>{t('台北市內湖區 月薪 4.5 萬元以上','Neihu, Taipei · NT$45,000+ / month')}</span><button className="jp-major" onClick={()=>go('apply')}>{t('我要應徵','Apply')}</button></div>
  </div><BottomNav {...{en,go}} page="home"/></>
}
function Resumes({s,patch,en,t,go,open,edit,remind,second}){
 const prefix=second?'other-':''
 return <>
  <div className="jp-profileTitle">{t('履歷表','Résumés')}<Settings/></div>
  <div className="jp-flow">
   <div className="jp-bio"><span><UserRound/></span><div>{t('陳小安','An Chen')}<small>{t('求職會員','Job seeker')}</small><span>{t('前往九大職能星測驗  >>','Career assessment  »')}</span></div></div>
   {remind&&<Banner t={t} onClick={()=>edit(s.selected)}/>}
   <div className="jp-listTitle"><b>{t('我的履歷','My résumés')} (<em>2</em>/6)</b><span><FileText/>{t('履歷範本','Templates')}</span></div>
   <div className="jp-automatic"><button aria-label={t('自動更新日期說明','About automatic updates')} onClick={()=>patch({modal:'auto'})}><CircleHelp/></button>{t('自動更新日期：','Auto update · ')}{s.auto?t('開啟中','On'):t('關閉中','Off')}<Switch checked={s.auto} label={t('自動更新日期','Auto update')} change={()=>patch({auto:!s.auto})}/></div>
   {cvKeys.map(cv=><div key={cv} className="jp-cv">
    <div className="jp-cv-title"><span>{cvName(cv,en)}</span><button id={second?'edit'+cv:'openEdit'+cv} onClick={()=>edit(cv)}>{t('編輯履歷','Edit')}<ChevronRight/></button></div>
    <div className="jp-when"><button aria-label={t('更新日期說明','About update dates')} onClick={()=>patch({modal:'date'})}><CircleHelp/></button>{t('更新日期：','Updated · ')}{s.updated[cv]?t('今天','Today'):cv==='A'?'2025-11-03 09:43':'2025-12-03 17:16'}</div>
    <div className="jp-pub">{t('履歷開啟狀態','Visibility')}<span>{s[cv]?t('開啟中','Public'):t('關閉中','Private')}</span><Switch label={cvName(cv,en)+t('開啟狀態',' visibility')} checked={s[cv]} change={()=>patch({[cv]:!s[cv]})}/></div>
    <div className="jp-tools"><span>{t('職缺配對','Matches')}</span><button onClick={()=>patch({modal:'preview',cv})}>{t('預覽列印','Preview')}</button><span>{t('下載','Download')}</span><button id={prefix+'check'+cv} onClick={()=>open(cv)}>{t('AI健檢','AI review')}</button></div>
   </div>)}
  </div><BottomNav {...{en,go}} page="resume"/>
 </>
}
function Editor({s,t,en,patch,close,save,open,second}){
 const cv=s.cv
 const value=experience(s,cv,en,true)
 return <><BackBar title={t('編輯履歷','Edit résumé')} back={close} en={en} extra={<><button aria-label={t('預覽','Preview')} onClick={()=>patch({modal:'preview'})}><Eye/></button><button onClick={()=>open(cv)}>{t('AI健檢','AI review')}</button></>}/>
 <div className="jp-flow jp-edit">
  <b>{cvName(cv,en)}</b><small>{dateOf(cv,s.updated,en)}</small>
  <div className="jp-line">{t('基本資料','Personal details')}<span>{t('陳小安','An Chen')}</span></div>
  <div className="jp-line">{t('希望職稱','Desired role')}<span>{fullTitle(cv,en).slice(4)}</span></div>
  <label>{t('工作經歷','Work experience')}<textarea value={value} placeholder={t('新增工作內容或近期成果','Add a recent achievement')} rows={5} maxLength={300} onChange={e=>patch({drafts:{...s.drafts,[cv]:e.target.value}})}/></label>
  {s.saveFailed&&<div role="alert" className="jp-error">{t('儲存失敗，已保留這次編輯的內容。','Could not save. Your draft is still here.')}</div>}
  <button className="jp-major" id={second?'success':'saveReviewCv'} onClick={save}>{s.saveFailed?t('重試儲存','Retry save'):t('儲存更新','Save update')}</button>
 </div></>
}
function CheckHeader({t}){
 return <div className="jp-art"><div><b>{t('AI 履歷健檢','AI résumé review')}</b><span>{t('依照目標職缺，找出履歷調整方向','Get suggestions for a specific job')}</span></div>
  <div className="jp-clip" aria-hidden="true"><ClipboardCheck/><span><Check/></span></div></div>
}
function HealthSheet({s,t,en,close,pick,submit,prefix,go}){
 const job=jobs.find(j=>j.id===s.confirmed)
 const left=allowance-s.uses
 return <div className="jp-overlay">
   <button className="jp-dismiss" tabIndex={-1} aria-label={t('收起視窗','Dismiss')} onClick={close}/>
   <div className="jp-sheet" role="dialog" aria-label={t('履歷健檢','Résumé review')}>
    <div className="jp-grip"/><div className="jp-sheetTitle">{t('履歷健檢','Résumé review')}<button aria-label={t('關閉','Close')} id={prefix+'closeCheck'} onClick={close}><X/></button></div>
    <CheckHeader t={t}/>
    {s.started?<div className="jp-done" role="status"><CircleCheck/><b>{t('已啟動履歷健檢','Résumé review started')}</b><span>{cvName(s.cv,en)} · {en?job.english:job.title}</span><span className="jp-free">{t('剩餘免費次數','Free reviews left')} <b id={prefix+'credits'}>{left} / {allowance}</b></span><button className="jp-major" id={prefix+'toList'} onClick={()=>go('resume')}>{t('回到履歷表','Back to résumés')}</button></div>:
    <><div className="jp-free">{t('本月剩餘免費次數','Free reviews this month')} <b id={prefix+'credits'}>{left} / {allowance}</b></div>
     <div className="jp-cvName"><FileText/>{cvName(s.cv,en)}</div>
     {!left?<div className="jp-cost" role="status">{t('已用完本輪次數，請按「重設情境」重新體驗。','Select Reset to try another round.')}</div>:!job?<><div className="jp-prompt">{t('選擇一個尋找目標職缺的方式','How would you like to find a job?')}</div>
      {options.map(([id,zh,eng,Icon])=><button key={id} id={prefix+id} className="jp-route" onClick={()=>pick(id)}>{createElement(Icon)}{t(zh,eng)}</button>)}</>:
      <><div className="jp-job"><b>{en?job.english:job.title}</b><span>{en?job.firm:job.company} {en?job.area:job.location}</span></div>
        <button id={prefix+'reselect'} className="jp-other" onClick={()=>pick(s.source)}>{t('重新選擇職缺','Choose another job')}</button>
        {s.failed?<div className="jp-error" role="alert">{t('啟動失敗，請再試一次。','Unable to start. Please try again.')}</div>:<div className="jp-cost">{t('本次將扣除 1 次免費機會','This review uses 1 free credit.')}</div>}
        <button id={prefix+'send'} className="jp-start" onClick={submit}>{s.failed?t('重新健檢','Retry'):t('立即健檢','Start review')}</button></>}
    </>}
   </div>
  </div>
}

function ReminderPrompt({t,later,edit}){
 return <div className="jp-overlay jp-center"><div className="jp-pop" role="dialog" aria-label={t('履歷更新提醒','Résumé reminder')}>
  <Bell/><b>{t('履歷更新提醒','Update your résumé?')}</b>
  <div>{t('你的履歷已超過 365 天未更新。要先補上最近的經歷嗎？','It’s been over a year. Add your latest work experience?')}</div>
  <button className="jp-major" onClick={edit} id="fromApply">{t('先更新履歷','Update now')}</button>
  <button id="later" onClick={later}>{t('略過，先應徵','Skip and apply')}</button>
 </div></div>
}
function Dialog({s,t,en,dismiss}){
 const info=s.modal==='auto'?t('自動更新日期可讓履歷保持近期的更新時間，增加被企業看見的機會。','Automatic updates keep the date recent so employers can discover your résumé.'):t('更新日期顯示這份履歷最近一次的更新時間，其他履歷有各自的日期。','Each résumé has its own last update date.')
 return <div className="jp-overlay jp-center"><div className="jp-pop" role="dialog" aria-label={t('履歷資訊','Résumé details')}>
  {s.modal==='preview'?<><FileText/><b>{cvName(s.cv,en)}</b><div>{t('陳小安','An Chen')} · {fullTitle(s.cv,en).slice(4)}</div>
  <div>{experience(s,s.cv,en,s.edit)||t('尚未填寫工作經歷','No experience listed')}</div></>:<><Info/><b>{t('提醒','Note')}</b><div>{info}</div></>}
  <button className="jp-major" onClick={dismiss}>{t('關閉','Close')}</button>
 </div></div>
}
function Readout({t,en,s,second,remind}){
 if(second)return <div className="jp-data" aria-live="polite">
  {cvKeys.map(cv=><div key={cv}><span>{cvName(cv,en)}</span><b id={'state'+cv}>{dateOf(cv,s.updated,en)}</b></div>)}
  <strong>{t('同一帳號的提醒','Account reminders')}</strong>
  {pages.map(([id,zh,eng])=><div key={id}><span>{t(zh,eng)}</span><b id={id} className={remind?'':'jp-ok'}>{!remind?t('已解除','Cleared'):id==='apply'&&s.skipped?t('本次已略過','Skipped this time'):t('符合提醒條件','Eligible')}</b></div>)}
 </div>
 return <div className="jp-data" aria-live="polite">
  <div><span>{t('帶入履歷','Résumé')}</span><b id="jobResume">{s.sheet||s.mode?getName(s.cv,en):'—'}</b></div>
  <div><span>{t('暫選職缺','Pending')}</span><b id="pending">{fullTitle(s.pending,en)}</b></div>
  <div><span>{t('已確認職缺','Confirmed')}</span><b id="active">{fullTitle(s.confirmed,en)}</b></div>
  <div><span>{t('啟動健檢','Submitted')}</span><b id="sent" className="jp-ok">{s.started?fullTitle(s.confirmed,en):'—'}</b></div>
 </div>
}
function Instruction({s,t,remind,second}){
 if(s.mode){
  if(s.confirmed&&s.pending&&s.pending!==s.confirmed)return t('按左上角返回，看看已確認的職缺有沒有被換掉。','Go back without confirming. Does the previous target stay selected?')
  if(s.confirmed&&!s.pending)return t('選另一筆職缺可試著改選。尚未點選就返回，會離開健檢。','Pick another job to try changing the selection. Going back without picking one exits the review.')
  if(s.pending)return t('按「選擇職缺」確認。只點選卡片，還不會更換目標。','Confirm with Select job. A tap on a card only marks a pending choice.')
  if(s.mode==='keyword')return t('輸入「產品經理」或「星橋」，挑一筆工作。','Search for “Product” or “Starbridge” and pick a job.')
  if(s.mode==='category')return t('展開職類並選擇細項，再從結果中選定一筆職缺。','Expand a category, choose a specialty, then select a listing.')
  return t('從收藏挑一筆工作。選到其他職缺時，上一筆會取消勾選。','Choose a saved job. Only one can be selected at a time.')
 }
 if(s.sheet){
  if(s.started)return t('健檢已啟動。核對履歷名稱和職缺是否符合你的選擇。','Review started. Check the résumé and the submitted job.')
  if(s.uses>=allowance)return t('按「重設情境」回到初始履歷與次數。','Reset to restore the sample résumés and free reviews.')
  if(s.failed)return t('這次沒有扣次。履歷和職缺都保留了，可以直接重新健檢。','No credit was used. Retry with the same résumé and job.')
  if(s.failNext)return t('按「立即健檢」試一次啟動失敗，再核對原本的選擇。','Start the review to trigger a failure. Check which choices remain.')
  return s.confirmed?t('核對履歷和目標，或按「重新選擇職缺」試著改選。','Check your résumé and target, or choose another job.'):t('視窗已帶入履歷。試試「選擇我的收藏」，也可以透過關鍵字或職類找工作。','Your résumé is filled in. Try Saved jobs, or search by keyword or category.')
 }
 if(s.edit)return s.saveFailed?t('剛才的內容還在。按「重試儲存」，觀察更新日期和三處提醒。','Your draft is still here. Retry the save and compare all three reminders.'):t('輸入一筆近期經歷，再儲存更新。','Add a recent achievement and save your changes.')
 if(!second&&s.page==='resume')return t('點履歷卡右下角的「AI健檢」。關閉視窗再換一張卡，核對帶入的履歷名稱。','Tap AI review on a résumé. Close the panel and try the other card to compare names.')
 if(!second&&s.page==='home')return t('點下方「履歷」回到列表，或從推薦職缺試用應徵流程。','Tap Résumé below to return to the list or try applying for the featured job.')
 if(!second&&!s.applied)return t('點眼睛圖示預覽履歷，或按左上角返回。','Preview a résumé using the eye icon or go back using the top left arrow.')
 if(s.applied)return t('應徵流程已完成。回到履歷表，還能檢查兩份履歷的日期。','Application complete. Return to your résumés to compare their dates.')
 if(!remind)return t('只變更剛儲存的履歷日期。再切換三個入口，都不會重複提醒。','Only the saved résumé has a new date. All three reminders are cleared.')
 if(s.page==='apply')return s.skipped?t('可以繼續填寫應徵資料。切到「履歷表」更新其中一份，再回來比較。','You can continue applying. Update one résumé and return to compare.'):t('先略過提醒，或先更新履歷。兩種選擇都能繼續應徵。','Skip the reminder or edit your résumé first. Both paths let you continue.')
 return t('選一份履歷進入編輯，比較儲存失敗與成功時，三個入口的提醒。','Edit a résumé. Compare the reminders after a failed save and a successful one.')
}
function JobDemo({second=false}){
 const en=useEnglish()
 const t=(zh,english)=>en?english:zh
 const base=second?{...initial,page:'apply'}:initial
 const [s,set]=useState(base)
 const area=useRef(null)
 function returnToPhone(){
  const phone=area.current?.querySelector('.jp-phone')
  if(!phone)return
  const rect=phone.getBoundingClientRect()
  if(rect.top<52||rect.bottom>window.innerHeight)phone.scrollIntoView({block:'center',behavior:'instant'})
 }
 const patch=change=>set(old=>({...old,...change}))
 const prefix=second?'other-':''
 const reset=()=>set({...base,run:s.run+1})
 const go=page=>patch({page,mode:null,applied:false,modal:null,edit:false,sheet:false,saveFailed:false,confirmed:null,pending:null,started:false,skipped:page==='apply'?false:s.skipped})
 const open=cv=>patch({cv,sheet:true,mode:null,pending:null,confirmed:null,started:false,failNext:false,failed:false})
 const close=()=>patch({sheet:false,mode:null,pending:null,confirmed:null,started:false,failNext:false,failed:false})
 const pick=mode=>patch({mode,sheet:false,pending:null,failed:false,failNext:false})
 const back=()=>{if(s.confirmed&&!s.pending)close();else patch({mode:null,pending:null,sheet:true})}
 const confirm=()=>{if(s.pending)patch({confirmed:s.pending,pending:null,source:s.mode,sheet:true,mode:null})}
 const submit=()=>set(old=>{
   if(old.started||!old.confirmed||old.uses>=allowance)return old
   if(old.failNext)return {...old,failed:true,failNext:false}
   return {...old,failed:false,started:true,uses:old.uses+1}
 })
 const edit=cv=>patch({cv,edit:true,saveFailed:false})
 const save=()=>patch({edit:false,saveFailed:false,updated:{...s.updated,[s.cv]:true},saved:{...s.saved,[s.cv]:experience(s,s.cv,en,true)}})
 const remind=second&&!s.updated.A&&!s.updated.B
 const prompt=remind&&s.page==='apply'&&!s.skipped&&!s.edit&&!s.applied
 const caseStart=retry=>{returnToPhone();set({...initial,A:s.A,B:s.B,auto:s.auto,drafts:s.drafts,saved:s.saved,updated:s.updated,uses:s.uses<allowance?s.uses:0,run:s.run+1,cv:s.cv,confirmed:'A',source:'favorites',pending:retry?null:'B',mode:retry?null:'favorites',sheet:retry,failNext:retry})}
 const title=second?t('試用履歷更新提醒','Try update reminders'):t('試用 AI 履歷健檢','Try an AI résumé review')
 const escape=()=>{if(s.modal)patch({modal:null});else if(s.mode)back();else if(s.sheet)close();else if(prompt)patch({skipped:true});else if(s.edit)patch({edit:false})}
 const phoneProps={t,en,s,go,open,edit,remind,patch,second}
 const prop=key=>value=>set(old=>({...old,[key]:typeof value==='function'?value(old[key]):value}))
 return <div className="jp-lab" id={second?'interactive2':'interactive'} role="group" aria-label={title}>
  <div className="jp-heading"><strong>{title}</strong><button id={second?'again2':'again'} onClick={reset}><RotateCcw/>{t('重設情境','Reset')}</button></div>
  {second&&<div className="jp-tabs" role="group" aria-label={t('切換入口','Switch screen')}>{pages.map(([id,zh,eng])=><button key={id} id={'page-'+id} aria-pressed={s.page===id} onClick={()=>go(id)}>{t(zh,eng)}</button>)}</div>}
  <div className="jp-grid" ref={area}>
   <Phone teal={!s.edit&&s.page!=='apply'&&!s.mode} escape={escape}>
    {s.mode?<JobPicker key={s.mode+s.run} {...{en,prefix}} mode={s.mode} pending={s.pending} onChoose={pending=>patch({pending})} onBack={back} onConfirm={confirm}/>:
     <div className="jp-under" inert={s.sheet||prompt||!!s.modal||undefined} key={s.run}>
      {s.edit?<Editor {...phoneProps} close={()=>patch({edit:false,saveFailed:false})} save={save}/>:
       s.page==='resume'?<Resumes {...phoneProps}/>:s.page==='home'?<HomePage {...phoneProps}/>:
       s.applied?<div className="jp-done"><CircleCheck/><b>{t('應徵流程完成','Application complete')}</b>{t('本次練習未送出任何資料。','No information was sent.')}<button className="jp-major" onClick={()=>{patch({applied:false});go('resume')}}>{t('回到履歷表','Back to résumés')}</button></div>:
       <JobApply en={en} getExperience={id=>experience(s,id,en)} selected={s.selected} onSelect={prop('selected')} letters={s.letters} setLetters={prop('letters')} onBack={()=>go('home')} onEdit={edit} onSend={()=>patch({applied:true})} notify={s.notify} setNotify={prop('notify')} showNotice={s.notice} onDismiss={()=>patch({notice:false})}/>}
     </div>}
     {s.sheet&&<HealthSheet {...phoneProps} {...{prefix,close,pick,submit}}/>}
     {prompt&&<ReminderPrompt t={t} later={()=>patch({skipped:true})} edit={()=>edit(s.selected)}/>}
     {s.modal&&<Dialog {...phoneProps} dismiss={()=>patch({modal:null})}/>}
   </Phone>
   <div className="jp-guide">
    <strong>{second?t('提醒跟著帳號，日期跟著履歷','One account, two dates'):t('履歷先帶入，職缺自己選','Your résumé, your choice of job')}</strong>
    <div className="jp-instruction" aria-live="polite"><Instruction {...phoneProps}/></div>
    <Readout {...phoneProps}/>
    <div className="jp-cases">
     {second?s.edit&&!s.sheet&&!s.mode&&!s.modal?<button id="failure" onClick={()=>{patch({saveFailed:true});returnToPhone()}}>{t('模擬儲存失敗','Simulate a failed save')}</button>:<button id="editLater" onClick={()=>{go('resume');returnToPhone()}}>{t('前往履歷表','Go to résumés')} <ChevronRight/></button>:
     <><button id="change" onClick={()=>caseStart(false)}>{t('取消改選','Cancel a change')}</button><button id="retry" onClick={()=>caseStart(true)}>{t('啟動失敗再重試','Retry after failure')}</button></>}
    </div>
    <small>{t('範例資料只在本頁使用，不會投遞履歷或扣除實際健檢次數。','Sample data stays on this page. No applications are sent or real credits used.')}</small>
   </div>
  </div>
 </div>
}
export function JobChoice(){return <JobDemo/>}
export function ResumeReminder(){return <JobDemo second/>}
