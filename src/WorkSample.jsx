import {useRef,useState,useImperativeHandle,useEffect} from 'react'
import WorkPlan from './WorkPlan.jsx'
import planStyles from './styles/work-plan.css?inline'
import dialogStyles from './styles/work-dialog.css?inline'
import {useEnglish} from './language.js'
import fullDemo from './samples/event.html?raw'
import {FileText, Workflow, Smartphone, ChartGantt, Braces, ListChecks, ArrowUpRight, RotateCcw} from 'lucide-react'
import {ZoomImage} from './Widgets.jsx'

const prd='https://docs.google.com/document/d/1qKJtRbpe71X-W8Zh5z5Zmfor5FdCpz-0wueO7bMBNPE/preview'
const flow='https://drive.google.com/file/d/1xPvUiax-c5gdR3eiqyGqy7fc-CneZ6Pe/view'
const api='https://docs.google.com/document/d/1Y9wCPW10W-0O4NdWqj_qCy3Wjk6BDv8mg_QhRtXPclI/preview'
const files='https://drive.google.com/drive/folders/1Sx_YWJc51MioBNLtpvug6UoiWCWEY-eY'
const links=[prd,flow,null,null,api,prd]
const thumbs=['/images/pass-prd.jpg','/images/pass-flow.jpg',null,null,'/images/pass-api.jpg','/images/pass-qa.jpg']
const icons=[FileText,Workflow,Smartphone,ChartGantt,Braces,ListChecks]
const examples=['DEMO-OPEN','DEMO-INVITE','DEMO-END','DEMO-SOON','A-9']
const replies=['SUCCESS','INVITE_REQUIRED','ENDED','NOT_STARTED','NOT_FOUND','ALREADY_JOINED']
function original(){
 const url=URL.createObjectURL(new Blob([fullDemo],{type:'text/html;charset=utf-8'}))
 window.open(url,'_blank','noopener,noreferrer')
 window.setTimeout(()=>URL.revokeObjectURL(url),90000)
}
export default function WorkSample({demo,onDemo}={}){
 const en=useEnglish()
 const t=(zh,eng)=>en?eng:zh
 const codeInput=useRef(null)
 const notice=useRef(null)
 const [idx,select]=useState(0)
 const [task,setTask]=useState(2)
 useImperativeHandle(demo,()=>()=>select(2),[])
 const [value,setValue]=useState('')
 const [out,setOut]=useState(null)
 const [joined,setJoined]=useState(false)
 const [timeout,delay]=useState(false)
 useEffect(()=>{
  if(typeof window==='undefined'||!window.addEventListener)return
  function follow(){
   const root=window.document?.getElementById('root')
   const hash=root?.dataset.sampleHash||window.location?.hash||''
   const tab=hash.match(/^#sample-doc-([0-5])$/)
   const preset={'#pass-short':'A-9','#pass-invite':'DEMO-INVITE'}[hash]
   if(!tab&&!preset&&hash!=='#pass-demo')return
   select(tab?Number(tab[1]):2)
   if(preset){setValue(preset);setOut(null);setJoined(false);delay(false)}
   if(tab||preset){
    const tabs=window.document?.getElementById('pass-demo')
    tabs?.scrollIntoView({block:'start',behavior:'instant'})
   }
  }
  follow()
  window.addEventListener('hashchange',follow)
  return ()=>window.removeEventListener('hashchange',follow)
 },[])
 const labels=en?['PRD','User flow','Prototype','Project plan','API spec','QA tests']:['需求規格','操作流程','互動原型','專案管理','API 規格','QA 驗收']
 const titles=en?['Who can join an event?','Two entry points, one confirmation','Try the registration flow','Parallel builds and a review window','How the app handles each response','Can a rejected applicant join an open event?']:['先釐清誰能報名、何時能送出','掃碼和手動輸入，在哪一步會合？','用不同通行碼試跑報名流程','兩個平台同步開發，預留送審時間','對照通行碼、回傳狀態與畫面提示','未受邀後，能否改用一般場次的通行碼？']
 const notes=en?[
 'I separate the rules for enabling the submit button from the eligibility checks. For invitation-only events, the server must also verify the signed-in account.',
 'I map both paths back to the same editable field. Scanning fills it in. If applicants cancel or deny camera access, they can still enter a code and submit it themselves.',
 'This demo account has no invitation. Choose a code or enter one, then submit it. You can also simulate a timeout.',
 'This four-week example reuses the existing admin tools and API. One Android engineer and one iOS engineer each need an estimated 3.5 days, or 7 person-days in total. Weeks 3–4 include store submission and review.',
 'I pair each test code with the expected response from the existing API so both mobile teams can check which message to show.',
 'I test the same account twice. After dismissing the invitation notice, the applicant must be able to change the code and join an open event.'
 ]:[
 '我把前端啟用送出按鈕的條件，和後端驗證報名資格的規則分開寫。邀請場還要核對登入帳號是否受邀。',
 '我把兩條路徑接回同一個輸入欄。掃碼成功只回填通行碼，取消掃碼或拒絕相機權限時，仍能手動輸入，確認後再送出。',
 '示範帳號未受邀。點選下方測試碼或自行輸入，再按「送出」。也可以模擬逾時，查看重試流程。',
 '這份四週模擬排程沿用既有後台和 API。Android 與 iOS 各安排 1 位工程師，分別預估 3.5 人日，合計 7 人日。第 3 至 4 週安排雙平台送審。',
 '我列出不同測試碼對應的 API 回傳狀態，讓 Android 與 iOS 工程師能逐一核對畫面應顯示的提示。',
 '我用同一個帳號連續測試兩次，確認關閉未受邀提示後，仍然可以修改通行碼並加入一般場次。']
 const responses=en?['Registration successful.','This event is by invitation only. Check which account you used to sign in.','This event has ended.','This event has not opened yet.','Event not found. Check the code.','You already joined this event.','Request timed out. Your code is saved. Try again.']:['已成功加入活動。','本場次限受邀會員參加，請確認是否使用受邀帳號登入。','活動已結束，請改用其他通行碼。','活動尚未開放。','查無活動，請核對通行碼。','這個帳號已加入該場次。','連線逾時，已保留通行碼，請再試一次。']
 function edit(v){setValue(v);setOut(null)}
 function submit(e){
  e.preventDefault()
  if(!value.trim())return
  if(timeout){delay(false);setOut(6);return}
  const i=examples.indexOf(value)
  if(i===1){
   setOut(null)
   notice.current.showModal()
   return
  }
  setOut(i===0&&joined?5:i<0?4:i)
  if(i===0)setJoined(true)
 }
 function resumeEditing(){
  if(!notice.current?.open && codeInput.current){
   codeInput.current.focus()
   codeInput.current.select()
  }
 }
 function test(){edit('DEMO-INVITE');setJoined(false);delay(false);select(2)}
 return <section id="projects" className="frame sample7" tabIndex="-1">
   <style>{planStyles}</style>
   <div className="heading"><div className="over">Work samples</div>
    <h2>{t('文件範例','Document samples')}<span>.</span></h2>
   </div>
   <div className="sample-head">
    <div className="sample-context">
    <p className="sample-meta"><b>{t('個人模擬案例','Independent exercise')}</b>2026.12</p>
    <h3>{t('從 PRD 到驗收，我怎麼規劃一項功能','How I document a feature from planning to sign-off')}</h3>
    <p>{t('以求職 App 的「活動通行碼」為例，從掃碼、確認到報名成功，我把每一步的操作與例外情況整理成設計、工程和 QA 都能對照的文件。','I use event registration in a job search app to show how I document a feature for designers, engineers and QA.')}</p>
    <ul>
      <li><strong>{t('需求規格','Requirements')}</strong>{t('在 PRD 定義報名資格、開發範圍與驗收條件。','Define eligibility, scope and acceptance criteria in the PRD.')}</li>
      <li><strong>{t('流程與原型','Flow and prototype')}</strong>{t('畫出掃碼與手動輸入的路徑，用原型驗證失敗後能否重試。','Map scanning and manual entry, then check retries in the prototype.')}</li>
      <li><strong>{t('專案管理','Project planning')}</strong>{t('依雙平台人力與前置工作，安排開發、測試和送審時程。','Plan builds, testing and submission around team capacity and dependencies.')}</li>
      <li><strong>{t('開發與驗收','Implementation and QA')}</strong>{t('把 API 回傳結果對應到畫面提示，寫成可重複執行的測試步驟。','Match API responses to on-screen messages and write repeatable tests.')}</li>
    </ul></div>
    <div className="sample-shortcuts">
     <div className="sample-caption">{t('「活動通行碼」製作過程','Making the event pass demo')}</div>
     <a className="sample-ai" href={en?'/en/workflow/':'/workflow/'} aria-label={t('看我如何用 AI 寫 PRD、做原型，以活動通行碼為例','How I use AI for PRDs and prototypes in the event pass demo')}>{t('看我如何用 AI 寫 PRD、做原型','How I use AI for PRDs and prototypes')} <span aria-hidden="true">→</span></a>
     <a href="#pass-demo" onClick={onDemo}>{t('試用活動通行碼','Try an event code')} <span aria-hidden="true">↓</span></a>
     <a href={files} target="_blank" rel="noreferrer">{t('查看全部文件','All files in Chinese')} <ArrowUpRight size={18}/></a>
    </div>
   </div>
   <div className="sample-targets" aria-hidden="true"><span id="pass-invite"/><span id="pass-short"/></div>
   <div id="pass-demo" tabIndex="-1" className="sample-tabs" role="group" aria-label={t('切換文件範例','Choose a work sample')}>
    {labels.map((label,i)=>{const Icon=icons[i];return <button key={i} id={'sample-doc-'+i} type="button" aria-pressed={idx===i} onClick={()=>select(i)} aria-controls="work-example"><Icon aria-hidden="true" size={21}/>{label}</button>})}
   </div>
   <div className="sample-view" id="work-example">
    <div className="sample-left">
     <small>{['PRD','USER FLOW','PROTOTYPE','PROJECT PLAN','API SPEC','QA'][idx]} / 0{idx+1}</small>
     <h3>{titles[idx]}</h3><p>{notes[idx]}</p>
     {idx===5&&<button type="button" className="sample-link" onClick={test}>{t('帶入測試碼，試跑驗收 →','Run this test →')}</button>}
     {idx===2?<button type="button" className="sample-link" onClick={original}>{t('另開完整原型','Full prototype in Chinese')} <ArrowUpRight size={17}/></button>:idx===3?<p className="plan-hint">{t('選擇排程中的工作項目，查看分工、前置條件與交付內容。','Select a task to see its owner, prerequisites and deliverables.')}</p>:<a className="sample-link" target="_blank" rel="noreferrer" href={links[idx]}>{t(['開啟 PRD 原文','開啟完整流程圖','','','開啟 API 文件','開啟驗收工單（第 5 頁）'][idx],idx===5?'Full QA document in Chinese · p. 5':'Open original in Chinese')} <ArrowUpRight size={17}/></a>}
    </div>
    {idx===3?<WorkPlan en={en} task={task} onTask={setTask}/>:idx===2?<form onSubmit={submit} className="event-demo">
     <div className="pass-title"><label htmlFor="event-code">{t('活動通行碼','Event code')}</label>
     <button type="button" onClick={()=>{edit('');delay(false);setJoined(false)}}><RotateCcw size={14}/>{t('重設','Reset')}</button></div>
     <div className="pass-entry"><input ref={codeInput} value={value} placeholder={t('請輸入通行碼','Enter a code')} id="event-code" autoComplete="off" onChange={e=>edit(e.target.value)}/><button disabled={!value.trim()}>{out===6?t('重試','Retry'):t('送出','Submit')}</button></div>
     <div className="pass-codes">{examples.map(code=><button type="button" key={code} aria-pressed={value===code} onClick={()=>edit(code)}>{code}</button>)}</div>
     <label className="pass-delay"><input type="checkbox" checked={timeout} onChange={e=>{delay(e.target.checked);setOut(null)}}/>{t('下次送出時模擬逾時','Simulate a timeout on next submission')}</label>
     <div role="status" className="pass-result" data-ok={out===0}>{out!==null&&responses[out]}</div>
     <style>{dialogStyles}</style>
     <dialog ref={notice} className="pass-notice" aria-labelledby="pass-notice-title" aria-describedby="pass-notice-message" onClose={resumeEditing}>
      <h4 id="pass-notice-title">{t('這個帳號未受邀','This account is not invited')}</h4>
      <p id="pass-notice-message">{responses[1]}{!joined&&t('關閉提示後，可改用 DEMO-OPEN 加入一般場次。',' Dismiss this notice and try DEMO-OPEN to join the open event.')}</p>
      <button type="button" onClick={()=>notice.current.close()}>{t('關閉提示','Dismiss')}</button>
     </dialog>
    </form>:<div className="sample-sheet">
     <div className={'sample-thumb view-'+idx}><ZoomImage src={thumbs[idx]} alt={labels[idx]+t('原始文件節錄',' · original in Chinese')} width={idx===1?2350:673} height={idx===1?1145:950}/></div>
     <div className="sample-rows">
      {idx===0&&[[t('可送出','Enable submit'),t('至少輸入一個非空白字元','At least one non-space character')],[t('一般場','Open event'),t('檢查場次與參加紀錄','Check event and prior registration')],[t('邀請場','By invitation'),t('加驗登入帳號是否受邀','Also verify the invitation')]].map(([a,b])=><div key={a}><b>{a}</b><span>{b}</span></div>)}
      {idx===1&&(en?['Sign in to the member area','Scan a QR code or type the code','Confirm and submit','Check eligibility and display result']:['會員中心登入','掃碼回填或手動輸入','確認內容並送出','驗證資格並顯示結果']).map((x,i)=><div key={i}><b>0{i+1}</b><span>{x}</span></div>)}
      {idx===4&&<><small>POST /v1/participations</small>{[0,1,2].map(i=><div key={i}><b>{examples[i]}</b><code>{replies[i]}</code></div>)}</>}
      {idx===5&&(en?['Submit DEMO-INVITE','Dismiss the invitation notice','Change it to DEMO-OPEN','Verify registration succeeds']:['送出 DEMO-INVITE','關閉「未受邀」提示','改填 DEMO-OPEN 再送出','確認成功加入一般場次']).map((x,i)=><div key={i}><b>0{i+1}</b><span>{x}</span></div>)}
     </div>
    </div>}
   </div>
   <p className="sample-note">{t('離職後依工作經驗改寫的示範案例。帳號、場次、通行碼與 API 皆為模擬資料。','Recreated after I left 1111, with fictional accounts, events, codes and API responses. Original documents are in Chinese.')}</p>
 </section>
}
